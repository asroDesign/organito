import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { products, productVariants } from "@/db/schema";
import { labelData, loadShipmentForPrint } from "@/lib/printAccess";
import { getSettings } from "@/lib/settings";
import { PrintButton } from "@/components/PrintButton";
import { LabelView } from "@/components/LabelView";
import { faNum } from "@/lib/util";

export const metadata = { title: "لیبل پستی" };

export default async function LabelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sh, o, items, seller, u } = await loadShipmentForPrint(id, "label");
  const s = await getSettings();
  const data = labelData(s, o, sh, seller);
  const productIds = [...new Set(items.map((item) => item.productId).filter((id): id is number => id !== null))];
  const productNames = productIds.length ? await db.select({ id: products.id, name: products.nameFa }).from(products).where(inArray(products.id, productIds)) : [];
  const variantIds = [...new Set(items.map((item) => item.variantId).filter((id): id is number => id !== null))];
  const variantNames = variantIds.length ? await db.select({ id: productVariants.id, name: productVariants.title }).from(productVariants).where(inArray(productVariants.id, variantIds)) : [];
  const productNameById = new Map(productNames.map((row) => [row.id, row.name]));
  const variantNameById = new Map(variantNames.map((row) => [row.id, row.name]));
  const labelItems = items.map((item) => {
    const productName = productNameById.get(item.productId) ?? item.title.split(" — ")[0];
    const savedVariant = item.variantId && item.title.startsWith(productName) ? item.title.slice(productName.length).replace(/^\s*[—-]\s*/, "") : "";
    const variantName = savedVariant || (item.variantId ? variantNameById.get(item.variantId) : "");
    return `${productName}${s.labelShowVariants && variantName ? ` · ${variantName}` : ""} × ${faNum(item.qty)}`;
  });
  const back = u.staff ? `/orders/${o.id}` : `/seller/orders/${o.id}`;
  return (
    <div>
      <div className="no-print mx-auto mb-4 flex max-w-md justify-between px-2"><Link href={back} className="btn-ghost">بازگشت</Link><PrintButton label="چاپ لیبل" /></div>
      <LabelView cfg={s} data={data} items={labelItems} />
      <style>{`@page { size: ${s.labelWidth}mm ${s.labelHeight}mm; margin: 0; }`}</style>
    </div>
  );
}
