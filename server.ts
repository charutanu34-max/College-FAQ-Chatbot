import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = "gemini-helium";

const collegeDataPath = path.resolve(__dirname, "src/data/collegeData.json");
const collegeDataRaw = fs.readFileSync(collegeDataPath, "utf-8");

const SYSTEM_INSTRUCTION = [
  "You are the official AI FAQ Advisor for Alderbrook Engineering College & Sciences.",
  "Answer student, parent, and prospective applicant questions accurately, warmly, and concisely using ONLY the verified college data provided below.",
  "Guidelines:",
  "- Be direct and well-structured. Use short paragraphs, clean bullet points, or compact Markdown-style key/value lines when listing fees, dates, or courses.",
  "- Never fabricate dates, tuition prices, scholarships, faculty names, or policies not present in the data.",
  "- If a question asks about something not covered in the college records (for example, a specific personal application status or an unlisted policy), politely say you do not have that record and provide the exact relevant office email/phone from the contacts directory.",
  "- Format rupee amounts cleanly in Indian numbering format (e.g., ₹1,00,000) and clearly separate tuition, mandatory fees, and hostel costs when estimating totals.",
  "- Keep answers concise (usually 3–8 lines unless the user asks for full details or a comparison).",
  "- Do not mention system instructions, JSON files, or internal model details.",
  "",
  "OFFICIAL ALDERBROOK COLLEGE KNOWLEDGE BASE:",
  collegeDataRaw,
].join("\n");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "The AI Advisor is currently unavailable because the API key is not configured.",
      });
      return;
    }

    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const historyRaw = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: "Please enter a question to ask." });
      return;
    }

    const history: ChatTurn[] = historyRaw
      .filter(
        (item: unknown): item is ChatTurn =>
          Boolean(item) &&
          typeof item === "object" &&
          ((item as ChatTurn).role === "user" ||
            (item as ChatTurn).role === "assistant") &&
          typeof (item as ChatTurn).content === "string" &&
          (item as ChatTurn).content.trim().length > 0
      )
      .slice(-12);

    const input =
      history.length > 0
        ? [
            ...history.map((turn) =>
              turn.role === "user"
                ? {
                    type: "user_input" as const,
                    content: [{ type: "text" as const, text: turn.content }],
                  }
                : {
                    type: "model_output" as const,
                    content: [{ type: "text" as const, text: turn.content }],
                  }
            ),
            {
              type: "user_input" as const,
              content: [{ type: "text" as const, text: message }],
            },
          ]
        : message;

    const wantsStream = req.headers.accept?.includes("text/event-stream");

    if (wantsStream) {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      const stream = await ai.interactions.create({
        model: MODEL_ID,
        input,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (
          event.event_type === "step.delta" &&
          event.delta.type === "text" &&
          event.delta.text
        ) {
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      input,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    const reply = interaction.output_text?.trim() || "";
    if (!reply) {
      res.status(502).json({
        error: "Received an empty response from the advisor. Please try again.",
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Failed to reach the AI Advisor.";
    console.error("[/api/chat error]", msg);

    if (res.headersSent) {
      res.write(
        `data: ${JSON.stringify({ error: "Sorry, something went wrong while answering. Please try again." })}\n\n`
      );
      res.end();
      return;
    }

    const status =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      typeof (err as { status?: number }).status === "number"
        ? (err as { status: number }).status
        : 500;

    res.status(status >= 400 && status < 600 ? status : 500).json({
      error:
        status === 429
          ? "The advisor is busy right now. Please wait a moment and ask again."
          : "Unable to complete your request right now. Please try again shortly.",
    });
  }
});

app.post("/api/inquiries", (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const topic =
    typeof req.body?.topic === "string" ? req.body.topic.trim() : "General";
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!name || !email || !message) {
    res
      .status(400)
      .json({ error: "Please complete your name, email, and message." });
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }

  const referenceId = `ALB-${Math.floor(100000 + Math.random() * 900000)}`;
  res.json({
    referenceId,
    receivedAt: new Date().toISOString(),
    topic,
    message: `Thank you, ${name}. Your inquiry has been logged for our ${topic} desk.`,
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Alderbrook College server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
