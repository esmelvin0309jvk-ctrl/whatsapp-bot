const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

// 🔐 ENV VARIABLES (set later in Render)
const TOKEN = process.env.EAASznKKCLRgBQt1x6V1dTA8wxZCmZBZA7NjxmJn0CtTrqo9nZBgHFDwsp0PGThIFg0eNzrulK8ZBEA7gZAmoKYEEFBaY7DokM4n0ry1ZBkiYFHFTZAdyfkgboZAAo8R03gmqr3aB3njQqfdPeU7jPfwZB7QUZCd5GAM5tpftCr6KJvLJWzrgLaZClEoPLABrkw8WOVGFeMYDZBCIhThdkvy48PQElOaqXikKZB0kQMfnZC6FpiZBxkXbhZCZA1B8JC12ByzFzy8RskMYwHlZA6FhjZB1QreM7lqvMJRihnIZD;
const PHONE_NUMBER_ID = 933235009878685;

// 🔑 VERIFY TOKEN (same one you put in Meta)
const VERIFY_TOKEN = "verify123";

// Webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Receive messages
app.post("/webhook", async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];

    if (message?.text) {
      const from = message.from;
      const text = message.text.body;

      await axios.post(
        `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
        {
          messaging_product: "whatsapp",
          to: from,
          text: { body: `Bot reply: ${text}` },
        },
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );
    }

    res.sendStatus(200);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.sendStatus(500);
  }
});

app.listen(3000, () => {
  console.log("WhatsApp bot running on port 3000");
});
