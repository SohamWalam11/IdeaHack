import { useEffect, useRef, useState } from "react";
import { Mic, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function VoicePanel({
  customerLanguage,
  setCustomerLanguage,
  staffLanguage,
  setStaffLanguage,
  onSubmitText,
  onSubmitAudio,
  starterList,
  languageOptions,
  isProcessing,
  setInlineError
}) {
  const [draftText, setDraftText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  async function startRecording() {
    if (isProcessing) {
      return;
    }

    try {
      setInlineError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        if (audioBlob.size > 0) {
          await onSubmitAudio(audioBlob);
        } else {
          setInlineError("No audio captured. Please try speaking again.");
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      setInlineError("Microphone access is blocked. Please allow mic permission.");
    }
  }

  async function stopRecording() {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
      return;
    }

    mediaRecorderRef.current.stop();
    setIsRecording(false);
  }

  async function handlePrimaryButton() {
    if (isRecording) {
      await stopRecording();
      return;
    }

    await startRecording();
  }

  async function handleSubmitText() {
    const text = draftText.trim();
    if (!text || isProcessing || isRecording) {
      return;
    }

    setDraftText("");
    await onSubmitText(text);
  }

  function getLanguageLabel(code) {
    return languageOptions.find((option) => option.code === code)?.label || code;
  }

  return (
    <motion.section
      className="glass rounded-3xl p-5 shadow-glow"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl text-[var(--mint)]">Voice Bridge</h2>
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span className="pulse-dot" />
          Live Processing
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Customer Language</span>
          <select
            value={customerLanguage}
            onChange={(event) => setCustomerLanguage(event.target.value)}
            className="w-full rounded-xl border border-white/20 bg-slate-900/80 px-3 py-2"
            disabled={isProcessing || isRecording}
          >
            {languageOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-slate-300">Staff Language</span>
          <select
            value={staffLanguage}
            onChange={(event) => setStaffLanguage(event.target.value)}
            className="w-full rounded-xl border border-white/20 bg-slate-900/80 px-3 py-2"
            disabled={isProcessing || isRecording}
          >
            {languageOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-3">
        <label className="mb-2 block text-xs uppercase tracking-wide text-slate-400">Customer Message</label>
        <div className="flex gap-2">
          <input
            value={draftText}
            onChange={(event) => setDraftText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleSubmitText();
              }
            }}
            placeholder={`Type in ${getLanguageLabel(customerLanguage)}...`}
            className="w-full rounded-xl border border-white/20 bg-slate-900/80 px-3 py-2 text-sm"
            disabled={isProcessing || isRecording}
          />
          <button
            type="button"
            onClick={handleSubmitText}
            disabled={isProcessing || isRecording || !draftText.trim()}
            className="rounded-xl border border-white/20 px-4 py-2 text-sm hover:border-[var(--mint)] hover:text-[var(--mint)] disabled:opacity-60"
          >
            Send
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {starterList.map((phrase) => (
          <button
            key={phrase}
            onClick={() => onSubmitText(phrase)}
            disabled={isProcessing || isRecording}
            className="rounded-full border border-white/20 px-3 py-1 text-sm hover:border-[var(--mint)] hover:text-[var(--mint)]"
          >
            {phrase}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handlePrimaryButton}
        disabled={isProcessing}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--signal)] px-5 py-3 font-semibold text-white disabled:opacity-60"
      >
        {isProcessing ? <Sparkles className="animate-spin" size={18} /> : <Mic size={18} />}
        {isProcessing ? "Processing..." : isRecording ? "Stop Recording" : "Record Voice Input"}
      </button>
    </motion.section>
  );
}
