import api from "@/lib/axios";

export function resolvePhpPdfUrl(rawPdfUrl) {
  if (!rawPdfUrl) return null;
  const trimmed = String(rawPdfUrl).trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const cleanRelative = trimmed.replace(/^\/+/, "");
  if (cleanRelative.startsWith("pdf/")) {
    const phpBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
    return phpBase ? `${phpBase}/${cleanRelative}` : `/${cleanRelative}`;
  }

  const connectivityBase = (process.env.NEXT_PUBLIC_CONNECTIVITY_API_URL || "http://localhost:4000").replace(/\/+$/, "");
  return `${connectivityBase}/${cleanRelative}`;
}

export const pdfService = {
  async uploadSharedPdf(fileOrBlob, { tipo = "documento", fileName = "documento.pdf", clientId, folio } = {}) {
    if (!fileOrBlob) {
      throw new Error("No se proporcionó ningún archivo PDF.");
    }

    const safeName = fileName?.toLowerCase().endsWith(".pdf") ? fileName : `${fileName || "documento"}.pdf`;
    const formData = new FormData();
    formData.append("file", fileOrBlob, safeName);
    formData.append("tipo", tipo);
    formData.append("nombre", safeName);
    if (clientId) formData.append("clientId", String(clientId));
    if (folio) formData.append("folio", String(folio));

    const { data } = await api.post("/pdf/upload.html", formData, {
      withCredentials: true,
      headers: {
        "Content-Type": undefined,
      },
    });

    if (!data?.success || !data?.url) {
      throw new Error(data?.error || "No se pudo almacenar el PDF en el servidor.");
    }

    return data;
  },
};
