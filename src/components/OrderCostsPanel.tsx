"use client";
import { useState, type FormEvent } from "react";
import { Loader2, PlusCircle } from "lucide-react";
import { api } from "./client";
import { faNum, toman } from "@/lib/util";

type Item = { id: number; title: string; quantity: number; offerId: number | null };
type Cost = { id: number; kind: string; orderItemId: number | null; itemTitle: string | null; quantity: number; amount: number; unitCost: number | null; supplierName: string | null; invoiceNumber: string | null; settlement: string; paymentLocation: string | null; estimatedAmount: number; createdAt: string };
type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };

export function OrderCostsPanel({ orderId, items, costs, paymentAccounts, onSaved }: { orderId: number; items: Item[]; costs: Cost[]; paymentAccounts: PaymentAccount[]; onSaved: () => Promise<void> }) {
  const eligible = items.filter((item) => !item.offerId);
  const [kind, setKind] = useState("purchase"), [itemId, setItemId] = useState(String(eligible[0]?.id ?? ""));
  const [quantity, setQuantity] = useState("1"), [unitCost, setUnitCost] = useState(""), [amount, setAmount] = useState("");
  const [supplierName, setSupplierName] = useState(""), [invoiceNumber, setInvoiceNumber] = useState(""), [settlement, setSettlement] = useState("payable"), [paymentAccountId, setPaymentAccountId] = useState(String(paymentAccounts[0]?.id ?? "")), [note, setNote] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const q = kind === "purchase" ? Number(quantity) : 1, unit = Number(unitCost), total = kind === "purchase" ? q * unit : Number(amount);
      await api(`/api/admin/orders/${orderId}/costs`, "POST", { kind, orderItemId: kind === "purchase" ? Number(itemId) : undefined, quantity: q, unitCost: kind === "purchase" ? unit : undefined, amount: total, supplierName, invoiceNumber, settlement, paymentAccountId: settlement === "paid" ? Number(paymentAccountId) : null, note });
      setUnitCost(""); setAmount(""); setInvoiceNumber(""); setNote("");
      await onSaved();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  const names: Record<string, string> = { purchase: "خرید کالا", packaging: "بسته‌بندی", shipping: "ارسال پرداخت‌شده توسط سایت" };
  return <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
    <h3 className="mb-1 flex items-center gap-2 font-extrabold"><PlusCircle className="size-4 text-emerald-700"/>هزینه‌های تأمین و انجام سفارش</h3>
    <p className="mb-4 text-xs leading-6 text-slate-600">خرید هر قلم به همان سفارش وصل می‌شود؛ هزینه‌های بسته‌بندی و ارسال نیز جداگانه در سود و زیان ثبت می‌شوند.</p>
    <form onSubmit={(e) => void submit(e)} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-xs font-bold text-slate-600">نوع هزینه<select className="input mt-1" value={kind} onChange={(e) => setKind(e.target.value)}><option value="purchase">خرید کالا پس از سفارش</option><option value="packaging">هزینه بسته‌بندی</option><option value="shipping">هزینه ارسال سایت</option></select></label>
      {kind === "purchase" ? <>
        <label className="text-xs font-bold text-slate-600">قلم سفارش<select className="input mt-1" required value={itemId} onChange={(e) => setItemId(e.target.value)}>{eligible.map((item) => <option key={item.id} value={item.id}>{item.title} · {faNum(item.quantity)} عدد</option>)}</select></label>
        <label className="text-xs font-bold text-slate-600">تعداد خرید<input className="input mt-1" type="number" min="1" max="10000" required value={quantity} onChange={(e) => setQuantity(e.target.value)}/></label>
        <label className="text-xs font-bold text-slate-600">قیمت خرید هر واحد<input className="input mt-1" type="number" min="1" required value={unitCost} onChange={(e) => setUnitCost(e.target.value)}/></label>
        <label className="text-xs font-bold text-slate-600">تأمین‌کننده<input className="input mt-1" maxLength={120} value={supplierName} onChange={(e) => setSupplierName(e.target.value)}/></label>
      </> : <label className="text-xs font-bold text-slate-600">مبلغ هزینه<input className="input mt-1" type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)}/></label>}
      <label className="text-xs font-bold text-slate-600">شماره فاکتور / رسید<input className="input mt-1" maxLength={80} value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)}/></label>
      <label className="text-xs font-bold text-slate-600">وضعیت پرداخت<select className="input mt-1" value={settlement} onChange={(e) => setSettlement(e.target.value)}><option value="payable">پرداخت‌نشده · حساب پرداختنی</option><option value="paid">پرداخت‌شده · بانک / صندوق</option></select></label>
      {settlement === "paid" && <label className="text-xs font-bold text-slate-600">بانک / صندوق پرداخت<select className="input mt-1" required value={paymentAccountId} onChange={(e) => setPaymentAccountId(e.target.value)}><option value="">انتخاب حساب پرداخت</option>{paymentAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label>}
      <label className="text-xs font-bold text-slate-600">یادداشت<input className="input mt-1" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}/></label>
      <div className="flex items-end"><button disabled={busy || (kind === "purchase" && !eligible.length)} className="btn-primary w-full">{busy ? <Loader2 className="size-4 animate-spin"/> : null}ثبت {names[kind]}</button></div>
      {kind === "purchase" && Number(unitCost) > 0 && Number(quantity) > 0 && <p className="self-end text-xs text-slate-500">جمع خرید: <b>{toman(Number(unitCost) * Number(quantity))}</b></p>}
      {error && <p role="alert" className="sm:col-span-2 lg:col-span-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{error}</p>}
    </form>
    <div className="mt-4 space-y-2">{costs.map((cost) => <div key={cost.id} className="grid gap-1 rounded-xl border border-slate-200 bg-white p-3 text-xs sm:grid-cols-[minmax(0,1fr)_auto]">
      <div><b>{names[cost.kind] ?? cost.kind}</b>{cost.itemTitle && <span className="text-slate-500"> · {cost.itemTitle}</span>}{cost.supplierName && <span className="text-slate-500"> · {cost.supplierName}</span>}{cost.invoiceNumber && <span className="text-slate-500"> · رسید {cost.invoiceNumber}</span>}<p className="mt-1 text-slate-500">{cost.settlement === "paid" ? `پرداخت‌شده${cost.paymentLocation ? ` از ${cost.paymentLocation}` : ""}` : "ثبت در حساب پرداختنی"}{cost.kind === "purchase" ? ` · ${faNum(cost.quantity)} عدد × ${toman(cost.unitCost ?? 0)}` : ""}{cost.estimatedAmount > 0 ? ` · برآورد قبلیِ بخش ارسال‌شده ${toman(cost.estimatedAmount)}` : ""}</p></div>
      <b className="text-emerald-800">{toman(cost.amount)}</b>
    </div>)}{!costs.length && <p className="text-xs text-slate-500">هزینه‌ای برای این سفارش ثبت نشده است.</p>}</div>
  </section>;
}
