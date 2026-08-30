/**
 * server.js
 * ---------
 * A WhatsApp Cloud API webhook server that:
 *   1. Verifies the webhook with Meta (GET /webhook)
 *   2. Receives incoming customer messages (POST /webhook)
 *   3. Sends an interactive menu, and answers menu picks / free-text
 *      questions (like "what services do you provide") automatically.
 *
 * See README.md for full setup instructions.
 */

require("dotenv").config();
const express = require("express");
const axios = require("axios");
const config = require("./business-config");

const app = express();
app.use(express.json());

const {
  VERIFY_TOKEN,
  WHATSAPP_TOKEN,
  PHONE_NUMBER_ID,
  GRAPH_API_VERSION = "v21.0",
  PORT = 3000,
} = process.env;

if (!VERIFY_TOKEN || !WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
  console.warn(
    "⚠️  Missing one or more required env vars: VERIFY_TOKEN, WHATSAPP_TOKEN, PHONE_NUMBER_ID. " +
      "Check your .env file — see .env.example."
  );
}

const GRAPH_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;

// ---------------------------------------------------------------------------
// 1. Webhook verification (Meta calls this once when you save the webhook)
// ---------------------------------------------------------------------------
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified");
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// ---------------------------------------------------------------------------
// 2. Incoming messages
// ---------------------------------------------------------------------------
app.post("/webhook", async (req, res) => {
  // Always ack immediately so Meta doesn't retry/timeout on us.
  res.sendStatus(200);

  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const message = change?.messages?.[0];

    if (!message) return; // e.g. a delivery/read status update, not a message

    const from = message.from; // customer's WhatsApp number
    const contactName = change?.contacts?.[0]?.profile?.name || "there";

    await markAsRead(message.id);

    if (message.type === "text") {
      const text = message.text.body.trim().toLowerCase();
      await handleText(from, text, contactName);
    } else if (message.type === "interactive") {
      const listReplyId = message.interactive?.list_reply?.id;
      const buttonReplyId = message.interactive?.button_reply?.id;
      const selection = listReplyId || buttonReplyId;
      if (selection) await handleMenuSelection(from, selection);
    } else {
      // Unsupported type (image, audio, location, etc.)
      await sendText(from, config.fallbackText);
    }
  } catch (err) {
    console.error("Error handling webhook event:", err?.response?.data || err);
  }
});

// ---------------------------------------------------------------------------
// Message handling logic
// ---------------------------------------------------------------------------
async function handleText(to, text, contactName) {
  if (["hi", "hello", "hey", "menu", "start", "salam", "assalamualaikum"].some((g) =>
    text.includes(g)
  )) {
    return sendMenu(to, contactName);
  }

  if (config.serviceKeywords.some((kw) => text.includes(kw))) {
    return sendServices(to);
  }
  if (config.pricingKeywords.some((kw) => text.includes(kw))) {
    return sendText(to, config.pricingText);
  }
  if (config.hoursKeywords.some((kw) => text.includes(kw))) {
    return sendText(to, config.hoursText);
  }
  if (config.humanKeywords.some((kw) => text.includes(kw))) {
    return sendText(to, config.humanHandoffText);
  }

  // Nothing matched — fall back and nudge toward the menu.
  await sendText(to, config.fallbackText);
}

async function handleMenuSelection(to, selectionId) {
  switch (selectionId) {
    case "services":
      return sendServices(to);
    case "pricing":
      return sendText(to, config.pricingText);
    case "hours":
      return sendText(to, config.hoursText);
    case "agent":
      return sendText(to, config.humanHandoffText);
    default:
      return sendText(to, config.fallbackText);
  }
}

async function sendServices(to) {
  const body = "Here's what we offer:\n\n" + config.services.join("\n") +
    "\n\nReply *menu* anytime to see other options.";
  return sendText(to, body);
}

// ---------------------------------------------------------------------------
// WhatsApp Cloud API senders
// ---------------------------------------------------------------------------
async function sendMenu(to, contactName) {
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      header: { type: "text", text: config.businessName },
      body: { text: config.welcomeText.replace("there", contactName) },
      footer: { text: "Powered by WhatsApp Business API" },
      action: {
        button: config.menu.button,
        sections: config.menu.sections,
      },
    },
  };
  return callGraphApi(payload);
}

async function sendText(to, body) {
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: { body },
  };
  return callGraphApi(payload);
}

async function markAsRead(messageId) {
  const payload = {
    messaging_product: "whatsapp",
    status: "read",
    message_id: messageId,
  };
  return callGraphApi(payload);
}

async function callGraphApi(payload) {
  try {
    await axios.post(GRAPH_URL, payload, {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.error("WhatsApp API error:", err?.response?.data || err.message);
  }
}

// ---------------------------------------------------------------------------
app.get("/", (req, res) => res.send("WhatsApp bot is running ✅"));

app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
