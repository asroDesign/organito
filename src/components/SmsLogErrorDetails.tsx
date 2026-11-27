"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Modal } from "@/components/Modal";

type SmsLogError = {
  event: string;
  phone: string;
  provider: string;
  body: string;
  response: string;
  attempts: number;
  createdAt: string;
};

function Detail({ label, value, dir }: { label: string; value: string; dir?: "ltr" | "rtl" | "auto" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800" dir={dir}>{value || "—"}</p>
    </div>
  );
}

export function SmsLogErrorDetails({ log }: { log: SmsLogError }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="btn-sm text-rose-700" onClick={() => setOpen(true)}>
        <AlertCircle className="size-3.5" /> جزئیات خطا
      </button>
      {open && (
        <Modal title="جزئیات خطای ارسال پیامک" onClose={() => setOpen(false)}>
          <div className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <Detail label="درگاه" value={log.provider} dir="ltr" />
              <Detail label="رویداد" value={log.event} dir="ltr" />
              <Detail label="گیرنده" value={log.phone} dir="ltr" />
              <Detail label="تعداد تلاش" value={log.attempts.toLocaleString("fa-IR")} />
              <div className="sm:col-span-2"><Detail label="زمان ارسال" value={log.createdAt} /></div>
            </div>
            <section className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800">پاسخ درگاه / شرح خطا</h3>
              <pre dir="auto" className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-6 text-rose-900">{log.response.trim() || "پاسخی از درگاه در گزارش ثبت نشده است."}</pre>
            </section>
            <section className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800">متن ثبت‌شده برای ارسال</h3>
              <pre dir="auto" className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-3 text-xs leading-6 text-slate-700">{log.body || "متنی برای این ارسال ثبت نشده است."}</pre>
            </section>
          </div>
        </Modal>
      )}
    </>
  );
}
