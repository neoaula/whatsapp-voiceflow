const express = require("express");
const axios = require("axios");
const app = express();
app.use(express.json());

const {
  WHATSAPP_TOKEN,
  VERIFY_TOKEN,
  VF_PROJECT_API = "VF.DM.6a0108b6e75d607051d6e108.L2SB2mgomBWC6VhO",
  PORT = 3000,
} = process.env;

// Almacena el estado de conversación por usuario
const sessions = {};

// ─── WEBHOOK VERIFICATION (Meta lo llama una vez al configurar) ───────────────
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verificado");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ─── RECIBIR MENSAJES DE WHATSAPP ─────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // Responder rápido a Meta

  const entry = req.body?.entry?.[0];
  const change = entry?.changes?.[0];
  const message = change?.value?.messages?.[0];

  if (!message) return;

  const from = message.from; // Número del usuario
  const text = message.type === "text" ? message.text.body : null;

  if (!text) return;

  console.log(`📩 Mensaje de ${from}: ${text}`);

  try {
    const reply = await sendToVoiceflow(from, text);
    if (reply) {
      await sendWhatsAppMessage(from, reply);
    }
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
});

// ─── ENVIAR MENSAJE A VOICEFLOW ───────────────────────────────────────────────
async function sendToVoiceflow(userId, message) {
  const sessionId = sessions[userId] || userId;
  sessions[userId] = sessionId;

  const response = await axios.post(
    `https://general-runtime.voiceflow.com/state/user/${encodeURIComponent(sessionId)}/interact`,
    { action: { type: "text", payload: message } },
    {
      headers: {
        Authorization: VF_PROJECT_API,
        "Content-Type": "application/json",
        versionID: "production",
      },
    }
  );

  // Extraer texto de la respuesta de Voiceflow
  const texts = [];
  for (const trace of response.data) {
    if (trace.type === "text" && trace.payload?.message) {
      texts.push(trace.payload.message);
    } else if (trace.type === "speak" && trace.payload?.message) {
      texts.push(trace.payload.message);
    }
  }

  return texts.join("\n") || null;
}

// ─── ENVIAR MENSAJE POR WHATSAPP ──────────────────────────────────────────────
async function sendWhatsAppMessage(to, text) {
  const phoneNumberId = process.env.PHONE_NUMBER_ID;

  await axios.post(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: text },
    },
    {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  console.log(`✉️  Respuesta enviada a ${to}`);
}

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.send("🤖 Bot activo"));

app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));
