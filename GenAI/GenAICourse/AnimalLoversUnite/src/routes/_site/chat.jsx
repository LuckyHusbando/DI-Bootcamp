import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { Image } from "@/components/ui/image";
import ChatBubble from "@/components/ChatBubble";
import { SHADOW_AVATAR } from "@/data/shadow";
import { useLanguage } from "@/lib/i18n";
import { askShadow } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/chat")({
  head: () => ({
    meta: [
      { title: "Shadow · Animal Lovers Unite" },
      { name: "description", content: "Ask Shadow, the shelter cat, anything about adopting or fostering in Be'er Sheva." },
    ],
  }),
  component: ShadowChatPage,
});

const suggestions = ["chat.suggestion1", "chat.suggestion2", "chat.suggestion3"];

function ShadowChatPage() {
  const { t, lang } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [remaining, setRemaining] = useState(null);
  const [limited, setLimited] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending, failed]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || pending || limited) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setPending(true);
    setFailed(false);
    try {
      const result = await askShadow({
        data: { lang, messages: next.slice(-12).map(({ role, content }) => ({ role, content })) },
      });
      if (result?.limited) {
        setLimited(true);
        setRemaining(0);
        return;
      }
      if (typeof result?.remaining === "number") setRemaining(result.remaining);
      if (result?.reply) setMessages([...next, { role: "assistant", content: result.reply }]);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100svh-160px)] min-h-[360px] max-w-xl flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card/60 sm:h-[calc(100svh-200px)] sm:min-h-[440px]">
      <div className="flex items-center gap-2.5 border-b border-border/70 bg-card px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Image
          src={SHADOW_AVATAR}
          alt="Shadow"
          className="h-10 w-10 overflow-hidden rounded-full bg-secondary object-cover ring-2 ring-primary/20 sm:h-11 sm:w-11"
        />
        <div className="min-w-0">
          <p className="font-heading text-base leading-tight text-foreground sm:text-lg">{t("chat.title")}</p>
          <p className="truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{t("chat.subtitle")}</p>
        </div>
      </div>

      <div ref={scrollRef} className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 py-3 sm:space-y-3 sm:px-4 sm:py-4">
        <ChatBubble role="assistant" content={t("chat.greeting")} />

        {messages.map((m, i) => (
          <ChatBubble key={i} role={m.role} content={m.content} />
        ))}

        {pending ? (
          <div className="flex items-center gap-2 ps-10 text-xs text-muted-foreground">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </span>
            {t("chat.thinking")}
          </div>
        ) : null}

        {failed ? <p className="ps-10 text-xs font-medium text-destructive">{t("chat.error")}</p> : null}

        {limited ? (
          <div className="ms-10 rounded-2xl border border-primary/30 bg-primary/5 px-3.5 py-2.5">
            <p className="text-[12.5px] font-semibold text-foreground">{t("chat.limit.title")}</p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{t("chat.limit.body")}</p>
          </div>
        ) : null}

        {messages.length === 0 && !pending ? (
          <div className="space-y-2 pt-2">
            {suggestions.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => send(t(key))}
                className="block w-full rounded-2xl border border-border bg-card px-3.5 py-2.5 text-start text-[12.5px] font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/5"
              >
                {t(key)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="border-t border-border/70 bg-card px-3 py-2"
      >
        <div className="flex items-end gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(limited ? "chat.limit.placeholder" : "chat.placeholder")}
            maxLength={500}
            disabled={limited}
            className="h-10 flex-1 rounded-full border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 sm:h-11"
          />
          <button
            type="submit"
            disabled={pending || limited || !input.trim()}
            aria-label={t("chat.send")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition disabled:opacity-40 sm:h-11 sm:w-11"
          >
            <Send className="h-4 w-4 rtl:-scale-x-100" />
          </button>
        </div>
        {!limited && typeof remaining === "number" ? (
          <p className="mt-1 px-2 text-[10.5px] font-medium text-primary">
            {t("chat.limit.remaining", { n: remaining })}
          </p>
        ) : null}
        <p className="mt-1 px-2 text-[10.5px] leading-relaxed text-muted-foreground">{t("chat.disclaimer")}</p>
      </form>
    </div>
  );
}