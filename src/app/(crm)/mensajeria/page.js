"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { mensajeriaService } from "@/services/mensajeria.service";
import { quotesService } from "@/services/quotes.service";
import { clientsService } from "@/services/clients.service";
import { authService } from "@/services/auth.service";
import ClientContactsList from "@/components/mensajeria/ClientContactsList";
import ClientInfoPanel from "@/components/mensajeria/ClientInfoPanel";
import EmailPanel from "@/components/mensajeria/EmailPanel";
import EmailComposerModal from "@/components/mensajeria/EmailComposerModal";
import { useSocket } from "@/hooks/useSocket";

function MensajeriaContent() {
  const searchParams = useSearchParams();
  const targetClientId = searchParams?.get("clientId");
  const initialClientHandledRef = useRef(false);

  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [emails, setEmails] = useState([]);
  const [clientInfo, setClientInfo] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [emailsLoading, setEmailsLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [error, setError] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [initialEmailSubject, setInitialEmailSubject] = useState("");
  const [syncingEmails, setSyncingEmails] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const socket = useSocket();

  const loadEmailContacts = useCallback(async () => {
    try {
      setLoadingList(true);
      setError(null);
      const threads = await mensajeriaService.getEmailThreads();
      const grouped = (threads || []).map((t) => ({
        clientId: t.clientId ?? t.client_id,
        name: t.clientName || t.client_name || "Cliente",
        email: t.clientEmail || t.client_email || "",
        unreadCount: t.unreadCount ?? t.unread_count ?? 0,
        emails:
          t.lastSubject || t.lastPreview
            ? [
                {
                  subject: t.lastSubject || "Sin asunto",
                  date: t.lastEmailAt,
                  preview: t.lastPreview || "",
                },
              ]
            : [],
      }));
      setContacts(grouped);
    } catch (err) {
      console.error("Error al cargar contactos:", err);
      setContacts([]);
      setError("No se pudieron cargar los hilos de correo.");
      setError("No se pudieron cargar los contactos de correo.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadEmailContacts();
  }, [loadEmailContacts]);

  useEffect(() => {
    if (!socket) return;

    const handleNewEmail = (newEmail) => {
      if (selectedContact && Number(selectedContact.clientId) === Number(newEmail.clientId)) {
        setEmails((prev) => {
          if (prev.some((e) => Number(e.id) === Number(newEmail.id))) return prev;
          return [newEmail, ...prev];
        });
      }
      loadEmailContacts();
    };

    socket.on("new_email", handleNewEmail);
    return () => {
      socket.off("new_email", handleNewEmail);
    };
  }, [socket, selectedContact, loadEmailContacts]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadContactEmails = useCallback(async (contact) => {
    if (!contact) return;
    try {
      setLoadingMessages(true);
      setEmails([]);
      setClientInfo(null);
      setSelectedContact(contact);
      const data = await mensajeriaService.getClientEmails(contact.clientId);
      setEmails(data || []);
      setContacts((prev) =>
        prev.map((c) =>
          c.clientId === contact.clientId
            ? { ...c, emails: data && data.length ? [data[0]] : c.emails }
            : c
        )
      );
      clientsService
        .getClientById(contact.clientId)
        .then((info) => setClientInfo(info))
        .catch((err) => {
          console.error("Error al cargar info del cliente:", err);
          setClientInfo({ id: contact.clientId, nombreCompleto: contact.name || "Cliente" });
        });
    } catch (err) {
      console.error("Error al cargar correos:", err);
      setEmails([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (!targetClientId || loadingList || initialClientHandledRef.current) return;
    const cid = Number(targetClientId);
    if (!cid) return;

    initialClientHandledRef.current = true;
    const existing = contacts.find((c) => Number(c.clientId) === cid);
    if (existing) {
      loadContactEmails(existing);
    } else {
      clientsService
        .getClientById(cid)
        .then((client) => {
          if (client) {
            const pseudoContact = {
              clientId: client.id || client.id_cliente || cid,
              name: client.nombreCompleto || client.nombre || client.name || "Cliente",
              email: client.correo || client.email || "",
              unreadCount: 0,
              emails: [],
            };
            loadContactEmails(pseudoContact);
          }
        })
        .catch((err) => {
          console.error("Error al buscar cliente por query param:", err);
        });
    }
  }, [targetClientId, loadingList, contacts, loadContactEmails]);

  const handleSyncEmails = async () => {
    if (syncingEmails) return;
    try {
      setSyncingEmails(true);
      const res = await mensajeriaService.syncEmails();
      const syncedCount = res?.synced ?? 0;
      showToast(
        syncedCount > 0
          ? `Sincronización completada. Se obtuvieron ${syncedCount} correos nuevos.`
          : "Sincronización completada. No hay correos nuevos.",
        "success"
      );
      await loadEmailContacts();
      if (selectedContact) {
        await loadContactEmails(selectedContact);
      }
    } catch (err) {
      console.error("Error al sincronizar correos:", err);
      showToast("No se pudo conectar al servidor de correos. Revisa tu configuración.", "error");
    } finally {
      setSyncingEmails(false);
    }
  };

  const handleComposeEmail = (subject = "") => {
    setInitialEmailSubject(subject);
    setShowEmailModal(true);
  };

  const handleSelectContact = (contact) => {
    loadContactEmails(contact);
  };

  const handleCloseContact = () => {
    setSelectedContact(null);
    setEmails([]);
    setClientInfo(null);
  };

  const handleSendEmail = async ({
    subject,
    cc,
    bcc,
    body,
    html,
    isQuote,
    pdfFile,
    attachments,
    fechaInicial,
    fechaFinal,
    cargoServicios,
  }) => {
    const targetClientId = selectedContact?.clientId || clientInfo?.id || clientInfo?.id_cliente;
    if (!targetClientId) return;
    const targetEmail = clientInfo?.correo || clientInfo?.email || selectedContact?.email;
    if (!targetEmail) {
      showToast("El cliente no tiene una dirección de correo válida.", "error");
      return;
    }

    let user = null;
    try {
      user = authService.getUser();
    } catch {
      user = null;
    }

    try {
      setSending(true);

      if (isQuote && pdfFile) {
        await quotesService.sendQuoteWithPhpStorage({
          clientId: targetClientId,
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
        showToast("Cotización enviada y almacenada con éxito");
      } else {
        const formData = new FormData();
        formData.append("account_id", user?.id_cuenta_email || 0);
        formData.append("to", targetEmail);
        formData.append("subject", subject);
        if (cc) formData.append("cc", cc);
        if (bcc) formData.append("bcc", bcc);
        formData.append("body", body);
        formData.append("html", html || body);
        if (attachments && attachments.length > 0) {
          attachments.forEach((file) => {
            formData.append("attachments", file);
          });
        }
        await mensajeriaService.sendEmail(formData);
        showToast("Correo enviado con éxito");
      }

      setShowEmailModal(false);
      setInitialEmailSubject("");
      if (selectedContact?.clientId) {
        const data = await mensajeriaService.getClientEmails(selectedContact.clientId);
        setEmails(data || []);
        loadEmailContacts();
      }
    } catch (err) {
      console.error("Error al enviar correo/cotización:", err);
      showToast(
        isQuote
          ? "No se pudo enviar la cotización. Revisa la configuración del servidor y SMTP."
          : "No se pudo enviar el correo. Revisa la configuración de SMTP.",
        "error"
      );
    } finally {
      setEmailsLoading(false);
      setSending(false);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    if (!debouncedSearch.trim()) return true;
    const q = debouncedSearch.toLowerCase();
    return (c.name || "").toLowerCase().includes(q) || (c.email || "").toLowerCase().includes(q);
  });

  return (
    <div className="container-fluid p-0 font-inter">
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 font-poppins fw-bold mb-1" style={{ color: "var(--dark-green)" }}>
            Bandeja de Correo
          </h1>
          <p className="small mb-0" style={{ color: "var(--grey-text)" }}>
            Gestiona los correos y cotizaciones de tus clientes en un solo lugar
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2" role="alert" style={{ fontSize: "13px" }}>
          <i className="bi bi-exclamation-triangle"></i>
          {error}
        </div>
      )}

      <div className="mensajeria-layout">
        <div className="row g-3 h-100">
          <div className={`col-12 col-md-4 col-xl-3 h-100 ${selectedContact ? "d-none d-md-block" : ""}`}>
            <ClientContactsList
              contacts={filteredContacts}
              selectedClientId={selectedContact?.clientId}
              onSelect={handleSelectContact}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              loading={loadingList}
            />
          </div>

          <div className={`col-12 col-md-8 col-xl-6 h-100 ${selectedContact ? "" : "d-none d-md-block"}`}>
            <EmailPanel
              contact={selectedContact}
              clientInfo={clientInfo}
              emails={emails}
              loadingEmails={loadingMessages}
              onComposeEmail={handleComposeEmail}
              onClose={handleCloseContact}
              onSyncEmails={handleSyncEmails}
              syncingEmails={syncingEmails}
            />
          </div>

          <div className="col-12 col-xl-3 h-100 overflow-y-auto d-none d-xl-block">
            <ClientInfoPanel
              clientInfo={clientInfo}
              emails={emails}
              emailsLoading={emailsLoading}
              onRefreshEmails={async () => {
                if (!selectedContact?.clientId) return;
                setEmailsLoading(true);
                try {
                  const data = await mensajeriaService.getClientEmails(selectedContact.clientId);
                  setEmails(data || []);
                } finally {
                  setEmailsLoading(false);
                }
              }}
              showEmails={true}
            />
          </div>
        </div>
      </div>

      <EmailComposerModal
        show={showEmailModal}
        onClose={() => {
          setShowEmailModal(false);
          setInitialEmailSubject("");
        }}
        clientInfo={clientInfo || selectedContact}
        onSend={handleSendEmail}
        sending={sending}
        initialSubject={initialEmailSubject}
      />

      {toast && (
        <div
          className={`position-fixed bottom-0 end-0 m-3 p-3 text-white shadow-premium ${
            toast.type === "error" ? "bg-danger" : toast.type === "warning" ? "bg-warning" : "bg-success"
          }`}
          style={{ borderRadius: "8px", fontSize: "13px", zIndex: 2000, maxWidth: "340px" }}
          role="alert"
        >
          <div className="d-flex align-items-center gap-2">
            <i
              className={`bi ${
                toast.type === "error" ? "bi-x-circle" : toast.type === "warning" ? "bi-exclamation-triangle" : "bi-check-circle"
              }`}
            ></i>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MensajeriaPage() {
  return (
    <Suspense
      fallback={
        <div className="container-fluid p-0 d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      }
    >
      <MensajeriaContent />
    </Suspense>
  );
}
