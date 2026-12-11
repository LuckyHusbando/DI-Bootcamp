export default function FormSection({ title, children }) {
  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5">
      <h2 className="font-heading text-base text-foreground">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}