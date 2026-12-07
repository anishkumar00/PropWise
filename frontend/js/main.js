/* ============================================================
   PropWise – main.js
   Shared utilities, navbar, toast, scroll-to-top,
   property data, and card renderer used by all pages.
   ============================================================ */

'use strict';

/* ── Property Data (12 Indian cities, INR prices) ── */
window.PROPERTIES = [
  {
    id: 0,
    title: 'Luxe 3BHK at Whitefield',
    location: 'Whitefield',
    city: 'Bengaluru',
    type: 'Apartment',
    bhk: 3,
    area: 1850,
    price: '₹1.25 Cr',
    priceRaw: 12500000,
    status: 'sale',
    agent: 'Ramesh Nair',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80',
    floor: '7th / G+12',
    age: 'Under Const.',
    description: 'A stunning 3BHK in one of Bengaluru\'s fastest-growing corridors. Modern finishes, floor-to-ceiling windows, and a rooftop infinity pool. Well connected to Whitefield IT Park and Marathahalli.',
    favourite: false,
  },
  {
    id: 1,
    title: 'Sea-View 2BHK in Bandra',
    location: 'Bandra West',
    city: 'Mumbai',
    type: 'Apartment',
    bhk: 2,
    area: 1100,
    price: '₹2.80 Cr',
    priceRaw: 28000000,
    status: 'sale',
    agent: 'Pooja Mehta',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
    floor: '12th / G+20',
    age: '5 Years',
    description: 'Breathtaking sea views from this fully furnished 2BHK in Bandra West. Walking distance to the promenade, top restaurants and elite schools. Premium building with concierge service.',
    favourite: false,
  },
  {
    id: 2,
    title: 'Premium Villa in Jubilee Hills',
    location: 'Jubilee Hills',
    city: 'Hyderabad',
    type: 'Villa',
    bhk: 4,
    area: 3200,
    price: '₹3.50 Cr',
    priceRaw: 35000000,
    status: 'sale',
    agent: 'Suresh Reddy',
    image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80',
    floor: 'Ground + 2',
    age: '2 Years',
    description: 'An architect-designed villa in the most coveted zip code of Hyderabad. Private pool, landscaped garden, and smart home automation. Close to renowned schools and the financial district.',
    favourite: false,
  },
  {
    id: 3,
    title: 'Modern 2BHK in Hinjewadi',
    location: 'Hinjewadi Phase 2',
    city: 'Pune',
    type: 'Apartment',
    bhk: 2,
    area: 980,
    price: '₹68 Lakh',
    priceRaw: 6800000,
    status: 'sale',
    agent: 'Anjali Joshi',
    image: 'https://images.unsplash.com/photo-1565182999561-18d7dc61c393?w=600&q=80',
    floor: '4th / G+10',
    age: 'Ready to Move',
    description: 'Strategically located near Pune\'s IT hub, this 2BHK offers modern interiors and premium amenities. Ideal for IT professionals seeking comfortable city living at an accessible price.',
    favourite: false,
  },
  {
    id: 4,
    title: '3BHK in Dwarka Sector 12',
    location: 'Dwarka Sector 12',
    city: 'Delhi',
    type: 'Independent House',
    bhk: 3,
    area: 1650,
    price: '₹1.60 Cr',
    priceRaw: 16000000,
    status: 'sale',
    agent: 'Vikram Singh',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80',
    floor: 'Ground + 1',
    age: '8 Years',
    description: 'Spacious 3BHK independent house in Dwarka, one of Delhi\'s most planned residential zones. Easy metro connectivity, top schools nearby, and a serene park-facing location.',
    favourite: false,
  },
  {
    id: 5,
    title: 'Studio Apartment in OMR',
    location: 'OMR Road',
    city: 'Chennai',
    type: 'Studio',
    bhk: 1,
    area: 520,
    price: '₹35 Lakh',
    priceRaw: 3500000,
    status: 'sale',
    agent: 'Deepa Krishnan',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80',
    floor: '3rd / G+8',
    age: 'Ready to Move',
    description: 'A compact yet fully equipped studio apartment on Chennai\'s IT corridor. Perfect for young professionals or as a rental investment. High rental yield potential in this rapidly developing area.',
    favourite: false,
  },
  {
    id: 6,
    title: 'Spacious 4BHK in Salt Lake',
    location: 'Salt Lake Sector V',
    city: 'Kolkata',
    type: 'Apartment',
    bhk: 4,
    area: 2400,
    price: '₹1.80 Cr',
    priceRaw: 18000000,
    status: 'new',
    agent: 'Nilanjana Roy',
    image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=600&q=80',
    floor: '9th / G+15',
    age: 'Under Const.',
    description: 'New launch premium 4BHK in Kolkata\'s technology hub. Modern design with expansive balconies, modular kitchen and club-level amenities. RERA registered project with on-time delivery guarantee.',
    favourite: false,
  },
  {
    id: 7,
    title: 'Cosy 2BHK in Prahlad Nagar',
    location: 'Prahlad Nagar',
    city: 'Ahmedabad',
    type: 'Apartment',
    bhk: 2,
    area: 1050,
    price: '₹72 Lakh',
    priceRaw: 7200000,
    status: 'sale',
    agent: 'Hitesh Patel',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80',
    floor: '5th / G+9',
    age: 'Ready to Move',
    description: 'A beautifully maintained 2BHK in one of Ahmedabad\'s premium western zones. Modern interiors, Vastu-compliant layout, and walking distance to major corporate parks and malls.',
    favourite: false,
  },
  {
    id: 8,
    title: '1BHK for Rent in Koramangala',
    location: 'Koramangala 5th Block',
    city: 'Bengaluru',
    type: 'Apartment',
    bhk: 1,
    area: 650,
    price: '₹22,000/mo',
    priceRaw: 22000,
    status: 'rent',
    agent: 'Kiran Kumar',
    image: 'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=600&q=80',
    floor: '2nd / G+6',
    age: '4 Years',
    description: 'Well-furnished 1BHK in the heart of Koramangala, Bengaluru\'s startup and dining hub. Ideal for singles and young couples. Fully furnished with AC, Wi-Fi, and 24/7 security.',
    favourite: false,
  },
  {
    id: 9,
    title: 'Luxury Penthouse in Gurgaon',
    location: 'Golf Course Road',
    city: 'Gurgaon',
    type: 'Apartment',
    bhk: 5,
    area: 5200,
    price: '₹8.90 Cr',
    priceRaw: 89000000,
    status: 'sale',
    agent: 'Arjun Kapoor',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=600&q=80',
    floor: 'Penthouse',
    age: '3 Years',
    description: 'An ultra-luxury 5BHK duplex penthouse on Golf Course Road with private terrace, home theatre, and panoramic city views. Concierge, valet parking, and 5-star club facilities included.',
    favourite: false,
  },
  {
    id: 10,
    title: '3BHK Villa in Velachery',
    location: 'Velachery',
    city: 'Chennai',
    type: 'Villa',
    bhk: 3,
    area: 2100,
    price: '₹1.95 Cr',
    priceRaw: 19500000,
    status: 'new',
    agent: 'Pradeep Sundaram',
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80',
    floor: 'Ground + 1',
    age: 'Under Const.',
    description: 'New launch gated villa community in Chennai\'s thriving southern corridor. Each villa includes private garden, rooftop terrace, and direct metro access. Completion: Q2 2027.',
    favourite: false,
  },
  {
    id: 11,
    title: '2BHK for Rent in Powai',
    location: 'Powai',
    city: 'Mumbai',
    type: 'Apartment',
    bhk: 2,
    area: 1050,
    price: '₹48,000/mo',
    priceRaw: 48000,
    status: 'rent',
    agent: 'Nikhil Shah',
    image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=600&q=80',
    floor: '8th / G+14',
    age: '6 Years',
    description: 'Well-appointed 2BHK in Powai with lake views. Fully semi-furnished with modular kitchen. Walking distance to Hiranandani Gardens, IIT Bombay and Powai Plaza mall.',
    favourite: false,
  },
];

