import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { SHADOW_AVATAR } from "@/data/shadow";
import { cn } from "@/lib/utils";

export default function ChatBubble({ role, content }) {
  const isShadow = role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={cn("flex items-end gap-2", isShadow ? "justify-start" : "flex-row-reverse justify-start")}
    >
      {isShadow ? (
        <Image
          src={SHADOW_AVATAR}
          alt="Shadow"
          className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-secondary object-cover"
        />
      ) : null}
      <div
        className={cn(
          "max-w-[80%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-[13.5px] leading-relaxed",
          isShadow
            ? "rounded-es-lg border border-border/70 bg-card text-foreground"
            : "rounded-ee-lg bg-primary text-primary-foreground",
        )}
      >
        {content}
      </div>
    </motion.div>
  );
}