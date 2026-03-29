import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import VoicePanel from "../components/VoicePanel";
import LiveTranscript from "../components/LiveTranscript";
import SuggestionsSidebar from "../components/SuggestionsSidebar";
import WorkflowPanel from "../components/WorkflowPanel";
import ExtractionCard from "../components/ExtractionCard";
import { languageOptions as defaultLanguageOptions, starterPrompts } from "../data/mock";
import { conversationTurn, conversationTurnAudio, getSupportedLanguages, simplify } from "../services/api";

export default function HomePage() {
  const navigate = useNavigate();
  const [customerLanguage, setCustomerLanguage] = useState("hi");
  const [staffLanguage, setStaffLanguage] = useState("en");
  const [languageOptions, setLanguageOptions] = useState(defaultLanguageOptions);
  const [transcript, setTranscript] = useState([]);
  const [intentData, setIntentData] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [eli10Output, setEli10Output] = useState("EMI is like paying for a bicycle in small monthly pieces.");
  const [inlineError, setInlineError] = useState("");
  const lastCustomerTextRef = useRef("");

  const starterList = useMemo(() => starterPrompts[customerLanguage] || starterPrompts.hi, [customerLanguage]);

  useEffect(() => {
    async function loadLanguages() {
      try {
        const response = await getSupportedLanguages();
        const mapped = Object.entries(response.supportedLanguages || {}).map(([code, label]) => ({ code, label }));
        if (mapped.length > 0) {
          setLanguageOptions(mapped);
        }
      } catch (error) {
        setLanguageOptions(defaultLanguageOptions);
      }
    }

    loadLanguages();
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("idehack.liveConversation");
      if (!saved) {
        return;
      }

      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.transcript) && parsed.transcript.length > 0) {
        setTranscript(parsed.transcript);
      }
      if (parsed.customerLanguage) {
        setCustomerLanguage(parsed.customerLanguage);
      }
      if (parsed.staffLanguage) {
        setStaffLanguage(parsed.staffLanguage);
      }
    } catch (error) {
      // Ignore malformed session data.
    }
  }, []);

  useEffect(() => {
    window.sessionStorage.setItem(
      "idehack.liveConversation",
      JSON.stringify({ transcript, customerLanguage, staffLanguage })
    );
  }, [customerLanguage, staffLanguage, transcript]);

  async function playSpeech(speech) {
    if (!speech?.audioBase64) {
      return;
    }

    try {
      const source = `data:${speech.mimeType || "audio/mpeg"};base64,${speech.audioBase64}`;
      const audio = new Audio(source);
      await audio.play();
    } catch (error) {
      setInlineError("Voice reply generated, but auto-play was blocked by the browser.");
    }
  }

  async function refreshEli10(intent, entities) {
    const topEntity = Object.entries(entities || {})[0];
    const concept = topEntity ? `${intent}: ${topEntity[0]} ${topEntity[1]}` : intent || "KYC";

    try {
      const simplified = await simplify({ concept, language: staffLanguage });
      setEli10Output(simplified.simplified || "Simple explanation is unavailable right now.");
    } catch (error) {
      setEli10Output("Could not generate simple explanation right now.");
    }
  }

  async function applyTurnResult(result) {
    const customerOriginal = result.customer?.originalText || result.stt?.text || "";
    const translatedForStaff = result.customer?.translatedForStaff || "";
    const staffReply = result.staff?.reply || "";
    const customerReply = result.customerReply?.text || "";

    const nextLines = [];
    if (customerOriginal) {
      nextLines.push({
        id: crypto.randomUUID(),
        speaker: "customer",
        language: result.customer?.language || customerLanguage,
        text: customerOriginal
      });
      lastCustomerTextRef.current = customerOriginal;
    }

    if (translatedForStaff) {
      nextLines.push({
        id: crypto.randomUUID(),
        speaker: "system",
        language: result.staff?.language || staffLanguage,
        text: translatedForStaff
      });
    }

    if (staffReply) {
      nextLines.push({
        id: crypto.randomUUID(),
        speaker: "staff",
        language: result.staff?.language || staffLanguage,
        text: staffReply
      });
    }

    if (customerReply) {
      nextLines.push({
        id: crypto.randomUUID(),
        speaker: "system",
        language: result.customerReply?.language || customerLanguage,
        text: customerReply
      });
    }

    if (nextLines.length > 0) {
      setTranscript((prev) => [...prev, ...nextLines]);
    }

    const resolvedIntent = {
      intent: result.intent?.intent || "General_Query",
      confidence: result.intent?.confidence || 0,
      emotion: result.intent?.emotion || "neutral",
      entities: result.intent?.entities || {},
      suggestions: result.suggestions || [],
      behaviorTip: result.behaviorTip || "Use clear and respectful communication",
      workflowSteps: result.workflowSteps || []
    };

    setIntentData(resolvedIntent);
    if ((result.workflowSteps || []).length > 0) {
      setActiveStep((current) => Math.min(current + 1, result.workflowSteps.length - 1));
    }

    await playSpeech(result.customerReply?.speech);
    await refreshEli10(resolvedIntent.intent, resolvedIntent.entities);
  }

  async function handleTextTurn(text, options = {}) {
    if (!text || isProcessing) {
      return;
    }

    setIsProcessing(true);
    setInlineError("");

    try {
      const result = await conversationTurn({
        customerText: text,
        customerLanguage,
        staffLanguage,
        staffReply: options.staffReply
      });

      await applyTurnResult(result);
    } catch (error) {
      setInlineError(error.message || "Something went wrong while processing this turn.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleAudioTurn(audioBlob) {
    if (!audioBlob || isProcessing) {
      return;
    }

    setIsProcessing(true);
    setInlineError("");

    try {
      const result = await conversationTurnAudio({
        audioBlob,
        customerLanguage,
        staffLanguage
      });

      await applyTurnResult(result);
    } catch (error) {
      setInlineError(error.message || "Audio processing failed. Please retry.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleSuggestionSelect(staffReply) {
    if (!staffReply || isProcessing) {
      return;
    }

    const latestCustomerText = lastCustomerTextRef.current;
    if (!latestCustomerText) {
      setInlineError("Capture a customer message first, then apply a suggested reply.");
      return;
    }

    await handleTextTurn(latestCustomerText, { staffReply });
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 rounded-3xl border border-white/20 bg-slate-950/60 p-6 shadow-glow"
      >
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">AI Branch Assistant for Inclusive Banking</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-[var(--sand)] sm:text-5xl">
          Real-Time Multilingual <span className="text-[var(--mint)]">Banking Bridge</span>
        </h1>
        <p className="mt-3 max-w-4xl text-sm text-slate-300 sm:text-base">
          Voice-to-voice translation, intent intelligence, smart staff guidance, workflow navigation, emotion-aware
          responses, and bilingual summaries in one branch-ready console.
        </p>
      </motion.header>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <VoicePanel
            customerLanguage={customerLanguage}
            setCustomerLanguage={setCustomerLanguage}
            staffLanguage={staffLanguage}
            setStaffLanguage={setStaffLanguage}
            onSubmitText={handleTextTurn}
            onSubmitAudio={handleAudioTurn}
            starterList={starterList}
            languageOptions={languageOptions}
            isProcessing={isProcessing}
            setInlineError={setInlineError}
          />
          <WorkflowPanel steps={intentData?.workflowSteps || []} activeIndex={activeStep} />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <LiveTranscript transcript={transcript} />
          <ExtractionCard entities={intentData?.entities || {}} />
        </div>

        <div className="space-y-4 lg:col-span-3">
          <SuggestionsSidebar
            intentData={intentData}
            onSelectSuggestion={handleSuggestionSelect}
            isProcessing={isProcessing}
          />
          <section className="glass rounded-3xl p-5 shadow-glow">
            <h2 className="font-display text-2xl text-[var(--signal)]">Explain Like I am 10</h2>
            <p className="mt-3 text-sm text-slate-300">{eli10Output}</p>
          </section>
        </div>
      </section>

      {inlineError && (
        <div className="mt-4 rounded-2xl border border-red-300/40 bg-red-300/10 px-4 py-3 text-sm text-red-100">{inlineError}</div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => navigate("/summary", { state: { transcript, customerLanguage } })}
          className="rounded-2xl bg-[var(--mint)] px-6 py-3 font-semibold text-slate-900 transition hover:brightness-110"
        >
          Generate Final Summary
        </button>
      </div>
    </main>
  );
}
