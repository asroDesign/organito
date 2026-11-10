"use client";
import { useState } from "react";
import { CheckCircle2, Eye, Loader2, MapPin, Package, ReceiptText, RefreshCw, XCircle } from "lucide-react";
import { api, toast } from "./client";
import { Modal } from "./Modal";
import { OrderCostsPanel } from "./OrderCostsPanel";
import { OrderConsumablesPanel } from "./OrderConsumablesPanel";
import { faNum, jdate, toman } from "@/lib/util";

type OrderKind = "online" | "central" | "seller";
type Line = { id?: number; productId?: number; variantId?: number | null; offerId?: number | null; sellerId?: number | null; unitCost?: number | null; title: string; quantity: number; unitPrice: number | null; lineTotal: number | null };
type Cost = { id: number; kind: string; orderItemId: number | null; itemTitle: string | null; quantity: number; amount: number; unitCost: number | null; supplierName: string | null; invoiceNumber: string | null; settlement: string; paymentLocation: string | null; estimatedAmount: number; createdAt: string };
type Consumption = { id: number; orderItemId: number; productId: number; variantId: number | null; requiredQty: number; consumedQty: number; unitCost: number; source: string; settlement: string | null; paymentLocation: string | null; paymentAccountId: number | null; supplierName: string | null; invoiceNumber: string | null; productName: string; variantTitle: string | null; unit: string };
type ConsumableOption = { productId: number; variantId: number | null; label: string; unit: string; available: number; unitCost: number };
type PaymentAccount = { id: number; code: string; name: string; cashAccountType: string | null };
type Detail = {
  kind: OrderKind;
  order: {
    id: number; number: string; status: string; paymentStatus: string; total: number | null;
    itemsSubtotal?: number | null; sellerShippingTotal?: number | null; centralShipping?: number | null;
    shippingCost?: number | null; discount?: number | null; tax?: number | null; createdAt: string;
    address?: { fullName?: string; phone?: string; city?: string; address?: string; postalCode?: string };
    shippingCity?: string | null; shippingAddress?: string | null; shippingPostalCode?: string | null;
    shippingCarrierName?: string | null; shippingFreightCollect?: boolean; shippingTrackingNumber?: string | null;
    fulfillmentType?: string; pickupCenterName?: string | null; discountCode?: string | null;
    paymentMethod?: string; settlement?: { cash: number; card: number }; shopName?: string; statusChoices?: string[];
  };
  customer: { name: string; phone: string } | null;
  items: Line[];
  costs?: Cost[];
  consumptions: Consumption[];
  consumableOptions: ConsumableOption[];
  paymentAccounts: PaymentAccount[];
  payments: { id: number; method: string; status: string; amount: number | null; refCode: string | null; gateway: string | null; paidAt: string | null; trackingCode: string | null; receiptMediaId: number | null; payerName: string | null; bankName: string | null; cardMasked: string | null; note: string | null }[];
};

const statusLabel: Record<string, string> = { pending_payment: "در انتظار پرداخت", paid: "پرداخت‌شده", processing: "در حال پردازش", shipped: "ارسال‌شده", completed: "تکمیل‌شده", cancelled: "لغوشده", returned: "مرجوع‌شده", unpaid: "پرداخت‌نشده", refunded: "مسترد", pending_verification: "در انتظار تأیید" };
const methodLabel: Record<string, string> = { online: "پرداخت آنلاین", gateway: "درگاه پرداخت", card_to_card: "کارت به کارت", bank_transfer: "حواله / واریز بانکی", cash: "نقدی", card: "کارت‌خوان", mixed: "نقد و کارت‌خوان", transfer: "حواله بانکی", wallet: "کیف پول" };

