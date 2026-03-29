import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function LiveTranscript({ transcript }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (!listRef.current) {
      return;
    }

    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [transcript]);

  return (
    <section className="glass rounded-3xl p-5 shadow-glow">
      <h2 className="font-display text-2xl text-[var(--sky)]">Live Transcript</h2>
      <div ref={listRef} className="mt-4 max-h-[360px] space-y-3 overflow-auto pr-1">
        {transcript.length === 0 && (
          <p className="text-sm text-slate-400">Conversation will appear here in real-time...</p>
        )}
        {transcript.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: item.speaker === "customer" ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`rounded-2xl border p-3 ${
              item.speaker === "customer"
                ? "border-[var(--mint)]/40 bg-emerald-300/10"
                : "border-[var(--sky)]/40 bg-blue-300/10"
            }`}
          >
            <div className="mb-1 text-xs uppercase tracking-wide text-slate-300">
              {item.speaker} ({item.language})
            </div>
            <p className="text-sm leading-relaxed">{item.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
