"use client";

import { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import BookingPdf from "./BookingPdf";
import BookingPdfAtm from "./BookingPdfATM";
import AlertModal from "@/components/common/AlertModal";
import WhatsappIcon from "@/components/common/WhatsappIcon";
import { pdfService } from "@/services/pdf.service";
import {
    buildWhatsappDocumentMessage,
    buildWhatsappShareUrl,
    normalizePhoneForWhatsapp,
    openWhatsappUrl,
} from "@/utils/whatsappLink";

export default function PdfViewer({ venta, customer, terminos, promesas }) {
    const [downloading, setDownloading] = useState(false);
    const [sendingWhatsapp, setSendingWhatsapp] = useState(false);
    const [alertData, setAlertData] = useState(null);

    const idAgencia = Number(
        venta?.id_agencia ?? venta?.idAgencia?.id_agencia
    );
    const PdfComponent = idAgencia === 1 ? BookingPdfAtm : BookingPdf;

    const handleDownload = async () => {
        if (!venta) {
            console.error("No hay información de la venta");
            return;
        }

        try {
            setDownloading(true);
            const blob = await pdf(<PdfComponent venta={venta} terminos={terminos} promesas={promesas} />).toBlob();
            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `Reserva-${venta.folio || "comprobante"}.pdf`;

            document.body.appendChild(a);
            a.click();
            a.remove();

            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error al generar o descargar el PDF:", error);
            setAlertData({
                icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} width={46} color="#dc3545" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                    </svg>
                ),
                title: "Error al generar comprobante",
                description: "Ocurrió un inconveniente al generar el archivo PDF para descarga.",
            });
        } finally {
            setDownloading(false);
        }
    };

    const handleSendWhatsapp = async () => {
        if (!venta) {
            console.error("No hay información de la venta");
            return;
        }

        const phone =
            customer?.phone ||
            customer?.celular ||
            customer?.telefono ||
            venta?.idCliente?.telefono ||
            venta?.idCliente?.celular ||
            "";
        const normalizedPhone = normalizePhoneForWhatsapp(phone);
        const clientName = customer?.label || venta?.idCliente?.nombre || "Cliente";
        const clientId = venta?.id_cliente || venta?.idCliente?.id_cliente || customer?.value || "";

        if (!normalizedPhone) {
            setAlertData({
                icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} width={46} color="#f59e0b" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                    </svg>
                ),
                title: "Teléfono no disponible",
                description: "El cliente asociado a esta reservación no tiene un número telefónico registrado.",
            });
            return;
        }

        try {
            setSendingWhatsapp(true);

            const blob = await pdf(<PdfComponent venta={venta} terminos={terminos} promesas={promesas} />).toBlob();
            const fileName = `Reserva-${venta.folio || "comprobante"}.pdf`;

            const uploadRes = await pdfService.uploadSharedPdf(blob, {
                tipo: "reserva",
                fileName,
                clientId,
                folio: venta.folio,
            });

            const message = buildWhatsappDocumentMessage({
                tipo: "reserva",
                clientName,
                folio: venta.folio,
                pdfUrl: uploadRes.url,
                expiresInDays: uploadRes.expiresInDays || 15,
            });

            const waUrl = buildWhatsappShareUrl({ phone: normalizedPhone, message });
            openWhatsappUrl(waUrl);

            setAlertData({
                icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} width={46} color="#25D366" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                    </svg>
                ),
                title: "Enlace de WhatsApp listo",
                description: (
                    <div className="d-flex flex-column gap-2 mt-2">
                        <span>El comprobante PDF se guardó en el servidor (vigente por 15 días) y se abrió el enlace de WhatsApp para {normalizedPhone}.</span>
                        <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm text-white mx-auto"
                            style={{ backgroundColor: "#25D366", borderColor: "#25D366" }}
                        >
                            Abrir WhatsApp nuevamente
                        </a>
                    </div>
                ),
            });
        } catch (error) {
            console.error("Error al preparar enlace de WhatsApp:", error);
            setAlertData({
                icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} width={46} color="#dc3545" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                    </svg>
                ),
                title: "Error al generar enlace",
                description: error?.response?.data?.error || error?.message || "No fue posible almacenar el PDF para compartir por WhatsApp.",
            });
        } finally {
            setSendingWhatsapp(false);
        }
    };

    return (
        <>
            <div className="d-flex flex-column gap-2 mt-2">
                <button
                    type="button"
                    className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={handleDownload}
                    disabled={downloading || sendingWhatsapp}
                >
                    {downloading ? (
                        <>
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            <span>Generando PDF...</span>
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.5V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                            <span>Descargar comprobante</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    className="btn w-100 d-flex align-items-center justify-content-center gap-2 text-white"
                    style={{
                        backgroundColor: "#25D366",
                        borderColor: "#25D366",
                        transition: "all 0.2s ease-in-out"
                    }}
                    onClick={handleSendWhatsapp}
                    disabled={downloading || sendingWhatsapp}
                >
                    {sendingWhatsapp ? (
                        <>
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            <span>Preparando enlace...</span>
                        </>
                    ) : (
                        <>
                            <WhatsappIcon size={16} />
                            <span>Enviar por WhatsApp</span>
                        </>
                    )}
                </button>
            </div>

            {alertData && (
                <AlertModal
                    icon={alertData.icon}
                    title={alertData.title}
                    description={alertData.description}
                    onClose={() => setAlertData(null)}
                />
            )}
        </>
    );
}
