// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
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
    const { message, level, history = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const contents = [];

    // Add history
    history.forEach(msg => {
      if (msg.role === 'user' || msg.role === 'assistant') {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }
    });

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // Call Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',        // Stable model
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