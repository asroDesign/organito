export type GatewayRedirect = { url: string; redirectMethod?: "POST"; redirectFields?: Record<string, string> };

export function redirectToGateway(response: GatewayRedirect) {
  if (response.redirectMethod === "POST") {
    const target = new URL(response.url);
    if (target.protocol !== "https:" || target.hostname !== "sep.shaparak.ir" || target.pathname !== "/OnlinePG/OnlinePG") {
      throw new Error("نشانی انتقال سامان معتبر نیست");
    }
    if (!response.redirectFields || typeof response.redirectFields.Token !== "string" || !response.redirectFields.Token) {
      throw new Error("توکن انتقال سامان دریافت نشد");
    }
    const form = document.createElement("form");
    form.method = "POST";
    form.action = target.toString();
    form.style.display = "none";
    for (const [name, value] of Object.entries(response.redirectFields)) {
      const field = document.createElement("input");
      field.type = "hidden";
      field.name = name;
      field.value = value;
      form.appendChild(field);
    }
    document.body.appendChild(form);
    form.submit();
    return;
  }
  window.location.assign(response.url);
}
