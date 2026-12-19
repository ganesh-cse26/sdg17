const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtINR = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const waUrl = (phone, msg) => {
  const digits = String(phone || '').replace(/\D/g, '');
  const num = digits.length >= 10 ? digits : '919876543210';
  return `https://wa.me/${num}?text=${encodeURIComponent(msg || 'Hello via Juntos Connect')}`;
};

let manualSdgLock = false;
let activeSdgCard = 'all';

function detectSdgsFromText(text) {
  const lower = (text || '').toLowerCase();
  if (!lower.trim()) return [];
  const scored = SDGS.map(g => {
    let score = 0;
    g.keys.forEach(k => { if (lower.includes(k)) score += (k.includes(' ') ? 2 : 1); });
    return { sdg: g, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
  return scored.map(x => x.sdg);
}

function handleProblemAutoSdg() {
  const title = document.getElementById('probTitle').value;
  const desc = document.getElementById('probDesc').value;
  const matches = detectSdgsFromText(title + ' ' + desc);
  const textEl = document.getElementById('autoSdgText');
  const chipsEl = document.getElementById('autoSdgChips');

  if (!matches.length) {
    textEl.textContent = 'Keep typing your issue (e.g. water, school, hospital, solar, food, jobs, legal) to auto-detect SDG 1–16.';
    chipsEl.innerHTML = '';
    return;
  }

  const top = matches[0];
  if (!manualSdgLock) {
    document.getElementById('probSdg').value = String(top.num);
  }
  textEl.innerHTML = `Detected related category: <strong>SDG ${top.num} · ${esc(top.title)}</strong>`;
  chipsEl.innerHTML = matches.slice(0, 3).map((g, i) => `
    <button type="button" class="chip-btn ${String(g.num) === document.getElementById('probSdg').value ? 'active' : ''}" onclick="selectSuggestedSdg(${g.num})">
      ${i === 0 ? 'Best Match: ' : 'Related: '}SDG ${g.num} (${esc(g.title)})
    </button>
  `).join('');
}

function selectSuggestedSdg(num) {
  manualSdgLock = true;
  document.getElementById('probSdg').value = String(num);
  handleProblemAutoSdg();
}

function onManualSdgChange() {
  manualSdgLock = true;
  handleProblemAutoSdg();
}

function resetAutoSdgLock() {
  manualSdgLock = false;
  handleProblemAutoSdg();
  toast('Auto SDG category matching re-enabled.');
}

function chooseSdgFirstAndPost(num) {
  manualSdgLock = true;
  document.getElementById('probSdg').value = String(num);
  const g = SDGS.find(x => x.num === Number(num));
  document.getElementById('autoSdgText').innerHTML = `Pre-selected <strong>SDG ${num} · ${esc(g.title)}</strong>. Now describe your social problem below.`;
  document.getElementById('autoSdgChips').innerHTML = `<span class="tag tag-sdg">Selected: SDG ${num}</span>`;
  goHomeSection('post-problem');
  document.getElementById('probTitle').focus();
}

function filterPublishedBySdg(num) {
  activeSdgCard = String(num);
  document.getElementById('filterProblemSdg').value = activeSdgCard;
  renderSdgs();
  renderProblems();
  if (num !== 'all') goHomeSection('published-problems');
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function showPage(page) {
  document.getElementById('mainNav').classList.remove('open');
  document.getElementById('homePage').classList.toggle('hidden', page !== 'home');
  document.getElementById('loginPage').classList.toggle('hidden', page !== 'login');
  document.getElementById('dashboardPage').classList.toggle('hidden', page !== 'dashboard');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'dashboard') renderDashboard();
}

function goHomeSection(id) {
  document.getElementById('mainNav').classList.remove('open');
  if (document.getElementById('homePage').classList.contains('hidden')) {
    showPage('home');
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
  } else {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}

function switchAuthTab(tab) {
  const isIn = tab === 'signin';
  document.getElementById('authTabSignIn').classList.toggle('active', isIn);
  document.getElementById('authTabSignUp').classList.toggle('active', !isIn);
  document.getElementById('signinPane').classList.toggle('hidden', !isIn);
  document.getElementById('signupPane').classList.toggle('hidden', isIn);
}

function quickEnterRole(role) {
  const found = (DB.data?.users || SEED_DATA.users).find(u => u.role === role) || SEED_DATA.users[0];
  DB.setUser({ id: found.id, name: found.name, role: found.role, email: found.email, phone: found.phone, city: found.city });
  updateHeader();
  showPage('dashboard');
  toast(`Opened ${roleLabel(role)} Dashboard`);
}

function logoutUser() {
  DB.clearUser();
  updateHeader();
  showPage('home');
  toast('Logged out.');
}

function roleLabel(r) {
  return ({
    public: 'Public / People',
    volunteer: 'Volunteer',
    donor: 'Donor',
    organization: 'Organization',
    ngo: 'NGO'
  })[r] || r;
}

function updateHeader() {
  const u = DB.getUser();
  const loginBtn = document.getElementById('loginNavBtn');
  const dashBtn = document.getElementById('dashNavBtn');
  if (u) {
    loginBtn.textContent = `${u.name.split(' ')[0]} (${roleLabel(u.role)})`;
    loginBtn.onclick = () => showPage('dashboard');
    dashBtn.classList.remove('hidden');
  } else {
    loginBtn.textContent = 'Login';
    loginBtn.onclick = () => showPage('login');
    dashBtn.classList.add('hidden');
  }
}

function populateSelects() {
  const opts = SDGS.map(g => `<option value="${g.num}">SDG ${g.num}: ${esc(g.title)}</option>`).join('');
  document.getElementById('probSdg').innerHTML = opts;
  document.getElementById('jSdg').innerHTML = opts;
  document.getElementById('filterProblemSdg').innerHTML = `<option value="all">Filter: All SDGs (1–16)</option>` + opts;
  document.getElementById('famousSdgFilter').innerHTML = `<option value="all">Filter by SDG (1–16)</option>` + opts;
}

function renderHeroStats() {
  const d = DB.data;
  const helpers = d.directory.filter(x => x.role === 'Volunteer' || x.role === 'Expert').length;
  const orgs = d.directory.filter(x => x.role === 'Donor' || x.role === 'NGO').length + FAMOUS_ORGS.length;
  const totalINR = d.problems.reduce((sum, p) => sum + Number(p.amountRaised || 0), 0);
  document.getElementById('heroProblems').textContent = d.problems.length;
  document.getElementById('heroHelpers').textContent = helpers;
  document.getElementById('heroOrgs').textContent = orgs;
  document.getElementById('heroRupees').textContent = fmtINR(totalINR);
}

function renderSdgs() {
  const probs = DB.data.problems;
  document.getElementById('sdgGrid').innerHTML = SDGS.map(g => {
    const count = probs.filter(p => Number(p.sdg) === g.num).length;
    return `
      <article class="sdg-card ${String(g.num) === activeSdgCard ? 'selected' : ''}">
        <div class="sdg-top">
          <span class="sdg-badge">SDG ${g.num}</span>
          <span class="sdg-pill">${count} ${count === 1 ? 'problem' : 'problems'}</span>
        </div>
        <h4>${esc(g.title)}</h4>
        <p>${esc(g.short)}.</p>
        <div class="sdg-btns">
          <button type="button" class="btn-sm" onclick="chooseSdgFirstAndPost(${g.num})">Post Problem</button>
          <button type="button" class="btn-sm outline" onclick="filterPublishedBySdg(${g.num})">View (${count})</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderProblems() {
  const sdgF = document.getElementById('filterProblemSdg').value;
  const q = (document.getElementById('searchProblemInput').value || '').trim().toLowerCase();
  const list = DB.data.problems.filter(p => {
    if (sdgF !== 'all' && String(p.sdg) !== sdgF) return false;
    if (q && !`${p.title} ${p.description} ${p.location} ${p.organizer}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const container = document.getElementById('publishedList');
  if (!list.length) {
    container.innerHTML = `<div class="item" style="grid-column:1/-1"><small>No social problems match this filter yet. Be the first to publish one above!</small></div>`;
    return;
  }
  container.innerHTML = list.map(p => {
    const g = SDGS.find(x => x.num === Number(p.sdg)) || { title: 'SDG' };
    const pct = p.amountNeeded > 0 ? Math.min(100, Math.round((p.amountRaised / p.amountNeeded) * 100)) : 100;
    const matchedHelpers = DB.data.directory.filter(h => Number(h.sdg) === Number(p.sdg)).slice(0, 2);
    const msg = `Hello ${p.organizer}, I saw your problem "${p.title}" (SDG ${p.sdg}) on Juntos Connect and want to help.`;
    return `
      <article class="item">
        <div class="tags">
          <span class="tag tag-sdg">SDG ${p.sdg} · ${esc(g.title)}</span>
          <span class="tag tag-teal">${esc(p.support)}</span>
          <span class="tag tag-gold">${esc(p.status)}</span>
        </div>
        <h4>${esc(p.title)}</h4>
        <small>${esc(p.location)} · Posted by ${esc(p.organizer)} · ${esc(p.date)}</small>
        <p style="margin:0;font-size:13.5px;color:var(--muted)">${esc(p.description)}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:var(--navy)">
          <span>Raised: ${fmtINR(p.amountRaised)} / ${fmtINR(p.amountNeeded)}</span>
          <span>${p.adoptedBy ? 'NGO: ' + esc(p.adoptedBy) : (p.volunteers || []).length + ' volunteer(s)'}</span>
        </div>
        <div class="contact-box">
          <span><strong>WhatsApp:</strong> ${esc(p.whatsapp)}</span>
          ${p.email ? `<span><strong>Email:</strong> ${esc(p.email)}</span>` : ''}
        </div>
        ${matchedHelpers.length ? `<small><strong>Auto-matched SDG ${p.sdg} Helpers:</strong> ${matchedHelpers.map(m => esc(m.name) + ' (' + esc(m.role) + ')').join(', ')}</small>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto">
          <button type="button" class="btn-sm" onclick="openActionModal('${p.id}')">Support / Donate ₹</button>
          <a class="btn btn-sm btn-wa" href="${waUrl(p.whatsapp, msg)}" target="_blank" rel="noopener noreferrer">WhatsApp Organizer ↗</a>
        </div>
      </article>
    `;
  }).join('');
}

function renderColumns() {
  const renderCol = (elId, roleFilter) => {
    const rows = DB.data.directory.filter(x => x.role === roleFilter);
    document.getElementById(elId).innerHTML = rows.map(item => {
      const msg = `Hello ${item.name}, I found your ${item.role} profile (SDG ${item.sdg}) on Juntos Connect.`;
      return `
        <div class="mini-card">
          <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
            <strong>${esc(item.name)}</strong>
            <span class="tag tag-sdg">SDG ${item.sdg}</span>
          </div>
          <span style="color:var(--muted)">${esc(item.skill)} · ${esc(item.city)}</span>
          <span><strong>Phone:</strong> <a href="tel:${esc(item.phone.replace(/\s+/g, ''))}">${esc(item.phone)}</a></span>
          <span><strong>WhatsApp:</strong> ${esc(item.whatsapp)}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px">
            <a class="btn btn-sm btn-wa" href="${waUrl(item.whatsapp, msg)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
            ${item.web ? `<a class="btn btn-sm btn-blue" href="${esc(item.web)}" target="_blank" rel="noopener noreferrer">Official Site ↗</a>` : ''}
          </div>
        </div>
      `;
    }).join('');
  };
  renderCol('colVolunteers', 'Volunteer');
  renderCol('colExperts', 'Expert');
  renderCol('colDonors', 'Donor');
  renderCol('colNgos', 'NGO');
}

function renderFamousOrgs() {
  const f = document.getElementById('famousSdgFilter').value;
  const list = FAMOUS_ORGS.filter(o => f === 'all' || o.sdgs.includes(Number(f)));
  document.getElementById('famousOrgsGrid').innerHTML = list.map(o => `
    <article class="card">
      <div class="tags" style="margin-bottom:8px">
        <span class="tag tag-teal">${esc(o.role)}</span>
        ${o.sdgs.map(n => `<span class="tag tag-sdg">SDG ${n}</span>`).join('')}
      </div>
      <h3 style="margin-top:4px">${esc(o.name)}</h3>
      <p>${esc(o.desc)}</p>
      <div class="contact-box" style="margin-top:10px">
        <span><strong>Support:</strong> ${esc(o.support)}</span>
        <span><strong>Contact:</strong> ${esc(o.phone)}</span>
      </div>
      <div class="card-actions">
        <a class="btn btn-sm btn-navy" href="${esc(o.web)}" target="_blank" rel="noopener noreferrer">Official Website ↗</a>
      </div>
    </article>
  `).join('');
}

function renderDashboard() {
  const u = DB.getUser();
  if (!u) { showPage('login'); return; }
  document.getElementById('dashRoleSwitcher').value = u.role;
  document.getElementById('dashRoleEyebrow').textContent = roleLabel(u.role) + ' Dashboard';
  document.getElementById('dashTitle').textContent = `Welcome, ${u.name}`;
  document.getElementById('dashSubtitle').textContent = `${roleLabel(u.role)} · ${u.city} · WhatsApp: ${u.phone}`;

  const probs = DB.data.problems;
  const totalINR = probs.reduce((s, p) => s + Number(p.amountRaised || 0), 0);
  const statsEl = document.getElementById('dashStats');
  const bodyEl = document.getElementById('dashBody');

  if (u.role === 'public') {
    const mine = probs.filter(p => p.ownerId === u.id || p.organizer === u.name);
    statsEl.innerHTML = `
      <div class="dash-stat"><small>My Posted Problems</small><b>${mine.length}</b></div>
      <div class="dash-stat"><small>Platform Active Needs</small><b>${probs.length}</b></div>
      <div class="dash-stat"><small>Total Funds Raised</small><b>${fmtINR(mine.reduce((s, p) => s + Number(p.amountRaised || 0), 0))}</b></div>
      <div class="dash-stat"><small>Available Helpers</small><b>${DB.data.directory.length}</b></div>
    `;
    bodyEl.innerHTML = `
      <div class="panel" style="margin-top:0">
        <div class="section-head" style="margin-bottom:14px">
          <div><h3 style="margin:0;color:var(--navy)">My Posted Social Problems &amp; Progress</h3></div>
          <button type="button" class="btn-sm" onclick="goHomeSection('post-problem')">+ Post New Problem</button>
        </div>
        <div class="listing">
          ${(mine.length ? mine : probs.slice(0, 2)).map(p => `
            <div class="item">
              <div class="tags"><span class="tag tag-sdg">SDG ${p.sdg}</span><span class="tag tag-gold">${esc(p.status)}</span></div>
              <h4>${esc(p.title)}</h4>
              <p style="margin:0;font-size:13px;color:var(--muted)">${esc(p.description)}</p>
              <strong>Funding: ${fmtINR(p.amountRaised)} / ${fmtINR(p.amountNeeded)}</strong>
              <small>Adopted NGO: ${p.adoptedBy ? esc(p.adoptedBy) : 'Awaiting NGO'} · Volunteers: ${(p.volunteers || []).length}</small>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-sm outline" onclick="markProblemStatus('${p.id}','Resolved')">Mark Resolved</button>
                <button type="button" class="btn-sm btn-wa" onclick="goHomeSection('stakeholders')">Contact Helpers on WhatsApp</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (u.role === 'volunteer') {
    const myVols = probs.filter(p => (p.volunteers || []).includes(u.name));
    statsEl.innerHTML = `
      <div class="dash-stat"><small>My Accepted Missions</small><b>${myVols.length}</b></div>
      <div class="dash-stat"><small>Open Problems Needing Help</small><b>${probs.filter(p => p.status !== 'Resolved').length}</b></div>
      <div class="dash-stat"><small>My WhatsApp</small><b style="font-size:16px">${esc(u.phone)}</b></div>
      <div class="dash-stat"><small>Role</small><b style="font-size:18px">Volunteer</b></div>
    `;
    bodyEl.innerHTML = `
      <div class="panel" style="margin-top:0">
        <h3 style="margin-top:0;color:var(--navy)">Volunteer Missions — Join &amp; Contact Organizers</h3>
        <div class="listing">
          ${probs.map(p => {
            const joined = (p.volunteers || []).includes(u.name);
            return `
              <div class="item">
                <div class="tags"><span class="tag tag-sdg">SDG ${p.sdg}</span><span class="tag tag-teal">${esc(p.location)}</span></div>
                <h4>${esc(p.title)}</h4>
                <p style="margin:0;font-size:13px;color:var(--muted)">${esc(p.description)}</p>
                <small>Organizer WhatsApp: ${esc(p.whatsapp)}</small>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="btn-sm ${joined ? 'btn-gold' : ''}" onclick="volunteerJoin('${p.id}')">${joined ? '✓ Joined Mission' : 'Accept &amp; Volunteer'}</button>
                  <a class="btn btn-sm btn-wa" href="${waUrl(p.whatsapp, 'Hi ' + p.organizer + ', I am volunteer ' + u.name + ' ready to help with ' + p.title)}" target="_blank" rel="noopener noreferrer">WhatsApp Organizer ↗</a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (u.role === 'donor') {
    const myDonations = DB.data.actions.filter(a => a.role === 'donor');
    const myTotal = myDonations.reduce((s, a) => s + Number(a.rupees || 0), 0);
    statsEl.innerHTML = `
      <div class="dash-stat"><small>Total Donated (₹)</small><b>${fmtINR(myTotal)}</b></div>
      <div class="dash-stat"><small>Projects Funded</small><b>${myDonations.length}</b></div>
      <div class="dash-stat"><small>Problems Seeking ₹</small><b>${probs.filter(p => p.amountRaised < p.amountNeeded).length}</b></div>
      <div class="dash-stat"><small>Famous Donor Partners</small><b>${FAMOUS_ORGS.length}</b></div>
    `;
    bodyEl.innerHTML = `
      <div class="panel" style="margin-top:0">
        <h3 style="margin-top:0;color:var(--navy)">Fund Verified Social Problems (in ₹ Rupees)</h3>
        <div class="listing">
          ${probs.map(p => `
            <div class="item">
              <div class="tags"><span class="tag tag-sdg">SDG ${p.sdg}</span><span class="tag tag-gold">${esc(p.status)}</span></div>
              <h4>${esc(p.title)}</h4>
              <strong>Raised: ${fmtINR(p.amountRaised)} / Target: ${fmtINR(p.amountNeeded)}</strong>
              <small>Organizer: ${esc(p.organizer)} · WhatsApp: ${esc(p.whatsapp)}</small>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-sm" onclick="quickDonate('${p.id}', 5000)">Donate ₹5,000</button>
                <button type="button" class="btn-sm btn-blue" onclick="quickDonate('${p.id}', 25000)">Donate ₹25,000</button>
                <button type="button" class="btn-sm outline" onclick="openActionModal('${p.id}')">Custom ₹ Amount</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (u.role === 'organization') {
    statsEl.innerHTML = `
      <div class="dash-stat"><small>CSR / Org Network Funds</small><b>${fmtINR(totalINR)}</b></div>
      <div class="dash-stat"><small>Active Community Needs</small><b>${probs.length}</b></div>
      <div class="dash-stat"><small>Registered NGOs</small><b>${DB.data.directory.filter(d => d.role === 'NGO').length}</b></div>
      <div class="dash-stat"><small>Available Experts</small><b>${DB.data.directory.filter(d => d.role === 'Expert').length}</b></div>
    `;
    bodyEl.innerHTML = `
      <div class="panel" style="margin-top:0">
        <h3 style="margin-top:0;color:var(--navy)">Organization &amp; CSR Partnership Workspace</h3>
        <p style="color:var(--muted);margin-top:0">Sponsor high-impact community needs in Rupees (₹), assign technical experts, or connect with NGOs and global organizations.</p>
        <div class="listing">
          ${probs.map(p => `
            <div class="item">
              <div class="tags"><span class="tag tag-sdg">SDG ${p.sdg}</span><span class="tag tag-teal">${esc(p.support)}</span></div>
              <h4>${esc(p.title)}</h4>
              <strong>Budget Gap: ${fmtINR(Math.max(0, p.amountNeeded - p.amountRaised))}</strong>
              <small>Location: ${esc(p.location)} · WhatsApp: ${esc(p.whatsapp)}</small>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-sm" onclick="quickDonate('${p.id}', 50000)">CSR Sponsor ₹50,000</button>
                <a class="btn btn-sm btn-wa" href="${waUrl(p.whatsapp, 'Hello, our organization ' + u.name + ' wants to sponsor ' + p.title)}" target="_blank" rel="noopener noreferrer">WhatsApp Lead ↗</a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (u.role === 'ngo') {
    const adopted = probs.filter(p => p.adoptedBy === u.name);
    statsEl.innerHTML = `
      <div class="dash-stat"><small>Adopted NGO Projects</small><b>${adopted.length}</b></div>
      <div class="dash-stat"><small>Unassigned Problems</small><b>${probs.filter(p => !p.adoptedBy).length}</b></div>
      <div class="dash-stat"><small>Volunteers Available</small><b>${DB.data.directory.filter(d => d.role === 'Volunteer').length}</b></div>
      <div class="dash-stat"><small>Global Grantmakers</small><b>${FAMOUS_ORGS.length}</b></div>
    `;
    bodyEl.innerHTML = `
      <div class="panel" style="margin-top:0">
        <h3 style="margin-top:0;color:var(--navy)">NGO Field Execution &amp; Project Adoption</h3>
        <div class="listing">
          ${probs.map(p => `
            <div class="item">
              <div class="tags"><span class="tag tag-sdg">SDG ${p.sdg}</span><span class="tag tag-gold">${esc(p.status)}</span></div>
              <h4>${esc(p.title)}</h4>
              <small>Lead NGO: ${p.adoptedBy ? esc(p.adoptedBy) : 'Open for NGO adoption'} · Needed: ${fmtINR(p.amountNeeded)}</small>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-sm" onclick="adoptAsNgo('${p.id}')">${p.adoptedBy === u.name ? '✓ Adopted by Us' : 'Adopt &amp; Lead Project'}</button>
                <button type="button" class="btn-sm outline" onclick="markProblemStatus('${p.id}','Resolved')">Mark Completed</button>
                <a class="btn btn-sm btn-wa" href="${waUrl(p.whatsapp, 'Hello from ' + u.name + ' regarding ' + p.title)}" target="_blank" rel="noopener noreferrer">WhatsApp Community ↗</a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}

async function volunteerJoin(problemId) {
  const u = DB.getUser();
  if (!u) return;
  await DB.supportProblem(problemId, { name: u.name, role: 'Volunteer', rupees: 0, note: 'Joined from Volunteer Dashboard' });
  renderAll();
  toast('Added you as a volunteer on this problem!');
}

async function quickDonate(problemId, rupees) {
  const u = DB.getUser();
  await DB.supportProblem(problemId, { name: u ? u.name : 'Donor', role: 'Donor', rupees, note: 'Direct dashboard ₹ contribution' });
  renderAll();
  toast(`Thank you! ${fmtINR(rupees)} added.`);
}

async function adoptAsNgo(problemId) {
  const u = DB.getUser();
  if (!u) return;
  const p = DB.data.problems.find(x => x.id === problemId);
  const nextStatus = p && p.status === 'Open' ? 'In Action' : undefined;
  await DB.updateProblemStatus(problemId, { adoptedBy: u.name, status: nextStatus });
  renderAll();
  toast(`Adopted project under ${u.name}.`);
}

async function markProblemStatus(problemId, status) {
  await DB.updateProblemStatus(problemId, { status });
  renderAll();
  toast(`Updated status to ${status}.`);
}

function openActionModal(problemId) {
  const p = DB.data.problems.find(x => x.id === problemId);
  if (!p) return;
  const u = DB.getUser();
  document.getElementById('mProblemId').value = p.id;
  document.getElementById('modalTitle').textContent = 'Support: ' + p.title;
  document.getElementById('modalSub').textContent = `SDG ${p.sdg} · Needed: ${fmtINR(p.amountNeeded)} · Raised: ${fmtINR(p.amountRaised)}`;
  if (u) {
    document.getElementById('mName').value = u.name;
    document.getElementById('mWhatsapp').value = u.phone;
  }
  document.getElementById('mWaLink').href = waUrl(p.whatsapp, `Hello ${p.organizer}, I want to support "${p.title}" on Juntos Connect.`);
  document.getElementById('actionModal').classList.remove('hidden');
}

function openJoinModal(role) {
  document.getElementById('jRole').value = role;
  document.getElementById('joinModalTitle').textContent = `Register as ${role}`;
  document.getElementById('joinModal').classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function sendContactViaWa() {
  const name = document.getElementById('cName').value.trim() || 'Community Member';
  const msg = document.getElementById('cMsg').value.trim() || 'I need assistance on Juntos Connect.';
  window.open(waUrl('+919876543210', `Hello Juntos Connect,\nName: ${name}\nMessage: ${msg}`), '_blank', 'noopener,noreferrer');
}

function renderAll() {
  renderHeroStats();
  renderSdgs();
  renderProblems();
  renderColumns();
  renderFamousOrgs();
  updateHeader();
  if (!document.getElementById('dashboardPage').classList.contains('hidden')) renderDashboard();
}

function bindAllEvents() {
  document.getElementById('problemForm').addEventListener('submit', async e => {
    e.preventDefault();
    const u = DB.getUser();
    const prob = {
      id: 'p_' + Date.now(),
      title: document.getElementById('probTitle').value.trim(),
      sdg: Number(document.getElementById('probSdg').value),
      support: document.getElementById('probSupport').value,
      amountNeeded: Number(document.getElementById('probAmount').value || 0),
      amountRaised: 0,
      organizer: document.getElementById('probName').value.trim(),
      ownerId: u ? u.id : 'guest',
      location: document.getElementById('probLocation').value.trim(),
      whatsapp: document.getElementById('probWhatsapp').value.trim(),
      email: document.getElementById('probEmail').value.trim(),
      description: document.getElementById('probDesc').value.trim(),
      status: 'Open',
      adoptedBy: '',
      volunteers: [],
      date: new Date().toISOString().slice(0, 10)
    };
    await DB.createProblem(prob);
    document.getElementById('problemNotice').innerHTML = `<div class="notice">Published under <strong>SDG ${prob.sdg}</strong>! Your social problem is now live in Published Social Problems below.</div>`;
    e.target.reset();
    manualSdgLock = false;
    renderAll();
    document.getElementById('published-problems').scrollIntoView({ behavior: 'smooth' });
    toast('Social problem published!');
  });

  document.getElementById('modalForm').addEventListener('submit', async e => {
    e.preventDefault();
    const pid = document.getElementById('mProblemId').value;
    await DB.supportProblem(pid, {
      name: document.getElementById('mName').value.trim(),
      role: document.getElementById('mRole').value,
      rupees: Math.max(0, Number(document.getElementById('mRupees').value || 0)),
      note: document.getElementById('mNote').value.trim()
    });
    closeModal('actionModal');
    e.target.reset();
    renderAll();
    toast('Support recorded successfully!');
  });

  document.getElementById('joinForm').addEventListener('submit', async e => {
    e.preventDefault();
    await DB.addDirectoryMember({
      id: 'd_' + Date.now(),
      role: document.getElementById('jRole').value,
      name: document.getElementById('jName').value.trim(),
      sdg: Number(document.getElementById('jSdg').value),
      skill: document.getElementById('jSkill').value.trim(),
      city: document.getElementById('jCity').value.trim(),
      whatsapp: document.getElementById('jWhatsapp').value.trim(),
      phone: document.getElementById('jPhone').value.trim(),
      web: document.getElementById('jWeb').value.trim()
    });
    closeModal('joinModal');
    e.target.reset();
    renderAll();
    toast('Added to directory with WhatsApp & contact details!');
  });

  document.getElementById('signinForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const user = await DB.login(
        document.getElementById('siEmail').value,
        document.getElementById('siPass').value
      );
      e.target.reset();
      updateHeader();
      showPage('dashboard');
      toast(`Welcome back, ${user.name}!`);
    } catch (err) {
      document.getElementById('signinNotice').innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
    }
  });

  document.getElementById('signupForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const user = await DB.register({
        name: document.getElementById('suName').value.trim(),
        role: document.getElementById('suRole').value,
        email: document.getElementById('suEmail').value.trim(),
        phone: document.getElementById('suPhone').value.trim(),
        city: document.getElementById('suCity').value.trim(),
        password: document.getElementById('suPass').value
      });
      e.target.reset();
      updateHeader();
      showPage('dashboard');
      toast(`Account created! Welcome to your ${roleLabel(user.role)} Dashboard.`);
    } catch (err) {
      document.getElementById('signupNotice').innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
    }
  });

  document.getElementById('contactForm').addEventListener('submit', async e => {
    e.preventDefault();
    await DB.submitInquiry({
      id: 'i_' + Date.now(),
      name: document.getElementById('cName').value.trim(),
      phone: document.getElementById('cPhone').value.trim(),
      msg: document.getElementById('cMsg').value.trim(),
      date: new Date().toISOString().slice(0, 10)
    });
    document.getElementById('contactNotice').innerHTML = '<div class="notice">Inquiry saved! You can also click "Send on WhatsApp" to chat right away.</div>';
    e.target.reset();
    toast('Inquiry saved.');
  });
}

(async function start() {
  populateSelects();
  await DB.init();
  bindAllEvents();
  renderAll();
})();
