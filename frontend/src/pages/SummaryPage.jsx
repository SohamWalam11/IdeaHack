import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { generateSummary } from "../services/api";

export default function SummaryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [summary, setSummary] = useState({
    englishSummary: "",
    customerSummary: "",
    actionItems: []
  });

  const savedSession = (() => {
    try {
      const raw = window.sessionStorage.getItem("idehack.liveConversation");
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  })();

  const transcript = location.state?.transcript || savedSession?.transcript || [];
  const customerLanguage = location.state?.customerLanguage || savedSession?.customerLanguage || "hi";

  async function runSummaryGeneration() {
    setLoading(true);
    setErrorMessage("");

    if (!Array.isArray(transcript) || transcript.length === 0) {
      setSummary({
        englishSummary: "No conversation found.",
        customerSummary: "कोई बातचीत उपलब्ध नहीं है।",
        actionItems: []
      });
      setLoading(false);
      return;
    }

    try {
      const response = await generateSummary({ transcript, customerLanguage });
      setSummary(response);
    } catch (error) {
      setErrorMessage(error.message || "Unable to generate summary right now.");
      setSummary({
        englishSummary: "Unable to load summary.",
        customerSummary: "सारांश उपलब्ध नहीं है।",
        actionItems: []
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSummaryGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerLanguage, transcript]);

  const hasConversation = Array.isArray(transcript) && transcript.length > 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-6 shadow-glow"
      >
        <h1 className="font-display text-4xl text-[var(--mint)]">Conversation Summary</h1>
        {loading ? (
          <p className="mt-4 text-slate-300">Generating bilingual summary...</p>
        ) : !hasConversation ? (
          <div className="mt-6 rounded-2xl border border-white/20 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-200">No transcript found. Start a conversation first, then generate summary.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-white/20 bg-slate-950/70 p-4">
              <h2 className="text-sm uppercase tracking-wide text-slate-400">English Summary</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-100">{summary.englishSummary}</p>
            </article>

            <article className="rounded-2xl border border-white/20 bg-slate-950/70 p-4">
              <h2 className="text-sm uppercase tracking-wide text-slate-400">Customer Language Summary</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-100">{summary.customerSummary}</p>
            </article>
          </div>
        )}

        {!loading && errorMessage && (
          <div className="mt-4 rounded-2xl border border-red-300/40 bg-red-300/10 p-4 text-sm text-red-100">
            {errorMessage}
          </div>
        )}

        {!loading && hasConversation && (
          <div className="mt-6 rounded-2xl border border-orange-300/40 bg-orange-300/10 p-4">
            <h3 className="text-sm uppercase tracking-wide text-orange-200">Action Items</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-orange-50">
              {summary.actionItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={runSummaryGeneration}
            disabled={loading || !hasConversation}
            className="rounded-2xl border border-white/20 px-5 py-2.5 font-semibold text-slate-100 disabled:opacity-50"
          >
            Retry Summary
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-2xl bg-[var(--sky)] px-5 py-2.5 font-semibold text-slate-950"
          >
            Back to Live Console
          </button>
        </div>
      </motion.section>
    </main>
  );
}
