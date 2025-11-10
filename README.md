# Gemini Chatbot (Example)

This is a minimal chatbot web app with an Express backend that proxies requests to an LLM (OpenAI by default).

## Setup
1. Copy `.env.example` to `.env` and set your API keys.
2. Run `npm install`.
3. Start with `npm start` and open http://localhost:5173.

## Switching to Gemini
Set `LLM_PROVIDER=gemini` and `GEMINI_API_KEY` in `.env`, and edit `server.js` to match Gemini API endpoint.
