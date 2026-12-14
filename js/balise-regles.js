/* Règles de la balise – partagées entre balise.html et imprimer/manuel.html */
window.BALISE = (function () {
  const COULEURS = { rouge: '#e53935', bleu: '#1e88e5', jaune: '#fdd835', blanc: '#f5f5f5', noir: '#212121' };
  const COLONNES = [
    ['☀', '★', '⚓', 'Ω', '♪', '❄', 'Ж'],
    ['⚡', '☀', 'Ж', '♣', '✈', 'Ψ', '★'],
    ['☂', '♥', '✈', 'Ω', '⚓', '¶', '☯'],
    ['♦', '¶', '♠', '☃', '♪', '⚡', 'Ψ'],
    ['☯', '♣', '☃', '♥', '❄', '♦', '♠']
  ];
  const VOY = /[AEIOU]/;
  const cnt = (w, c) => w.filter(x => x === c).length;
  const impair = s => (+s.slice(-1)) % 2 === 1;
  /* renvoie l'index (0-based) du fil à couper */
  function filACouper(w, serie) {
    const n = w.length, last = w[n - 1];
    if (n === 4) {
      if (cnt(w, 'rouge') === 0) return 2;
      if (last === 'jaune' && cnt(w, 'rouge') > 1) return 0;
      if (cnt(w, 'bleu') === 1) return w.indexOf('bleu');
      return 1;
    }
    if (n === 5) {
      if (last === 'noir' && impair(serie)) return 3;
      if (cnt(w, 'rouge') === 1 && cnt(w, 'jaune') > 1) return 0;
      if (cnt(w, 'noir') === 0) return 1;
      return 0;
    }
    /* 6 fils */
    if (cnt(w, 'jaune') === 0 && impair(serie)) return 2;
    if (cnt(w, 'jaune') === 1 && cnt(w, 'blanc') > 1) return 3;
    if (cnt(w, 'rouge') === 0) return 5;
    return 3;
  }
  /* "bref" (1 appui), "bref2" (2 appuis brefs), "bref3" (3 appuis brefs) ou "maintenir" */
  function actionBouton(couleur, texte, serie) {
    if (couleur === 'bleu' && texte === 'ANNULER') return 'maintenir';      // cas 1
    if (couleur === 'rouge' && texte === 'MAINTENIR') return 'bref';       // cas 2
    if (texte === 'ÉMETTRE' && VOY.test(serie)) return 'bref2';             // cas 3
    if (couleur === 'blanc') return 'maintenir';                            // cas 4
    if (couleur === 'jaune' && !impair(serie)) return 'bref';              // cas 5
    return 'bref3';                                                         // cas 6
  }
  /* nombre d'appuis brefs attendus (0 = maintenir) */
  function nbAppuis(action) { return { bref: 1, bref2: 2, bref3: 3 }[action] || 0; }
  function chiffreRelache(bande) { return bande === 'bleu' ? '4' : bande === 'jaune' ? '5' : '1'; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function generer(seed) {
    const r = rng(seed), pick = a => a[Math.floor(r() * a.length)];
    const L = 'ABCDEFGHJKLMNPRSTUVXZ';
    const serie = pick(L) + pick(L) + pick(L) + '-' + Math.floor(r() * 10) + Math.floor(r() * 10) + Math.floor(r() * 10);
    const n = 4 + Math.floor(r() * 3), cols = Object.keys(COULEURS);
    const fils = Array.from({ length: n }, () => pick(cols));
    let col, syms;
    for (let essai = 0; essai < 200; essai++) {
      col = Math.floor(r() * 5);
      const c = COLONNES[col].slice(); syms = [];
      while (syms.length < 4) { const i = Math.floor(r() * c.length); syms.push(c.splice(i, 1)[0]); }
      const autres = COLONNES.filter((C, i) => i !== col && syms.every(s => C.includes(s)));
      if (!autres.length) break;
    }
    const ordre = COLONNES[col].filter(s => syms.includes(s));
    const bouton = { couleur: pick(['rouge', 'bleu', 'jaune', 'blanc']), texte: pick(['ANNULER', 'MAINTENIR', 'ÉMETTRE', 'ACTIVER']), bande: pick(['bleu', 'jaune', 'rouge', 'blanc']) };
    return { serie, fils, symboles: syms, ordre, bouton };
  }
  return { COULEURS, COLONNES, filACouper, actionBouton, nbAppuis, chiffreRelache, generer };
})();
