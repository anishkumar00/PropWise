/* ============================================================
   PropWise – dashboard.js
   Dashboard page logic: stats, saved properties,
   recent activity, profile management.
   ============================================================ */

'use strict';

(function initDashboard() {
  /* ── Load user ── */
  const user = JSON.parse(localStorage.getItem('propwise_user') || '{}');
  const name  = user.name  || 'User';
  const email = user.email || 'user@propwise.in';
  const initials = name.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0,2);

  // Update sidebar + profile
  ['sidebarName','chatUserName'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = name; });
  ['sidebarAvatar','profileAvatarLg'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = initials; });
  const pName  = document.getElementById('profileName');  if (pName)  pName.textContent  = name;
  const pEmail = document.getElementById('profileEmail'); if (pEmail) pEmail.textContent = email;

  // Pre-fill profile form
  const parts = name.split(' ');
  const pFN = document.getElementById('pFirstName'); if (pFN) pFN.value = parts[0] || '';
  const pLN = document.getElementById('pLastName');  if (pLN) pLN.value = parts.slice(1).join(' ') || '';
  const pEM = document.getElementById('pEmail');     if (pEM) pEM.value = email;

  /* ── Saved Properties ── */
  const wishlist = window.getWishlist ? window.getWishlist() : JSON.parse(localStorage.getItem('propwise_wishlist') || '[]');
  const savedProps = (window.PROPERTIES || []).filter(p => wishlist.includes(p.id));

  // Update stats
  const statSaved = document.getElementById('statSaved'); if (statSaved) statSaved.textContent = savedProps.length;
  const statView  = document.getElementById('statViewed'); if (statView) statView.textContent = JSON.parse(localStorage.getItem('propwise_viewed') || '[]').length || Math.floor(Math.random()*15)+5;
  const savedCnt  = document.getElementById('savedCount'); if (savedCnt) savedCnt.textContent = savedProps.length;
  const ps1       = document.getElementById('ps1');       if (ps1)      ps1.textContent = savedProps.length;

  /* ── Saved Preview Grid ── */
  const savedPreview = document.getElementById('savedPreviewGrid');
  if (savedPreview) {
    if (!savedProps.length) {
      savedPreview.innerHTML = `<div style="grid-column:span 2;text-align:center;padding:32px;color:var(--gray-600);">
        <div style="font-size:2rem;margin-bottom:10px;">💔</div>
        <p>No saved properties yet.</p>
        <a href="properties.html" class="btn btn-primary btn-sm" style="margin-top:12px;">Browse Properties</a>
      </div>`;
    } else {
      savedPreview.innerHTML = savedProps.slice(0,4).map(p => `
        <div class="saved-prop">
          <img class="saved-prop-img" src="${p.image}" alt="${p.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=200&q=60'" />
          <div class="saved-prop-info">
            <div class="saved-prop-title">${p.title}</div>
            <div class="saved-prop-loc">📍 ${p.location}, ${p.city}</div>
            <div class="saved-prop-price">${p.price}</div>
          </div>
          <button class="saved-prop-remove" title="Remove" onclick="removeSaved(${p.id})">✕</button>
        </div>`).join('');
    }
  }

  /* ── Full Saved Grid ── */
  const savedFull = document.getElementById('savedFullGrid');
  if (savedFull) {
    if (!savedProps.length) {
      savedFull.innerHTML = `<div style="text-align:center;padding:60px;color:var(--gray-600);grid-column:span 3;">
        <div style="font-size:3rem;margin-bottom:16px;">💔</div>
        <h3 style="color:var(--navy);margin-bottom:8px;">No saved properties</h3>
        <p>Browse properties and click ♡ to save your favourites.</p>
        <a href="properties.html" class="btn btn-primary btn-sm" style="margin-top:16px;">Browse Properties →</a>
      </div>`;
    } else {
      savedFull.innerHTML = savedProps.map(p => createCard(p, window.PROPERTIES.indexOf(p))).join('');
    }
  }

  /* ── Recent Activity Table ── */
  const actBody = document.getElementById('activityBody');
  if (actBody) {
    const activities = [
      { title: '3BHK in Whitefield',      city: 'Bengaluru', price: '₹1.25 Cr', action: 'viewed',   idx: 0 },
      { title: 'Sea-View 2BHK in Bandra', city: 'Mumbai',    price: '₹2.80 Cr', action: 'saved',    idx: 1 },
      { title: 'Villa in Jubilee Hills',   city: 'Hyderabad', price: '₹3.50 Cr', action: 'enquired', idx: 2 },
      { title: 'Studio at OMR Road',       city: 'Chennai',   price: '₹35 Lakh', action: 'viewed',   idx: 5 },
      { title: '2BHK in Hinjewadi',        city: 'Pune',      price: '₹68 Lakh', action: 'viewed',   idx: 3 },
    ];
    actBody.innerHTML = activities.map(a => `
      <tr>
        <td><a href="property-details.html?id=${a.idx}" style="color:var(--navy);font-weight:600;">${a.title}</a></td>
        <td>📍 ${a.city}</td>
        <td style="font-weight:700;color:var(--navy);">${a.price}</td>
        <td><span class="activity-status ${a.action}">${a.action}</span></td>
      </tr>`).join('');
  }

  /* ── Price Alerts (Overview + Full Section) ── */
  const DEFAULT_ALERTS = [
    { id: 1, title: 'Luxe 3BHK at Whitefield', current: '₹1.25 Cr', target: '₹1.10 Cr', drop: false },
    { id: 2, title: 'Sea-View 2BHK in Bandra', current: '₹2.80 Cr', target: '₹2.60 Cr', drop: false },
    { id: 3, title: '1BHK for Rent in Koramangala', current: '₹22,000/mo', target: '₹20,000/mo', drop: true },
  ];
  function getAlerts() {
    const stored = localStorage.getItem('propwise_alerts');
    return stored ? JSON.parse(stored) : DEFAULT_ALERTS;
  }
  function renderAlerts() {
    const alerts = getAlerts();
    const html = alerts.length
      ? alerts.map(a => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--sky-blue);">
          <div>
            <div style="font-weight:600;color:var(--dark-navy);font-size:.9rem;">${a.title}</div>
            <div style="font-size:.78rem;color:var(--gray-400);margin-top:3px;">Alert when price drops to ${a.target}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-weight:700;color:${a.drop?'var(--success)':'var(--primary-blue)'};font-size:.9rem;">${a.current} ${a.drop?'🔻':''}</span>
            <button class="btn btn-outline btn-sm" onclick="removeAlert(${a.id})">✕</button>
          </div>
        </div>`).join('')
      : '<p style="color:var(--gray-600);padding:16px 0;">No active price alerts. Add one to track property prices.</p>';

    const alertsList = document.getElementById('alertsList');
    const alertsFull = document.getElementById('alertsFullList');
    const badge      = document.getElementById('alertsCountBadge');
    if (alertsList) alertsList.innerHTML = html;
    if (alertsFull) alertsFull.innerHTML = html;
    if (badge) badge.textContent = `${alerts.length} Active`;
  }
  renderAlerts();

  const alertSelect = document.getElementById('alertPropertySelect');
  if (alertSelect && window.PROPERTIES) {
    alertSelect.innerHTML = window.PROPERTIES.map(p =>
      `<option value="${p.id}">${p.title} (${p.price})</option>`
    ).join('');
  }

  window.addPriceAlert = function() {
    const sel = document.getElementById('alertPropertySelect');
    const tgt = document.getElementById('alertTargetInput')?.value.trim();
    const prop = (window.PROPERTIES || []).find(p => p.id === parseInt(sel?.value));
    if (!prop || !tgt) { showToast('⚠️ Please select a property and enter a target price', 'error'); return; }
    const alerts = getAlerts();
    alerts.unshift({ id: Date.now(), title: prop.title, current: prop.price, target: tgt, drop: false });
    localStorage.setItem('propwise_alerts', JSON.stringify(alerts));
    document.getElementById('alertTargetInput').value = '';
    renderAlerts();
    showToast('🔔 Price alert added!', 'success');
  };

  window.removeAlert = function(id) {
    const alerts = getAlerts().filter(a => a.id !== id);
    localStorage.setItem('propwise_alerts', JSON.stringify(alerts));
    renderAlerts();
    showToast('🔔 Alert removed');
  };

  /* ── Recent Searches ── */
  const DEFAULT_SEARCHES = [
    { query: '3BHK in Bengaluru', city: 'Bengaluru', budget: 'Up to ₹1.5 Cr', date: 'Today, 10:30 AM' },
    { query: 'Sea-view Apartment Mumbai', city: 'Mumbai', budget: 'Up to ₹3 Cr', date: 'Yesterday' },
    { query: 'Villa in Hyderabad', city: 'Hyderabad', budget: 'Any Budget', date: '2 days ago' },
  ];
  function renderSearches() {
    const el = document.getElementById('recentSearchesList');
    if (!el) return;
    const searches = JSON.parse(localStorage.getItem('propwise_searches') || 'null') || DEFAULT_SEARCHES;
    if (!searches.length) {
      el.innerHTML = `<div style="text-align:center;padding:32px;color:var(--gray-600);">
        <p>No recent searches recorded.</p>
        <a href="properties.html" class="btn btn-primary btn-sm" style="margin-top:12px;">Search Properties →</a>
      </div>`;
      return;
    }
    el.innerHTML = searches.map(s => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--sky-blue);gap:12px;flex-wrap:wrap;">
        <div>
          <div style="font-weight:600;color:var(--dark-navy);font-size:.95rem;">🔍 ${s.query}</div>
          <div style="font-size:.8rem;color:var(--gray-400);margin-top:3px;">📍 ${s.city} • 💰 ${s.budget} • ${s.date}</div>
        </div>
        <a href="properties.html?city=${encodeURIComponent(s.city)}" class="btn btn-outline btn-sm">Run Search →</a>
      </div>`).join('');
  }
  renderSearches();

  window.clearSearchHistory = function() {
    localStorage.setItem('propwise_searches', JSON.stringify([]));
    renderSearches();
    showToast('🔄 Search history cleared');
  };

  /* ── My Enquiries ── */
  const enqBody = document.getElementById('enquiriesBody');
  if (enqBody) {
    const enquiries = JSON.parse(localStorage.getItem('propwise_enquiries') || 'null') || [
      { title: 'Premium Villa in Jubilee Hills', agent: 'Suresh Reddy', date: 'Nov 28, 2026', status: 'enquired', idx: 2 },
      { title: 'Luxe 3BHK at Whitefield', agent: 'Ramesh Nair', date: 'Nov 25, 2026', status: 'viewed', idx: 0 },
    ];
    enqBody.innerHTML = enquiries.map(e => `
      <tr>
        <td><a href="property-details.html?id=${e.idx}" style="color:var(--primary-blue);font-weight:600;">${e.title}</a></td>
        <td>${e.agent}</td>
        <td>${e.date}</td>
        <td><span class="activity-status ${e.status}">${e.status === 'enquired' ? 'Pending Reply' : 'Tour Scheduled'}</span></td>
        <td><a href="property-details.html?id=${e.idx}" class="btn btn-outline btn-sm">View</a></td>
      </tr>`).join('');
  }

  /* ── Preferences ── */
  const savedPrefs = JSON.parse(localStorage.getItem('propwise_preferences') || '{}');
  if (savedPrefs.city)   document.getElementById('prefCity').value = savedPrefs.city;
  if (savedPrefs.bhk)    document.getElementById('prefBhk').value = savedPrefs.bhk;
  if (savedPrefs.budget) document.getElementById('prefBudget').value = savedPrefs.budget;
  if (typeof savedPrefs.notifyDrops === 'boolean') document.getElementById('prefNotifyDrops').checked = savedPrefs.notifyDrops;
  if (typeof savedPrefs.notifyNew === 'boolean')   document.getElementById('prefNotifyNew').checked = savedPrefs.notifyNew;
  if (typeof savedPrefs.notifyAi === 'boolean')    document.getElementById('prefNotifyAi').checked = savedPrefs.notifyAi;

  window.savePreferences = function() {
    const prefs = {
      city: document.getElementById('prefCity')?.value,
      bhk: document.getElementById('prefBhk')?.value,
      budget: document.getElementById('prefBudget')?.value,
      notifyDrops: document.getElementById('prefNotifyDrops')?.checked,
      notifyNew: document.getElementById('prefNotifyNew')?.checked,
      notifyAi: document.getElementById('prefNotifyAi')?.checked,
    };
    localStorage.setItem('propwise_preferences', JSON.stringify(prefs));
    showToast('✅ Preferences saved!', 'success');
  };
})();

