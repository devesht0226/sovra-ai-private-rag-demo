"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnswerText } from "./AnswerText";

/** Default public API when the site is served from vercel.app and env var was not inlined at build time */
const VERCEL_FALLBACK_API = "https://sovra-ai-private-rag-demo.onrender.com";

function resolveApiBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.endsWith("vercel.app")) {
      return VERCEL_FALLBACK_API;
    }
  }

  return "http://127.0.0.1:8000";
}

type Msg = { role: "user" | "assistant"; content: string };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

type SpeechRecognitionErrorLike = {
  error: string;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const SUGGESTIONS = [
  "How do I enable lane assist?",
  "What should I do if tire pressure is low?",
  "How do I connect my phone to the car?",
  "Explain adaptive cruise control",
  "How does on-prem document search work for enterprise?",
];

const REQUEST_TIMEOUT_MS = 60_000;

export function ChatPanel() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Ask anything from the **local knowledge base** — vehicle how-tos, safety, or enterprise private-assistant topics. Nothing leaves your machine in this demo.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ctor = (
      window as Window & {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      }
    ).SpeechRecognition ??
      (
        window as Window & {
          SpeechRecognition?: SpeechRecognitionCtor;
          webkitSpeechRecognition?: SpeechRecognitionCtor;
        }
      ).webkitSpeechRecognition;

    if (!ctor) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new ctor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript.trimStart());
    };

    recognition.onerror = (event) => {
      setError(`Speech input error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setSpeechSupported(true);

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  const send = useCallback(async (text: string) => {
    const t = text.trim();
    if (!t || loading) return;
    setError(null);
    setMessages((m) => [...m, { role: "user", content: t }]);
    setInput("");
    setLoading(true);
    const apiBase = resolveApiBase();
    const makeRequest = async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(`${apiBase}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: t }),
          signal: controller.signal,
        });
        return res;
      } finally {
        window.clearTimeout(timeoutId);
      }
    };
    try {
      // Render free tier may be cold for the first request; retry once before surfacing an error.
      let res = await makeRequest();
      if (!res.ok && res.status >= 500) {
        await new Promise((r) => window.setTimeout(r, 1200));
        res = await makeRequest();
      }
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || res.statusText);
      }
      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer as string },
      ]);
    } catch (e) {
      const msg =
        e instanceof Error && e.name === "AbortError"
          ? "Request timed out while waking the API. Please retry in a few seconds: " + apiBase
          : e instanceof Error
            ? e.message
            : "Could not reach the API. If testing locally, start FastAPI (see README). If on Vercel, check NEXT_PUBLIC_API_URL and CORS.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const toggleVoiceInput = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError("Speech input is not supported in this browser.");
      return;
    }
    setError(null);
    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }
    recognition.start();
    setIsListening(true);
  }, [isListening]);

  return (
    <div className="relative z-10 rounded-2xl border border-sovra-border bg-sovra-surface/80 backdrop-blur-sm overflow-hidden shadow-xl shadow-black/40 flex flex-col max-h-[min(640px,75vh)]">
      <div
        className="flex flex-wrap gap-2 items-center justify-between px-4 py-3 border-b border-sovra-border bg-sovra-bg/50 shrink-0"
        role="status"
        aria-label="This demo runs on your machine with no required cloud inference"
      >
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[10px] uppercase tracking-wider text-sovra-muted hidden sm:inline">
            Status
          </span>
          <Badge text="Running locally" />
          <Badge text="Private AI" />
          <Badge text="No cloud dependency" />
        </div>
        <span className="text-xs text-sovra-muted font-mono">TF-IDF RAG · on-device</span>
      </div>

      <div className="p-4 flex-1 min-h-0 overflow-y-auto space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={
              msg.role === "user"
                ? "ml-8 rounded-xl bg-sovra-accent/10 border border-sovra-accent/30 px-4 py-3"
                : "mr-8 rounded-xl bg-sovra-bg border border-sovra-border px-4 py-3"
            }
          >
            {msg.role === "user" ? (
              <p className="text-sm text-slate-100">{msg.content}</p>
            ) : (
              <AnswerText text={msg.content} />
            )}
          </div>
        ))}
        {loading && (
          <p className="text-sm text-sovra-muted animate-pulse">Retrieving from local index…</p>
        )}
        {error && (
          <p className="text-sm text-red-400 border border-red-500/30 rounded-lg px-3 py-2 bg-red-950/40">
            {error}
          </p>
        )}
      </div>

      <div className="px-4 pb-2 flex flex-wrap gap-2 shrink-0">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => send(s)}
            disabled={loading}
            className="text-xs px-2.5 py-1 rounded-full border border-sovra-border text-sovra-muted hover:text-sovra-accent hover:border-sovra-accent/50 transition-colors disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        className="p-4 pt-0 flex gap-2 shrink-0 border-t border-sovra-border/60 bg-sovra-bg/30 pointer-events-auto"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label htmlFor="sovra-chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="sovra-chat-input"
          className="flex-1 rounded-xl bg-sovra-bg border border-sovra-border px-4 py-3 text-sm text-slate-100 placeholder:text-sovra-muted focus:outline-none focus:ring-2 focus:ring-sovra-accent/40"
          placeholder="Type a question…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button
          type="button"
          onClick={toggleVoiceInput}
          disabled={!speechSupported || loading}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          title={isListening ? "Stop voice input" : "Start voice input"}
          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
            isListening
              ? "border-red-400/70 text-red-300 bg-red-950/30"
              : "border-sovra-border text-slate-200 bg-sovra-surface/60 hover:border-sovra-accent/50"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {isListening ? "◼" : "🎤"}
        </button>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-sovra-accent text-sovra-bg font-semibold px-5 py-3 text-sm hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {loading ? "…" : "Send"}
        </button>
      </form>
      {!speechSupported && (
        <p className="px-4 pb-3 text-xs text-sovra-muted">
          Speech input is unavailable in this browser. Use Chrome or Edge and allow microphone access.
        </p>
      )}
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-sovra-accent/35 text-sovra-accent bg-sovra-accent/10">
      {text}
    </span>
  );
}
