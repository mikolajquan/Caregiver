// app.js — CareConnect v3 (Clean)

const API = '';
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const DAYS_SHORT = ['Mo','Tu','We','Th','Fr','Sa','Su'];

// hsl avatar color from hue
const avColor = (hue) => `hsl(${hue},55%,48%)`;

// ═══════════════════════════════════
// ROUTER
// ═══════════════════════════════════

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  caregivers: 'Caregivers',
  clients: 'Clients',
  match: 'Find a Match',
  confirmed: 'Confirmed Matches'
};

function nav(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`view-${id}`)?.classList.add('active');
  document.querySelector(`.nav-btn[data-view="${id}"]`)?.classList.add('active');
  document.getElementById('page-title').textContent = PAGE_TITLES[id] || '';

  const ta = document.getElementById('topbar-action');
  ta.innerHTML = id === 'clients'
    ? `<button class="btn-primary" id="open-modal">+ Add Client</button>`
    : '';
  if (id === 'clients') document.getElementById('open-modal')?.addEventListener('click', () => openModal());

  if (id === 'dashboard')  loadDashboard();
  if (id === 'caregivers') loadCaregivers();
  if (id === 'clients')    loadClients();
  if (id === 'match')      loadMatchPane();
  if (id === 'confirmed')  loadConfirmed();
}

document.querySelectorAll('[data-view]').forEach(el =>
  el.addEventListener('click', () => nav(el.dataset.view))
);

// ═══════════════════════════════════
// API
// ═══════════════════════════════════

async function api(path, opts = {}) {
  const r = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  return r.json();
}

// ═══════════════════════════════════
// TOAST
// ═══════════════════════════════════

