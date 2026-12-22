(function () {
  'use strict';

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const root = document.documentElement;
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email');
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copyBtn.textContent = orig; }, 1800);
      } catch (_) {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  let allContributions = [];
  let activeFilter = 'all';
  let searchQuery = '';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCaseStudies(cases) {
    const grid = document.getElementById('caseStudiesGrid');
    if (!grid) return;
    grid.innerHTML = cases.map(c => `
      <article class="case-card">
        <div>
          <div class="case-top">
            <span class="case-repo">${escapeHtml(c.repo)} ★ ${escapeHtml(c.stars)}</span>
            <div class="case-tags">
              <span class="tag">${escapeHtml(c.language)}</span>
            </div>
          </div>
          <h3>${escapeHtml(c.title)}</h3>
          <p class="case-detail"><strong>Problem:</strong> ${escapeHtml(c.problem)}</p>
          <p class="case-detail"><strong>Root Cause &amp; Fix:</strong> ${escapeHtml(c.solution)}</p>
        </div>
        <a class="case-link" href="${escapeHtml(c.prUrl)}" target="_blank" rel="noopener">
          Verify Merged PR #${escapeHtml(c.prNumber)} ↗
        </a>
      </article>
    `).join('');
  }

  function renderContributions() {
    const tbody = document.getElementById('contribBody');
    const badge = document.getElementById('totalBadge');
    if (!tbody) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = allContributions.filter(item => {
      const matchTab = activeFilter === 'all' || (item.categories && item.categories.includes(activeFilter));
      if (!matchTab) return false;
      if (!q) return true;
      const hay = `${item.repo} ${item.language} ${item.summary} ${item.pr}`.toLowerCase();
      return hay.includes(q);
    });

    if (badge) badge.textContent = filtered.length;

    tbody.innerHTML = filtered.map(item => `
      <tr>
        <td>
          <a class="repo-link" href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener">${escapeHtml(item.repo)}</a>
          <span class="stars-pill">${item.stars === 'NVIDIA' || item.stars === 'OSS' ? escapeHtml(item.stars) : '★ ' + escapeHtml(item.stars)}</span>
        </td>
        <td>
          <a class="pr-badge" href="${escapeHtml(item.prUrl)}" target="_blank" rel="noopener">
            <span class="merged-dot"></span>
            ${escapeHtml(item.pr)} (${escapeHtml(item.status)}) ↗
          </a>
        </td>
        <td><span class="tag mono">${escapeHtml(item.language)}</span></td>
        <td>${escapeHtml(item.summary)}</td>
      </tr>
    `).join('');
  }

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter') || 'all';
      renderContributions();
    });
  });

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderContributions();
    });
  }

  fetch('portfolio.json', { cache: 'no-cache' })
    .then(r => r.json())
    .then(data => {
      renderCaseStudies(data.caseStudies || []);
      allContributions = data.contributions || [];
      renderContributions();
    })
    .catch(err => console.error('Failed to load portfolio data:', err));
})();
