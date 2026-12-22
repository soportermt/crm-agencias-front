"use client";

import React from "react";
import { resolvePhpPdfUrl } from "@/services/pdf.service";
import WhatsappIcon from "@/components/common/WhatsappIcon";
import {
  buildWhatsappDocumentMessage,
  buildWhatsappShareUrl,
  normalizePhoneForWhatsapp,
  openWhatsappUrl,
} from "@/utils/whatsappLink";

export default function QuoteCard({
  title,
  details,
  dateRange,
  type,
  icon,
  pdfUrl,
  amount,
  userName,
  isExpired = false,
  clientPhone = "",
  clientName = "",
  onWhatsappMissingPhone,
}) {
  const fullPdfUrl = resolvePhpPdfUrl(pdfUrl);
  const normalizedPhone = normalizePhoneForWhatsapp(clientPhone);

  const handleSendWhatsapp = () => {
    if (!fullPdfUrl || isExpired) {
      return;
    }
    if (!normalizedPhone) {
      if (onWhatsappMissingPhone) {
        onWhatsappMissingPhone();
      } else {
        alert("El cliente no tiene un número telefónico registrado.");
      }
      return;
    }

    const message = buildWhatsappDocumentMessage({
      tipo: "cotizacion",
      clientName,
      title,
      amount,
      pdfUrl: fullPdfUrl,
      expiresInDays: 15,
    });
    const waUrl = buildWhatsappShareUrl({ phone: normalizedPhone, message });
    openWhatsappUrl(waUrl);
  };

  return (
    <div
      className="d-flex align-items-center justify-content-between p-3 flex-wrap gap-3"
      style={{
        backgroundColor: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        width: "100%",
      }}
    >
      <div className="d-flex align-items-center gap-3">
        <div
          className="d-flex align-items-center justify-content-center bg-white rounded-3 shadow-sm"
          style={{
            width: "42px",
            height: "42px",
            flexShrink: 0,
            border: "1px solid #f1f5f9",
          }}
        >
          {pdfUrl ? (
            <i
              className="bi bi-file-earmark-pdf-fill text-danger"
              style={{ fontSize: "22px" }}
            ></i>
          ) : icon === "hotel" ? (
            <i
              className="bi bi-building-fill"
              style={{ fontSize: "20px", color: "#1e293b" }}
            ></i>
          ) : (
            <i
              className="bi bi-bus-front-fill"
              style={{ fontSize: "20px", color: "#1e293b" }}
            ></i>
          )}
        </div>
        <div className="d-flex flex-column justify-content-center" style={{ gap: "4px" }}>
          <p
            className="fw-semibold mb-0"
            style={{
              fontSize: "15px",
              lineHeight: "18px",
              color: "#1e293b",
            }}
          >
            {title}
          </p>
          <p
            className="fw-normal mb-0"
            style={{
              fontSize: "13px",
              lineHeight: "16px",
              color: "#64748b",
            }}
          >
            {details}
            {userName ? ` • Enviado por: ${userName}` : ""}
          </p>
          <p
            className="mb-0"
            style={{
              fontSize: "13px",
              lineHeight: "16px",
              color: "#64748b",
            }}
          >
            Fecha: <span className="fw-semibold text-dark">{dateRange}</span>
          </p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 ms-auto flex-wrap">
        <div className="d-flex flex-column align-items-end justify-content-center me-2">
          {amount !== null && amount !== undefined && Number(amount) > 0 && (
            <span className="fw-bold text-dark mb-1" style={{ fontSize: "15px" }}>
              ${Number(amount).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </span>
          )}
          <div className="d-flex align-items-center gap-1">
            <span
              className="badge bg-primary-subtle text-primary px-2 py-1 rounded-pill fw-medium"
              style={{ fontSize: "12px" }}
            >
              {type}
            </span>
            {fullPdfUrl && isExpired && (
              <span
                className="badge bg-danger-subtle text-danger px-2 py-1 rounded-pill fw-medium"
                style={{ fontSize: "11px" }}
              >
                PDF expirado
              </span>
            )}
          </div>
        </div>

        {fullPdfUrl && !isExpired && (
          <>
            <a
              href={fullPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
              style={{ borderRadius: "8px", fontSize: "12px", padding: "6px 12px" }}
              title="Ver o descargar PDF"
            >
              <i className="bi bi-download"></i>
              <span>Ver PDF</span>
            </a>

            <button
              type="button"
              onClick={handleSendWhatsapp}
              className="btn btn-sm text-white d-flex align-items-center gap-1"
              style={{
                borderRadius: "8px",
                fontSize: "12px",
                padding: "6px 12px",
                backgroundColor: "#25D366",
                borderColor: "#25D366",
              }}
              title="Enviar cotización por link de WhatsApp"
            >
              <WhatsappIcon size={14} />
              <span>WhatsApp</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
