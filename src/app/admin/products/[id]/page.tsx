import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq, and, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, categories, inventoryConsignmentLots, inventoryParties, productImages, products, productVariants, sellerOffers, sellers, stockMovements } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { Badge, Card, Img, KV, PageHeader, StatusBadge, Table, Td } from "@/components/ui";
import { ActionButton } from "@/components/client";
import { OFFER_STATUS, PRODUCT_STATUS, faNum, jdate, toman } from "@/lib/util";

export default async function AdminProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePage({ perm: "PRODUCTS_VIEW" });
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [row] = await db.select({ p: products, cat: categories.name, shop: sellers.shopName }).from(products).leftJoin(categories, eq(categories.id, products.categoryId)).leftJoin(sellers, eq(sellers.id, products.ownerSellerId)).where(eq(products.id, id));
  if (!row) notFound();
  const p = row.p;
  const [imgs, vars, offers, moves, logs, consignments] = await Promise.all([
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(productImages.sortOrder),
    db.select().from(productVariants).where(eq(productVariants.productId, id)),
    db.select({ o: sellerOffers, s: sellers }).from(sellerOffers).innerJoin(sellers, eq(sellers.id, sellerOffers.sellerId)).where(eq(sellerOffers.productId, id)),
    db.select().from(stockMovements).where(eq(stockMovements.productId, id)).orderBy(desc(stockMovements.createdAt)).limit(15),
    db.select().from(auditLogs).where(and(eq(auditLogs.entity, "product"), eq(auditLogs.entityId, String(id)))).orderBy(desc(auditLogs.createdAt)).limit(15),
    db.select({ lot: inventoryConsignmentLots, party: inventoryParties.name }).from(inventoryConsignmentLots).innerJoin(inventoryParties, eq(inventoryParties.id, inventoryConsignmentLots.partyId)).where(and(eq(inventoryConsignmentLots.productId, id), sql`${inventoryConsignmentLots.remainingQty} > 0 and ${inventoryConsignmentLots.warehouseId} is null`)),
  ]);
  const canApprove = u.permissions.includes("PRODUCTS_APPROVE");
  const stockQty = vars.length ? vars.reduce((sum, v) => sum + v.onHand * v.baseUnitAmount, 0) : p.onHand;
  const reservedQty = vars.length ? vars.reduce((sum, v) => sum + v.reserved * v.baseUnitAmount, 0) : p.reserved;
  const stockValue = vars.length ? vars.reduce((sum, v) => sum + Math.max(0, v.onHand - consignments.filter((x) => x.lot.variantId === v.id).reduce((qty, x) => qty + x.lot.remainingQty, 0)) * (v.costPrice ?? p.avgCost), 0) : Math.max(0, p.onHand - consignments.filter((x) => x.lot.variantId === null).reduce((qty, x) => qty + x.lot.remainingQty, 0)) * p.avgCost;
  const canDisable = u.permissions.includes("PRODUCTS_DISABLE");
  const canOffers = u.permissions.includes("SUPPLIER_OFFERS_MANAGE");
  const st = (s: string, label: string, cls = "btn-sm", extra: Record<string, unknown> = {}) => <ActionButton url={`/api/products/${id}/status`} data={{ status: s, ...extra }} className={cls}>{label}</ActionButton>;
  return (
    <>
      <PageHeader title={p.nameFa} subtitle={`${p.sku} · ${row.cat ?? ""}`} actions={<>
        <StatusBadge status={p.status} map={PRODUCT_STATUS} />
        {canApprove && ["pending", "draft", "approved", "inactive", "rejected", "suspended", "out_of_stock"].includes(p.status) && st("active", "تأیید و فعال‌سازی", "btn-success")}
        {canApprove && p.status === "pending" && <ActionButton url={`/api/products/${id}/status`} data={{ status: "rejected" }} prompt="دلیل رد:" promptKey="reason" className="btn-danger">رد محصول</ActionButton>}
        {canDisable && p.status === "active" && <>{st("inactive", "غیرفعال")}{st("out_of_stock", "اعلام ناموجودی")}{st("suspended", "تعلیق")}</>}
        {canDisable && p.status !== "deleted" && <ActionButton url={`/api/products/${id}/status`} data={{ status: "deleted" }} confirm="حذف نرم محصول؟" className="btn-sm" redirect="/admin/products">حذف</ActionButton>}
        {u.permissions.includes("PRODUCTS_EDIT") && <Link href={`/admin/products/${id}/edit`} className="btn-primary">ویرایش</Link>}
        {p.status === "active" && <Link href={`/products/${p.slug}`} className="btn-ghost">مشاهده در فروشگاه</Link>}
      </>} />
      {p.rejectReason && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">دلیل رد: {p.rejectReason}</div>}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="تصاویر و فایل‌ها">
          <div className="grid grid-cols-3 gap-2">{imgs.map((i, k) => <div key={i.id} className="relative"><Img id={i.mediaId} alt="" className="aspect-square w-full rounded-xl" />{k === 0 && <span className="absolute bottom-1 right-1"><Badge tone="blue">اصلی</Badge></span>}</div>)}</div>
          {!imgs.length && <p className="text-sm text-slate-500">تصویری ثبت نشده. از صفحه ویرایش آپلود کنید.</p>}
        </Card>
        <Card title="اطلاعات محصول" className="lg:col-span-2">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <KV k="نام انگلیسی" v={p.nameEn ?? "—"} /><KV k="کد محصول" v={<span dir="ltr">{p.partNumber}</span>} /><KV k="OEM" v={<span dir="ltr">{p.oemNumber ?? "—"}</span>} />
            <KV k="برند / سازنده" v={`${p.brand} / ${p.manufacturer ?? "—"}`} /><KV k="کشور" v={p.country ?? "—"} /><KV k="نوع محصول" v={p.productType ?? "—"} /><KV k="گواهی ارگانیک" v={p.certifiedOrganic ? "تأیید شده" : "ندارد"} />
            {p.externalSourceUrl && <KV k="منبع اطلاعات" v={<a href={p.externalSourceUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline">دیجی‌کالا · {p.externalSourceId ?? "مشاهده منبع"}</a>} />}
            <KV k="قیمت پایه" v={toman(p.basePrice)} /><KV k="قبل از تخفیف" v={toman(p.compareAtPrice)} /><KV k="منبع" v={p.source === "central" ? "انبار مرکزی" : `Marketplace — ${row.shop ?? ""}`} />
            <KV k={`موجودی پایه / رزرو (${p.inventoryBaseUnit})`} v={`${faNum(stockQty)} / ${faNum(reservedQty)}`} /><KV k={vars.length ? "بهای تمام‌شده تنوع‌ها (برای هر تنوع جداگانه)" : "میانگین موزون خرید"} v={vars.length ? "محاسبه‌شده در انبار" : toman(p.avgCost)} /><KV k="ارزش موجودی متعلق به فروشگاه" v={toman(stockValue)} />
            <KV k="حد هشدار" v={faNum(p.lowStockThreshold)} /><KV k="Slug" v={<span dir="ltr">{p.slug}</span>} /><KV k="به‌روزرسانی" v={jdate(p.updatedAt, true)} />
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">{p.shortDesc}</p>
          <div className="mt-2 flex flex-wrap gap-1" dir="ltr">{p.crossRefs.map((x) => <Badge key={x}>{x}</Badge>)}</div>
        </Card>
      </div>
      <h2 className="mb-3 mt-8 text-lg font-extrabold">پیشنهادهای تأمین‌کنندگان</h2>
      <Table head={["فروشنده", "قیمت", "موجودی/رزرو", "ارسال", "آماده‌سازی", "وضعیت", "Buy Box", ""]} empty={!offers.length}>
        {offers.map(({ o, s }) => (
          <tr key={o.id}><Td><b>{s.shopName}</b><div className="text-xs text-slate-500">{s.city}</div></Td><Td>{toman(o.salePrice ?? o.price)}{o.salePrice && <s className="mr-1 text-xs text-slate-400">{faNum(o.price)}</s>}</Td>
            <Td>{faNum(o.stock)} / {faNum(o.reserved)}</Td><Td>{toman(o.shippingCost)}</Td><Td>{faNum(o.prepDays)} روز</Td><Td><StatusBadge status={o.status} map={OFFER_STATUS} /></Td><Td>{o.isBuyBox ? "⭐" : ""}</Td>
            <Td>{canOffers && <div className="flex flex-wrap gap-1">
              {o.status !== "approved" && <ActionButton url={`/api/admin/offers/${o.id}/status`} data={{ status: "approved" }} className="btn-success">تأیید</ActionButton>}
              {o.status === "pending" && <ActionButton url={`/api/admin/offers/${o.id}/status`} data={{ status: "rejected" }} className="btn-danger">رد</ActionButton>}
              {o.status === "approved" && <><ActionButton url={`/api/admin/offers/${o.id}/status`} data={{ status: "suspended" }} className="btn-sm">تعلیق</ActionButton>{!o.isBuyBox && <ActionButton url={`/api/admin/offers/${o.id}/buybox`} className="btn-sm">Buy Box</ActionButton>}</>}
            </div>}</Td></tr>
        ))}
      </Table>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card title="تنوع‌ها">{vars.length ? <><div className="mb-2"><Link className="btn-sm" href={`/print/product-barcodes/${id}`}>چاپ بارکد تنوع‌ها</Link></div>{vars.map((v) => <KV key={v.id} k={`${v.title} (${v.sku})`} v={`قیمت فروش / قابل‌پرداخت ${toman(v.price)}${v.compareAtPrice && v.compareAtPrice > v.price ? ` · قیمت قبل از تخفیف ${toman(v.compareAtPrice)}` : ""} · بهای انبار ${toman(v.costPrice ?? p.avgCost)}${v.profitPercent ? ` · سود هدف ${faNum(v.profitPercent)}٪` : ""}${v.discountType !== "none" && v.discountValue ? ` · تخفیف ${v.discountType === "percent" ? `${faNum(v.discountValue)}٪` : toman(v.discountValue)}` : ""} · موجودی ${faNum(v.onHand - v.reserved)} ${v.inventoryUnit} · هر واحد ${faNum(v.baseUnitAmount)} ${p.inventoryBaseUnit} · ${v.isSellable ? "قابل فروش" : "فقط انبار / بسته‌بندی"}${consignments.filter((x) => x.lot.variantId === v.id).map((x) => ` · امانی ${faNum(x.lot.remainingQty)} به نام ${x.party}`).join("")}${v.deletedAt ? " · حذف نرم‌شده" : v.isActive ? "" : " · غیرفعال"}`} />)}</> : <p className="text-sm text-slate-500">بدون تنوع</p>}</Card>
        <Card title="گردش موجودی">{moves.map((m) => <KV key={m.id} k={`${m.type} ${m.note ?? ""}`} v={`${faNum(m.qty)} · ${jdate(m.createdAt)}`} />)}{!moves.length && <p className="text-sm text-slate-500">—</p>}</Card>
        <Card title="تاریخچه تغییرات (Audit)">{logs.map((l) => <KV key={l.id} k={l.action} v={jdate(l.createdAt, true)} />)}{!logs.length && <p className="text-sm text-slate-500">—</p>}</Card>
      </div>
    </>
  );
}
