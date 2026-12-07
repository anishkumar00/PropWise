/* ============================================================
   PropWise – chatbot.js
   AI chatbot interface with contextual rule-based responses
   and FastAPI integration stubs.
   No fake AI — real responses come from the backend.
   Local responses are clearly labelled as demo mode.
   ============================================================ */

'use strict';

/* ── State & Persistent Storage ── */
const CHAT_STORAGE_KEY = 'propwise_chat_sessions';
let sessions    = [];
let chatHistory = [];        // { role: 'user'|'bot', content: string, propIds?: number[], time?: string }[]
let isTyping    = false;
let sessionId   = null;
const DEMO_MODE_NOTE = '(Demo mode — connect FastAPI backend for live AI responses)';

function seedDefaultSessions() {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: now - 1000,
      title: '3BHK in Bengaluru ₹1.2Cr',
      group: 'Today',
      timeLabel: 'Just now',
      messages: [
        { role: 'user', content: 'Find 3BHK apartments in Bengaluru under ₹1.2 crore', time: '10:15 AM' },
        { role: 'bot', content: `I found 2 properties in Bengaluru! 🏙️ Whitefield and Koramangala are popular options.\n\n${DEMO_MODE_NOTE}`, propIds: [0, 8], time: '10:15 AM' }
      ]
    },
    {
      id: now - day,
      title: 'Villa options in Pune',
      group: 'Yesterday',
      timeLabel: 'Yesterday 4:30 PM',
      messages: [
        { role: 'user', content: 'Show me property options in Pune', time: '4:30 PM' },
        { role: 'bot', content: `Pune's real estate market is very active around Hinjewadi and Kharadi.\n\n${DEMO_MODE_NOTE}`, propIds: [3], time: '4:30 PM' }
      ]
    },
    {
      id: now - day - 20000,
      title: 'Rental apartments in Hyderabad',
      group: 'Yesterday',
      timeLabel: 'Yesterday 11:00 AM',
      messages: [
        { role: 'user', content: 'Show properties in Hyderabad', time: '11:00 AM' },
        { role: 'bot', content: `Hyderabad has strong demand in Jubilee Hills and HITEC City.\n\n${DEMO_MODE_NOTE}`, propIds: [2], time: '11:00 AM' }
      ]
    },
    {
      id: now - 3 * day,
      title: 'Investment property Mumbai',
      group: 'Earlier',
      timeLabel: 'Nov 24',
      messages: [
        { role: 'user', content: 'Show properties in Mumbai', time: '3:15 PM' },
        { role: 'bot', content: `Mumbai options include Bandra West for luxury and Powai for strong rental demand.\n\n${DEMO_MODE_NOTE}`, propIds: [1, 11], time: '3:15 PM' }
      ]
    }
  ];
}

function loadSessionsFromStorage() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch { /* ignore corrupted storage */ }
  const seeded = seedDefaultSessions();
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveSessionsToStorage() {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(sessions));
}

function renderSidebarHistory() {
  const container = document.getElementById('chatHistory');
  if (!container) return;
  const groups = ['Today', 'Yesterday', 'Earlier'];
  let html = '';
  groups.forEach(g => {
    const items = sessions.filter(s => (s.group || 'Today') === g);
    if (!items.length) return;
    html += `<div class="hist-label">${g}</div>`;
    items.forEach(s => {
      const activeClass = s.id === sessionId ? ' active' : '';
      html += `
        <div class="history-item${activeClass}" onclick="loadChat(${s.id})">
          <div class="hist-title">${escapeText(s.title)}</div>
          <div class="hist-time">${escapeText(s.timeLabel || 'Just now')}</div>
        </div>`;
    });
  });
  container.innerHTML = html;
}