export function AdminOrderDetailsButton({ kind, id, canManagePayments = false, canManageOrders = false }: { kind: OrderKind; id: number; canManagePayments?: boolean; canManageOrders?: boolean }) {
  const [open, setOpen] = useState(false), [detail, setDetail] = useState<Detail | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), [paymentBusy, setPaymentBusy] = useState<number | null>(null), [statusBusy, setStatusBusy] = useState(false), [statusChoice, setStatusChoice] = useState("");
  const show = async () => {
    setOpen(true); setError("");
    if (detail) return;
    setBusy(true);
    try { setDetail(await api<Detail>(`/api/admin/order-details/${kind}/${id}`, "GET")); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  const refresh = async () => setDetail(await api<Detail>(`/api/admin/order-details/${kind}/${id}`, "GET"));
  const verifyPayment = async (paymentId: number, action: "verify" | "reject") => {
    if (action === "verify" && !window.confirm("فیش را تأیید و سفارش را پرداخت‌شده ثبت می‌کنید؟")) return;
    const reason = action === "reject" ? window.prompt("دلیل رد فیش را وارد کنید:") : "";
    if (action === "reject" && !reason?.trim()) return;
    setPaymentBusy(paymentId);
    try { await api(`/api/admin/orders/${id}/payment`, "POST", { action, paymentId, ...(reason ? { reason: reason.trim() } : {}) }); toast(action === "verify" ? "پرداخت تأیید شد و سفارش پرداخت‌شده شد" : "فیش پرداخت رد شد"); await refresh(); }
    catch (e) { toast((e as Error).message, false); }
    finally { setPaymentBusy(null); }
  };
  const updateStatus = async () => {
    if (!statusChoice || !order || statusChoice === order.status) return;
    setStatusBusy(true);
    try { await api(`/api/admin/orders/${id}/status`, "POST", { status: statusChoice }); toast("وضعیت سفارش به‌روزرسانی شد"); await refresh(); }
    catch (e) { toast((e as Error).message, false); }
    finally { setStatusBusy(false); }
  };
  const order = detail?.order;
  const address = order?.address;
  const hasAddress = !!(address?.address || order?.shippingAddress);
  return <>
    <button type="button" className="btn-sm" onClick={() => void show()}><Eye className="size-3.5"/>جزئیات</button>
    {open && <Modal title="جزئیات سفارش و فاکتور" onClose={() => setOpen(false)} wide>
      {busy ? <div className="grid min-h-48 place-items-center text-sm text-slate-500"><span className="flex items-center gap-2"><Loader2 className="size-5 animate-spin"/>در حال دریافت جزئیات…</span></div>
        : error ? <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        : detail && order ? <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Info label="شماره فاکتور" value={order.number} ltr/>
            <Info label="تاریخ ثبت" value={jdate(order.createdAt, true)}/>
            <Info label="وضعیت سفارش" value={statusLabel[order.status] ?? order.status}/>
            <Info label="وضعیت پرداخت" value={statusLabel[order.paymentStatus] ?? order.paymentStatus}/>
          </div>
          {kind === "online" && canManageOrders && (order.statusChoices?.length ?? 0) > 1 && <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4"><label className="min-w-56 flex-1 text-xs font-bold">تغییر وضعیت سفارش<select className="input mt-1" value={statusChoice || order.status} onChange={(event) => setStatusChoice(event.target.value)}>{[...new Set([order.status, ...order.statusChoices!])].map((status) => <option key={status} value={status}>{statusLabel[status] ?? status}</option>)}</select></label><button type="button" disabled={statusBusy || !statusChoice || statusChoice === order.status} className="btn-primary" onClick={() => void updateStatus()}>{statusBusy ? <Loader2 className="size-4 animate-spin"/> : <RefreshCw className="size-4"/>}ذخیره وضعیت</button><p className="basis-full text-[11px] leading-5 text-slate-600">تأیید پرداخت از بخش سوابق پرداخت انجام می‌شود؛ ارسال و تکمیل نیز فقط پس از ثبت وضعیت مرسوله قابل انتخاب است.</p></section>}
          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-extrabold"><ReceiptText className="size-4 text-amber-600"/>مشتری و فروش</h3>
            <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3"><Info label="نام مشتری" value={detail.customer?.name ?? "—"}/><Info label="شماره همراه" value={detail.customer?.phone ?? "—"} ltr/>{order.shopName && <Info label="فروشگاه" value={order.shopName}/>}</div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-extrabold"><Package className="size-4 text-amber-600"/>اقلام سفارش ({faNum(detail.items.length)})</h3>
            {detail.items.length ? <div className="space-y-2">{detail.items.map((item, i) => <div key={`${item.title}-${i}`} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><b className="text-sm leading-6">{item.title}</b><span className="text-xs text-slate-500">{toman(item.unitPrice ?? 0)} × {faNum(item.quantity)}</span><b className="text-sm text-emerald-800">{toman(item.lineTotal ?? 0)}</b></div>)}</div> : <p className="text-sm text-slate-500">اقلامی برای این فاکتور ثبت نشده است.</p>}
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="mb-3 font-extrabold">خلاصه مالی</h3><div className="space-y-2 text-sm"><KV label="جمع اقلام" value={toman(order.itemsSubtotal ?? 0)}/>{order.discount ? <KV label="تخفیف" value={`− ${toman(order.discount)}`}/>:null}{order.tax ? <KV label="مالیات" value={toman(order.tax)}/>:null}{order.sellerShippingTotal !== undefined && <KV label="ارسال فروشندگان" value={toman(order.sellerShippingTotal ?? 0)}/ >}{order.centralShipping !== undefined && <KV label="ارسال انبار مرکزی" value={toman(order.centralShipping ?? 0)}/ >}{order.shippingCost !== undefined && <KV label="هزینه ارسال" value={order.shippingFreightCollect ? "پس‌کرایه" : toman(order.shippingCost ?? 0)}/>}<KV label="مبلغ نهایی" value={toman(order.total ?? 0)} strong/>{order.discountCode && <KV label="کد تخفیف" value={order.discountCode}/>}</div></section>
            <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="mb-3 font-extrabold">روش پرداخت</h3><p className="text-sm">روش پرداخت: <b>{methodLabel[order.paymentMethod ?? ""] ?? order.paymentMethod ?? "ثبت نشده"}</b></p>{order.settlement && <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><Info label="نقد" value={toman(order.settlement.cash)}/><Info label="کارت‌خوان" value={toman(order.settlement.card)}/></div>}<p className="mt-3 text-xs text-slate-500">جزئیات تراکنش و تأیید فیش در بخش سوابق پرداخت پایین‌تر نمایش داده می‌شود.</p></section>
          </div>
          {kind === "online" && <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="mb-3 font-extrabold">سوابق پرداخت و تأیید فیش</h3>{detail.payments.length ? <div className="space-y-3">{detail.payments.map((payment) => <div key={payment.id} className={`rounded-xl border p-3 text-sm ${payment.status === "pending_verification" ? "border-amber-300 bg-amber-50/60" : "border-slate-200 bg-slate-50"}`}><div className="flex flex-wrap items-center justify-between gap-2"><b>{methodLabel[payment.method] ?? payment.method} · {statusLabel[payment.status] ?? payment.status}</b><b>{toman(payment.amount ?? 0)}</b></div><div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">{payment.payerName && <Info label="واریزکننده" value={payment.payerName}/ >}{payment.bankName && <Info label="بانک مبدأ" value={payment.bankName}/ >}{payment.cardMasked && <Info label="کارت مبدأ" value={payment.cardMasked} ltr/ >}{payment.trackingCode && <Info label="شماره پیگیری" value={payment.trackingCode} ltr/ >}{payment.refCode && <Info label="شماره مرجع" value={payment.refCode} ltr/ >}{payment.paidAt && <Info label="تاریخ پرداخت" value={jdate(payment.paidAt, true)}/ >}</div>{payment.note && <p className="mt-2 text-xs text-slate-600">توضیح: {payment.note}</p>}{payment.receiptMediaId && <a className="mt-3 inline-block" href={`/api/media/${payment.receiptMediaId}`} target="_blank" rel="noreferrer"><img loading="lazy" decoding="async" src={`/api/media/${payment.receiptMediaId}`} alt="تصویر رسید پرداخت مشتری" className="max-h-64 max-w-full rounded-xl border border-slate-200 object-contain"/></a>}{canManagePayments && payment.status === "pending_verification" && <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={paymentBusy === payment.id} className="btn-success" onClick={() => void verifyPayment(payment.id, "verify")}>{paymentBusy === payment.id ? <Loader2 className="size-4 animate-spin"/> : <CheckCircle2 className="size-4"/>}تأیید پرداخت و ثبت فاکتور</button><button type="button" disabled={paymentBusy === payment.id} className="btn-danger" onClick={() => void verifyPayment(payment.id, "reject")}><XCircle className="size-4"/>رد فیش</button></div>}</div>)}</div> : <p className="text-sm text-slate-500">هنوز پرداختی برای این سفارش ثبت نشده است.</p>}</section>}
          {hasAddress && <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="mb-3 flex items-center gap-2 font-extrabold"><MapPin className="size-4 text-emerald-700"/>اطلاعات ارسال</h3><div className="grid gap-3 text-sm sm:grid-cols-2">{(address?.fullName||order.shippingAddress)&&<Info label="تحویل‌گیرنده / نشانی" value={[address?.fullName,order.shippingAddress??address?.address].filter(Boolean).join(" · ")}/ >}<Info label="شهر" value={order.shippingCity??address?.city??"—"}/><Info label="کد پستی" value={order.shippingPostalCode??address?.postalCode??"—"} ltr/>{order.shippingCarrierName&&<Info label="شرکت پستی" value={`${order.shippingCarrierName}${order.shippingFreightCollect?" · پس‌کرایه":""}`}/ >}{order.shippingTrackingNumber&&<Info label="کد رهگیری" value={order.shippingTrackingNumber} ltr/>}</div></section>}
          {kind === "online" && <><OrderConsumablesPanel orderId={order.id} orderStatus={order.status} items={detail.items.filter((item) => typeof item.id === "number").map((item) => ({ id: item.id!, title: item.title, quantity: item.quantity, offerId: item.offerId ?? null, sellerId: item.sellerId ?? null }))} options={detail.consumableOptions} consumptions={detail.consumptions} paymentAccounts={detail.paymentAccounts} onSaved={refresh}/><OrderCostsPanel orderId={order.id} items={detail.items.filter((item) => typeof item.id === "number").map((item) => ({ id: item.id!, title: item.title, quantity: item.quantity, offerId: item.offerId ?? null }))} costs={detail.costs ?? []} paymentAccounts={detail.paymentAccounts} onSaved={refresh}/></>}
        </div> : null}
    </Modal>}
  </>;
}

function Info({label,value,ltr=false}:{label:string;value:string|number;ltr?:boolean}) { return <div className="min-w-0 rounded-xl bg-slate-50 p-3"><span className="block text-[11px] text-slate-500">{label}</span><b className={`mt-1 block break-words text-sm ${ltr?"text-left": ""}`} dir={ltr?"ltr":undefined}>{value}</b></div>; }
function KV({label,value,strong=false}:{label:string;value:string;strong?:boolean}) { return <div className={`flex justify-between gap-3 ${strong?"border-t border-slate-200 pt-2 font-extrabold text-emerald-800":"text-slate-600"}`}><span>{label}</span><span>{value}</span></div>; }
