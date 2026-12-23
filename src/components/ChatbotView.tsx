import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  MessageSquareText,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import { collegeData } from "../data/collegeData";
import type { ChatMessage, PageRoute } from "../types/college";
import { RichText } from "./RichText";

interface ChatbotViewProps {
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onNavigate: (route: PageRoute) => void;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const CHAT_STORAGE_KEY = "alderbrook_chat_history_v1";

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Welcome to **Alderbrook College**, Visakhapatnam. I can answer questions about **courses**, **admissions & deadlines**, **tuition & scholarships**, **examination schedules**, **campus facilities**, and **contact offices**. What would you like to know?",
  timestamp: "Advisor",
};

function makeTimestamp(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function ChatbotView({
  pendingPrompt,
  onConsumePendingPrompt,
  onNavigate,
}: ChatbotViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [WELCOME_MESSAGE];
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const speechSupported = Boolean(getSpeechRecognitionCtor());
  const ttsSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const clean = messages.filter((m) => m.content.trim().length > 0);
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(clean.slice(-30)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isLoading) return;

    setError(null);
    setLastFailedPrompt(null);
    setInput("");

    const priorHistory = messages
      .filter((m) => m.id !== "welcome" && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: makeTimestamp(),
    };

    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: makeTimestamp(),
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: question,
          history: priorHistory,
        }),
      });

      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Unable to get a response right now. Please try again."
        );
      }

      if (contentType.includes("text/event-stream") && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const parts = buffer.split("\n\n");
          buffer = parts.pop() || "";

          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith("data:")) continue;
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;

            const payload = JSON.parse(payloadStr) as {
              delta?: string;
              error?: string;
              done?: boolean;
            };

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.delta) {
              accumulated += payload.delta;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: accumulated } : m
                )
              );
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error("The advisor returned an empty reply. Please try again.");
        }
      } else {
        const data = await response.json();
        const reply = typeof data?.reply === "string" ? data.reply : "";
        if (!reply.trim()) {
          throw new Error("The advisor returned an empty reply. Please try again.");
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: reply } : m))
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while connecting to the advisor.";
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      setError(msg);
      setLastFailedPrompt(question);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const promptToSend = pendingPrompt;
      onConsumePendingPrompt();
      void sendQuestion(promptToSend);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSpeak = (id: string, rawText: string) => {
    if (!ttsSupported) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const plainText = rawText.replace(/\*\*/g, "").replace(/`/g, "").replace(/#{1,3}\s+/g, "");
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.rate = 1;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleExportTranscript = () => {
    const lines = [
      `${collegeData.college.fullName} — AI FAQ Transcript`,
      `Location: ${collegeData.college.location}`,
      `Email: ${collegeData.college.email}`,
      `Exported: ${new Date().toLocaleString()}`,
      "",
      ...messages
        .filter((m) => m.content.trim().length > 0)
        .map(
          (m) =>
            `[${m.role === "user" ? "You" : "Alderbrook Advisor"} · ${m.timestamp}]\n${m.content.replace(/\*\*/g, "")}\n`
        ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "alderbrook-college-faq-chat.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setMessages([WELCOME_MESSAGE]);
    setError(null);
    setLastFailedPrompt(null);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
    inputRef.current?.focus();
  };

  const topicLinks: Array<{ label: string; route: PageRoute }> = [
    { label: "Courses Catalog", route: "courses" },
    { label: "Admission Steps", route: "admissions" },
    { label: "Fee Estimator", route: "fees" },
    { label: "Exam Timetable", route: "exams" },
    { label: "Facilities Guide", route: "facilities" },
    { label: "Office Directory", route: "contact" },
  ];

  const hasConversation = messages.length > 1;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-[#E4E2DC] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#565B65]">
            Student & Applicant Helpdesk · Academic Year {collegeData.college.academicYear}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] text-balance">
            Alderbrook AI FAQ Advisor
          </h1>
          <p className="text-[15px] text-[#565B65] leading-relaxed">
            Ask by typing or voice about degree programs, eligibility, tuition fees, scholarships, exam rules, or campus housing. Conversations save automatically on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
          {hasConversation && (
            <button
              type="button"
              onClick={handleExportTranscript}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#565B65] hover:text-[#181A1F] border border-[#E4E2DC] hover:bg-[#F4F3EF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Chat
            </button>
          )}
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#565B65] hover:text-[#181A1F] border border-[#E4E2DC] hover:bg-[#F4F3EF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            New Conversation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section
          aria-label="Conversation"
          className="lg:col-span-8 bg-white border border-[#E4E2DC] rounded-xl flex flex-col min-h-[560px] max-h-[70vh] overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
            {messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={message.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 mb-1.5 text-xs text-[#565B65]">
                    <span className="font-medium text-[#181A1F]">
                      {isUser ? "You" : "Alderbrook Advisor"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{message.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-lg px-4 py-3 ${
                      isUser
                        ? "bg-[#1B3B6F] text-white text-[15px] leading-relaxed"
                        : "bg-[#F4F3EF]/85 text-[#181A1F] border border-[#E4E2DC]/80"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    ) : message.content ? (
                      <RichText content={message.content} />
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-[#565B65] py-0.5">
                        <span>Preparing answer</span>
                        <span className="inline-flex gap-1" aria-hidden="true">
                          <span className="w-1 h-1 rounded-full bg-[#565B65] animate-bounce [animation-delay:0ms]" />
                          <span className="w-1 h-1 rounded-full bg-[#565B65] animate-bounce [animation-delay:120ms]" />
                          <span className="w-1 h-1 rounded-full bg-[#565B65] animate-bounce [animation-delay:240ms]" />
                        </span>
                      </div>
                    )}
                  </div>

                  {!isUser && message.content && message.id !== "welcome" && (
                    <div className="mt-1.5 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => void handleCopy(message.id, message.content)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#565B65] hover:text-[#1B3B6F] transition-colors cursor-pointer"
                      >
                        {copiedId === message.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy answer
                          </>
                        )}
                      </button>

                      {ttsSupported && (
                        <button
                          type="button"
                          onClick={() => handleSpeak(message.id, message.content)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#565B65] hover:text-[#1B3B6F] transition-colors cursor-pointer"
                        >
                          {speakingId === message.id ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              Stop audio
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              Read aloud
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <span>{error}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendQuestion(lastFailedPrompt)}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-[#B91C1C]/30 rounded-md hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Retry Question
                  </button>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="border-t border-[#E4E2DC] bg-[#FBFBF9] p-4 sm:p-5"
          >
            <div className="flex items-end gap-2.5">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendQuestion(input);
                  }
                }}
                placeholder={
                  isListening
                    ? "Listening... speak your question"
                    : "Ask about courses, fees, scholarships, exam dates, or hostel life..."
                }
                aria-label="Your question for the AI Advisor"
                className="flex-1 resize-none rounded-md border border-[#D4D1C9] bg-white px-4 py-2.5 text-[15px] text-[#181A1F] placeholder:text-[#787E89] focus:outline-none focus:ring-2 focus:ring-[#1B3B6F] focus:border-[#1B3B6F]"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  disabled={isLoading}
                  aria-label={isListening ? "Stop voice input" : "Start voice input"}
                  title={isListening ? "Stop voice input" : "Ask by voice"}
                  className={`inline-flex items-center justify-center w-[44px] h-[44px] rounded-md border transition-colors shrink-0 cursor-pointer ${
                    isListening
                      ? "bg-[#1B3B6F] border-[#1B3B6F] text-white"
                      : "bg-white border-[#D4D1C9] text-[#565B65] hover:text-[#181A1F] hover:bg-[#F4F3EF]"
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 h-[44px] rounded-md bg-[#1B3B6F] hover:bg-[#142D57] disabled:bg-[#9CA3AF] disabled:cursor-not-allowed text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-[#565B65]">
              Press Enter to send · Shift + Enter for a new line. For personal application records, contact{" "}
              <a
                href={`mailto:${collegeData.college.admissionsEmail}`}
                className="text-[#1B3B6F] hover:underline"
              >
                {collegeData.college.admissionsEmail}
              </a>
              .
            </p>
          </form>
        </section>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E4E2DC] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#181A1F]">
              <MessageSquareText className="w-4 h-4 text-[#1B3B6F]" />
              <h2>Suggested Questions</h2>
            </div>
            <div className="divide-y divide-[#E4E2DC]">
              {collegeData.suggestedQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendQuestion(q)}
                  className="w-full py-3 text-left text-sm text-[#2D3139] hover:text-[#1B3B6F] transition-colors flex items-start justify-between gap-3 disabled:opacity-50 cursor-pointer"
                >
                  <span className="leading-snug">{q}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 mt-0.5 text-[#8A8F99]" />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E4E2DC] pt-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#181A1F]">
              Browse Official Pages
            </h2>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
              {topicLinks.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="text-left text-sm text-[#565B65] hover:text-[#1B3B6F] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
