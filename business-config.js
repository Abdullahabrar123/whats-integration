/**
 * business-config.js
 * -------------------
 * EDIT THIS FILE to customize your bot's answers.
 * You don't need to touch server.js for normal changes — just edit the
 * text below and restart/redeploy the bot.
 */

module.exports = {
  businessName: "Your Business Name",

  // Shown as the header of the main menu message.
  welcomeText:
    "Hi 👋 Welcome to *Your Business Name*! How can we help you today?",

  // The list of services shown when a customer asks "what services do you
  // provide", picks "Our Services" from the menu, or types related keywords.
  services: [
    "✅ Service 1 — short description",
    "✅ Service 2 — short description",
    "✅ Service 3 — short description",
    "✅ Service 4 — short description",
  ],

  pricingText:
    "For pricing details, please tell us which service you're interested in and we'll share a quote 💬",

  hoursText:
    "🕘 Business hours: Mon–Sat, 10:00 AM – 7:00 PM\n📍 Location: Your address here",

  humanHandoffText:
    "Got it, connecting you with a team member. Someone will reply here shortly 🙌",

  fallbackText:
    "Sorry, I didn't quite get that 🙏 Reply with *menu* to see what I can help with.",

  // Keywords (lowercase) that should trigger the "services" answer even
  // when the customer just types a free-form question instead of using
  // the menu, e.g. "what services do you provide", "what do you offer".
  serviceKeywords: [
    "service",
    "services",
    "offer",
    "provide",
    "what do you do",
    "what can you do",
  ],

  pricingKeywords: ["price", "pricing", "cost", "rate", "charges", "fee"],

  hoursKeywords: ["hours", "timing", "open", "close", "location", "address"],

  humanKeywords: ["agent", "human", "representative", "talk to someone", "support"],

  // Menu row ids must stay in sync with the switch statement in server.js
  menu: {
    button: "View Menu",
    sections: [
      {
        title: "Main Menu",
        rows: [
          { id: "services", title: "Our Services", description: "See what we offer" },
          { id: "pricing", title: "Pricing", description: "Get a quote" },
          { id: "hours", title: "Hours & Location", description: "When/where to find us" },
          { id: "agent", title: "Talk to a person", description: "Chat with our team" },
        ],
      },
    ],
  },
};
