import type { Metadata } from "next";
import { SitePageRenderer, type SitePageData } from "@/components/SitePageRenderer";
import { getPublishedSitePage } from "@/lib/public-content-cache";
import { getSettings } from "@/lib/settings";
import { seoMetadata } from "@/lib/seo";
import { SHIPPING_POLICY_TEXT } from "@/lib/shipping-policy";

const fallback: SitePageData = {
  title: "راهنمای ارسال و تحویل", slug: "shipping-delivery", template: "editorial", summary: "روش‌ها، هزینه‌ها و پیگیری ارسال سفارش‌های هانی کندو", metaTitle: null, metaDescription: null, status: "published",
  blocks: [
    { type: "hero", title: "ارسال و تحویل سفارش", body: "روش ارسال را در سبد خرید، متناسب با نشانی خود انتخاب کنید. مبلغ و شرایط نهایی پیش از ثبت سفارش نمایش داده می‌شود.", options: { badge: "راهنمای خرید" } },
    { type: "text", title: "هزینه ارسال", body: SHIPPING_POLICY_TEXT },
    { type: "text", title: "انتخاب شرکت پستی", body: "هزینه تیپاکس و چاپار طبق تعرفه شرکت و اطلاعات مقصد محاسبه می‌شود. هزینه پست نیز در سبد خرید نمایش داده می‌شود و فقط برای سفارش‌های بالاتر از پنج میلیون تومان رایگان است. روش ارسال بدون انتخاب مشتری ثبت نمی‌شود." },
    { type: "text", title: "پس‌کرایه", body: "اگر شرکت انتخاب‌شده امکان ارسال پس‌کرایه داشته باشد، هزینه حمل در مبلغ پرداختی فروشگاه صفر منظور می‌شود و هزینه ارسال را هنگام تحویل به شرکت پستی می‌پردازید." },
    { type: "text", title: "پیگیری مرسوله", body: "پس از ثبت کد رهگیری، اطلاعات مرسوله در جزئیات سفارش و بخش پیگیری سفارش‌های حساب کاربری در دسترس خواهد بود." },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPublishedSitePage("shipping-delivery"), getSettings()]);
  return seoMetadata(settings, { title: page?.metaTitle || page?.title || fallback.title, description: page?.metaDescription || page?.summary || settings.homeSeoDescription, path: "/shipping-delivery" });
}

export default async function ShippingDeliveryPage() {
  const [page, settings] = await Promise.all([getPublishedSitePage("shipping-delivery"), getSettings()]);
  return <SitePageRenderer page={(page ?? fallback) as SitePageData} settings={settings} />;
}
