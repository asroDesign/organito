const TOKEN_URL = "https://sep.shaparak.ir/onlinepg/onlinepg";
export const SAMAN_PAYMENT_URL = "https://sep.shaparak.ir/OnlinePG/OnlinePG";
const VERIFY_URL = "https://sep.shaparak.ir/verifyTxnRandomSessionkey/ipg/VerifyTransaction";

export type SamanCredentials = { terminalId: string };

function requireTerminalId(value: string) {
  const terminalId = value.trim();
  if (!/^\d{1,15}$/.test(terminalId) || !Number.isSafeInteger(Number(terminalId))) throw new Error("شناسه پایانه سامان در تنظیمات وارد نشده یا معتبر نیست");
  return terminalId;
}

async function postJson<T>(url: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  if (text.length > 64_000) throw new Error("پاسخ درگاه سامان بیش از حد بزرگ است");
  if (!response.ok) throw new Error(`سرویس سامان پاسخ HTTP ${response.status} داد`);
  try { return JSON.parse(text) as T; }
  catch { throw new Error("پاسخ سرویس سامان قابل خواندن نیست"); }
}

export async function samanRequest(credentials: SamanCredentials, input: { amountRial: number; paymentId: number; callbackUrl: string; mobile?: string }) {
  const terminalId = requireTerminalId(credentials.terminalId);
  if (!Number.isSafeInteger(input.amountRial) || input.amountRial < 1 || input.amountRial > 9_999_999_999_999) throw new Error("مبلغ پرداخت سامان معتبر نیست");
  if (!Number.isSafeInteger(input.paymentId) || input.paymentId < 1) throw new Error("شماره پرداخت سامان معتبر نیست");
  let callback: URL;
  try { callback = new URL(input.callbackUrl); } catch { throw new Error("نشانی بازگشت سامان معتبر نیست"); }
  if (callback.protocol !== "https:" || callback.username || callback.password) throw new Error("نشانی بازگشت سامان باید HTTPS باشد");
  const result = await postJson<{ status?: number; token?: string; errorCode?: number | string; errorDesc?: string }>(TOKEN_URL, {
    action: "token",
    TerminalId: terminalId,
    Amount: input.amountRial,
    ResNum: String(input.paymentId),
    RedirectUrl: callback.toString(),
    ...(input.mobile ? { CellNumber: input.mobile } : {}),
  });
  const token = String(result.token ?? "");
  if (Number(result.status) !== 1 || !token || token.length > 512 || /[\u0000-\u001f\u007f]/.test(token)) {
    throw new Error(String(result.errorDesc || `ساخت درخواست پرداخت سامان ناموفق بود${result.errorCode ? ` (کد ${result.errorCode})` : ""}`).slice(0, 250));
  }
  return { token, payUrl: SAMAN_PAYMENT_URL };
}

export async function samanVerify(credentials: SamanCredentials, input: { refNum: string; expectedAmountRial: number; expectedResNum: string }) {
  const terminalId = requireTerminalId(credentials.terminalId);
  const refNum = input.refNum.trim();
  if (!refNum || refNum.length > 200 || /[\u0000-\u001f\u007f]/.test(refNum)) throw new Error("رسید دیجیتال سامان معتبر نیست");
  const result = await postJson<{
    Success?: boolean;
    ResultCode?: number;
    ResultDescription?: string;
    TransactionDetail?: Record<string, unknown>;
  }>(VERIFY_URL, { RefNum: refNum, TerminalNumber: Number(terminalId) });
  const detail = result.TransactionDetail;
  if (result.Success !== true || Number(result.ResultCode) !== 0 || !detail) {
    throw new Error(String(result.ResultDescription || "تأیید تراکنش سامان ناموفق بود").slice(0, 250));
  }
  const originalAmount = Number(detail.OriginalAmount ?? detail.OrginalAmount ?? detail.Amount);
  const resNum = String(detail.ResNum ?? "");
  const verifiedRef = String(detail.RefNum ?? refNum);
  if (!Number.isSafeInteger(originalAmount) || originalAmount !== input.expectedAmountRial) throw new Error("مبلغ تأییدشده سامان با مبلغ سفارش مطابقت ندارد");
  if (resNum !== input.expectedResNum || verifiedRef !== refNum) throw new Error("شماره سفارش یا رسید تأییدشده سامان با تراکنش مطابقت ندارد");
  const refId = String(detail.RRN ?? detail.Rrn ?? detail.TraceNo ?? detail.TraceNumber ?? refNum);
  return { refId, amountRial: originalAmount, resNum };
}
