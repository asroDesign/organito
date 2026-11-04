"use client";

import { useState } from "react";
import { api, toast } from "./client";

type Category = { id: number; name: string };

export function BulkPriceAdjustment({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await api("/api/admin/product-prices/bulk", "POST", {
        categoryId: form.get("categoryId") || null,
        mode: form.get("mode"),
        direction: form.get("direction"),
        amount: Number(form.get("amount")),
      });
      toast(`قیمت ${Number(result.products ?? 0).toLocaleString("fa-IR")} محصول و ${Number(result.variants ?? 0).toLocaleString("fa-IR")} تنوع تغییر کرد`);
      setOpen(false);
      window.location.reload();
    } catch (error) {
      toast((error as Error).message, false);
    } finally {
      setBusy(false);
    }
  }
  return <>
    <button type="button" className="btn-primary" onClick={() => setOpen(true)}>تغییر گروهی قیمت‌ها</button>
    {open && <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/60 p-3 sm:items-center">
      <form onSubmit={submit} className="my-auto w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl">
        <div><h2 className="text-lg font-black">تغییر گروهی قیمت محصولات</h2><p className="mt-1 text-xs leading-6 text-slate-500">قیمت فروش محصول ساده یا تمام تنوع‌های فعال آن تغییر می‌کند. قیمت مرجع قبل از تخفیف دست‌نخورده می‌ماند.</p></div>
        <label className="block text-sm font-bold">دسته‌بندی<select name="categoryId" className="input mt-1"><option value="">همهٔ دسته‌بندی‌ها و محصولات</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-bold">نوع مقدار<select name="mode" className="input mt-1"><option value="percent">درصد</option><option value="fixed">مبلغ ثابت (تومان)</option></select></label>
          <label className="block text-sm font-bold">مقدار<input name="amount" className="input mt-1" type="number" min="1" max="1000000000" required/></label>
        </div>
        <fieldset className="flex gap-4 rounded-xl border p-3 text-sm"><legend className="px-1 text-xs font-bold">جهت تغییر</legend><label className="flex items-center gap-2"><input type="radio" name="direction" value="increase" defaultChecked className="accent-emerald-700"/>افزایش قیمت</label><label className="flex items-center gap-2"><input type="radio" name="direction" value="decrease" className="accent-rose-700"/>کاهش قیمت</label></fieldset>
        <p className="rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-900">اگر حتی قیمت یکی از اقلام پس از تغییر از بهای خرید انبار کمتر شود، کل عملیات لغو می‌شود. تنوع‌های دارای قیمت‌گذاری خودکار نیز باید جداگانه از تنظیمات تنوع مدیریت شوند.</p>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" disabled={busy} onClick={() => setOpen(false)}>انصراف</button><button disabled={busy} className="btn-primary">{busy ? "در حال اعمال…" : "اعمال تغییر قیمت"}</button></div>
      </form>
    </div>}
  </>;
}
