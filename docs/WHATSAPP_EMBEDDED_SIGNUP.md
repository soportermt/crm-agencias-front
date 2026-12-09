# Configuración Frontend de Meta WhatsApp Embedded Signup (`crm-agencias-front`)

## Variables de entorno requeridas

Agregar en el `.env` de desarrollo y en `deploy/env/` para cada paquete estático (`crm`, `crmdev`, `crmdemo`):

```ini
NEXT_PUBLIC_META_APP_ID=4049475501856210
NEXT_PUBLIC_META_CONFIG_ID=<CONFIG_ID_DE_LA_APP>
NEXT_PUBLIC_META_GRAPH_VERSION=v27.0
```

> Nunca incluir `META_APP_SECRET` ni tokens privados en variables `NEXT_PUBLIC_*`.

## Requisitos en Meta for Developers

1. En **Facebook Login for Business → Dominios permitidos para el SDK de JavaScript**, incluir el origen HTTPS exacto donde se despliega cada entorno.
2. El popup de Embedded Signup requiere navegar bajo **HTTPS** (Meta bloquea el SDK JavaScript en HTTP plano fuera de pruebas locales compatibles).
3. El frontend utiliza `output: 'export'` en producción; toda la integración corre en componentes cliente (`"use client"`) llamando a `connectivityApi`.

