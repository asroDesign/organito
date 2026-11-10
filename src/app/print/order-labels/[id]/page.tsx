import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { products, productVariants } from "@/db/schema";
import { labelData, loadOrderForPrint } from "@/lib/printAccess";
import { getSettings } from "@/lib/settings";
import { PrintButton } from "@/components/PrintButton";
import { LabelView } from "@/components/LabelView";
import { faNum } from "@/lib/util";

export const metadata = { title: "لیبل‌های پستی سفارش" };

export default async function OrderLabels({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { o, shs, items, sellers, staffOk, u } = await loadOrderForPrint(id, "labels");
  if (!staffOk && !u.sellerId) return null;
  const s = await getSettings();
  const productIds = [...new Set(items.map((item) => item.productId).filter((id): id is number => id !== null))];
  const variantIds = [...new Set(items.map((item) => item.variantId).filter((id): id is number => id !== null))];
  const [productRows, variantRows] = await Promise.all([
    productIds.length ? db.select({ id: products.id, name: products.nameFa }).from(products).where(inArray(products.id, productIds)) : Promise.resolve([]),
    variantIds.length ? db.select({ id: productVariants.id, name: productVariants.title }).from(productVariants).where(inArray(productVariants.id, variantIds)) : Promise.resolve([]),
  ]);
  const productNameById = new Map(productRows.map((row) => [row.id, row.name]));
  const variantNameById = new Map(variantRows.map((row) => [row.id, row.name]));
  const printItems = (shipmentId: number) => items.filter((item) => item.shipmentId === shipmentId).map((item) => {
    const productName = productNameById.get(item.productId) ?? item.title.split(" — ")[0];
    const savedVariant = item.variantId && item.title.startsWith(productName) ? item.title.slice(productName.length).replace(/^\s*[—-]\s*/, "") : "";
    const variantName = savedVariant || (item.variantId ? variantNameById.get(item.variantId) : "");
    return `${productName}${s.labelShowVariants && variantName ? ` · ${variantName}` : ""} × ${faNum(item.qty)}`;
  });
  return (
    <div>
      <div className="no-print mx-auto mb-4 flex max-w-md justify-between px-2"><Link href={staffOk ? `/orders/${o.id}` : `/seller/orders/${o.id}`} className="btn-ghost">بازگشت</Link><PrintButton label={`چاپ ${faNum(shs.length)} لیبل`} /></div>
      <div className="space-y-6 print:space-y-0">
        {shs.map((sh) => <LabelView key={sh.id} cfg={s} data={labelData(s, o, sh, sellers.find((x) => x.id === sh.sellerId))} items={printItems(sh.id)} />)}
      </div>
      <style>{`@page { size: ${s.labelWidth}mm ${s.labelHeight}mm; margin: 0; }`}</style>
    </div>
  );
}