function toast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast${type ? ' ' + type : ''}`;
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.add('hidden'), 3200);
}

// ═══════════════════════════════════
// HELPERS
// ═══════════════════════════════════

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function avatarEl(text, hue, cls, extra = '') {
  return `<div class="${cls}" style="background:${avColor(hue || 210)}"${extra}>${text}</div>`;
}

function dayPips(available) {
  return `<div class="day-row">${DAYS.map((d, i) => `
    <div class="day-pip ${available.includes(d) ? 'on' : 'off'}" title="${d}">${DAYS_SHORT[i]}</div>
  `).join('')}</div>`;
}

function starRating(r) {
  return `★ ${(+r).toFixed(1)}`;
}

// ═══════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════

async function loadDashboard() {
  const [st, cgR, clR] = await Promise.all([
    api('/api/stats'), api('/api/caregivers'), api('/api/clients')
  ]);

  if (st.success) {
    document.getElementById('s-cg').textContent = st.data.totalCaregivers;
    document.getElementById('s-cl').textContent = st.data.totalClients;
    document.getElementById('s-mt').textContent = st.data.totalMatches;
    document.getElementById('s-cf').textContent = st.data.confirmedMatches;
    // sidebar badges
    document.getElementById('nb-cg').textContent = st.data.totalCaregivers;
    document.getElementById('nb-cl').textContent = st.data.totalClients;
    document.getElementById('nb-mt').textContent = st.data.totalMatches || '';
  }

  if (cgR.success) {
    document.getElementById('d-caregivers').innerHTML = cgR.data.slice(0, 5).map(cg => `
      <div class="row-item">
        ${avatarEl(cg.initials || initials(cg.name), cg.hue, 'avatar')}
        <div>
          <div class="row-name">${cg.name}</div>
          <div class="row-sub">${cg.specialties[0]} · ${cg.location}</div>
        </div>
        <div class="row-right">
          <span class="badge amber">${starRating(cg.rating)}</span>
        </div>
      </div>
    `).join('');
  }

  if (clR.success) {
    document.getElementById('d-clients').innerHTML = clR.data.slice(0, 5).map(cl => `
      <div class="row-item">
        <div class="avatar" style="background:#e5e7eb;color:#374151;font-size:12px;font-weight:700">
          ${cl.initials || initials(cl.name)}
        </div>
        <div>
          <div class="row-name">${cl.name}</div>
          <div class="row-sub">${cl.needs.slice(0,2).join(', ')} · Age ${cl.age}</div>
        </div>
        <div class="row-right">
          <button class="btn-primary" style="padding:5px 13px;font-size:12px"
            onclick="goMatch('${cl.id}')">Match →</button>
        </div>
      </div>
    `).join('');
  }
}

function goMatch(clientId) {
  nav('match');
  setTimeout(() => selectClient(clientId), 80);
}

// ═══════════════════════════════════
// CAREGIVERS
// ═══════════════════════════════════

async function loadCaregivers() {
  const res = await api('/api/caregivers');
  if (!res.success) return;
  document.getElementById('cg-grid').innerHTML = res.data.map(cg => `
    <div class="cg-card">
      <div class="cg-card-top">
        <div class="cg-av" style="background:${avColor(cg.hue)}">${cg.initials || initials(cg.name)}</div>
        <div style="flex:1;min-width:0">
          <div class="cg-name">${cg.name}</div>
          <div class="cg-location">📍 ${cg.location}</div>
        </div>
        <div class="cg-rating">★ ${(+cg.rating).toFixed(1)}</div>
      </div>
      <p class="cg-bio">${cg.bio}</p>
      <div class="cg-tags">
        ${cg.specialties.map(s => `<span class="tag">${s}</span>`).join('')}
      </div>
      <div class="cg-footer">
        <div>
          <div class="cg-rate">$${cg.hourlyRate}<span>/hr</span></div>
          <div style="font-size:11px;color:var(--txt-3);margin-top:2px">${cg.experience} yrs · 🗣 ${cg.languages.join(', ')}</div>
        </div>
        ${dayPips(cg.availability)}
      </div>
    </div>
  `).join('');
}

// ═══════════════════════════════════
// CLIENTS
// ═══════════════════════════════════

async function loadClients() {
  const res = await api('/api/clients');
  if (!res.success) return;
  document.getElementById('cl-grid').innerHTML = res.data.map(cl => `
    <div class="cl-card">
      <div class="cl-card-head">
        <div class="cl-av">${cl.initials || initials(cl.name)}</div>
        <div>
          <div class="cl-name">${cl.name}</div>
          <div class="cl-meta">Age ${cl.age} · ${cl.location} · 🗣 ${(cl.languages||['English']).join(', ')}</div>
        </div>
      </div>
      <div class="cl-card-body">
        <div class="need-tags">${cl.needs.map(n => `<span class="need-tag">${n}</span>`).join('')}</div>
        ${cl.notes ? `<p class="cl-notes">${cl.notes}</p>` : ''}
        <div class="cl-days-row">${cl.preferredDays.map(d => `<span class="cl-day">${d.slice(0,3)}</span>`).join('')}</div>
        <button class="btn-match" onclick="goMatch('${cl.id}')">Find a Match →</button>
      </div>
    </div>
  `).join('');
}

// Modal
function openModal() {
  document.getElementById('cl-modal').classList.remove('hidden');
}

document.getElementById('close-modal').addEventListener('click', () => {
  document.getElementById('cl-modal').classList.add('hidden');
});

document.getElementById('save-client').addEventListener('click', async () => {
  const name  = document.getElementById('f-name').value.trim();
  const age   = parseInt(document.getElementById('f-age').value);
  const loc   = document.getElementById('f-loc').value.trim();
  const notes = document.getElementById('f-notes').value.trim();
  const needs = [...document.querySelectorAll('#f-needs input:checked')].map(i => i.value);
  const days  = [...document.querySelectorAll('#f-days input:checked')].map(i => i.value);

  if (!name || !age || !loc || !needs.length || !days.length) {
    toast('Please fill in all required fields', 'error'); return;
  }

  const inits = name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  const res = await api('/api/clients', {
    method: 'POST',
    body: JSON.stringify({ name, initials: inits, age, location: loc, notes, needs, preferredDays: days, languages: ['English'] })
  });

  if (res.success) {
    toast(`${name} added successfully`, 'success');
    document.getElementById('cl-modal').classList.add('hidden');
    loadClients();
    loadDashboard();
    // Reset form
    ['f-name','f-age','f-loc','f-notes'].forEach(id => document.getElementById(id).value = '');
    document.querySelectorAll('#f-needs input, #f-days input').forEach(el => el.checked = false);
  }
});

// ═══════════════════════════════════
// MATCH
// ═══════════════════════════════════

let _selectedClient = null;

async function loadMatchPane() {
  const res = await api('/api/clients');
  if (!res.success) return;
  document.getElementById('match-list').innerHTML = res.data.map(cl => `
    <div class="match-client-item" id="mci-${cl.id}" onclick="selectClient('${cl.id}')">
      <div class="mc-item-name">${cl.name}</div>
      <div class="mc-item-need">${cl.needs[0]}${cl.needs.length > 1 ? ` +${cl.needs.length-1}` : ''}</div>
    </div>
  `).join('');

  if (_selectedClient) selectClient(_selectedClient);
}

async function selectClient(clientId) {
  _selectedClient = clientId;
  document.querySelectorAll('.match-client-item').forEach(el => el.classList.remove('selected'));
  document.getElementById(`mci-${clientId}`)?.classList.add('selected');

  document.getElementById('match-empty').classList.add('hidden');
  const out = document.getElementById('match-results');
  out.classList.remove('hidden');
  out.innerHTML = `<div style="padding:40px;text-align:center;color:var(--txt-4)">Finding matches…</div>`;

  const res = await api(`/api/match/client/${clientId}`);
  if (!res.success) { out.innerHTML = `<p style="color:var(--txt-3)">Error loading matches.</p>`; return; }

  const { client: cl, matches } = res;

  if (!matches.length) {
    out.innerHTML = `<div class="match-empty" style="display:flex">
      <div class="empty-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
      <p class="empty-title">No matches found</p>
      <p class="empty-sub">No caregivers matched this client's criteria.</p>
    </div>`;
    return;
  }

  out.innerHTML = `
    <div class="match-header">
      <div class="mh-av">${cl.initials || initials(cl.name)}</div>
      <div>
        <div class="mh-title">Matches for ${cl.name}</div>
        <div class="mh-sub">${cl.needs.join(' · ')} · ${cl.preferredDays.join(', ')}</div>
      </div>
      <div class="mh-count">${matches.length} result${matches.length !== 1 ? 's' : ''}</div>
    </div>
    <div class="result-list">
      ${matches.map((m, i) => buildResultCard(m, i === 0)).join('')}
    </div>
  `;

  requestAnimationFrame(() => {
    setTimeout(() => {
      matches.forEach(m => {
        const bar = document.getElementById(`bar-${m.caregiver.id}`);
        if (bar) bar.style.width = m.percentage + '%';
      });
    }, 60);
  });
}

function buildResultCard(m, best) {
  const cg = m.caregiver;
  return `
    <div class="result-card ${best ? 'top-pick' : ''}">
      <div class="result-card-top">
        <div class="rc-av" style="background:${avColor(cg.hue)}">${cg.initials || initials(cg.name)}</div>
        <div style="flex:1">
          <div class="rc-name">
            ${cg.name}
            ${best ? '<span class="best-pill">Top Match</span>' : ''}
          </div>
          <div class="rc-spec">${cg.specialties.slice(0,2).join(' · ')} · $${cg.hourlyRate}/hr · ${starRating(cg.rating)}</div>
        </div>
        <div class="rc-score">
          <div class="rc-pct">${m.percentage}<span style="font-size:14px;color:var(--txt-3)">%</span></div>
          <div class="rc-pct-lbl">match</div>
        </div>
      </div>

      <div class="result-bar-wrap">
        <div class="result-bar" id="bar-${cg.id}"
          style="background:${best ? 'var(--brand)' : 'hsl(' + (cg.hue||210) + ',55%,55%)'}"></div>
      </div>

      <div class="result-breakdown">
        ${m.breakdown.map(b => `
          <div class="bd-chip">${b.factor}<span class="bd-pts">+${b.points}</span></div>
        `).join('')}
      </div>

      <div class="result-footer">
        <div class="result-days">
          <strong>Shared days:</strong>
          ${m.sharedDays.length ? m.sharedDays.map(d => d.slice(0,3)).join(', ') : '—'}
        </div>
        <button class="btn-confirm" onclick="confirmMatch('${_selectedClient}','${cg.id}',this)">
          Confirm Match
        </button>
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
    btn.textContent = '✓ Confirmed';
    btn.classList.add('done');
    toast('Match confirmed!', 'success');
    loadDashboard();
  } else {
    btn.disabled = false;
    btn.textContent = 'Confirm Match';
    toast(res.message || 'Already matched', 'error');
  }
}