/* ── Section navigation ── */
window.showSection = function(name) {
  const sections = ['overview', 'saved', 'profile', 'searches', 'enquiries', 'alerts', 'preferences'];
  sections.forEach(s => {
    const node = document.getElementById('section-' + s);
    if (node) node.style.display = 'none';
  });
  const target = document.getElementById('section-' + name) || document.getElementById('section-overview');
  if (target) target.style.display = 'block';

  // Update topbar title & subtitle
  const titles = {
    overview: 'Overview',
    saved: 'Saved Properties',
    profile: 'Profile Settings',
    searches: 'Recent Searches',
    enquiries: 'My Enquiries',
    alerts: 'Price Alerts',
    preferences: 'Preferences'
  };
  const subs = {
    overview: "Welcome back! Here's your activity summary.",
    saved: 'Manage properties you saved to your wishlist.',
    profile: 'Update your personal contact details.',
    searches: 'Quickly re-run your previous property searches.',
    enquiries: 'Track your property visits and agent enquiries.',
    alerts: 'Get notified when property prices drop to your target.',
    preferences: 'Customize your city, BHK, and notification settings.'
  };
  const tEl = document.getElementById('topbarTitle');
  const sEl = document.getElementById('topbarSub');
  if (tEl) tEl.textContent = titles[name] || 'Dashboard';
  if (sEl) sEl.textContent = subs[name] || '';

  // Activate sidebar link
  document.querySelectorAll('.sidebar-link').forEach(a => {
    const href = a.getAttribute('href') || '';
    const isMatch = (name === 'overview' && href === 'dashboard.html') || href === '#' + name;
    a.classList.toggle('active', isMatch);
  });

  if (window.innerWidth <= 768) closeSidebar();
};

