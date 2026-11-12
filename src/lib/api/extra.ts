import { randomBytes } from "node:crypto";
import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, categories, detailAccounts, discountCodes, incompleteCarts, journalEntries, journalLines, media, products, productVariants, productPriceHistory, sellers, smsTemplates, smsLogs, ticketDepartments, tickets, users, centralLoyaltyMembers, posTerminals } from "@/db/schema";
import { requireApi, rateLimit, hashPassword, verifyPassword } from "../auth";
import { audit } from "../audit";
import { ensurePaymentDetail, listCashAccounts, postJournal, requireCashAccount } from "../accounting";
import { HttpError, int, slugify, str } from "../util";
import { SMS_EVENTS, extractVars, retryLog, sendSms, sendTemplateTo } from "../sms";
import { analyticsSessionFromCookie } from "../analytics";
import { dateOnly } from "../commerce-common";
import { body, idParam, type Route } from "./router";

function parseDate(v: unknown) {
  const s = str(v, 10);
  if (!s) return new Date();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new HttpError(400, "تاریخ نامعتبر");
  const d = new Date(`${s}T12:00:00+03:30`);
  if (Number.isNaN(d.getTime())) throw new HttpError(400, "تاریخ نامعتبر");
  return d;
}

function faqs(v: unknown) {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 30).map((x) => {
    const row = x && typeof x === "object" ? x as Record<string, unknown> : {};
    return { question: str(row.question, 300), answer: str(row.answer, 2000) };
  }).filter((x) => x.question && x.answer);
}

