const config = {
  port: process.env.PORT || 8080,
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  openAI: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    whisperModel: process.env.WHISPER_MODEL || "whisper-1",
    ttsModel: process.env.TTS_MODEL || "gpt-4o-mini-tts",
    ttsVoice: process.env.TTS_VOICE || "alloy"
  }
};

module.exports = config;
