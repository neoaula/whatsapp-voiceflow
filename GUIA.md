# 🤖 WhatsApp + Voiceflow — Guía de instalación

## Lo que necesitas antes de empezar

| Variable | Dónde conseguirla |
|---|---|
| `WHATSAPP_TOKEN` | Meta for Developers → tu app → System Users → Generate Token (sin expiración) |
| `PHONE_NUMBER_ID` | Meta → tu app → WhatsApp → API Setup → el número que aparece arriba |
| `VERIFY_TOKEN` | Tú lo inventas, ejemplo: `mitoken123` |
| `VF_PROJECT_API` | Voiceflow → tu proyecto → Settings → API Keys |

---

## Paso 1 — Subir a Render.com (gratis)

1. Ve a **render.com** y crea una cuenta gratuita
2. Click en **New → Web Service**
3. Conecta tu cuenta de GitHub y sube esta carpeta como repositorio
   - O usa "Deploy from existing repo" si ya está en GitHub
4. Render detecta automáticamente Node.js
5. En **Start Command** escribe: `node index.js`

---

## Paso 2 — Agregar las variables de entorno en Render

En tu servicio de Render, ve a **Environment** y agrega:

```
WHATSAPP_TOKEN    = EAAxxxx...
PHONE_NUMBER_ID   = 123456789
VERIFY_TOKEN      = mitoken123
VF_PROJECT_API    = VF.DM.xxxx...
```

Render te dará una URL pública tipo:
`https://tu-bot.onrender.com`

---

## Paso 3 — Configurar el Webhook en Meta

1. Ve a **developers.facebook.com → tu app → WhatsApp → Configuration**
2. En **Webhook**, click **Edit**
3. Pega:
   - **Callback URL**: `https://tu-bot.onrender.com/webhook`
   - **Verify token**: el mismo que pusiste en `VERIFY_TOKEN`
4. Click **Verify and Save**
5. Activa el checkbox de **messages** en los Webhook Fields

---

## Paso 4 — Probar

Manda un mensaje desde tu celular al número de prueba de Meta.
¡Tu bot de Voiceflow debería responder!

---

## Estructura de archivos

```
whatsapp-voiceflow/
├── index.js          ← El servidor principal
├── package.json      ← Dependencias
└── .env.example      ← Variables de ejemplo (no subir .env real a GitHub)
```

---

## ¿Problemas?

- **Webhook no verifica**: Revisa que `VERIFY_TOKEN` sea idéntico en Render y en Meta
- **No responde**: Revisa los logs en Render → tu servicio → Logs
- **Error de Voiceflow**: Verifica que `VF_PROJECT_API` empiece con `VF.DM.`
