"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, toast } from "./client";

type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };
export function InventorySettlementForm({ partyId, balance, paymentAccounts }: { partyId: number; balance: number; paymentAccounts: PaymentAccount[] }) {
  const router = useRouter();
  const [amount, setAmount] = useState(""), [paymentAccountId, setPaymentAccountId] = useState(String(paymentAccounts[0]?.id ?? ""));
  const [trackingNumber, setTrackingNumber] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  return <form className="grid gap-2 sm:grid-cols-2" onSubmit={async (event) => {
    event.preventDefault(); setBusy(true);
    try { await api(`/api/admin/inventory/parties/${partyId}/payments`, "POST", { amount: Number(amount), paymentAccountId: Number(paymentAccountId), trackingNumber, note }); toast("پرداخت ثبت شد"); router.refresh(); }
    catch (error) { toast((error as Error).message, false); }
    finally { setBusy(false); }
  }}>
    <label className="text-xs">مبلغ پرداخت (مانده {balance.toLocaleString("fa-IR")})<input className="input mt-1" type="number" min="1" max={balance} required value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
    <label className="text-xs">حساب پرداخت<select className="input mt-1" required value={paymentAccountId} onChange={(e) => setPaymentAccountId(e.target.value)}><option value="">انتخاب بانک / صندوق</option>{paymentAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label>
    <label className="text-xs">شماره پیگیری<input className="input mt-1" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} /></label>
    <label className="text-xs">شرح تسویه<input className="input mt-1" value={note} onChange={(e) => setNote(e.target.value)} /></label>
    <button className="btn-primary sm:col-span-2" disabled={busy || !paymentAccountId || !amount}>{busy ? "در حال ثبت…" : "ثبت تسویه و سند پرداخت"}</button>
  </form>;
}
