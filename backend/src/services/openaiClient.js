const OpenAI = require("openai");
const config = require("../config");

const client = config.openAI.apiKey
  ? new OpenAI({
      apiKey: config.openAI.apiKey,
      maxRetries: 2,
      timeout: 20000
    })
  : null;

function isOpenAIEnabled() {
  return Boolean(client);
}

module.exports = {
  client,
  isOpenAIEnabled
};
