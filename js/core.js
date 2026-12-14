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
    async function flush() {
      if (flushing || mode !== 'ntfy') return; flushing = true;
      let wait = 2000;
      while (queue.length) {
        try {
          const r = await fetch(url, { method: 'POST', body: JSON.stringify(queue[0]) });
          if (!r.ok) throw new Error(r.status);
          queue.shift(); setStatus('ok'); wait = 2000;
        } catch (e) {
          setStatus('erreur'); await new Promise(r => setTimeout(r, wait)); wait = Math.min(wait * 1.5, 15000);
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
      if (mode === 'ntfy') { queue.push(ev); flush(); }
      return ev;
    }
    function listen(cb) {
      listeners.push(cb);
      if (mode === 'ntfy' && !es && window.EventSource) {
        es = new EventSource(url + '/sse');
        es.onopen = () => setStatus('ok');
        es.onerror = () => setStatus('reconnexion');
        es.onmessage = e => {
          try { const m = JSON.parse(e.data); if (m.event === 'message' && m.message) deliver(JSON.parse(m.message)); } catch (_) { }
        };
      }
    }
    if (mode !== 'ntfy') setTimeout(() => setStatus(mode === 'local' ? 'local' : 'off'), 0);
    return { send, listen, mode, url };
  })();
  /* ---------- Audio ---------- */
  let actx = null;
  function audio() {
    if (!actx) {
      // iPhone : joue le son même si le téléphone est en mode silencieux (iOS 17+)
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
      actx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  // tout contact avec l'écran réveille le son s'il a été mis en veille par le navigateur
  ['pointerdown', 'keydown', 'touchend'].forEach(t => document.addEventListener(t, () => { if (actx && actx.state === 'suspended') actx.resume(); }, { passive: true, capture: true }));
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
  /* ---------- Voix unique du Professeur ----------
     Même voix, même ton et même vitesse pour TOUS les messages (intro, radio, victoire…).
     Réglages : CONFIG.voix. Choix manuel possible sur la télé (bouton 🗣 ou Maj+V). */
  const VCFG = Object.assign({ preferees: ['Henri', 'Paul', 'Thomas', 'Claude', 'Nicolas', 'Google français'], vitesse: 0.95, hauteur: 0.9 }, C.voix || {});
  const VKEY = 'wo:voix';
  let voices = [], voixChoisie = null, sayRun = 0;
  function chargerVoix() { try { voices = speechSynthesis.getVoices() || []; voixChoisie = null; } catch (e) { } }
  if ('speechSynthesis' in window) {
    chargerVoix();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', chargerVoix);
    else speechSynthesis.onvoiceschanged = chargerVoix;
  }
  function voixFr() { return voices.filter(v => /^fr/i.test(v.lang)); }
  function voix() {
    if (voixChoisie) return voixChoisie;
    const fr = voixFr(); if (!fr.length) return null;
    let fav = null; try { fav = localStorage.getItem(VKEY); } catch (e) { }
    let v = fav ? fr.find(x => x.name === fav) : null;
    const frFR = fr.filter(x => /fr[-_]FR/i.test(x.lang));
    if (!v) for (const p of VCFG.preferees) {
      const q = String(p).toLowerCase();
      v = frFR.find(x => x.name.toLowerCase().includes(q)) || fr.find(x => x.name.toLowerCase().includes(q));
      if (v) break;
    }
    if (!v) v = frFR[0] || fr[0];
    return (voixChoisie = v);
  }
  function choisirVoix(name) { try { name ? localStorage.setItem(VKEY, name) : localStorage.removeItem(VKEY); } catch (e) { } voixChoisie = null; }
  function say(text, opt = {}) {
    if (!('speechSynthesis' in window) || !text) { opt.onend && setTimeout(opt.onend, 2000); return false; }
    // découpage en phrases : évite que les voix en ligne de Chrome/Edge se coupent sur les textes longs
    const parts = String(text).replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*/g) || [String(text)];
    const chunks = []; let cur = '';
    parts.forEach(p => { if (cur && (cur + p).length > 180) { chunks.push(cur); cur = p; } else cur += p; });
    if (cur.trim()) chunks.push(cur);
    const my = ++sayRun;
    const fin = () => { if (my === sayRun && opt.onend) opt.onend(); };
    function go() {
      if (my !== sayRun) return;
      const v = voix();
      chunks.forEach((t, i) => {
        const u = new SpeechSynthesisUtterance(t.trim());
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'fr-FR';
        u.rate = VCFG.vitesse; u.pitch = VCFG.hauteur; u.volume = opt.volume == null ? 1 : opt.volume;
        if (i === chunks.length - 1) { u.onend = fin; u.onerror = e => { if (e && e.error !== 'interrupted' && e.error !== 'canceled') fin(); }; }
        speechSynthesis.speak(u);
      });
    }
    if (!opt.queue) speechSynthesis.cancel();
    if (voices.length) go();
    else {     // voix pas encore chargées : on attend (max 0,8 s) pour ne pas partir avec une voix par défaut
      let done = false; const g = () => { if (done) return; done = true; chargerVoix(); go(); };
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', g, { once: true });
      setTimeout(g, 800);
    }
    return true;
  }
  /* ---------- Divers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const PREF = 'wo:' + C.sync.canal + ':';
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(PREF + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(PREF + k, JSON.stringify(v)); } catch (e) { } },
    del: k => { try { localStorage.removeItem(PREF + k); } catch (e) { } }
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
  /* ---------- Nouvelle partie : remise à zéro des téléphones ----------
     La télé attribue un numéro à chaque partie. Quand le MJ réinitialise, le numéro change :
     chaque page ouverte (ou rouverte plus tard) efface ses réponses et se recharge. */
  const estTV = /(^|\/)tv\.html$/i.test(location.pathname);
  const estImpression = /\/imprimer\//i.test(location.pathname);
  function purger(garder) {
    garder = garder || [];
    try {
      Object.keys(localStorage).forEach(k => { if (k.startsWith(PREF) && !garder.includes(k.slice(PREF.length))) localStorage.removeItem(k); });
      Object.keys(sessionStorage).forEach(k => { if (k !== 'mj') sessionStorage.removeItem(k); });
    } catch (e) { }
  }
  function aDesDonnees() { try { return Object.keys(localStorage).some(k => k.startsWith(PREF) && k !== PREF + 'partie'); } catch (e) { return false; } }
  let partieVue = +store.get('partie', 0);     // n° de partie connu au chargement de la page
  function surPartie(id) {
    id = +id;
    if (!id || id <= partieVue || estTV || estImpression) return;
    const efface = partieVue > 0 || aDesDonnees();
    partieVue = id;
    if (efface) purger(['tv', 'partie']);      // 'tv' : ne jamais toucher l'état de la télé si elle tourne sur le même PC
    if (+store.get('partie', 0) < id) store.set('partie', id);
    if (efface) location.reload();
  }
  if (!estImpression) {
    Sync.listen(ev => { if ((ev.type === 'etat' || ev.type === 'nouvelle_partie') && ev.partie) surPartie(ev.partie); });
    if (!estTV && Sync.mode !== 'aucun') setTimeout(() => Sync.send('ping', {}), 2500);   // demande le n° de partie à la télé
  }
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
  window.W = { C, sha, sha256, norm, hashAnswer, check, decrypt, encrypt, Sync, send: Sync.send, listen: Sync.listen,
    beep, noise, say, audio, voix, voixFr, choisirVoix, purger, $, store, fmt, vibrate, shake, esc, rewardHTML, puzzle, mjOK, MORSE };
})();
