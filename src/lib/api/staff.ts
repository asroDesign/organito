import { createInventoryDocument } from "../services/inventory-documents";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, inventoryParties, inventorySupplierPayments, inventoryProductConsumables, orderConsumptions, inventoryConsignmentLots, journalLines, orderItems, orderCostEntries, orders, payments, centralPosSales, centralPosItems, sellerPosSales, sellers, settings, smsTemplates, tickets, users, sellerShipments, sellerPosItems, ticketMessages, ticketDepartments, notifications, inventoryWarehouses, inventoryWarehouseStock, productVariants, products, sellerOffers, stockMovements } from "@/db/schema";
import { requireApi, rateLimit, hashPassword } from "../auth";
import { audit } from "../audit";
import { listCashAccounts, postJournal, requireCashAccount, reverseJournal } from "../accounting";
import { HttpError, int, str, genNumber } from "../util";
import { PERMISSIONS, ROLES } from "../rbac";
import { DEFAULT_SETTINGS } from "../settings";
import { sendSms, SMS_EVENTS } from "../sms";
import { cancelOrder, changeOrderStatus, payOrder, updateShipment } from "../services/orders";
import { receiveStock, repackStock, saveProduct, setBuyBox, setOfferStatus, setProductStatus, upsertOffer } from "../services/catalog";
import { requestWithdrawal, reviewWithdrawal } from "../services/wallet";
import { sellerQuote, staffSupplyAction, type SupplyAction } from "../services/supply";
import { body, idParam, type Route } from "./router";
import { assertSellerAllowed } from "../services/kyc";
import { ensureInventoryPartyDetail } from "../services/inventory-accounting";
import { ensurePrimaryWarehouse } from "../services/warehouse-stock-report";

async function requireSeller() {
  const u = await requireApi();
  if (!u.sellerId) throw new HttpError(403, "فقط تأمین‌کنندگان");
  return u as typeof u & { sellerId: number };
}

