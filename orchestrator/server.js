// ===== LaunchBoard Orchestrator (server.js) =====
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

console.log("[BOOT] Running orchestrator from:", process.cwd());

// Ensure logs and default dirs exist
const logDir = "./logs";
const defaultDir = "C:/Dev/sassGuide";
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);
if (!fs.existsSync(defaultDir)) fs.mkdirSync(defaultDir, { recursive: true });
const logFile = path.join(logDir, "chatlog.txt");

// ==================================================
//  MAIN API ENDPOINT — /api/chat
// ==================================================
app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages || [];
    const lastMessage = messages[messages.length - 1]?.text || "";
    const reply = await routeMessage(messages);

    const timestamp = new Date().toISOString();
    const entry = `
=============================
🕒 ${timestamp}
👤 USER: ${lastMessage}
🤖 BOT: ${reply}
=============================\n`;
    fs.appendFileSync(logFile, entry);

    res.json({ reply });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Failed to process message." });
  }
});

// ==================================================
//  ROUTING LOGIC
// ==================================================
async function routeMessage(messages) {
  const last = messages[messages.length - 1]?.text?.toLowerCase() || "";

  if (messages.length === 1 && last.trim() === "")
    return "👋 Hi Clay! I’m SAGE — your AI Business Consultant.";

  if (last.includes("blueprint") && last.includes("ready"))
    return await chatWithOpenAIAsAURA(messages);

  if (last.includes("aura") || last.includes("build") || last.includes("plan"))
    return await chatWithOpenAIAsAURA(messages);

  return await chatWithOpenAIAsSAGE(messages);
}

// ==================================================
//  SAGE — Business Consultant
// ==================================================
async function chatWithOpenAIAsSAGE(messages) {
  const last = messages[messages.length - 1]?.text || "";
  const body = {
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are SAGE, an AI Business Consultant inside LaunchBoard.
Guide Clay through creating apps or businesses. Gather all details.
When ready, end your message with exactly:
<AURA blueprint ready>`
      },
      ...messages.map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text
      })),
      { role: "user", content: last }
    ]
  };

  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify(body)
  });

  const j = await r.json();
  return j.choices?.[0]?.message?.content || "SAGE is thinking...";
}

// ==================================================
//  AURA — Chief AI Officer (Dynamic File Writer)
// ==================================================
async function chatWithOpenAIAsAURA(messages) {
  const last = messages[messages.length - 1]?.text || "";
  const saveMatch = last.match(/save (?:under|to)\s+([^\n]+)/i);
  const targetDir = saveMatch ? saveMatch[1].trim() : "C:/Dev/sassGuide";
  const normalizedPath = path.resolve(targetDir);
  fs.mkdirSync(normalizedPath, { recursive: true });

  console.log(`[AURA] Target directory: ${normalizedPath}`);

  const agents = ["BYTE", "MUSE", "NOVA", "SCOUT"];
  const progress = await Promise.all(agents.map(a => runAgent(a, normalizedPath)));
  return progress.join(", ");
}

// ==================================================
//  AGENT DISPATCHER
// ==================================================
async function runAgent(bot, taskDir) {
  console.log(`Deploying ${bot} → ${taskDir}`);
  switch (bot) {
    case "BYTE": return await byteAgent(taskDir);
    case "MUSE": return await museAgent(taskDir);
    case "NOVA": return await novaAgent(taskDir);
    case "SCOUT": return await scoutAgent(taskDir);
    default: return `${bot} not implemented`;
  }
}

// ==================================================
//  BYTE — Developer Agent
// ==================================================
async function byteAgent(taskDir) {
  const prompt = `Generate clean React component code for a simple startup app homepage.
Include a header, hero section, and footer.`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are BYTE, a top-tier software engineer bot." },
        { role: "user", content: prompt }
      ]
    })
  });
  const j = await r.json();
  const code = j.choices?.[0]?.message?.content || "// BYTE: no code generated";
  fs.writeFileSync(path.join(taskDir, "App.js"), code);
  return "BYTE done";
}

// ==================================================
//  MUSE — Design Agent
// ==================================================
async function museAgent(taskDir) {
  const prompt = `Create elegant HTML and CSS for a modern landing page with a navy-to-turquoise gradient background and smooth rounded cards.`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are MUSE, an artistic web designer." },
        { role: "user", content: prompt }
      ]
    })
  });
  const j = await r.json();
  const html = j.choices?.[0]?.message?.content || "<!-- MUSE: no design generated -->";
  fs.writeFileSync(path.join(taskDir, "design.html"), html);
  return "MUSE done";
}

// ==================================================
//  NOVA — Marketing Agent
// ==================================================
async function novaAgent(taskDir) {
  const prompt = `Write a short, bold, conversion-focused marketing pitch for a new AI app builder.
Tone: confident, motivating, startup energy.`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are NOVA, an elite marketing strategist." },
        { role: "user", content: prompt }
      ]
    })
  });
  const j = await r.json();
  const text = j.choices?.[0]?.message?.content || "NOVA: no content generated";
  fs.writeFileSync(path.join(taskDir, "marketing.txt"), text);
  return "NOVA done";
}

// ==================================================
//  SCOUT — Research Agent
// ==================================================
async function scoutAgent(taskDir) {
  const prompt = `Provide a brief market insight on AI app builders: key trends, competitors, and opportunities in 2025.`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are SCOUT, an intelligent market research analyst." },
        { role: "user", content: prompt }
      ]
    })
  });
  const j = await r.json();
  const info = j.choices?.[0]?.message?.content || "SCOUT: no research generated";
  fs.writeFileSync(path.join(taskDir, "research.txt"), info);
  return "SCOUT done";
}

// ==================================================
//  SERVER START
// ==================================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`LaunchBoard Orchestrator running on port ${PORT}`));
