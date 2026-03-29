import { CheckCircle2, CircleDot } from "lucide-react";

export default function WorkflowPanel({ steps, activeIndex }) {
  return (
    <section className="glass rounded-3xl p-5 shadow-glow">
      <h2 className="font-display text-2xl text-[var(--signal)]">Process Navigator</h2>
      <div className="mt-4 space-y-3">
        {steps.length === 0 && <p className="text-sm text-slate-400">Workflow steps will update after intent detection.</p>}
        {steps.map((step, index) => {
          const complete = index < activeIndex;
          const active = index === activeIndex;

          return (
            <div
              key={step}
              className={`flex items-start gap-3 rounded-2xl border p-3 ${
                complete
                  ? "border-emerald-300/50 bg-emerald-300/10"
                  : active
                    ? "border-orange-300/60 bg-orange-300/10"
                    : "border-white/15 bg-white/5"
              }`}
            >
              {complete ? <CheckCircle2 size={18} /> : <CircleDot size={18} className={active ? "animate-pulse" : ""} />}
              <p className="text-sm">{step}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
