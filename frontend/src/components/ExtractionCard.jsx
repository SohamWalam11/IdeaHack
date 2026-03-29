export default function ExtractionCard({ entities }) {
  const keys = Object.keys(entities || {});

  return (
    <section className="glass rounded-3xl p-5 shadow-glow">
      <h2 className="font-display text-2xl text-[var(--sky)]">Auto Data Extraction</h2>
      {keys.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No entities detected yet.</p>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {keys.map((key) => (
            <div key={key} className="rounded-xl border border-white/15 bg-white/5 p-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">{key}</p>
              <p className="mt-1 font-semibold">{String(entities[key])}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