// ═══════════════════════════════════
// CONFIRMED
// ═══════════════════════════════════

async function loadConfirmed() {
  const res = await api('/api/matches');
  const el = document.getElementById('confirmed-wrap');

  if (!res.success || !res.data.length) {
    el.innerHTML = `
      <div class="conf-empty">
        <div style="font-size:36px;margin-bottom:12px">🤝</div>
        <div style="font-size:16px;font-weight:700;color:var(--txt-2);margin-bottom:6px">No confirmed matches yet</div>
        <p style="font-size:13px;color:var(--txt-4)">Go to <strong>Find Match</strong> to create your first caregiver–client pair.</p>
      </div>`;
    return;
  }

  el.innerHTML = res.data.map(m => {
    const cl = m.client    || {};
    const cg = m.caregiver || {};
    const clInits = cl.initials || initials(cl.name || '?');
    const cgInits = cg.initials || initials(cg.name || '?');
    return `
      <div class="conf-pair">
        <div class="cp-half">
          <div class="cp-av" style="background:#e5e7eb;color:#374151">${clInits}</div>
          <div>
            <div class="cp-name">${cl.name || '—'}</div>
            <div class="cp-role">Client · ${(cl.needs||[]).slice(0,1).join('') || '—'}</div>
          </div>
        </div>
        <div class="cp-arrow">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          <span class="cp-arrow-lbl">Matched</span>
        </div>
        <div class="cp-half">
          <div class="cp-av" style="background:${avColor(cg.hue || 210)};color:#fff">${cgInits}</div>
          <div>
            <div class="cp-name">${cg.name || '—'}</div>
            <div class="cp-role">Caregiver · $${cg.hourlyRate || '–'}/hr</div>
          </div>
        </div>
        <div class="cp-right">
          <span class="status-badge ${m.status}">
            <span class="status-dot"></span>
            ${m.status.charAt(0).toUpperCase() + m.status.slice(1)}
          </span>
          ${m.status === 'pending'
            ? `<button class="btn-activate" onclick="activateMatch('${m.id}',this)">Activate</button>`
            : `<button class="btn-activate" style="background:var(--green-bg);border-color:var(--green);color:var(--green);cursor:default">✓ Active</button>`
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

// ═══════════════════════════════════
// BOOT
// ═══════════════════════════════════

nav('dashboard');
