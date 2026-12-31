/* ============================================================
   WHITEOUT – noyau commun (hash, chiffrement, synchro, outils)
   ============================================================ */
(function () {
  'use strict';
  const C = window.CONFIG;

  /* ---------- SHA-256 (pur JS, fonctionne aussi en HTTP) ---------- */
  const K = new Uint32Array(64);
  (function () {
    let n = 0, p = 2;
    const isPrime = x => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
    while (n < 64) { if (isPrime(p)) { K[n++] = (Math.cbrt(p) % 1) * 4294967296; } p++; }
  })();
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256(bytes) {
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const l = bytes.length, len = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(len); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(len - 4, (l * 8) >>> 0); dv.setUint32(len - 8, Math.floor(l * 8 / 4294967296));
    const w = new Uint32Array(64);
    for (let i = 0; i < len; i += 64) {
      for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
      for (let t = 16; t < 64; t++) {
        const x = w[t - 15], y = w[t - 2];
        w[t] = w[t - 16] + (ror(x, 7) ^ ror(x, 18) ^ (x >>> 3)) + w[t - 7] + (ror(y, 17) ^ ror(y, 19) ^ (y >>> 10));
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let t = 0; t < 64; t++) {
        const t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
        const t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32);
    for (let i = 0; i < 8; i++) { out[i * 4] = H[i] >>> 24; out[i * 4 + 1] = H[i] >>> 16; out[i * 4 + 2] = H[i] >>> 8; out[i * 4 + 3] = H[i]; }
    return out;
  }
  const te = new TextEncoder();
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const sha = s => hex(sha256(te.encode(s)));
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  function stream(key, n) {
    const out = new Uint8Array(n); let i = 0, blk = 0;
    while (i < n) { const b = sha256(te.encode(key + ':' + blk++)); for (let j = 0; j < 32 && i < n; j++) out[i++] = b[j]; }
    return out;
  }
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const b64e = u => { let s = ''; u.forEach(x => s += String.fromCharCode(x)); return btoa(s); };

  function hashAnswer(ans, sel) { return sha('v|' + (sel || C.sel) + '|' + norm(ans)); }
  function check(ans, hash) { return !!norm(ans) && hashAnswer(ans) === hash; }
  function decrypt(b64, ans) {
    try {
      const d = b64d(b64), k = stream('k|' + C.sel + '|' + norm(ans), d.length);
      const t = new TextDecoder('utf-8', { fatal: true }).decode(d.map((x, i) => x ^ k[i]));
      return t.startsWith('OK:') ? JSON.parse(t.slice(3)) : null;
    } catch (e) { return null; }
  }
  function encrypt(obj, ans, sel) {
    const p = te.encode('OK:' + JSON.stringify(obj));
    const k = stream('k|' + (sel || C.sel) + '|' + norm(ans), p.length);
    return b64e(p.map((x, i) => x ^ k[i]));
  }

  /* ---------- Synchronisation (ntfy.sh / local) ---------- */
  const Sync = (function () {
    const cfg = C.sync || {};
    const mode = cfg.mode || 'ntfy';
    const url = (cfg.serveur || 'https://ntfy.sh').replace(/\/$/, '') + '/' + encodeURIComponent(cfg.canal || 'whiteout-test');
    const seen = new Set(), listeners = [], queue = [];
    let bc = null, es = null, flushing = false;
    try { bc = new BroadcastChannel('whiteout-' + (cfg.canal || '')); } catch (e) { }
    function setStatus(s) {
      document.querySelectorAll('.sync-dot').forEach(d => { d.dataset.s = s; d.title = 'Synchro : ' + s; });
    }
    function deliver(ev) {
      if (!ev || !ev.id || seen.has(ev.id)) return;
      seen.add(ev.id);
      listeners.forEach(f => { try { f(ev); } catch (e) { console.error(e); } });
    }
    if (bc) bc.onmessage = e => deliver(e.data);
    // Envoi robuste : plusieurs méthodes, car certains PC bloquent l'une ou l'autre
    let sendWay = 0;   // méthode qui a fonctionné en dernier
    async function publish(ev) {
      const body = JSON.stringify(ev), q = url + '/publish?message=' + encodeURIComponent(body);
      const ways = [
        () => fetch(q, { cache: 'no-store' }).then(r => { if (r.status === 429) throw new Error(429); if (!r.ok) throw new Error(r.status); }),
        () => fetch(url, { method: 'POST', body }).then(r => { if (r.status === 429) throw new Error(429); if (!r.ok) throw new Error(r.status); }),
        () => fetch(q, { mode: 'no-cors', cache: 'no-store' }),              // réponse illisible mais message publié
        () => new Promise((ok, ko) => { const i = new Image(); i.onload = i.onerror = ok; setTimeout(ok, 4000); i.src = q + '&_=' + Date.now(); })
      ];
      let err;
      for (let k = 0; k < ways.length; k++) {
        const w = (sendWay + k) % ways.length;
        try { await ways[w](); sendWay = w; return; } catch (e) { err = e; if (String(e.message) === '429') throw e; }
      }
      throw err;
    }
    async function flush() {
      if (flushing || mode !== 'ntfy') return; flushing = true;
      let wait = 2000;
      while (queue.length) {
        try {
          await publish(queue[0]);
          queue.shift(); wait = 2000; setStatus('ok');
        } catch (e) {
          if (String(e.message) === '429') wait = Math.max(wait, 30000);
          setStatus('erreur'); await new Promise(r => setTimeout(r, wait)); wait = Math.min(wait * 1.5, 60000);
        }
      }
      flushing = false;
    }
    function send(type, data) {
      const ev = Object.assign({}, data || {}, {
        type, id: Math.random().toString(36).slice(2) + Date.now().toString(36),
        t: Date.now(), page: (location.pathname.split('/').pop() || 'index')
      });
      seen.add(ev.id);
      if (bc) bc.postMessage(ev);
      if (mode === 'ntfy') {
        if (type === 'etat') { for (let i = queue.length - 1; i > 0; i--) if (queue[i].type === 'etat') queue.splice(i, 1); }   // seul le dernier état compte
        if (queue.length > 40) queue.splice(1, queue.length - 40);
        queue.push(ev); flush();
      }
      return ev;
    }
    let retry = 2000, retryT = null, lastSse = 0;
    function connect() {
      clearTimeout(retryT);
      if (es) { try { es.close(); } catch (_) { } }
      es = new EventSource(url + '/sse');
      es.onopen = () => { retry = 2000; setStatus('ok'); };
      es.addEventListener('keepalive', () => { lastSse = Date.now(); });
      es.onerror = () => {
        // Si le navigateur abandonne (erreur HTTP, ex. 429), on relance nous-mêmes la connexion
        if (es.readyState === 2) { setStatus('erreur'); retryT = setTimeout(connect, retry); retry = Math.min(retry * 2, 60000); }
        else setStatus('reconnexion');
      };
      es.onmessage = e => {
        lastSse = Date.now();
        try { const m = JSON.parse(e.data); if (m.id) since = m.id; if (m.event === 'message' && m.message) deliver(JSON.parse(m.message)); } catch (_) { }
      };
    }
    // Secours : si la connexion continue (SSE) est coupée (antivirus, VPN, proxy...),
    // on va chercher les nouveaux messages toutes les 5 s.
    let since = Math.floor(Date.now() / 1000), polling = false;
    async function poll() {
      if (polling || !es) return;
      if (es.readyState === 1 && Date.now() - lastSse < 70000) return;   // flux continu sain : inutile d'interroger
      polling = true;
      try {
        const r = await fetch(url + '/json?poll=1&since=' + encodeURIComponent(since), { cache: 'no-store' });
        if (r.ok) {
          setStatus('ok');
          (await r.text()).split('\n').forEach(l => {
            if (!l.trim()) return;
            try { const m = JSON.parse(l); if (m.id) since = m.id; if (m.event === 'message' && m.message) deliver(JSON.parse(m.message)); } catch (_) { }
          });
        }
      } catch (_) { }
      polling = false;
    }
    if (mode === 'ntfy') setInterval(poll, 5000);
    window.addEventListener('online', () => { if (es) connect(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && es && es.readyState === 2) connect(); });
    function listen(cb) {
      listeners.push(cb);
      if (mode === 'ntfy' && !es && window.EventSource) connect();
    }
    if (mode !== 'ntfy') setTimeout(() => setStatus(mode === 'local' ? 'local' : 'off'), 0);
    return { send, listen, mode, url };
  })();

  /* ---------- Audio & voix ---------- */
  let actx = null;
  function audio() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
  function beep(freq = 660, dur = 0.15, vol = 0.2, type = 'sine') {
    try {
      const a = audio(), o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = vol;
      g.gain.setTargetAtTime(0, a.currentTime + dur, 0.02);
      o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur + 0.2);
    } catch (e) { }
  }
  function noise(vol = 0.2, filterFreq = 1200) {
    const a = audio(), len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination); src.start();
    return { gain: g.gain, filter: f.frequency, stop: () => { try { src.stop(); } catch (e) { } } };
  }
  function voixFr() { return ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)) : []; }
  function voix() { const name = store.get('voix', ''); return voixFr().find(v => v.name === name) || voixFr()[0] || null; }
  function choisirVoix(name) { store.set('voix', name || ''); }
  function purger(exceptions = []) {
    const prefix = 'wo:' + C.sync.canal + ':';
    try { Object.keys(localStorage).filter(k => k.startsWith(prefix) && !exceptions.includes(k.slice(prefix.length)) && k !== prefix + 'voix').forEach(k => localStorage.removeItem(k)); } catch(e) {}
  }
  function say(text, opt = {}) {
    if (!('speechSynthesis' in window)) { opt.onend && setTimeout(opt.onend, 2000); return false; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = opt.rate || 0.95; u.pitch = opt.pitch || 1; u.volume = opt.volume == null ? 1 : opt.volume;
    const v = voix();
    if (v) u.voice = v;
    if (opt.onend) u.onend = opt.onend;
    if (!opt.queue) speechSynthesis.cancel();
    speechSynthesis.speak(u);
    return true;
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------- Divers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem('wo:' + C.sync.canal + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('wo:' + C.sync.canal + ':' + k, JSON.stringify(v)); } catch (e) { } },
    del: k => { try { localStorage.removeItem('wo:' + C.sync.canal + ':' + k); } catch (e) { } }
  };
  function fmt(sec) {
    const neg = sec < 0; sec = Math.abs(Math.round(sec));
    return (neg ? '+' : '') + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function rewardHTML(r) {
    let h = '<div class="reward">';
    if (r.titre) h += '<div class="reward-t">' + esc(r.titre) + '</div>';
    if (r.texte) h += '<div class="reward-x">' + esc(r.texte).replace(/\n/g, '<br>') + '</div>';
    if (r.val) h += '<div class="fragment"><span>FRAGMENT ' + esc(r.n || '') + '</span><b>' + esc(r.val) + '</b><small>' + esc(r.tag || '') + '</small></div>';
    return h + '</div>';
  }

  /* Énigme standard : champ + bouton + récompense chiffrée */
  function puzzle(o) {
    const inp = $(o.input), btn = $(o.button), out = $(o.out), key = 'solved:' + o.id;
    function show(r, ans, fresh) {
      out.innerHTML = rewardHTML(r);
      if (o.hideOnSolve) document.querySelectorAll(o.hideOnSolve).forEach(e => e.style.display = 'none');
      if (o.onSolve) o.onSolve(r, ans, fresh);
    }
    const prev = store.get(key);
    if (prev) { const r = decrypt(o.entry.reward, prev); if (r) show(r, prev, false); }
    function go() {
      const a = inp.value;
      if (o.pre && o.pre(a) === false) return;
      if (check(a, o.entry.hash)) {
        const r = decrypt(o.entry.reward, a);
        store.set(key, a); beep(880, .12); setTimeout(() => beep(1320, .2), 130); vibrate([60, 40, 120]);
        show(r, a, true);
      } else {
        beep(160, .35, .25, 'square'); vibrate(300); shake(inp);
        out.innerHTML = '<div class="ko">' + esc(o.wrong || 'Ce n\'est pas ça… Le froid vous gagne.') + '</div>';
      }
    }
    btn.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }

  /* Code MJ (déblocage de secours) */
  function mjOK(code) { return check(code, C.mjHash); }

  /* Indicateur de synchro dans les pages */
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('.sync-dot') && !document.body.classList.contains('print')) {
      const d = document.createElement('i'); d.className = 'sync-dot corner'; document.body.appendChild(d);
    }
    document.querySelectorAll('.sync-dot').forEach(d => d.dataset.s = Sync.mode === 'ntfy' ? 'attente' : (Sync.mode === 'local' ? 'local' : 'off'));
  });

  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.'
  };

  Sync.listen(ev => {
    if (ev.type !== 'nouvelle_partie' || !ev.partie) return;
    const old = store.get('partie');
    if (old === ev.partie) return;
    purger(['tv']); store.set('partie', ev.partie);
    if (!/\btv\.html$/.test(location.pathname)) location.reload();
  });
  window.W = { C, sha, sha256, norm, hashAnswer, check, decrypt, encrypt, Sync, send: Sync.send, listen: Sync.listen,
    beep, noise, say, voixFr, voix, choisirVoix, purger, audio, $, store, fmt, vibrate, shake, esc, rewardHTML, puzzle, mjOK, MORSE };
})();
