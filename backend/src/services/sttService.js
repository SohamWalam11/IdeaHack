const { client: openai } = require("./openaiClient");
const config = require("../config");
const { toFile } = require("openai/uploads");

function normalizeAudioUpload(file) {
  if (!file || !file.buffer) {
    throw new Error("Audio file is required");
  }

  const mimeType = file.mimetype || "audio/webm";
  const extension = mimeType.includes("wav")
    ? "wav"
    : mimeType.includes("mp3") || mimeType.includes("mpeg")
      ? "mp3"
      : "webm";

  return {
    filename: file.originalname || `voice-input.${extension}`,
    mimeType
  };
}

async function speechToText(file, language = "en") {
  const { filename, mimeType } = normalizeAudioUpload(file);

  if (!openai) {
    return {
      text: "मुझे नया सेविंग अकाउंट खोलना है",
      language,
      mode: "fallback-demo"
    };
  }

  try {
    const openAIFile = await toFile(file.buffer, filename, {
      type: mimeType
    });

    const transcription = await openai.audio.transcriptions.create({
      file: openAIFile,
      model: config.openAI.whisperModel,
      language
    });

    return {
      text: transcription.text,
      language,
      mode: "openai-live"
    };
  } catch (error) {
    return {
      text: "कृपया अपना अनुरोध दोबारा बोलें",
      language,
      mode: "fallback-demo"
    };
  }
}

module.exports = {
  speechToText
};
