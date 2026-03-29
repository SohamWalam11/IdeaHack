import { Brain, Frown, Smile, Meh } from "lucide-react";

const emotionMeta = {
  confused: { icon: Meh, label: "Confused", style: "text-amber-300" },
  angry: { icon: Frown, label: "Angry", style: "text-red-300" },
  happy: { icon: Smile, label: "Happy", style: "text-emerald-300" },
  neutral: { icon: Brain, label: "Neutral", style: "text-slate-300" }
};

export default function SuggestionsSidebar({ intentData, onSelectSuggestion, isProcessing }) {
  const emotion = intentData?.emotion || "neutral";
  const EmotionIcon = emotionMeta[emotion]?.icon || Brain;

  return (
    <aside className="glass rounded-3xl p-5 shadow-glow">
      <h2 className="font-display text-2xl text-[var(--mint)]">AI Copilot</h2>
      <div className="mt-4 rounded-2xl border border-white/20 bg-slate-950/60 p-4">
        <p className="text-xs uppercase tracking-wide text-slate-400">Intent</p>
        <p className="mt-1 text-lg font-semibold">{intentData?.intent || "Waiting..."}</p>
        <p className="text-xs text-slate-400">
          Confidence: {intentData?.confidence ? (intentData.confidence * 100).toFixed(0) : "0"}%
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-white/20 bg-slate-950/60 p-4">
        <div className="flex items-center gap-2 text-sm">
          <EmotionIcon size={16} className={emotionMeta[emotion]?.style} />
          Emotion: {emotionMeta[emotion]?.label}
        </div>
        <p className="mt-2 text-sm text-slate-300">{intentData?.behaviorTip || "Behavior tips will appear here"}</p>
      </div>

      <div className="mt-4 space-y-2">
        {(intentData?.suggestions || []).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelectSuggestion(item)}
            disabled={isProcessing}
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-left text-sm transition hover:border-[var(--sky)]/50 disabled:opacity-60"
          >
            {item}
          </button>
        ))}
      </div>
    </aside>
  );
}
