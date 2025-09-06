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

  function appendMessage(container, role, text) {
    const message = create('div', `pickbot-message ${role}`);

    if (role === 'bot') {
      const avatar = create('img', 'pickbot-bot-avatar');
      avatar.src = 'images/PickBot1.png';
      avatar.alt = 'PickBot';
      message.appendChild(avatar);
    }

    const bubble = create('div', 'pickbot-message-content', text);
    message.appendChild(bubble);
    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
  }

  function appendTyping(container) {
    const wrapper = create('div', 'pickbot-message bot');
    const avatar = create('img', 'pickbot-bot-avatar');
    avatar.src = 'images/PickBot1.png';
    avatar.alt = 'PickBot';
    wrapper.appendChild(avatar);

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

  function getBotReply(userText) {
    const text = userText.toLowerCase();

    if (/(price|pricing|plan|cost)/.test(text)) {
      return 'You can explore plans on pricing.html. I recommend the Personal AI chatbot plan!';
    }
    if (/(tuner|tune|pitch)/.test(text)) {
      return 'Try the tuner on guitar_tuner.html. Click a string or use your mic!';
    }
    if (/(avatar|profile|picture)/.test(text)) {
      return 'Update your avatar from profile.html. Need guidance? I can walk you through it.';
    }
    if (/(login|sign in)/.test(text)) {
      return 'Use login.html to sign in. If you forgot your password, there is a reset link there.';
    }
    if (/(hello|hi|hey)/.test(text)) {
      return "Hey there! I'm PickBot. Ask me about pages like pricing, tuner, or profile.";
    }
    if (/(help|support|guide|how)/.test(text)) {
      return 'I can help! Tell me what you want to do: tune a guitar, choose a plan, or set up your profile.';
    }

    // Simple safety: block obvious profanity
    if (/(\b(?:fuck|shit|bitch|asshole)\b)/.test(text)) {
      return "Let's keep it friendly 🙂. How can I help with music or the site?";
    }

    return "Got it! I don't have a perfect answer for that yet, but you can try exploring home.html or ask about pricing, tuner, or profile pages.";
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

    function handleSend() {
      const raw = sanitize(input.value);
      if (!raw) return;

      appendMessage(messages, 'user', raw);
      input.value = '';

      const typing = appendTyping(messages);
      setTimeout(() => {
        typing.remove();
        const reply = getBotReply(raw);
        appendMessage(messages, 'bot', reply);
        if (!chatWindow.classList.contains('open') && notif) {
          notif.style.display = 'grid';
          notif.textContent = '1';
        }
      }, 450);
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
      setTimeout(() => {
        const typing = appendTyping(messages);
        setTimeout(() => {
          typing.remove();
          appendMessage(messages, 'bot', "Hi! I'm PickBot. Ask me about pricing, the tuner, or your profile.");
        }, 500);
      }, 700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