/* ── Remove saved ── */
window.removeSaved = function(id) {
  const list = window.getWishlist ? window.getWishlist() : JSON.parse(localStorage.getItem('propwise_wishlist') || '[]');
  const updated = list.filter(x => x !== id);
  localStorage.setItem('propwise_wishlist', JSON.stringify(updated));
  showToast('💔 Removed from wishlist');
  setTimeout(() => location.reload(), 500);
};

/* ── Save profile ── */
window.saveProfile = function() {
  const fn = document.getElementById('pFirstName')?.value.trim();
  const ln = document.getElementById('pLastName')?.value.trim();
  const em = document.getElementById('pEmail')?.value.trim();
  if (!fn || !em) { showToast('⚠️ Please fill in name and email', 'error'); return; }
  const user = { name: `${fn} ${ln}`.trim(), email: em };
  localStorage.setItem('propwise_user', JSON.stringify(user));
  showToast('✅ Profile saved successfully!', 'success');
  setTimeout(() => location.reload(), 1000);
};

/* ── Mobile sidebar ── */
window.toggleSidebar = function() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  sidebar?.classList.toggle('open');
  overlay?.classList.toggle('show');
};
window.closeSidebar = function() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('show');
};

/* ── Mobile sidebar toggle handled by responsive.css ── */
