"use client";

import React, { useState, useEffect, useCallback } from "react";
import { conectividadService } from "../../services/conectividad.service";
import { templatesService } from "../../services/templates.service";
import { useMetaEmbeddedSignup } from "../../hooks/useMetaEmbeddedSignup";

export default function ConectividadTab() {
  const [whatsappSettings, setWhatsappSettings] = useState({
    wabaId: "",
    token: "",
    phoneNumberId: ""
  });
  const [whatsappMeta, setWhatsappMeta] = useState(null);
  const [flowType, setFlowType] = useState("standard");
  const [registrationPin, setRegistrationPin] = useState("");
  const [showManualConfig, setShowManualConfig] = useState(false);
  const [connectingEmbedded, setConnectingEmbedded] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  const [emailSettings, setEmailSettings] = useState({
    imapServer: "",
    imapPort: "",
    smtpServer: "",
    smtpPort: "",
    emailAddress: "",
    emailPassword: ""
  });

  const [loading, setLoading] = useState(true);
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [message, setMessage] = useState(null);
  const [validating, setValidating] = useState(false);
  const [connectionResult, setConnectionResult] = useState(null);

  // Template Modal State
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [creatingTemplates, setCreatingTemplates] = useState(false);
  const [templateStatus, setTemplateStatus] = useState(null);
  const [aperturaBody, setAperturaBody] = useState("Hola {{1}}, tenemos información para ti, ¿quieres saber más?");
  const [btn1Text, setBtn1Text] = useState("Sí, me interesa");
  const [btn2Text, setBtn2Text] = useState("No, gracias");
  const [reservaBody, setReservaBody] = useState("Hola {{1}}, adjunto encontrarás los detalles de tu reservación.");
  const [reciboBody, setReciboBody] = useState("Hola {{1}}, adjunto encontrarás el recibo de pago de tu reservación.");

  const showTimedMessage = useCallback((nextMessage, durationMs = 7000) => {
    setMessage(nextMessage);
    setTimeout(() => setMessage(null), durationMs);
  }, []);

  const syncAndVerifyDefaultTemplates = useCallback(async () => {
    try {
      await templatesService.syncMeta();
    } catch (syncErr) {
      console.warn("No se pudo sincronizar automáticamente con Meta tras guardar credenciales:", syncErr);
    }

    try {
      const templates = await templatesService.getTemplates();
      const templatesList = templates?.data || templates;
      const hasApertura =
        Array.isArray(templatesList) && templatesList.some((t) => t.name === "crm_apertura_default");
      const hasReserva =
        Array.isArray(templatesList) && templatesList.some((t) => t.name === "crm_reserva_default");
      const hasRecibo =
        Array.isArray(templatesList) && templatesList.some((t) => t.name === "crm_recibo_default");

      if (!hasApertura || !hasReserva || !hasRecibo) {
        setShowTemplateModal(true);
      }
    } catch (e) {
      console.error("Error validando plantillas:", e);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const [whatsapp, email] = await Promise.all([
        conectividadService.getWhatsappSettings(),
        conectividadService.getEmailSettings()
      ]);

      setWhatsappMeta(whatsapp || null);
      if (whatsapp) {
        setWhatsappSettings({
          wabaId: whatsapp.waba_id || "",
          token: "",
          phoneNumberId: whatsapp.phone_number_id || ""
        });
      } else {
        setWhatsappSettings({
          wabaId: "",
          token: "",
          phoneNumberId: ""
        });
      }

      if (email) {
        setEmailSettings({
          imapServer: email.imap_server || "",
          imapPort: email.imap_port || "",
          smtpServer: email.smtp_server || "",
          smtpPort: email.smtp_port || "",
          emailAddress: email.email_address || "",
          emailPassword: email.email_password || ""
        });
      }
    } catch (error) {
      console.error("Error fetching settings", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleEmbeddedComplete = useCallback(
    async (payload) => {
      try {
        setConnectingEmbedded(true);
        setMessage(null);
        const res = await conectividadService.completeEmbeddedSignup(payload);
        setConnectionResult(res);
        await fetchSettings();
        showTimedMessage({
          type: res?.onboardingStatus === "active" ? "success" : "warning",
          text: res?.message || "WhatsApp vinculado correctamente."
        });
        await syncAndVerifyDefaultTemplates();
      } catch (err) {
        const errText =
          err?.response?.data?.message ||
          "No se pudo finalizar el registro de WhatsApp con Meta.";
        setConnectionResult({ ok: false, message: errText });
        showTimedMessage({ type: "danger", text: errText });
      } finally {
        setConnectingEmbedded(false);
      }
    },
    [fetchSettings, showTimedMessage, syncAndVerifyDefaultTemplates]
  );

  const handleEmbeddedCancel = useCallback(
    (step) => {
      showTimedMessage({
        type: "info",
        text: step
          ? `Registro cancelado en el paso: ${step}.`
          : "Registro con Meta cancelado por el usuario."
      }, 5000);
    },
    [showTimedMessage]
  );

  const handleEmbeddedError = useCallback(
    (errText) => {
      showTimedMessage({ type: "danger", text: errText });
    },
    [showTimedMessage]
  );

  const {
    isConfigured: isMetaConfigured,
    sdkReady,
    launching: launchingMeta,
    launchSignup
  } = useMetaEmbeddedSignup({
    onComplete: handleEmbeddedComplete,
    onCancel: handleEmbeddedCancel,
    onError: handleEmbeddedError
  });

  const handleConnectEmbedded = () => {
    setMessage(null);
    const trimmedPin = registrationPin.trim();
    if (flowType === "standard" && trimmedPin && !/^\d{6}$/.test(trimmedPin)) {
      showTimedMessage({
        type: "warning",
        text: "El PIN de registro debe contener exactamente 6 dígitos numéricos."
      }, 5000);
      return;
    }
    launchSignup({
      flowType,
      pin: flowType === "standard" ? trimmedPin : ""
    });
  };

  const handleDisconnectWhatsapp = async () => {
    try {
      setDisconnecting(true);
      await conectividadService.disconnectWhatsapp();
      setWhatsappMeta(null);
      setWhatsappSettings({ wabaId: "", token: "", phoneNumberId: "" });
      setConnectionResult(null);
      setShowDisconnectModal(false);
      showTimedMessage({
        type: "success",
        text: "Cuenta de WhatsApp desvinculada de la agencia."
      }, 5000);
    } catch (err) {
      showTimedMessage({
        type: "danger",
        text: err?.response?.data?.message || "No se pudo desvincular WhatsApp."
      });
    } finally {
      setDisconnecting(false);
    }
  };

  const handleWhatsappChange = (e) => {
    const { name, value } = e.target;
    setWhatsappSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleEmailChange = (e) => {
    const { name, value } = e.target;
    setEmailSettings(prev => ({ ...prev, [name]: value }));
  };

  const validarConexion = async (values = whatsappSettings) => {
    try {
      setValidating(true);
      const res = await conectividadService.validateWhatsapp({
        wabaId: values.wabaId,
        token: values.token,
        phoneNumberId: values.phoneNumberId,
      });
      setConnectionResult(res);
      return res;
    } catch (err) {
      console.error("Error validando la conexión con WhatsApp:", err);
      const res = {
        ok: false,
        message:
          err?.response?.data?.message || "No se pudo validar la conexión con Meta. Intenta de nuevo.",
      };
      setConnectionResult(res);
      return res;
    } finally {
      setValidating(false);
    }
  };

  const handleSaveWhatsapp = async () => {
    try {
      setSavingWhatsapp(true);
      setMessage(null);

      const validation = await validarConexion();
      if (!validation.ok) {
        setMessage({
          type: "danger",
          text: `No se guardó la configuración: ${validation.message}`,
        });
        return;
      }

      await conectividadService.saveWhatsappSettings({
        ...whatsappSettings,
        displayPhoneNumber: validation.displayPhoneNumber,
        verifiedName: validation.verifiedName
      });
      await fetchSettings();
      setMessage({
        type: "success",
        text: "Configuración de WhatsApp guardada correctamente. Conexión verificada con Meta.",
      });

      await syncAndVerifyDefaultTemplates();
    } catch (error) {
      console.error("Error saving WhatsApp settings", error);
      setMessage({
        type: "danger",
        text: error?.response?.data?.message || "Error al guardar la configuración de WhatsApp."
      });
    } finally {
      setSavingWhatsapp(false);
      setTimeout(() => setMessage(null), 7000);
    }
  };

  const handleCreateDefaults = async () => {
    try {
      setCreatingTemplates(true);
      setTemplateStatus("Validando conexión y enviando plantillas a Meta...");
      await validarConexion();
      await templatesService.createDefaultsInMeta({
        aperturaBody,
        aperturaButtons: [
          { type: "QUICK_REPLY", text: btn1Text || "Sí, me interesa" },
          { type: "QUICK_REPLY", text: btn2Text || "No, gracias" }
        ],
        reservaBody,
        reciboBody,
      });
      setTemplateStatus("Plantillas base creadas y registradas exitosamente.");
      setTimeout(() => {
        setShowTemplateModal(false);
        setTemplateStatus(null);
      }, 2000);
    } catch (e) {
      console.error(e);
      setTemplateStatus(
        e?.response?.data?.message || "Error al crear plantillas. Verifica credenciales en Meta."
      );
    } finally {
      setCreatingTemplates(false);
    }
  };

  const handleSaveEmail = async () => {
    try {
      setSavingEmail(true);
      setMessage(null);
      await conectividadService.saveEmailSettings(emailSettings);
      setMessage({ type: "success", text: "Configuración de Correo guardada correctamente." });
    } catch (error) {
      console.error("Error saving email settings", error);
      setMessage({ type: "danger", text: "Error al guardar la configuración de Correo." });
    } finally {
      setSavingEmail(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Cargando configuraciones...</div>;
  }

  const isWhatsappConnected = Boolean(
    whatsappMeta?.waba_id && whatsappMeta?.phone_number_id && whatsappMeta?.has_token
  );
  const connectionSourceLabel =
    whatsappMeta?.connection_source === "coexistence"
      ? "Coexistencia (WhatsApp Business App)"
      : whatsappMeta?.connection_source === "embedded_signup"
        ? "Meta Embedded Signup"
        : "Configuración manual";

  return (
    <div className="d-flex flex-column h-100 font-inter">
      <div className="mb-4">
        <h5 className="mb-0 fw-medium text-dark" style={{ fontSize: "18px", letterSpacing: "-0.126px" }}>
          Conectividad y APIs
        </h5>
      </div>
      
      {message && (
        <div className={`alert alert-${message.type} py-2 px-3`} style={{ borderRadius: "8px", fontSize: "14px" }}>
          {message.text}
        </div>
      )}

      <div className="d-flex flex-column gap-5 w-100">
        
        {/* WhatsApp API Section */}
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
              <h6 className="fw-medium text-dark mb-1" style={{ fontSize: "16px" }}>
                Configuración de WhatsApp Business
              </h6>
              <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                Conecta la cuenta oficial de WhatsApp de tu agencia mediante Meta o administra credenciales manualmente.
              </p>
            </div>
            <span
              className={`badge px-3 py-2 ${isWhatsappConnected ? "bg-success-subtle text-success border border-success-subtle" : "bg-secondary-subtle text-secondary border border-secondary-subtle"}`}
              style={{ borderRadius: "20px", fontSize: "12px", fontWeight: "500" }}
            >
              {isWhatsappConnected ? "WhatsApp conectado" : "Sin conectar"}
            </span>
          </div>

          {isWhatsappConnected && (
            <div
              className="border rounded p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
              style={{ backgroundColor: "#f8fafc", borderRadius: "10px", borderColor: "#e2e8f0" }}
            >
              <div className="d-flex flex-column gap-1" style={{ fontSize: "13px" }}>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <strong className="text-dark" style={{ fontSize: "14px" }}>
                    {whatsappMeta.display_phone_number || whatsappMeta.phone_number_id}
                  </strong>
                  {whatsappMeta.verified_name && (
                    <span className="text-muted">({whatsappMeta.verified_name})</span>
                  )}
                  <span className="badge bg-light text-dark border" style={{ fontSize: "11px" }}>
                    {connectionSourceLabel}
                  </span>
                </div>
                <div className="text-muted d-flex flex-wrap gap-3" style={{ fontSize: "12px" }}>
                  <span>WABA ID: <code>{whatsappMeta.waba_id}</code></span>
                  <span>Phone ID: <code>{whatsappMeta.phone_number_id}</code></span>
                  <span>
                    Webhook:{" "}
                    <strong>{whatsappMeta.webhook_subscribed ? "Suscrito" : "Por verificar"}</strong>
                  </span>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm px-3"
                  style={{ borderRadius: "8px", fontSize: "13px" }}
                  onClick={() => validarConexion()}
                  disabled={validating || connectingEmbedded || disconnecting}
                >
                  {validating ? "Validando..." : "Probar conexión"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm px-3"
                  style={{ borderRadius: "8px", fontSize: "13px" }}
                  onClick={() => setShowDisconnectModal(true)}
                  disabled={disconnecting || connectingEmbedded}
                >
                  Desconectar
                </button>
              </div>
            </div>
          )}

          {/* Embedded Signup Box */}
          <div
            className="border rounded p-3 p-md-4 d-flex flex-column gap-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "10px", borderColor: "#e1e1e1" }}
          >
            <div className="d-flex flex-column gap-1">
              <strong className="text-dark font-poppins" style={{ fontSize: "14px" }}>
                Conexión rápida con Meta (Embedded Signup)
              </strong>
              <span className="text-muted" style={{ fontSize: "12px" }}>
                Inicia sesión con tu cuenta de Facebook administradora del portafolio comercial de la agencia para vincular tu WABA y número automáticamente.
              </span>
            </div>

            {!isMetaConfigured && (
              <div className="alert alert-secondary py-2 px-3 mb-0" style={{ fontSize: "12px", borderRadius: "8px" }}>
                Para habilitar el botón de Meta en este entorno configura{" "}
                <code>NEXT_PUBLIC_META_APP_ID</code> y <code>NEXT_PUBLIC_META_CONFIG_ID</code>.
              </div>
            )}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label
                  className={`border rounded p-3 w-100 d-flex align-items-start gap-2 ${flowType === "standard" ? "border-primary bg-light" : ""}`}
                  style={{ cursor: "pointer", borderRadius: "8px" }}
                >
                  <input
                    type="radio"
                    name="embeddedFlowType"
                    className="form-check-input mt-1"
                    checked={flowType === "standard"}
                    onChange={() => setFlowType("standard")}
                    disabled={launchingMeta || connectingEmbedded}
                  />
                  <div>
                    <div className="fw-medium text-dark" style={{ fontSize: "13px" }}>
                      Número exclusivo para el CRM (Cloud API)
                    </div>
                    <div className="text-muted" style={{ fontSize: "11px" }}>
                      Recomendado para números nuevos o dedicados exclusivamente a la API.
                    </div>
                  </div>
                </label>
              </div>

              <div className="col-12 col-md-6">
                <label
                  className={`border rounded p-3 w-100 d-flex align-items-start gap-2 ${flowType === "coexistence" ? "border-primary bg-light" : ""}`}
                  style={{ cursor: "pointer", borderRadius: "8px" }}
                >
                  <input
                    type="radio"
                    name="embeddedFlowType"
                    className="form-check-input mt-1"
                    checked={flowType === "coexistence"}
                    onChange={() => setFlowType("coexistence")}
                    disabled={launchingMeta || connectingEmbedded}
                  />
                  <div>
                    <div className="fw-medium text-dark" style={{ fontSize: "13px" }}>
                      Número en app WhatsApp Business (Coexistencia)
                    </div>
                    <div className="text-muted" style={{ fontSize: "11px" }}>
                      Conecta un número que ya usas en la app móvil de WhatsApp Business.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {flowType === "standard" && (
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-5">
                  <label className="form-label text-dark font-poppins mb-1" style={{ fontSize: "13px" }}>
                    PIN de verificación en 2 pasos (6 dígitos, opcional)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={registrationPin}
                    onChange={(e) => setRegistrationPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="form-control font-poppins"
                    style={{ borderRadius: "8px", padding: "9px 12px", fontSize: "13px", borderColor: "#e1e1e1" }}
                    placeholder="Ej. 123456"
                  />
                </div>
                <div className="col-12 col-md-7">
                  <span className="text-muted d-block" style={{ fontSize: "11px" }}>
                    Si el número es nuevo, este PIN se usa para registrarlo en Cloud API; si ya tenía PIN de dos pasos en Meta, ingresa el mismo.
                  </span>
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none text-secondary"
                style={{ fontSize: "13px" }}
                onClick={() => setShowManualConfig((prev) => !prev)}
              >
                {showManualConfig
                  ? "Ocultar configuración manual / avanzada"
                  : "Configuración manual / avanzada (WABA ID y Token)"}
              </button>

              <button
                type="button"
                className="btn btn-primary-custom shadow-premium px-4 d-flex align-items-center gap-2"
                style={{ borderRadius: "8px", fontSize: "14px", fontWeight: "500", padding: "10px 18px" }}
                onClick={handleConnectEmbedded}
                disabled={!isMetaConfigured || !sdkReady || launchingMeta || connectingEmbedded}
              >
                <i className="bi bi-whatsapp"></i>
                {connectingEmbedded
                  ? "Vinculando cuenta..."
                  : launchingMeta
                    ? "Esperando ventana de Meta..."
                    : isWhatsappConnected
                      ? "Reconectar con Meta"
                      : "Conectar con WhatsApp (Meta)"}
              </button>
            </div>
          </div>

          {showManualConfig && (
            <div className="border rounded p-3 p-md-4 d-flex flex-column gap-3" style={{ backgroundColor: "#fcfcfd", borderRadius: "10px", borderColor: "#e1e1e1" }}>
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>WABA ID</label>
                  <input 
                    type="text" 
                    name="wabaId"
                    value={whatsappSettings.wabaId}
                    onChange={handleWhatsappChange}
                    className="form-control font-poppins" 
                    style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                    placeholder="WhatsApp Business Account ID" 
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Token</label>
                  <input 
                    type="password" 
                    name="token"
                    value={whatsappSettings.token}
                    onChange={handleWhatsappChange}
                    className="form-control font-poppins" 
                    style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                    placeholder={whatsappMeta?.has_token ? "•••••••••••• (token guardado; escribe solo para cambiarlo)" : "Permanent Access Token"} 
                  />
                </div>
              </div>
              
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Phone Number ID</label>
                  <input 
                    type="text" 
                    name="phoneNumberId"
                    value={whatsappSettings.phoneNumberId}
                    onChange={handleWhatsappChange}
                    className="form-control font-poppins" 
                    style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                    placeholder="ID del número de teléfono" 
                  />
                </div>
              </div>

              <div className="mt-2 d-flex justify-content-end gap-2">
                <button 
                  type="button"
                  className="btn btn-outline-secondary shadow-premium px-4" 
                  style={{ borderRadius: "8px", fontSize: "14px", fontWeight: "500", padding: "10px 16px" }}
                  onClick={() => validarConexion()}
                  disabled={validating || savingWhatsapp}
                >
                  {validating ? 'Validando...' : 'Probar conexión'}
                </button>
                <button 
                  type="button"
                  className="btn btn-primary-custom shadow-premium px-4" 
                  style={{ borderRadius: "8px", fontSize: "14px", fontWeight: "500", padding: "10px 16px" }}
                  onClick={handleSaveWhatsapp}
                  disabled={savingWhatsapp || validating}
                >
                  {savingWhatsapp ? 'Guardando...' : 'Guardar WhatsApp'}
                </button>
              </div>
            </div>
          )}
          
          {connectionResult && (
            <div
              className={`alert ${connectionResult.ok ? "alert-success" : "alert-warning"} py-2 px-3 mb-0`}
              style={{ borderRadius: "8px", fontSize: "13px" }}
            >
              <strong className="d-block mb-1">
                {connectionResult.ok ? "Conexión verificada con Meta" : "Conexión no válida"}
              </strong>
              <span>{connectionResult.message}</span>
              {Array.isArray(connectionResult.checks) && connectionResult.checks.length > 0 && (
                <ul className="mb-0 mt-1 ps-3">
                  {connectionResult.checks.map((check, index) => (
                    <li key={index}>
                      <strong>{check.name}:</strong> {check.ok ? "OK" : "Error"} — {check.detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <hr className="my-1 border-secondary opacity-25" />

        {/* Email Server Section */}
        <div className="d-flex flex-column gap-3">
          <h6 className="fw-medium text-dark mb-2" style={{ fontSize: "16px" }}>Servidor de Correo (IMAP / SMTP)</h6>
          
          <div className="row g-4">
            <div className="col-12 col-md-8">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Servidor IMAP</label>
              <input 
                type="text" 
                name="imapServer"
                value={emailSettings.imapServer}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="Ej: imap.midominio.com" 
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Puerto IMAP</label>
              <input 
                type="text" 
                name="imapPort"
                value={emailSettings.imapPort}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="Ej: 993" 
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-md-8">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Servidor SMTP</label>
              <input 
                type="text" 
                name="smtpServer"
                value={emailSettings.smtpServer}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="Ej: smtp.midominio.com" 
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Puerto SMTP</label>
              <input 
                type="text" 
                name="smtpPort"
                value={emailSettings.smtpPort}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="Ej: 465" 
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-md-6">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Correo electrónico</label>
              <input 
                type="email" 
                name="emailAddress"
                value={emailSettings.emailAddress}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="correo@midominio.com" 
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label text-dark font-poppins" style={{ fontSize: "14px" }}>Contraseña / App Password</label>
              <input 
                type="password" 
                name="emailPassword"
                value={emailSettings.emailPassword}
                onChange={handleEmailChange}
                className="form-control font-poppins" 
                style={{ borderRadius: "8px", padding: "11px 14px", color: "#404040", fontSize: "14px", borderColor: "#e1e1e1" }} 
                placeholder="•••••••••••••••" 
              />
            </div>
          </div>
          
          <div className="mt-3 text-end">
            <button 
              className="btn btn-primary-custom shadow-premium px-4" 
              style={{ borderRadius: "8px", fontSize: "14px", fontWeight: "500", padding: "10px 16px" }}
              onClick={handleSaveEmail}
              disabled={savingEmail}
            >
              {savingEmail ? 'Guardando...' : 'Guardar Correo'}
            </button>
          </div>
        </div>
      </div>

      {showTemplateModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050, backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered modal-xl" style={{ maxWidth: "1100px", width: "95%" }}>
              <div className="modal-content shadow-lg" style={{ borderRadius: "16px", border: "none", backgroundColor: "#ffffff", maxWidth: "100%" }}>
                <div className="modal-header border-0 pb-0 pt-4 px-4">
                  <div>
                    <h5 className="modal-title font-poppins fw-semibold" style={{ color: "#0f1901", fontSize: "18px" }}>
                      Creación Asistida de Plantillas de WhatsApp
                    </h5>
                    <p className="small text-muted mb-0 mt-1" style={{ fontSize: "13px" }}>
                      Tus credenciales se han guardado con éxito. Para operar con WhatsApp Business, la agencia requiere las 3 plantillas base. Puedes personalizar sus textos a continuación antes de enviarlas a Meta:
                    </p>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setShowTemplateModal(false)} aria-label="Close"></button>
                </div>

                <div className="modal-body p-4 pt-3">
                  <div className="row g-4">
                    {/* Plantilla 1: Apertura */}
                    <div className="col-12 col-lg-4">
                      <div className="border rounded p-3 p-md-4 h-100 d-flex flex-column" style={{ backgroundColor: "#f8fafc", borderRadius: "8px", borderColor: "#e2e8f0" }}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-primary text-white rounded-pill px-2 py-1" style={{ fontSize: "11px" }}>
                              1
                            </span>
                            <span className="fw-semibold text-dark font-poppins" style={{ fontSize: "15px" }}>
                              Apertura de Conversación
                            </span>
                          </div>
                          <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1" style={{ fontSize: "11px", fontWeight: "600" }}>
                            MARKETING
                          </span>
                        </div>

                        <p className="small text-muted mb-2" style={{ fontSize: "12px" }}>
                          Plantilla utilizada al abrir una nueva conversación con un cliente en la Bandeja.
                        </p>

                        <div className="mb-3">
                          <label className="form-label small fw-medium text-dark mb-1" style={{ fontSize: "12px" }}>
                            Texto del mensaje:
                          </label>
                          <textarea
                            rows="4"
                            className="form-control"
                            style={{ fontSize: "13px", borderRadius: "8px", borderColor: "#cbd5e1" }}
                            value={aperturaBody}
                            onChange={(e) => setAperturaBody(e.target.value)}
                            placeholder="Texto de apertura..."
                          />
                          <span className="text-muted" style={{ fontSize: "11px" }}>
                            La variable <code>{'{{1}}'}</code> se sustituirá por el nombre del cliente.
                          </span>
                        </div>

                        <div className="mt-auto">
                          <label className="form-label small fw-medium text-dark mb-1" style={{ fontSize: "12px" }}>
                            Botones de Respuesta Rápida (Quick Reply):
                          </label>
                          <div className="row g-2">
                            <div className="col-6">
                              <div className="input-group input-group-sm">
                                <span className="input-group-text bg-light text-muted" style={{ fontSize: "11px" }}>1</span>
                                <input
                                  type="text"
                                  className="form-control"
                                  style={{ fontSize: "12px" }}
                                  value={btn1Text}
                                  onChange={(e) => setBtn1Text(e.target.value)}
                                  placeholder="Botón Sí"
                                />
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="input-group input-group-sm">
                                <span className="input-group-text bg-light text-muted" style={{ fontSize: "11px" }}>2</span>
                                <input
                                  type="text"
                                  className="form-control"
                                  style={{ fontSize: "12px" }}
                                  value={btn2Text}
                                  onChange={(e) => setBtn2Text(e.target.value)}
                                  placeholder="Botón No"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Plantilla 2: Reserva */}
                    <div className="col-12 col-lg-4">
                      <div className="border rounded p-3 p-md-4 h-100 d-flex flex-column" style={{ backgroundColor: "#f8fafc", borderRadius: "8px", borderColor: "#e2e8f0" }}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-success text-white rounded-pill px-2 py-1" style={{ fontSize: "11px" }}>
                              2
                            </span>
                            <span className="fw-semibold text-dark font-poppins" style={{ fontSize: "15px" }}>
                              Envío de Reservación (PDF)
                            </span>
                          </div>
                          <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: "11px", fontWeight: "600" }}>
                            UTILITY
                          </span>
                        </div>

                        <div className="p-2 mb-3 border rounded bg-white d-flex align-items-center gap-2" style={{ fontSize: "12px", borderRadius: "8px" }}>
                          <i className="bi bi-file-earmark-pdf-fill text-danger" style={{ fontSize: "20px" }}></i>
                          <div>
                            <strong className="d-block text-dark" style={{ fontSize: "12px" }}>Encabezado: Documento PDF</strong>
                            <span className="text-muted" style={{ fontSize: "11px" }}>Validado automáticamente en Meta mediante Resumable Upload (demo-reserva.pdf)</span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <label className="form-label small fw-medium text-dark mb-1" style={{ fontSize: "12px" }}>
                            Texto del mensaje:
                          </label>
                          <textarea
                            rows="4"
                            className="form-control"
                            style={{ fontSize: "13px", borderRadius: "8px", borderColor: "#cbd5e1" }}
                            value={reservaBody}
                            onChange={(e) => setReservaBody(e.target.value)}
                            placeholder="Texto de reserva..."
                          />
                          <span className="text-muted" style={{ fontSize: "11px" }}>
                            La variable <code>{'{{1}}'}</code> se sustituirá por el nombre del cliente y el PDF irá adjunto en el encabezado.
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Plantilla 3: Recibo de pago */}
                    <div className="col-12 col-lg-4">
                      <div className="border rounded p-3 p-md-4 h-100 d-flex flex-column" style={{ backgroundColor: "#f8fafc", borderRadius: "8px", borderColor: "#e2e8f0" }}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-success text-white rounded-pill px-2 py-1" style={{ fontSize: "11px" }}>
                              3
                            </span>
                            <span className="fw-semibold text-dark font-poppins" style={{ fontSize: "15px" }}>
                              Envío de Recibo de Pago (PDF)
                            </span>
                          </div>
                          <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: "11px", fontWeight: "600" }}>
                            UTILITY
                          </span>
                        </div>

                        <div className="p-2 mb-3 border rounded bg-white d-flex align-items-center gap-2" style={{ fontSize: "12px", borderRadius: "8px" }}>
                          <i className="bi bi-file-earmark-pdf-fill text-danger" style={{ fontSize: "20px" }}></i>
                          <div>
                            <strong className="d-block text-dark" style={{ fontSize: "12px" }}>Encabezado: Documento PDF</strong>
                            <span className="text-muted" style={{ fontSize: "11px" }}>Se usa el mismo documento de ejemplo validado en Meta</span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <label className="form-label small fw-medium text-dark mb-1" style={{ fontSize: "12px" }}>
                            Texto del mensaje:
                          </label>
                          <textarea
                            rows="4"
                            className="form-control"
                            style={{ fontSize: "13px", borderRadius: "8px", borderColor: "#cbd5e1" }}
                            value={reciboBody}
                            onChange={(e) => setReciboBody(e.target.value)}
                            placeholder="Texto del recibo..."
                          />
                          <span className="text-muted" style={{ fontSize: "11px" }}>
                            La variable <code>{'{{1}}'}</code> se sustituirá por el nombre del cliente y el recibo irá adjunto en el encabezado.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {templateStatus && (
                    <div className="alert alert-info py-2 mt-3 mb-0 d-flex align-items-center gap-2" style={{ fontSize: "13px", borderRadius: "8px" }}>
                      <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                      <span>{templateStatus}</span>
                    </div>
                  )}
                </div>

                <div className="modal-footer border-0 pb-4 px-4 pt-0 gap-2">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowTemplateModal(false)}
                    disabled={creatingTemplates}
                    style={{ fontSize: "13px", borderRadius: "8px", padding: "10px 20px" }}
                  >
                    Omitir por ahora
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary-custom d-flex align-items-center gap-2"
                    onClick={handleCreateDefaults}
                    disabled={creatingTemplates}
                    style={{ fontSize: "13px", borderRadius: "8px", padding: "10px 24px" }}
                  >
                    <i className="bi bi-check2-circle"></i>
                    {creatingTemplates ? "Procesando en Meta..." : "Crear Plantillas en WhatsApp"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {showDisconnectModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ zIndex: 1055, backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: "14px", border: "none" }}>
              <div className="modal-header border-0 pt-4 px-4 pb-1">
                <h5 className="modal-title font-poppins fw-semibold" style={{ fontSize: "17px" }}>
                  Desconectar cuenta de WhatsApp
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDisconnectModal(false)}
                  disabled={disconnecting}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body px-4 py-3" style={{ fontSize: "14px" }}>
                <p className="mb-2">
                  Se eliminarán las credenciales y plantillas sincronizadas de WhatsApp para esta agencia.
                </p>
                <p className="text-muted mb-0" style={{ fontSize: "12px" }}>
                  Podrás volver a vincular este u otro número en cualquier momento desde esta sección.
                </p>
              </div>
              <div className="modal-footer border-0 pb-4 px-4 pt-1 gap-2">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShowDisconnectModal(false)}
                  disabled={disconnecting}
                  style={{ borderRadius: "8px", fontSize: "13px", padding: "9px 18px" }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDisconnectWhatsapp}
                  disabled={disconnecting}
                  style={{ borderRadius: "8px", fontSize: "13px", padding: "9px 18px" }}
                >
                  {disconnecting ? "Desconectando..." : "Sí, desconectar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
