export function normalizePhoneForWhatsapp(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) {
    digits = `52${digits}`;
  }
  return digits;
}

export function buildWhatsappShareUrl({ phone, message }) {
  const digits = normalizePhoneForWhatsapp(phone);
  const encodedText = encodeURIComponent(message || "");
  if (digits) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function buildWhatsappDocumentMessage({
  tipo = "documento",
  clientName = "",
  folio = "",
  title = "",
  amount = null,
  pdfUrl = "",
  expiresInDays = 15,
}) {
  const saludo = clientName ? `Hola ${clientName}` : "Hola";
  const folioTxt = folio ? ` con folio #${folio}` : "";
  const vigenciaTxt = `(enlace vigente por ${expiresInDays} días)`;

  if (tipo === "reserva") {
    return `${saludo}, te compartimos el comprobante de tu reservación${folioTxt}. Puedes verlo o descargarlo aquí ${vigenciaTxt}: ${pdfUrl}`;
  }

  if (tipo === "recibo") {
    return `${saludo}, te compartimos tu recibo de pago${folioTxt}. Puedes verlo o descargarlo aquí ${vigenciaTxt}: ${pdfUrl}`;
  }

  if (tipo === "cotizacion") {
    const titleTxt = title ? ` "${title}"` : "";
    const numAmount = Number(amount);
    const amountTxt =
      !isNaN(numAmount) && numAmount > 0
        ? ` por ${numAmount.toLocaleString("es-MX", { style: "currency", currency: "MXN" })}`
        : "";
    return `${saludo}, te compartimos la cotización${titleTxt}${amountTxt}. Puedes verla y descargarla aquí ${vigenciaTxt}: ${pdfUrl}`;
  }

  return `${saludo}, te compartimos el documento solicitado ${vigenciaTxt}: ${pdfUrl}`;
}

export function openWhatsappUrl(url) {
  if (typeof window === "undefined" || !url) {
    return { opened: false, url };
  }
  const win = window.open(url, "_blank", "noopener,noreferrer");
  return { opened: Boolean(win), url };
}
