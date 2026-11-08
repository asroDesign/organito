"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, toast } from "./client";
import { JalaliDatePicker } from "./JalaliDatePicker";
import { todayIso } from "@/lib/jalali";
import { faNum, toman } from "@/lib/util";

type GatewayBalance = { id: number; name: string; amount: number };
type GatewayOption = { id: string; name: string };
type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };
type ExpenseAccount = { code: string; name: string };

const paymentTypeName: Record<string, string> = { bank: "بانک", cash: "صندوق", petty_cash: "تنخواه" };
export function GatewayAccounting({ gateways, gatewayOptions, expenseAccounts, paymentAccounts }: { gateways: GatewayBalance[]; gatewayOptions: GatewayOption[]; expenseAccounts: ExpenseAccount[]; paymentAccounts: PaymentAccount[] }) {
  const router = useRouter();
  const [date, setDate] = useState(todayIso());
  const [settle, setSettle] = useState({ gatewayName: gatewayOptions[0]?.id ?? "", paymentAccountId: String(paymentAccounts[0]?.id ?? ""), gross: "", fee: "", net: "", tracking: "" });
  const [expense, setExpense] = useState({ paymentAccountId: String(paymentAccounts[0]?.id ?? ""), expenseCode: expenseAccounts[0]?.code ?? "", amount: "", description: "", tracking: "" });
  const [busy, setBusy] = useState(false);
  const gross = Number(settle.gross) || 0, fee = Number(settle.fee) || 0, net = Number(settle.net) || 0;
  const submit = async (path: string, data: Record<string, unknown>) => {
    setBusy(true);
    try { await api(path, "POST", { ...data, date }); toast("سند حسابداری ثبت شد"); router.refresh(); }
    catch (e) { toast((e as Error).message, false); }
    finally { setBusy(false); }
  };
  const field = "input mt-1";
  return <div className="space-y-6">
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <h3 className="font-bold text-amber-950">وجوه باقی‌مانده نزد درگاه‌ها و کارتخوان‌ها</h3>
      <p className="mt-1 text-xs text-amber-900">مانده از گردش حساب ۱۱۰۱ محاسبه می‌شود و هر بار ثبت تسویه، از ماندهٔ همان درگاه کم می‌شود.</p>
      {gateways.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{gateways.map((g) => <div key={g.id} className="rounded-lg bg-white p-3"><div className="text-sm text-slate-600">{g.name}</div><div className="mt-1 font-extrabold">{toman(g.amount)}</div></div>)}</div> : <p className="mt-3 text-sm text-slate-500">هنوز دریافتی درگاهی ثبت نشده است.</p>}
    </div>
    <section className="rounded-xl border p-4">
      <h3 className="font-bold">ثبت تسویه درگاه / کارتخوان و مغایرت‌گیری</h3>
      <p className="mt-1 text-xs text-slate-500">مبلغ ناخالص درگاه یا کارتخوان با کارمزد و مبلغ خالص واریزی تطبیق داده می‌شود. سند: بدهکار حساب مقصد + کارمزد، بستانکار وجوه در راه.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">درگاه<select className={field} value={settle.gatewayName} onChange={(e) => setSettle({ ...settle, gatewayName: e.target.value })}><option value="">انتخاب درگاه</option>{gatewayOptions.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <label className="text-sm">حساب مقصد<select className={field} value={settle.paymentAccountId} onChange={(e) => setSettle({ ...settle, paymentAccountId: e.target.value })}><option value="">انتخاب حساب بانک / صندوق</option>{paymentAccounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {a.name} ({paymentTypeName[a.cashAccountType ?? ""] ?? "حساب"})</option>)}</select></label>
        <label className="text-sm">تاریخ تسویه (شمسی)<JalaliDatePicker value={date} onChange={setDate} /></label>
        <label className="text-sm">مبلغ ناخالص<input className={field} type="number" min="1" value={settle.gross} onChange={(e) => setSettle({ ...settle, gross: e.target.value })} /></label>
        <label className="text-sm">کارمزد درگاه<input className={field} type="number" min="0" value={settle.fee} onChange={(e) => setSettle({ ...settle, fee: e.target.value })} /></label>
        <label className="text-sm">مبلغ واریزی خالص<input className={field} type="number" min="1" value={settle.net} onChange={(e) => setSettle({ ...settle, net: e.target.value })} /></label>
        <label className="text-sm sm:col-span-2">شماره پیگیری بانکی<input className={field} value={settle.tracking} onChange={(e) => setSettle({ ...settle, tracking: e.target.value })} /></label>
      </div>
      <div className="mt-3 text-sm">ماندهٔ مبلغ تسویه: <b className={gross === fee + net ? "text-emerald-700" : "text-rose-700"}>{faNum(gross - fee - net)}</b></div>
      <button disabled={busy || !settle.gatewayName || !settle.paymentAccountId || gross <= 0 || net <= 0 || gross !== fee + net} className="btn-primary mt-3" onClick={() => submit("/api/admin/accounting/gateway-settlement", { ...settle, paymentAccountId: Number(settle.paymentAccountId), gross, fee, net })}>ثبت سند تسویه</button>
    </section>
    <section className="rounded-xl border p-4">
      <h3 className="font-bold">ثبت هزینه پرداخت‌شده از بانک</h3>
      <p className="mt-1 text-xs text-slate-500">هزینه بدهکار می‌شود و مبلغ پرداختی با تفصیلی بانک از حساب ۱۱۰۳ «وجوه نقد نزد بانک» خارج می‌شود.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">پرداخت از حساب<select className={field} value={expense.paymentAccountId} onChange={(e) => setExpense({ ...expense, paymentAccountId: e.target.value })}><option value="">انتخاب حساب بانک / صندوق</option>{paymentAccounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {a.name} ({paymentTypeName[a.cashAccountType ?? ""] ?? "حساب"})</option>)}</select></label>
        <label className="text-sm">حساب هزینه<select className={field} value={expense.expenseCode} onChange={(e) => setExpense({ ...expense, expenseCode: e.target.value })}>{expenseAccounts.map((a) => <option key={a.code} value={a.code}>{a.code} - {a.name}</option>)}</select></label>
        <label className="text-sm">مبلغ<input className={field} type="number" min="1" value={expense.amount} onChange={(e) => setExpense({ ...expense, amount: e.target.value })} /></label>
        <label className="text-sm sm:col-span-2">شرح هزینه<input className={field} value={expense.description} onChange={(e) => setExpense({ ...expense, description: e.target.value })} /></label>
        <label className="text-sm">شماره پیگیری<input className={field} value={expense.tracking} onChange={(e) => setExpense({ ...expense, tracking: e.target.value })} /></label>
      </div>
      <button disabled={busy || !expense.paymentAccountId || !expense.description.trim() || Number(expense.amount) <= 0} className="btn-primary mt-3" onClick={() => submit("/api/admin/accounting/bank-expense", { ...expense, paymentAccountId: Number(expense.paymentAccountId), amount: Number(expense.amount) })}>ثبت پرداخت هزینه</button>
    </section>
  </div>;
}
