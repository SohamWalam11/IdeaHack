const translationCache = new Map();

function buildKey(text, sourceLanguage, targetLanguage) {
  return `${sourceLanguage}:${targetLanguage}:${text}`;
}

function getCachedTranslation(text, sourceLanguage, targetLanguage) {
  return translationCache.get(buildKey(text, sourceLanguage, targetLanguage));
}

function setCachedTranslation(text, sourceLanguage, targetLanguage, translatedText) {
  translationCache.set(buildKey(text, sourceLanguage, targetLanguage), translatedText);
}

module.exports = {
  getCachedTranslation,
  setCachedTranslation
};
