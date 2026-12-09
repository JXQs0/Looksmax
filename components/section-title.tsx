export function SectionTitle({
  kicker,
  title,
  description
}: {
  kicker: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-7">
      <p className="eyebrow mb-3">{kicker}</p>
      <h1 className="text-3xl sm:text-5xl font-bold tracking-[-.05em]">{title}</h1>
      {description && (
        <p className="muted mt-3 max-w-2xl leading-7">{description}</p>
      )}
    </div>
  );
}
