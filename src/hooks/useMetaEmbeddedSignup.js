"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ALLOWED_META_ORIGINS = new Set([
  "https://www.facebook.com",
  "https://web.facebook.com",
]);

const META_SDK_SRC = "https://connect.facebook.net/en_US/sdk.js";

export function useMetaEmbeddedSignup({ onComplete, onCancel, onError } = {}) {
  const appId = (process.env.NEXT_PUBLIC_META_APP_ID || "").trim();
  const configId = (process.env.NEXT_PUBLIC_META_CONFIG_ID || "").trim();
  const graphVersion = (process.env.NEXT_PUBLIC_META_GRAPH_VERSION || "v27.0").trim();
  const isConfigured = Boolean(appId && configId);

  const [sdkReady, setSdkReady] = useState(false);
  const [launching, setLaunching] = useState(false);

  const callbacksRef = useRef({ onComplete, onCancel, onError });
  callbacksRef.current = { onComplete, onCancel, onError };

  const pendingRef = useRef({
    active: false,
    code: null,
    session: null,
    flowType: "standard",
    pin: "",
    timeoutId: null,
  });

  const clearPendingTimeout = useCallback(() => {
    if (pendingRef.current.timeoutId) {
      clearTimeout(pendingRef.current.timeoutId);
      pendingRef.current.timeoutId = null;
    }
  }, []);

  const resetPending = useCallback(() => {
    clearPendingTimeout();
    pendingRef.current = {
      active: false,
      code: null,
      session: null,
      flowType: "standard",
      pin: "",
      timeoutId: null,
    };
    setLaunching(false);
  }, [clearPendingTimeout]);

  const tryFinalize = useCallback(async () => {
    const state = pendingRef.current;
    if (!state.active || !state.code || !state.session) return;

    const { wabaId, phoneNumberId, businessId } = state.session;
    if (!wabaId || !phoneNumberId) return;

    const payload = {
      code: state.code,
      wabaId,
      phoneNumberId,
      businessId: businessId || undefined,
      flowType: state.flowType,
      pin: state.pin || undefined,
    };

    resetPending();
    if (callbacksRef.current.onComplete) {
      await callbacksRef.current.onComplete(payload);
    }
  }, [resetPending]);

  useEffect(() => {
    if (!isConfigured || typeof window === "undefined") return;

    const initSdk = () => {
      if (!window.FB) return;
      window.FB.init({
        appId,
        autoLogAppEvents: true,
        xfbml: true,
        version: graphVersion,
      });
      setSdkReady(true);
    };

    if (window.FB) {
      initSdk();
      return;
    }

    const prevInit = window.fbAsyncInit;
    window.fbAsyncInit = () => {
      if (typeof prevInit === "function") prevInit();
      initSdk();
    };

    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      // Meta distribuye sdk.js de forma dinámica sin hash SRI estático por versión.
      script.src = META_SDK_SRC;
      script.onerror = () => {
        if (callbacksRef.current.onError) {
          callbacksRef.current.onError(
            "No se pudo cargar el SDK de Meta. Revisa bloqueadores de anuncios o tu conexión."
          );
        }
      };
      document.body.appendChild(script);
    }
  }, [appId, graphVersion, isConfigured]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleMessage = (event) => {
      if (!ALLOWED_META_ORIGINS.has(event.origin)) return;

      let parsed = null;
      if (typeof event.data === "string") {
        try {
          parsed = JSON.parse(event.data);
        } catch {
          return;
        }
      } else if (event.data && typeof event.data === "object") {
        parsed = event.data;
      }

      if (!parsed || parsed.type !== "WA_EMBEDDED_SIGNUP") return;

      if (
        parsed.event === "FINISH" ||
        parsed.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING"
      ) {
        const info = parsed.data || {};
        const wabaId = String(info.waba_id || "").trim();
        const phoneNumberId = String(info.phone_number_id || "").trim();
        const businessId = String(info.business_id || "").trim();

        if (!wabaId || !phoneNumberId) {
          resetPending();
          if (callbacksRef.current.onError) {
            callbacksRef.current.onError(
              "Meta no devolvió el WABA ID o Phone Number ID completo. Intenta de nuevo seleccionando un número válido."
            );
          }
          return;
        }

        pendingRef.current.session = {
          wabaId,
          phoneNumberId,
          businessId,
        };
        tryFinalize();
        return;
      }

      if (parsed.event === "FINISH_ONLY_WABA") {
        resetPending();
        if (callbacksRef.current.onError) {
          callbacksRef.current.onError(
            "Meta completó la selección de la cuenta WABA sin vincular un número de teléfono. Selecciona o registra un número para conectar WhatsApp."
          );
        }
        return;
      }

      if (parsed.event === "CANCEL") {
        const step = parsed.data?.current_step || null;
        resetPending();
        if (callbacksRef.current.onCancel) {
          callbacksRef.current.onCancel(step);
        }
        return;
      }

      if (parsed.event === "ERROR") {
        const errMessage =
          parsed.data?.error_message || "Meta reportó un error durante el registro.";
        resetPending();
        if (callbacksRef.current.onError) {
          callbacksRef.current.onError(errMessage);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      clearPendingTimeout();
    };
  }, [clearPendingTimeout, resetPending, tryFinalize]);

  const launchSignup = useCallback(
    ({ flowType = "standard", pin = "" } = {}) => {
      if (!isConfigured) {
        callbacksRef.current.onError?.(
          "Faltan NEXT_PUBLIC_META_APP_ID o NEXT_PUBLIC_META_CONFIG_ID en el entorno."
        );
        return;
      }

      if (typeof window === "undefined" || !window.FB) {
        callbacksRef.current.onError?.(
          "El SDK de Meta aún no terminó de cargar. Intenta de nuevo en unos segundos."
        );
        return;
      }

      const isLocal =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      if (window.location.protocol !== "https:" && !isLocal) {
        callbacksRef.current.onError?.(
          "El registro con Meta requiere acceder al CRM mediante HTTPS."
        );
        return;
      }

      resetPending();
      pendingRef.current.active = true;
      pendingRef.current.flowType = flowType === "coexistence" ? "coexistence" : "standard";
      pendingRef.current.pin = String(pin || "").trim();
      setLaunching(true);

      const extras =
        pendingRef.current.flowType === "coexistence"
          ? {
              featureType: "whatsapp_business_app_onboarding",
              sessionInfoVersion: "3",
              version: "v4",
            }
          : {
              sessionInfoVersion: "3",
              version: "v4",
            };

      window.FB.login(
        (response) => {
          if (!pendingRef.current.active) return;

          const code = response?.authResponse?.code;
          if (!code) {
            resetPending();
            callbacksRef.current.onCancel?.(null);
            return;
          }

          pendingRef.current.code = String(code).trim();
          if (pendingRef.current.session) {
            tryFinalize();
            return;
          }

          clearPendingTimeout();
          pendingRef.current.timeoutId = setTimeout(() => {
            if (!pendingRef.current.active || pendingRef.current.session) return;
            resetPending();
            callbacksRef.current.onError?.(
              "Meta autorizó el inicio de sesión pero no devolvió el WABA ID y Phone Number ID. Verifica que la app y el portafolio estén habilitados para Embedded Signup."
            );
          }, 5000);
        },
        {
          config_id: configId,
          response_type: "code",
          override_default_response_type: true,
          extras,
        }
      );
    },
    [clearPendingTimeout, configId, isConfigured, resetPending, tryFinalize]
  );

  return {
    isConfigured,
    sdkReady,
    launching,
    launchSignup,
  };
}