export const staffRoutes: Route[] = [
  { method: "GET", pattern: "admin/inventory/consumables", handler: async () => {
    await requireApi("INVENTORY_MANAGE");
    const [productRows, variantRows, recipes] = await Promise.all([
      db.select({ id: products.id, name: products.nameFa, sku: products.sku, unit: products.inventoryBaseUnit }).from(products).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted'`).orderBy(products.nameFa),
      db.select({ id: productVariants.id, productId: productVariants.productId, title: productVariants.title, unit: productVariants.inventoryUnit }).from(productVariants).innerJoin(products, eq(products.id, productVariants.productId)).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted' and ${productVariants.deletedAt} is null`).orderBy(products.nameFa, productVariants.title),
      db.select().from(inventoryProductConsumables).orderBy(inventoryProductConsumables.id),
    ]);
    return { products: productRows.map((product) => ({ ...product, variants: variantRows.filter((variant) => variant.productId === product.id) })), recipes };
  } },
  { method: "PUT", pattern: "admin/inventory/consumables/:productId", handler: async (req, p, meta) => {
    const user = await requireApi("INVENTORY_MANAGE"), productId = idParam(p.productId), b = await body(req);
    const variantId = b.variantId ? int(b.variantId, 1) : null;
    const components = Array.isArray(b.components) ? b.components.slice(0, 40).map((row) => ({ productId: int(row.productId, 1), variantId: row.variantId ? int(row.variantId, 1) : null, quantityPerItem: int(row.quantityPerItem, 1, 1_000_000) })) : [];
    if (!Array.isArray(b.components) || b.components.length > 40) throw new HttpError(400, "حداکثر ۴۰ قلم مصرفی برای هر کالا قابل ثبت است");
    const keys = components.map((row) => `${row.productId}:${row.variantId ?? 0}`);
    if (new Set(keys).size !== keys.length) throw new HttpError(400, "اقلام تکراری را حذف کنید");
    await db.transaction(async (tx) => {
      const [finished] = await tx.select({ id: products.id }).from(products).where(and(eq(products.id, productId), sql`${products.source} = 'central' and ${products.status} <> 'deleted'`));
      if (!finished) throw new HttpError(404, "کالای تولیدشده پیدا نشد");
      if (variantId) {
        const [variant] = await tx.select({ id: productVariants.id }).from(productVariants).where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId), isNull(productVariants.deletedAt)));
        if (!variant) throw new HttpError(400, "تنوع کالای تولیدشده معتبر نیست");
      }
      for (const component of components) {
        if (component.productId === productId && component.variantId === variantId) throw new HttpError(400, "کالا نمی‌تواند مصرف‌کنندهٔ خودش باشد");
        const [material] = await tx.select({ id: products.id }).from(products).where(and(eq(products.id, component.productId), sql`${products.source} = 'central' and ${products.status} <> 'deleted'`));
        if (!material) throw new HttpError(400, "یکی از اقلام مصرفی در انبار مرکزی معتبر نیست");
        if (component.variantId) {
          const [variant] = await tx.select({ id: productVariants.id }).from(productVariants).where(and(eq(productVariants.id, component.variantId), eq(productVariants.productId, component.productId), isNull(productVariants.deletedAt)));
          if (!variant) throw new HttpError(400, "تنوع یکی از اقلام مصرفی معتبر نیست");
        }
      }
      await tx.delete(inventoryProductConsumables).where(and(eq(inventoryProductConsumables.productId, productId), variantId ? eq(inventoryProductConsumables.variantId, variantId) : isNull(inventoryProductConsumables.variantId)));
      if (components.length) await tx.insert(inventoryProductConsumables).values(components.map((row) => ({ productId, variantId, materialProductId: row.productId, materialVariantId: row.variantId, quantityPerItem: row.quantityPerItem })));
      await audit(tx, { userId: user.id, ...meta }, "inventory.consumables.update", "product", productId, null, { variantId, components });
    });
    return { ok: true };
  } },
  { method: "GET", pattern: "admin/order-details/:kind/:id", handler: async (_req, p) => {
    await requireApi("ORDERS_VIEW");
    const id = idParam(p.id), kind = str(p.kind, 20);
    if (kind === "online") {
      const [order] = await db.select({ id: orders.id, number: orders.number, status: orders.status, paymentStatus: orders.paymentStatus, total: orders.total, itemsSubtotal: orders.itemsSubtotal, sellerShippingTotal: orders.sellerShippingTotal, centralShipping: orders.centralShipping, discount: orders.discount, tax: orders.tax, address: orders.address, createdAt: orders.createdAt, fulfillmentType: orders.fulfillmentType, pickupCenterName: orders.pickupCenterName, pickupStatus: orders.pickupStatus, discountCode: orders.discountCode }).from(orders).where(eq(orders.id, id));
      if (!order) throw new HttpError(404, "سفارش پیدا نشد");
      const [[customer], items, paymentRows, shipmentRows] = await Promise.all([
        db.select({ name: users.name, phone: users.phone }).from(users).innerJoin(orders, eq(orders.customerId, users.id)).where(eq(orders.id, id)),
        db.select({ id: orderItems.id, title: orderItems.title, quantity: orderItems.qty, unitPrice: orderItems.unitPrice, lineTotal: orderItems.lineTotal, unitCost: orderItems.unitCost, productId: orderItems.productId, variantId: orderItems.variantId, offerId: orderItems.offerId, sellerId: orderItems.sellerId }).from(orderItems).where(eq(orderItems.orderId, id)),
        db.select({ id: payments.id, method: payments.method, status: payments.status, amount: payments.amount, refCode: payments.refCode, gateway: payments.gateway, paidAt: payments.paidAt, trackingCode: payments.trackingCode, receiptMediaId: payments.receiptMediaId, payerName: payments.payerName, bankName: payments.bankName, cardMasked: payments.cardMasked, note: payments.note }).from(payments).where(eq(payments.orderId, id)).orderBy(payments.id),
        db.select({ status: sellerShipments.status }).from(sellerShipments).where(eq(sellerShipments.orderId, id)),
      ]);
      const activeShipments = shipmentRows.filter((shipment) => shipment.status !== "cancelled");
      const statusChoices = [order.status];
      if (order.paymentStatus === "paid") {
        if (["paid", "processing"].includes(order.status)) statusChoices.push("processing");
        if (order.fulfillmentType !== "pickup" && activeShipments.length && activeShipments.every((shipment) => ["shipped", "delivered"].includes(shipment.status))) statusChoices.push("shipped");
        if (order.fulfillmentType === "pickup" ? order.pickupStatus === "completed" : activeShipments.length > 0 && activeShipments.every((shipment) => shipment.status === "delivered")) statusChoices.push("completed");
      }
      const [costs, consumptionsRaw, variantOptions, productOptions, consignedRows] = await Promise.all([
        db.select().from(orderCostEntries).where(eq(orderCostEntries.orderId, id)).orderBy(orderCostEntries.createdAt),
        db.select({ row: orderConsumptions, productName: products.nameFa, variantTitle: productVariants.title, unit: sql<string>`coalesce(${productVariants.inventoryUnit}, ${products.inventoryBaseUnit})` }).from(orderConsumptions).innerJoin(products, eq(products.id, orderConsumptions.productId)).leftJoin(productVariants, eq(productVariants.id, orderConsumptions.variantId)).where(eq(orderConsumptions.orderId, id)).orderBy(orderConsumptions.id),
        db.select({ productId: productVariants.productId, variantId: productVariants.id, productName: products.nameFa, title: productVariants.title, unit: productVariants.inventoryUnit, onHand: productVariants.onHand, reserved: productVariants.reserved, unitCost: sql<number>`coalesce(${productVariants.costPrice}, ${products.avgCost}, 0)::bigint` }).from(productVariants).innerJoin(products, eq(products.id, productVariants.productId)).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted' and ${productVariants.deletedAt} is null`),
        db.select({ productId: products.id, productName: products.nameFa, unit: products.inventoryBaseUnit, onHand: products.onHand, reserved: products.reserved, unitCost: sql<number>`coalesce(${products.avgCost}, 0)::bigint` }).from(products).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted' and not exists (select 1 from product_variants v where v.product_id = ${products.id} and v.deleted_at is null)`),
        db.select({ productId: inventoryConsignmentLots.productId, variantId: inventoryConsignmentLots.variantId, quantity: sql<number>`sum(${inventoryConsignmentLots.remainingQty})::int` }).from(inventoryConsignmentLots).where(sql`${inventoryConsignmentLots.remainingQty} > 0 and ${inventoryConsignmentLots.warehouseId} is null`).groupBy(inventoryConsignmentLots.productId, inventoryConsignmentLots.variantId),
      ]);
      const consignedByKey = new Map(consignedRows.map((row) => [`${row.productId}:${row.variantId ?? 0}`, row.quantity]));
      const consumableOptions = [
        ...variantOptions.map((row) => ({ productId: row.productId, variantId: row.variantId, label: `${row.productName} · ${row.title}`, unit: row.unit, available: Math.max(0, row.onHand - row.reserved - (consignedByKey.get(`${row.productId}:${row.variantId}`) ?? 0)), unitCost: Number(row.unitCost) })),
        ...productOptions.map((row) => ({ productId: row.productId, variantId: null, label: row.productName, unit: row.unit, available: Math.max(0, row.onHand - row.reserved - (consignedByKey.get(`${row.productId}:0`) ?? 0)), unitCost: Number(row.unitCost) })),
      ].sort((a, b) => a.label.localeCompare(b.label, "fa"));
      const paymentAccounts = await listCashAccounts(db);
      return { kind, order: { ...order, statusChoices: [...new Set(statusChoices)] }, customer: customer ?? null, items, payments: paymentRows, paymentAccounts, consumableOptions, consumptions: consumptionsRaw.map(({ row, productName, variantTitle, unit }) => ({ ...row, productName, variantTitle, unit })), costs: costs.map((cost) => ({ ...cost, itemTitle: items.find((item) => item.id === cost.orderItemId)?.title ?? null })) };
    }
    if (kind === "central") {
      const [sale] = await db.select().from(centralPosSales).where(eq(centralPosSales.id, id));
      if (!sale) throw new HttpError(404, "فاکتور فروش حضوری پیدا نشد");
      const items = await db.select({ title: centralPosItems.title, quantity: centralPosItems.quantity, unitPrice: centralPosItems.unitPrice, lineTotal: centralPosItems.lineTotal }).from(centralPosItems).where(eq(centralPosItems.saleId, id));
      return { kind, order: { id: sale.id, number: sale.number, status: sale.status, paymentStatus: sale.status === "returned" ? "refunded" : "paid", total: sale.total, itemsSubtotal: sale.subtotal, discount: sale.discount, shippingCost: sale.shippingCost, shippingCity: sale.shippingCity, shippingAddress: sale.shippingAddress, shippingPostalCode: sale.shippingPostalCode, shippingCarrierName: sale.shippingCarrierName, shippingFreightCollect: sale.shippingFreightCollect, shippingTrackingNumber: sale.shippingTrackingNumber, shippingStatus: sale.shippingStatus, createdAt: sale.createdAt, paymentMethod: sale.paymentMethod, settlement: sale.settlement }, customer: { name: sale.customerName, phone: sale.customerPhone }, items, payments: [] };
    }
    if (kind === "seller") {
      const [sale] = await db.select().from(sellerPosSales).where(eq(sellerPosSales.id, id));
      if (!sale) throw new HttpError(404, "فاکتور فروش حضوری پیدا نشد");
      const [[seller], items] = await Promise.all([
        db.select({ shopName: sellers.shopName }).from(sellers).where(eq(sellers.id, sale.sellerId)),
        db.select({ title: sellerPosItems.title, quantity: sellerPosItems.quantity, unitPrice: sellerPosItems.unitPrice, lineTotal: sellerPosItems.lineTotal }).from(sellerPosItems).where(eq(sellerPosItems.saleId, id)),
      ]);
      return { kind, order: { id: sale.id, number: sale.number, status: sale.status, paymentStatus: sale.status === "returned" ? "refunded" : "paid", total: sale.total, itemsSubtotal: sale.subtotal, discount: sale.discount, createdAt: sale.createdAt, paymentMethod: sale.paymentMethod, settlement: sale.settlement, shopName: seller?.shopName ?? "" }, customer: { name: sale.customerName, phone: sale.customerPhone }, items, payments: [] };
    }
    throw new HttpError(400, "نوع سفارش نامعتبر است");
  } },
  { method: "POST", pattern: "admin/orders/:id/costs", handler: async (req, p, meta) => {
    const user = await requireApi("ORDERS_MANAGE"), id = idParam(p.id), b = await body(req);
    const kind = str(b.kind, 20), settlement = str(b.settlement, 20);
    if (!(["purchase", "packaging", "shipping"].includes(kind)) || !(["paid", "payable"].includes(settlement))) throw new HttpError(400, "نوع هزینه یا وضعیت پرداخت معتبر نیست");
    const amount = int(b.amount, 1, 10_000_000_000);
    const supplierName = str(b.supplierName, 120), invoiceNumber = str(b.invoiceNumber, 80), note = str(b.note, 500);
    const paymentAccountId = settlement === "paid" ? int(b.paymentAccountId, 1) : null;
    const result = await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
      if (!order) throw new HttpError(404, "سفارش پیدا نشد");
      if (order.paymentStatus !== "paid" || ["cancelled", "returned"].includes(order.status)) throw new HttpError(409, "هزینه فقط برای سفارش پرداخت‌شده و فعال قابل ثبت است");
      const paymentAccount = paymentAccountId ? await requireCashAccount(tx, paymentAccountId) : null;
      const paymentLocation = paymentAccount?.name ?? "";
      const creditCode = settlement === "paid" ? paymentAccount!.code : "2104";
      let itemId: number | null = null, quantity = 1, unitCost: number | null = null, estimatedAmount = 0, journalEntryId: number | null = null;
      if (kind === "purchase") {
        itemId = int(b.orderItemId, 1);
        quantity = int(b.quantity, 1, 10_000);
        unitCost = int(b.unitCost, 1, 10_000_000_000);
        const total = quantity * unitCost;
        if (!Number.isSafeInteger(total) || total > 10_000_000_000) throw new HttpError(400, "جمع مبلغ خرید بیش از حد مجاز است");
        const [item] = await tx.select().from(orderItems).where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, id))).for("update");
        if (!item || item.offerId) throw new HttpError(400, "این قلم سفارش قابل ثبت خرید مرکزی نیست");
        const priorPurchases = await tx.select({ quantity: orderCostEntries.quantity }).from(orderCostEntries).where(and(eq(orderCostEntries.orderId, id), eq(orderCostEntries.orderItemId, item.id), eq(orderCostEntries.kind, "purchase")));
        const purchasedBefore = priorPurchases.reduce((sum, row) => sum + row.quantity, 0);
        if (purchasedBefore + quantity > item.qty) throw new HttpError(409, "تعداد خرید ثبت‌شده از تعداد قلم سفارش بیشتر می‌شود");

        const soldMovements = await tx.select({ quantity: stockMovements.qty, unitCost: stockMovements.unitCost }).from(stockMovements).where(and(eq(stockMovements.type, "sale_out"), eq(stockMovements.refType, "order"), eq(stockMovements.refId, id), eq(stockMovements.productId, item.productId), item.variantId ? eq(stockMovements.variantId, item.variantId) : sql`${stockMovements.variantId} is null`));
        const soldQuantity = Math.min(item.qty, soldMovements.reduce((sum, row) => sum + Math.max(0, -row.quantity), 0));
        const soldUncosted = Math.max(0, soldQuantity - purchasedBefore);
        const shippedQuantity = Math.min(quantity, soldUncosted);
        const receiveQuantity = quantity - shippedQuantity;
        const totalSoldCost = soldMovements.reduce((sum, row) => sum + Math.max(0, -row.quantity) * Number(row.unitCost ?? 0), 0);
        let estimatedUnitCost = item.unitCost ?? 0;
        if (shippedQuantity && soldQuantity) estimatedUnitCost = Math.round(totalSoldCost / soldQuantity);
        estimatedAmount = estimatedUnitCost * shippedQuantity;

        if (receiveQuantity > 0) {
          if (item.variantId) {
            const [variant] = await tx.select().from(productVariants).where(eq(productVariants.id, item.variantId)).for("update");
            const [product] = await tx.select().from(products).where(eq(products.id, item.productId)).for("update");
            if (!variant || !product) throw new HttpError(409, "کالای سفارش دیگر در دسترس نیست");
            const otherReserved = Math.max(0, variant.reserved - item.qty), available = Math.max(0, variant.onHand - otherReserved);
            if (receiveQuantity > Math.max(0, item.qty - available)) throw new HttpError(409, "این مقدار برای کسری موجودی همین سفارش بیشتر است");
            const oldCost = variant.costPrice ?? product.avgCost;
            const nextCost = Math.round((variant.onHand * oldCost + receiveQuantity * unitCost) / Math.max(1, variant.onHand + receiveQuantity));
            await tx.update(productVariants).set({ onHand: variant.onHand + receiveQuantity, costPrice: nextCost }).where(eq(productVariants.id, variant.id));
          } else {
            const [product] = await tx.select().from(products).where(eq(products.id, item.productId)).for("update");
            if (!product) throw new HttpError(409, "کالای سفارش دیگر در دسترس نیست");
            const otherReserved = Math.max(0, product.reserved - item.qty), available = Math.max(0, product.onHand - otherReserved);
            if (receiveQuantity > Math.max(0, item.qty - available)) throw new HttpError(409, "این مقدار برای کسری موجودی همین سفارش بیشتر است");
            const oldCost = product.avgCost ?? 0;
            const nextCost = Math.round((product.onHand * oldCost + receiveQuantity * unitCost) / Math.max(1, product.onHand + receiveQuantity));
            await tx.update(products).set({ onHand: product.onHand + receiveQuantity, avgCost: nextCost }).where(eq(products.id, product.id));
          }
          await tx.insert(stockMovements).values({ productId: item.productId, variantId: item.variantId, type: "backorder_receive", qty: receiveQuantity, unitCost, refType: "order", refId: id, note: `خرید پس از سفارش ${order.number}${invoiceNumber ? ` · فاکتور ${invoiceNumber}` : ""}`, userId: user.id });
        }
        const purchaseEntry = await postJournal(tx, `خرید پس از سفارش ${order.number} · ${item.title}${supplierName ? ` · ${supplierName}` : ""}${invoiceNumber ? ` · فاکتور ${invoiceNumber}` : ""}${settlement === "paid" ? ` · پرداخت از ${paymentLocation}` : ""}`, [{ code: "1201", debit: total }, { code: creditCode, credit: total, description: settlement === "paid" ? `پرداخت از ${paymentLocation}` : "ثبت حساب پرداختنی" }], { type: "order_procurement", id }, user.id);
        journalEntryId = purchaseEntry?.id ?? null;
        if (shippedQuantity && estimatedAmount !== unitCost * shippedQuantity) {
          const delta = unitCost * shippedQuantity - estimatedAmount;
          const adjustment = delta > 0
            ? [{ code: "5101", debit: delta }, { code: "1201", credit: delta }]
            : [{ code: "1201", debit: -delta }, { code: "5101", credit: -delta }];
          const adjustmentEntry = await postJournal(tx, `اصلاح بهای واقعی خرید سفارش ${order.number}`, adjustment, { type: "order_cost_adjustment", id }, user.id);
          journalEntryId = adjustmentEntry?.id ?? journalEntryId;
        }
      } else {
        const accountCode = kind === "packaging" ? "5202" : "5201";
        const entry = await postJournal(tx, `${kind === "packaging" ? "هزینه بسته‌بندی" : "هزینه ارسال سایت"} سفارش ${order.number}${settlement === "paid" ? ` · پرداخت از ${paymentLocation}` : ""}${note ? ` · ${note}` : ""}`, [{ code: accountCode, debit: amount }, { code: creditCode, credit: amount, description: settlement === "paid" ? `پرداخت از ${paymentLocation}` : "ثبت حساب پرداختنی" }], { type: "order_fulfillment_cost", id }, user.id);
        journalEntryId = entry?.id ?? null;
      }
      const [entry] = await tx.insert(orderCostEntries).values({ orderId: id, orderItemId: itemId, kind, quantity, amount: kind === "purchase" ? quantity * (unitCost ?? 0) : amount, unitCost, supplierName: supplierName || null, invoiceNumber: invoiceNumber || null, settlement, paymentLocation: settlement === "paid" ? paymentLocation : null, paymentAccountId, estimatedAmount, journalEntryId, userId: user.id }).returning();
      await audit(tx, { userId: user.id, ...meta }, "order.cost.create", "order", id, null, entry);
      return entry;
    });
    return { ok: true, entry: result };
  } },
  { method: "PUT", pattern: "admin/orders/:id/consumptions", handler: async (req, p, meta) => {
    const user = await requireApi("ORDERS_MANAGE"), id = idParam(p.id), b = await body(req);
    if (!Array.isArray(b.components) || b.components.length > 200) throw new HttpError(400, "فهرست مواد مصرفی نامعتبر است");
    const input = b.components.map((row) => ({ id: row.id ? int(row.id, 1) : null, orderItemId: int(row.orderItemId, 1), productId: int(row.productId, 1), variantId: row.variantId ? int(row.variantId, 1) : null, quantity: int(row.quantity, 0, 1_000_000), source: row.source === "purchase" ? "purchase" : "inventory", unitCost: int(row.unitCost ?? 0, 0, 10_000_000_000), settlement: String(row.settlement ?? "payable"), paymentAccountId: row.paymentAccountId ? int(row.paymentAccountId, 1) : null, supplierName: str(row.supplierName, 120), invoiceNumber: str(row.invoiceNumber, 80) }));
    if (new Set(input.filter((row) => row.id).map((row) => row.id)).size !== input.filter((row) => row.id).length) throw new HttpError(400, "یک قلم مصرفی دوبار ارسال شده است");
    const result = await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
      if (!order || order.paymentStatus !== "paid" || !["paid", "processing"].includes(order.status)) throw new HttpError(409, "مصرف مواد فقط برای سفارش پرداخت‌شده و در حال آماده‌سازی قابل ویرایش است");
      const shipments = await tx.select({ status: sellerShipments.status }).from(sellerShipments).where(eq(sellerShipments.orderId, id));
      if (shipments.some((shipment) => ["shipped", "delivered", "returned", "cancelled"].includes(shipment.status))) throw new HttpError(409, "پس از ارسال سفارش، مصرف انبار قابل تغییر نیست");
      const currentRows = await tx.select().from(orderConsumptions).where(eq(orderConsumptions.orderId, id)).for("update");
      const currentById = new Map(currentRows.map((row) => [row.id, row]));
      const seen = new Set<number>();
      const moveStock = async (productId: number, variantId: number | null, delta: number, direction: "out" | "return", referenceItemId: number, oldCost = 0) => {
        if (!delta) return oldCost;
        const [product] = await tx.select().from(products).where(and(eq(products.id, productId), sql`${products.source} = 'central' and ${products.status} <> 'deleted'`)).for("update");
        if (!product) throw new HttpError(400, "کالای مصرفی در انبار مرکزی یافت نشد");
        let cost = oldCost;
        if (variantId) {
          const [variant] = await tx.select().from(productVariants).where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId), isNull(productVariants.deletedAt))).for("update");
          if (!variant) throw new HttpError(400, "تنوع کالای مصرفی در انبار یافت نشد");
          cost = direction === "out" ? Number(variant.costPrice ?? product.avgCost ?? 0) : oldCost;
          if (direction === "out") {
            const [lots] = await tx.select({ quantity: sql<number>`coalesce(sum(${inventoryConsignmentLots.remainingQty}),0)::int` }).from(inventoryConsignmentLots).where(and(eq(inventoryConsignmentLots.productId, productId), eq(inventoryConsignmentLots.variantId, variantId), sql`${inventoryConsignmentLots.warehouseId} is null`));
            const available = variant.onHand - variant.reserved - Number(lots?.quantity ?? 0);
            if (delta > available) throw new HttpError(409, `موجودی آزادِ متعلق به فروشگاه برای ${product.nameFa} کافی نیست`);
            await tx.update(productVariants).set({ onHand: sql`${productVariants.onHand} - ${delta}` }).where(and(eq(productVariants.id, variantId), sql`${productVariants.onHand} - ${productVariants.reserved} >= ${delta}`));
          } else await tx.update(productVariants).set({ onHand: sql`${productVariants.onHand} + ${delta}` }).where(eq(productVariants.id, variantId));
        } else {
          cost = direction === "out" ? Number(product.avgCost ?? 0) : oldCost;
          if (direction === "out") {
            const [lots] = await tx.select({ quantity: sql<number>`coalesce(sum(${inventoryConsignmentLots.remainingQty}),0)::int` }).from(inventoryConsignmentLots).where(and(eq(inventoryConsignmentLots.productId, productId), isNull(inventoryConsignmentLots.variantId), sql`${inventoryConsignmentLots.warehouseId} is null`));
            const available = product.onHand - product.reserved - Number(lots?.quantity ?? 0);
            if (delta > available) throw new HttpError(409, `موجودی آزادِ متعلق به فروشگاه برای ${product.nameFa} کافی نیست`);
            await tx.update(products).set({ onHand: sql`${products.onHand} - ${delta}` }).where(and(eq(products.id, productId), sql`${products.onHand} - ${products.reserved} >= ${delta}`));
          } else await tx.update(products).set({ onHand: sql`${products.onHand} + ${delta}` }).where(eq(products.id, productId));
        }
        await tx.insert(stockMovements).values({ productId, variantId, type: direction === "out" ? "component_out" : "component_return", qty: direction === "out" ? -delta : delta, unitCost: cost, refType: "order", refId: id, note: `مصرف مواد سفارش ${order.number} · قلم ${referenceItemId}`, userId: user.id });
        return cost;
      };
      const updateExisting = async (old: typeof orderConsumptions.$inferSelect, quantity: number) => {
        const delta = quantity - old.consumedQty;
        if (delta > 0) {
          const currentCost = await moveStock(old.productId, old.variantId, delta, "out", old.orderItemId);
          const unitCost = quantity ? Math.round((old.consumedQty * old.unitCost + delta * currentCost) / quantity) : old.unitCost;
          await tx.update(orderConsumptions).set({ consumedQty: quantity, unitCost, updatedAt: new Date() }).where(eq(orderConsumptions.id, old.id));
          if (delta * currentCost > 0) await postJournal(tx, `اصلاح مصرف مواد سفارش ${order.number}`, [{ code: "5101", debit: delta * currentCost }, { code: "1201", credit: delta * currentCost }], { type: "order_component_consumption", id }, user.id);
        } else if (delta < 0) {
          await moveStock(old.productId, old.variantId, -delta, "return", old.orderItemId, old.unitCost);
          await tx.update(orderConsumptions).set({ consumedQty: quantity, updatedAt: new Date() }).where(eq(orderConsumptions.id, old.id));
          const returnedCost = -delta * old.unitCost;
          if (returnedCost > 0) await postJournal(tx, `برگشت مصرف مواد سفارش ${order.number}`, [{ code: "1201", debit: returnedCost }, { code: "5101", credit: returnedCost }], { type: "order_component_consumption", id }, user.id);
        }
      };
      for (const row of input) {
        const [item] = await tx.select().from(orderItems).where(and(eq(orderItems.id, row.orderItemId), eq(orderItems.orderId, id))).for("update");
        if (!item || item.offerId || item.sellerId) throw new HttpError(400, "مواد مصرفی فقط برای اقلام فروش انبار مرکزی ثبت می‌شوند");
        if (row.id) {
          const old = currentById.get(row.id);
          if (!old || old.orderItemId !== row.orderItemId || old.productId !== row.productId || old.variantId !== row.variantId || old.source !== row.source) throw new HttpError(400, "قلم مصرفی با این سفارش مطابقت ندارد");
          seen.add(old.id);
          if (old.source === "purchase") {
            if (row.quantity !== old.consumedQty) throw new HttpError(409, "خرید مستقیم ثبت‌شده از انبار قابل تغییر نیست؛ هزینهٔ جدید را جداگانه ثبت کنید");
            continue;
          }
          if (row.quantity === 0) {
            await updateExisting(old, 0);
            await tx.delete(orderConsumptions).where(eq(orderConsumptions.id, old.id));
          } else await updateExisting(old, row.quantity);
        } else if (row.quantity > 0) {
          const duplicate = currentRows.some((old) => old.orderItemId === row.orderItemId && old.productId === row.productId && old.variantId === row.variantId && old.source === row.source && !input.some((candidate) => candidate.id === old.id && candidate.quantity === 0));
          if (duplicate) throw new HttpError(409, "این قلم مصرفی قبلاً برای سفارش ثبت شده است؛ مقدار همان ردیف را ویرایش کنید");
          let unitCost = row.unitCost, paymentLocationName = "";
          if (row.source === "inventory") unitCost = await moveStock(row.productId, row.variantId, row.quantity, "out", row.orderItemId);
          else {
            if (!unitCost || !["paid", "payable"].includes(row.settlement)) throw new HttpError(400, "قیمت خرید و وضعیت پرداخت را وارد کنید");
            const paymentAccount = row.settlement === "paid" && row.paymentAccountId ? await requireCashAccount(tx, row.paymentAccountId) : null;
            if (row.settlement === "paid" && !paymentAccount) throw new HttpError(400, "حساب بانک / صندوق پرداخت را انتخاب کنید");
            const total = row.quantity * unitCost;
            if (!Number.isSafeInteger(total) || total > 10_000_000_000) throw new HttpError(400, "جمع خرید مواد از حد مجاز بیشتر است");
            const creditCode = paymentAccount?.code ?? "2104";
            await postJournal(tx, `خرید مستقیم مواد سفارش ${order.number}${row.supplierName ? ` · ${row.supplierName}` : ""}${row.invoiceNumber ? ` · فاکتور ${row.invoiceNumber}` : ""}${paymentAccount ? ` · پرداخت از ${paymentAccount.name}` : ""}`, [{ code: "5101", debit: total }, { code: creditCode, credit: total, description: paymentAccount ? `پرداخت از ${paymentAccount.name}` : "ثبت حساب پرداختنی" }], { type: "order_component_purchase", id }, user.id);
            paymentLocationName = paymentAccount?.name ?? "";
          }
          const [inserted] = await tx.insert(orderConsumptions).values({ orderId: id, orderItemId: row.orderItemId, productId: row.productId, variantId: row.variantId, requiredQty: row.quantity, consumedQty: row.quantity, unitCost, source: row.source, settlement: row.source === "purchase" ? row.settlement : null, paymentLocation: row.source === "purchase" && row.settlement === "paid" ? paymentLocationName : null, paymentAccountId: row.source === "purchase" && row.settlement === "paid" ? row.paymentAccountId : null, supplierName: row.source === "purchase" ? row.supplierName || null : null, invoiceNumber: row.source === "purchase" ? row.invoiceNumber || null : null }).returning();
          currentRows.push(inserted); seen.add(inserted.id);
          if (row.source === "inventory" && row.quantity * unitCost > 0) await postJournal(tx, `مصرف مواد دستی سفارش ${order.number}`, [{ code: "5101", debit: row.quantity * unitCost }, { code: "1201", credit: row.quantity * unitCost }], { type: "order_component_consumption", id }, user.id);
        }
      }
      for (const old of currentRows) if (!seen.has(old.id) && !input.some((row) => row.id === old.id)) {
        if (old.source === "purchase") continue;
        await updateExisting(old, 0);
        await tx.delete(orderConsumptions).where(eq(orderConsumptions.id, old.id));
      }
      await audit(tx, { userId: user.id, ...meta }, "order.consumptions.update", "order", id, null, input);
      return tx.select().from(orderConsumptions).where(eq(orderConsumptions.orderId, id)).orderBy(orderConsumptions.id);
    });
    return { ok: true, consumptions: result };
  } },
  { method: "GET", pattern: "admin/settings/storefront-products", handler: async (req) => {
    await requireApi("SETTINGS_MANAGE");
    const url = new URL(req.url);
    const ids = [...new Set((url.searchParams.get("ids") ?? "").split(",").map(Number).filter((id) => Number.isSafeInteger(id) && id > 0))].slice(0, 50);
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
    const where = [sql`${products.status} in ('active','out_of_stock')`];
    if (ids.length) where.push(inArray(products.id, ids));
    else if (q) where.push(sql`(${products.nameFa} ilike ${`%${q}%`} or ${products.sku} ilike ${`%${q}%`} or ${products.partNumber} ilike ${`%${q}%`})`);
    else where.push(sql`false`);
    return db.select({ id: products.id, name: products.nameFa, sku: products.sku, imageId: products.mainImageId })
      .from(products).where(and(...where)).orderBy(products.nameFa).limit(50);
  } },
  { method: "GET", pattern: "admin/inventory/warehouses", handler: async () => {
    await requireApi("INVENTORY_MANAGE");
    await db.transaction(tx=>ensurePrimaryWarehouse(tx));
    const approvedSellers=await db.select().from(sellers).where(and(eq(sellers.status,"approved"),eq(sellers.restricted,false)));
    const knownLocations=await db.select({sellerId:inventoryWarehouses.sellerId}).from(inventoryWarehouses).where(sql`${inventoryWarehouses.sellerId} is not null`);
    const knownSellerIds=new Set(knownLocations.map(row=>row.sellerId));
    const missingLocations=approvedSellers.filter(seller=>!knownSellerIds.has(seller.id));
    if(missingLocations.length)await db.insert(inventoryWarehouses).values(missingLocations.map(seller=>({name:`انبار تأمین‌کننده · ${seller.shopName}`,code:`SUP-${seller.id}`,address:seller.city,sellerId:seller.id,enabled:true,isDefault:false}))).onConflictDoNothing();
    const [warehouses, stock, productRows, variantRows, parties, offers, consignmentStock] = await Promise.all([
      db.select().from(inventoryWarehouses).orderBy(inventoryWarehouses.isDefault, inventoryWarehouses.name),
      db.select().from(inventoryWarehouseStock),
      db.select({ product: products }).from(products).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted'`).orderBy(products.nameFa),
      db.select({ variant: productVariants, productName: products.nameFa, baseUnit: products.inventoryBaseUnit, avgCost: products.avgCost }).from(productVariants).innerJoin(products, eq(products.id, productVariants.productId)).where(sql`${products.source} = 'central' and ${products.status} <> 'deleted'`).orderBy(products.nameFa, productVariants.title),
      db.select({ id: inventoryParties.id, name: inventoryParties.name, enabled: inventoryParties.enabled }).from(inventoryParties).orderBy(inventoryParties.name),
      db.select({ offer: sellerOffers, seller: sellers, product: products }).from(sellerOffers).innerJoin(sellers, eq(sellers.id, sellerOffers.sellerId)).innerJoin(products, eq(products.id, sellerOffers.productId)).where(and(eq(sellerOffers.status, "approved"), eq(sellers.status, "approved"), eq(sellers.restricted, false), eq(products.source,"central"), sql`${products.status} <> 'deleted'`)),
      db.select({ id: inventoryConsignmentLots.id, partyId: inventoryConsignmentLots.partyId, productId: inventoryConsignmentLots.productId, variantId: inventoryConsignmentLots.variantId, remainingQty: inventoryConsignmentLots.remainingQty, unitCost: inventoryConsignmentLots.unitCost, createdAt: inventoryConsignmentLots.createdAt }).from(inventoryConsignmentLots).where(sql`${inventoryConsignmentLots.warehouseId} is null and ${inventoryConsignmentLots.remainingQty} > 0`).orderBy(inventoryConsignmentLots.createdAt, inventoryConsignmentLots.id),
    ]);
    const supplierWarehouses = warehouses.filter(w => w.sellerId);
    const variantProductIds = new Set(variantRows.filter(({variant}) => !variant.deletedAt).map(({variant})=>variant.productId));
    const supplierOffers = offers.filter(({product})=>!variantProductIds.has(product.id));
    const supplierStock = supplierOffers.map(({offer}) => { const warehouse=supplierWarehouses.find(w=>w.sellerId===offer.sellerId); return warehouse ? {id:-offer.id,warehouseId:warehouse.id,productId:offer.productId,variantId:null,onHand:offer.stock,reserved:offer.reserved} : null; }).filter(Boolean);
    const items = [
      ...variantRows.filter(({ variant }) => !variant.deletedAt).map(({ variant, productName, baseUnit, avgCost }) => ({ productId: variant.productId, variantId: variant.id, label: `${productName} · ${variant.title}`, sku: variant.sku, unit: variant.inventoryUnit || baseUnit, unitCost: variant.costPrice ?? avgCost, centralAvailable: variant.onHand - variant.reserved })),
      ...productRows.filter(({ product }) => !variantRows.some(({ variant }) => variant.productId === product.id)).map(({ product }) => ({ productId: product.id, variantId: null, label: product.nameFa, sku: product.sku, unit: product.inventoryBaseUnit, unitCost: product.avgCost, centralAvailable: product.onHand - product.reserved })),
    ];
    const centralItemKeys=new Set(items.map(item=>`${item.productId}:${item.variantId??0}`));
    const supplierItems = supplierOffers.filter(({product})=>!centralItemKeys.has(`${product.id}:0`)).map(({offer,product})=>({productId:product.id,variantId:null,label:product.nameFa,sku:product.sku,unit:product.inventoryBaseUnit,unitCost:offer.costPrice??product.avgCost,centralAvailable:offer.stock-offer.reserved}));
    const mainWarehouse=warehouses.find(w=>w.isDefault);
    const centralStock=mainWarehouse?[...variantRows.filter(({variant})=>!variant.deletedAt||variant.onHand!==0||variant.reserved!==0).map(({variant})=>({id:-variant.id,warehouseId:mainWarehouse.id,productId:variant.productId,variantId:variant.id,onHand:variant.onHand,reserved:variant.reserved})),...productRows.filter(({product})=>!variantRows.some(({variant})=>variant.productId===product.id&&!variant.deletedAt)).map(({product})=>({id:-1_000_000-product.id,warehouseId:mainWarehouse.id,productId:product.id,variantId:null,onHand:product.onHand,reserved:product.reserved}))]:[];
    return { warehouses, stock:[...centralStock,...stock.filter(row=>!supplierWarehouses.some(w=>w.id===row.warehouseId)),...supplierStock], items:[...items,...supplierItems], parties, consignmentStock, paymentAccounts: await listCashAccounts(db) };
  } },
  { method: "POST", pattern: "admin/inventory/warehouses", handler: async (req, _p, meta) => {
    const user = await requireApi("INVENTORY_MANAGE"), b = await body(req), name = str(b.name, 100), code = str(b.code, 20).toUpperCase().replace(/[^A-Z0-9_-]/g, ""), address = str(b.address, 300);
    if (!name || !/^[A-Z0-9][A-Z0-9_-]{1,19}$/.test(code)) throw new HttpError(400, "نام انبار و کد یکتای ۲ تا ۲۰ حرفی لازم است");
    const [row] = await db.insert(inventoryWarehouses).values({ name, code, address: address || null }).returning();
    await audit(db, { userId: user.id, ...meta }, "inventory.warehouse.create", "inventory_warehouse", row.id, null, row);
    return row;
  } },
  { method: "PUT", pattern: "admin/inventory/warehouses/:id", handler: async (req, p, meta) => {
    const user = await requireApi("INVENTORY_MANAGE"), id = idParam(p.id), b = await body(req), name = str(b.name, 100), address = str(b.address, 300);
    if (!name) throw new HttpError(400, "نام انبار الزامی است");
    const [old] = await db.select().from(inventoryWarehouses).where(eq(inventoryWarehouses.id, id));
    if (!old) throw new HttpError(404, "انبار پیدا نشد");
    const [row] = await db.update(inventoryWarehouses).set({ name, address: address || null, enabled: old.isDefault ? true : b.enabled === true, updatedAt: new Date() }).where(eq(inventoryWarehouses.id, id)).returning();
    await audit(db, { userId: user.id, ...meta }, "inventory.warehouse.update", "inventory_warehouse", id, old, row);
    return row;
  } },
  { method: "POST", pattern: "admin/inventory/warehouses/transfers", handler: async (req, _p, meta) => {
    const user = await requireApi("INVENTORY_MANAGE"), b = await body(req);
    return createInventoryDocument({ userId: user.id, ...meta }, { ...b, type: "transfer" });
  } },
  // ---------- products (seller or staff) ----------
  { method: "POST", pattern: "products", handler: async (req, _p, m) => {
    const u = await requireApi();
    if (!u.sellerId && !u.staff) throw new HttpError(403, "دسترسی غیرمجاز");
    if (u.sellerId && !u.staff) await assertSellerAllowed(u.sellerId, "ثبت محصول جدید");
    return saveProduct({ userId: u.id, ...m }, u, await body(req));
  } },
  { method: "PUT", pattern: "products/:id", handler: async (req, p, m) => {
    const u = await requireApi();
    if (!u.sellerId && !u.staff) throw new HttpError(403, "دسترسی غیرمجاز");
    if (u.sellerId && !u.staff) await assertSellerAllowed(u.sellerId, "ویرایش محصول");
    return saveProduct({ userId: u.id, ...m }, u, await body(req), idParam(p.id));
  } },
  { method: "POST", pattern: "products/:id/status", handler: async (req, p, m) => {
    const u = await requireApi();
    const b = await body(req);
    const status = String(b.status);
    if (!["draft", "pending", "approved", "active", "inactive", "out_of_stock", "rejected", "suspended", "deleted"].includes(status)) throw new HttpError(400, "وضعیت نامعتبر");
    await setProductStatus({ userId: u.id, ...m }, u, idParam(p.id), status, str(b.reason, 500));
    return { ok: true };
  } },

  // ---------- seller ----------
  { method: "POST", pattern: "seller/offers", handler: async (req, _p, m) => {
    const u = await requireSeller();
    await assertSellerAllowed(u.sellerId, "ثبت یا ویرایش پیشنهاد فروش");
    return upsertOffer({ userId: u.id, ...m }, u.sellerId, await body(req));
  } },
  { method: "POST", pattern: "seller/offers/:id/status", handler: async (req, p, m) => {
    const u = await requireSeller();
    const b = await body(req);
    if (String(b.status) === "approved") await assertSellerAllowed(u.sellerId, "فعال‌سازی پیشنهاد");
    await setOfferStatus({ userId: u.id, ...m }, idParam(p.id), String(b.status), { sellerId: u.sellerId, staff: false });
    return { ok: true };
  } },
  { method: "POST", pattern: "seller/shipments/:id", handler: async (req, p, m) => {
    const u = await requireSeller();
    const b = await body(req);
    return updateShipment({ userId: u.id, ...m }, idParam(p.id), { status: String(b.status), carrier: str(b.carrier, 60), trackingNumber: str(b.trackingNumber, 60), carrierId: b.carrierId ? int(b.carrierId, 1) : null, shippedAt: /^\d{4}-\d{2}-\d{2}$/.test(str(b.shippedAt, 10)) ? new Date(`${str(b.shippedAt, 10)}T12:00:00+03:30`) : undefined, packageCount: b.packageCount ? int(b.packageCount, 1, 50) : undefined, notes: str(b.notes, 500) || undefined }, { sellerId: u.sellerId, staff: false });
  } },
  { method: "POST", pattern: "seller/withdrawals", handler: async (req, _p, m) => {
    const u = await requireSeller();
    const b = await body(req);
    const key = str(b.idempotencyKey, 100);
    if (key.length < 8) throw new HttpError(400, "کلید یکتا الزامی است");
    await assertSellerAllowed(u.sellerId, "درخواست برداشت وجه");
    const wd = await requestWithdrawal({ userId: u.id, ...m }, u.sellerId, int(b.amount, 1), str(b.iban, 30).replace(/\s/g, "").toUpperCase(), `wd:${u.sellerId}:${key}`);
    return { id: wd.id, status: wd.status };
  } },
  { method: "POST", pattern: "seller/withdrawals/:id/cancel", handler: async (_r, p, m) => {
    const u = await requireSeller();
    const wd = await reviewWithdrawal({ userId: u.id, ...m }, idParam(p.id), "cancel", undefined, "لغو توسط فروشنده", u.sellerId);
    return { id: wd.id, status: wd.status };
  } },
  { method: "POST", pattern: "seller/rfq/:id", handler: async (req, p, m) => {
    const u = await requireSeller();
    const b = await body(req);
    await assertSellerAllowed(u.sellerId, "پاسخ به RFQ");
    await sellerQuote({ userId: u.id, ...m }, u.sellerId, idParam(p.id), { price: int(b.price, 1000), stock: int(b.stock ?? 0, 0, 10000), leadDays: int(b.leadDays ?? 0, 0, 120), validUntil: str(b.validUntil, 40), brand: str(b.brand, 60), note: str(b.note, 500) });
    return { ok: true };
  } },
  { method: "GET", pattern: "seller/report.csv", handler: async () => {
    const u = await requireSeller();
    const result = await db.execute(sql`select product, sum(qty)::int qty, sum(gross)::bigint gross, sum(commission)::bigint commission from (
      select oi.title product, oi.qty, oi.line_total gross, round(oi.line_total * s.commission_rate / 100.0)::bigint commission
        from order_items oi join seller_shipments sh on sh.id = oi.shipment_id join orders o on o.id = oi.order_id join sellers s on s.id = sh.seller_id
        where oi.seller_id = ${u.sellerId} and o.payment_status = 'paid' and sh.status <> 'cancelled'
      union all select pi.title product, pi.quantity qty, pi.line_total gross, 0::bigint commission
        from seller_pos_items pi where pi.seller_id = ${u.sellerId}
    ) sales group by product order by gross desc`);
    const rows = result.rows as { product: string; qty: number; gross: number; commission: number }[];
    const lines = ["product,qty,gross,commission,net", ...rows.map((r) => {
      const c = Number(r.commission);
      return `"${r.product.replace(/"/g, "'")}",${r.qty},${r.gross},${c},${Number(r.gross) - c}`;
    })];
    return new Response("\uFEFF" + lines.join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=seller-report.csv" } });
  } },

  // ---------- admin ----------
  { method: "POST", pattern: "admin/offers/:id/status", handler: async (req, p, m) => {
    const u = await requireApi("SUPPLIER_OFFERS_MANAGE");
    const b = await body(req);
    await setOfferStatus({ userId: u.id, ...m }, idParam(p.id), String(b.status), { staff: true });
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/offers/:id/buybox", handler: async (_r, p, m) => {
    const u = await requireApi("SUPPLIER_OFFERS_MANAGE");
    await setBuyBox({ userId: u.id, ...m }, idParam(p.id));
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/sellers/:id", handler: async (req, p, m) => {
    const u = await requireApi("SELLER_SETTLEMENT_MANAGE");
    const b = await body(req);
    const id = idParam(p.id);
    const [old] = await db.select().from(sellers).where(eq(sellers.id, id));
    if (!old) throw new HttpError(404, "یافت نشد");
    const patch = {
      status: ["pending", "approved", "rejected", "suspended"].includes(String(b.status)) ? String(b.status) : old.status,
      contractStatus: ["pending", "signed", "expired"].includes(String(b.contractStatus)) ? String(b.contractStatus) : old.contractStatus,
      commissionRate: b.commissionRate !== undefined && b.commissionRate !== "" ? int(b.commissionRate, 0, 50) : old.commissionRate,
      settlementDays: b.settlementDays !== undefined && b.settlementDays !== "" ? int(b.settlementDays, 0, 90) : old.settlementDays,
    };
    await db.update(sellers).set(patch).where(eq(sellers.id, id));
    await audit(db, { userId: u.id, ...m }, "seller.update", "seller", id, { status: old.status, commissionRate: old.commissionRate }, patch);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/shipments/:id", handler: async (req, p, m) => {
    const u = await requireApi("SHIPMENTS_MANAGE");
    const b = await body(req);
    return updateShipment({ userId: u.id, ...m }, idParam(p.id), { status: String(b.status), carrier: str(b.carrier, 60), trackingNumber: str(b.trackingNumber, 60), carrierId: b.carrierId ? int(b.carrierId, 1) : null, shippedAt: /^\d{4}-\d{2}-\d{2}$/.test(str(b.shippedAt, 10)) ? new Date(`${str(b.shippedAt, 10)}T12:00:00+03:30`) : undefined, packageCount: b.packageCount ? int(b.packageCount, 1, 50) : undefined, notes: str(b.notes, 500) || undefined }, { sellerId: null, staff: true });
  } },
  { method: "POST", pattern: "admin/orders/:id/cancel", handler: async (req, p, m) => {
    const u = await requireApi("ORDERS_MANAGE");
    const b = await body(req);
    await cancelOrder({ userId: u.id, ...m }, idParam(p.id), { staff: true }, str(b.reason, 300) || "لغو توسط مدیر");
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/orders/:id/pay", handler: async (req, p, m) => {
    const u = await requireApi("PAYMENTS_MANAGE");
    const b = await body(req);
    await payOrder({ userId: u.id, ...m }, idParam(p.id), `adm:${str(b.idempotencyKey, 100)}`, true);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/orders/:id/status", handler: async (req, p, m) => {
    const u = await requireApi("ORDERS_MANAGE");
    const b = await body(req);
    const status = str(b.status, 30);
    if (!["processing", "shipped", "completed"].includes(status)) throw new HttpError(400, "وضعیت سفارش نامعتبر است");
    await changeOrderStatus({ userId: u.id, ...m }, idParam(p.id), status, str(b.note, 300));
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/withdrawals/:id", handler: async (req, p, m) => {
    const u = await requireApi("WITHDRAWALS_MANAGE");
    const b = await body(req);
    const action = String(b.action);
    if (!["approve", "reject", "process", "pay"].includes(action)) throw new HttpError(400, "عملیات نامعتبر");
    const wd = await reviewWithdrawal({ userId: u.id, ...m }, idParam(p.id), action as "approve", str(b.trackingCode, 60) || undefined, str(b.note, 300) || undefined);
    return { id: wd.id, status: wd.status, trackingCode: wd.trackingCode };
  } },
  { method: "POST", pattern: "admin/supply/:id", handler: async (req, p, m) => {
    const u = await requireApi("SUPPLY_REQUESTS_MANAGE");
    const b = await body(req);
    const a = { ...b, action: String(b.action) } as unknown as SupplyAction;
    if (!["review", "search", "rfq", "select_quote", "calculate", "send_quotation", "assign", "advance", "reject"].includes(a.action)) throw new HttpError(400, "عملیات نامعتبر");
    await staffSupplyAction({ userId: u.id, ...m }, idParam(p.id), a);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/inventory/repack", handler: async (req, _p, m) => {
    const u = await requireApi("INVENTORY_MANAGE");
    const b = await body(req);
    await repackStock({ userId: u.id, ...m }, { productId: int(b.productId, 1), sourceVariantId: int(b.sourceVariantId, 1), targetVariantId: int(b.targetVariantId, 1), inputQty: int(b.inputQty, 1, 100000), outputQty: int(b.outputQty, 1, 100000), note: str(b.note, 300) });
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/inventory/parties", handler: async (req, _p, m) => {
    const u = await requireApi("INVENTORY_MANAGE"), b = await body(req), name = str(b.name, 120);
    if (!name) throw new HttpError(400, "نام تولیدکننده یا صاحب کالا الزامی است");
    const party = await db.transaction(async (tx) => {
      const [created] = await tx.insert(inventoryParties).values({ name, phone: str(b.phone, 30) || null, nationalId: str(b.nationalId, 20) || null, address: str(b.address, 300) || null }).returning();
      const detail = await ensureInventoryPartyDetail(tx, created.id);
      const [saved] = await tx.select().from(inventoryParties).where(eq(inventoryParties.id, created.id));
      await audit(tx, { userId: u.id, ...m }, "inventory_party.create", "inventory_party", created.id, null, { ...saved, detailAccount: detail.code });
      return saved;
    });
    return party;
  } },
  { method: "POST", pattern: "admin/inventory/parties/:id/payments", handler: async (req, p, m) => {
    const u = await requireApi("INVENTORY_MANAGE"), id = int(p.id, 1), b = await body(req), amount = int(b.amount, 1, 1_000_000_000_000);
    const paymentAccountId = int(b.paymentAccountId, 1);
    return db.transaction(async (tx) => {
      const detail = await ensureInventoryPartyDetail(tx, id);
      const [party] = await tx.select().from(inventoryParties).where(eq(inventoryParties.id, id));
      const [row] = await tx.select({ balance: sql<number>`coalesce(sum(${journalLines.credit} - ${journalLines.debit}),0)` }).from(journalLines)
        .innerJoin(accounts, eq(accounts.id, journalLines.accountId)).where(and(eq(accounts.code, "2104"), eq(journalLines.detail1Id, detail.id)));
      const outstanding = Number(row?.balance ?? 0);
      if (amount > outstanding) throw new HttpError(400, `مانده بدهی ${party.name} فقط ${outstanding.toLocaleString("fa-IR")} است`);
      const trackingNumber = str(b.trackingNumber, 100), note = str(b.note, 300);
      const paymentAccount = await requireCashAccount(tx, paymentAccountId);
      const [payment] = await tx.insert(inventorySupplierPayments).values({ partyId: id, amount, paymentLocation: paymentAccount.name, paymentAccountId, trackingNumber: trackingNumber || null, note: note || null, userId: u.id }).returning();
      const entry = await postJournal(tx, `تسویه حساب با ${party.name} · ${paymentAccount.name}${trackingNumber ? ` · پیگیری ${trackingNumber}` : ""}`, [
        { code: "2104", debit: amount, detail1Id: detail.id }, { code: paymentAccount.code, credit: amount, description: `${paymentAccount.name}${trackingNumber ? ` · پیگیری ${trackingNumber}` : ""}` },
      ], { type: "inventory_supplier_payment", id: payment.id }, u.id);
      if (entry) await tx.update(inventorySupplierPayments).set({ journalEntryId: entry.id }).where(eq(inventorySupplierPayments.id, payment.id));
      await audit(tx, { userId: u.id, ...m }, "inventory_supplier.settlement", "inventory_party", id, { outstanding }, { paymentId: payment.id, amount, outstandingAfter: outstanding - amount });
      return { ok: true, id: payment.id, balance: outstanding - amount };
    });
  } },
  { method: "POST", pattern: "admin/inventory/:id", handler: async (req, p, m) => {
    const u = await requireApi("INVENTORY_MANAGE");
    const b = await body(req);
    const qty = Math.trunc(Number(b.qty));
    if (!Number.isFinite(qty) || qty === 0 || Math.abs(qty) > 100000) throw new HttpError(400, "تعداد نامعتبر");
    const receiptType = String(b.receiptType ?? "");
    const operationType = String(b.operationType ?? (receiptType || "adjust"));
    const normalizedReceiptType = receiptType || operationType;
    if (!["purchase", "consignment", "adjust"].includes(operationType)) throw new HttpError(400, "نوع عملیات انبار نامعتبر است");
    if (operationType === "adjust" && receiptType) throw new HttpError(400, "برای تعدیل، نوع رسید خرید یا امانی ارسال نشود");
    if (operationType !== "adjust" && qty < 0) throw new HttpError(400, "رسید خرید یا امانی باید با مقدار مثبت ثبت شود");
    if (operationType !== "adjust" && !["purchase", "consignment"].includes(receiptType || operationType)) throw new HttpError(400, "نوع رسید را انتخاب کنید");
    if (operationType !== "adjust" && receiptType && receiptType !== operationType) throw new HttpError(400, "نوع رسید با نوع عملیات مطابقت ندارد");
    const receipt = qty > 0 && operationType !== "adjust" ? {
      type: normalizedReceiptType as "purchase" | "consignment", partyId: int(b.partyId, 1), invoiceNumber: str(b.invoiceNumber, 100),
      paymentLocation: "", paymentAccountId: b.paymentAccountId ? int(b.paymentAccountId, 1) : null, paymentTrackingNumber: str(b.paymentTrackingNumber, 100), paidAmount: int(b.paidAmount ?? 0, 0, 1_000_000_000_000), discount: int(b.discount ?? 0, 0, 1_000_000_000_000),
    } : undefined;
    if (qty > 0 && receiptType === "purchase" && !receipt?.invoiceNumber) throw new HttpError(400, "شماره فاکتور خرید را وارد کنید");
    await receiveStock({ userId: u.id, ...m }, idParam(p.id), qty, int(b.unitCost ?? 0), int(b.freight ?? 0), int(b.customs ?? 0), str(b.note, 300), b.variantId ? int(b.variantId, 1) : undefined, receipt, operationType === "adjust");
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/journal", handler: async (req, _p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    const b = await body(req);
    const lines = Array.isArray(b.lines) ? (b.lines as Record<string, unknown>[]).map((l) => ({ code: str(l.code, 10), debit: int(l.debit ?? 0), credit: int(l.credit ?? 0), detail1: str(l.detail1, 60) || undefined })) : [];
    if (lines.length < 2) throw new HttpError(400, "سند حداقل دو آرتیکل دارد");
    const d = lines.reduce((a, l) => a + l.debit, 0), c = lines.reduce((a, l) => a + l.credit, 0);
    if (d !== c) throw new HttpError(400, "جمع بدهکار و بستانکار برابر نیست");
    const e = await db.transaction(async (tx) => {
      const e = await postJournal(tx, str(b.description, 300) || "سند دستی", lines, { type: "manual", id: 0 }, u.id);
      await audit(tx, { userId: u.id, ...m }, "journal.create", "journal", e?.id ?? null, null, { lines: lines.length, amount: d });
      return e;
    });
    return { id: e?.id };
  } },
  { method: "POST", pattern: "admin/journal/:id/reverse", handler: async (_r, p, m) => {
    const u = await requireApi("ACCOUNTING_MANAGE");
    await db.transaction(async (tx) => {
      await reverseJournal(tx, idParam(p.id), "برگشت دستی", u.id);
      await audit(tx, { userId: u.id, ...m }, "journal.reverse", "journal", p.id);
    });
    return { ok: true };
  } },
  { method: "GET", pattern: "admin/tickets/customers", handler: async (req) => {
    await requireApi("TICKETS_MANAGE"); const q=(req.nextUrl.searchParams.get("q")??"").trim();
    if(q.length<2)return [];
    return db.select({id:users.id,name:users.name,phone:users.phone}).from(users).where(and(eq(users.role,"customer"),eq(users.isActive,true),sql`(${users.name} ilike ${`%${q}%`} or ${users.phone} ilike ${`%${q}%`})`)).orderBy(users.name).limit(20);
  } },
  { method: "POST", pattern: "admin/tickets", handler: async (req,_p,m) => {
    const staff=await requireApi("TICKETS_MANAGE"),b=await body(req),customerId=int(b.customerId,1),subject=str(b.subject,160),text=str(b.message,5000),department=str(b.department,60)||"support",priority=str(b.priority,20)||"normal";
    if(subject.length<3||text.length<5)throw new HttpError(400,"موضوع و متن تیکت را کامل وارد کنید");
    if(!["low","normal","high","urgent"].includes(priority))throw new HttpError(400,"اولویت تیکت معتبر نیست");
    const [customer]=await db.select({id:users.id}).from(users).where(and(eq(users.id,customerId),eq(users.role,"customer"),eq(users.isActive,true)));
    if(!customer)throw new HttpError(404,"مشتری فعال پیدا نشد");
    const [dep]=await db.select().from(ticketDepartments).where(and(eq(ticketDepartments.key,department),eq(ticketDepartments.isActive,true)));
    if(!dep)throw new HttpError(400,"دپارتمان انتخاب‌شده فعال نیست");
    const result=await db.transaction(async tx=>{
      const [ticket]=await tx.insert(tickets).values({number:genNumber("TK"),customerId,subject,department:dep.key,priority,status:"pending_customer",assigneeId:staff.id}).returning();
      await tx.insert(ticketMessages).values({ticketId:ticket.id,userId:staff.id,body:text});
      await tx.insert(notifications).values({userId:customerId,title:"تیکت پشتیبانی جدید",body:subject,link:`/account/tickets/${ticket.id}`});
      await audit(tx,{userId:staff.id,...m},"admin.ticket.create","ticket",ticket.id,null,{customerId,subject,department:dep.key,priority});
      return ticket;
    });
    return {ok:true,id:result.id,number:result.number};
  } },
  { method: "POST", pattern: "admin/tickets/:id", handler: async (req, p, m) => {
    const u = await requireApi("TICKETS_MANAGE");
    const b = await body(req);
    const id = idParam(p.id);
    const [t] = await db.select().from(tickets).where(eq(tickets.id, id));
    if (!t) throw new HttpError(404, "یافت نشد");
    const patch = {
      status: ["open", "in_review", "pending_customer", "pending_staff", "resolved", "closed"].includes(String(b.status)) ? String(b.status) : t.status,
      priority: ["low", "normal", "high", "urgent"].includes(String(b.priority)) ? String(b.priority) : t.priority,
      assigneeId: b.assigneeId ? int(b.assigneeId, 1) : t.assigneeId, updatedAt: new Date(),
    };
    await db.update(tickets).set(patch).where(eq(tickets.id, id));
    await audit(db, { userId: u.id, ...m }, "ticket.update", "ticket", id, { status: t.status, assigneeId: t.assigneeId }, patch);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/sms/test", handler: async (req) => {
    const u = await requireApi("SMS_MANAGE");
    rateLimit(`smstest:${u.id}`, 5, 60_000);
    const b = await body(req);
    const event = String(b.event);
    if (!SMS_EVENTS[event]) throw new HttpError(400, "رویداد نامعتبر");
    const phone = str(b.phone, 20);
    if (!/^09\d{9}$/.test(phone)) throw new HttpError(400, "شماره نامعتبر");
    const vars = Object.fromEntries(SMS_EVENTS[event].vars.map((v) => [v, "نمونه"]));
    return sendSms(event, phone, vars, true);
  } },
  { method: "POST", pattern: "admin/sms/:id", handler: async (req, p, m) => {
    const u = await requireApi("SMS_MANAGE");
    const b = await body(req);
    const id = idParam(p.id);
    const [t] = await db.select().from(smsTemplates).where(eq(smsTemplates.id, id));
    if (!t) throw new HttpError(404, "یافت نشد");
    const patch = { isActive: b.isActive !== undefined ? b.isActive === true : t.isActive, patternId: b.patternId !== undefined ? str(b.patternId, 40) : t.patternId, body: b.body !== undefined ? str(b.body, 500) || t.body : t.body };
    await db.update(smsTemplates).set(patch).where(eq(smsTemplates.id, id));
    await audit(db, { userId: u.id, ...m }, "sms.template_update", "sms_template", id, { isActive: t.isActive, patternId: t.patternId }, patch);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/settings", handler: async (req, _p, m) => {
    const u = await requireApi("SETTINGS_MANAGE");
    const b = await body(req);
    const changes: Record<string, unknown> = {};
    for (const [k, def] of Object.entries(DEFAULT_SETTINGS)) {
      if (!(k in b)) continue;
      if (["smsApiKey", "smsPassword", "torobpayClientSecret", "torobpayPassword", "nextpayApiKey", "digipayClientSecret", "digipayPassword", "snappayClientSecret", "snappayPassword", "behpardakhtPassword", "pasargadPassword", "vandarApiKey"].includes(k) && !str(b[k], 1000)) continue;
      let v: unknown;
      if (k === "smsProvider" && !["kavenegar", "smsir", "ghasedak", "melipayamak", "mediana", "ippanel"].includes(str(b[k], 20))) throw new HttpError(400, "سرویس پیامک نامعتبر است");
      if (k === "appearanceMode" && !["light", "dark", "system"].includes(str(b[k], 12))) throw new HttpError(400, "حالت ظاهری نامعتبر است");
      if (k === "appearancePalette" && !["sunshine", "forest", "ocean"].includes(str(b[k], 20))) throw new HttpError(400, "رنگ سازمانی نامعتبر است");
      if (k === "orderAdminPhone") {
        const phone = str(b[k], 24).replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/\D/g, "");
        if (phone && !/^09\d{9}$/.test(phone)) throw new HttpError(400, "شماره موبایل مدیر باید با قالب 09xxxxxxxxx وارد شود");
        v = phone;
      } else if (k === "productTypes") {
        if (!Array.isArray(b[k])) throw new HttpError(400, "فهرست نوع محصولات نامعتبر است");
        v = (b[k] as Record<string, unknown>[]).map((x) => ({ name: str(x.name, 80), parameters: Array.isArray(x.parameters) ? [...new Set(x.parameters.map((p) => str(p, 80)).filter(Boolean))].slice(0, 40) : [] })).filter((x) => x.name).slice(0, 80);
        if (new Set((v as {name:string}[]).map((x) => x.name)).size !== (v as {name:string}[]).length) throw new HttpError(400, "نام نوع محصول تکراری است");
      } else if (k === "specialPopups") {
        if (!Array.isArray(b[k]) || b[k].length > 10) throw new HttpError(400, "حداکثر ۱۰ پاپ‌آپ پیشنهاد ویژه تعریف کنید");
        const popups = (b[k] as Record<string, unknown>[]).map((item) => {
          const id = str(item.id, 40);
          const title = str(item.title, 120);
          const productIds = [...new Set((Array.isArray(item.productIds) ? item.productIds : []).map(Number).filter((productId) => Number.isSafeInteger(productId) && productId > 0))];
          const enabled = item.enabled === true;
          const delaySeconds = int(item.delaySeconds, 0, 120);
          const repeatHours = int(item.repeatHours, 1, 720);
          const imageId = int(item.imageId, 0, 1_000_000_000);
          if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || !title || (Array.isArray(item.productIds) && productIds.length !== item.productIds.length) || productIds.length > 50) throw new HttpError(400, "اطلاعات یا محصولات پاپ‌آپ نامعتبر است");
          if (enabled && productIds.length === 0) throw new HttpError(400, "برای فعال‌سازی هر پاپ‌آپ حداقل یک محصول انتخاب کنید");
          return { id, enabled, title, body: str(item.body, 600), imageId, productIds, buttonLabel: str(item.buttonLabel, 60) || "مشاهده پیشنهادها", delaySeconds, repeatHours };
        });
        if (new Set(popups.map((item) => item.id)).size !== popups.length) throw new HttpError(400, "شناسه پاپ‌آپ تکراری است");
        const productIds = [...new Set(popups.flatMap((item) => item.productIds))];
        if (productIds.length) {
          const rows = await db.select({ id: products.id }).from(products).where(and(inArray(products.id, productIds), sql`${products.status} in ('active','out_of_stock')`));
          if (rows.length !== productIds.length) throw new HttpError(400, "یکی از محصولات پاپ‌آپ‌ها فعال یا قابل نمایش نیست");
        }
        v = popups;
      } else if (k === "specialPopupProductIds") {
        if (!Array.isArray(b[k])) throw new HttpError(400, "فهرست محصولات پاپ‌آپ نامعتبر است");
        const productIds = [...new Set((b[k] as unknown[]).map(Number).filter((id) => Number.isSafeInteger(id) && id > 0))];
        if (productIds.length > 50 || productIds.length !== (b[k] as unknown[]).length) throw new HttpError(400, "حداکثر ۵۰ محصول معتبر انتخاب کنید");
        if (productIds.length) {
          const rows = await db.select({ id: products.id }).from(products).where(and(inArray(products.id, productIds), sql`${products.status} in ('active','out_of_stock')`));
          if (rows.length !== productIds.length) throw new HttpError(400, "یکی از محصولات انتخاب‌شده فعال یا قابل نمایش نیست");
        }
        v = productIds;
      } else if (k === "robotsSitemapEnabled") v = b[k] === true || b[k] === 1 || b[k] === "1" ? 1 : 0;
      else if (k === "robotsUserAgents") {
        const agents = [...new Set(str(b[k], 2000).split(/\r?\n/).map((x) => x.trim()).filter(Boolean))];
        if (agents.length > 30 || agents.some((x) => !/^(\*|[A-Za-z0-9._-]{1,80})$/.test(x))) throw new HttpError(400, "نام ربات نامعتبر است؛ هر ربات را در یک خط وارد کنید");
        v = agents.join("\n") || "*";
      } else if (k === "robotsAllowPaths" || k === "robotsDisallowPaths") {
        const paths = [...new Set(str(b[k], 10000).split(/\r?\n/).map((x) => x.trim()).filter(Boolean))];
        if (paths.length > 100 || paths.some((x) => x.length > 300 || !x.startsWith("/") || x.startsWith("//") || /[?#\s\u0000-\u001f]/.test(x))) throw new HttpError(400, "مسیر robots نامعتبر است؛ هر مسیر باید با / شروع شود و آدرس کامل نباشد");
        v = paths.join("\n");
      } else if (typeof def === "number") v = int(b[k], 0, 1_000_000_000);
      else {
        const limits: Record<string, number> = { announcementText: 300, announcementHref: 500, specialPopupTitle: 120, specialPopupBody: 600, specialPopupButtonLabel: 60 };
        v = str(b[k], limits[k] ?? (k === "footerScripts" ? 20000 : 1000));
      }
      if (["headerShowOrganicGuarantee", "headerShowShippingPolicy", "headerShowReturnPolicy", "headerShowSupportInfo"].includes(k) && ![0, 1].includes(Number(v))) throw new HttpError(400, "وضعیت نمایش اطلاعات هدر نامعتبر است");
      if (["announcementEnabled", "specialPopupEnabled"].includes(k) && ![0, 1].includes(Number(v))) throw new HttpError(400, "وضعیت قابلیت نامعتبر است");
      if (k === "labelShowVariants" && ![0, 1].includes(Number(v))) throw new HttpError(400, "وضعیت چاپ تنوع کالا نامعتبر است");
      if (k === "announcementTheme" && !["sunshine", "forest", "rose"].includes(String(v))) throw new HttpError(400, "رنگ نوار اعلان نامعتبر است");
      if (k === "announcementHref" && v && !(/^\/(?![\\/])[^\u0000-\u001f\\]*$/.test(String(v)) || /^https:\/\//i.test(String(v)))) throw new HttpError(400, "پیوند نوار اعلان باید مسیر داخلی یا HTTPS باشد");
      if (k === "specialPopupDelaySeconds" && (Number(v) < 0 || Number(v) > 120)) throw new HttpError(400, "تأخیر پاپ‌آپ باید بین صفر تا ۱۲۰ ثانیه باشد");
      if (k === "specialPopupRepeatHours" && (Number(v) < 1 || Number(v) > 720)) throw new HttpError(400, "فاصله نمایش مجدد باید بین ۱ تا ۷۲۰ ساعت باشد");
      if (k === "reviewRewardPoints" && (Number(v) < 0 || Number(v) > 1_000_000)) throw new HttpError(400, "امتیاز دیدگاه باید بین صفر تا یک میلیون باشد");
      if (k === "announcementEnabled" && Number(v) === 1 && !String(b.announcementText ?? "").trim()) throw new HttpError(400, "متن نوار اعلان الزامی است");
      if (k === "specialPopupEnabled" && Number(v) === 1) {
        const productIds = Array.isArray(b.specialPopupProductIds) ? b.specialPopupProductIds : [];
        if (!String(b.specialPopupTitle ?? "").trim() || productIds.length < 1) throw new HttpError(400, "برای فعال‌سازی پاپ‌آپ، عنوان و دست‌کم یک محصول انتخاب کنید");
      }
      if (["invoiceWidth", "barcodeLabelWidth", "barcodeLabelHeight"].includes(k) && Number(v) < 20) throw new HttpError(400, "ابعاد چاپ باید دست‌کم ۲۰ میلی‌متر باشد");
      if (["invoiceFontSize", "barcodeFontSize"].includes(k) && (Number(v) < 6 || Number(v) > 40)) throw new HttpError(400, "اندازه فونت چاپ باید بین ۶ تا ۴۰ باشد");
      if (k === "invoicePadding" && (Number(v) < 0 || Number(v) > 30)) throw new HttpError(400, "حاشیه داخلی فاکتور باید بین ۰ تا ۳۰ میلی‌متر باشد");
      if (k === "invoiceBorderStyle" && !["solid", "dashed", "none"].includes(String(v))) throw new HttpError(400, "نوع کادر فاکتور معتبر نیست");
      if (["invoiceBorderColor", "invoiceAccentColor"].includes(k) && !/^#[0-9a-f]{6}$/i.test(String(v))) throw new HttpError(400, "رنگ فاکتور باید کد HEX شش‌رقمی باشد");
      if (k === "organicBadgeLabel" && !str(v, 80)) throw new HttpError(400, "عنوان نشان اصالت کالا نمی‌تواند خالی باشد");
      if (k === "paymentGateway" && v !== "zarinpal" && v !== "zibal") throw new HttpError(400, "درگاه پرداخت نامعتبر است");
      if ((/^payment[A-Za-z]+Enabled$/.test(k) || ["paymentGatewaysConfigured", "paymentManualEnabled", "zarinpalSandbox", "digipaySandbox"].includes(k)) && ![0, 1].includes(Number(v))) throw new HttpError(400, "وضعیت فعال‌سازی درگاه نامعتبر است");
      if (/^payment[A-Za-z]+IconId$/.test(k) && Number(v) < 0) throw new HttpError(400, "شناسه آیکن درگاه نامعتبر است");
      if (k === "snappayApiBaseUrl" && v) { try { const url = new URL(String(v)); if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) throw new Error(); } catch { throw new HttpError(400, "نشانی API اسنپ‌پی باید دامنه HTTPS باشد"); } }
      if (k === "samanTerminalId" && v && !/^\d{1,15}$/.test(String(v))) throw new HttpError(400, "شناسه پایانه سامان باید فقط شامل رقم باشد");
      if (k === "digipayAmountMultiplier" && ![1, 10].includes(Number(v))) throw new HttpError(400, "واحد مبلغ دیجی‌پی نامعتبر است");
      if (k === "digipayPreferredGateway" && ![0, 2].includes(Number(v))) throw new HttpError(400, "روش پرداخت دیجی‌پی نامعتبر است");
      changes[k] = ["smsApiKey", "smsPassword", "torobpayClientSecret", "torobpayPassword", "nextpayApiKey", "digipayClientSecret", "digipayPassword", "snappayClientSecret", "snappayPassword", "behpardakhtPassword", "samanTerminalId", "pasargadPassword", "vandarApiKey", "paypingApiKey", "sepalApiKey"].includes(k) ? "[configured]" : v;
      await db.insert(settings).values({ key: k, value: v }).onConflictDoUpdate({ target: settings.key, set: { value: v } });
    }
    await audit(db, { userId: u.id, ...m }, "settings.update", "settings", null, null, changes);
    return { ok: true };
  } },
  { method: "POST", pattern: "admin/users", handler: async (req, _p, m) => {
    const u = await requireApi("USERS_MANAGE");
    const b = await body(req);
    const role = String(b.role);
    if (!(role in ROLES) || role === "seller") throw new HttpError(400, "نقش نامعتبر");
    const phone = str(b.phone, 20), password = str(b.password, 100);
    if (!/^09\d{9}$/.test(phone) || password.length < 8) throw new HttpError(400, "موبایل یا رمز نامعتبر");
    const [nu] = await db.insert(users).values({ name: str(b.name, 100) || phone, phone, role, passwordHash: hashPassword(password) }).returning({ id: users.id });
    await audit(db, { userId: u.id, ...m }, "user.create", "user", nu.id, null, { role });
    return nu;
  } },
  { method: "POST", pattern: "admin/users/:id", handler: async (req, p, m) => {
    const u = await requireApi("USERS_MANAGE");
    const b = await body(req);
    const id = idParam(p.id);
    const [old] = await db.select().from(users).where(eq(users.id, id));
    if (!old) throw new HttpError(404, "یافت نشد");
    if (id === u.id && b.isActive === false) throw new HttpError(400, "نمی‌توانید حساب خود را غیرفعال کنید");
    const patch = {
      role: typeof b.role === "string" && b.role in ROLES && old.role !== "seller" && b.role !== "seller" ? b.role : old.role,
      isActive: b.isActive !== undefined ? b.isActive === true : old.isActive,
      extraPermissions: Array.isArray(b.extraPermissions) ? (b.extraPermissions as string[]).filter((x) => (PERMISSIONS as readonly string[]).includes(x)) : old.extraPermissions,
    };
    await db.update(users).set(patch).where(eq(users.id, id));
    await audit(db, { userId: u.id, ...m }, "user.permissions_change", "user", id, { role: old.role, isActive: old.isActive, extra: old.extraPermissions }, patch);
    return { ok: true };
  } },
];
