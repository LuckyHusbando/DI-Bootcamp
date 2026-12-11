import { motion, useMotionValue, useTransform } from "framer-motion";
import { Heart, X } from "lucide-react";
import PetCard from "@/components/PetCard";
import { useLanguage } from "@/lib/i18n";

export default function SwipeCard({ pet, onDecide, direction, isTop }) {
  const { t } = useLanguage();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-280, 280], [-13, 13]);
  const likeOpacity = useTransform(x, [24, 110], [0, 1]);
  const passOpacity = useTransform(x, [-24, -110], [0, 1]);

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 110) onDecide("like");
    else if (info.offset.x < -110) onDecide("pass");
  };

  return (
    <motion.div
      style={isTop ? { x, rotate } : undefined}
      drag={isTop ? "x" : false}
      dragElastic={0.7}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={isTop ? handleDragEnd : undefined}
      initial={false}
      exit={{
        x: direction === "like" ? 460 : -460,
        rotate: direction === "like" ? 16 : -16,
        opacity: 0,
        transition: { duration: 0.3, ease: "easeOut" },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className={`absolute inset-0 ${isTop ? "z-10 cursor-grab active:cursor-grabbing" : "z-0"}`}
    >
      <PetCard pet={pet} />
      {isTop ? (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="pointer-events-none absolute left-5 top-16 flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent-foreground shadow-lg"
          >
            <Heart className="h-3.5 w-3.5" fill="currentColor" /> {t("deck.like")}
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute right-5 top-16 flex items-center gap-1.5 rounded-full bg-foreground/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-background shadow-lg"
          >
            <X className="h-3.5 w-3.5" /> {t("deck.pass")}
          </motion.div>
        </>
      ) : null}
    </motion.div>
  );
}