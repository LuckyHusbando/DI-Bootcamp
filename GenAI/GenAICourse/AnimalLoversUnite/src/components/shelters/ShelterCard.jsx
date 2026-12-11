import { CalendarDays, Clock, ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const KIND_STYLES = {
  municipal: "bg-secondary text-secondary-foreground",
  rescue: "bg-accent/15 text-accent",
  volunteer: "bg-primary/12 text-primary",
};

// One organisation: who they are, where to go, and a direct way to reach them.
export default function ShelterCard({ shelter }) {
  const { t, tr } = useLanguage();

  const digits = (value) => (value ?? "").replace(/[^\d+]/g, "");
  const name = tr(shelter, "name");
  const address = tr(shelter, "address");
  const hours = tr(shelter, "hours");
  const adoption = tr(shelter, "adoption");

  return (
    <article className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${
            KIND_STYLES[shelter.kind] ?? KIND_STYLES.rescue
          }`}
        >
          {t(`shelters.kind.${shelter.kind ?? "rescue"}`)}
        </span>
      </div>

      <h2 className="mt-2 font-heading text-xl leading-snug text-foreground sm:text-2xl">{name}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tr(shelter, "about")}</p>

      <div className="mt-3 space-y-1.5 text-sm">
        {address ? <Row Icon={MapPin} text={address} /> : null}
        {hours ? <Row Icon={Clock} text={hours} /> : null}
        {adoption ? <Row Icon={CalendarDays} text={adoption} /> : null}
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        {shelter.phone ? (
          <a
            href={`tel:${digits(shelter.phone)}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Phone className="h-3.5 w-3.5" /> {shelter.phone}
          </a>
        ) : null}

        {shelter.clinic_phone ? (
          <a
            href={`tel:${digits(shelter.clinic_phone)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-secondary"
          >
            <Phone className="h-3.5 w-3.5" /> {t("shelters.clinicPhone")}: {shelter.clinic_phone}
          </a>
        ) : null}

        {shelter.whatsapp ? (
          <a
            href={`https://wa.me/${digits(shelter.whatsapp)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-accent-foreground transition hover:bg-accent/90"
          >
            <MessageCircle className="h-3.5 w-3.5" /> {t("shelters.whatsapp")}
          </a>
        ) : null}

        {shelter.email ? (
          <a
            href={`mailto:${shelter.email}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-secondary"
          >
            <Mail className="h-3.5 w-3.5" /> {t("shelters.email")}
          </a>
        ) : null}

        {shelter.website ? (
          <a
            href={shelter.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-secondary"
          >
            <Globe className="h-3.5 w-3.5" /> {t("shelters.website")}
          </a>
        ) : null}
      </div>

      {shelter.facebook || shelter.instagram ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11.5px] font-semibold">
          {shelter.facebook ? (
            <a
              href={shelter.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground transition hover:text-foreground"
            >
              <ExternalLink className="h-3 w-3" /> Facebook
            </a>
          ) : null}
          {shelter.instagram ? (
            <a
              href={shelter.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground transition hover:text-foreground"
            >
              <ExternalLink className="h-3 w-3" /> Instagram
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function Row({ Icon, text }) {
  return (
    <p className="flex items-start gap-1.5 leading-relaxed text-foreground/85">
      <Icon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <span>{text}</span>
    </p>
  );
}