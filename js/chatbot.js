// js/chatbot.js - PickBot Chatbot Behavior
(function () {
  'use strict';

  function select(id) { return document.getElementById(id); }
  function create(elementTag, className, text) {
    const node = document.createElement(elementTag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  // Centralized avatar source with graceful fallbacks
  const BOT_AVATAR_PRIMARY = 'images/PickBot1.png';
  const BOT_AVATAR_FALLBACKS = [
    'images/PickbotTrans.png',
    'images/newpickbotttt.png',
    'images/ogbot.png'
  ];

  function createBotAvatarImg() {
    const avatar = create('img', 'pickbot-bot-avatar');
    const candidates = [BOT_AVATAR_PRIMARY, ...BOT_AVATAR_FALLBACKS];
    let index = 0;
    avatar.alt = 'PickBot';
    function tryNext() {
      avatar.src = candidates[index];
    }
    avatar.addEventListener('error', () => {
      if (index < candidates.length - 1) {
        index += 1;
        tryNext();
      }
    });
    tryNext();
    return avatar;
  }

  function appendMessage(container, role, text) {
    const message = create('div', `pickbot-message ${role}`);

    if (role === 'bot') {
      message.appendChild(createBotAvatarImg());
    }

    const bubble = create('div', 'pickbot-message-content', text);
    message.appendChild(bubble);
    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
  }

  function appendTyping(container) {
    const wrapper = create('div', 'pickbot-message bot');
    wrapper.appendChild(createBotAvatarImg());

    const bubble = create('div', 'pickbot-message-content');
    const dots = create('div', 'pickbot-typing');
    dots.innerHTML = '<span></span><span></span><span></span>';
    bubble.appendChild(dots);
    wrapper.appendChild(bubble);

    container.appendChild(wrapper);
    container.scrollTop = container.scrollHeight;
    return wrapper;
  }

  function sanitize(input) {
    return (input || '').replace(/[\u0000-\u001F]/g, '').trim();
  }

  // Rule-based, user-facing fallback (no tech/internal details)
  function getRuleReply(userText) {
    const text = (userText || '').toLowerCase();

    // Greetings / identity
    if (/(\bhello\b|\bhi\b|\bhey\b|\bwho are you\b|\bwhat are you\b)/.test(text)) {
      return "Hey! I'm PickBot, your friendly TechTunes assistant. Ask me about guitars, practice tips, or using features like the tuner and profile.";
    }

    // Music and app help
    if (/(tuner|tune|pitch|string|microphone|mic)/.test(text)) {
      return 'Open the Tuner, pluck a string, and watch the meter. If using your mic, allow microphone access and tune until the needle centers.';
    }
    if (/(chord|chords|strum|strumming|rhythm|pattern)/.test(text)) {
      return 'Start with downstrokes on a metronome at 60–80 BPM, then add simple DDU UDU. Practice 5–10 minutes daily per chord switch.';
    }
    if (/(scale|scales|pentatonic|major|minor)/.test(text)) {
      return 'Learn the minor pentatonic in A (5th fret). Use alternate picking, 10 minutes daily, then improvise over a backing track.';
    }
    if (/(beginner|start|how to learn|where to start)/.test(text)) {
      return 'Begin with 10–15 minutes a day: tune up, practice 3–4 open chords (G, C, D, Em), and strum along with a slow song you love.';
    }
    if (/(practice|routine|schedule|habit)/.test(text)) {
      return 'Good routine: 3 min tune-up, 5 min chords, 5 min strumming, 5 min song riff. Keep sessions short but consistent.';
    }
    if (/(gear|guitar|acoustic|electric|strings|pick)/.test(text)) {
      return 'For beginners: light gauge strings (.009–.010 electric, .010–.011 acoustic), a medium pick, and comfortable action. Comfort beats brand.';
    }
    if (/(profile|avatar|picture|customize|pfp|photo)/.test(text)) {
      return 'You can build a custom avatar and update your profile. Save changes, and your avatar shows in the top navigation.';
    }
    if (/(price|pricing|plan|cost|subscription)/.test(text)) {
      return 'There are different plans for casual and power users. Pick what fits your practice needs. You can change plans later.';
    }

    // Safety: keep it friendly
    if (/(\b(?:fuck|shit|bitch|asshole)\b)/.test(text)) {
      return "Let's keep it friendly 🙂. Ask me about guitar tips or how to use the app.";
    }

    // General fallback
    return 'I can help with guitar tips (chords, strumming, scales), practice routines, and using features like the tuner and profile. What would you like to do today?';
  }

  // Optional LLM integration (free/local-first):
  // - If window.PickBotLLM is provided, use it.
  // - Otherwise, try a local Ollama server at http://localhost:11434 (no API key).
  const LLM_TIMEOUT_MS = 8000;
  const LLM_SYSTEM_PROMPT = [
    "You are PickBot, a friendly assistant for TechTunes.",
    "Help with user questions about learning guitar, music practice, and using app features (tuner, profile, avatar, pricing).",
    "Keep answers simple, encouraging, and non-technical. Do not mention file names or code.",
  ].join(' ');

  async function tryCustomProvider(userText) {
    try {
      const provider = (window.PickBotLLM && window.PickBotLLM.ready) ? window.PickBotLLM : null;
      if (!provider) return null;
      const out = await provider.generateReply(userText, { system: LLM_SYSTEM_PROMPT });
      if (typeof out === 'string' && out.trim()) return out.trim();
      return null;
    } catch (_) { return null; }
  }

  async function tryOllamaLocal(userText) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);
    try {
      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2:3b',
          messages: [
            { role: 'system', content: LLM_SYSTEM_PROMPT },
            { role: 'user', content: String(userText || '') }
          ],
          stream: false
        }),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const text = data && data.message && data.message.content ? String(data.message.content).trim() : '';
      return text || null;
    } catch (_) {
      clearTimeout(timer);
      return null;
    }
  }

  async function getAssistantReply(userText) {
    // Prefer custom injected provider, then local Ollama, then rules
    const viaCustom = await tryCustomProvider(userText);
    if (viaCustom) return viaCustom;
    const viaOllama = await tryOllamaLocal(userText);
    if (viaOllama) return viaOllama;
    return getRuleReply(userText);
  }

  function init() {
    const toggleBtn = select('pickbot-toggle');
    const chatWindow = select('pickbot-window');
    const messages = select('pickbot-messages');
    const input = select('pickbot-input');
    const sendBtn = select('pickbot-send-btn');
    const notif = select('pickbot-notification');

    if (!toggleBtn || !chatWindow || !messages || !input || !sendBtn) {
      return; // Markup not present on this page
    }

    // Ensure the floating toggle avatar also has fallbacks
    const toggleImg = (toggleBtn && toggleBtn.querySelector('img.pickbot-avatar')) || null;
    if (toggleImg) {
      const sources = [BOT_AVATAR_PRIMARY, ...BOT_AVATAR_FALLBACKS];
      let sIndex = 0;
      function useNext() { toggleImg.src = sources[sIndex]; }
      toggleImg.alt = 'PickBot';
      toggleImg.addEventListener('error', () => {
        if (sIndex < sources.length - 1) { sIndex += 1; useNext(); }
      });
      // Kick it off in case the initial HTML src is missing
      useNext();
    }

    function openChat() {
      chatWindow.classList.add('open');
      if (notif) notif.style.display = 'none';
      input.focus();
    }

    function closeChat() {
      chatWindow.classList.remove('open');
    }

    function toggleChat() {
      if (chatWindow.classList.contains('open')) closeChat(); else openChat();
    }

    async function handleSend() {
      const raw = sanitize(input.value);
      if (!raw) return;

      appendMessage(messages, 'user', raw);
      input.value = '';

      const typing = appendTyping(messages);
      try {
        const reply = await getAssistantReply(raw);
        typing.remove();
        appendMessage(messages, 'bot', reply);
      } catch (e) {
        typing.remove();
        appendMessage(messages, 'bot', getRuleReply(raw));
      }
      if (!chatWindow.classList.contains('open') && notif) {
        notif.style.display = 'grid';
        notif.textContent = '1';
      }
    }

    toggleBtn.addEventListener('click', toggleChat);
    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });

    // If page already contains a welcome message (from HTML), do nothing.
    // Otherwise, show a quick welcome once the widget is opened.
    const hasWelcome = !!messages.querySelector('.pickbot-message.bot');
    if (!hasWelcome) {
      setTimeout(async () => {
        const typing = appendTyping(messages);
        const welcome = await getAssistantReply('Say a short friendly welcome in one sentence.');
        typing.remove();
        appendMessage(messages, 'bot', welcome || "Hi! I'm PickBot. How can I help you today?");
      }, 600);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
