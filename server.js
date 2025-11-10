require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/chat', async (req, res) => {
  const provider = (process.env.LLM_PROVIDER || 'openai').toLowerCase();
  try {
    const { messages, model } = req.body;
    if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'messages array is required' });

    if (provider === 'openai') {
      const result = await callOpenAI(messages, model);
      return res.json(result);
    }
    if (provider === 'gemini') {
      const result = await callGemini(messages, model);
      return res.json(result);
    }
    return res.status(400).json({ error: 'Unsupported LLM_PROVIDER' });
  } catch (err) {
    console.error(err?.response?.data || err.message || err);
    return res.status(500).json({ error: 'LLM call failed', details: err?.response?.data || err.message });
  }
});

async function callOpenAI(messages, model = 'gpt-4o-mini') {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not set in .env');

  const url = 'https://api.openai.com/v1/chat/completions';
  const payload = { model, messages: messages.map(m => ({ role: m.role, content: m.content })) };

  const resp = await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  return { provider: 'openai', raw: resp.data, choices: resp.data.choices };
}

async function callGemini(messages, model = 'gemini-1.5') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set in .env');

  const url = 'https://gemini.example.com/v1/generate';
  const payload = { model, messages };
  const resp = await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  return { provider: 'gemini', raw: resp.data };
}

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));