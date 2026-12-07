/* ============================================================
   PropWise – properties.js
   Handles property listings page: filtering, sorting,
   pagination, and URL-param pre-filling.
   ============================================================ */

'use strict';

(function initPropertiesPage() {
  const grid       = document.getElementById('propertiesGrid');
  const pagination = document.getElementById('pagination');
  const resultsEl  = document.getElementById('filterResults');
  if (!grid) return;

  const PAGE_SIZE = 6;
  let currentPage = 1;
  let filtered    = [...window.PROPERTIES];

  /* ── Pre-fill filters from URL params ── */
  const params = new URLSearchParams(window.location.search);
  if (params.get('city'))   document.getElementById('filterCity').value   = capitalise(params.get('city'));
  if (params.get('type'))   document.getElementById('filterType').value   = capitalise(params.get('type'));
  if (params.get('listing')) document.getElementById('filterStatus').value = params.get('listing');
  if (params.get('q'))      document.getElementById('filterSearch').value  = params.get('q');
  if (params.get('budget')) document.getElementById('filterBudget').value  = params.get('budget');

  /* ── Initial render ── */
  applyFiltersInternal();

  /* ── Filter functions ── */
  window.applyFilters = function() {
    currentPage = 1;
    applyFiltersInternal();
  };

  window.clearFilters = function() {
    ['filterCity','filterType','filterBHK','filterBudget','filterStatus'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.getElementById('filterSearch').value = '';
    document.getElementById('sortSelect').value = 'default';
    currentPage = 1;
    applyFiltersInternal();
    showToast('🔄 Filters cleared');
  };

  function applyFiltersInternal() {
    const city   = document.getElementById('filterCity')?.value.toLowerCase();
    const type   = document.getElementById('filterType')?.value.toLowerCase();
    const bhk    = parseInt(document.getElementById('filterBHK')?.value);
    const budget = parseInt(document.getElementById('filterBudget')?.value);
    const status = document.getElementById('filterStatus')?.value.toLowerCase();
    const q      = document.getElementById('filterSearch')?.value.toLowerCase();

    filtered = window.PROPERTIES.filter(p => {
      if (city   && !p.city.toLowerCase().includes(city))     return false;
      if (type   && !p.type.toLowerCase().includes(type))     return false;
      if (bhk    && (bhk >= 4 ? p.bhk < 4 : p.bhk !== bhk)) return false;
      if (budget && p.priceRaw > budget)                      return false;
      if (status && p.status !== status)                      return false;
      if (q      && !p.title.toLowerCase().includes(q) &&
                    !p.city.toLowerCase().includes(q) &&
                    !p.location.toLowerCase().includes(q))    return false;
      return true;
    });

    sortFiltered(document.getElementById('sortSelect')?.value || 'default');
    renderPage();
  }

  window.sortProperties = function() {
    sortFiltered(document.getElementById('sortSelect').value);
    renderPage();
  };

  function sortFiltered(mode) {
    switch (mode) {
      case 'price-asc':  filtered.sort((a,b) => a.priceRaw - b.priceRaw);  break;
      case 'price-desc': filtered.sort((a,b) => b.priceRaw - a.priceRaw);  break;
      case 'newest':     filtered.sort((a,b) => (b.id||0) - (a.id||0));     break;
      case 'area-asc':   filtered.sort((a,b) => a.area - b.area);           break;
      default: break;
    }
  }

  function renderPage() {
    const start = (currentPage - 1) * PAGE_SIZE;
    const page  = filtered.slice(start, start + PAGE_SIZE);
    if (resultsEl) resultsEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'property' : 'properties'} found`;

    if (!page.length) {
      grid.innerHTML = `<div style="grid-column:span 3;text-align:center;padding:60px 0;color:var(--gray-600);">
        <div style="font-size:3rem;margin-bottom:16px;">🏚️</div>
        <h3 style="color:var(--navy);margin-bottom:8px;">No properties found</h3>
        <p>Try adjusting your filters or search term.</p>
        <button class="btn btn-primary btn-sm" style="margin-top:16px;" onclick="clearFilters()">Clear Filters</button>
      </div>`;
      renderPagination(0);
      return;
    }

    grid.innerHTML = page.map(p => createCard(p, window.PROPERTIES.indexOf(p))).join('');
    renderPagination(filtered.length);
  }

  function renderPagination(total) {
    if (!pagination) return;
    const pages = Math.ceil(total / PAGE_SIZE);
    if (pages <= 1) { pagination.innerHTML = ''; return; }
    let html = '';
    for (let i = 1; i <= pages; i++) {
      html += `<button class="btn ${i === currentPage ? 'btn-primary' : 'btn-outline'} btn-sm"
        onclick="goToPage(${i})">${i}</button>`;
    }
    pagination.innerHTML = html;
  }

  window.goToPage = function(n) {
    currentPage = n;
    renderPage();
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  /* ── View toggle ── */
  window.setView = function(view) {
    if (view === 'list') {
      grid.style.gridTemplateColumns = '1fr';
    } else {
      grid.style.gridTemplateColumns = '';
    }
  };

})();

/* ── capitalise helper ── */
function capitalise(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