export const extraRoutes: Route[] = [
  { method: "POST", pattern: "admin/product-prices/bulk", handler: async (req, _p, m) => {
    const u = await requireApi("PRODUCTS_EDIT"), b = await body(req);
    const categoryId = b.categoryId ? int(b.categoryId, 1) : null;
    const mode = b.mode === "fixed" ? "fixed" : b.mode === "percent" ? "percent" : null;
    const direction = b.direction === "decrease" ? -1 : b.direction === "increase" ? 1 : 0;
    const amount = int(b.amount, 1, 1_000_000_000);
    if (!mode || !direction || (mode === "percent" && amount > 90)) throw new HttpError(400, "نوع و مقدار تغییر قیمت معتبر نیست");
    const result = await db.transaction(async (tx) => {
      const selectedProducts = await tx.select().from(products).where(and(sql`${products.status} <> 'deleted'`, categoryId ? eq(products.categoryId, categoryId) : sql`true`)).for("update");
      if (selectedProducts.length > 10_000) throw new HttpError(400, "تعداد محصولات بیش از سقف مجاز برای یک عملیات است");
      const ids = selectedProducts.map((p) => p.id);
      if (!ids.length) return { products: 0, variants: 0 };
      const variants = await tx.select().from(productVariants).where(and(inArray(productVariants.productId, ids), eq(productVariants.isActive, true), isNull(productVariants.deletedAt))).for("update");
      const withVariants = new Set(variants.map((v) => v.productId));
      const byId = new Map(selectedProducts.map((p) => [p.id, p]));
      const targets = [
        ...selectedProducts.filter((p) => !withVariants.has(p.id)).map((p) => ({ product: p, variant: null as typeof variants[number] | null, price: p.basePrice, cost: p.avgCost })),
        ...variants.map((v) => { const p = byId.get(v.productId)!; return { product: p, variant: v, price: v.price ?? p.basePrice, cost: v.costPrice ?? p.avgCost }; }),
      ];
      for (const row of targets) {
        if (row.variant && (row.variant.profitPercent > 0 || row.variant.discountType !== "none")) throw new HttpError(400, `تنوع «${row.product.nameFa} · ${row.variant.title}» قیمت‌گذاری خودکار دارد؛ ابتدا تنظیم قیمت خودکار آن را تعیین تکلیف کنید`);
        const delta = mode === "percent" ? Math.round(row.price * amount / 100) : amount;
        const next = row.price + direction * delta;
        if (next < row.cost) throw new HttpError(400, `تغییر قیمت باعث می‌شود قیمت «${row.product.nameFa}${row.variant ? ` · ${row.variant.title}` : ""}» از بهای خرید انبار کمتر شود`);
      }
      let productCount = 0, variantCount = 0;
      for (const row of targets) {
        const delta = mode === "percent" ? Math.round(row.price * amount / 100) : amount;
        const price = row.price + direction * delta;
        if (price === row.price) continue;
        if (row.variant) {
          await tx.update(productVariants).set({ price }).where(eq(productVariants.id, row.variant.id));
          await tx.insert(productPriceHistory).values({ productId: row.product.id, scope: "variant", variantId: row.variant.id, price, referencePrice: row.variant.compareAtPrice ?? 0, source: "bulk_quick_price_edit", changedBy: u.id });
          variantCount++;
        } else {
          await tx.update(products).set({ basePrice: price, updatedAt: new Date() }).where(eq(products.id, row.product.id));
          await tx.insert(productPriceHistory).values({ productId: row.product.id, scope: "product", price, referencePrice: row.product.compareAtPrice, source: "bulk_quick_price_edit", changedBy: u.id });
          productCount++;
        }
      }
      await audit(tx, { userId: u.id, ...m }, "product.price_bulk_update", "product", categoryId ?? 0, null, { categoryId, mode, direction: direction > 0 ? "increase" : "decrease", amount, products: productCount, variants: variantCount });
      return { products: productCount, variants: variantCount };
    });
    return { ok: true, ...result };
  } },
  { method: "POST", pattern: "admin/product-prices", handler: async (req, _p, m) => {
    const u = await requireApi("PRODUCTS_EDIT"), b = await body(req), productId = int(b.productId, 1);
    const price = int(b.price ?? 0, 0, 1_000_000_000_000), sale = int(b.sale ?? 0, 0, 1_000_000_000_000);
    const variantId = b.variantId ? int(b.variantId, 1) : null;
    await db.transaction(async (tx) => {
      const [product] = await tx.select().from(products).where(eq(products.id, productId)).for("update");
      if (!product) throw new HttpError(404, "محصول پیدا نشد");
      let cost = product.avgCost;
      if (variantId) {
        const [variant] = await tx.select().from(productVariants).where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId), isNull(productVariants.deletedAt))).for("update");
        if (!variant) throw new HttpError(404, "تنوع محصول پیدا نشد");
        cost = variant.costPrice ?? product.avgCost;
        if (variant.profitPercent > 0 || variant.discountType !== "none") throw new HttpError(400, "این تنوع قیمت‌گذاری خودکار دارد؛ درصد سود یا تخفیف را از فرم ویرایش تنوع تغییر دهید");
        if (price > 0 && price < cost) throw new HttpError(400, `قیمت فروش نباید از بهای خرید انبار (${cost.toLocaleString("fa-IR")} تومان) کمتر باشد`);
        await tx.update(productVariants).set({ price, compareAtPrice: sale }).where(eq(productVariants.id, variantId));
        if ((variant.price ?? product.basePrice) !== price || (variant.compareAtPrice ?? 0) !== sale) await tx.insert(productPriceHistory).values({ productId, scope: "variant", variantId, price, referencePrice: sale, source: "quick_price_edit", changedBy: u.id });
      } else {
        if (price > 0 && price < product.avgCost) throw new HttpError(400, `قیمت فروش نباید از بهای خرید انبار (${product.avgCost.toLocaleString("fa-IR")} تومان) کمتر باشد`);
        await tx.update(products).set({ basePrice: price, compareAtPrice: sale, updatedAt: new Date() }).where(eq(products.id, productId));
        if (product.basePrice !== price || product.compareAtPrice !== sale) await tx.insert(productPriceHistory).values({ productId, scope: "product", price, referencePrice: sale, source: "quick_price_edit", changedBy: u.id });
      }
      await audit(tx, { userId: u.id, ...m }, "product.price_quick_update", "product", productId, { avgCost: product.avgCost, basePrice: product.basePrice, compareAtPrice: product.compareAtPrice }, { cost, price, sale, variantId });
    });
    return { ok: true };
  } },
  // ---------- cart recovery ----------
  { method: "POST", pattern: "cart/recovery", handler: async (req) => {
    const u = await requireApi();
    const b = await body(req);
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 50) throw new HttpError(400, "اقلام سبد نامعتبر است");
    const recoveryKey = str(b.recoveryKey, 80);
    if (!/^[\w-]{8,80}$/.test(recoveryKey)) throw new HttpError(400, "شناسه سبد نامعتبر است");
    const items = b.items.slice(0, 50).map((raw) => {
      const row = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
      return { productId: int(row.productId, 1), variantId: row.variantId ? int(row.variantId, 1) : null, offerId: row.offerId ? int(row.offerId, 1) : null, qty: int(row.qty, 1, 100), title: str(row.title, 160) };
    });
    const analyticsSessionId = analyticsSessionFromCookie(req.headers.get("cookie"));
    await db.insert(incompleteCarts).values({ cartKey: `user-${u.id}-${recoveryKey}`, analyticsSessionId, customerId: u.id, customerName: u.name, phone: u.phone, items, reason: "مشتری پس از افزودن کالا سبد خرید را تکمیل نکرد", status: "open", updatedAt: new Date() })
      .onConflictDoUpdate({ target: incompleteCarts.cartKey, set: { analyticsSessionId, customerId: u.id, customerName: u.name, phone: u.phone, items, status: sql`CASE WHEN ${incompleteCarts.status} IN ('checkout_started','completed') THEN ${incompleteCarts.status} ELSE 'open' END`, updatedAt: new Date() } });
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/incomplete-carts/:id", handler: async (req, p, m) => {
    const u = await requireApi("SMS_MANAGE"), id = idParam(p.id), b = await body(req);
    const [row] = await db.select().from(incompleteCarts).where(eq(incompleteCarts.id, id));
    if (!row) throw new HttpError(404, "سبد پیدا نشد");
    if (b.reason !== undefined) {
      const reason = str(b.reason, 500);
      if (!reason) throw new HttpError(400, "دلیل ناقص ماندن سفارش را وارد کنید");
      await db.update(incompleteCarts).set({ reason, updatedAt: new Date() }).where(eq(incompleteCarts.id, id));
      await audit(db, { userId: u.id, ...m }, "incomplete_cart.reason", "incomplete_cart", id, { reason: row.reason }, { reason });
      return { ok: true };
    }
    const action = str(b.action, 20);
    if (action !== "reminder" && action !== "discount") throw new HttpError(400, "نوع پیام نامعتبر است");
    if (!/^09\d{9}$/.test(row.phone)) throw new HttpError(400, "شماره موبایل مشتری معتبر نیست");
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [{ count: recentAttempts }] = await db.select({ count: sql<number>`count(*)::int` }).from(smsLogs).where(and(eq(smsLogs.phone, row.phone), inArray(smsLogs.event, ["cart_reminder", "cart_discount"]), gte(smsLogs.createdAt, since)));
    if (Number(recentAttempts) >= 3 || (row.lastSmsAt && row.lastSmsAt >= since)) throw new HttpError(429, "برای این سبد در ۲۴ ساعت گذشته پیامک ارسال شده یا سقف تلاش روزانه پر شده است");
    const [claimed] = await db.update(incompleteCarts).set({ lastSmsAt: new Date(), lastSmsType: action, lastSmsStatus: "sending", updatedAt: new Date() })
      .where(and(eq(incompleteCarts.id, id), sql`(${incompleteCarts.lastSmsAt} IS NULL OR ${incompleteCarts.lastSmsAt} < ${since})`)).returning({ id: incompleteCarts.id });
    if (!claimed) throw new HttpError(429, "برای این سبد در ۲۴ ساعت گذشته پیامک ارسال شده است");
    const settingsRow = await import("../settings").then((x) => x.getSettings());
    const url = `${settingsRow.siteUrl.replace(/\/$/, "")}/cart`;
    let code: string | undefined, discountCodeId: number | undefined;
    if (action === "discount") {
      const value = int(b.percent ?? 10, 1, 50);
      const productIds = [...new Set(row.items.map((item) => item.productId).filter((productId) => Number.isInteger(productId) && productId > 0))];
      if (!productIds.length) throw new HttpError(400, "محصول معتبری برای محدودکردن کد تخفیف در این سبد پیدا نشد");
      code = `CART${randomBytes(4).toString("hex").toUpperCase()}`;
      const [createdCode] = await db.insert(discountCodes).values({ code, title: `تخفیف تکمیل سبد خرید (${value}٪)`, type: "percent", value, maxDiscount: 300000, minOrder: 0, startsAt: new Date(), endsAt: new Date(Date.now() + 7 * 86400000), usageLimit: 1, perUserLimit: 1, customerId: row.customerId, targetPhone: row.phone, productIds, isActive: true }).returning({ id: discountCodes.id });
      discountCodeId = createdCode.id;
    }
    // This is an explicit, one-to-one recovery message initiated by an authorized admin.
    // It is not a marketing campaign, so customer campaign consent does not gate it.
    const result = await sendSms(action === "discount" ? "cart_discount" : "cart_reminder", row.phone, { name: row.customerName, url, ...(code ? { code } : {}) }, true);
    const sent = result.status === "sent" || result.status === "simulated" || result.status === "partial";
    await db.update(incompleteCarts).set({ lastSmsType: action, lastSmsStatus: result.status, discountCodeId: discountCodeId ?? row.discountCodeId, updatedAt: new Date() }).where(eq(incompleteCarts.id, id));
    await audit(db, { userId: u.id, ...m }, `incomplete_cart.sms_${action}`, "incomplete_cart", id, null, { phone: row.phone, status: result.status, discountCodeId });
    return { status: result.status, code };
  } },
  // ---------- categories ----------
  { method: "POST", pattern: "admin/categories", handler: async (req, _p, m) => {
    const u = await requireApi("PRODUCTS_EDIT");
    const b = await body(req);
    const name = str(b.name, 80);
    if (!name) throw new HttpError(400, "نام دسته الزامی است");
    const [c] = await db.insert(categories).values({ name, slug: slugify(str(b.slug, 80) || name), imageId: b.imageId ? int(b.imageId, 1) : null, parentId: b.parentId ? int(b.parentId, 1) : null, showOnHome: b.showOnHome === true, description: str(b.description, 50000) || null, seoTitle: str(b.seoTitle, 160) || null, metaDescription: str(b.metaDescription, 320) || null, seoKeywords: str(b.seoKeywords, 500) || null, canonicalUrl: str(b.canonicalUrl, 500) || null, faqs: faqs(b.faqs), sortOrder: int(b.sortOrder ?? 0, 0, 1000) }).returning();
    await audit(db, { userId: u.id, ...m }, "category.create", "category", c.id, null, c);
    return c;
  } },
  { method: "POST", pattern: "admin/categories/:id", handler: async (req, p, m) => {
    const u = await requireApi("PRODUCTS_EDIT");
    const id = idParam(p.id);
    const b = await body(req);
    const [old] = await db.select().from(categories).where(eq(categories.id, id));
    if (!old) throw new HttpError(404, "یافت نشد");
    if (b.delete === true) {
      const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(products).where(and(eq(products.categoryId, id), sql`${products.status} <> 'deleted'`));
      const [{ k }] = await db.select({ k: sql<number>`count(*)::int` }).from(categories).where(eq(categories.parentId, id));
      if (n > 0 || k > 0) throw new HttpError(400, "این دسته دارای محصول یا زیر‌دسته است و قابل حذف نیست");
      await db.delete(categories).where(eq(categories.id, id));
      await audit(db, { userId: u.id, ...m }, "category.delete", "category", id, old, null);
      return { ok: true };
    }
    const parentId = b.parentId ? int(b.parentId, 1) : null;
    if (parentId === id) throw new HttpError(400, "دسته نمی‌تواند والد خودش باشد");
    const patch = { name: str(b.name, 80) || old.name, slug: slugify(str(b.slug, 80) || old.slug), imageId: b.imageId === undefined ? old.imageId : b.imageId ? int(b.imageId, 1) : null, parentId, showOnHome: b.showOnHome === undefined ? old.showOnHome : b.showOnHome === true, description: str(b.description, 50000) || null, seoTitle: str(b.seoTitle, 160) || null, metaDescription: str(b.metaDescription, 320) || null, seoKeywords: str(b.seoKeywords, 500) || null, canonicalUrl: str(b.canonicalUrl, 500) || null, faqs: faqs(b.faqs), sortOrder: int(b.sortOrder ?? old.sortOrder, 0, 1000) };
    await db.update(categories).set(patch).where(eq(categories.id, id));
    await audit(db, { userId: u.id, ...m }, "category.update", "category", id, old, patch);
    return { ok: true };
  } },

  // ---------- ticket departments ----------
  { method: "POST", pattern: "admin/ticket-departments", handler: async (req, _p, m) => {
    const u = await requireApi("TICKETS_MANAGE");
    const b = await body(req);
    const name = str(b.name, 80);
    if (!name) throw new HttpError(400, "نام دپارتمان الزامی است");
    const key = (str(b.key, 40) || `dep-${Date.now().toString(36)}`).toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const [d] = await db.insert(ticketDepartments).values({ key, name, description: str(b.description, 300) || null, sortOrder: int(b.sortOrder ?? 0, 0, 1000) }).returning();
    await audit(db, { userId: u.id, ...m }, "ticket_department.create", "ticket_department", d.id, null, d);
    return d;
  } },
  { method: "POST", pattern: "admin/ticket-departments/:id", handler: async (req, p, m) => {
    const u = await requireApi("TICKETS_MANAGE");
    const id = idParam(p.id);
    const b = await body(req);
    const [old] = await db.select().from(ticketDepartments).where(eq(ticketDepartments.id, id));
    if (!old) throw new HttpError(404, "یافت نشد");
    const patch = { name: str(b.name, 80) || old.name, description: b.description !== undefined ? str(b.description, 300) || null : old.description, isActive: b.isActive !== undefined ? b.isActive === true : old.isActive, sortOrder: b.sortOrder !== undefined ? int(b.sortOrder, 0, 1000) : old.sortOrder };
    await db.update(ticketDepartments).set(patch).where(eq(ticketDepartments.id, id));
    await audit(db, { userId: u.id, ...m }, "ticket_department.update", "ticket_department", id, old, patch);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/tickets/:id/refer", handler: async (req, p, m) => {
    const u = await requireApi("TICKETS_MANAGE");
    const id = idParam(p.id);
    const b = await body(req);
    const [t] = await db.select().from(tickets).where(eq(tickets.id, id));
    if (!t) throw new HttpError(404, "یافت نشد");
    const [dep] = await db.select().from(ticketDepartments).where(eq(ticketDepartments.key, str(b.department, 40)));
    if (!dep) throw new HttpError(400, "دپارتمان نامعتبر");
    await db.update(tickets).set({ department: dep.key, assigneeId: b.assigneeId ? int(b.assigneeId, 1) : null, status: "in_review", updatedAt: new Date() }).where(eq(tickets.id, id));
    await audit(db, { userId: u.id, ...m }, "ticket.refer", "ticket", id, { department: t.department, assigneeId: t.assigneeId }, { department: dep.key, assigneeId: b.assigneeId ?? null });
    return { ok: true };
  } },

  // ---------- SMS templates ----------
  { method: "POST", pattern: "admin/sms-templates", handler: async (req, _p, m) => {
    const u = await requireApi("SMS_MANAGE");
    const b = await body(req);
    const event = str(b.event, 40);
    if (event !== "manual" && !SMS_EVENTS[event]) throw new HttpError(400, "رویداد نامعتبر");
    const text = str(b.body, 600), title = str(b.title, 100);
    if (!text || !title) throw new HttpError(400, "عنوان و متن الگو الزامی است");
    const parameterMap = b.parameterMap && typeof b.parameterMap === "object" && !Array.isArray(b.parameterMap) ? Object.fromEntries(Object.entries(b.parameterMap as Record<string, unknown>).map(([k,v]) => [str(k,40), str(v,40)]).filter(([k,v]) => !!k && !!v)) : {};
    const [t] = await db.insert(smsTemplates).values({ event, title, body: text, patternId: str(b.patternId, 40) || null, variables: extractVars(text), parameterMap, isActive: b.isActive !== false }).returning();
    await audit(db, { userId: u.id, ...m }, "sms.template_create", "sms_template", t.id, null, { event, title });
    return t;
  } },
  { method: "POST", pattern: "admin/sms-templates/:id", handler: async (req, p, m) => {
    const u = await requireApi("SMS_MANAGE");
    const id = idParam(p.id);
    const b = await body(req);
    const [t] = await db.select().from(smsTemplates).where(eq(smsTemplates.id, id));
    if (!t) throw new HttpError(404, "یافت نشد");
    if (b.delete === true) {
      if (t.isSystem) throw new HttpError(400, "الگوی سیستمی قابل حذف نیست؛ آن را غیرفعال کنید");
      await db.delete(smsTemplates).where(eq(smsTemplates.id, id));
      await audit(db, { userId: u.id, ...m }, "sms.template_delete", "sms_template", id, { title: t.title }, null);
      return { ok: true };
    }
    const text = b.body !== undefined ? str(b.body, 600) || t.body : t.body;
    const event = b.event !== undefined && (SMS_EVENTS[String(b.event)] || b.event === "manual") ? String(b.event) : t.event;
    const parameterMap = b.parameterMap && typeof b.parameterMap === "object" && !Array.isArray(b.parameterMap) ? Object.fromEntries(Object.entries(b.parameterMap as Record<string, unknown>).map(([k,v]) => [str(k,40), str(v,40)]).filter(([k,v]) => !!k && !!v)) : t.parameterMap;
    const patch = { title: str(b.title, 100) || t.title, body: text, variables: extractVars(text), event: t.isSystem ? t.event : event, patternId: b.patternId !== undefined ? str(b.patternId, 40) || null : t.patternId, parameterMap, isActive: b.isActive !== undefined ? b.isActive === true : t.isActive };
    await db.update(smsTemplates).set(patch).where(eq(smsTemplates.id, id));
    await audit(db, { userId: u.id, ...m }, "sms.template_update", "sms_template", id, { isActive: t.isActive, body: t.body }, patch);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/sms/send", handler: async (req, _p, m) => {
    const u = await requireApi("SMS_MANAGE");
    rateLimit(`smssend:${u.id}`, 10, 60_000);
    const b = await body(req);
    const templateId = int(b.templateId, 1);
    const vars = (b.vars && typeof b.vars === "object" ? b.vars : {}) as Record<string, string>;
    const clean = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k.slice(0, 30), str(v, 100)]));
    let phones: string[] = [];
    const target = String(b.target ?? "phones");
    if (target === "customers") phones = (await db.select({ p: users.phone }).from(users).where(and(eq(users.role, "customer"), eq(users.isActive, true)))).map((x) => x.p);
    else if (target === "sellers") phones = (await db.select({ p: users.phone }).from(sellers).innerJoin(users, eq(users.id, sellers.userId)).where(eq(sellers.status, "approved"))).map((x) => x.p);
    else phones = str(b.phones, 2000).split(/[\s,،]+/).filter(Boolean);
    phones = Array.from(new Set(phones)).filter((x) => /^09\d{9}$/.test(x)).slice(0, 500);
    if (!phones.length) throw new HttpError(400, "هیچ شماره معتبری یافت نشد");
    const r = await sendTemplateTo(templateId, phones, clean);
    await audit(db, { userId: u.id, ...m }, "sms.manual_send", "sms_template", templateId, null, { target, count: phones.length, ...r });
    return r;
  } },
  { method: "POST", pattern: "admin/sms/logs/:id/retry", handler: async (_r, p, m) => {
    const u = await requireApi("SMS_MANAGE");
    rateLimit(`smsretry:${u.id}`, 10, 60_000);
    const st = await retryLog(idParam(p.id));
    if (!st) throw new HttpError(400, "فقط پیامک‌های ناموفق قابل ارسال مجدد هستند");
    await audit(db, { userId: u.id, ...m }, "sms.retry", "sms_log", p.id, null, { status: st });
    return { status: st };
  } },

  // ---------- chart of accounts ----------
  { method: "POST", pattern: "admin/accounts", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const b = await body(req);
    const level = String(b.level);
    if (!["group", "general", "subsidiary"].includes(level)) throw new HttpError(400, "سطح نامعتبر");
    const code = str(b.code, 12), name = str(b.name, 120);
    if (!/^\d{1,12}$/.test(code) || !name) throw new HttpError(400, "کد عددی و نام الزامی است");
    let type = String(b.type);
    const cashAccountType = b.cashAccountType === "bank" || b.cashAccountType === "cash" || b.cashAccountType === "petty_cash" ? b.cashAccountType : null;
    let parentId: number | null = null;
    if (level !== "group") {
      const [parent] = await db.select().from(accounts).where(eq(accounts.id, int(b.parentId, 1)));
      if (!parent) throw new HttpError(400, "حساب والد الزامی است");
      if ((level === "general" && parent.level !== "group") || (level === "subsidiary" && parent.level !== "general" && parent.level !== "group")) throw new HttpError(400, "سطح حساب والد نامعتبر است");
      if (!code.startsWith(parent.code)) throw new HttpError(400, `کد باید با کد والد (${parent.code}) شروع شود`);
      parentId = parent.id; type = parent.type;
    } else if (!["asset", "liability", "equity", "revenue", "expense"].includes(type)) throw new HttpError(400, "ماهیت حساب نامعتبر");
    if (cashAccountType && (level !== "subsidiary" || type !== "asset")) throw new HttpError(400, "بانک، صندوق یا تنخواه باید حساب معین از نوع دارایی باشد");
    const [a] = await db.insert(accounts).values({ code, name, level, type, parentId, cashAccountType }).returning();
    await audit(db, { userId: u.id, ...m }, "account.create", "account", a.id, null, a);
    return a;
  } },
  { method: "POST", pattern: "admin/accounts/:id", handler: async (req, p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const id = idParam(p.id);
    const b = await body(req);
    const [a] = await db.select().from(accounts).where(eq(accounts.id, id));
    if (!a) throw new HttpError(404, "یافت نشد");
    if (b.delete === true) {
      const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(journalLines).where(eq(journalLines.accountId, id));
      const [{ k }] = await db.select({ k: sql<number>`count(*)::int` }).from(accounts).where(eq(accounts.parentId, id));
      if (n || k) throw new HttpError(400, "حساب دارای گردش یا زیرحساب است و قابل حذف نیست");
      await db.delete(accounts).where(eq(accounts.id, id));
      await audit(db, { userId: u.id, ...m }, "account.delete", "account", id, a, null);
      return { ok: true };
    }
    const name = str(b.name, 120) || a.name;
    const cashAccountType = b.cashAccountType === undefined ? a.cashAccountType : b.cashAccountType === "bank" || b.cashAccountType === "cash" || b.cashAccountType === "petty_cash" ? b.cashAccountType : null;
    if (cashAccountType && (a.level !== "subsidiary" || a.type !== "asset")) throw new HttpError(400, "بانک، صندوق یا تنخواه باید حساب معین از نوع دارایی باشد");
    await db.update(accounts).set({ name, cashAccountType }).where(eq(accounts.id, id));
    await audit(db, { userId: u.id, ...m }, "account.update", "account", id, { name: a.name, cashAccountType: a.cashAccountType }, { name, cashAccountType });
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/detail-accounts", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const b = await body(req);
    const code = str(b.code, 20), name = str(b.name, 120);
    if (!code || !name) throw new HttpError(400, "کد و نام الزامی است");
    let level = 1, parentId: number | null = null;
    if (b.parentId) {
      const [parent] = await db.select().from(detailAccounts).where(eq(detailAccounts.id, int(b.parentId, 1)));
      if (!parent) throw new HttpError(400, "والد نامعتبر");
      if (parent.level >= 3) throw new HttpError(400, "تفصیلی حداکثر ۳ سطح دارد");
      level = parent.level + 1; parentId = parent.id;
    }
    const [d] = await db.insert(detailAccounts).values({ code, name, level, parentId }).returning();
    await audit(db, { userId: u.id, ...m }, "detail_account.create", "detail_account", d.id, null, d);
    return d;
  } },
  { method: "POST", pattern: "admin/detail-accounts/:id", handler: async (req, p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const id = idParam(p.id);
    const b = await body(req);
    const [d] = await db.select().from(detailAccounts).where(eq(detailAccounts.id, id));
    if (!d) throw new HttpError(404, "یافت نشد");
    const patch = { name: str(b.name, 120) || d.name, isActive: b.isActive !== undefined ? b.isActive === true : d.isActive };
    await db.update(detailAccounts).set(patch).where(eq(detailAccounts.id, id));
    await audit(db, { userId: u.id, ...m }, "detail_account.update", "detail_account", id, d, patch);
    return { ok: true };
  } },
  { method: "GET", pattern: "admin/accounting/payment-accounts", handler: async () => {
    await requireApi("ACCOUNTING_MANAGE");
    return listCashAccounts(db);
  } },
  { method: "POST", pattern: "admin/accounting/gateway-settlement", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE"), b = await body(req);
    const gatewayName = str(b.gatewayName, 120), paymentAccountId = int(b.paymentAccountId, 1);
    const gross = int(b.gross, 1, 1_000_000_000_000), fee = int(b.fee ?? 0, 0, 1_000_000_000_000), net = int(b.net, 1, 1_000_000_000_000);
    if (!gatewayName) throw new HttpError(400, "نام درگاه الزامی است");
    if (gross !== fee + net) throw new HttpError(400, "مبلغ ناخالص باید برابر جمع مبلغ واریزی و کارمزد باشد");
    const date = parseDate(b.date), tracking = str(b.tracking, 120);
    return db.transaction(async (tx) => {
      let gatewayDetailId: number, gatewayLabel = gatewayName;
      if (gatewayName.startsWith("pos:")) {
        const terminalId = int(gatewayName.slice(4), 1);
        const [terminal] = await tx.select().from(posTerminals).where(and(eq(posTerminals.id, terminalId), isNull(posTerminals.sellerId))).for("update");
        if (!terminal || (terminal.settlementMode !== "clearing" && !terminal.clearingDetailId)) throw new HttpError(400, "کارتخوان برای ثبت در وجوه در راه تنظیم نشده است");
        let detailId = terminal.clearingDetailId;
        if (!detailId) {
          const detail = await ensurePaymentDetail(tx, "GATEWAY", `کارتخوان فروش حضوری #${terminal.id}`);
          detailId = detail.id;
          await tx.update(posTerminals).set({ clearingDetailId: detailId, updatedAt: new Date() }).where(eq(posTerminals.id, terminal.id));
        }
        gatewayDetailId = detailId;
        gatewayLabel = `کارتخوان · ${terminal.name}`;
      } else {
        gatewayDetailId = (await ensurePaymentDetail(tx, "GATEWAY", gatewayName)).id;
      }
      const bank = await requireCashAccount(tx, paymentAccountId);
      const lines = [
        { code: bank.code, debit: net, description: `واریز خالص تسویه ${gatewayLabel}${tracking ? ` · پیگیری ${tracking}` : ""}` },
        ...(fee ? [{ code: "5203", debit: fee, detail1Id: gatewayDetailId, description: `کارمزد تسویه ${gatewayLabel}` }] : []),
        { code: "1101", credit: gross, detail1Id: gatewayDetailId, description: `خروج وجه از ${gatewayLabel}` },
      ];
      const entry = await postJournal(tx, `تسویه ${gatewayLabel}${tracking ? ` · ${tracking}` : ""}`, lines, { type: "gateway_settlement", id: 0 }, u.id, date);
      await audit(tx, { userId: u.id, ...m }, "accounting.gateway_settlement", "journal", entry?.id ?? null, null, { gatewayName: gatewayLabel, paymentAccountId, gross, fee, net, tracking });
      return { id: entry?.id };
    });
  } },
  { method: "POST", pattern: "admin/accounting/bank-expense", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE"), b = await body(req);
    const paymentAccountId = int(b.paymentAccountId, 1), code = str(b.expenseCode, 12), amount = int(b.amount, 1, 1_000_000_000_000);
    const description = str(b.description, 240);
    if (!description) throw new HttpError(400, "شرح هزینه الزامی است");
    const [expense] = await db.select().from(accounts).where(eq(accounts.code, code));
    if (!expense || expense.type !== "expense" || expense.level !== "subsidiary") throw new HttpError(400, "حساب هزینه معتبر نیست");
    const date = parseDate(b.date), tracking = str(b.tracking, 120);
    return db.transaction(async (tx) => {
      const bank = await requireCashAccount(tx, paymentAccountId);
      const entry = await postJournal(tx, `پرداخت هزینه از ${bank.name}: ${description}${tracking ? ` · ${tracking}` : ""}`,
        [{ code, debit: amount, description }, { code: bank.code, credit: amount, description: `پرداخت از ${bank.name}` }],
        { type: "bank_expense", id: 0 }, u.id, date);
      await audit(tx, { userId: u.id, ...m }, "accounting.bank_expense", "journal", entry?.id ?? null, null, { paymentAccountId, code, amount, description, tracking });
      return { id: entry?.id };
    });
  } },
  { method: "POST", pattern: "admin/journal2", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const b = await body(req);
    const raw = Array.isArray(b.lines) ? (b.lines as Record<string, unknown>[]) : [];
    const lines = raw.map((l) => ({
      code: str(l.code, 12), debit: int(l.debit ?? 0), credit: int(l.credit ?? 0), description: str(l.description, 200) || undefined,
      detail1Id: l.detail1Id ? int(l.detail1Id, 1) : null, detail2Id: l.detail2Id ? int(l.detail2Id, 1) : null, detail3Id: l.detail3Id ? int(l.detail3Id, 1) : null,
    })).filter((l) => l.debit > 0 || l.credit > 0);
    if (lines.length < 2) throw new HttpError(400, "سند حداقل دو آرتیکل دارد");
    if (lines.some((l) => l.debit > 0 && l.credit > 0)) throw new HttpError(400, "هر آرتیکل فقط بدهکار یا بستانکار است");
    const d = lines.reduce((a, l) => a + l.debit, 0), c = lines.reduce((a, l) => a + l.credit, 0);
    if (d !== c) throw new HttpError(400, "جمع بدهکار و بستانکار برابر نیست");
    const ids = lines.flatMap((l) => [l.detail1Id, l.detail2Id, l.detail3Id]).filter(Boolean) as number[];
    if (ids.length) {
      const found = await db.select().from(detailAccounts).where(inArray(detailAccounts.id, ids));
      if (found.length !== new Set(ids).size) throw new HttpError(400, "حساب تفصیلی نامعتبر");
      for (const l of lines) for (const [k, lvl] of [["detail1Id", 1], ["detail2Id", 2], ["detail3Id", 3]] as const) {
        const v = l[k];
        if (v && found.find((f) => f.id === v)!.level !== lvl) throw new HttpError(400, `تفصیلی سطح ${lvl} نامعتبر است`);
      }
    }
    const leaf = await db.select().from(accounts).where(inArray(accounts.code, lines.map((l) => l.code)));
    if (leaf.some((a) => a.level !== "subsidiary")) throw new HttpError(400, "ثبت فقط روی حساب معین مجاز است");
    const e = await db.transaction(async (tx) => {
      const e = await postJournal(tx, str(b.description, 300) || "سند دستی", lines, { type: "manual", id: 0 }, u.id, parseDate(b.date));
      await audit(tx, { userId: u.id, ...m }, "journal.create", "journal", e?.id ?? null, null, { lines: lines.length, amount: d, date: b.date });
      return e;
    });
    return { id: e?.id };
  } },
  { method: "PUT", pattern: "admin/journal/:id", handler: async (req, p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE"), id = idParam(p.id), b = await body(req);
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    if (!entry) throw new HttpError(404, "سند یافت نشد");
    if (entry.status !== "posted" || entry.reversalOf) throw new HttpError(400, "فقط اسناد قطعی و برگشت‌نخورده قابل ویرایش هستند");
    const raw = Array.isArray(b.lines) ? (b.lines as Record<string, unknown>[]) : [];
    const lines = raw.map((l) => ({ code: str(l.code, 12), debit: int(l.debit ?? 0), credit: int(l.credit ?? 0), description: str(l.description, 200) || undefined,
      detail1Id: l.detail1Id ? int(l.detail1Id, 1) : null, detail2Id: l.detail2Id ? int(l.detail2Id, 1) : null, detail3Id: l.detail3Id ? int(l.detail3Id, 1) : null })).filter((l) => l.debit > 0 || l.credit > 0);
    if (lines.length < 2 || lines.some((l) => l.debit > 0 && l.credit > 0)) throw new HttpError(400, "سند باید حداقل دو آرتیکل متوازن داشته باشد");
    const debit = lines.reduce((sum, l) => sum + l.debit, 0), credit = lines.reduce((sum, l) => sum + l.credit, 0);
    if (!Number.isSafeInteger(debit) || debit !== credit) throw new HttpError(400, "جمع بدهکار و بستانکار برابر نیست");
    const uniqueCodes = [...new Set(lines.map((l) => l.code))];
    const accountsForLines = await db.select().from(accounts).where(inArray(accounts.code, uniqueCodes));
    if (accountsForLines.length !== uniqueCodes.length || accountsForLines.some((a) => a.level !== "subsidiary")) throw new HttpError(400, "همه حساب‌ها باید معین معتبر باشند");
    const detailIds = [...new Set(lines.flatMap((l) => [l.detail1Id, l.detail2Id, l.detail3Id]).filter((v): v is number => !!v))];
    const detailsFound = detailIds.length ? await db.select().from(detailAccounts).where(inArray(detailAccounts.id, detailIds)) : [];
    if (detailsFound.length !== detailIds.length) throw new HttpError(400, "حساب تفصیلی معتبر نیست");
    const date = parseDate(b.date), description = str(b.description, 300) || entry.description;
    await db.transaction(async (tx) => {
      const [locked] = await tx.select().from(journalEntries).where(eq(journalEntries.id, id)).for("update");
      if (!locked || locked.status !== "posted" || locked.reversalOf) throw new HttpError(409, "سند در همین زمان تغییر کرده یا قابل ویرایش نیست");
      const oldLines = await tx.select().from(journalLines).where(eq(journalLines.entryId, id)).orderBy(journalLines.id);
      for (let i = 0; i < lines.length; i++) for (const [key, level] of [["detail1Id", 1], ["detail2Id", 2], ["detail3Id", 3]] as const) {
        const detailId = lines[i][key];
        if (detailId && detailsFound.find((d) => d.id === detailId)?.level !== level && detailId !== oldLines[i]?.[key]) throw new HttpError(400, `تفصیلی سطح ${level} نامعتبر است`);
      }
      await tx.update(journalEntries).set({ description, entryDate: date }).where(eq(journalEntries.id, id));
      await tx.delete(journalLines).where(eq(journalLines.entryId, id));
      const accountByCode = new Map(accountsForLines.map((a) => [a.code, a.id]));
      await tx.insert(journalLines).values(lines.map((line) => ({ entryId: id, accountId: accountByCode.get(line.code)!, debit: line.debit, credit: line.credit, description: line.description, detail1Id: line.detail1Id, detail2Id: line.detail2Id, detail3Id: line.detail3Id })));
      await audit(tx, { userId: u.id, ...m }, "journal.update", "journal", id, { description: locked.description, entryDate: locked.entryDate, lines: oldLines }, { description, entryDate: date, lines });
    });
    return { ok: true };
  } },

  // ---------- customer profile ----------
  { method: "POST", pattern: "me/avatar", handler: async (req, _p, m) => {
    const u = await requireApi(), b = await body(req), mediaId = b.mediaId ? int(b.mediaId, 1) : null;
    if (mediaId) {
      const [file] = await db.select({ id: media.id }).from(media).where(and(eq(media.id, mediaId), eq(media.uploadedBy, u.id), sql`${media.mime} like 'image/%'`));
      if (!file) throw new HttpError(403, "تصویر پروفایل معتبر نیست");
    }
    await db.update(users).set({ avatarMediaId: mediaId }).where(eq(users.id, u.id));
    await audit(db, { userId: u.id, ...m }, "user.avatar_update", "user", u.id, null, { mediaId });
    return { ok: true, mediaId };
  } },
  { method: "POST", pattern: "me/profile", handler: async (req, _p, m) => {
    const u = await requireApi();
    const b = await body(req);
    const name = str(b.name, 100);
    const email = str(b.email, 120);
    if (!name) throw new HttpError(400, "نام الزامی است");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, "ایمیل نامعتبر");
    const digits=(v:unknown,max:number)=>str(v,max).replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
    const nationalId=digits(b.nationalId,20),companyNationalId=digits(b.companyNationalId,20);
    if(nationalId&&!/^\d{10}$/.test(nationalId))throw new HttpError(400,"کد ملی باید ۱۰ رقم باشد");
    if(companyNationalId&&!/^\d{11}$/.test(companyNationalId))throw new HttpError(400,"شناسه ملی شرکت باید ۱۱ رقم باشد");
    const smsConsent=b.smsConsent===undefined ? undefined : b.smsConsent===true;
    const patch:Record<string,unknown>={name,email:email||null};
    if("birthdate" in b)patch.birthdate=dateOnly(b.birthdate);
    if("nationalId" in b)patch.nationalId=nationalId||null;
    if("companyName" in b)patch.companyName=str(b.companyName,200)||null;
    if("companyNationalId" in b)patch.companyNationalId=companyNationalId||null;
    if("companyManager" in b)patch.companyManager=str(b.companyManager,120)||null;
    if(smsConsent!==undefined)patch.smsConsent=smsConsent;
    const [saved]=await db.update(users).set(patch).where(eq(users.id,u.id)).returning({id:users.id,name:users.name,phone:users.phone,birthdate:users.birthdate,smsConsent:users.smsConsent});
    if("birthdate" in b||"smsConsent" in b)await db.insert(centralLoyaltyMembers).values({name:saved.name,phone:saved.phone,birthdate:saved.birthdate,smsConsent:saved.smsConsent}).onConflictDoUpdate({target:centralLoyaltyMembers.phone,set:{name:saved.name,birthdate:saved.birthdate,smsConsent:saved.smsConsent,updatedAt:new Date()}});
    await audit(db, { userId: u.id, ...m }, "user.profile_update", "user", u.id, null, { name, email, hasBirthdate:!!saved.birthdate, hasNationalId:!!nationalId, hasCompanyIdentity:!!companyNationalId, smsConsent });
    return { ok: true };
  } },
  { method: "POST", pattern: "me/password", handler: async (req, _p, m) => {
    const u = await requireApi();
    rateLimit(`pw:${u.id}`, 5, 60_000);
    const b = await body(req);
    const [row] = await db.select().from(users).where(eq(users.id, u.id));
    if (!verifyPassword(str(b.current, 200), row.passwordHash)) throw new HttpError(400, "رمز فعلی اشتباه است");
    const next = str(b.next, 200);
    if (next.length < 8) throw new HttpError(400, "رمز جدید حداقل ۸ کاراکتر");
    await db.update(users).set({ passwordHash: hashPassword(next) }).where(eq(users.id, u.id));
    await audit(db, { userId: u.id, ...m }, "user.password_change", "user", u.id);
    return { ok: true };
  } },
];
