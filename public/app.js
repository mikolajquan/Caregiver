// app.js — CareGiver v2 Frontend

const API = '';
const DAYS_ALL = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

// ═══════════════════════════════════════════════════════════════════════════════
// ROUTING
// ═══════════════════════════════════════════════════════════════════════════════

function navigateTo(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  const v = document.getElementById(`view-${id}`);
  if (v) v.classList.add('active');
  const n = document.querySelector(`.nav-link[data-view="${id}"]`);
  if (n) n.classList.add('active');
  if (id === 'dashboard')  loadDashboard();
  if (id === 'caregivers') loadCaregivers();
  if (id === 'clients')    loadClients();
  if (id === 'match')      loadMatchRail();
  if (id === 'confirmed')  loadConfirmed();
}

document.querySelectorAll('[data-view]').forEach(el => {
  el.addEventListener('click', () => navigateTo(el.dataset.view));
});

// ═══════════════════════════════════════════════════════════════════════════════
// UTILS
// ═══════════════════════════════════════════════════════════════════════════════

async function api(path, opts = {}) {
  const r = await fetch(API + path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  return r.json();
}

function toast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast${type ? ' ' + type : ''}`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 3500);
}

function initial(name) {
  return (name || '?')[0].toUpperCase();
}

function starRating(r) {
  return `★ ${(+r).toFixed(1)}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

async function loadDashboard() {
  const [statsRes, cgRes, clRes] = await Promise.all([
    api('/api/stats'), api('/api/caregivers'), api('/api/clients')
  ]);

  if (statsRes.success) {
    const d = statsRes.data;
    document.getElementById('ds-cg').textContent = d.totalCaregivers;
    document.getElementById('ds-cl').textContent = d.totalClients;
    document.getElementById('ds-mt').textContent = d.totalMatches;
    document.getElementById('ds-cf').textContent = d.confirmedMatches;
    document.getElementById('tp-caregivers').textContent = `${d.totalCaregivers} caregivers`;
    document.getElementById('tp-matches').textContent   = `${d.totalMatches} matches`;
  }

  // Hero stacked cards
  if (cgRes.success) {
    const top3 = cgRes.data.slice(0, 3);
    document.getElementById('hero-stack').innerHTML = top3.map(cg => `
      <div class="hero-mini-card">
        <div class="hmc-dot" style="background:${cg.color}"></div>
        <div class="hmc-name">${cg.fullName || cg.name}</div>
        <div class="hmc-spec">${cg.specialties[0]}</div>
      </div>
    `).join('');

    // Featured strip — first 3
    document.getElementById('featured-strip').innerHTML = cgRes.data.slice(0, 3).map(cg => `
      <div class="fs-card">
        <div class="fs-banner" style="background:${cg.color}"></div>
        <div class="fs-body">
          <div class="fs-name">${cg.fullName || cg.name}</div>
          <div class="fs-tagline">"${cg.tagline}"</div>
          <div class="fs-chips">
            ${cg.specialties.map(s => `<span class="fs-chip">${s}</span>`).join('')}
          </div>
          <div class="fs-meta">
            <span>${starRating(cg.rating)}</span>
            <span>${cg.experience}yr exp</span>
            <span>$${cg.hourlyRate}/hr</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Client strip
  if (clRes.success) {
    document.getElementById('client-strip').innerHTML = clRes.data.map(cl => `
      <div class="cs-card" onclick="goMatch('${cl.id}')">
        <div class="cs-avatar"><span>${initial(cl.name)}</span></div>
        <div class="cs-name">${cl.name}</div>
        <div class="cs-need">${cl.needs[0]}</div>
        <button class="cs-action">Match →</button>
      </div>
    `).join('');
  }
}

function goMatch(clientId) {
  navigateTo('match');
  setTimeout(() => selectClient(clientId), 120);
}

// ═══════════════════════════════════════════════════════════════════════════════
// CAREGIVERS
// ═══════════════════════════════════════════════════════════════════════════════

async function loadCaregivers() {
  const res = await api('/api/caregivers');
  if (!res.success) return;

  document.getElementById('cg-editorial-grid').innerHTML = res.data.map(cg => `
    <div class="cg-card">
      <div class="cg-accent-bar" style="background:${cg.color}"></div>
      <div class="cg-content">
        <div class="cg-header">
          <div class="cg-name-block">
            <div class="cg-full-name">${cg.fullName || cg.name}</div>
            <div class="cg-tagline">"${cg.tagline}"</div>
          </div>
          <div class="cg-rate-block">
            <div class="cg-rate">$${cg.hourlyRate}</div>
            <div class="cg-rate-sub">per hour</div>
            <div style="margin-top:4px" class="rating-badge">${starRating(cg.rating)}</div>
          </div>
        </div>
        <p class="cg-bio">${cg.bio}</p>
        <div class="cg-specialties">
          ${cg.specialties.map(s => `<span class="spec-tag">${s}</span>`).join('')}
        </div>
        <div class="cg-footer">
          <div class="cg-meta">
            <span>📍 ${cg.location}</span>
            <span>🗣 ${cg.languages.join(', ')}</span>
            <span>${cg.experience} years</span>
          </div>
          <div class="cg-avail">
            ${DAYS_ALL.map(d => `
              <div class="day-dot ${cg.availability.includes(d) ? 'on' : ''}" title="${d}">
                ${d.slice(0,1)}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENTS
// ═══════════════════════════════════════════════════════════════════════════════

async function loadClients() {
  const res = await api('/api/clients');
  if (!res.success) return;

  document.getElementById('client-editorial-grid').innerHTML = res.data.map(cl => `
    <div class="cl-card">
      <div class="cl-top">
        <div class="cl-avatar">${initial(cl.name)}</div>
        <div>
          <div class="cl-full-name">${cl.fullName || cl.name}</div>
          <div class="cl-meta">Age ${cl.age} · ${cl.location} · 🗣 ${(cl.languages||['English']).join(', ')}</div>
        </div>
      </div>
      <div class="cl-body">
        <div class="cl-needs">
          ${cl.needs.map(n => `<span class="cl-need-tag">${n}</span>`).join('')}
        </div>
        ${cl.notes ? `<p class="cl-notes">"${cl.notes}"</p>` : ''}
        <div class="cl-days">
          ${cl.preferredDays.map(d => `<span class="cl-day">${d.slice(0,3)}</span>`).join('')}
        </div>
        <button class="btn-match-cl" onclick="goMatch('${cl.id}')">Find a Match</button>
      </div>
    </div>
  `).join('');
}

// Modal
document.getElementById('add-client-btn').addEventListener('click', () => {
  document.getElementById('client-modal').classList.remove('hidden');
});
document.getElementById('close-client-modal').addEventListener('click', () => {
  document.getElementById('client-modal').classList.add('hidden');
});
document.getElementById('save-client-btn').addEventListener('click', async () => {
  const name     = document.getElementById('client-name').value.trim();
  const age      = parseInt(document.getElementById('client-age').value);
  const location = document.getElementById('client-location').value.trim();
  const notes    = document.getElementById('client-notes').value.trim();
  const needs    = [...document.querySelectorAll('#needs-pills input:checked')].map(i => i.value);
  const days     = [...document.querySelectorAll('#days-pills input:checked')].map(i => i.value);

  if (!name || !age || !location || !needs.length || !days.length) {
    toast('Please complete all required fields', 'error'); return;
  }
  const res = await api('/api/clients', {
    method: 'POST',
    body: JSON.stringify({ name, fullName: name, age, location, notes, needs, preferredDays: days, languages: ['English'] })
  });
  if (res.success) {
    toast(`${name} added to the roster`, 'success');
    document.getElementById('client-modal').classList.add('hidden');
    loadClients();
    loadDashboard();
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// MATCHING
// ═══════════════════════════════════════════════════════════════════════════════

let _activeClientId = null;

async function loadMatchRail() {
  const res = await api('/api/clients');
  if (!res.success) return;
  document.getElementById('match-rail').innerHTML = res.data.map(cl => `
    <div class="rail-item" id="rail-${cl.id}" onclick="selectClient('${cl.id}')">
      <div class="rail-item-name">${cl.name}</div>
      <div class="rail-item-need">${cl.needs[0]}${cl.needs.length > 1 ? ` +${cl.needs.length - 1}` : ''}</div>
    </div>
  `).join('');
}

async function selectClient(clientId) {
  _activeClientId = clientId;

  document.querySelectorAll('.rail-item').forEach(r => r.classList.remove('selected'));
  const ri = document.getElementById(`rail-${clientId}`);
  if (ri) ri.classList.add('selected');

  document.getElementById('match-placeholder').classList.add('hidden');
  const out = document.getElementById('match-output');
  out.classList.remove('hidden');
  out.innerHTML = `<div style="padding:40px;text-align:center;color:var(--charcoal-3);font-style:italic">Curating your matches…</div>`;

  const res = await api(`/api/match/client/${clientId}`);
  if (!res.success) { out.innerHTML = `<p>Error loading matches.</p>`; return; }

  const { client, matches } = res;

  if (!matches.length) {
    out.innerHTML = `<div class="match-empty"><div class="match-empty-icon">–</div><p>No compatible caregivers found.</p></div>`;
    return;
  }

  out.innerHTML = `
    <div class="match-result-banner">
      <div class="mrb-client-initial">${initial(client.name)}</div>
      <div>
        <div class="mrb-title">Matches for ${client.fullName || client.name}</div>
        <div class="mrb-sub">${matches.length} caregiver${matches.length !== 1 ? 's' : ''} ranked by compatibility · ${client.preferredDays.join(', ')}</div>
      </div>
    </div>
    <div class="match-cards">
      ${matches.map((m, i) => buildMatchCard(m, i === 0)).join('')}
    </div>
  `;

  // Animate score bars
  requestAnimationFrame(() => {
    setTimeout(() => {
      matches.forEach(m => {
        const bar = document.getElementById(`mcbar-${m.caregiver.id}`);
        if (bar) bar.style.width = m.percentage + '%';
      });
    }, 80);
  });
}

function buildMatchCard(m, isBest) {
  const cg = m.caregiver;
  const pctColor = m.percentage >= 75 ? cg.color : (m.percentage >= 45 ? '#c4998a' : '#aaa');
  return `
    <div class="match-card ${isBest ? 'best' : ''}">
      <div class="mc-stripe" style="background:${cg.color}"></div>
      <div class="mc-body">
        <div class="mc-top">
          <div class="mc-name-block">
            <div class="mc-name">
              ${cg.fullName || cg.name}
              ${isBest ? '<span class="best-label">Best Match</span>' : ''}
            </div>
            <div class="mc-tagline">${cg.tagline}</div>
          </div>
          <div class="mc-score">
            <div class="mc-pct">${m.percentage}<span style="font-size:16px;color:var(--charcoal-3)">%</span></div>
            <div class="mc-pct-label">match score</div>
          </div>
        </div>

        <div class="mc-bar-wrap">
          <div class="mc-bar-fill" id="mcbar-${cg.id}" style="background:linear-gradient(90deg,${cg.color}88,${cg.color})"></div>
        </div>

        <div class="mc-breakdown">
          ${m.breakdown.map(b => `
            <div class="breakdown-pill">
              ${b.factor}
              <span class="bp-pts">+${b.points}</span>
            </div>
          `).join('')}
        </div>

        <div class="mc-footer">
          <div class="mc-shared-days">
            <strong>Shared days:</strong>
            ${m.sharedDays.length ? m.sharedDays.join(', ') : '—'}
            &nbsp;·&nbsp; $${cg.hourlyRate}/hr &nbsp;·&nbsp; ${starRating(cg.rating)}
          </div>
          <button class="btn-confirm-match" onclick="confirmMatch('${_activeClientId}','${cg.id}',this)">
            Confirm Match
          </button>
        </div>
      </div>
    </div>
  `;
}

async function confirmMatch(clientId, caregiverId, btn) {
  btn.disabled = true;
  btn.textContent = 'Confirming…';
  const res = await api('/api/match/confirm', {
    method: 'POST',
    body: JSON.stringify({ clientId, caregiverId })
  });
  if (res.success) {
    btn.textContent = '✦ Matched';
    btn.classList.add('done');
    toast('Match confirmed ✦', 'success');
    loadDashboard();
  } else {
    btn.disabled = false;
    btn.textContent = 'Confirm Match';
    toast(res.message || 'Already matched', 'error');
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIRMED
// ═══════════════════════════════════════════════════════════════════════════════

async function loadConfirmed() {
  const res = await api('/api/matches');
  const el  = document.getElementById('confirmed-list');

  if (!res.success || !res.data.length) {
    el.innerHTML = `
      <div class="conf-empty">
        <div style="font-size:40px;margin-bottom:12px">✦</div>
        <div style="font-family:var(--font-serif);font-size:24px;font-weight:300;margin-bottom:8px">No matches yet</div>
        <p style="font-size:13px;color:var(--charcoal-3)">Use <em>Find a Match</em> to create your first care pairing.</p>
      </div>`;
    return;
  }

  el.innerHTML = res.data.map(m => {
    const cl = m.client   || {};
    const cg = m.caregiver|| {};
    return `
      <div class="conf-pair">
        <div class="cp-side">
          <div class="cp-initial" style="background:var(--rose-pale);color:var(--rose)">${initial(cl.name)}</div>
          <div>
            <div class="cp-name">${cl.fullName || cl.name || '—'}</div>
            <div class="cp-role">Client · ${(cl.needs||[]).slice(0,1).join('')}</div>
          </div>
        </div>
        <div class="cp-connector">
          <div class="cp-connector-icon">✦</div>
          <div class="cp-connector-label">Paired</div>
        </div>
        <div class="cp-side">
          <div class="cp-initial" style="background:${cg.color || '#e8e0d8'}22;color:${cg.color || '#b8943f'};border:1px solid ${cg.color || '#b8943f'}44">${initial(cg.name)}</div>
          <div>
            <div class="cp-name">${cg.fullName || cg.name || '—'}</div>
            <div class="cp-role">Caregiver · $${cg.hourlyRate || '–'}/hr</div>
          </div>
        </div>
        <div class="cp-actions">
          <span class="cp-status">
            <span class="status-dot ${m.status}"></span>
            ${m.status.charAt(0).toUpperCase() + m.status.slice(1)}
          </span>
          ${m.status === 'pending'
            ? `<button class="btn-activate" onclick="activateMatch('${m.id}',this)">Activate</button>`
            : `<button class="btn-activate" style="background:var(--teal);border-color:var(--teal);color:#fff">✓ Active</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

async function activateMatch(id, btn) {
  const res = await api(`/api/matches/${id}`, {
    method: 'PATCH', body: JSON.stringify({ status: 'confirmed' })
  });
  if (res.success) {
    toast('Partnership activated', 'success');
    loadConfirmed();
    loadDashboard();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════════════════════

navigateTo('dashboard');
