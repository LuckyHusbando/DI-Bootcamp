import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function CommitmentCard() {
  const { t } = useLanguage();

  return (
    <div className="mt-5 rounded-3xl border border-primary/25 bg-primary/[0.06] p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg text-foreground">
        <ShieldCheck className="h-4 w-4 text-primary" /> {t("commit.title")}
      </h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/75">{t("commit.body")}</p>
      <Link
        to="/chat"
        className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary"
      >
        {t("commit.ask")}
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
      </Link>
    </div>
  );
}