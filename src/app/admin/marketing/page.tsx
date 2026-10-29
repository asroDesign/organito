import Link from "next/link";
import { count } from "drizzle-orm";
import { BadgePercent, Cake, ChartNoAxesCombined, ClipboardList, Flame, Gift, MessageSquare, Settings2, ShoppingBasket, Sparkles, Users, Workflow } from "lucide-react";
import { db } from "@/db";
import { centralLoyaltyMembers, discountCodes, festivals, marketingCampaigns } from "@/db/schema";
import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Card, PageHeader, Stat } from "@/components/ui";
import { JsonForm } from "@/components/client";

const sections = [
  {
    title: "باشگاه و وفادارسازی",
    description: "مدیریت عضویت مشتریان، امتیاز، تولد و پاداش خرید.",
    links: [
      ["باشگاه مشتریان", "/admin/loyalty", "مشاهده اعضا، رضایت پیامکی و ارسال پیام تبریک تولد", Users],
      ["گزارش امتیازها", "/admin/loyalty/reports", "بررسی امتیاز خرید، معرفی، دیدگاه و تبدیل به کیف پول", ChartNoAxesCombined],
      ["همکاری در فروش", "/admin/affiliates", "پیگیری معرفی‌ها و کمیسیون همکاران فروش", Sparkles],
    ] as const,
  },
  {
    title: "کمپین و ارتباط با مشتری",
    description: "ارسال پیام، اجرای خودکار و بازیابی مشتریان در مسیر خرید.",
    links: [
      ["کمپین‌های تبلیغاتی", "/admin/campaigns", "ساخت و پیگیری کمپین‌های مشتریان", MessageSquare],
      ["رویدادهای خودکار", "/admin/automations", "تنظیم پیام‌های خودکار بر اساس رویدادها", Workflow],
      ["پیامک و گزارش ارسال", "/admin/sms", "تنظیم سرویس پیامک، الگوها و گزارش وضعیت ارسال", MessageSquare],
      ["سبدهای ناقص", "/admin/incomplete-carts", "یادآوری خرید و پیشنهاد تخفیف برای تکمیل سفارش", ShoppingBasket],
    ] as const,
  },
  {
    title: "تخفیف و پیشنهاد فروش",
    description: "مدیریت تخفیف‌های عمومی، پیشنهادهای زمان‌دار و اعتبار خرید.",
    links: [
      ["کدهای تخفیف", "/admin/discounts", "تعریف کد، مشتری و محصولات مشمول", BadgePercent],
      ["جشنواره‌های فروش", "/admin/festivals", "برنامه‌ریزی تخفیف و پیشنهادهای مناسبتی", Flame],
      ["تخفیف تنوع‌ها", "/admin/variant-discounts", "مدیریت قیمت‌های تخفیفی تنوع محصول", BadgePercent],
      ["کارت‌های هدیه", "/admin/giftcards", "صدور و پیگیری کارت هدیه و مانده اعتبار", Gift],
    ] as const,
  },
];

export default async function AdminMarketingPage() {
  await requirePage({ anyPerm: ["MARKETING_MANAGE", "SMS_MANAGE"] });
  const [memberRows, campaignRows, discountRows, festivalRows, cfg] = await Promise.all([
    db.select({ total: count() }).from(centralLoyaltyMembers),
    db.select({ total: count() }).from(marketingCampaigns),
    db.select({ total: count() }).from(discountCodes),
    db.select({ total: count() }).from(festivals),
    getSettings(),
  ]);
  const stats = [
    { label: "اعضای باشگاه مرکزی", value: memberRows[0]?.total ?? 0, icon: Users, tone: "blue", hint: "مشتریان ثبت‌شده" },
    { label: "کمپین‌های ثبت‌شده", value: campaignRows[0]?.total ?? 0, icon: MessageSquare, tone: "violet", hint: "کمپین‌های تبلیغاتی" },
    { label: "کدهای تخفیف", value: discountRows[0]?.total ?? 0, icon: BadgePercent, tone: "green", hint: "کدهای تعریف‌شده" },
    { label: "جشنواره‌ها", value: festivalRows[0]?.total ?? 0, icon: Flame, tone: "yellow", hint: "پیشنهادهای فروش" },
  ] as const;

  return <>
    <PageHeader title="بازاریابی و ارتباط با مشتری" subtitle="باشگاه مشتریان، کمپین‌ها، پیشنهادهای فروش و پیام‌رسانی را از این مرکز مدیریت کنید." />
    <div className="my-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => <Stat key={item.label} label={item.label} value={item.value.toLocaleString("fa-IR")} icon={item.icon} tone={item.tone} hint={item.hint} />)}
    </div>
    <div className="grid gap-5 xl:grid-cols-3">
      {sections.map((section) => <Card key={section.title} title={section.title} className="min-w-0">
        <p className="mb-4 text-sm leading-6 text-slate-500">{section.description}</p>
        <div className="space-y-2">
          {section.links.map(([label, href, detail, Icon]) => <Link key={href} href={href} className="group flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-amber-300 hover:bg-amber-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-amber-100 group-hover:text-amber-800"><Icon className="size-4" /></span>
            <span className="min-w-0"><b className="block text-sm text-slate-800">{label}</b><small className="mt-1 block leading-5 text-slate-500">{detail}</small></span>
          </Link>)}
        </div>
      </Card>)}
      <Card title={<span className="flex items-center gap-2"><Settings2 className="size-4" />تنظیمات باشگاه</span>} className="min-w-0">
        <p className="mb-4 text-sm leading-6 text-slate-500">ارزش امتیاز برای تبدیل به اعتبار کیف پول، درصد پاداش معرفی برای سفارش پرداخت‌شده و امتیاز دیدگاه تحویل‌شده در این بخش تنظیم می‌شوند.</p>
        <JsonForm url="/api/admin/marketing/settings" submit="ذخیره تنظیمات باشگاه" resetOnDone={false} fields={[
          { name: "loyaltyPointValue", label: "ارزش هر امتیاز باشگاه (تومان)", type: "number", defaultValue: cfg.loyaltyPointValue, required: true },
          { name: "referralRewardPercent", label: "درصد امتیاز معرفی از سفارش پرداخت‌شده", type: "number", defaultValue: cfg.referralRewardPercent, required: true },
          { name: "reviewRewardPoints", label: "امتیاز دیدگاه تأییدشده پس از تحویل (۰ = غیرفعال)", type: "number", defaultValue: cfg.reviewRewardPoints, required: true },
        ]} />
        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-950">با ارزش {Number(cfg.loyaltyPointValue).toLocaleString("fa-IR")} تومان، هر ۱۰۰ امتیاز برابر با {((Number(cfg.loyaltyPointValue) || 0) * 100).toLocaleString("fa-IR")} تومان اعتبار است. امتیاز معرفی با فرمول مبلغ سفارش × درصد معرفی ÷ ۱٬۰۰۰ محاسبه و فقط پس از پرداخت موفق ثبت می‌شود.</div>
      </Card>
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
      <Cake className="size-4 text-amber-600" />
      پیام تبریک تولد، پاداش دیدگاه و پیامک‌های رویدادی از تنظیمات و صفحات تخصصی هر بخش مدیریت می‌شوند.
      <Link className="btn-sm mr-auto" href="/admin/loyalty">رفتن به باشگاه مشتریان</Link>
      <Link className="btn-sm" href="/admin/sms">تنظیم پیامک</Link>
      <Link className="btn-sm" href="/admin/automations">تنظیم رویدادها</Link>
    </div>
  </>;
}
