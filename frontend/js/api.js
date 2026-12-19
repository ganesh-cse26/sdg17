// Hybrid Data & Backend API Layer
// Automatically uses the Node/Express REST API (/api/*) when available,
// and falls back seamlessly to IndexedDB + LocalStorage on static/file:// hosting.

const DB_KEY = 'juntos_connect_v2_db';
const SESSION_KEY = 'juntos_connect_v2_user';

const DB = {
  idb: null,
  data: null,
  useRestApi: false,

  async detectRestApi() {
    if (window.location.protocol === 'file:') return false;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 700);
      const res = await fetch('/api/health', { signal: ctrl.signal });
      clearTimeout(timer);
      return res.ok;
    } catch (e) {
      return false;
    }
  },

  async init() {
    this.useRestApi = await this.detectRestApi();
    if (this.useRestApi) {
      try {
        const res = await fetch('/api/state');
        if (res.ok) {
          const remote = await res.json();
          this.data = {
            users: SEED_DATA.users,
            problems: remote.problems || [],
            directory: remote.directory || [],
            actions: remote.actions || [],
            inquiries: remote.inquiries || []
          };
          return;
        }
      } catch (e) {
        this.useRestApi = false;
      }
    }

    this.idb = await new Promise(res => {
      if (!window.indexedDB) return res(null);
      try {
        const r = indexedDB.open('JuntosConnectV2', 1);
        r.onupgradeneeded = e => {
          if (!e.target.result.objectStoreNames.contains('store')) {
            e.target.result.createObjectStore('store');
          }
        };
        r.onsuccess = e => res(e.target.result);
        r.onerror = () => res(null);
      } catch (e) {
        res(null);
      }
    });

    let loaded = null;
    if (this.idb) {
      loaded = await new Promise(res => {
        try {
          const tx = this.idb.transaction('store', 'readonly');
          const rq = tx.objectStore('store').get(DB_KEY);
          rq.onsuccess = () => res(rq.result || null);
          rq.onerror = () => res(null);
        } catch (e) {
          res(null);
        }
      });
    }
    if (!loaded) {
      try {
        loaded = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
      } catch (e) {}
    }
    if (!loaded || !loaded.problems) {
      loaded = JSON.parse(JSON.stringify(SEED_DATA));
      await this.save(loaded);
    }
    this.data = loaded;
  },

  async save(next) {
    if (next) this.data = next;
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(this.data));
    } catch (e) {}
    if (this.idb) {
      await new Promise(res => {
        try {
          const tx = this.idb.transaction('store', 'readwrite');
          tx.objectStore('store').put(this.data, DB_KEY);
          tx.oncomplete = () => res();
          tx.onerror = () => res();
        } catch (e) {
          res();
        }
      });
    }
  },

  async createProblem(prob) {
    if (this.useRestApi) {
      const res = await fetch('/api/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prob)
      });
      if (res.ok) {
        const json = await res.json();
        this.data.problems.unshift(json.problem);
        return json.problem;
      }
    }
    this.data.problems.unshift(prob);
    await this.save();
    return prob;
  },

  async supportProblem(problemId, payload) {
    if (this.useRestApi) {
      const res = await fetch(`/api/problems/${encodeURIComponent(problemId)}/support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        const idx = this.data.problems.findIndex(p => p.id === problemId);
        if (idx >= 0) this.data.problems[idx] = json.problem;
        this.data.actions.unshift(json.action);
        return json.problem;
      }
    }
    const p = this.data.problems.find(x => x.id === problemId);
    if (!p) return null;
    const amt = Math.max(0, Number(payload.rupees || 0));
    p.amountRaised = Number(p.amountRaised || 0) + amt;
    if (payload.role === 'Volunteer' || payload.role === 'Expert' || payload.role === 'volunteer') {
      p.volunteers = p.volunteers || [];
      if (payload.name && !p.volunteers.includes(payload.name)) p.volunteers.push(payload.name);
    }
    if (payload.role === 'NGO' || payload.role === 'ngo') p.adoptedBy = payload.name;
    if (p.amountNeeded > 0 && p.amountRaised >= p.amountNeeded) p.status = 'Resolved';
    else if (p.status === 'Open') p.status = 'In Action';
    this.data.actions.unshift({
      id: 'a_' + Date.now(),
      problemId: p.id,
      problemTitle: p.title,
      by: payload.name,
      role: String(payload.role || 'supporter').toLowerCase(),
      rupees: amt,
      note: payload.note || 'Supported via Juntos Connect',
      date: new Date().toISOString().slice(0, 10)
    });
    await this.save();
    return p;
  },

  async updateProblemStatus(problemId, patch) {
    if (this.useRestApi) {
      await fetch(`/api/problems/${encodeURIComponent(problemId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
    }
    const p = this.data.problems.find(x => x.id === problemId);
    if (p) {
      if (patch.status) p.status = patch.status;
      if (patch.adoptedBy !== undefined) p.adoptedBy = patch.adoptedBy;
      await this.save();
    }
    return p;
  },

  async addDirectoryMember(entry) {
    if (this.useRestApi) {
      const res = await fetch('/api/directory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
      if (res.ok) {
        const json = await res.json();
        this.data.directory.unshift(json.entry);
        return json.entry;
      }
    }
    this.data.directory.unshift(entry);
    await this.save();
    return entry;
  },

  async submitInquiry(inq) {
    if (this.useRestApi) {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inq)
      });
    }
    this.data.inquiries.unshift(inq);
    await this.save();
    return inq;
  },

  async login(email, password) {
    if (this.useRestApi) {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const json = await res.json();
        this.setUser(json.user);
        return json.user;
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Invalid email or password.');
    }
    const clean = String(email || '').trim().toLowerCase();
    const found = this.data.users.find(u => u.email.toLowerCase() === clean && u.pass === password);
    if (!found) throw new Error('Invalid email or password. Try a 1-click demo role below.');
    const safe = { id: found.id, name: found.name, role: found.role, email: found.email, phone: found.phone, city: found.city };
    this.setUser(safe);
    return safe;
  },

  async register(payload) {
    if (this.useRestApi) {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        this.setUser(json.user);
        return json.user;
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Registration failed.');
    }
    const clean = String(payload.email || '').trim().toLowerCase();
    if (this.data.users.some(u => u.email.toLowerCase() === clean)) {
      throw new Error('Email already registered. Please Sign In.');
    }
    const newUser = {
      id: 'u_' + Date.now(),
      name: payload.name,
      role: payload.role,
      email: clean,
      phone: payload.phone,
      city: payload.city,
      pass: payload.password
    };
    this.data.users.unshift(newUser);
    await this.save();
    const safe = { id: newUser.id, name: newUser.name, role: newUser.role, email: newUser.email, phone: newUser.phone, city: newUser.city };
    this.setUser(safe);
    return safe;
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (e) {
      return null;
    }
  },
  setUser(u) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    } catch (e) {}
  },
  clearUser() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }
};