/* ── Card Renderer ── */
window.createCard = function(prop, idx) {
  const isFav = getWishlist().includes(prop.id ?? idx);
  return `
  <div class="property-card" id="card-${idx}">
    <div class="card-image">
      <img src="${prop.image}" alt="${prop.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=60'" />
      <span class="card-badge ${prop.status}">${prop.status === 'sale' ? 'For Sale' : prop.status === 'rent' ? 'For Rent' : 'New Launch'}</span>
      <button class="card-fav ${isFav ? 'active' : ''}" onclick="toggleFav(event,${prop.id ?? idx})" title="Save to wishlist">
        ${isFav ? '♥' : '♡'}
      </button>
      <div class="card-price-tag">${prop.price}</div>
    </div>
    <div class="card-body">
      <div class="card-title">${prop.title}</div>
      <div class="card-location">
        <svg width="12" height="14" viewBox="0 0 12 14" fill="none"><path d="M6 0C3.24 0 1 2.24 1 5c0 3.75 5 9 5 9s5-5.25 5-9c0-2.76-2.24-5-5-5zm0 6.5A1.5 1.5 0 1 1 6 3.5a1.5 1.5 0 0 1 0 3z" fill="currentColor" opacity=".6"/></svg>
        ${prop.location}, ${prop.city}
      </div>
      <div class="card-features">
        <div class="card-feat"><span>🛏</span>${prop.bhk} BHK</div>
        <div class="card-feat"><span>📐</span>${prop.area} sq.ft</div>
        <div class="card-feat"><span>🏢</span>${prop.type}</div>
      </div>
      <div class="card-footer">
        <div class="card-agent">
          <div class="agent-avatar">${prop.agent.split(' ').map(w=>w[0]).join('')}</div>
          <span style="font-size:.78rem;color:var(--gray-600)">${prop.agent}</span>
        </div>
        <a href="property-details.html?id=${idx}" class="btn btn-primary btn-sm">View →</a>
      </div>
    </div>
  </div>`;
};

