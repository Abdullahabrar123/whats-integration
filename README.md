# WhatsApp Business Auto-Reply Bot

A menu-driven auto-reply bot for WhatsApp Business, built on **Meta's official WhatsApp Cloud API** (not a third-party or unofficial tool). When a customer messages you, they get an interactive menu (Services, Pricing, Hours & Location, Talk to a person). They can tap an option, or just type a question like *"what services do you provide"* and the bot will detect it and reply automatically.

## How it works

- `business-config.js` — all your business text and services list. Edit this file to change what the bot says.
- `server.js` — the webhook server. You shouldn't need to touch this for normal edits.

## Part 1 — Get access to the WhatsApp Cloud API (Meta side)

1. Go to [developers.facebook.com](https://developers.facebook.com) and log in with a Facebook account tied to your business.
2. Click **My Apps → Create App**. Choose the **"Other"** type, then select the **Business** app type when prompted, and pick **"WhatsApp"** as the product to add (or search for "Connect with customers through WhatsApp" as the use case).
3. In the app dashboard, open **WhatsApp → API Setup**. Here you'll see:
   - A **temporary access token** (valid ~24 hours — fine for testing, see Part 4 for a permanent one).
   - A **test phone number** provided by Meta, and its **Phone number ID**.
   - A field to add your own **recipient number** so you can send yourself a test message.
4. Send yourself the sample "hello world" template message from that screen to confirm the connection works.
5. When you're ready to go live, add your **real business phone number** in **WhatsApp → API Setup → Add phone number** (note: a number already active in the regular WhatsApp Business app must be removed from that app first, since a number can only be used in one place at a time).

## Part 2 — Deploy this bot so Meta can reach it

Meta needs a public HTTPS URL to send incoming messages to (your phone/laptop alone won't work). Easiest free/cheap options:

- **Render.com** or **Railway.app** — connect this project as a Git repo, deploy as a Node web service.
- Any VPS (DigitalOcean, etc.) behind a domain with SSL.

Steps (using Render as an example):
1. Push this folder to a GitHub repo.
2. On Render: **New → Web Service**, connect the repo.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the environment variables from `.env.example` (see Part 3) in Render's **Environment** tab.
5. Deploy. You'll get a URL like `https://your-app.onrender.com`.

## Part 3 — Configure environment variables

Copy `.env.example` to `.env` (for local testing) and/or set the same variables in your hosting provider:

| Variable | Where to get it |
|---|---|
| `VERIFY_TOKEN` | Make this up yourself — any random string, e.g. `mySecret123`. You'll type the same value into Meta's webhook screen in Part 4. |
| `WHATSAPP_TOKEN` | Meta App Dashboard → WhatsApp → API Setup → Temporary access token (or your permanent token from Part 6). |
| `PHONE_NUMBER_ID` | Same screen, labeled "Phone number ID" (a long number, not your actual phone number). |

Run locally with:
```bash
npm install
npm start
```

## Part 4 — Point Meta's webhook at your bot

1. In the Meta App Dashboard, go to **WhatsApp → Configuration**.
2. Under **Webhook**, click **Edit** and enter:
   - **Callback URL**: `https://your-app.onrender.com/webhook`
   - **Verify token**: the same string you set as `VERIFY_TOKEN`
3. Click **Verify and Save** — Meta will call your `/webhook` (GET) once to confirm; `server.js` already handles this.
4. Under **Webhook fields**, click **Manage** and subscribe to **`messages`**.

## Part 5 — Test it

Send a WhatsApp message to your test number (or live number once added):
- Type `hi` → you should get the interactive menu back.
- Tap **Our Services**, or just type *"what services do you provide"* → you get the services list from `business-config.js`.
- Try `pricing`, `hours`, or `talk to a human` too.

## Part 6 — Before you go live (important)

- **Get a permanent token**: temporary tokens expire in ~24 hours. In Meta Business Settings, create a **System User**, assign it to your WhatsApp app with `whatsapp_business_messaging` permission, and generate a token with no expiry. Use that as `WHATSAPP_TOKEN`.
- **Business verification**: to message customers beyond a small test limit, Meta requires Business Verification (Meta Business Manager → Security Center) and may ask for display name approval for your business phone number.
- **Costs**: as of the current WhatsApp Business Platform pricing (updated July 2025), Meta charges **per delivered template message** for marketing/authentication messages. Free-form replies you send within the **24-hour customer service window** — which is exactly what this bot does — are **free**. You only pay if you proactively message a customer outside that window using a marketing template.
- **Editing answers**: just edit the text/arrays in `business-config.js` (services list, pricing text, hours, keywords) and redeploy — no need to touch `server.js`.

## Customizing the menu further

To add more menu options (e.g. "Book an appointment"), add a row to `menu.sections[0].rows` in `business-config.js` (max 10 rows total, row title ≤ 24 characters) and add a matching `case` in the `handleMenuSelection` function in `server.js`.

## Troubleshooting

- **Webhook verification fails**: double check `VERIFY_TOKEN` matches exactly on both sides, and that your server is publicly reachable over HTTPS.
- **No replies arriving**: confirm you subscribed to the `messages` webhook field (Part 4, step 4), and check your hosting provider's logs for errors.
- **"Token expired" errors**: your temporary token expired — generate a permanent System User token (Part 6).
