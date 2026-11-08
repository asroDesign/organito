"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { api, toast } from "./client";

type Variant = { id: number; productId: number; title: string; unit: string };
type Product = { id: number; name: string; sku: string; unit: string; variants: Variant[] };
type Recipe = { id: number; productId: number; variantId: number | null; materialProductId: number; materialVariantId: number | null; quantityPerItem: number };
type Draft = { materialProductId: string; materialVariantId: string; quantity: string };
type Data = { products: Product[]; recipes: Recipe[] };

export function InventoryConsumablesManager() {
  const [data, setData] = useState<Data | null>(null), [loading, setLoading] = useState(true), [saving, setSaving] = useState(false);
  const [productId, setProductId] = useState(""), [variantId, setVariantId] = useState(""), [rows, setRows] = useState<Draft[]>([]);
  const refresh = async () => { setLoading(true); try { const next = await api<Data>("/api/admin/inventory/consumables", "GET"); setData(next); setProductId((old) => old || String(next.products[0]?.id ?? "")); } catch (error) { toast((error as Error).message, false); } finally { setLoading(false); } };
  useEffect(() => { void refresh(); }, []);
  const product = data?.products.find((item) => item.id === Number(productId));
  const materials = data?.products ?? [];
  const availableVariants = product?.variants ?? [];
  const selectedRecipe = useMemo(() => data?.recipes.filter((row) => row.productId === Number(productId) && (row.variantId ?? 0) === (Number(variantId) || 0)) ?? [], [data, productId, variantId]);
  useEffect(() => { setRows(selectedRecipe.map((row) => ({ materialProductId: String(row.materialProductId), materialVariantId: row.materialVariantId ? String(row.materialVariantId) : "", quantity: String(row.quantityPerItem) }))); }, [selectedRecipe]);
  const add = () => setRows((old) => [...old, { materialProductId: "", materialVariantId: "", quantity: "1" }]);
  const save = async () => {
    if (!productId) return;
    const components = rows.filter((row) => row.materialProductId).map((row) => ({ productId: Number(row.materialProductId), variantId: row.materialVariantId ? Number(row.materialVariantId) : null, quantityPerItem: Number(row.quantity) }));
    if (components.some((row) => !Number.isSafeInteger(row.quantityPerItem) || row.quantityPerItem < 1)) { toast("مقدار مصرف هر قلم باید عدد صحیح مثبت باشد", false); return; }
    setSaving(true);
    try {
      await api(`/api/admin/inventory/consumables/${productId}`, "PUT", { variantId: variantId ? Number(variantId) : null, components });
      toast("مواد مصرفی کالا ذخیره شد");
      const next = await api<Data>("/api/admin/inventory/consumables", "GET"); setData(next);
    } catch (error) { toast((error as Error).message, false); } finally { setSaving(false); }
  };
  const update = (index: number, patch: Partial<Draft>) => setRows((old) => old.map((row, i) => i === index ? { ...row, ...patch } : row));
  return <div className="space-y-4">
    <p className="text-xs leading-6 text-slate-500">مواد اولیه یا دورچین هر کالا را به‌ازای یک واحد فروش تعریف کنید. پس از پرداخت سفارش، موجودی آزادِ متعلق به فروشگاه به‌صورت خودکار مصرف می‌شود؛ کسری در جزئیات سفارش قابل تکمیل است.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-bold">کالای فروشی<select className="input mt-1" value={productId} onChange={(event) => { setProductId(event.target.value); setVariantId(""); }}><option value="">انتخاب کالا</option>{materials.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="text-xs font-bold">تنوع کالای فروشی<select className="input mt-1" value={variantId} onChange={(event) => setVariantId(event.target.value)}><option value="">همهٔ تنوع‌ها / کالای بدون تنوع</option>{availableVariants.map((variant) => <option key={variant.id} value={variant.id}>{variant.title}</option>)}</select></label>
    </div>
    <div className="space-y-2">
      {rows.map((row, index) => {
        const material = materials.find((item) => item.id === Number(row.materialProductId));
        return <div key={index} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px_auto] sm:items-end">
          <label className="text-xs font-bold">قلم مصرفی<select className="input mt-1" value={row.materialProductId} onChange={(event) => update(index, { materialProductId: event.target.value, materialVariantId: "" })}><option value="">انتخاب کالا از انبار</option>{materials.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="text-xs font-bold">تنوع مصرفی<select className="input mt-1" value={row.materialVariantId} onChange={(event) => update(index, { materialVariantId: event.target.value })}><option value="">{material?.variants.length ? "تنوع را انتخاب کنید" : "بدون تنوع"}</option>{material?.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.title}</option>)}</select></label>
          <label className="text-xs font-bold">مقدار برای هر فروش ({material?.unit ?? "واحد"})<input className="input mt-1" type="number" min="1" step="1" value={row.quantity} onChange={(event) => update(index, { quantity: event.target.value })}/></label>
          <button type="button" className="btn-ghost justify-center text-rose-600" onClick={() => setRows((old) => old.filter((_, i) => i !== index))} aria-label="حذف قلم مصرفی"><Trash2 className="size-4"/></button>
        </div>;
      })}
      {!rows.length && <p className="rounded-xl border border-dashed p-4 text-center text-xs text-slate-500">برای این کالا هنوز مواد مصرفی تعریف نشده است.</p>}
    </div>
    <div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost" onClick={add}><Plus className="size-4"/>افزودن قلم مصرفی</button><button type="button" className="btn-primary" disabled={saving || loading || !productId || rows.some((row) => !row.materialProductId || (materials.find((item) => item.id === Number(row.materialProductId))?.variants.length && !row.materialVariantId))} onClick={() => void save()}><Save className="size-4"/>{saving ? "در حال ذخیره…" : "ذخیره مواد مصرفی"}</button></div>
    {loading && <p className="text-center text-xs text-slate-400">در حال دریافت کالاها…</p>}
  </div>;
}
