import { cajaService } from "@/services/caja.service";
import { generatePagoPdfBlob } from "@/utils/downloadPagoPDF";

export async function enviarComprobantePagoPorCorreo({ pagos, venta, agencia, destinatario, promesas }) {
  const idVenta = venta?.id_venta;

  if (!idVenta) {
    throw new Error("No se pudo determinar la venta asociada al pago");
  }

  const blob = await generatePagoPdfBlob({ pagos, venta, agencia, promesas });

  const nombreArchivo = String(venta?.folio || idVenta).replace(/[^\w-]+/g, "_");

  const formData = new FormData();
  formData.append("id", idVenta);
  formData.append("destinatario", destinatario);
  formData.append("pdf", blob, `recibo-pagos-${nombreArchivo}.pdf`);

  return cajaService.sendInvoicePayment(formData);
}