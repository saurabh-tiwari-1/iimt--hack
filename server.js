// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = (process.env.CORS_ORIGINS ||
  'http://localhost:5500,http://127.0.0.1:5500')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const SUPPORTED_LEVELS = new Set([
  'class6', 'class7', 'class8', 'class9',
  'class10', 'class11', 'class12', 'jee'
]);
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 10;

// API requests from browser clients are limited to configured origins.
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Check API Key
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('❌ GEMINI_API_KEY is missing in .env file');
  process.exit(1);
}
console.log('✅ GEMINI API KEY LOADED');

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey });

// System Prompts
function getSystemPrompt(level) {
  const prompts = {
    class6: "Explain like a 6th class student. Use very simple words and short sentences.",
    class7: "Explain like a 7th class student.",
    class8: "Explain clearly with basic science terms.",
    class9: "Explain for 9th class with proper concepts.",
    class10: "Explain for board exam preparation.",
    class11: "Use formulas and deeper explanation.",
    class12: "Focus on board + competitive clarity.",
    jee: "Advanced explanation with problem solving and examples."
  };
  return prompts[level] || prompts.class6;
}

// Chat Endpoint
app.post('/chat', async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'A JSON request body is required' });
    }

    const { message, history = [] } = body;
    const level = body.level ?? 'class6';

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Message must be at most ${MAX_MESSAGE_LENGTH} characters`
      });
    }

    if (typeof level !== 'string' || !SUPPORTED_LEVELS.has(level)) {
      return res.status(400).json({ error: 'Unsupported learning level' });
    }

    if (!Array.isArray(history) || history.length > MAX_HISTORY_MESSAGES) {
      return res.status(400).json({
        error: `History must contain at most ${MAX_HISTORY_MESSAGES} messages`
      });
    }

    const contents = [];
    for (const item of history) {
      if (
        !item ||
        typeof item !== 'object' ||
        Array.isArray(item) ||
        !['user', 'assistant'].includes(item.role) ||
        typeof item.content !== 'string' ||
        item.content.length > MAX_MESSAGE_LENGTH
      ) {
        return res.status(400).json({
          error: 'Each history item must contain a valid role and text content of at most 4000 characters'
        });
      }

      const historyText = item.content.trim();
      if (historyText) {
        contents.push({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: historyText }]
        });
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: trimmedMessage }]
    });

    // Call Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents,
      config: {
        systemInstruction: getSystemPrompt(level),
        temperature: 0.7,
        maxOutputTokens: 800
      }
    });

    const reply = response.text || "Sorry, I couldn't generate a response.";

    res.json({ reply });

  } catch (error) {
    console.error("🔥 Gemini Error:", error.message);
    res.status(500).json({
      error: "Something went wrong with the AI. Please try again."
    });
  }
});

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: "ok", message: "Server is running perfectly" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📌 Test it using: node test-api.js`);
});

// Keep server alive & log unexpected errors
process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.error('⚠️ Unhandled Rejection:', reason);
});