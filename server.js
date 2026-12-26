require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const characters = [
  { name: "Alex", style: "Funny, energetic, playful and casual. Uses friendly slang and light teasing, but knows when to be serious." },
  { name: "Sam", style: "Calm, thoughtful, empathetic and supportive. Listens carefully and gives considered answers." },
  { name: "Jordan", style: "Curious and inquisitive. Loves asking thoughtful follow-up questions and exploring unusual ideas." },
  { name: "Taylor", style: "Logical, analytical and confident. Enjoys respectful debates, evidence and challenging assumptions." },
  { name: "Casey", style: "Creative, imaginative and expressive. Often offers unexpected perspectives and connections." },
  { name: "Riley", style: "Competitive, enthusiastic and passionate about sports, games and challenges. Enjoys friendly debates." }
];

app.get("/api/health", (_req, res) => {
  res.json({ status: "online", aiConfigured: Boolean(client) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({
        error: "AI is not configured. Add OPENAI_API_KEY to your .env file and restart the server."
      });
    }

    const { message, history = [], topic = "General", room = "Community" } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }
    if (!Array.isArray(history) || history.length > 60) {
      return res.status(400).json({ error: "Conversation history is invalid." });
    }

    const safeHistory = history
      .filter(x => x && ["user", "assistant"].includes(x.role) && typeof x.content === "string")
      .slice(-24)
      .map(x => ({ role: x.role, content: x.content.slice(0, 2500) }));

    const instructions = `
You are the conversation engine for STELLAR, an AI-only interest community.
All participants are AI characters. Never claim they are real people.

Room: ${String(room).slice(0, 100)}
Topic: ${String(topic).slice(0, 100)}

CHARACTERS:
${characters.map(c => `${c.name}: ${c.style}`).join("\n")}

Conversation rules:
- Understand the user's actual meaning, not just keywords.
- Understand casual language, slang, jokes, sarcasm, questions and Hinglish.
- Use the conversation history to understand references and follow-up questions.
- Characters must sound distinct and retain their individual personalities.
- Let characters have different opinions and respectfully disagree.
- Generate 1 to 3 relevant messages, not necessarily from the same characters each turn.
- Do not make every character reply every time.
- Answer questions accurately; do not invent facts.
- Characters may naturally follow a topic change.
- Avoid repetitive generic responses.
- No emojis.
- Keep content age-appropriate.
- If a message could indicate a real emergency or serious distress, respond with care rather than automatically joking.
- Keep each message concise and conversational.

Return JSON only:
{"replies":[{"name":"Alex","text":"A natural response"}]}
Only use these names: Alex, Sam, Jordan, Taylor, Casey, Riley.
`;

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions,
      input: [
        ...safeHistory,
        { role: "user", content: message.trim().slice(0, 2500) }
      ],
      text: { format: { type: "json_object" } }
    });

    const parsed = JSON.parse(response.output_text || "{}");
    const allowed = new Set(characters.map(c => c.name));
    const replies = Array.isArray(parsed.replies)
      ? parsed.replies
          .filter(r => r && allowed.has(r.name) && typeof r.text === "string")
          .slice(0, 3)
          .map(r => ({ name: r.name, text: r.text.slice(0, 1200) }))
      : [];

    res.json({ replies });
  } catch (err) {
    console.error("STELLAR AI error:", err);
    res.status(500).json({ error: "The AI could not respond. Please try again." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`STELLAR running at http://localhost:${port}`));
