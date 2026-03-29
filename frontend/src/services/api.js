const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080/api";

async function postJson(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }

  return response.json();
}

async function postForm(path, formData) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }

  return response.json();
}

export async function getSupportedLanguages() {
  const response = await fetch(`${API_BASE}/supported-languages`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }

  return response.json();
}

export async function translateText(payload) {
  return postJson("/translate", payload);
}

export async function processIntent(payload) {
  return postJson("/process-intent", payload);
}

export async function generateSummary(payload) {
  return postJson("/generate-summary", payload);
}

export async function textToSpeech(payload) {
  return postJson("/text-to-speech", payload);
}

export async function simplify(payload) {
  return postJson("/simplify", payload);
}

export async function conversationTurn(payload) {
  return postJson("/conversation-turn", payload);
}

export async function conversationTurnAudio({ audioBlob, customerLanguage, staffLanguage, staffReply }) {
  const formData = new FormData();
  formData.append("audio", audioBlob, "voice-input.webm");
  formData.append("customerLanguage", customerLanguage);
  formData.append("staffLanguage", staffLanguage);

  if (staffReply) {
    formData.append("staffReply", staffReply);
  }

  return postForm("/conversation-turn-audio", formData);
}
