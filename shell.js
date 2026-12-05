'use strict';

(() => {
  const base = document.documentElement.dataset.base || './';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* 1. Toast Helper */
  let toastEl = $('#site-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'site-toast';
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }

  let toastTimer = null;
  function notify(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('visible');
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2400);
  }
  window.gaugeNotify = notify;

  /* 2. Theme Toggle (Default Dark; Persisted light/dark) */
  const themeBtn = $('#theme-toggle');
  const sunSvg = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
  const moonSvg = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

  function applyTheme(mode) {
    const resolved = mode === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = resolved;
    if (themeBtn) {
      const next = resolved === 'dark' ? 'Light' : 'Dark';
      themeBtn.setAttribute('aria-label', `Switch to ${next.toLowerCase()} theme`);
      themeBtn.setAttribute('aria-pressed', String(resolved === 'light'));
      themeBtn.innerHTML = `${resolved === 'dark' ? sunSvg : moonSvg}<span>${next}</span>`;
    }
  }

  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    const saved = (param === 'light' || param === 'dark') ? param : (localStorage.getItem('gauge-site-theme') || 'dark');
    applyTheme(saved);
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('gauge-site-theme', next);
        applyTheme(next);
      });
    }
  } catch {
    applyTheme('dark');
  }

  /* 3. Mobile Primary Nav & Docs Sidebar Drawers */
  const mobileNavBtn = $('#mobile-nav-btn');
  const mobileDrawer = $('#mobile-drawer');
  if (mobileNavBtn && mobileDrawer) {
    mobileNavBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileNavBtn.setAttribute('aria-expanded', String(open));
    });
  }

  const docsSidebarBtn = $('#docs-sidebar-btn');
  const docsSidebar = $('.docs-sidebar');
  if (docsSidebarBtn && docsSidebar) {
    docsSidebarBtn.addEventListener('click', () => {
      const open = docsSidebar.classList.toggle('open');
      docsSidebarBtn.setAttribute('aria-expanded', String(open));
    });
    $$('.sidebar-link', docsSidebar).forEach((link) => {
      link.addEventListener('click', () => {
        docsSidebar.classList.remove('open');
        docsSidebarBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 4. Collapsible Docs Sidebar Groups */
  $$('.sidebar-group-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.sidebar-group');
      if (!group) return;
      const collapsed = group.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
    });
  });

  /* 5. Right-Rail Auto-Built Scroll-Spy TOC */
  const tocList = $('#docs-toc-list');
  const docsMain = $('.docs-main');
  if (tocList && docsMain) {
    const headings = $$('h2[id], h3[id]', docsMain);
    if (headings.length > 0) {
      tocList.innerHTML = headings
        .map((h) => {
          const cls = h.tagName === 'H3' ? 'toc-sub' : '';
          return `<li><a href="#${h.id}" class="${cls}" data-toc-id="${h.id}">${h.textContent.trim()}</a></li>`;
        })
        .join('');

      const tocLinks = $$('[data-toc-id]', tocList);
      function setActiveToc(id) {
        tocLinks.forEach((a) => a.classList.toggle('active', a.dataset.tocId === id));
      }

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            const visible = entries.filter((e) => e.isIntersecting);
            if (visible.length > 0) {
              setActiveToc(visible[0].target.id);
            }
          },
          { rootMargin: '-84px 0px -65% 0px', threshold: 0.05 }
        );
        headings.forEach((h) => io.observe(h));
      }
      setActiveToc(headings[0].id);
    }
  }

  /* 6. Global Cmd+K / Ctrl+K Search Modal */
  const index = Array.isArray(window.GAUGE_SEARCH_INDEX) ? window.GAUGE_SEARCH_INDEX : [];
  const backdrop = document.createElement('div');
  backdrop.className = 'search-backdrop';
  backdrop.id = 'search-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Search Gauge documentation');
  backdrop.innerHTML = `
    <div class="search-modal">
      <div class="search-input-row">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="global-search-input" type="search" placeholder="Search SDKs, ADRs, harness adapters, collector API, benchmarks..." autocomplete="off" spellcheck="false">
        <button class="btn sm ghost" type="button" id="close-search-btn">Esc</button>
      </div>
      <div class="search-results" id="global-search-results" role="listbox"></div>
      <div class="search-foot">
        <span>↑↓ Navigate · ↵ Open · Esc Close</span>
        <span>${index.length} indexed entries</span>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const searchInput = $('#global-search-input', backdrop);
  const resultsEl = $('#global-search-results', backdrop);
  let filtered = index.slice(0, 8);
  let selectedIdx = 0;

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      filtered = index.slice(0, 8);
    } else {
      const terms = q.split(/\s+/);
      filtered = index
        .map((item) => {
          const hay = `${item.title} ${item.section} ${item.keywords} ${item.summary}`.toLowerCase();
          if (!terms.every((t) => hay.includes(t))) return null;
          let score = 0;
          if (item.title.toLowerCase().includes(q)) score += 6;
          if (item.keywords.toLowerCase().includes(q)) score += 3;
          return { item, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map((x) => x.item);
    }

    selectedIdx = 0;
    if (filtered.length === 0) {
      resultsEl.innerHTML = `<div class="search-empty">No matching docs or commands for "${query.replace(/[<>&"]/g, '')}".</div>`;
      return;
    }

    resultsEl.innerHTML = filtered
      .map(
        (item, i) => `
      <a class="search-item${i === 0 ? ' selected' : ''}" href="${base}${item.href}" role="option" aria-selected="${i === 0}">
        <div>
          <div class="search-item-title">${item.title}</div>
          <div class="search-item-summary">${item.summary}</div>
        </div>
        <span class="search-item-section">${item.section}</span>
      </a>`
      )
      .join('');
  }

  function highlightSelection() {
    $$('.search-item', resultsEl).forEach((el, i) => {
      const active = i === selectedIdx;
      el.classList.toggle('selected', active);
      el.setAttribute('aria-selected', String(active));
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function openSearch() {
    backdrop.classList.add('open');
    searchInput.value = '';
    renderResults('');
    setTimeout(() => searchInput.focus(), 10);
  }

  function closeSearch() {
    backdrop.classList.remove('open');
  }

  $('#open-search-btn')?.addEventListener('click', openSearch);
  $('#close-search-btn', backdrop)?.addEventListener('click', closeSearch);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) closeSearch();
  });

  searchInput.addEventListener('input', () => renderResults(searchInput.value));
  searchInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeSearch();
      return;
    }
    if (ev.key === 'ArrowDown' && filtered.length > 0) {
      ev.preventDefault();
      selectedIdx = (selectedIdx + 1) % filtered.length;
      highlightSelection();
    } else if (ev.key === 'ArrowUp' && filtered.length > 0) {
      ev.preventDefault();
      selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
      highlightSelection();
    } else if (ev.key === 'Enter' && filtered[selectedIdx]) {
      ev.preventDefault();
      window.location.href = `${base}${filtered[selectedIdx].href}`;
    }
  });

  document.addEventListener('keydown', (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      if (backdrop.classList.contains('open')) closeSearch();
      else openSearch();
    } else if (
      ev.key === '/' &&
      !backdrop.classList.contains('open') &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
    ) {
      ev.preventDefault();
      openSearch();
    } else if (ev.key === 'Escape' && backdrop.classList.contains('open')) {
      closeSearch();
    }
  });

  /* 7. Universal Copy Button Handler */
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied.`);
    } catch {
      notify('Clipboard unavailable — select text to copy.');
    }
  }
  window.gaugeCopy = copyText;

  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.copy-btn');
    if (!btn) return;
    const targetId = btn.dataset.copyTarget;
    let text = '';
    if (targetId) {
      text = document.getElementById(targetId)?.textContent || '';
    } else {
      const frame = btn.closest('.code-frame');
      text = frame?.querySelector('pre code, pre')?.textContent || '';
    }
    if (text) copyText(text, btn.dataset.copyLabel || 'Snippet');
  });

  /* 8. Client-Side Design Partner Pilot Brief Dialog */
  const dialog = $('#intake-dialog');
  ['#open-intake-btn', '#open-intake-btn-2'].forEach((sel) => {
    $(sel)?.addEventListener('click', () => dialog?.showModal());
  });

  $('#intake-form')?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = new FormData(ev.currentTarget);
    const brief = [
      'GAUGE DESIGN PARTNER PILOT BRIEF (2-WEEK EVALUATION)',
      `Team: ${form.get('company')}`,
      `Primary Surface: ${form.get('surface')}`,
      `Stack & Scale: ${form.get('stack')}`,
      `Target Outcome: ${form.get('goal') || 'Baseline AI unit economics & metadata-only harness attribution'}`,
      'Privacy Posture: prompt_logging=false, self-hosted PostgreSQL + Caddy Docker Compose kit'
    ].join('\n');
    const pre = $('#generated-brief');
    if (pre) {
      pre.textContent = brief;
      pre.style.display = 'block';
    }
    await copyText(brief, 'Pilot brief');
  });
})();
