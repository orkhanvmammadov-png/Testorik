"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };
type Module = "general" | "sleep" | "nutrition" | "activity" | "books";

const SUGGESTIONS = [
  "Bu həftəki yuxu rejimimi necə qiymətləndirirsən?",
  "Bu gün nə yedim, hansı makro çatışmır?",
  "Daha çox addım atmaq üçün nə təklif edirsən?",
  "Növbəti hansı kitabı oxumağı tövsiyə edirsən?",
];

const MODULES: { value: Module; label: string }[] = [
  { value: "general", label: "Hamısı" },
  { value: "sleep", label: "Yuxu" },
  { value: "nutrition", label: "Qidalanma" },
  { value: "activity", label: "Aktivlik" },
  { value: "books", label: "Kitablar" },
];

export default function AIChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [module, setModule] = useState<Module>("general");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    const newMessages: Msg[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          module,
          history: messages.slice(-10),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Xəta";
      setMessages([...newMessages, { role: "assistant", content: `⚠️ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card flex flex-col" style={{ height: "calc(100vh - 200px)" }}>
      <div className="flex items-center gap-2 pb-3 border-b border-bg-border mb-3 flex-wrap">
        <span className="text-xs text-zinc-500">Kontekst:</span>
        {MODULES.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => setModule(m.value)}
            className={`text-xs px-2.5 py-1 rounded-full ${
              module === m.value ? "bg-accent text-white" : "bg-bg-elev text-zinc-400"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <Sparkles className="mx-auto text-accent mb-3" />
            <p className="text-sm text-zinc-500 mb-4">Soruş, məlumatın əsasında cavab verim.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-lg mx-auto">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="text-left text-xs p-3 rounded-xl bg-bg-elev hover:bg-bg-border text-zinc-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "self-end bg-accent text-white"
                : "self-start bg-bg-elev text-zinc-100"
            }`}
          >
            {m.content}
          </div>
        ))}

        {loading && (
          <div className="self-start bg-bg-elev text-zinc-400 rounded-2xl px-4 py-2.5 text-sm">
            ...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-3 flex gap-2"
      >
        <input
          className="input flex-1"
          placeholder="Sual ver..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={loading || !input.trim()}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
