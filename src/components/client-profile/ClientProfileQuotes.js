"use client";

import React, { useState, useEffect } from "react";
import SearchBar from "@/components/common/SearchBar";
import QuoteCard from "@/components/common/QuoteCard";
import EmailComposerModal from "@/components/mensajeria/EmailComposerModal";
import WhatsappIcon from "@/components/common/WhatsappIcon";
import { clientsService } from "@/services/clients.service";
import { quotesService } from "@/services/quotes.service";
import {
  buildWhatsappDocumentMessage,
  buildWhatsappShareUrl,
  normalizePhoneForWhatsapp,
} from "@/utils/whatsappLink";

export default function ClientProfileQuotes({ clientId, client }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const clientPhone = client?.celular || client?.telefono || client?.phone || "";
  const clientName = client?.nombreCompleto || client?.nombre || client?.name || "Cliente";

  const loadQuotes = async () => {
    try {
      setLoading(true);
      if (clientId) {
        const data = await clientsService.getClientQuotes(clientId);
        setQuotes(data || []);
      }
    } catch (error) {
      console.error("Error al cargar cotizaciones:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, [clientId]);

  const handleSendQuote = async ({
    subject,
    cc,
    bcc,
    body,
    html,
    pdfFile,
    fechaInicial,
    fechaFinal,
    cargoServicios,
  }) => {
    try {
      setSending(true);
      setFeedback(null);
      const targetEmail = client?.correo || client?.email;
      if (!targetEmail) {
        alert("El cliente no cuenta con correo electrónico registrado.");
        return;
      }

      const result = await quotesService.sendQuoteWithPhpStorage({
        clientId,
        to: targetEmail,
        cc,
        bcc,
        subject,
        body,
        html,
        pdfFile,
        fechaInicial,
        fechaFinal,
        cargoServicios,
      });

      setShowComposer(false);
      await loadQuotes();

      const normalizedPhone = normalizePhoneForWhatsapp(clientPhone);
      const waUrl =
        result?.pdfUrl && normalizedPhone
          ? buildWhatsappShareUrl({
              phone: normalizedPhone,
              message: buildWhatsappDocumentMessage({
                tipo: "cotizacion",
                clientName,
                title: subject,
                amount: cargoServicios,
                pdfUrl: result.pdfUrl,
                expiresInDays: result.expiresInDays || 15,
              }),
            })
          : null;

      setFeedback({
        type: "success",
        message: "Cotización enviada por correo y almacenada en el servidor (vigente 15 días).",
        waUrl,
      });
    } catch (err) {
      console.error("Error al enviar cotización:", err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "No se pudo enviar la cotización. Revisa el archivo adjunto y las credenciales de correo."
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const filteredQuotes = quotes.filter(
    (quote) =>
      (quote.title && quote.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (quote.details && quote.details.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (quote.type && quote.type.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (quote.userName && quote.userName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="d-flex flex-column gap-4 font-inter">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2">
          <p
            className="fw-medium mb-0"
            style={{
              fontSize: "18px",
              lineHeight: "28px",
              color: "#1e293b",
            }}
          >
            Cotizaciones
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <SearchBar
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar cotización..."
          />

          <button
            type="button"
            className="btn btn-primary-custom d-flex align-items-center gap-2"
            style={{ fontSize: "13px", padding: "8px 16px", borderRadius: "10px", whiteSpace: "nowrap" }}
            onClick={() => setShowComposer(true)}
          >
            <i className="bi bi-plus-lg"></i>
            Nueva cotización
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type === "warning" ? "warning" : "success"} d-flex align-items-center justify-content-between flex-wrap gap-2 mb-0 py-2 px-3`}
          style={{ fontSize: "13px", borderRadius: "10px" }}
        >
          <span>{feedback.message}</span>
          <div className="d-flex align-items-center gap-2">
            {feedback.waUrl && (
              <a
                href={feedback.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm text-white d-flex align-items-center gap-1"
                style={{ backgroundColor: "#25D366", borderColor: "#25D366", borderRadius: "8px" }}
              >
                <WhatsappIcon size={14} />
                <span>Enviar por WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={() => setFeedback(null)}
              style={{ fontSize: "11px" }}
            ></button>
          </div>
        </div>
      )}

      <div className="d-flex flex-column gap-3 w-100">
        {filteredQuotes.map((quote) => (
          <QuoteCard
            key={quote.id}
            title={quote.title}
            details={quote.details}
            dateRange={quote.dateRange}
            type={quote.type}
            icon={quote.icon}
            pdfUrl={quote.pdfUrl}
            amount={quote.amount}
            userName={quote.userName}
            isExpired={quote.isExpired}
            clientPhone={clientPhone}
            clientName={clientName}
            onWhatsappMissingPhone={() =>
              setFeedback({
                type: "warning",
                message: "El cliente no tiene un número telefónico registrado para enviar por WhatsApp.",
              })
            }
          />
        ))}

        {filteredQuotes.length === 0 && (
          <div
            className="text-center py-5 text-secondary font-inter"
            style={{ fontSize: "13px" }}
          >
            No se encontraron cotizaciones.
          </div>
        )}
      </div>

      <EmailComposerModal
        show={showComposer}
        onClose={() => setShowComposer(false)}
        clientInfo={client}
        onSend={handleSendQuote}
        sending={sending}
        initialSubject={`Cotización para ${clientName}`}
        defaultIsQuote={true}
      />
    </div>
  );
}
