import { useEffect, useRef, useState } from "react";
import { Send, Bot, User as UserIcon, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { callAIChat } from "@/lib/liveFeeds";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string; ts: number; }

interface Props {
  role: "passenger" | "authority" | "captain";
  title: string;
  subtitle: string;
  suggestions?: string[];
  accent?: "cyan" | "navy" | "amber";
}

export default function AIChat({ role, title, subtitle, suggestions = [], accent = "cyan" }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: `Hello — I'm your AeroSync ${title}. How can I help you right now?`, ts: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed, ts: Date.now() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await callAIChat(role, next.map(({ role, content }) => ({ role, content })));
      setMessages((m) => [...m, { role: "assistant", content: res.reply, ts: Date.now() }]);
      setProvider(res.provider);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: `Unable to reach the AI service: ${e instanceof Error ? e.message : "error"}. Please try again.`, ts: Date.now() }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="glass flex h-[640px] flex-col overflow-hidden shadow-elevated">
      <div className={cn(
        "flex items-center justify-between border-b px-5 py-3",
        accent === "navy" && "bg-primary text-primary-foreground",
        accent === "cyan" && "bg-gradient-to-r from-accent/15 to-transparent",
        accent === "amber" && "bg-gradient-to-r from-warning/20 to-transparent",
      )}>
        <div className="flex items-center gap-3">
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg",
            accent === "navy" ? "bg-accent/30" : "bg-primary text-primary-foreground")}>
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold">{title}</div>
            <div className="text-[11px] opacity-70">{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider opacity-70">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-blink-soft" />
          {provider ?? "online"}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
            <div className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
              m.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
            )}>
              {m.role === "assistant" ? <Bot className="h-3.5 w-3.5" /> : <UserIcon className="h-3.5 w-3.5" />}
            </div>
            <div className={cn(
              "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
              m.role === "assistant" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground",
            )}>
              <div className="whitespace-pre-wrap">{m.content}</div>
              <div className="mt-1 text-[10px] font-mono opacity-50">
                {new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Bot className="h-3.5 w-3.5" />
            </div>
            <div className="flex items-center gap-1 rounded-2xl bg-secondary px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-primary"
                  style={{ animation: `typing-dot 1.2s ${i * 0.15}s ease-in-out infinite` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {suggestions.length > 0 && messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 border-t px-5 py-3">
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition hover:border-accent hover:text-accent-foreground">
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="flex items-center gap-2 border-t bg-card/60 px-4 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
          placeholder="Ask a question…"
          className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Button type="submit" size="sm" disabled={busy || !input.trim()}>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </form>
    </Card>
  );
}