/* ── Wishlist helpers ── */
window.getWishlist = function() {
  return JSON.parse(localStorage.getItem('propwise_wishlist') || '[]');
};
window.setWishlist = function(list) {
  localStorage.setItem('propwise_wishlist', JSON.stringify(list));
};
window.toggleFav = function(e, id) {
  e.stopPropagation();
  const list = getWishlist();
  const btn  = e.currentTarget;
  if (list.includes(id)) {
    setWishlist(list.filter(x => x !== id));
    btn.classList.remove('active');
    btn.textContent = '♡';
    showToast('💔 Removed from wishlist');
  } else {
    list.push(id);
    setWishlist(list);
    btn.classList.add('active');
    btn.textContent = '♥';
    showToast('❤️ Saved to wishlist!', 'success');
  }
};

/* ── Toast Notifications ── */
window.showToast = function(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeOut .3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};

/* ── Navbar: scroll effect + mobile menu ── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (navbar && !navbar.classList.contains('navbar-solid')) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) mobileMenu.classList.remove('open');
    });
  }
})();

/* ── Scroll to top ── */
(function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
})();

/* ── Active nav link ── */
(function markActiveLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    } else {
      a.classList.remove('active');
    }
  });
})();

/* ── Hero Search ── */
window.handleHeroSearch = function() {
  const city   = document.getElementById('searchCity')?.value.trim();
  const type   = document.getElementById('searchType')?.value;
  const budget = document.getElementById('searchBudget')?.value;
  const params = new URLSearchParams();
  if (city)   params.set('city', city);
  if (type)   params.set('type', type);
  if (budget) params.set('budget', budget);
  window.location.href = `properties.html?${params.toString()}`;
};

