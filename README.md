# AI Branch Assistant for Inclusive Banking

Production-ready hackathon project with real-time multilingual banking assistance.

## Step 1: Architecture

Flow:

Customer Voice -> STT -> Translation -> Intent + Suggestions + Extraction -> Staff Guidance -> Translate Back -> TTS -> Bilingual Summary

### Modules
- Frontend console: live transcript, suggestions, workflow, extraction, summary
- Backend APIs: speech, translation, intent intelligence, summary, TTS
- AI layer: OpenAI prompts tuned for banking domain terms and structured JSON
- Security layer: Aadhaar/PAN masking
- Fallback layer: cached translations and mock-safe responses

## Step 2: Folder Structure

```text
IdeHack/
  backend/
    src/
      mock/
      routes/
      services/
      utils/
      config.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      components/
      data/
      pages/
      services/
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
    tailwind.config.js
    vite.config.js
  docs/
    ai-prompts.md
    demo-script.md
  README.md
```

## Step 3: Backend APIs

Base URL: `http://localhost:8080/api`

- `POST /speech-to-text` (form-data: audio, language)
- `POST /translate` body: `{ text, sourceLanguage, targetLanguage }`
- `POST /process-intent` body: `{ text, language }`
- `POST /generate-summary` body: `{ transcript, customerLanguage }`
- `POST /text-to-speech` body: `{ text }`
- `POST /simplify` body: `{ concept, language }`
- `POST /conversation-turn` body: `{ customerText, customerLanguage, staffLanguage, staffReply? }`
- `POST /conversation-turn-audio` form-data: `audio`, `customerLanguage`, `staffLanguage`, `staffReply?`
- `GET /supported-languages`

## Step 4: Frontend Pages

- Home: Live conversation UI and assistant console
- Summary: bilingual summary with action items

## Step 5: AI Prompts

Optimized prompt pack available in `docs/ai-prompts.md`.

## Step 6: Demo Flow

Script and sample bilingual conversation available in `docs/demo-script.md`.

## Run Locally

### 1) Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2) Environment setup

```bash
cd backend
cp .env.example .env
# Add OPENAI_API_KEY
```

### 3) Start backend and frontend

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

## Hackathon Notes

- Works even without API key using mock/fallback behavior for demo continuity.
- API key enables true STT, translation, intent reasoning, summary, and TTS.
- Designed for speed: modular files, clear prompts, and easy extensibility for more languages.
