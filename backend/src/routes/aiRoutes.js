const express = require("express");
const multer = require("multer");
const { speechToText } = require("../services/sttService");
const { translateText } = require("../services/translationService");
const { textToSpeech } = require("../services/ttsService");
const { detectIntent, buildSuggestions, buildSummary, simplifyConcept } = require("../services/intentService");
const { workflowTemplates } = require("../mock/demoData");
const { maskSensitiveData } = require("../utils/security");
const { supportedLanguages, normalizeLanguageCode, isSupportedLanguage } = require("../utils/languages");
const config = require("../config");

const router = express.Router();
const supportedAudioMimeTypes = new Set([
  "audio/webm",
  "audio/wav",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/ogg"
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (!supportedAudioMimeTypes.has(file.mimetype)) {
      return cb(new Error("Unsupported audio format"));
    }

    cb(null, true);
  }
});

async function processConversationTurn({
  customerText,
  customerLanguage,
  staffLanguage,
  optionalStaffReply
}) {
  const normalizedCustomerLanguage = normalizeLanguageCode(customerLanguage, "hi");
  const normalizedStaffLanguage = normalizeLanguageCode(staffLanguage, "en");

  const customerToStaff = await translateText({
    text: customerText,
    sourceLanguage: normalizedCustomerLanguage,
    targetLanguage: normalizedStaffLanguage
  });

  const intentResult = await detectIntent({
    text: customerToStaff,
    language: normalizedStaffLanguage
  });

  const suggestionsResult = await buildSuggestions({
    intent: intentResult.intent,
    emotion: intentResult.emotion,
    entities: intentResult.entities
  });

  const workflowSteps = workflowTemplates[intentResult.intent] || workflowTemplates.General_Query;
  const staffReply =
    optionalStaffReply ||
    suggestionsResult.suggestions?.[0] ||
    "Please share a little more detail so I can help accurately.";

  const staffToCustomer = await translateText({
    text: staffReply,
    sourceLanguage: normalizedStaffLanguage,
    targetLanguage: normalizedCustomerLanguage
  });

  const speech = await textToSpeech(staffToCustomer);

  return {
    customer: {
      originalText: maskSensitiveData(customerText),
      translatedForStaff: maskSensitiveData(customerToStaff),
      language: normalizedCustomerLanguage
    },
    staff: {
      language: normalizedStaffLanguage,
      reply: maskSensitiveData(staffReply)
    },
    customerReply: {
      text: maskSensitiveData(staffToCustomer),
      language: normalizedCustomerLanguage,
      speech
    },
    intent: {
      intent: intentResult.intent || "General_Query",
      confidence: intentResult.confidence || 0,
      emotion: intentResult.emotion || "neutral",
      entities: intentResult.entities || {}
    },
    suggestions: suggestionsResult.suggestions || [],
    behaviorTip: suggestionsResult.behaviorTip || "Use clear and respectful communication",
    workflowSteps,
    aiMode: config.openAI.apiKey ? "openai-live" : "fallback-demo"
  };
}

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "inclusive-banking-backend",
    aiMode: config.openAI.apiKey ? "openai-live" : "fallback-demo",
    supportedLanguages
  });
});

router.get("/supported-languages", (req, res) => {
  res.json({ supportedLanguages });
});

router.post("/speech-to-text", upload.single("audio"), async (req, res, next) => {
  try {
    const language = normalizeLanguageCode(req.body.language, "en");
    const result = await speechToText(req.file, language);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/translate", async (req, res, next) => {
  try {
    const { text, sourceLanguage, targetLanguage } = req.body;
    if (!text || !sourceLanguage || !targetLanguage) {
      return res.status(400).json({
        error: "ValidationError",
        message: "text, sourceLanguage, and targetLanguage are required"
      });
    }

    if (!isSupportedLanguage(sourceLanguage) || !isSupportedLanguage(targetLanguage)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "sourceLanguage and targetLanguage must be one of: en, hi, mr"
      });
    }

    const translatedText = await translateText({ text, sourceLanguage, targetLanguage });
    res.json({ translatedText: maskSensitiveData(translatedText) });
  } catch (error) {
    next(error);
  }
});

router.post("/process-intent", async (req, res, next) => {
  try {
    const { text, language = "en" } = req.body;
    if (!text) {
      return res.status(400).json({
        error: "ValidationError",
        message: "text is required"
      });
    }

    const normalizedLanguage = normalizeLanguageCode(language, "en");

    const intentResult = await detectIntent({ text, language: normalizedLanguage });
    const suggestionsResult = await buildSuggestions({
      intent: intentResult.intent,
      emotion: intentResult.emotion,
      entities: intentResult.entities
    });

    const workflowSteps = workflowTemplates[intentResult.intent] || workflowTemplates.General_Query;

    res.json({
      ...intentResult,
      entities: intentResult.entities || {},
      suggestions: suggestionsResult.suggestions || [],
      behaviorTip: suggestionsResult.behaviorTip || "Use clear, respectful communication",
      workflowSteps,
      language: normalizedLanguage,
      maskedInput: maskSensitiveData(text)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/generate-summary", async (req, res, next) => {
  try {
    const { transcript = [], customerLanguage = "hi" } = req.body;
    if (!Array.isArray(transcript)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "transcript must be an array"
      });
    }

    const normalizedCustomerLanguage = normalizeLanguageCode(customerLanguage, "hi");

    const summary = await buildSummary({ transcript, customerLanguage: normalizedCustomerLanguage });
    res.json({
      ...summary,
      englishSummary: maskSensitiveData(summary.englishSummary),
      customerSummary: maskSensitiveData(summary.customerSummary),
      customerLanguage: normalizedCustomerLanguage
    });
  } catch (error) {
    next(error);
  }
});

router.post("/text-to-speech", async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({
        error: "ValidationError",
        message: "text is required"
      });
    }

    const audio = await textToSpeech(maskSensitiveData(text));
    res.json(audio);
  } catch (error) {
    next(error);
  }
});

router.post("/simplify", async (req, res, next) => {
  try {
    const { concept, language = "en" } = req.body;
    if (!concept) {
      return res.status(400).json({
        error: "ValidationError",
        message: "concept is required"
      });
    }

    const normalizedLanguage = normalizeLanguageCode(language, "en");
    const simplified = await simplifyConcept({ concept, language: normalizedLanguage });
    res.json({ simplified: maskSensitiveData(simplified) });
  } catch (error) {
    next(error);
  }
});

router.post("/conversation-turn", async (req, res, next) => {
  try {
    const {
      customerText,
      customerLanguage = "hi",
      staffLanguage = "en",
      staffReply: optionalStaffReply
    } = req.body;

    if (!customerText) {
      return res.status(400).json({
        error: "ValidationError",
        message: "customerText is required"
      });
    }

    const result = await processConversationTurn({
      customerText,
      customerLanguage,
      staffLanguage,
      optionalStaffReply
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/conversation-turn-audio", upload.single("audio"), async (req, res, next) => {
  try {
    const customerLanguage = normalizeLanguageCode(req.body.customerLanguage, "hi");
    const staffLanguage = normalizeLanguageCode(req.body.staffLanguage, "en");
    const optionalStaffReply = req.body.staffReply;

    const stt = await speechToText(req.file, customerLanguage);

    const result = await processConversationTurn({
      customerText: stt.text,
      customerLanguage,
      staffLanguage,
      optionalStaffReply
    });

    res.json({
      stt,
      ...result
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
