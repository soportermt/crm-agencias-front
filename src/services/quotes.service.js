import { connectivityApi as api } from "@/lib/axios";
import { pdfService } from "./pdf.service";

export const quotesService = {
  async sendQuote(formData) {
    const { data } = await api.post("/quotes/send", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  },

  async sendQuoteWithPhpStorage({
    clientId,
    to,
    cc,
    bcc,
    subject,
    body,
    html,
    pdfFile,
    fechaInicial,
    fechaFinal,
    cargoServicios,
  }) {
    if (!pdfFile) {
      throw new Error("Debes adjuntar un archivo PDF de cotización.");
    }

    const uploadRes = await pdfService.uploadSharedPdf(pdfFile, {
      tipo: "cotizacion",
      fileName: pdfFile.name || "cotizacion.pdf",
      clientId,
    });

    const formData = new FormData();
    formData.append("file", pdfFile);
    formData.append("clientId", String(clientId));
    formData.append("to", to);
    if (cc) formData.append("cc", cc);
    if (bcc) formData.append("bcc", bcc);
    formData.append("subject", subject);
    formData.append("body", body);
    formData.append("html", html || body);
    if (fechaInicial) formData.append("fecha_inicial", fechaInicial);
    if (fechaFinal) formData.append("fecha_final", fechaFinal);
    if (cargoServicios) formData.append("cargo_servicios", cargoServicios);
    formData.append("observaciones", subject);
    formData.append("pdfUrl", uploadRes.url);
    formData.append("filePath", uploadRes.filePath);

    const res = await this.sendQuote(formData);
    return {
      ...res,
      pdfUrl: uploadRes.url,
      expiresAt: uploadRes.expiresAt,
      expiresInDays: uploadRes.expiresInDays || 15,
    };
  },

  async getClientQuotes(clientId) {
    const { data } = await api.get(`/quotes/client/${clientId}`);
    return data;
  },
};
