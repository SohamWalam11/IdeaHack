const { client: openai } = require("./openaiClient");
const config = require("../config");

async function textToSpeech(text) {
  if (!openai) {
    return {
      mimeType: "audio/mpeg",
      audioBase64: Buffer.from("mock-audio").toString("base64"),
      mode: "fallback-demo"
    };
  }

  try {
    const audio = await openai.audio.speech.create({
      model: config.openAI.ttsModel,
      voice: config.openAI.ttsVoice,
      input: text
    });

    const buffer = Buffer.from(await audio.arrayBuffer());

    return {
      mimeType: "audio/mpeg",
      audioBase64: buffer.toString("base64"),
      mode: "openai-live"
    };
  } catch (error) {
    return {
      mimeType: "audio/mpeg",
      audioBase64: Buffer.from("mock-audio").toString("base64"),
      mode: "fallback-demo"
    };
  }
}

module.exports = {
  textToSpeech
};
