export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <article className="legal">
          <p className="eyebrow">Документ</p>
          <h1 className="h2">{title}</h1>
          <p className="muted">Редакція від {updated}</p>
          {children}
        </article>
      </div>
    </section>
  );
}
