export const FREE_POSTAL_SHIPPING_THRESHOLD = 5_000_000;
export const SHIPPING_POLICY_TEXT = "ارسال رایگان فقط با پست برای خریدهای بالای ۵ میلیون تومان؛ تیپاکس و چاپار طبق تعرفه";

export function isPostalCarrier(carrier: { code: string; name: string }) {
  const code = carrier.code.trim().toLowerCase();
  const name = carrier.name.trim().replace(/ي/g, "ی").replace(/ك/g, "ک");
  return code === "post" || code.startsWith("postal") || name.includes("پست");
}