/* ── Home page featured grid ── */
(function initFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  let filter = 'all';
  // Tab filter
  document.querySelectorAll('.prop-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.prop-tab').forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      });
      btn.classList.add('btn-primary');
      btn.classList.remove('btn-outline');
      filter = btn.dataset.filter;
      renderFeatured(filter);
    });
  });
  renderFeatured('all');
  function renderFeatured(f) {
    const list = f === 'all' ? window.PROPERTIES.slice(0,6)
                             : window.PROPERTIES.filter(p => p.status === f).slice(0,6);
    grid.innerHTML = list.length
      ? list.map((p,i) => createCard(p, window.PROPERTIES.indexOf(p))).join('')
      : '<p style="color:var(--gray-600);grid-column:span 3;text-align:center;padding:40px 0;">No properties found for this filter.</p>';
  }
})();

/* ──────────────────────────────────────
   API Integration stubs (FastAPI backend)
   Replace BASE_URL with your deployed API.
   ────────────────────────────────────── */
window.API = {
  BASE_URL: 'http://127.0.0.1:8000/api/v1',

  async getProperties(params = {}) {
    // GET /api/v1/properties
    const qs = new URLSearchParams(params).toString();
    try {
      const res = await fetch(`${this.BASE_URL}/properties?${qs}`);
      if (!res.ok) throw new Error('API error');
      return await res.json();
    } catch {
      // Fall back to local data while backend is offline
      return { items: window.PROPERTIES, total: window.PROPERTIES.length };
    }
  },

  async getProperty(id) {
    // GET /api/v1/properties/:id
    try {
      const res = await fetch(`${this.BASE_URL}/properties/${id}`);
      if (!res.ok) throw new Error('API error');
      return await res.json();
    } catch {
      return window.PROPERTIES[id] || null;
    }
  },

  async login(email, password) {
    // POST /api/v1/auth/login
    try {
      const res = await fetch(`${this.BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      return await res.json();
    } catch {
      return { error: 'Backend offline – using local mode' };
    }
  },

  async register(data) {
    // POST /api/v1/auth/register
    try {
      const res = await fetch(`${this.BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await res.json();
    } catch {
      return { error: 'Backend offline – using local mode' };
    }
  },

  async saveProperty(propertyId) {
    // POST /api/v1/users/me/saved
    try {
      const res = await fetch(`${this.BASE_URL}/users/me/saved`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('propwise_token')}` },
        body: JSON.stringify({ property_id: propertyId }),
      });
      return await res.json();
    } catch {
      return { status: 'local' };
    }
  },

  async chatMessage(message, history = []) {
    // POST /api/v1/chat (FastAPI + LLM + RAG endpoint)
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const res = await fetch(`${this.BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      clearTimeout(timer);
      return null;
    }
  },

  async getRecommendProperties() {
    // GET /api/v1/recommend/properties
    const res = await fetch(`${this.BASE_URL}/recommend/properties`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to load properties (HTTP ${res.status})`);
    }
    return await res.json();
  },

  async getRecommendations(propertyName, topN = 5) {
    // GET /api/v1/recommend/?property_name=...&top_n=...
    const qs = new URLSearchParams({
      property_name: propertyName,
      top_n: String(topN),
    }).toString();
    const res = await fetch(`${this.BASE_URL}/recommend/?${qs}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch recommendations (HTTP ${res.status})`);
    }
    return await res.json();
  },
};

/* ============================================================
   PropWise Floating AI Chatbot Widget (All Pages)
   - Direct open (no lead generation / personal info form)
   - Immediate welcome message & quick suggestion buttons
   - FastAPI + LLM + RAG integration ready
   ============================================================ */
(function initFloatingChatbot() {
  // Skip on dedicated full-page chatbot.html
  if (document.querySelector('.chatbot-layout')) return;

  const WELCOME_MESSAGE =
    'Hello! Welcome to PropWise AI Assistant.\n' +
    'I can help you find properties, compare prices, explore locations and estimate home loan EMIs.\n\n' +
    'How can I help you today?';

  const SUGGESTIONS = [
    'Find properties',
    'Search 2 BHK apartments',
    'Properties under ₹50 lakh',
    'Compare properties',
    'Calculate home loan EMI',
  ];

  const widgetHistory = [];

  // Create launcher button
  const launcher = document.createElement('button');
  launcher.className = 'pw-chat-launcher';
  launcher.id = 'pwChatLauncher';
  launcher.setAttribute('aria-label', 'Open PropWise AI Assistant');
  launcher.title = 'PropWise AI Assistant';
  launcher.innerHTML = '💬';

  // Create chat widget container
  const widget = document.createElement('div');
  widget.className = 'pw-chat-widget';
  widget.id = 'pwChatWidget';
  widget.setAttribute('role', 'dialog');
  widget.setAttribute('aria-label', 'PropWise AI Assistant');
  widget.innerHTML = `
    <div class="pw-chat-header">
      <div class="pw-chat-title-wrap">
        <div class="pw-chat-avatar">🤖</div>
        <div>
          <div class="pw-chat-name">PropWise AI Assistant</div>
          <div class="pw-chat-sub"><span class="status-dot"></span>Ready to assist</div>
        </div>
      </div>
      <div class="pw-chat-controls">
        <button class="pw-chat-ctrl-btn" id="pwChatMinimize" title="Minimize" aria-label="Minimize chat">—</button>
        <button class="pw-chat-ctrl-btn" id="pwChatClose" title="Close" aria-label="Close chat">✕</button>
      </div>
    </div>
    <div class="pw-chat-body" id="pwChatBody"></div>
    <div class="pw-chat-suggestions" id="pwChatSuggestions">
      ${SUGGESTIONS.map(s => `<button type="button" class="pw-suggestion-btn">${s}</button>`).join('')}
    </div>
    <form class="pw-chat-footer" id="pwChatForm">
      <input type="text" id="pwChatInput" placeholder="Type your message…" autocomplete="off" />
      <button type="submit" class="pw-chat-send" aria-label="Send message">➤</button>
    </form>
  `;

  document.body.appendChild(launcher);
  document.body.appendChild(widget);

  const bodyEl        = document.getElementById('pwChatBody');
  const suggestionsEl = document.getElementById('pwChatSuggestions');
  const formEl        = document.getElementById('pwChatForm');
  const inputEl       = document.getElementById('pwChatInput');
  const minBtn        = document.getElementById('pwChatMinimize');
  const closeBtn      = document.getElementById('pwChatClose');

  function formatTime() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function appendMsg(role, text, cards = []) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `pw-msg ${role}`;

    let cardsHtml = '';
    if (cards && cards.length) {
      cardsHtml = `<div class="pw-chat-cards">
        ${cards.map(p => `
          <a href="property-details.html?id=${window.PROPERTIES.indexOf(p)}" class="pw-chat-card">
            <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy" />
            <div>
              <div class="pw-chat-card-title">${escapeHtml(p.title)}</div>
              <div class="pw-chat-card-meta">📍 ${escapeHtml(p.location)}, ${escapeHtml(p.city)} · ${p.bhk} BHK</div>
              <div class="pw-chat-card-price">${escapeHtml(p.price)}</div>
            </div>
          </a>`).join('')}
      </div>`;
    }

    msgDiv.innerHTML = `
      <div class="pw-msg-bubble">${escapeHtml(text)}${cardsHtml}</div>
      <div class="pw-msg-time">${formatTime()}</div>
    `;
    bodyEl.appendChild(msgDiv);
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function renderWelcome() {
    bodyEl.innerHTML = '';
    widgetHistory.length = 0;
    appendMsg('bot', WELCOME_MESSAGE);
    suggestionsEl.style.display = 'flex';
  }

  // Initialize welcome message immediately
  renderWelcome();

  function openWidget() {
    widget.classList.add('open');
    widget.classList.remove('minimized');
    launcher.classList.add('hidden-btn');
    inputEl.focus();
  }

  launcher.addEventListener('click', openWidget);

  minBtn.addEventListener('click', () => {
    if (widget.classList.contains('minimized')) {
      widget.classList.remove('minimized');
      inputEl.focus();
    } else {
      widget.classList.remove('open');
      launcher.classList.remove('hidden-btn');
    }
  });

  closeBtn.addEventListener('click', () => {
    widget.classList.remove('open', 'minimized');
    launcher.classList.remove('hidden-btn');
    renderWelcome();
  });

  // Honest catalog lookup / backend-offline handler (no fake AI answers)
  function buildOfflineResponse(query) {
    const q = query.toLowerCase();
    const props = window.PROPERTIES || [];

    if (q.includes('2 bhk') || q.includes('2bhk')) {
      const matches = props.filter(p => p.bhk === 2);
      return {
        text: `Showing ${matches.length} verified 2 BHK listings from the local catalog. (Connect the FastAPI + LLM + RAG backend at /api/v1/chat for live AI recommendations.)`,
        cards: matches.slice(0, 3),
      };
    }
    if (q.includes('50 lakh') || q.includes('under ₹50')) {
      const matches = props.filter(p => p.status === 'sale' && p.priceRaw <= 5000000);
      return {
        text: `Showing ${matches.length} property listing(s) under ₹50 Lakh from the local catalog:`,
        cards: matches,
      };
    }
    if (q.includes('find properties') || q.includes('properties')) {
      return {
        text: `Here are featured listings from the PropWise catalog. You can also filter all ${props.length} listings on the Properties page.`,
        cards: props.slice(0, 3),
      };
    }
    if (q.includes('compare')) {
      return {
        text: 'To compare properties side by side or run live AI price comparisons, connect the FastAPI + LLM + RAG backend at http://localhost:8000/api/v1/chat, or open any two listings from the Properties page.',
        cards: [],
      };
    }
    if (q.includes('emi') || q.includes('loan')) {
      return {
        text: 'You can calculate exact monthly home loan EMIs using the interactive EMI Calculator tab on any Property Details page (for example, property-details.html?id=0).',
        cards: [],
      };
    }

    // Match by city if user typed a city name
    const cityMatches = props.filter(p =>
      q.includes(p.city.toLowerCase()) || q.includes(p.location.toLowerCase())
    );
    if (cityMatches.length) {
      return {
        text: `Found ${cityMatches.length} matching listing(s) in our local catalog. (Live AI + RAG answers require the FastAPI backend at /api/v1/chat.)`,
        cards: cityMatches.slice(0, 3),
      };
    }

    return {
      text: 'PropWise AI backend (FastAPI + LLM + RAG) is currently offline. Your message has been formatted for POST http://localhost:8000/api/v1/chat — start the FastAPI server to enable live AI responses, or try one of the quick property filters above.',
      cards: [],
    };
  }

  async function handleUserMessage(text) {
    const clean = text.trim();
    if (!clean) return;

    appendMsg('user', clean);
    widgetHistory.push({ role: 'user', content: clean });
    inputEl.value = '';

    // Send to FastAPI + LLM + RAG endpoint
    const apiRes = await window.API.chatMessage(clean, widgetHistory);
    if (apiRes && apiRes.reply) {
      appendMsg('bot', apiRes.reply, apiRes.properties || []);
      widgetHistory.push({ role: 'assistant', content: apiRes.reply });
      return;
    }

    // Transparent offline fallback (no fake AI answers)
    const fallback = buildOfflineResponse(clean);
    appendMsg('bot', fallback.text, fallback.cards);
    widgetHistory.push({ role: 'assistant', content: fallback.text });
  }

  suggestionsEl.querySelectorAll('.pw-suggestion-btn').forEach(btn => {
    btn.addEventListener('click', () => handleUserMessage(btn.textContent));
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserMessage(inputEl.value);
  });
})();
