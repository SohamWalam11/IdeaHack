const { client: openai } = require("./openaiClient");
const config = require("../config");
const { getCachedTranslation, setCachedTranslation } = require("../utils/cache");

const fallbackDictionary = {
  "मुझे होम लोन चाहिए": "I need a home loan",
  "ईएमआई": "EMI",
  "कृपया आधार दीजिए": "Please share Aadhaar"
};

async function translateText({ text, sourceLanguage, targetLanguage }) {
  if (!text) {
    return "";
  }

  const cached = getCachedTranslation(text, sourceLanguage, targetLanguage);
  if (cached) {
    return cached;
  }

  if (!openai) {
    const fallback = fallbackDictionary[text] || `[${targetLanguage}] ${text}`;
    setCachedTranslation(text, sourceLanguage, targetLanguage, fallback);
    return fallback;
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openAI.model,
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You are a banking-grade translator. Preserve terms like KYC, FD, EMI, Aadhaar, PAN, savings account. Return JSON with key translatedText only."
        },
        {
          role: "user",
          content: JSON.stringify({ text, sourceLanguage, targetLanguage })
        }
      ]
    });

    const content = response.choices[0].message.content || "{}";
    let parsed = {};

    try {
      parsed = JSON.parse(content);
    } catch (error) {
      parsed = { translatedText: text };
    }

    const translatedText = parsed.translatedText || text;
    setCachedTranslation(text, sourceLanguage, targetLanguage, translatedText);
    return translatedText;
  } catch (error) {
    const fallback = fallbackDictionary[text] || `[${targetLanguage}] ${text}`;
    setCachedTranslation(text, sourceLanguage, targetLanguage, fallback);
    return fallback;
  }
}

module.exports = {
  translateText
};
