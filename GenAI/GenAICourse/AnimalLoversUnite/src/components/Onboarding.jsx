import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PawPrint } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useExperience } from "@/lib/experience";

// A blocked storage API must not stop onboarding from working.
const has = (key) => {
  try {
    return Boolean(window.localStorage.getItem(key));
  } catch {
    return false;
  }
};

const levels = [
  { value: "new", key: "exp.new", desc: "exp.new.desc" },
  { value: "some", key: "exp.some", desc: "exp.some.desc" },
  { value: "pro", key: "exp.pro", desc: "exp.pro.desc" },
];

export default function Onboarding() {
  const { lang, setLang, isReady, t } = useLanguage();
  const { setLevel, isReady: expReady } = useExperience();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("lang");

  useEffect(() => {
    if (!isReady || !expReady) return;
    const hasLang = has("alu.lang");
    const hasExp = has("alu.experience");
    if (!hasLang) {
      setStep("lang");
      setOpen(true);
    } else if (!hasExp) {
      setStep("exp");
      setOpen(true);
    }
  }, [isReady, expReady]);

  const chooseLang = (code) => {
    setLang(code);
    if (has("alu.experience")) setOpen(false);
    else setStep("exp");
  };

  const chooseLevel = (value) => {
    setLevel(value);
    setOpen(false);
  };

  const skip = () => {
    setLevel("all");
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-background/95 px-4 py-6 backdrop-blur-md sm:px-5 sm:py-8"
        >
          <motion.div
            key={step}
            initial={{ y: 22, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="w-full max-w-md rounded-[32px] border border-border/70 bg-card p-6 shadow-[0_30px_80px_-40px_rgba(74,48,30,0.5)] sm:p-8"
          >
            <div className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <PawPrint className="h-7 w-7" strokeWidth={1.8} />
              </span>
              <h1 className="mt-4 font-heading text-[22px] leading-tight text-foreground sm:mt-5 sm:text-[26px]">
                {t(step === "lang" ? "welcome.title" : "onb.exp.title")}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t(step === "lang" ? "welcome.body" : "onb.exp.body")}
              </p>
            </div>

            {step === "lang" ? (
              <>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7">
                  {[
                    { code: "en", label: t("welcome.en") },
                    { code: "he", label: t("welcome.he") },
                  ].map(({ code, label }) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => chooseLang(code)}
                      className={`rounded-2xl border px-4 py-4 text-base font-semibold transition sm:py-5 ${
                        lang === code
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:border-primary/50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-center text-xs text-muted-foreground">{t("welcome.note")}</p>
              </>
            ) : (
              <>
                <div className="mt-4 space-y-2 sm:mt-6 sm:space-y-2.5">
                  {levels.map(({ value, key, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => chooseLevel(value)}
                      className="group w-full rounded-2xl border border-border bg-background px-4 py-3 text-start transition hover:border-primary hover:bg-primary/5 sm:py-3.5"
                    >
                      <span className="block text-sm font-semibold text-foreground">{t(key)}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{t(desc)}</span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={skip} className="mt-4 w-full text-center text-xs font-semibold text-muted-foreground underline-offset-4 hover:underline">
                  {t("onb.skip")}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}