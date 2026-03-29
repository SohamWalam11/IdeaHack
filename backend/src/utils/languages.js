const supportedLanguages = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi"
};

function normalizeLanguageCode(code, fallback = "en") {
  const normalized = String(code || "").trim().toLowerCase();
  return supportedLanguages[normalized] ? normalized : fallback;
}

function isSupportedLanguage(code) {
  const normalized = String(code || "").trim().toLowerCase();
  return Boolean(supportedLanguages[normalized]);
}

module.exports = {
  supportedLanguages,
  normalizeLanguageCode,
  isSupportedLanguage
};