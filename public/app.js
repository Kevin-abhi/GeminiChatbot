const chatWindow = document.getElementById('chatWindow');
const chatForm = document.getElementById('chatForm');
const inputMessage = document.getElementById('inputMessage');

let conversation = [{ role: 'system', content: 'You are a helpful assistant.' }];

function appendMessage(text, cls = 'bot') {
  const el = document.createElement('div');
  el.className = 'message ' + (cls === 'user' ? 'user' : 'bot');
  el.textContent = text;
  chatWindow.appendChild(el);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = inputMessage.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  inputMessage.value = '';

  conversation.push({ role: 'user', content: text });

  const loadingEl = document.createElement('div');
  loadingEl.className = 'message bot';
  loadingEl.textContent = '...';
  chatWindow.appendChild(loadingEl);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversation })
    });
    const data = await resp.json();
    loadingEl.remove();

    if (data.provider === 'openai' && data.raw) {
      const choice = data.raw.choices && data.raw.choices[0];
      const content = choice?.message?.content || choice?.text || 'No response';
      appendMessage(content, 'bot');
      conversation.push({ role: 'assistant', content });
      return;
    }
    if (data.raw && typeof data.raw === 'string') {
      appendMessage(data.raw, 'bot');
      conversation.push({ role: 'assistant', content: data.raw });
      return;
    }
    appendMessage(JSON.stringify(data), 'bot');
  } catch (err) {
    loadingEl.remove();
    appendMessage('Error: ' + (err.message || 'request failed'), 'bot');
  }
});

appendMessage('Hello! Ask me anything.', 'bot');