function escapeText(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

/* ── Textarea auto-resize ── */
window.autoResize = function(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
};

/* ── Init ── */
(function init() {
  const user = JSON.parse(localStorage.getItem('propwise_user') || '{}');
  if (user.name) {
    const av = document.getElementById('chatUserAv');
    const nm = document.getElementById('chatUserName');
    if (av) av.textContent = user.name[0].toUpperCase();
    if (nm) nm.textContent = user.name;
  }
  sessions = loadSessionsFromStorage();
  // Start on a fresh welcome conversation while keeping saved history in sidebar
  sessionId = Date.now();
  renderSidebarHistory();
  autoResize(document.getElementById('chatInput'));
})();

function persistMessage(role, content, propIds = [], timeStr = '') {
  let active = sessions.find(s => s.id === sessionId);
  if (!active) {
    active = {
      id: sessionId,
      title: content.slice(0, 34) + (content.length > 34 ? '…' : ''),
      group: 'Today',
      timeLabel: 'Just now',
      messages: []
    };
    sessions.unshift(active);
  }
  active.messages.push({ role, content, propIds, time: timeStr });
  if (active.title === 'New Conversation' && role === 'user') {
    active.title = content.slice(0, 34) + (content.length > 34 ? '…' : '');
  }
  active.timeLabel = 'Just now';
  saveSessionsToStorage();
  renderSidebarHistory();
}

/* ── Send message ── */
window.sendMessage = async function() {
  const input = document.getElementById('chatInput');
  const text  = input?.value.trim();
  if (!text || isTyping) return;
  input.value = '';
  autoResize(input);
  hideWelcome();
  const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  appendMessage('user', text, [], nowTime);
  chatHistory.push({ role: 'user', content: text });
  persistMessage('user', text, [], nowTime);
  showTyping();
  // Hide prompt chips after first message
  const chips = document.getElementById('suggestedPrompts');
  if (chips) chips.style.display = 'none';
  // Try FastAPI backend first
  const apiResponse = await window.API.chatMessage(text, chatHistory);
  if (apiResponse && apiResponse.reply) {
    hideTyping();
    const botText = apiResponse.reply;
    const botTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const respProps = apiResponse.properties || [];
    appendMessage('bot', botText, respProps, botTime);
    chatHistory.push({ role: 'bot', content: botText });
    persistMessage('bot', botText, respProps.map(p => p.id), botTime);
  } else {
    // Demo mode fallback
    setTimeout(() => {
      hideTyping();
      const reply = getDemoResponse(text);
      const botTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const propList = reply.properties || [];
      appendMessage('bot', reply.text, propList, botTime);
      chatHistory.push({ role: 'bot', content: reply.text });
      persistMessage('bot', reply.text, propList.map(p => p.id), botTime);
    }, 600);
  }
};

window.sendPrompt = function(text) {
  const input = document.getElementById('chatInput');
  if (input) { input.value = text; autoResize(input); }
  sendMessage();
};

/* ── Demo response engine ── */
function getDemoResponse(text) {
  const t = text.toLowerCase();
  const props = window.PROPERTIES || [];

  // Property search
  if (t.includes('bengaluru') || t.includes('bangalore')) {
    const list = props.filter(p => p.city === 'Bengaluru');
    return {
      text: `I found ${list.length} properties in Bengaluru! 🏙️ Here are the top picks based on your query. Prices range from ₹22,000/month rent to ₹1.25 Crore for sale. Whitefield and Koramangala are the most popular areas right now.\n\n${DEMO_MODE_NOTE}`,
      properties: list.slice(0,3),
    };
  }
  if (t.includes('mumbai') || t.includes('bombay')) {
    const list = props.filter(p => p.city === 'Mumbai');
    return {
      text: `Mumbai has some incredible listings! 🌊 Here are top options — Bandra West offers sea-facing luxury while Powai gives you lake views with better value-for-money.\n\n${DEMO_MODE_NOTE}`,
      properties: list.slice(0,3),
    };
  }
  if (t.includes('hyderabad')) {
    const list = props.filter(p => p.city === 'Hyderabad');
    return { text: `Hyderabad is booming right now! 📈 Jubilee Hills and HITEC City are top investment zones with 12–15% year-on-year appreciation.\n\n${DEMO_MODE_NOTE}`, properties: list.slice(0,2) };
  }
  if (t.includes('pune')) {
    const list = props.filter(p => p.city === 'Pune');
    return { text: `Pune's real estate market is very healthy right now. 🏙️ Hinjewadi (IT hub) and Kharadi offer the best value-for-money for tech professionals.\n\n${DEMO_MODE_NOTE}`, properties: list.slice(0,2) };
  }

  // Budget queries
  if (t.includes('50 lakh') || t.includes('50lakh')) {
    const list = props.filter(p => p.priceRaw <= 5000000 && p.status === 'sale');
    return { text: `Under ₹50 Lakhs, I found ${list.length} properties. Chennai's OMR Road has the best studio options in this range!\n\n${DEMO_MODE_NOTE}`, properties: list };
  }
  if (t.includes('1 crore') || t.includes('1crore') || t.includes('1.2 crore')) {
    const list = props.filter(p => p.priceRaw <= 12500000 && p.status === 'sale');
    return { text: `Under ₹1–1.2 Crore, I found ${list.length} great options! Bengaluru's Whitefield and Pune's Hinjewadi offer the best value in this bracket. 🏠\n\n${DEMO_MODE_NOTE}`, properties: list.slice(0,3) };
  }

  // Property type
  if (t.includes('villa')) {
    const list = props.filter(p => p.type === 'Villa');
    return { text: `I found ${list.length} villas across India. Hyderabad and Chennai offer the best villa communities with modern amenities and great ROI! 🏡\n\n${DEMO_MODE_NOTE}`, properties: list };
  }
  if (t.includes('rent') || t.includes('rental')) {
    const list = props.filter(p => p.status === 'rent');
    return { text: `I found ${list.length} rental properties available right now. Bengaluru and Mumbai have the highest rental demand, but also the best yields!\n\n${DEMO_MODE_NOTE}`, properties: list };
  }
  if (t.includes('3bhk') || t.includes('3 bhk')) {
    const list = props.filter(p => p.bhk === 3);
    return { text: `Here are ${list.length} amazing 3BHK options I found! 🛏️ For families, I'd recommend checking Bengaluru or Hyderabad — both have excellent schools nearby.\n\n${DEMO_MODE_NOTE}`, properties: list.slice(0,3) };
  }

  // Investment
  if (t.includes('invest') || t.includes('roi') || t.includes('return')) {
    return {
      text: `📈 **Top Investment Picks right now:**\n\n1. **Hyderabad (HITEC City)** — 14% YoY appreciation\n2. **Bengaluru (Whitefield)** — 11% YoY + strong rental demand\n3. **Pune (Hinjewadi)** — 9% YoY, affordable entry point\n4. **Mumbai (Navi Mumbai)** — Infrastructure growth corridor\n\nFor rental yield, 1BHK and 2BHK apartments near IT parks offer 3–5% annual yield.\n\n${DEMO_MODE_NOTE}`,
      properties: [],
    };
  }

  // EMI / loan
  if (t.includes('emi') || t.includes('loan') || t.includes('home loan')) {
    return {
      text: `🏦 **Home Loan Quick Guide:**\n\n• **Eligibility:** Approx. 60x your monthly salary\n• **Current rates:** 8.4–9.0% (SBI, HDFC, ICICI)\n• **Example:** ₹1 Cr loan @ 8.5% for 20 years → EMI ≈ ₹86,782/month\n\nUse our **EMI Calculator** on any property details page for exact figures!\n\nShall I help you find properties within your EMI budget?\n\n${DEMO_MODE_NOTE}`,
      properties: [],
    };
  }

  // Rent vs buy
  if (t.includes('rent vs buy') || t.includes('buy or rent')) {
    return {
      text: `⚖️ **Rent vs Buy Analysis:**\n\n**Buy if:**\n• You plan to stay 5+ years\n• You have 20–25% down payment\n• Property is in a high-appreciation zone\n\n**Rent if:**\n• You're in a city temporarily\n• Rent-to-price ratio is <2% annually\n• You prefer liquidity for other investments\n\nIn Bengaluru and Hyderabad, buying is generally better value right now. In Mumbai, renting is often more practical due to high property prices.\n\n${DEMO_MODE_NOTE}`,
      properties: [],
    };
  }

  // Neighbourhood / locality
  if (t.includes('neighbour') || t.includes('locality') || t.includes('area')) {
    return {
      text: `🗺️ **Top Neighbourhoods in India 2026:**\n\n• **Mumbai:** Bandra West, Powai, Thane West\n• **Bengaluru:** Whitefield, Koramangala, HSR Layout\n• **Hyderabad:** HITEC City, Jubilee Hills, Gachibowli\n• **Pune:** Hinjewadi, Kharadi, Wakad\n• **Delhi NCR:** Dwarka, Noida Sector 150, Gurgaon Golf Course Rd\n\nWant me to analyse a specific locality for you?\n\n${DEMO_MODE_NOTE}`,
      properties: [],
    };
  }

  // Greeting
  if (t.includes('hello') || t.includes('hi') || t.includes('hey') || t.includes('namaste')) {
    const user = JSON.parse(localStorage.getItem('propwise_user') || '{}');
    return {
      text: `Namaste${user.name ? ' ' + user.name : ''}! 🙏 I'm PropWise AI — your personal real estate advisor. How can I help you today?\n\nYou can ask me about:\n• Property search by city, budget, BHK\n• Market trends and price analysis\n• Best investment areas\n• Rent vs Buy advice\n• Home loan eligibility\n\nWhat are you looking for?`,
      properties: [],
    };
  }

  // Default
  return {
    text: `That's a great question! 🤔 I can help with property searches, price analysis, neighbourhood insights, and market trends across India's top cities.\n\nTry asking:\n• "Find 3BHK in Bengaluru under ₹1.2 crore"\n• "Best investment areas in Hyderabad"\n• "Compare rent vs buy in Pune"\n• "Home loan EMI for ₹80 lakhs"\n\n${DEMO_MODE_NOTE}`,
    properties: [],
  };
}

/* ── Message rendering ── */
function appendMessage(role, text, props = [], customTime = '') {
  const wrap = document.getElementById('messagesWrap');
  if (!wrap) return;
  const isUser = role === 'user';
  const user   = JSON.parse(localStorage.getItem('propwise_user') || '{}');
  const initials = user.name ? user.name[0].toUpperCase() : 'U';
  const time = customTime || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  // Format text: bold **text**, newlines
  const formatted = escapeText(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');

  let propCards = '';
  if (props && props.length) {
    propCards = `<div class="chat-prop-cards">
      ${props.map(p => `
        <a href="property-details.html?id=${window.PROPERTIES.indexOf(p)}" class="chat-prop-card">
          <img class="chat-prop-img" src="${p.image}" alt="${p.title}" loading="lazy" />
          <div class="chat-prop-title">${p.title}</div>
          <div class="chat-prop-loc">📍 ${p.location}, ${p.city}</div>
          <div class="chat-prop-price">${p.price}</div>
        </a>`).join('')}
    </div>`;
  }

  const html = isUser
    ? `<div class="message-row user-row user-msg">
        <div class="msg-av user-av">${initials}</div>
        <div class="msg-content">
          <div class="msg-sender">You</div>
          <div class="msg-text">${text}</div>
          <div class="msg-ts">${time}</div>
        </div>
      </div>`
    : `<div class="message-row bot-msg">
        <div class="msg-av bot-av">🤖</div>
        <div class="msg-content">
          <div class="msg-sender">PropWise AI</div>
          <div class="msg-text">${formatted}</div>
          ${propCards}
          <div class="msg-ts">${time}</div>
        </div>
      </div>`;

  wrap.insertAdjacentHTML('beforeend', html);
  wrap.scrollTop = wrap.scrollHeight;
}

function showTyping() {
  isTyping = true;
  const wrap = document.getElementById('messagesWrap');
  if (!wrap) return;
  wrap.insertAdjacentHTML('beforeend', `
    <div class="message-row bot-msg" id="typingRow">
      <div class="msg-av bot-av">🤖</div>
      <div class="msg-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>`);
  wrap.scrollTop = wrap.scrollHeight;
}

function hideTyping() {
  isTyping = false;
  document.getElementById('typingRow')?.remove();
}

function hideWelcome() {
  document.getElementById('welcomeScreen')?.remove();
}

/* ── Chat controls ── */
function getWelcomeMarkup(title = 'PropWise AI Assistant', sub = 'I can help you find properties, compare prices, understand neighbourhoods, and answer all your real estate questions.') {
  return `
    <div class="chat-welcome" id="welcomeScreen">
      <div class="welcome-icon">🤖</div>
      <div class="welcome-title">${title}</div>
      <p class="welcome-sub">${sub}</p>
      <div class="welcome-chips">
        <div class="welcome-chip" onclick="sendPrompt('Find 3BHK apartments in Bengaluru under ₹1.2 crore')">
          <span class="wc-icon">🏠</span>Find 3BHK in Bengaluru under ₹1.2 Cr
        </div>
        <div class="welcome-chip" onclick="sendPrompt('What are the best neighbourhoods to invest in Mumbai?')">
          <span class="wc-icon">📈</span>Best investment areas in Mumbai
        </div>
        <div class="welcome-chip" onclick="sendPrompt('Compare renting vs buying a property in Hyderabad')">
          <span class="wc-icon">⚖️</span>Rent vs Buy in Hyderabad
        </div>
        <div class="welcome-chip" onclick="sendPrompt('How much home loan can I get on a ₹1.2 lakh salary?')">
          <span class="wc-icon">💰</span>Home loan eligibility calculator
        </div>
      </div>
    </div>`;
}

window.startNewChat = function() {
  chatHistory = [];
  sessionId   = Date.now();
  const wrap = document.getElementById('messagesWrap');
  if (wrap) wrap.innerHTML = getWelcomeMarkup('New Conversation', 'What property are you looking for today?');
  const chips = document.getElementById('suggestedPrompts');
  if (chips) chips.style.display = 'flex';
  renderSidebarHistory();
  showToast('💬 New chat started');
};

window.clearChat = function() {
  if (!chatHistory.length) return;
  if (!confirm('Clear this conversation?')) return;
  sessions = sessions.filter(s => s.id !== sessionId);
  saveSessionsToStorage();
  startNewChat();
};

window.loadChat = function(id) {
  const target = sessions.find(s => s.id === id);
  if (!target) return;
  sessionId = target.id;
  chatHistory = target.messages.map(m => ({ role: m.role, content: m.content }));
  const wrap = document.getElementById('messagesWrap');
  if (wrap) {
    wrap.innerHTML = '';
    if (!target.messages.length) {
      wrap.innerHTML = getWelcomeMarkup();
    } else {
      const allProps = window.PROPERTIES || [];
      target.messages.forEach(m => {
        const matchedProps = (m.propIds || []).map(pid => allProps[pid]).filter(Boolean);
        appendMessage(m.role, m.content, matchedProps, m.time);
      });
    }
  }
  const chips = document.getElementById('suggestedPrompts');
  if (chips) chips.style.display = target.messages.length ? 'none' : 'flex';
  renderSidebarHistory();
  showToast('📂 Conversation loaded');
};
