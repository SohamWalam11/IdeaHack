const { client: openai } = require("./openaiClient");
const config = require("../config");
const { intentPrompt, suggestionsPrompt, summaryPrompt, simplifyPrompt } = require("./prompts");

function safeParseJSON(content, fallback) {
  try {
    return JSON.parse(content);
  } catch (error) {
    try {
      const cleaned = (content || "").replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      return JSON.parse(cleaned);
    } catch (innerError) {
      return fallback;
    }
  }
}

async function detectIntent({ text, language }) {
  if (!openai) {
    return {
      intent: "Loan_Inquiry",
      confidence: 0.84,
      emotion: "confused",
      entities: {
        amount: "1500000",
        purpose: "home purchase"
      },
      language
    };
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openAI.model,
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        { role: "system", content: intentPrompt },
        { role: "user", content: JSON.stringify({ text, language }) }
      ]
    });

    return safeParseJSON(response.choices[0].message.content, {
      intent: "General_Query",
      confidence: 0.5,
      emotion: "neutral",
      entities: {}
    });
  } catch (error) {
    return {
      intent: "General_Query",
      confidence: 0.45,
      emotion: "neutral",
      entities: {}
    };
  }
}

async function buildSuggestions({ intent, emotion, entities }) {
  if (!openai) {
    return {
      suggestions: [
        "Ask for Aadhaar and PAN",
        "Confirm monthly income and tenure",
        "Show EMI slab options"
      ],
      behaviorTip: emotion === "angry" ? "Acknowledge concern and keep tone calm" : "Use clear short sentences"
    };
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openAI.model,
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        { role: "system", content: suggestionsPrompt },
        { role: "user", content: JSON.stringify({ intent, emotion, entities }) }
      ]
    });

    return safeParseJSON(response.choices[0].message.content, {
      suggestions: [],
      behaviorTip: "Stay helpful and precise"
    });
  } catch (error) {
    return {
      suggestions: [
        "Confirm customer need in one sentence",
        "Collect mandatory KYC details",
        "Offer the most relevant next branch step"
      ],
      behaviorTip: emotion === "angry" ? "Acknowledge concern and respond calmly" : "Use short and simple sentences"
    };
  }
}

async function buildSummary({ transcript, customerLanguage }) {
  if (!openai) {
    return {
      englishSummary:
        "Customer asked for a home loan with lower EMI. Staff requested income and tenure details. Next action is KYC verification.",
      customerSummary:
        "ग्राहक ने कम EMI वाले होम लोन के बारे में पूछा। स्टाफ ने आय और अवधि की जानकारी मांगी। अगला कदम KYC सत्यापन है।",
      actionItems: ["Collect income proof", "Collect Aadhaar/PAN", "Run eligibility check"]
    };
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openAI.model,
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        { role: "system", content: summaryPrompt },
        { role: "user", content: JSON.stringify({ transcript, customerLanguage }) }
      ]
    });

    return safeParseJSON(response.choices[0].message.content, {
      englishSummary: "Summary unavailable",
      customerSummary: "Summary unavailable",
      actionItems: []
    });
  } catch (error) {
    return {
      englishSummary: "Summary generation is temporarily unavailable. Please review transcript manually.",
      customerSummary: "सारांश अभी उपलब्ध नहीं है। कृपया बातचीत का रिकॉर्ड देखें।",
      actionItems: ["Verify transcript", "Collect pending documents", "Confirm next branch action"]
    };
  }
}

async function simplifyConcept({ concept, language }) {
  if (!openai) {
    return "EMI means you pay a big loan in small monthly pieces, like sharing a big cake into slices.";
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openAI.model,
      temperature: 0.2,
      messages: [
        { role: "system", content: simplifyPrompt },
        { role: "user", content: JSON.stringify({ concept, language }) }
      ]
    });

    return response.choices[0].message.content;
  } catch (error) {
    return "This concept can be understood step by step in simple language. Please explain the amount, time period, and monthly payment first.";
  }
}

module.exports = {
  detectIntent,
  buildSuggestions,
  buildSummary,
  simplifyConcept
};
