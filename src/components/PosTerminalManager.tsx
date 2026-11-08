"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, toast } from "./client";

type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };
type Terminal = { id: number; name: string; bankName: string | null; terminalCode: string | null; enabled: boolean; settlementMode?: string; settlementAccountId?: number | null; clearingDetailId?: number | null };
export default function PosTerminalManager({ listUrl, manageUrl, paymentAccounts }: { listUrl: string; manageUrl: string; paymentAccounts?: PaymentAccount[] }) {
  const [rows, setRows] = useState<Terminal[]>([]), [name, setName] = useState(""), [bankName, setBankName] = useState(""), [terminalCode, setTerminalCode] = useState(""), [settlementMode, setSettlementMode] = useState("clearing"), [settlementAccountId, setSettlementAccountId] = useState(""), [editing, setEditing] = useState<number | null>(null), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true);
  const directAccounts = paymentAccounts?.filter((account) => account.cashAccountType === "bank") ?? [];
  const reset = () => { setEditing(null); setName(""); setBankName(""); setTerminalCode(""); setSettlementMode("clearing"); setSettlementAccountId(""); };
  const refresh = async () => { try { setRows(await api<Terminal[]>(listUrl, "GET")); } catch (e) { toast((e as Error).message, false); } finally { setLoading(false); } };
  useEffect(() => { let active = true; api<Terminal[]>(listUrl, "GET").then((x) => { if (active) setRows(x); }).catch((e) => { if (active) toast((e as Error).message, false); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [listUrl]);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (paymentAccounts && settlementMode === "direct" && !settlementAccountId) return toast("حساب بانکی مقصد را انتخاب کنید", false);
    setBusy(true);
    try {
      const payload = { name, bankName, terminalCode, enabled: true, ...(paymentAccounts ? { settlementMode, settlementAccountId: settlementMode === "direct" ? Number(settlementAccountId) : null } : {}) };
      await api(editing ? `${manageUrl}/${editing}` : manageUrl, editing ? "PUT" : "POST", payload);
      reset(); toast(editing ? "کارتخوان ویرایش شد" : "کارتخوان ثبت شد"); await refresh();
    } catch (e) { toast((e as Error).message, false); } finally { setBusy(false); }
  };
  const toggle = async (r: Terminal) => { try { await api(`${manageUrl}/${r.id}`, "PUT", { ...r, enabled: !r.enabled }); toast("وضعیت کارتخوان به‌روز شد"); await refresh(); } catch (e) { toast((e as Error).message, false); } };
  const remove = async (r: Terminal) => { if (!window.confirm(`کارتخوان «${r.name}» حذف یا غیرفعال شود؟`)) return; try { await api(`${manageUrl}/${r.id}`, "DELETE"); toast("کارتخوان حذف یا غیرفعال شد"); await refresh(); } catch (e) { toast((e as Error).message, false); } };
  return <div className="mt-4 grid items-start gap-4 lg:grid-cols-[.8fr_1.2fr]">
    <form onSubmit={save} className="rounded-xl border bg-slate-50 p-4"><h3 className="font-bold">{editing ? "ویرایش دستگاه پوز" : "افزودن دستگاه پوز"}</h3>
      <label className="mt-3 block text-xs font-bold">نام نمایشی<input required className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً پوز بانک ملت صندوق ۱" /></label>
      <label className="mt-3 block text-xs font-bold">بانک یا شرکت پرداخت<input className="input mt-1" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="اختیاری" /></label>
      <label className="mt-3 block text-xs font-bold">شناسه ترمینال<input dir="ltr" className="input mt-1" value={terminalCode} onChange={(e) => setTerminalCode(e.target.value)} placeholder="اختیاری" /></label>
      {paymentAccounts && <fieldset className="mt-4 rounded-xl border bg-white p-3"><legend className="px-1 text-xs font-bold">روش واریز کارتخوان</legend>
        <label className="flex cursor-pointer items-start gap-2 py-2 text-xs"><input type="radio" name="settlementMode" checked={settlementMode === "direct"} onChange={() => setSettlementMode("direct")} /><span><b>واریز مستقیم به حساب بانکی</b><small className="mt-1 block text-slate-500">مبلغ کارت در زمان ثبت فاکتور به حساب مقصد ثبت می‌شود.</small></span></label>
        {settlementMode === "direct" && <label className="mb-2 block text-xs font-bold">حساب بانکی مقصد<select required className="input mt-1" value={settlementAccountId} onChange={(e) => setSettlementAccountId(e.target.value)}><option value="">انتخاب حساب بانک</option>{directAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select>{!directAccounts.length && <small className="mt-1 block text-rose-700">ابتدا یک حساب معین از نوع «بانک» در کدینگ تعریف کنید.</small>}</label>}
        <label className="flex cursor-pointer items-start gap-2 py-2 text-xs"><input type="radio" name="settlementMode" checked={settlementMode === "clearing"} onChange={() => setSettlementMode("clearing")} /><span><b>ثبت در وجوه در راه</b><small className="mt-1 block text-slate-500">برای تسویه بعدی و ثبت کارمزد از بخش «تسویه درگاه و مغایرت‌گیری».</small></span></label>
      </fieldset>}
      <div className="mt-4 flex gap-2"><button disabled={busy || (!!paymentAccounts && settlementMode === "direct" && !directAccounts.length)} className="btn-primary flex-1"><Plus className="size-4" />{editing ? "ذخیره تغییرات" : "ثبت کارتخوان"}</button>{editing && <button type="button" onClick={reset} className="btn-sm">لغو</button>}</div>
    </form>
    <section className="rounded-xl border p-4"><h3 className="font-bold">دستگاه‌های تعریف‌شده</h3>{loading ? <p className="p-5 text-sm text-slate-500">در حال بارگذاری…</p> : rows.length ? <div className="mt-3 divide-y">{rows.map((r) => <div key={r.id} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><b>{r.name}</b><p className="mt-1 text-xs text-slate-500">{r.bankName || "بدون نام بانک"}{r.terminalCode ? ` · شناسه ${r.terminalCode}` : ""}{paymentAccounts && <><br />{r.settlementMode === "direct" ? `واریز مستقیم به ${paymentAccounts.find((a) => a.id === r.settlementAccountId)?.name ?? "حساب بانکی"}` : "وجوه در راه · تسویه با کارمزد"}</>}</p></div>
      <button type="button" onClick={() => { setEditing(r.id); setName(r.name); setBankName(r.bankName ?? ""); setTerminalCode(r.terminalCode ?? ""); setSettlementMode(r.settlementMode ?? "clearing"); setSettlementAccountId(r.settlementAccountId ? String(r.settlementAccountId) : ""); }} aria-label={`ویرایش ${r.name}`} className="text-slate-500"><Pencil className="size-4" /></button><button type="button" onClick={() => toggle(r)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${r.enabled ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{r.enabled ? "فعال" : "غیرفعال"}</button><button type="button" onClick={() => remove(r)} aria-label={`حذف ${r.name}`} className="text-rose-600"><Trash2 className="size-4" /></button></div>)}</div> : <p className="py-6 text-center text-sm text-slate-500">هنوز کارتخوانی ثبت نشده است.</p>}</section>
  </div>;
}
