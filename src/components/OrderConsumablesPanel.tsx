"use client";
import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { api } from "./client";
import { faNum, toman } from "@/lib/util";

type Item = { id: number; title: string; quantity: number; offerId: number | null; sellerId: number | null };
type Option = { productId: number; variantId: number | null; label: string; unit: string; available: number; unitCost: number };
type Consumption = { id: number; orderItemId: number; productId: number; variantId: number | null; requiredQty: number; consumedQty: number; unitCost: number; source: string; settlement: string | null; paymentLocation: string | null; paymentAccountId: number | null; supplierName: string | null; invoiceNumber: string | null; productName: string; variantTitle: string | null; unit: string };
type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };
type Draft = { id?: number; orderItemId: string; productId: string; variantId: string; quantity: string; requiredQty: number; unitCost: number; label: string; unit: string; source: "inventory" | "purchase"; settlement: string; paymentAccountId: string; paymentLocation: string; supplierName: string; invoiceNumber: string };
const optionKey = (productId: number, variantId: number | null) => `${productId}:${variantId ?? 0}`;

export function OrderConsumablesPanel({ orderId, orderStatus, items, options, consumptions, paymentAccounts, onSaved }: { orderId: number; orderStatus: string; items: Item[]; options: Option[]; consumptions: Consumption[]; paymentAccounts: PaymentAccount[]; onSaved: () => Promise<void> }) {
  const eligible = items.filter((item) => !item.offerId && !item.sellerId);
  const [rows, setRows] = useState<Draft[]>([]), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => setRows(consumptions.map((row) => ({ id: row.id, orderItemId: String(row.orderItemId), productId: String(row.productId), variantId: row.variantId ? String(row.variantId) : "", quantity: String(row.consumedQty), requiredQty: row.requiredQty, unitCost: row.unitCost, label: `${row.productName}${row.variantTitle ? ` · ${row.variantTitle}` : ""}`, unit: row.unit, source: row.source === "purchase" ? "purchase" : "inventory", settlement: row.settlement ?? "payable", paymentAccountId: String(row.paymentAccountId ?? paymentAccounts[0]?.id ?? ""), paymentLocation: row.paymentLocation ?? "", supplierName: row.supplierName ?? "", invoiceNumber: row.invoiceNumber ?? "" }))), [consumptions, paymentAccounts]);
  const add = (source: "inventory" | "purchase") => setRows((old) => [...old, { orderItemId: String(eligible[0]?.id ?? ""), productId: "", variantId: "", quantity: "1", requiredQty: 0, unitCost: 0, label: "", unit: "عدد", source, settlement: "payable", paymentAccountId: String(paymentAccounts[0]?.id ?? ""), paymentLocation: "", supplierName: "", invoiceNumber: "" }]);
  const updateOption = (index: number, value: string) => {
    const option = options.find((item) => optionKey(item.productId, item.variantId) === value);
    if (!option) return;
    setRows((old) => old.map((row, i) => i === index ? { ...row, productId: String(option.productId), variantId: option.variantId ? String(option.variantId) : "", label: option.label, unit: option.unit, unitCost: option.unitCost } : row));
  };
  const save = async () => {
    setBusy(true); setError("");
    try {
      const components = rows.filter((row) => row.productId && Number(row.quantity) > 0).map((row) => ({ id: row.id, orderItemId: Number(row.orderItemId), productId: Number(row.productId), variantId: row.variantId ? Number(row.variantId) : null, quantity: Number(row.quantity), source: row.source, unitCost: row.unitCost, settlement: row.settlement, paymentAccountId: row.settlement === "paid" ? Number(row.paymentAccountId) : null, supplierName: row.supplierName, invoiceNumber: row.invoiceNumber }));
      if (components.some((row) => !Number.isSafeInteger(row.quantity) || row.quantity < 0 || !Number.isSafeInteger(row.orderItemId))) throw new Error("قلم سفارش یا مقدار مصرف معتبر نیست");
      if (components.some((row) => row.source === "purchase" && (!Number.isSafeInteger(row.unitCost) || row.unitCost < 1 || (row.settlement === "paid" && !row.paymentAccountId)))) throw new Error("قیمت خرید و حساب بانک/صندوق پرداخت را برای خرید مستقیم انتخاب کنید");
      await api(`/api/admin/orders/${orderId}/consumptions`, "PUT", { components });
      await onSaved();
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  };
  const editable = ["paid", "processing"].includes(orderStatus);
  return <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
    <h3 className="mb-1 font-extrabold">مواد مصرفی از انبار</h3>
    <p className="mb-4 text-xs leading-6 text-slate-600">مقادیر موجود در انبار هنگام پرداخت به‌صورت خودکار کسر شده‌اند. کسری یا اقلام جاافتاده را اصلاح کنید؛ بهای مواد هنگام ثبت خروج سفارش به بهای تمام‌شده اضافه می‌شود.</p>
    {!eligible.length ? <p className="text-xs text-slate-500">این سفارش قلمی از انبار مرکزی برای مصرف مواد ندارد.</p> : <>
      <div className="space-y-2">
        {rows.map((row, index) => {
          const selected = options.find((option) => optionKey(option.productId, option.variantId) === optionKey(Number(row.productId), row.variantId ? Number(row.variantId) : null));
          const item = eligible.find((candidate) => candidate.id === Number(row.orderItemId));
          const directPurchaseCoverage = rows.filter((other) => other.source === "purchase" && other.orderItemId === row.orderItemId && other.productId === row.productId && other.variantId === row.variantId).reduce((sum, other) => sum + Number(other.quantity || 0), 0);
          const missing = Math.max(0, row.requiredQty - Number(row.quantity || 0) - directPurchaseCoverage);
          return <div key={row.id ?? `new-${index}`} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_120px_auto] sm:items-end">
            <label className="text-xs font-bold">قلم سفارش<select className="input mt-1" disabled={!editable || !!row.id} value={row.orderItemId} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, orderItemId: event.target.value } : entry))}>{eligible.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.title} · {faNum(candidate.quantity)} عدد</option>)}</select></label>
            <label className="text-xs font-bold">مادهٔ مصرفی<select className="input mt-1" disabled={!editable || !!row.id} value={row.productId ? optionKey(Number(row.productId), row.variantId ? Number(row.variantId) : null) : ""} onChange={(event) => updateOption(index, event.target.value)}><option value="">انتخاب کالا از انبار / خرید</option>{options.map((option) => <option key={optionKey(option.productId, option.variantId)} value={optionKey(option.productId, option.variantId)}>{option.label} · آزاد {faNum(option.available)} {option.unit}</option>)}</select></label>
            <label className="text-xs font-bold">مقدار ({row.unit})<input className="input mt-1" type="number" min="0" max="1000000" step="1" disabled={!editable || (row.source === "purchase" && !!row.id)} value={row.quantity} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, quantity: event.target.value } : entry))}/></label>
            {editable && !(row.source === "purchase" && row.id) ? <button type="button" className="btn-ghost justify-center text-rose-600" aria-label="حذف قلم مصرفی" onClick={() => setRows((old) => old.filter((_, i) => i !== index))}><Trash2 className="size-4"/></button> : null}
            {row.source === "purchase" && !row.id && <><label className="text-xs font-bold">قیمت خرید هر واحد<input className="input mt-1" type="number" min="1" required value={row.unitCost || ""} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, unitCost: Number(event.target.value) } : entry))}/></label><label className="text-xs font-bold">وضعیت پرداخت<select className="input mt-1" value={row.settlement} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, settlement: event.target.value } : entry))}><option value="payable">پرداخت‌نشده · پرداختنی</option><option value="paid">پرداخت‌شده · بانک / صندوق</option></select></label>{row.settlement === "paid" && <label className="text-xs font-bold">بانک / صندوق پرداخت<select required className="input mt-1" value={row.paymentAccountId} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, paymentAccountId: event.target.value } : entry))}><option value="">انتخاب حساب پرداخت</option>{paymentAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label>}<label className="text-xs font-bold">تأمین‌کننده<input className="input mt-1" value={row.supplierName} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, supplierName: event.target.value } : entry))}/></label><label className="text-xs font-bold">شماره فاکتور / رسید<input className="input mt-1" value={row.invoiceNumber} onChange={(event) => setRows((old) => old.map((entry, i) => i === index ? { ...entry, invoiceNumber: event.target.value } : entry))}/></label></>}
            <div className="text-[11px] leading-5 text-slate-500 sm:col-span-full">{item ? `برای ${item.title}` : "قلم سفارش انتخاب نشده"}{row.source === "purchase" && <b className="mr-2 text-blue-700">· خرید مستقیم برای سفارش، بدون ورود به موجودی</b>}{row.requiredQty > 0 && row.source === "inventory" && <> · دستور مصرف {faNum(row.requiredQty)} {row.unit}</>}{missing > 0 && row.source === "inventory" && <b className="mr-2 text-amber-700">· کسری ثبت‌نشده {faNum(missing)} {row.unit}</b>}{selected && Number(row.quantity) > 0 && <span className="mr-2">· بهای مصرف {toman(Number(row.quantity) * row.unitCost)}</span>}{row.id && row.source === "purchase" && <span className="mr-2">· {row.settlement === "paid" ? `پرداخت از ${row.paymentLocation || "بانک/صندوق"}` : "ثبت در حساب پرداختنی"}{row.supplierName ? ` · ${row.supplierName}` : ""}{row.invoiceNumber ? ` · فاکتور ${row.invoiceNumber}` : ""}</span>}</div>
          </div>;
        })}
        {!rows.length && <p className="rounded-xl border border-dashed p-4 text-center text-xs text-slate-500">برای این سفارش هنوز مادهٔ مصرفی ثبت یا از دستور کالا کسر نشده است.</p>}
      </div>
      {editable && <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn-ghost" onClick={() => add("inventory")}><Plus className="size-4"/>افزودن ماده از انبار</button><button type="button" className="btn-ghost" onClick={() => add("purchase")}><Plus className="size-4"/>ثبت خرید مستقیم ماده برای سفارش</button><button type="button" className="btn-primary" disabled={busy} onClick={() => void save()}>{busy ? <Loader2 className="size-4 animate-spin"/> : <Save className="size-4"/>}ذخیره مواد مصرفی</button></div>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{error}</p>}
    </>}
  </section>;
}
