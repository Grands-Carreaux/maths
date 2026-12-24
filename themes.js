/* © 2026 Maths DR (Grands Carreaux), collège Louis-Aragon. Tous droits réservés : copie, modification et rediffusion interdites sans autorisation écrite. */
/* =====================================================================
   Grands Carreaux — banque d'exercices (4e – 3e)
   Chaque thème a 3 niveaux ; chaque niveau a une fonction gen() qui
   fabrique une question aléatoire.
     Question « nombre » : { type:'nombre', enonce, reponse:{n,d}, prefixe,
                             clavier, irreductible, correction }
     Question « expr »   : { type:'expr', nom, enonce, reponse:{clé:coef},
                             reponseHTML, lettres, correction }
     correction : { texte, lignes: [{ m: '…', c?: 'commentaire' }] }
   ===================================================================== */
(function (g) {
  'use strict';

  /* ---------- Outils ---------- */
  const M = '−';
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rndNZ = (a, b) => { let x; do { x = rnd(a, b); } while (x === 0); return x; };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const k = gcd(n, d) || 1; return { n: n / k, d: d / k }; };
  const num = (n) => (n < 0 ? M + (-n) : String(n));
  const F = (a, b) => '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';
  const fracQ = (q) => (q.d === 1 ? num(q.n) : (q.n < 0 ? M : '') + F(Math.abs(q.n), q.d));
  const TROU = '<span class="trou">?</span>';
  const P = (s) => '<span class="paren">(</span>' + s + '<span class="paren">)</span>';
  const NOMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'P', 'Q', 'R', 'S', 'T'];

  /* ---------- Petite algèbre : un terme = { c: coefficient, m: { lettre: exposant } } ---------- */
  const cle = (m) => Object.keys(m).filter((l) => m[l]).sort().map((l) => l + m[l]).join('');
  const T = (c, m = {}) => ({ c, m });
  const X1 = (c, L) => T(c, { [L]: 1 });
  const X2 = (c, L) => T(c, { [L]: 2 });
  const mulT = (a, b) => { const m = Object.assign({}, a.m); for (const l in b.m) m[l] = (m[l] || 0) + b.m[l]; return T(a.c * b.c, m); };
  const degre = (m) => Object.values(m).reduce((s, e) => s + e, 0);
  function reduire(terms) {
    const map = new Map(), ordre = [];
    terms.forEach((t) => { const k = cle(t.m); if (!map.has(k)) { map.set(k, T(0, t.m)); ordre.push(k); } map.get(k).c += t.c; });
    return ordre.map((k) => map.get(k)).filter((t) => t.c !== 0);
  }
  const canon = (terms) => reduire(terms).sort((a, b) => degre(b.m) - degre(a.m) || cle(a.m).localeCompare(cle(b.m)));
  const polyMap = (terms) => { const o = {}; reduire(terms).forEach((t) => { o[cle(t.m)] = t.c; }); return o; };
  const lettresHTML = (m) => Object.keys(m).filter((l) => m[l]).sort().map((l) => '<i>' + l + '</i>' + (m[l] > 1 ? '<sup>' + m[l] + '</sup>' : '')).join('');
  function fmtT(t, premier) {
    const a = Math.abs(t.c), L = lettresHTML(t.m);
    const corps = L ? (a === 1 ? '' : a) + L : String(a);
    if (premier) return (t.c < 0 ? M : '') + corps;
    return (t.c < 0 ? ' ' + M + ' ' : ' + ') + corps;
  }
  const fmtL = (terms) => (terms.length ? terms.map((t, i) => fmtT(t, i === 0)).join('') : '0');
  const suite = (terms) => terms.map((t) => fmtT(t, false)).join('');        // termes ajoutés à la suite
  const par = (terms) => '(' + fmtL(terms) + ')';
  const fact = (t) => (t.c < 0 ? '(' + fmtT(t, true) + ')' : fmtT(t, true));  // facteur dans un produit
  const neg = (t) => T(-t.c, t.m);
  const abs = (t) => T(Math.abs(t.c), t.m);
  const lettresDe = (terms) => [...new Set(terms.flatMap((t) => Object.keys(t.m).filter((l) => t.m[l])))].sort();
  const premierPositif = (arr) => { shuffle(arr); const i = arr.findIndex((t) => t.c > 0); if (i > 0) arr.unshift(arr.splice(i, 1)[0]); return arr; };
  const ordreHasard = (a, b) => (Math.random() < 0.5 ? [a, b] : [b, a]);

  // Fabrique une question « expression ».
  function exprQ(nom, disp, resultat, lignes, texte, lettres) {
    const c = canon(resultat);
    return {
      type: 'expr', nom, enonce: nom + ' = ' + disp, prefixe: nom + ' = ',
      reponse: polyMap(resultat), reponseHTML: fmtL(c), lettres: lettres,
      correction: { texte, lignes: lignes.map((l, i) => ({ m: (i === 0 ? nom + ' = ' : '= ') + l.m, c: l.c || '' })) }
    };
  }

  /* =====================================================================
     CALCUL LITTÉRAL
     ===================================================================== */

  /* ---------- 1. Simplifier une expression (supprimer les ×) ---------- */
  const LETTRES = ['x', 'y', 'a', 'b', 'z', 't', 'n'];
  function facteurs(pattern, L) {
    return pattern.map((p) => (p === 'k' ? T(rnd(2, 9)) : p === 'L' ? X1(1, L) : p === 'kL' ? X1(rnd(2, 9), L) : X2(rnd(2, 9), L)));
  }
  const PAT1 = [['k', 'L'], ['L', 'k'], ['k', 'L', 'k'], ['L', 'L'], ['k', 'L', 'L'], ['L', 'k', 'L']];
  const PAT2 = [['kL', 'kL'], ['L', 'k', 'L', 'L'], ['kL', 'k', 'L'], ['k', 'L', 'kL'], ['L', 'kL2'], ['kL', 'L', 'k']];
  const produit = (pat, L) => { const f = facteurs(pat, L); return { f, r: f.reduce(mulT, T(1)) }; };
  const dispProd = (f) => f.map(fact).join(' × ');
  function dispRegroupe(f) {
    const nums = f.filter((t) => t.c !== 1).map((t) => String(t.c)), lets = [];
    f.forEach((t) => { Object.keys(t.m).sort().forEach((l) => { for (let i = 0; i < t.m[l]; i++) lets.push('<i>' + l + '</i>'); }); });
    return nums.concat(lets).join(' × ');
  }
  function simplifierQ(prods, lettres) {
    const nom = pick(NOMS);
    const res = prods.map((p) => p.r);
    const d0 = prods.map((p) => dispProd(p.f)).join(' + '), d1 = prods.map((p) => dispRegroupe(p.f)).join(' + ');
    const lignes = [{ m: d0 }];
    if (d1 !== d0) lignes.push({ m: d1, c: 'On regroupe les nombres, puis les lettres.' });
    lignes.push({ m: res.map((t, i) => fmtT(t, i === 0)).join('') });
    return exprQ(nom, d0, res, lignes, 'On multiplie les nombres entre eux. On supprime le signe × devant une lettre, et une lettre multipliée par elle-même s’écrit avec un exposant : a × a = a², a × a × a = a³.', lettres);
  }

  /* ---------- 2. Réduire une expression ---------- */
  function regroupe(terms) {
    const ordre = [], groupes = new Map();
    terms.forEach((t) => { const k = cle(t.m); if (!groupes.has(k)) { groupes.set(k, []); ordre.push(k); } groupes.get(k).push(t); });
    return ordre.map((k, i) => { const gr = groupes.get(k); return gr.length === 1 ? fmtT(gr[0], i === 0) : (i === 0 ? '' : ' + ') + par(gr); }).join('');
  }
  function reduireQ(terms, L) {
    const nom = pick(NOMS);
    const dejaReduite = reduire(terms).length === terms.length;
    const lignes = [{ m: fmtL(terms) }];
    if (!dejaReduite) {
      if (new Set(terms.map((t) => cle(t.m))).size > 1) lignes.push({ m: regroupe(terms), c: 'On regroupe les termes de même nature.' });
      lignes.push({ m: fmtL(canon(terms)) });
    }
    return exprQ(nom, fmtL(terms), terms, lignes, dejaReduite
      ? 'Il n’y a pas deux termes de même nature : l’expression est déjà réduite. On recopie l’expression.'
      : 'On additionne les termes de même nature : les ' + L + '² ensemble, les ' + L + ' ensemble et les nombres ensemble. ' + L + '² et ' + L + ' ne sont pas de même nature !', [L]);
  }

  /* ---------- 3. Distributivité simple ---------- */
  function prodDisplay(k, terms) {
    if (k.c > 0) return terms.map((t, i) => (i === 0 ? (t.c < 0 ? M + ' ' : '') : (t.c < 0 ? ' ' + M + ' ' : ' + ')) + fmtT(k, true) + ' × ' + fmtT(abs(t), true)).join('');
    return terms.map((t, i) => (i ? ' + ' : '') + fact(k) + ' × ' + fact(t)).join('');
  }
  const kAvant = (k) => (k.c === -1 && !degre(k.m) ? M : fmtT(k, true));
  const binome = (L, a, b) => ordreHasard(X1(a, L), T(b));
  const TXT_DIST = 'On multiplie le facteur par chaque terme de la parenthèse : k(a + b) = k × a + k × b.';

  /* ---------- 4. Double distributivité ---------- */
  const expand = (B1, B2) => B1.flatMap((t) => B2.map((u) => mulT(t, u)));
  const TXT_DOUBLE = 'On multiplie chaque terme de la première parenthèse par chaque terme de la seconde : (a + b)(c + d) = ac + ad + bc + bd. Puis on réduit.';
  // a² : x², 5², (4x)², (−4x)²
  const sq = (t) => ((t.c === 1 || !degre(t.m)) && t.c > 0 ? fmtT(t, true) + '<sup>2</sup>' : '(' + fmtT(t, true) + ')<sup>2</sup>');
  const carre = (t) => mulT(t, t);
  const coefX = () => pick([1, 1, 2, 2, 3, 3, 4, 5, 6, -1, -2, -3, -4]);

  /* ---------- 5. Identité remarquable (a − b)(a + b) = a² − b² ---------- */
  function irQ(a, b, L) {
    const [P1, P2] = ordreHasard([a, b], [a, neg(b)]), res = [carre(a), neg(carre(b))], disp = par(P1) + par(P2);
    const q = exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: sq(a) + ' ' + M + ' ' + sq(b), c: 'a = ' + fmtT(a, true) + ' et b = ' + fmtT(b, true) + '.' }, { m: fmtL(res) }],
      'On reconnaît (a − b)(a + b) = a² − b². Attention : si a contient un nombre devant la lettre, il faut aussi le mettre au carré : (5x)² = 25x².', [L]);
    return Object.assign(q, { reponseHTML: fmtL(res) });
  }

  /* ---------- 6. Factorisation ---------- */
  function factoQ(terms, k, inner, L) {
    const nom = pick(NOMS), rep = kAvant(k) + par(inner);
    const q = exprQ(nom, fmtL(terms), terms, [
      { m: fmtL(terms) },
      { m: prodDisplay(k, terms.map((t) => inner.find((v) => cle(mulT(k, v).m) === cle(t.m)))),
        c: fmtT(k, true) + ' est un facteur commun aux deux termes.' },
      { m: rep }
    ], 'On cherche ce qui est commun aux deux termes (un nombre, une lettre, ou les deux), on le met devant, et on écrit le reste entre parenthèses : ka + kb = k(a + b).', [L]);
    return Object.assign(q, { facto: true, reponseHTML: rep });
  }

  /* =====================================================================
     FRACTIONS
     ===================================================================== */
  function fracIrr(dmin, dmax, nmax) {
    let n, d; do { d = rnd(dmin, dmax); n = rnd(1, nmax ? nmax(d) : 2 * d); } while (gcd(n, d) !== 1 || n === d);
    return { n, d };
  }
  const premiers = (n) => { const r = []; for (let p = 2; n > 1; p++) while (n % p === 0) { r.push(p); n /= p; } return r; };

  // Simplification pas à pas : ÷2, ÷3… (ou par puissances si trop d'étapes)
  function etapesSimplif(n, d) {
    const g0 = gcd(n, d), lignes = [];
    let ps = premiers(g0);
    if (ps.length > 4) { const m = {}; ps.forEach((p) => { m[p] = (m[p] || 1) * p; }); ps = Object.values(m); }
    let a = n, b = d;
    ps.forEach((p) => { a /= p; b /= p; lignes.push({ m: '= ' + F(a, b), c: '÷ ' + p }); });
    return lignes;
  }

  // Somme de fractions : items = [{ s: ±1, n, d }]
  const dispItems = (items) => items.map((it, i) => (i === 0 ? (it.s < 0 ? M + ' ' : '') : (it.s < 0 ? ' ' + M + ' ' : ' + ')) + (it.g ? P(dispItems(it.g)) : (it.d === 1 ? num(it.n) : F(it.n, it.d)))).join('');
  const valItems = (items) => items.reduce((acc, it) => { const v = it.g ? valItems(it.g) : Q(it.n, it.d); return Q(acc.n * v.d + it.s * v.n * acc.d, acc.d * v.d); }, Q(0));
  function chaineSomme(items) {
    const D = items.reduce((l, it) => lcm(l, it.d), 1), out = [];
    const sg = (it, i) => (i === 0 ? (it.s < 0 ? M + ' ' : '') : (it.s < 0 ? ' ' + M + ' ' : ' + '));
    if (items.some((it) => it.d !== D)) out.push({ m: items.map((it, i) => sg(it, i) + (it.d === D ? F(it.n, it.d) : F(it.n + ' × ' + D / it.d, it.d + ' × ' + D / it.d))).join(''), c: 'On met au même dénominateur : ' + D + '.' });
    const nums = items.map((it, i) => sg(it, i) + it.n * D / it.d).join('');
    const N = items.reduce((s, it) => s + it.s * it.n * D / it.d, 0);
    if (items.length > 1) out.push({ m: F(nums, D), c: 'On garde le dénominateur et on calcule les numérateurs.' });
    out.push({ m: N < 0 ? M + F(-N, D) : F(N, D) });
    if (gcd(N, D) > 1) out.push({ m: fracQ(Q(N, D)), c: 'On simplifie.' });
    return out;
  }
  function sommeQ(items, texte) {
    const lignes = [{ m: dispItems(items) }];
    let flat = items;
    if (items.some((it) => it.g)) {
      items.filter((it) => it.g).forEach((it) => {
        const ch = chaineSomme(it.g);
        lignes.push({ m: P(dispItems(it.g)) + ' = ' + ch.map((l) => l.m).join(' = '), c: 'On calcule d’abord la parenthèse.' });
      });
      flat = items.map((it) => { if (!it.g) return it; const v = valItems(it.g); return { s: it.s, n: v.n, d: v.d }; });
      lignes.push({ m: '= ' + dispItems(flat), c: 'On remplace la parenthèse par son résultat.' });
    }
    chaineSomme(flat).forEach((l) => lignes.push({ m: '= ' + l.m, c: l.c }));
    return {
      type: 'nombre', enonce: dispItems(items), reponse: valItems(items), prefixe: '= ', clavier: '-/', irreductible: 'conseil',
      correction: { texte, lignes }
    };
  }
  const fracItem = (d, s = 1) => { let n; do { n = rnd(1, 2 * d - 1); } while (gcd(n, d) !== 1 && d > 1); return { s, n, d }; };
  const diviseurs = (D) => { const r = []; for (let k = 2; k < D; k++) if (D % k === 0) r.push(k); return r; };
  const positifPartout = (items) => valItems(items).n > 0 && items.every((it) => !it.g || valItems(it.g).n > 0);
  // Parenthèses positives ; résultat final non nul, négatif environ 4 fois sur 10 quand il y a une soustraction.
  const avecSoustraction = (items) => items.some((it, i) => (i > 0 && it.s < 0) || (it.g && avecSoustraction(it.g)));
  function tirerSomme(fabrique) {
    const veutNegatif = Math.random() < 0.4;
    for (let essai = 0; essai < 400; essai++) {
      const items = fabrique(), v = valItems(items);
      if (v.n === 0 || items.some((it) => it.g && valItems(it.g).n <= 0)) continue;
      if (items.some((it) => it.g && it.g[0].d === it.g[1].d && it.g[0].n === it.g[1].n)) continue;
      if (!avecSoustraction(items) || (v.n < 0) === veutNegatif) return items;
    }
    return fabrique();
  }
  // Deux fractions : dénominateur multiple de l'autre
  const deuxMultiple = () => { const b = rnd(2, 9), D = b * rnd(2, 5), it = ordreHasard(fracItem(b), fracItem(D)); it[1].s = Math.random() < 0.6 ? -1 : 1; return it; };
  // Deux fractions : dénominateurs premiers entre eux
  const deuxPremiers = () => { let b, d; do { b = rnd(2, 12); d = rnd(2, 12); } while (b === d || gcd(b, d) !== 1 || b * d > 90); const it = [fracItem(b), fracItem(d)]; it[1].s = Math.random() < 0.6 ? -1 : 1; return it; };
  const TXT_MULTIPLE = 'Pour additionner ou soustraire des fractions, il faut le même dénominateur. Ici, l\u2019un des dénominateurs est dans la table de l\u2019autre : c\u2019est lui le dénominateur commun.';
  const TXT_PREMIERS = 'Les dénominateurs n\u2019ont aucun diviseur commun : le dénominateur commun est leur produit. On multiplie chaque fraction par le dénominateur de l\u2019autre.';
  const TXT_NEG = ' Si le résultat est négatif, le signe − peut s\u2019écrire devant la fraction, au numérateur ou au dénominateur.';

  /* =====================================================================
     GÉOMÉTRIE : THÉORÈME DE PYTHAGORE (triangle toujours nommé ABC)
     Les longueurs sont stockées en centièmes (entiers) pour des calculs exacts.
     ===================================================================== */
  const SOMMETS = ['A', 'B', 'C'];
  const cote = (p, q) => [p, q].sort().join('');                         // « BA » → « AB »
  const fmtC = (n, ech) => { // n / ech écrit avec une virgule, sans zéros inutiles
    const neg = n < 0; n = Math.abs(n);
    const ent = Math.floor(n / ech); let dec = String(n % ech).padStart(String(ech).length - 1, '0').replace(/0+$/, '');
    return (neg ? M : '') + ent + (dec ? ',' + dec : '');
  };
  const L = (c) => fmtC(c, 100);                 // longueur en centièmes
  const L2 = (c) => fmtC(c * c, 10000);          // carré d'une longueur en centièmes
  const UNITES_L = ['cm', 'cm', 'cm', 'm', 'mm'];

  // Étiquette de longueur : perpendiculaire au côté, vers l'extérieur, décalée selon la taille du texte (jamais sur le segment).
  const etiqCote = (P1, P2, G, t, fs) => {
    const m = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2]; let nx = -(P2[1] - P1[1]), ny = P2[0] - P1[0]; const dn = Math.hypot(nx, ny) || 1; nx /= dn; ny /= dn;
    if ((m[0] - G[0]) * nx + (m[1] - G[1]) * ny < 0) { nx = -nx; ny = -ny; }
    const w = String(t).replace(/<[^>]*>/g, '').length * fs * 0.6, h = fs * 0.8, d = 6 + Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2;
    return [m[0] + nx * d, m[1] + ny * d + fs * 0.35];
  };

  // Figure : triangle rectangle tourné au hasard, codage de l'angle droit, longueurs connues et « ? » pour la longueur cherchée.
  function figureTriangle(droit, etiquettes) {
    const autres = SOMMETS.filter((s) => s !== droit), [P1, P2] = Math.random() < 0.5 ? autres : autres.slice().reverse();
    const l1 = etiquettes.long[cote(droit, P1)], l2 = etiquettes.long[cote(droit, P2)];
    let r = Math.max(0.4, Math.min(2.5, l2 / l1));             // proportions approximatives (figure à main levée)
    const th = Math.random() * Math.PI * 2, a = 1, b = r;
    const pts = { [droit]: [0, 0], [P1]: [a * Math.cos(th), a * Math.sin(th)], [P2]: [-b * Math.sin(th), b * Math.cos(th)] };
    const xs = Object.values(pts).map((p) => p[0]), ys = Object.values(pts).map((p) => p[1]);
    const Wf = 300, Hf = 190, pad = 40, sx = (Wf - 2 * pad - 24) / (Math.max(...xs) - Math.min(...xs) || 1), sy = (Hf - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1), s = Math.min(sx, sy);
    const ox = (Wf - (Math.max(...xs) - Math.min(...xs)) * s) / 2 - Math.min(...xs) * s, oy = (Hf - (Math.max(...ys) - Math.min(...ys)) * s) / 2 - Math.min(...ys) * s;
    const P = {}; for (const k in pts) P[k] = [pts[k][0] * s + ox, pts[k][1] * s + oy];
    const G = [(P.A[0] + P.B[0] + P.C[0]) / 3, (P.A[1] + P.B[1] + P.C[1]) / 3];
    const dehors = (x, y, d) => { const dx = x - G[0], dy = y - G[1], n = Math.hypot(dx, dy) || 1; return [x + dx / n * d, y + dy / n * d]; };
    let svg = '<svg class="fig" viewBox="0 0 ' + Wf + ' ' + Hf + '" role="img" aria-label="Triangle ABC rectangle en ' + droit + '">';
    svg += '<polygon points="' + SOMMETS.map((k) => P[k].map((v) => v.toFixed(1)).join(',')).join(' ') + '" class="fig-tri"/>';
    // codage de l'angle droit
    const u1 = [P[P1][0] - P[droit][0], P[P1][1] - P[droit][1]], u2 = [P[P2][0] - P[droit][0], P[P2][1] - P[droit][1]];
    const n1 = Math.hypot(...u1), n2 = Math.hypot(...u2), c = 11;
    const q1 = [P[droit][0] + u1[0] / n1 * c, P[droit][1] + u1[1] / n1 * c], q2 = [P[droit][0] + u2[0] / n2 * c, P[droit][1] + u2[1] / n2 * c], q3 = [q1[0] + u2[0] / n2 * c, q1[1] + u2[1] / n2 * c];
    svg += '<polyline points="' + [q1, q3, q2].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ') + '" class="fig-angle"/>';
    SOMMETS.forEach((k) => { const [x, y] = dehors(P[k][0], P[k][1], 14); svg += '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" class="fig-sommet">' + k + '</text>'; });
    [['A', 'B'], ['A', 'C'], ['B', 'C']].forEach(([p, q]) => {
      const t = etiquettes.txt[p + q]; if (!t) return;
      const [x, y] = etiqCote(P[p], P[q], G, t, t === '?' ? 17 : 13);
      svg += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="fig-long' + (t === '?' ? ' fig-inc' : '') + '">' + t + '</text>';
    });
    return svg + '</svg>';
  }

  const TRIPLETS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20], [9, 40, 41], [15, 20, 25], [10, 24, 26], [12, 35, 37]];
  const TXT_PYTH = (droit, hyp) => 'Dans le triangle ABC rectangle en ' + droit + ', l’hypoténuse est [' + hyp + '], le côté opposé à l’angle droit. D’après le théorème de Pythagore :';

  // Question de calcul : on cherche l'hypoténuse (cherche = 'hyp') ou un côté de l'angle droit (cherche = 'cote').
  function questionPythagore(cherche, longueurs, arrondi, sansFigure) {
    // longueurs : { a, b, h } en centièmes (a, b : côtés de l'angle droit ; h : hypoténuse)
    const droit = pick(SOMMETS), autres = SOMMETS.filter((s) => s !== droit), u = pick(UNITES_L);
    const hyp = cote(autres[0], autres[1]), [c1, c2] = shuffle([cote(droit, autres[0]), cote(droit, autres[1])]);
    const long = { [hyp]: longueurs.h, [c1]: longueurs.a, [c2]: longueurs.b };
    const inconnu = cherche === 'hyp' ? hyp : c2, connu = cherche === 'hyp' ? [c1, c2] : [hyp, c1];
    const exact = cherche === 'hyp' ? longueurs.a * longueurs.a + longueurs.b * longueurs.b : longueurs.h * longueurs.h - longueurs.a * longueurs.a; // en dix-millièmes
    const racine = Math.sqrt(exact) / 100, rep = Math.round(racine * (arrondi ? 10 : 1)) / (arrondi ? 10 : 1);
    const consigneCalc = 'Calcule ' + inconnu + (arrondi ? ' (arrondi au dixième).' : '.');
    let enonce;
    if (sansFigure) {
      enonce = '<p class="txt">ABC est un triangle rectangle en ' + droit + ' tel que ' + connu[0] + ' = ' + L(long[connu[0]]) + ' ' + u + ' et ' + connu[1] + ' = ' + L(long[connu[1]]) + ' ' + u + '.</p><p class="txt"><strong>' + consigneCalc + '</strong></p>';
    } else {
      const txt = { [connu[0]]: L(long[connu[0]]) + ' ' + u, [connu[1]]: L(long[connu[1]]) + ' ' + u, [inconnu]: '?' };
      enonce = '<p class="txt">Le triangle ABC est rectangle en ' + droit + '. <strong>' + consigneCalc + '</strong></p>' + figureTriangle(droit, { long, txt });
    }
    const lignes = [{ m: hyp + '² = ' + c1 + '² + ' + c2 + '²' }];
    if (cherche === 'hyp') {
      lignes.push({ m: hyp + '² = ' + L(long[c1]) + '² + ' + L(long[c2]) + '²' }, { m: hyp + '² = ' + L2(long[c1]) + ' + ' + L2(long[c2]) }, { m: hyp + '² = ' + fmtC(exact, 10000) });
    } else {
      lignes.push({ m: L(long[hyp]) + '² = ' + L(long[c1]) + '² + ' + c2 + '²' }, { m: c2 + '² = ' + L(long[hyp]) + '² ' + M + ' ' + L(long[c1]) + '²', c: 'On isole ' + c2 + '² en soustrayant.' },
        { m: c2 + '² = ' + L2(long[hyp]) + ' ' + M + ' ' + L2(long[c1]) }, { m: c2 + '² = ' + fmtC(exact, 10000) });
    }
    const exacte = Math.abs(racine - rep) < 1e-9;
    lignes.push({ m: inconnu + ' = √' + fmtC(exact, 10000) + (exacte ? ' = ' : ' ≈ ') + ecrireDec(rep) + ' ' + u, c: exacte ? '' : 'Avec la calculatrice, puis on arrondit au dixième.' });
    return {
      type: 'nombre', decimal: true, enonce, reponse: decQ(rep), prefixe: inconnu + ' = ', suffixe: u, clavier: ',', consigne: 'Théorème de Pythagore',
      correction: { texte: TXT_PYTH(droit, hyp), lignes }
    };
  }
  const ecrireDec = (x) => String(x).replace('.', ',');
  const decQ = (x) => { const s = String(x), d = (s.split('.')[1] || '').length; return Q(Math.round(x * Math.pow(10, d)), Math.pow(10, d)); };

  // Côtés de l'angle droit décimaux (en centièmes, un chiffre après la virgule) pour un résultat à arrondir
  function longueursDecimales(cherche) {
    for (let k = 0; k < 500; k++) {
      if (cherche === 'hyp') {
        const a = rnd(15, 120) * 10, b = rnd(15, 120) * 10, h = Math.sqrt(a * a + b * b);
        const x = h / 10; if (Math.abs(x - Math.floor(x) - 0.5) < 0.05) continue; // évite les arrondis ambigus
        return { a, b, h: Math.round(h) };
      }
      const h = rnd(40, 160) * 10, a = rnd(15, h / 10 - 8) * 10, bb = h * h - a * a, b = Math.sqrt(bb);
      if (b < 150) continue;
      const x = b / 10; if (Math.abs(x - Math.floor(x) - 0.5) < 0.05) continue;
      return { a, b: Math.round(b), h };
    }
    return { a: 300, b: 400, h: 500 };
  }
  const tripletEntier = () => { let t, k; do { t = pick(TRIPLETS); k = rnd(1, 3); } while (t[2] * k > 60); return { a: t[0] * k * 100, b: t[1] * k * 100, h: t[2] * k * 100 }; };

  function questionEgalite(sansFigure) {
    const droit = pick(SOMMETS), autres = SOMMETS.filter((s) => s !== droit), hyp = cote(autres[0], autres[1]);
    const cotes = ['AB', 'AC', 'BC'], egalite = (seul) => { const r = cotes.filter((c) => c !== seul); return seul + '² = ' + r[0] + '² + ' + r[1] + '²'; };
    const options = shuffle(cotes.slice()), reponse = options.indexOf(hyp);
    const enonce = '<p class="txt">Le triangle ABC est rectangle en ' + droit + '. <strong>Quelle est l’égalité de Pythagore ?</strong></p>' +
      (sansFigure ? '' : figureTriangle(droit, { long: { AB: 1, AC: rnd(8, 14) / 10, BC: rnd(8, 14) / 10 }, txt: {} }));
    return {
      type: 'choix', enonce, consigne: 'Théorème de Pythagore',
      etapes: [{ texte: 'Choisis la bonne égalité :', options: options.map(egalite), reponse }],
      correction: { texte: 'L’hypoténuse est le côté opposé à l’angle droit : ici [' + hyp + '], car le triangle est rectangle en ' + droit + '. Le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés.', lignes: [{ m: egalite(hyp) }] }
    };
  }

  // Réciproque : triplets (éventuellement décimaux) ou triangles « presque » rectangles
  const TRIPLETS_R = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [11, 60, 61], [33, 56, 65], [28, 45, 53], [48, 55, 73], [13, 84, 85], [36, 77, 85], [39, 80, 89], [65, 72, 97], [60, 221, 229], [12, 35, 37]];
  function questionReciproque(simple) {
    let a, b, h;
    if (simple) { // nombres simples, faisables de tête
      const rectS = Math.random() < 0.5;
      [a, b, h] = (rectS ? pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]) : pick([[4, 5, 6], [5, 6, 8], [6, 7, 9], [2, 3, 4], [7, 8, 10], [4, 6, 7], [5, 7, 9]])).map((v) => v * 100);
    } else for (;;) {
      const t = pick(TRIPLETS_R), ech = t[2] > 100 ? pick([1]) : t[2] > 30 ? pick([1, 10]) : pick([100, 50, 20, 10, 200, 300]); // centièmes
      [a, b, h] = t.map((v) => v * ech);
      if (h <= 30000 && Math.min(a, b) >= 30) break;
    }
    const rect = simple ? a * a + b * b === h * h : Math.random() < 0.5;
    if (!rect && !simple) {
      const pas = [a, b, h].every((v) => v % 100 === 0) ? 100 : [a, b, h].every((v) => v % 10 === 0) ? 10 : 1;
      h += (h - pas > Math.max(a, b) && Math.random() < 0.5 ? -1 : 1) * pas;
    }
    const droit = pick(SOMMETS), autres = SOMMETS.filter((s) => s !== droit), hyp = cote(autres[0], autres[1]);
    const [c1, c2] = shuffle([cote(droit, autres[0]), cote(droit, autres[1])]), long = { [hyp]: h, [c1]: a, [c2]: b }, u = pick(UNITES_L);
    const ordre = shuffle(['AB', 'AC', 'BC']);
    const enonce = '<p class="txt">ABC est un triangle tel que ' + ordre[0] + ' = ' + L(long[ordre[0]]) + ' ' + u + ' ; ' + ordre[1] + ' = ' + L(long[ordre[1]]) + ' ' + u + ' et ' + ordre[2] + ' = ' + L(long[ordre[2]]) + ' ' + u + '.</p>';
    const H2 = h * h, S2 = a * a + b * b;
    const etapes = [{ texte: 'Le triangle ABC est-il rectangle ?', options: ['Oui', 'Non'], reponse: rect ? 0 : 1 }];
    if (rect) etapes.push({ texte: 'En quel point ?', options: SOMMETS.slice(), reponse: SOMMETS.indexOf(droit) });
    return {
      type: 'choix', enonce, consigne: 'Réciproque du théorème de Pythagore', etapes,
      correction: {
        texte: 'On compare le carré du plus grand côté avec la somme des carrés des deux autres côtés.',
        lignes: [
          { m: 'Le plus grand côté est [' + hyp + '].' },
          { m: hyp + '² = ' + L(h) + '² = ' + L2(h) },
          { m: c1 + '² + ' + c2 + '² = ' + L(a) + '² + ' + L(b) + '² = ' + L2(a) + ' + ' + L2(b) + ' = ' + fmtC(S2, 10000) },
          rect ? { m: hyp + '² = ' + c1 + '² + ' + c2 + '²', c: 'Donc, d’après la réciproque du théorème de Pythagore, le triangle ABC est rectangle en ' + droit + ' (le sommet opposé au plus grand côté).' }
            : { m: hyp + '² ≠ ' + c1 + '² + ' + c2 + '²', c: 'L’égalité de Pythagore n’est pas vérifiée, donc le triangle ABC n’est pas rectangle.' }
        ]
      }
    };
  }

  /* =====================================================================
     GRANDEURS ET MESURES : VITESSES ET CONVERSIONS
     Résultats exacts, sauf quand la consigne demande un arrondi au dixième.
     ===================================================================== */
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const dv = (x) => String(r3(x)).replace('.', ',');                 // nombre décimal écrit avec une virgule
  const hmin = (sec) => { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '') || '0 min'; };
  function nombreQ(enonce, valeur, suffixe, prefixe, texte, lignes, arrondi) {
    return { type: 'nombre', decimal: true, enonce: '<p class="txt">' + enonce + '</p>', reponse: decQ(r3(valeur)), prefixe: prefixe || '= ', suffixe, clavier: ',',
      consigne: 'Vitesses et conversions', correction: { texte, lignes } };
  }
  function dureeQ(enonce, secondes, unites, texte, lignes) {
    return { type: 'duree', enonce: '<p class="txt">' + enonce + '</p>', reponse: secondes, unites, prefixe: '= ', consigne: 'Vitesses et conversions', correction: { texte, lignes } };
  }

  // ★ Conversions de durées
  const conversionsDurees = [
    () => { // heures décimales → h min
      const h = rnd(1, 9), c = rnd(1, 19) * 5, x = h + c / 100, m = c * 60 / 100;
      return dureeQ('Convertis <strong>' + dv(x) + ' h</strong> en heures et minutes.', h * 3600 + m * 60, ['h', 'min'], 'Le chiffre avant la virgule donne les heures. La partie décimale est une fraction d’heure : on la multiplie par 60 pour l’avoir en minutes.',
        [{ m: dv(x) + ' h = ' + h + ' h + ' + dv(c / 100) + ' h' }, { m: dv(c / 100) + ' h = ' + dv(c / 100) + ' × 60 min = ' + m + ' min' }, { m: dv(x) + ' h = ' + h + ' h ' + m + ' min' }]);
    },
    () => { // minutes → heures décimales
      const m = rnd(3, 60) * pick([6, 6, 3, 12]), x = m / 60;
      return nombreQ('Convertis <strong>' + m + ' min</strong> en heures (écriture décimale).', x, 'h', '= ', 'Une heure, c’est 60 minutes : pour passer des minutes aux heures, on divise par 60.',
        [{ m: m + ' min = ' + m + ' ÷ 60 h' }, { m: '= ' + dv(x) + ' h' }]);
    },
    () => { // h min → minutes
      const h = rnd(1, 6), m = rnd(1, 59);
      return nombreQ('Convertis <strong>' + h + ' h ' + m + ' min</strong> en minutes.', h * 60 + m, 'min', '= ', 'Une heure, c’est 60 minutes.',
        [{ m: h + ' h ' + m + ' min = ' + h + ' × 60 min + ' + m + ' min' }, { m: '= ' + (h * 60) + ' min + ' + m + ' min = ' + (h * 60 + m) + ' min' }]);
    },
    () => { // h min → heures décimales
      const h = rnd(0, 5), m = pick([6, 12, 15, 18, 24, 30, 36, 42, 45, 48, 54]), x = h + m / 60;
      return nombreQ('Convertis <strong>' + (h ? h + ' h ' : '') + m + ' min</strong> en heures (écriture décimale).', x, 'h', '= ', 'On convertit les minutes en heures en divisant par 60, puis on ajoute les heures.',
        [{ m: m + ' min = ' + m + ' ÷ 60 h = ' + dv(m / 60) + ' h' }, { m: (h ? h + ' h ' : '') + m + ' min = ' + dv(x) + ' h' }]);
    },
    () => { // secondes → min s
      const s = rnd(70, 590);
      return dureeQ('Convertis <strong>' + s + ' s</strong> en minutes et secondes.', s, ['min', 's'], 'Une minute, c’est 60 secondes : on cherche combien de fois 60 il y a dans ' + s + '.',
        [{ m: s + ' = ' + Math.floor(s / 60) + ' × 60 + ' + (s % 60) }, { m: s + ' s = ' + Math.floor(s / 60) + ' min ' + (s % 60) + ' s' }]);
    }
  ];

  // ★★ v = d ÷ t
  const MOBILES = [
    { qui: 'Un automobiliste', verbe: 'roule', v: [60, 130], u: 'km/h', d: 'km' }, { qui: 'Un train', verbe: 'roule', v: [120, 300], u: 'km/h', d: 'km' },
    { qui: 'Un cycliste', verbe: 'pédale', v: [12, 36], u: 'km/h', d: 'km' }, { qui: 'Un avion', verbe: 'vole', v: [600, 900], u: 'km/h', d: 'km' },
    { qui: 'Un randonneur', verbe: 'marche', v: [3, 6], u: 'km/h', d: 'km' }, { qui: 'Un scooter', verbe: 'roule', v: [30, 45], u: 'km/h', d: 'km' }
  ];
  const TXT_V = 'Vitesse moyenne = distance ÷ durée. On peut aussi écrire d = v × t et t = d ÷ v, avec des unités cohérentes (km, h et km/h).';
  function calculVDT() {
    const mb = pick(MOBILES), quoi = pick(['v', 'd', 't']);
    let v = rnd(mb.v[0], mb.v[1]); if (v > 100) v = Math.round(v / 10) * 10; else if (v > 20) v = Math.round(v / 2) * 2;
    let t, tTxt;
    if (Math.random() < 0.6) { t = pick([1, 2, 3, 4, 5, 1.5, 2.5, 0.5, 3.5]); tTxt = dv(t) + ' h'; }
    else { const m = pick([15, 30, 45, 20, 40]), h = rnd(0, 3); t = h + m / 60; v = Math.round(v / 12) * 12 || 12; tTxt = (h ? h + ' h ' : '') + m + ' min'; }
    const d = r3(v * t);
    if (quoi === 'v') return nombreQ(mb.qui + ' a parcouru <strong>' + dv(d) + ' ' + mb.d + '</strong> en <strong>' + tTxt + '</strong>. Quelle a été sa vitesse moyenne ?', v, mb.u, 'v = ', TXT_V,
      [{ m: 'v = d ÷ t' }].concat(Number.isInteger(t * 2) ? [] : [{ m: 't = ' + tTxt + ' = ' + dv(t) + ' h', c: 'On convertit la durée en heures.' }]).concat([{ m: 'v = ' + dv(d) + ' ÷ ' + dv(t) }, { m: 'v = ' + dv(v) + ' ' + mb.u }]));
    if (quoi === 'd') return nombreQ(mb.qui + ' ' + mb.verbe + ' pendant <strong>' + tTxt + '</strong> à la vitesse moyenne de <strong>' + dv(v) + ' ' + mb.u + '</strong>. Quelle distance parcourt-il ?', d, mb.d, 'd = ', TXT_V,
      [{ m: 'd = v × t' }].concat(Number.isInteger(t * 2) ? [] : [{ m: 't = ' + tTxt + ' = ' + dv(t) + ' h', c: 'On convertit la durée en heures.' }]).concat([{ m: 'd = ' + dv(v) + ' × ' + dv(t) }, { m: 'd = ' + dv(d) + ' ' + mb.d }]));
    // durée : en heures décimales si elle tombe juste, sinon en h min
    const sec = Math.round(t * 3600);
    if (Number.isInteger(t * 2)) return nombreQ(mb.qui + ' parcourt <strong>' + dv(d) + ' ' + mb.d + '</strong> à la vitesse moyenne de <strong>' + dv(v) + ' ' + mb.u + '</strong>. Combien de temps dure le trajet ?', t, 'h', 't = ', TXT_V,
      [{ m: 't = d ÷ v' }, { m: 't = ' + dv(d) + ' ÷ ' + dv(v) }, { m: 't = ' + dv(t) + ' h' }]);
    const q = dureeQ(mb.qui + ' parcourt <strong>' + dv(d) + ' ' + mb.d + '</strong> à la vitesse moyenne de <strong>' + dv(v) + ' ' + mb.u + '</strong>. Combien de temps dure le trajet ? Donne la réponse en heures et minutes.', sec, ['h', 'min'], TXT_V,
      [{ m: 't = d ÷ v' }, { m: 't = ' + dv(d) + ' ÷ ' + dv(v) + ' = ' + dv(t) + ' h' }, { m: dv(t) + ' h = ' + hmin(sec), c: 'La partie décimale × 60 donne les minutes.' }]);
    q.prefixe = 't = ';
    return q;
  }

  // ★★★ Conversions km/h ↔ m/s (× 3,6 ou ÷ 3,6) et problèmes
  const TXT_36 = '1 m/s = 3 600 m/h = 3,6 km/h. Pour passer des m/s aux km/h, on multiplie par 3,6 ; pour passer des km/h aux m/s, on divise par 3,6.';
  const conversionsVitesses = [
    () => { const k = rnd(2, 40), kmh = r3(k * 3.6); return nombreQ('Convertis <strong>' + dv(kmh) + ' km/h</strong> en m/s.', k, 'm/s', '= ', TXT_36, [{ m: dv(kmh) + ' km/h = ' + dv(kmh) + ' ÷ 3,6 m/s' }, { m: '= ' + k + ' m/s' }]); },
    () => { const ms = rnd(2, 60) / pick([1, 1, 2, 10]), kmh = r3(ms * 3.6); return nombreQ('Convertis <strong>' + dv(ms) + ' m/s</strong> en km/h.', kmh, 'km/h', '= ', TXT_36, [{ m: dv(ms) + ' m/s = ' + dv(ms) + ' × 3,6 km/h' }, { m: '= ' + dv(kmh) + ' km/h' }]); },
    () => { // le guépard : km/h → m/s puis distance
      const kmh = pick([72, 90, 108, 100, 110, 112]), s = rnd(8, 25), ms = kmh / 3.6, d = Math.round(ms * s * 10) / 10;
      return nombreQ('Un guépard court à <strong>' + kmh + ' km/h</strong> pendant <strong>' + s + ' s</strong>. Quelle distance parcourt-il, en mètres ? (arrondi au dixième)', d, 'm', 'd = ',
        'Les unités doivent être cohérentes : la durée est en secondes, donc on convertit la vitesse en m/s.',
        [{ m: kmh + ' km/h = ' + kmh + ' ÷ 3,6 m/s ≈ ' + dv(Math.round(ms * 1000) / 1000) + ' m/s', c: 'On garde le résultat exact dans la calculatrice.' }, { m: 'd = v × t = (' + kmh + ' ÷ 3,6) × ' + s }, { m: 'd ≈ ' + dv(d) + ' m' }], true);
    },
    () => { // le voilier : durée en h min, vitesse arrondie
      const d = rnd(15, 60), h = rnd(1, 4), m = pick([10, 20, 25, 35, 40, 50, 55]), t = h + m / 60, v = Math.round(d / t * 10) / 10;
      return nombreQ('Un voilier parcourt <strong>' + d + ' km</strong> en <strong>' + h + ' h ' + m + ' min</strong>. Quelle est sa vitesse moyenne en km/h ? (arrondi au dixième)', v, 'km/h', 'v = ', 'On convertit d’abord la durée en heures décimales, puis v = d ÷ t.',
        [{ m: h + ' h ' + m + ' min = ' + h + ' h + ' + m + ' ÷ 60 h', c: m + ' ÷ 60 ne tombe pas juste : on garde le calcul exact.' }, { m: 'v = ' + d + ' ÷ (' + h + ' + ' + m + ' ÷ 60)' }, { m: 'v ≈ ' + dv(v) + ' km/h' }], true);
    },
    () => { // le son : 340 m/s
      const s = rnd(2, 15), dkm = r3(340 * s / 1000);
      return nombreQ('Le son se déplace à <strong>340 m/s</strong>. Tu entends le tonnerre <strong>' + s + ' s</strong> après l’éclair. À quelle distance est l’orage, en km ?', dkm, 'km', 'd = ', 'd = v × t donne une distance en mètres ; on la convertit ensuite en kilomètres (÷ 1 000).',
        [{ m: 'd = 340 × ' + s + ' = ' + (340 * s) + ' m' }, { m: (340 * s) + ' m = ' + dv(dkm) + ' km' }]);
    }
  ];

  /* =====================================================================
     AUTOMATISMES DU BREVET (3e, sans calculatrice)
     Chaque question porte un « cat » (type) : une série évite deux questions du même type.
     Environ une question sur trois a un résultat (ou un terme) négatif dans les parties 1 et 2.
     ===================================================================== */
  const neg3 = () => Math.random() < 1 / 3;
  // « ax + b » écrit proprement (x, −x, 3x − 5…)
  const lin = (a, b) => {
    let t = a === 1 ? 'x' : a === -1 ? M + 'x' : a ? num(a) + 'x' : '';
    if (b) t = t ? t + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)) : num(b);
    return t || '0';
  };
  const pt = (s) => '<p class="txt">' + s + '</p>';
  const auto = (q, cat, consigne) => Object.assign(q, { cat, consigne: consigne || q.consigne || 'Automatisme' });
  const frS = (n, d, premier) => { if (d === 1) return n < 0 && !premier ? '(' + num(n) + ')' : num(n); const f = F(Math.abs(n), d); return n < 0 ? (premier ? M + f : P(M + f)) : f; };
  const fracRes = (q) => (q.n < 0 ? M : '') + (q.d === 1 ? Math.abs(q.n) : F(Math.abs(q.n), q.d));
  const nbQ = (enonce, rep, opts) => Object.assign({ type: 'nombre', enonce: pt(enonce), reponse: rep, prefixe: '= ', clavier: '-', correction: { texte: '', lignes: [] } }, opts);
  function qcmQ(enonce, options, bonne, texte, lignes, question) {
    const ordre = shuffle(options.map((o, i) => i));
    return { type: 'choix', enonce: pt(enonce), etapes: [{ texte: question || 'Choisis la bonne réponse :', options: ordre.map((i) => options[i]), reponse: ordre.indexOf(bonne) }], correction: { texte, lignes } };
  }
  const fracIrrA = (dmax) => { let n, d; do { d = rnd(2, dmax); n = rnd(1, 2 * d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
  const sup = (e) => (e === 1 ? '' : String(e).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]));

  /* ---------- 1. Nombres et calculs ---------- */
  const AUTO_NOMBRES = [
    () => { // simplifier une fraction
      const [a, b] = fracIrrA(12), k = rnd(2, 9), neg = neg3(), r = Q(neg ? -a : a, b);
      const disp = neg ? pick([M + F(k * a, k * b), F(M + k * a, k * b), F(k * a, M + k * b)]) : F(k * a, k * b);
      return auto(nbQ(disp, r, { enonce: pt('Simplifie au maximum : ' + disp), clavier: '-/', irreductible: true,
        correction: { texte: k * a + ' et ' + k * b + ' sont divisibles par ' + k + '.', lignes: [{ m: disp + ' = ' + (neg ? M : '') + F(k * a + ' ÷ ' + k, k * b + ' ÷ ' + k) }, { m: '= ' + fracRes(r) }] } }), 'frac-simplifier', 'Fractions');
    },
    () => { // addition ou soustraction de fractions (résultat négatif une fois sur trois)
      const veut = neg3(); let b, d, n1, c, op, v;
      for (let k = 0; k < 300; k++) {
        b = pick([2, 3, 4, 5, 6, 8, 10, 12]); d = pick([2, 3, 4, 5, 6, 8, 10, 12]);
        if (b === d || lcm(b, d) > 24) continue;
        [n1] = fracIrrA(9); n1 = rnd(1, 2 * b - 1); if (gcd(n1, b) !== 1) continue;
        c = rnd(1, 2 * d - 1); if (gcd(c, d) !== 1) continue;
        op = pick(['+', M, M]); if (Math.random() < 0.25) n1 = -n1;
        v = Q(n1 * d + (op === '+' ? 1 : -1) * c * b, b * d);
        if (v.n !== 0 && (v.n < 0) === veut) break;
      }
      const D = lcm(b, d), disp = frS(n1, b, true) + ' ' + op + ' ' + F(c, d), N = n1 * D / b + (op === '+' ? 1 : -1) * c * D / d;
      const lignes = [{ m: disp }, { m: '= ' + frS(n1 * D / b, D, true) + ' ' + op + ' ' + F(c * D / d, D), c: 'Même dénominateur : ' + D + '.' }, { m: '= ' + (N < 0 ? M + F(-N, D) : F(N, D)) }];
      if (gcd(N, D) > 1) lignes.push({ m: '= ' + fracRes(v), c: 'On simplifie.' });
      return auto(nbQ(disp, v, { enonce: pt('Calcule et donne le résultat sous forme irréductible : ' + disp), clavier: '-/', irreductible: true, correction: { texte: 'On met les fractions au même dénominateur, puis on additionne ou on soustrait les numérateurs.', lignes } }), 'frac-somme', 'Fractions');
    },
    () => { // produit de fractions
      const neg = neg3(); let [a, b] = fracIrrA(9), [c, d] = fracIrrA(9);
      if (neg) { if (Math.random() < 0.5) a = -a; else c = -c; }
      const disp = frS(a, b, true) + ' × ' + frS(c, d, false), r = Q(a * c, b * d);
      return auto(nbQ(disp, r, { enonce: pt('Calcule et donne le résultat sous forme irréductible : ' + disp), clavier: '-/', irreductible: true,
        correction: { texte: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux. Un seul facteur négatif : le produit est négatif.', lignes: [{ m: disp + ' = ' + (a * c < 0 ? M : '') + F(Math.abs(a) + ' × ' + Math.abs(c), b + ' × ' + d) }, { m: '= ' + fracRes(r) }] } }), 'frac-produit', 'Fractions');
    },
    () => { // quotient de fractions
      const neg = neg3(); let [a, b] = fracIrrA(9), [c, d] = fracIrrA(9);
      if (neg) { if (Math.random() < 0.5) a = -a; else c = -c; }
      const disp = frS(a, b, true) + ' ÷ ' + frS(c, d, false), r = Q(a * d, b * c);
      return auto(nbQ(disp, r, { enonce: pt('Calcule et donne le résultat sous forme irréductible : ' + disp), clavier: '-/', irreductible: true,
        correction: { texte: 'Diviser par une fraction, c’est multiplier par son inverse.', lignes: [{ m: disp + ' = ' + frS(a, b, true) + ' × ' + frS(c < 0 ? -d : d, Math.abs(c), false) }, { m: '= ' + fracRes(r) }] } }), 'frac-quotient', 'Fractions');
    },
    () => { // relatifs
      const f = rnd(1, 4); let disp, r, texte;
      if (f === 1) { const a = rndNZ(-15, 15), b = rnd(2, 15), op = pick(['+', M]); r = op === '+' ? a + b : a - b; disp = num(a) + ' ' + op + ' ' + b; texte = 'On se déplace sur la droite graduée : ajouter, c’est avancer ; soustraire, c’est reculer.'; }
      else if (f === 2) { const a = rndNZ(-9, 9), b = rndNZ(-9, 9); r = a * b; disp = '(' + num(a) + ') × (' + num(b) + ')'; texte = 'Règle des signes : deux nombres de même signe donnent un produit positif, de signes contraires un produit négatif.'; }
      else if (f === 3) { const a = rnd(2, 9), b = rnd(2, 9); r = a * b * (Math.random() < 0.5 ? -1 : 1); const s = r < 0 ? M : ''; disp = s + (a * b) + ' ÷ ' + (r < 0 ? b : '(' + M + b + ')'); r = r < 0 ? -a : a; disp = (r < 0 ? M + (a * b) : M + (a * b)) + ' ÷ ' + (r < 0 ? b : '(' + M + b + ')'); texte = 'Règle des signes : même règle pour le quotient que pour le produit.'; }
      else { const a = rnd(2, 9), carre = Math.random() < 0.5; r = carre ? a * a : -a * a; disp = carre ? '(' + M + a + ')²' : M + a + '²'; texte = carre ? '(' + M + a + ')² = (' + M + a + ') × (' + M + a + ') : le carré porte sur le nombre négatif.' : M + a + '² = ' + M + '(' + a + ' × ' + a + ') : le carré porte seulement sur ' + a + '.'; }
      return auto(nbQ(disp, Q(r), { enonce: pt('Calcule : <strong>' + disp + '</strong>'), correction: { texte, lignes: [{ m: disp + ' = ' + num(r) }] } }), 'relatifs', 'Nombres relatifs');
    },
    () => { // pourcentages
      if (Math.random() < 0.5) {
        const p = pick([10, 20, 25, 30, 40, 50, 75, 5, 15]), pas = 100 / gcd(p, 100), n = pas * rnd(2, Math.max(2, Math.floor(400 / pas))), r = p * n / 100;
        return auto(nbQ(p + ' % de ' + n, Q(r), { enonce: pt('Calcule <strong>' + p + ' % de ' + n + '</strong>.'), correction: { texte: 'Prendre ' + p + ' %, c’est multiplier par ' + p + ' ÷ 100.', lignes: [{ m: p + ' % de ' + n + ' = ' + n + ' × ' + p + ' ÷ 100' }, { m: '= ' + r }] } }), 'pourcent', 'Pourcentages');
      }
      const prix = rnd(1, 10) * 20, p = pick([10, 20, 25, 50, 5, 15, 30]), baisse = Math.random() < 0.6, r = r3(prix * (1 + (baisse ? -p : p) / 100));
      return auto(nbQ('', decQ(r), { enonce: pt('Un article à <strong>' + prix + ' €</strong> ' + (baisse ? 'baisse' : 'augmente') + ' de <strong>' + p + ' %</strong>. Quel est son nouveau prix ?'), decimal: true, suffixe: '€', clavier: ',',
        correction: { texte: 'On calcule d’abord ' + p + ' % de ' + prix + ' €, puis on ' + (baisse ? 'soustrait' : 'ajoute') + '.', lignes: [{ m: p + ' % de ' + prix + ' = ' + dv(prix * p / 100) + ' €' }, { m: prix + ' ' + (baisse ? M : '+') + ' ' + dv(prix * p / 100) + ' = ' + dv(r) + ' €' }] } }), 'pourcent', 'Pourcentages');
    },
    () => { // un diviseur (QCM)
      const N = pick([60, 72, 84, 90, 96, 100, 120, 126, 150, 180]), divs = []; for (let k = 3; k < N; k++) if (N % k === 0 && k > 2) divs.push(k);
      const bon = pick(divs.filter((x) => x > 3 && x < 50)), non = shuffle(Array.from({ length: 45 }, (_, i) => i + 6).filter((x) => N % x !== 0 && Math.abs(x - bon) < 25)).slice(0, 3);
      return auto(qcmQ('Quel nombre est un diviseur de <strong>' + N + '</strong> ?', [String(bon)].concat(non.map(String)), 0, bon + ' est un diviseur de ' + N + ' car ' + N + ' = ' + bon + ' × ' + (N / bon) + '.', [{ m: N + ' = ' + bon + ' × ' + (N / bon) }]), 'diviseur', 'Arithmétique');
    },
    () => { // critère de divisibilité par 9
      let a, c, x; do { a = rnd(1, 9); c = rnd(0, 9); x = (9 - (a + c) % 9) % 9; } while (x === 0);
      return auto(nbQ('', Q(x), { enonce: pt('Le nombre <strong>' + a + '□' + c + '</strong> est divisible par 9. Quel chiffre remplace □ ?'), prefixe: '□ = ', clavier: '',
        correction: { texte: 'Un nombre est divisible par 9 si la somme de ses chiffres est un multiple de 9.', lignes: [{ m: a + ' + □ + ' + c + ' doit être un multiple de 9' }, { m: a + ' + ' + x + ' + ' + c + ' = ' + (a + x + c) }] } }), 'divisibilite', 'Arithmétique');
    },
    () => { // nombre premier ?
      const premiers = [29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], pieges = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93];
      const premier = Math.random() < 0.5, n = pick(premier ? premiers : pieges);
      let p = 2; while (!premier && n % p !== 0) p++;
      return auto({ type: 'choix', enonce: pt('<strong>' + n + '</strong> est-il un nombre premier ?'), etapes: [{ texte: 'Ta réponse :', options: ['Oui', 'Non'], reponse: premier ? 0 : 1 }],
        correction: { texte: 'Un nombre premier a exactement deux diviseurs : 1 et lui-même.', lignes: [premier ? { m: n + ' n’est divisible ni par 2, ni par 3, ni par 5, ni par 7 : il est premier.' } : { m: n + ' = ' + p + ' × ' + (n / p) + ' : il n’est pas premier.' }] } }, 'premier', 'Arithmétique');
    },
    () => { // décomposition en facteurs premiers (QCM)
      const N = pick([12, 18, 20, 24, 28, 36, 40, 45, 50, 54, 56, 60, 63, 72, 75, 84, 90, 98, 100]);
      const fac = {}; let m = N; for (let p = 2; m > 1; p++) while (m % p === 0) { fac[p] = (fac[p] || 0) + 1; m /= p; }
      const ecr = (f) => Object.keys(f).filter((p) => f[p]).map((p) => p + sup(f[p])).join(' × ');
      const bon = ecr(fac), opts = new Set([bon]);
      const divs = []; for (let k = 4; k * k <= N; k++) if (N % k === 0) divs.push(k);
      divs.forEach((k) => opts.add(k + ' × ' + N / k));
      Object.keys(fac).forEach((p) => { const f2 = Object.assign({}, fac); f2[p]++; opts.add(ecr(f2)); });
      const autres = shuffle([...opts].filter((o) => o !== bon)).slice(0, 3);
      return auto(qcmQ('Quelle est la décomposition de <strong>' + N + '</strong> en produit de facteurs premiers ?', [bon].concat(autres), 0,
        'On divise par les nombres premiers 2, 3, 5, 7… autant de fois que possible. Les facteurs doivent tous être premiers.', [{ m: N + ' = ' + bon }]), 'decomposition', 'Arithmétique');
    },
    () => { // proportionnalité
      const k = pick([2, 3, 4, 5, 1.5, 2.5, 0.5, 6]), x1 = rnd(2, 12) * (k % 1 ? 2 : 1), x2 = rnd(2, 15) * (k % 1 ? 2 : 1);
      if (x1 === x2) return AUTO_NOMBRES[10]();
      const y1 = r3(x1 * k), y2 = r3(x2 * k);
      return auto(nbQ('', decQ(y2), { decimal: true, clavier: ',', prefixe: '? = ',
        enonce: pt('Ce tableau est un tableau de proportionnalité. Complète-le.') + '<table class="tab-prop"><tr><td>' + x1 + '</td><td>' + x2 + '</td></tr><tr><td>' + dv(y1) + '</td><td class="inc">?</td></tr></table>',
        correction: { texte: 'On cherche le coefficient de proportionnalité : ' + dv(y1) + ' ÷ ' + x1 + ' = ' + dv(k) + '.', lignes: [{ m: '? = ' + x2 + ' × ' + dv(k) + ' = ' + dv(y2) }] } }), 'proportionnalite', 'Proportionnalité');
    },
    () => { // comparer des nombres (QCM)
      const fr = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10], [3, 2], [5, 4]];
      const negatif = neg3(); let vals;
      do {
        vals = [];
        while (vals.length < 4) {
          let v, txt;
          if (Math.random() < 0.5) { const [a, b] = pick(fr); v = a / b; txt = F(a, b); } else { v = rnd(5, 140) / 100; if (Math.random() < 0.5) v = Math.round(v * 10) / 10; txt = dv(v); }
          if (negatif && Math.random() < 0.5) { v = -v; txt = M + txt; }
          if (vals.every((w) => Math.abs(w.v - v) > 0.015)) vals.push({ v, txt });
        }
      } while (false);
      const petit = Math.random() < 0.5, cible = vals.reduce((m, w) => ((petit ? w.v < m.v : w.v > m.v) ? w : m));
      return auto(qcmQ('Quel est le <strong>plus ' + (petit ? 'petit' : 'grand') + '</strong> de ces nombres ?', vals.map((w) => w.txt), vals.indexOf(cible),
        'On écrit tous les nombres sous forme décimale pour les comparer.', [{ m: vals.map((w) => w.txt + ' = ' + dv(w.v)).join(' ; ') }]), 'comparer', 'Comparer des nombres');
    },
    () => { // priorités opératoires
      const f = rnd(1, 3); let disp, r, lignes;
      if (f === 1) { const a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9), op = neg3() ? M : '+'; r = op === '+' ? a + b * c : a - b * c; disp = a + ' ' + op + ' ' + b + ' × ' + c; lignes = [{ m: disp }, { m: '= ' + a + ' ' + op + ' ' + b * c }, { m: '= ' + num(r) }]; }
      else if (f === 2) { const a = rnd(2, 12), b = rnd(2, 15), c = rnd(2, 6); r = (a - b) * c; disp = '(' + a + ' ' + M + ' ' + b + ') × ' + c; lignes = [{ m: disp }, { m: '= ' + (a - b < 0 ? '(' + num(a - b) + ')' : a - b) + ' × ' + c }, { m: '= ' + num(r) }]; }
      else { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9), d = rnd(2, 9); r = a * b - c * d; disp = a + ' × ' + b + ' ' + M + ' ' + c + ' × ' + d; lignes = [{ m: disp }, { m: '= ' + a * b + ' ' + M + ' ' + c * d }, { m: '= ' + num(r) }]; }
      return auto(nbQ(disp, Q(r), { enonce: pt('Calcule : <strong>' + disp + '</strong>'), correction: { texte: 'D’abord les parenthèses, puis les multiplications, enfin les additions et soustractions.', lignes } }), 'priorites', 'Priorités opératoires');
    }
  ];

  /* ---------- 2. Calcul littéral ---------- */
  const autoExpr = (q, cat, consigne) => auto(Object.assign(q, { enonce: pt(consigne + ' <strong>' + q.enonce + '</strong>') }), cat, 'Calcul littéral');
  const AUTO_LITTERAL = [
    () => { // réduire (terme en x négatif une fois sur trois)
      const veut = neg3(), f = rnd(1, 3); let terms;
      if (f === 1) { let p, r; do { p = rnd(1, 9); r = rndNZ(-9, 9); } while (p + r === 0 || (p + r < 0) !== veut); terms = [X1(p, 'x'), T(rndNZ(-12, 12)), X1(r, 'x'), T(rndNZ(-12, 12))]; }
      else if (f === 2) { let p, r; do { p = rnd(1, 6); r = rndNZ(-6, 6); } while (p + r === 0 || (p + r < 0) !== veut); terms = [X2(p, 'n'), X2(r, 'n'), X1(rndNZ(-9, 9), 'n'), T(rndNZ(-9, 9))]; }
      else { // a x + b − k(x + c)
        let a, k; do { a = rnd(2, 9); k = rnd(2, 6); } while (a === k || (a - k < 0) !== veut);
        const b = rndNZ(-9, 9), c = rndNZ(-6, 6), interieur = [X1(1, 'x'), T(c)], dev = [X1(a, 'x'), T(b)].concat(interieur.map((t) => mulT(T(-k), t)));
        const disp = fmtL([X1(a, 'x'), T(b)]) + ' ' + M + ' ' + k + par(interieur);
        return autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'On distribue ' + M + k + '.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }], 'On développe, puis on regroupe les termes de même nature.', ['x']), 'reduire', 'Réduis :');
      }
      const disp = fmtL(terms), L = terms.find((t) => degre(t.m)) ? Object.keys(terms.find((t) => degre(t.m)).m)[0] : 'x';
      return autoExpr(exprQ(pick(NOMS), disp, terms, [{ m: disp }, { m: regroupe(terms), c: 'On regroupe les termes de même nature.' }, { m: fmtL(canon(terms)) }], 'On additionne les termes de même nature, en gardant leur signe.', [L]), 'reduire', 'Réduis :');
    },
    () => { // développer
      const f = rnd(1, 3);
      if (f === 1) { const B1 = [X1(1, 'x'), T(rndNZ(-9, 9))], B2 = [X1(1, 'x'), T(rndNZ(-9, 9))], dev = expand(B1, B2), disp = par(B1) + par(B2);
        return autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev) }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DOUBLE, ['x']), 'developper', 'Développe et réduis :'); }
      if (f === 2) { const a = X1(rnd(1, 6), 'x'), b = T(rnd(1, 9)), [P1, P2] = ordreHasard([a, b], [a, neg(b)]), dev = [carre(a), neg(carre(b))], disp = par(P1) + par(P2);
        const q = exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: sq(a) + ' ' + M + ' ' + sq(b), c: '(a − b)(a + b) = a² − b²' }, { m: fmtL(dev) }], 'On reconnaît l’identité remarquable (a − b)(a + b) = a² − b².', ['x']);
        return autoExpr(Object.assign(q, { reponseHTML: fmtL(dev) }), 'developper', 'Développe :'); }
      const k = X1(pick([-3, -2, 2, 3, 4, 5]), 'x'), B = [X1(rndNZ(-5, 5), 'x'), T(rndNZ(-9, 9))], dev = B.map((t) => mulT(k, t)), disp = kAvant(k) + par(B);
      return autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev) }], 'On multiplie ' + fmtT(k, true) + ' par chaque terme de la parenthèse.', ['x']), 'developper', 'Développe :');
    },
    () => { // factoriser
      if (Math.random() < 0.5) {
        let a, b; do { a = X1(rnd(1, 6), 'x'); b = T(rnd(1, 9)); } while (gcd(a.c, b.c) !== 1);
        const terms = [carre(a), neg(carre(b))], rep = par([a, b]) + par([a, neg(b)]);
        const q = exprQ(pick(NOMS), fmtL(terms), terms, [{ m: fmtL(terms) }, { m: sq(a) + ' ' + M + ' ' + sq(b), c: 'a² − b² = (a + b)(a − b)' }, { m: rep }], 'On reconnaît a² − b², que l’on factorise en (a + b)(a − b).', ['x']);
        return autoExpr(Object.assign(q, { facto: true, reponseHTML: rep }), 'factoriser', 'Factorise :');
      }
      let p, q; do { p = rnd(1, 9); q = rndNZ(-9, 9); } while (gcd(p, q) !== 1);
      const k = T(rnd(2, 9)), inner = ordreHasard(X1(p, 'x'), T(q));
      return autoExpr(factoQ(inner.map((t) => mulT(k, t)), k, inner, 'x'), 'factoriser', 'Factorise :');
    },
    () => { // résoudre une équation
      const a = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), s = neg3() ? -rnd(1, 9) : rnd(1, 10), b = rndNZ(-15, 15), c = a * s + b, e = lin(a, b) + ' = ' + num(c);
      return auto(nbQ(e, Q(s), { enonce: pt('Résous l’équation : <strong>' + e + '</strong>'), prefixe: 'x = ',
        correction: { texte: 'On isole le terme en x, puis on divise par son coefficient.', lignes: [{ m: e }, { m: lin(a, 0) + ' = ' + num(c) + (b > 0 ? ' ' + M + ' ' + b : ' + ' + (-b)) }, { m: lin(a, 0) + ' = ' + num(c - b) }, { m: 'x = ' + F(num(c - b), num(a)) + ' = ' + num(s) }] } }), 'equation', 'Équations');
    },
    () => { // valeur d'une expression
      const x = neg3() ? -rnd(1, 5) : rnd(1, 7), f = rnd(1, 2), xs = x < 0 ? '(' + num(x) + ')' : String(x);
      let disp, r, calc;
      if (f === 1) { const a = rndNZ(-6, 6), b = rndNZ(-9, 9); disp = lin(a, b); r = a * x + b; calc = (a === 1 ? '' : a === -1 ? M : num(a) + ' × ') + xs + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)); }
      else { const a = rnd(1, 3), b = rndNZ(-9, 9); disp = (a === 1 ? '' : a) + 'x²' + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)); r = a * x * x + b; calc = (a === 1 ? '' : a + ' × ') + xs + '²' + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)); }
      return auto(nbQ(disp, Q(r), { enonce: pt('Calcule <strong>A = ' + disp + '</strong> pour <strong>x = ' + num(x) + '</strong>.'), prefixe: 'A = ',
        correction: { texte: 'On remplace x par ' + num(x) + ', sans oublier les parenthèses autour d’un nombre négatif.', lignes: [{ m: 'A = ' + calc }, { m: 'A = ' + num(r) }] } }), 'valeur', 'Calcul littéral');
    },
    () => { // programme de calcul → expression (QCM)
      let k, a; do { k = rnd(2, 9); a = rnd(1, 9); } while (k === a);
      const f = rnd(1, 4), signe = f >= 3 ? M : '+', verbe = f >= 3 ? 'Soustraire ' : 'Ajouter ';
      const etapes = f % 2 === 1 ? ['Multiplier par ' + k, verbe + a] : [verbe + a, 'Multiplier par ' + k];
      const e1 = k + 'x ' + signe + ' ' + a, e2 = k + '(x ' + signe + ' ' + a + ')', e3 = a + 'x ' + signe + ' ' + k, e4 = 'x ' + signe + ' ' + a + ' × ' + k;
      const bonne = f % 2 === 1 ? 0 : 1;
      return auto(qcmQ('Quelle expression correspond à ce programme de calcul, si on choisit le nombre x ?</p><p class="prog">Choisir un nombre<br>' + etapes.join('<br>'), [e1, e2, e3, e4], bonne,
        'On applique les étapes dans l’ordre au nombre x.', [{ m: 'x → ' + (f % 2 === 1 ? k + 'x → ' + e1 : 'x ' + signe + ' ' + a + ' → ' + e2) }]), 'programme', 'Programme de calcul');
    },
    () => { // équation produit nul (QCM)
      let r1, r2; do { r1 = rndNZ(-9, 9); r2 = rndNZ(-6, 6); } while (Math.abs(r1) === Math.abs(r2));
      const b = pick([1, 2, 3]), e = '(' + lin(1, -r1) + ')(' + lin(b, -b * r2) + ') = 0';
      const opt = (u, v) => 'x = ' + num(u) + ' ou x = ' + num(v);
      return auto(qcmQ('Quelles sont les solutions de l’équation <strong>' + e + '</strong> ?', [opt(r1, r2), opt(-r1, -r2), opt(r1, -r2), opt(-r1, r2)], 0,
        'Un produit est nul si l’un au moins de ses facteurs est nul.', [{ m: lin(1, -r1) + ' = 0 ou ' + lin(b, -b * r2) + ' = 0' }, { m: 'x = ' + num(r1) + ' ou x = ' + num(r2) }]), 'produit-nul', 'Équations');
    }
  ];

  /* ---------- 3. Fonctions et données ---------- */
  function grapheDroite(m, p) {
    const u = 20, x0 = -4, x1 = 5, y0 = -4, y1 = 5, W = (x1 - x0) * u + 30, H = (y1 - y0) * u + 20, X = (x) => 15 + (x - x0) * u, Y = (y) => 10 + (y1 - y) * u;
    let s = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Représentation graphique de la fonction f">';
    for (let x = x0; x <= x1; x++) s += '<line class="g-grille" x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '"/>';
    for (let y = y0; y <= y1; y++) s += '<line class="g-grille" x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '"/>';
    s += '<line class="g-axe" x1="' + X(x0) + '" y1="' + Y(0) + '" x2="' + X(x1) + '" y2="' + Y(0) + '"/><line class="g-axe" x1="' + X(0) + '" y1="' + Y(y0) + '" x2="' + X(0) + '" y2="' + Y(y1) + '"/>';
    for (let x = x0; x <= x1; x++) if (x) s += '<text x="' + X(x) + '" y="' + (Y(0) + 12) + '" text-anchor="middle">' + num(x) + '</text>';
    for (let y = y0; y <= y1; y++) if (y) s += '<text x="' + (X(0) - 4) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + num(y) + '</text>';
    // segment de droite limité au cadre
    const pts = []; for (let x = x0; x <= x1; x += 0.05) { const y = m * x + p; if (y >= y0 && y <= y1) pts.push([X(x), Y(y)]); }
    if (pts.length) s += '<line class="g-courbe" x1="' + pts[0][0].toFixed(1) + '" y1="' + pts[0][1].toFixed(1) + '" x2="' + pts[pts.length - 1][0].toFixed(1) + '" y2="' + pts[pts.length - 1][1].toFixed(1) + '"/>';
    return s + '</svg>';
  }
  function grapheBarres(eff, titreX) {
    const u = 16, n = eff.length, W = 40 + n * 44, max = Math.max(...eff, 1), top = Math.ceil(max / 2) * 2 + 2, H = top * u + 40, Y = (v) => 10 + (top - v) * u;
    let s = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagramme en barres">';
    for (let v = 0; v <= top; v++) s += '<line class="g-grille" x1="32" y1="' + Y(v) + '" x2="' + (W - 6) + '" y2="' + Y(v) + '"/>' + (v % 2 === 0 ? '<text x="27" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>' : '');
    eff.forEach((e, i) => { const x = 40 + i * 44; s += '<rect class="g-barre" x="' + x + '" y="' + Y(e) + '" width="28" height="' + (e * u) + '"/><text x="' + (x + 14) + '" y="' + (Y(0) + 14) + '" text-anchor="middle">' + i + '</text>'; });
    s += '<line class="g-axe" x1="32" y1="' + Y(0) + '" x2="' + (W - 6) + '" y2="' + Y(0) + '"/><text class="g-titre" x="' + (W / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + titreX + '</text>';
    return s + '</svg>';
  }
  // Version plus douce du calcul littéral (révisions du brevet) : seulement la distributivité simple et la double, sans grande réduction.
  const AUTO_LITTERAL_FACILE = [
    () => { // distributivité simple : k(ax + b)
      const k = X1(pick([2, 3, 4, 5, -2, -3]), 'x'), B = [X1(pick([1, 1, 2, 3]), 'x'), T(rndNZ(-9, 9))], dev = B.map((t) => mulT(k, t)), disp = kAvant(k) + par(B);
      return autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev) }], 'On multiplie ' + fmtT(k, true) + ' par chaque terme de la parenthèse.', ['x']), 'developper', 'Développe :');
    },
    () => { // distributivité double : (x + a)(x + b), parfois (2x + a)(x + b)
      const c1 = Math.random() < 0.25 ? 2 : 1, B1 = [X1(c1, 'x'), T(rndNZ(-6, 6))], B2 = [X1(1, 'x'), T(rndNZ(-6, 6))], dev = expand(B1, B2), disp = par(B1) + par(B2);
      return autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev) }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DOUBLE, ['x']), 'developper', 'Développe et réduis :');
    }
  ];
  const AUTO_FONCTIONS = [
    () => { // image par le calcul
      const a = rndNZ(-6, 6), b = rndNZ(-9, 9), x = rndNZ(-6, 6), r = a * x + b, xs = x < 0 ? '(' + num(x) + ')' : String(x);
      return auto(nbQ('', Q(r), { enonce: pt('On considère la fonction <strong>f(x) = ' + lin(a, b) + '</strong>. Calcule l’image de <strong>' + num(x) + '</strong>.'), prefixe: 'f(' + num(x) + ') = ',
        correction: { texte: 'On remplace x par ' + num(x) + ' dans l’expression de f.', lignes: [{ m: 'f(' + num(x) + ') = ' + (a === 1 ? '' : a === -1 ? M : num(a) + ' × ') + xs + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)) }, { m: 'f(' + num(x) + ') = ' + num(r) }] } }), 'image', 'Fonctions');
    },
    () => { // lecture graphique : image ou antécédent
      let m, p, x, y;
      do { m = pick([-2, -1, 1, 2, 0.5, -0.5]); p = rnd(-2, 3); x = rnd(-3, 4); y = m * x + p; } while (!Number.isInteger(y) || y < -4 || y > 5 || x === 0);
      const image = Math.random() < 0.55;
      return auto(nbQ('', Q(image ? y : x), { prefixe: image ? 'f(' + num(x) + ') = ' : 'x = ',
        enonce: pt('La droite représente la fonction f. ' + (image ? 'Lis l’<strong>image de ' + num(x) + '</strong> par f.' : 'Lis l’<strong>antécédent de ' + num(y) + '</strong> par f.')) + grapheDroite(m, p),
        correction: { texte: image ? 'On part de ' + num(x) + ' sur l’axe des abscisses, on va jusqu’à la droite, puis on lit l’ordonnée du point.' : 'On part de ' + num(y) + ' sur l’axe des ordonnées, on va jusqu’à la droite, puis on lit l’abscisse du point.',
          lignes: [{ m: 'Le point (' + num(x) + ' ; ' + num(y) + ') est sur la droite.' }, { m: image ? 'f(' + num(x) + ') = ' + num(y) : 'L’antécédent de ' + num(y) + ' est ' + num(x) + '.' }] } }), 'lecture-graphique', 'Fonctions');
    },
    () => { // moyenne
      let notes, mo; do { mo = rnd(8, 15); notes = Array.from({ length: 4 }, () => rnd(5, 20)); notes.push(5 * mo - notes.reduce((s, v) => s + v, 0)); } while (notes[4] < 0 || notes[4] > 20);
      notes = shuffle(notes);
      return auto(nbQ('', Q(mo), { enonce: pt('Voici les notes d’un élève : <span class="liste">' + notes.join(' ; ') + '</span>. Quelle est sa moyenne ?'), prefixe: 'Moyenne = ', clavier: ',',
        correction: { texte: 'Moyenne = somme des valeurs ÷ nombre de valeurs.', lignes: [{ m: '(' + notes.join(' + ') + ') ÷ 5' }, { m: '= ' + (5 * mo) + ' ÷ 5 = ' + mo }] } }), 'moyenne', 'Statistiques');
    },
    () => { // médiane
      const n = pick([5, 7]), v = Array.from({ length: n }, () => rnd(2, 30)), triee = v.slice().sort((a, b) => a - b), med = triee[(n - 1) / 2];
      return auto(nbQ('', Q(med), { enonce: pt('Donne la médiane de la série : <span class="liste">' + v.join(' ; ') + '</span>'), prefixe: 'Médiane = ',
        correction: { texte: 'On range les valeurs dans l’ordre croissant ; la médiane est la valeur du milieu (la ' + ((n + 1) / 2) + 'e sur ' + n + ').', lignes: [{ m: triee.join(' ; ') }, { m: 'Médiane = ' + med }] } }), 'mediane', 'Statistiques');
    },
    () => { // étendue (températures, parfois négatives)
      const negatives = neg3(), v = Array.from({ length: 6 }, () => (negatives ? rnd(-8, 12) : rnd(5, 30))), e = Math.max(...v) - Math.min(...v);
      return auto(nbQ('', Q(e), { enonce: pt('Voici des températures relevées (en °C) : <span class="liste">' + v.map(num).join(' ; ') + '</span>. Quelle est l’étendue de cette série ?'), prefixe: 'Étendue = ', suffixe: '°C',
        correction: { texte: 'Étendue = plus grande valeur − plus petite valeur.', lignes: [{ m: num(Math.max(...v)) + ' ' + M + ' ' + (Math.min(...v) < 0 ? '(' + num(Math.min(...v)) + ')' : Math.min(...v)) + ' = ' + e }] } }), 'etendue', 'Statistiques');
    },
    () => { // diagramme en barres
      const eff = Array.from({ length: 5 }, () => rnd(1, 9)), f = rnd(1, 3), k = rnd(1, 3);
      const total = eff.reduce((s, v) => s + v, 0), auMoins = eff.slice(k).reduce((s, v) => s + v, 0);
      const quest = f === 1 ? 'Combien d’élèves ont <strong>au moins ' + k + '</strong> frère(s) et sœur(s) ?' : f === 2 ? 'Combien d’élèves ont <strong>exactement ' + k + '</strong> frère(s) et sœur(s) ?' : 'Combien d’élèves ont répondu en tout ?';
      const r = f === 1 ? auMoins : f === 2 ? eff[k] : total;
      return auto(nbQ('', Q(r), { prefixe: '= ', suffixe: 'élèves', enonce: pt('On a demandé aux élèves d’une classe leur nombre de frères et sœurs. ' + quest) + grapheBarres(eff, 'Nombre de frères et sœurs'),
        correction: { texte: 'On lit la hauteur de chaque barre sur l’axe vertical.', lignes: [{ m: f === 1 ? eff.slice(k).join(' + ') + ' = ' + r : f === 2 ? 'Barre « ' + k + ' » : ' + r : eff.join(' + ') + ' = ' + r }] } }), 'diagramme', 'Statistiques');
    },
    () => { // probabilités
      if (Math.random() < 0.55) {
        const c = { rouges: rnd(1, 9), bleues: rnd(1, 9), vertes: rnd(1, 9) }, coul = pick(Object.keys(c)), tot = c.rouges + c.bleues + c.vertes, r = Q(c[coul], tot);
        return auto(nbQ('', r, { enonce: pt('Un sac contient ' + c.rouges + ' boules rouges, ' + c.bleues + ' boules bleues et ' + c.vertes + ' boules vertes. On tire une boule au hasard. Quelle est la probabilité de tirer une boule <strong>' + coul.slice(0, -1) + '</strong> ?'), prefixe: 'p = ', clavier: '/', irreductible: true,
          correction: { texte: 'Probabilité = nombre de cas favorables ÷ nombre de cas possibles.', lignes: [{ m: 'p = ' + F(c[coul], tot) + (r.d !== tot ? ' = ' + fracRes(r) : '') }] } }), 'probabilite', 'Probabilités');
      }
      const mots = ['MATHEMATIQUES', 'COLLEGE', 'BREVET', 'FRACTION', 'EQUATION', 'GEOMETRIE', 'NOMBRE', 'CALCUL', 'DIVISEUR', 'TRIANGLE'], mot = pick(mots), voy = mot.split('').filter((l) => 'AEIOU'.includes(l)).length, voyelle = Math.random() < 0.7;
      const fav = voyelle ? voy : mot.length - voy, r = Q(fav, mot.length);
      return auto(nbQ('', r, { enonce: pt('On choisit au hasard une lettre du mot <strong>' + mot + '</strong>. Quelle est la probabilité d’obtenir une <strong>' + (voyelle ? 'voyelle' : 'consonne') + '</strong> ?'), prefixe: 'p = ', clavier: '/', irreductible: true,
        correction: { texte: 'Le mot a ' + mot.length + ' lettres, dont ' + fav + ' ' + (voyelle ? 'voyelles' : 'consonnes') + '.', lignes: [{ m: 'p = ' + F(fav, mot.length) + (r.d !== mot.length ? ' = ' + fracRes(r) : '') }] } }), 'probabilite', 'Probabilités');
    }
  ];

  /* ---------- 4. Géométrie ---------- */
  function figureThales(lab) {
    const A = [40, 26], D = [60, 182], E = [250, 150], t = 0.5, B = [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t], C = [A[0] + (E[0] - A[0]) * t, A[1] + (E[1] - A[1]) * t];
    const l = (p, q) => '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" class="fig-tri"/>';
    const tx = (p, s, dx, dy, cls) => '<text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '" class="' + (cls || 'fig-sommet') + '">' + s + '</text>';
    const mil = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    return '<svg class="fig" viewBox="0 0 280 200" role="img" aria-label="Configuration de Thalès">' + l(A, D) + l(A, E) + l(D, E) + l(B, C) +
      tx(A, 'A', -10, -2) + tx(B, 'B', -12, 6) + tx(C, 'C', 4, -6) + tx(D, 'D', -6, 16) + tx(E, 'E', 10, 6) +
      tx(mil(A, B), lab.AB, -26, 4, 'fig-long') + tx(mil(A, D), '', 0, 0, 'fig-long') + tx(mil(B, C), lab.BC, 0, -6, 'fig-long') + tx(mil(D, E), lab.DE, 4, 18, 'fig-long' + (lab.DE === '?' ? ' fig-inc' : '')) + tx(mil(B, D), lab.BD, -24, 6, 'fig-long') + '</svg>';
  }
  const AUTO_GEOMETRIE = [
    () => auto(questionEgalite(Math.random() < 0.5), 'pythagore-egalite', 'Théorème de Pythagore'),
    () => { // Pythagore avec un triplet simple (de tête)
      const [a, b, h] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [8, 15, 17]]);
      return auto(questionPythagore(Math.random() < 0.6 ? 'hyp' : 'cote', { a: a * 100, b: b * 100, h: h * 100 }, false, Math.random() < 0.5), 'pythagore-calcul', 'Théorème de Pythagore');
    },
    () => auto(questionReciproque(true), 'reciproque', 'Réciproque de Pythagore'),
    () => { // Thalès
      const ab = rnd(2, 6), k = pick([2, 3, 1.5, 2.5]), ad = r3(ab * k), bc = rnd(2, 7), de = r3(bc * k);
      const avecFig = Math.random() < 0.7, bd = r3(ad - ab), donneBD = avecFig && Math.random() < 0.4;
      const txtL = donneBD ? 'AB = ' + dv(ab) + ' cm, BD = ' + dv(bd) + ' cm et BC = ' + dv(bc) + ' cm' : 'AB = ' + dv(ab) + ' cm, AD = ' + dv(ad) + ' cm et BC = ' + dv(bc) + ' cm';
      const enonce = pt('Les points A, B, D sont alignés, ainsi que A, C, E. Les droites (BC) et (DE) sont parallèles. ' + txtL + '. <strong>Calcule DE.</strong>') +
        (avecFig ? figureThales({ AB: dv(ab), BC: dv(bc), DE: '?', BD: donneBD ? dv(bd) : '' }) : '');
      const lignes = [{ m: 'AB / AD = AC / AE = BC / DE', c: 'D’après le théorème de Thalès.' }];
      if (donneBD) lignes.unshift({ m: 'AD = AB + BD = ' + dv(ab) + ' + ' + dv(bd) + ' = ' + dv(ad) + ' cm' });
      lignes.push({ m: dv(ab) + ' / ' + dv(ad) + ' = ' + dv(bc) + ' / DE' }, { m: 'DE = ' + dv(bc) + ' × ' + dv(ad) + ' ÷ ' + dv(ab) + ' = ' + dv(de) + ' cm' });
      return auto({ type: 'nombre', decimal: true, enonce, reponse: decQ(de), prefixe: 'DE = ', suffixe: 'cm', clavier: ',', correction: { texte: 'Les droites (BD) et (CE) sont sécantes en A et (BC) // (DE) : on peut utiliser le théorème de Thalès.', lignes } }, 'thales', 'Théorème de Thalès');
    },
    () => { // trigonométrie : quel quotient ? (QCM)
      const droit = pick(SOMMETS), [V, W] = shuffle(SOMMETS.filter((s) => s !== droit)), adj = cote(V, droit), opp = cote(W, droit), hyp = cote(V, W);
      const fn = pick(['cos', 'sin', 'tan']), q = { cos: [adj, hyp], sin: [opp, hyp], tan: [opp, adj] }[fn];
      const opts = [[adj, hyp], [opp, hyp], [opp, adj], [adj, opp]], bonne = opts.findIndex((o) => o[0] === q[0] && o[1] === q[1]);
      const angle = 'l’angle ' + V + '̂';
      return auto(qcmQ('Le triangle ABC est rectangle en ' + droit + '. Quel quotient est égal ' + (fn === 'cos' ? 'au <strong>cosinus' : fn === 'sin' ? 'au <strong>sinus' : 'à la <strong>tangente') + ' de ' + angle + '</strong> ?</p>' +
        figureTriangle(droit, { long: { AB: 1, AC: rnd(8, 14) / 10, BC: rnd(8, 14) / 10 }, txt: {} }) + '<p class="txt">', opts.map((o) => F(o[0], o[1])), bonne,
        'Pour ' + angle + ' : côté adjacent [' + adj + '], côté opposé [' + opp + '], hypoténuse [' + hyp + ']. cos = adjacent ÷ hypoténuse ; sin = opposé ÷ hypoténuse ; tan = opposé ÷ adjacent.',
        [{ m: fn + ' ' + V + '̂ = ' + F(q[0], q[1]) }]), 'trigo', 'Trigonométrie');
    },
    () => { // carré, rectangle : aire et périmètre
      const f = rnd(1, 3);
      if (f === 1) { const c = rnd(2, 12); return auto(nbQ('', Q(4 * c), { enonce: pt('Un carré a une aire de <strong>' + c * c + ' cm²</strong>. Quel est son périmètre ?'), prefixe: 'P = ', suffixe: 'cm', correction: { texte: 'On cherche d’abord le côté : le nombre dont le carré vaut ' + c * c + '.', lignes: [{ m: 'côté = ' + c + ' cm, car ' + c + ' × ' + c + ' = ' + c * c }, { m: 'P = 4 × ' + c + ' = ' + 4 * c + ' cm' }] } }), 'aire-perimetre', 'Aires et périmètres'); }
      if (f === 2) { const c = rnd(2, 12); return auto(nbQ('', Q(c * c), { enonce: pt('Un carré a un périmètre de <strong>' + 4 * c + ' cm</strong>. Quelle est son aire ?'), prefixe: 'A = ', suffixe: 'cm²', correction: { texte: 'Le côté vaut le quart du périmètre.', lignes: [{ m: 'côté = ' + 4 * c + ' ÷ 4 = ' + c + ' cm' }, { m: 'A = ' + c + ' × ' + c + ' = ' + c * c + ' cm²' }] } }), 'aire-perimetre', 'Aires et périmètres'); }
      const L = rnd(3, 15), l = rnd(2, L - 1);
      return auto(nbQ('', Q(L * l), { enonce: pt('Quelle est l’aire d’un rectangle de longueur <strong>' + L + ' cm</strong> et de largeur <strong>' + l + ' cm</strong> ?'), prefixe: 'A = ', suffixe: 'cm²', correction: { texte: 'Aire d’un rectangle = longueur × largeur.', lignes: [{ m: 'A = ' + L + ' × ' + l + ' = ' + L * l + ' cm²' }] } }), 'aire-perimetre', 'Aires et périmètres');
    },
    () => { // formules et volume (QCM)
      const f = rnd(1, 3);
      if (f === 1) return auto(qcmQ('Quelle formule permet de calculer le <strong>périmètre d’un cercle</strong> de rayon r ?', ['2 × π × r', 'π × r²', 'π × r', '2 × π × r²'], 0, 'Périmètre d’un cercle = 2 × π × r (ou π × diamètre).', [{ m: 'P = 2 × π × r' }]), 'formules', 'Grandeurs et mesures');
      if (f === 2) return auto(qcmQ('Quelle formule permet de calculer l’<strong>aire d’un disque</strong> de rayon r ?', ['π × r²', '2 × π × r', 'π × r', '2 × π × r²'], 0, 'Aire d’un disque = π × r × r.', [{ m: 'A = π × r²' }]), 'formules', 'Grandeurs et mesures');
      let r, h, vals; do { r = rnd(2, 5); h = rnd(2, 10); vals = [r * r * h, 2 * r * h, r * h, r * h * h]; } while (new Set(vals).size < 4);
      return auto(qcmQ('Quel est le <strong>volume exact</strong> d’un cylindre de rayon <strong>' + r + ' cm</strong> et de hauteur <strong>' + h + ' cm</strong> ?', vals.map((v) => v + 'π cm³'), 0,
        'Volume d’un cylindre = aire de la base × hauteur = π × r² × h.', [{ m: 'V = π × ' + r + '² × ' + h + ' = ' + (r * r * h) + 'π cm³' }]), 'formules', 'Grandeurs et mesures');
    },
    () => { // angles
      if (Math.random() < 0.6) {
        const a = rnd(20, 100), b = rnd(20, 150 - a);
        return auto(nbQ('', Q(180 - a - b), { enonce: pt('Dans un triangle, deux angles mesurent <strong>' + a + '°</strong> et <strong>' + b + '°</strong>. Combien mesure le troisième angle ?'), prefixe: '= ', suffixe: '°', clavier: '',
          correction: { texte: 'La somme des angles d’un triangle est égale à 180°.', lignes: [{ m: '180 ' + M + ' ' + a + ' ' + M + ' ' + b + ' = ' + (180 - a - b) + '°' }] } }), 'angles', 'Angles');
      }
      const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), noms = { 3: 'triangle équilatéral', 4: 'carré', 5: 'pentagone régulier', 6: 'hexagone régulier', 8: 'octogone régulier', 9: 'ennéagone régulier', 10: 'décagone régulier', 12: 'dodécagone régulier' };
      return auto(nbQ('', Q(360 / n), { enonce: pt('Quelle est la mesure de l’<strong>angle au centre</strong> d’un ' + noms[n] + ' (' + n + ' côtés) ?'), prefixe: '= ', suffixe: '°', clavier: '',
        correction: { texte: 'Les ' + n + ' angles au centre sont égaux et font un tour complet : 360°.', lignes: [{ m: '360 ÷ ' + n + ' = ' + 360 / n + '°' }] } }), 'angles', 'Angles');
    }
  ];
  const AUTO_PARTIES = [AUTO_NOMBRES, AUTO_LITTERAL_FACILE, AUTO_FONCTIONS, AUTO_GEOMETRIE];

  /* =====================================================================
     THÈMES
     ===================================================================== */
  /* ---------- Nombres relatifs : multiplication et division ---------- */
  const rr = (x) => Math.round(x * 100) / 100;                                   // évite 0,30000000000000004
  const dfmt = (x) => (x < 0 ? M : '') + String(Math.abs(rr(x))).replace('.', ',');
  const fa = (x, premier) => (x < 0 && !premier ? P(dfmt(x)) : dfmt(x));      // nombre dans un calcul : parenthèses si négatif (sauf en tête)
  const signeTxt = (s, quoi, n) => (s > 0 ? 'Les deux nombres ont le même signe : ' + quoi + ' est positif.' : 'Les deux nombres sont de signes contraires : ' + quoi + ' est négatif.');
  const plusR = (x) => (x < 0 ? ' ' + M + ' ' + dfmt(-x) : ' + ' + dfmt(x)); // ajouter un nombre : 4 − 5 et jamais 4 + (−5)
  const relQ = (enonce, r, texte, lignes, cat) => ({ type: 'nombre', decimal: true, enonce, reponse: decQ(rr(r)), prefixe: '= ', clavier: '-,', cat, correction: { texte, lignes } });
  /* ---------- Nombres relatifs : addition et soustraction ----------
     Écriture : on n'écrit jamais « + (−5) » mais « − 5 » ; les parenthèses seulement quand deux « moins » se suivent : 3 − (−5). */
  const DEC_SIMPLES = [0.5, 1.5, 2.5, 3.5, 4.5, 0.2, 1.2, 2.4, 0.8, 3.6, 1.6, 6.5];
  const vRel = (dec, max) => (dec ? pick(DEC_SIMPLES) + (Math.random() < 0.4 ? rnd(1, 5) : 0) : rnd(1, max || 20));
  // termes : [{ op: '' | '+' | '−', v }] ; seul « − » peut être suivi d'un négatif
  const sommeTxt = (T0) => T0.map((t, i) => (i === 0 ? dfmt(t.v) : ' ' + (t.op === '+' ? '+' : M) + ' ' + (t.v < 0 ? P(dfmt(t.v)) : dfmt(t.v)))).join('');
  const signes = (T0) => T0.map((t, i) => (i === 0 || t.op === '+' ? t.v : -t.v));
  const chaine = (vals) => vals.map((x, i) => (i === 0 ? dfmt(x) : plusR(x))).join('');
  const regleSomme = (a, b) => {
    const r = rr(a + b);
    if (a === 0 || b === 0) return '';
    if ((a < 0) === (b < 0)) return 'Même signe : on ajoute les distances à zéro (' + dfmt(Math.abs(a)) + ' + ' + dfmt(Math.abs(b)) + ' = ' + dfmt(Math.abs(r)) + ') et on garde le signe ' + (a < 0 ? M : '+') + '.';
    const grand = Math.abs(a) > Math.abs(b) ? a : b;
    return 'Signes contraires : on soustrait les distances à zéro (' + dfmt(Math.max(Math.abs(a), Math.abs(b))) + ' ' + M + ' ' + dfmt(Math.min(Math.abs(a), Math.abs(b))) + ' = ' + dfmt(Math.abs(r)) + ') et on garde le signe de ' + dfmt(grand) + ', le plus éloigné de zéro.';
  };
  function addRel1() { // deux nombres
    const dec = Math.random() < 0.34;
    let a, b, op, r;
    do { a = vRel(dec) * (Math.random() < 0.55 ? -1 : 1); b = vRel(dec && Math.random() < 0.7); op = pick(['+', M]); r = rr(op === '+' ? a + b : a - b); } while (r === 0 || (a > 0 && r > 0));
    const T0 = [{ v: rr(a) }, { op, v: rr(b) }], e = sommeTxt(T0), s2 = signes(T0);
    return relQ(e, r, regleSomme(s2[0], s2[1]), [{ m: e + ' = ' + dfmt(r) }], dec ? 'add-dec' : op === '+' ? 'add' : 'sous');
  }
  function addRel2() { // soustraire un négatif, nombre manquant
    const dec = Math.random() < 0.3, k = pick(['moinsmoins', 'moinsmoins', 'trou-plus', 'trou-moins']);
    if (k === 'moinsmoins') {
      const a = rr(vRel(dec) * (Math.random() < 0.5 ? -1 : 1)), b = rr(-vRel(dec)), T0 = [{ v: a }, { op: M, v: b }], e = sommeTxt(T0), r = rr(a - b);
      return relQ(e, r, 'Soustraire un nombre, c’est ajouter son opposé : ' + M + ' (' + dfmt(b) + ') devient + ' + dfmt(-b) + '. ' + regleSomme(a, -b),
        [{ m: e }, { m: '= ' + chaine([a, -b]) }, { m: '= ' + dfmt(r) }], 'moinsmoins' + (dec ? '-dec' : ''));
    }
    let a, x, c;
    do { a = rr(vRel(dec, 12) * (Math.random() < 0.6 ? -1 : 1)); x = rr(vRel(dec, 12) * (Math.random() < 0.5 ? -1 : 1)); c = k === 'trou-plus' ? rr(a + x) : rr(x - a); } while (c === 0);
    if (k === 'trou-plus') { // a + ? = c  →  ? = c − a
      const e = dfmt(a) + ' + ' + TROU + ' = ' + dfmt(c);
      return Object.assign(relQ(e, x, 'On cherche le nombre à ajouter à ' + dfmt(a) + ' pour obtenir ' + dfmt(c) + ' : ? = ' + dfmt(c) + ' ' + M + ' ' + (a < 0 ? P(dfmt(a)) : dfmt(a)) + '.',
        [{ m: '? = ' + dfmt(c) + ' ' + M + ' ' + (a < 0 ? P(dfmt(a)) : dfmt(a)) }, { m: '= ' + chaine([c, -a]) }, { m: '= ' + dfmt(x) }], 'trou-plus'), { prefixe: '? = ' });
    }
    const b = Math.abs(a), e = TROU + ' ' + M + ' ' + dfmt(b) + ' = ' + dfmt(rr(x - b)); // ? − b = c  →  ? = c + b
    return Object.assign(relQ(e, x, 'On cherche le nombre qui, diminué de ' + dfmt(b) + ', donne ' + dfmt(rr(x - b)) + ' : ? = ' + dfmt(rr(x - b)) + ' + ' + dfmt(b) + '.',
      [{ m: '? = ' + dfmt(rr(x - b)) + ' + ' + dfmt(b) }, { m: '= ' + dfmt(x) }], 'trou-moins'), { prefixe: '? = ' });
  }
  function addRel3() { // suites de calculs
    const dec = Math.random() < 0.3;
    let T0, vals, r;
    do {
      T0 = [{ v: rr(vRel(dec, 15) * (Math.random() < 0.5 ? -1 : 1)) }];
      const mm = rnd(1, 3);
      for (let i = 1; i < 4; i++) { const op = pick(['+', M]), v = vRel(dec && Math.random() < 0.6, 15); T0.push({ op: i === mm ? M : op, v: rr(i === mm ? -v : v) }); }
      vals = signes(T0); r = rr(vals.reduce((x, y) => x + y, 0));
    } while (r === 0);
    const e = sommeTxt(T0), pos = rr(vals.filter((x) => x > 0).reduce((x, y) => x + y, 0)), neg = rr(-vals.filter((x) => x < 0).reduce((x, y) => x + y, 0));
    const lignes = [{ m: e }, { m: '= ' + chaine(vals), c: 'Soustraire un négatif, c’est ajouter son opposé.' }];
    if (pos && neg) lignes.push({ m: '= ' + dfmt(pos) + ' ' + M + ' ' + dfmt(neg), c: 'On regroupe les positifs et les négatifs.' });
    lignes.push({ m: '= ' + dfmt(r) });
    return relQ(e, r, 'On transforme les soustractions de négatifs, puis on regroupe les nombres positifs d’un côté et les négatifs de l’autre.', lignes, 'suite' + (dec ? '-dec' : ''));
  }

  /* ---------- Automatismes de 4e : les notions de 5e et de début de 4e à entretenir ---------- */
  const unite = (u) => '&nbsp;' + u;
  const d6 = (x) => Number(Number(x).toFixed(6)), dfmt6 = (x) => (x < 0 ? M : '') + String(Math.abs(d6(x))).replace('.', ','); // sans arrondi au centième
  const nb4 = (enonce, r, opts) => Object.assign({ type: 'nombre', decimal: true, enonce: pt(enonce), reponse: decQ(d6(r)), prefixe: '= ', clavier: ',', correction: { texte: '', lignes: [] } }, opts);
  const AUTO4_CALCUL = [
    () => { // priorités
      const a = rnd(2, 12), b = rnd(2, 9), c = rnd(2, 9), k = pick([0, 1, 2]);
      const e = k === 0 ? a + ' + ' + b + ' × ' + c : k === 1 ? a * 2 + ' ' + M + ' ' + b + ' × ' + Math.min(c, 2) : P(a + ' + ' + b) + ' × ' + c;
      const r = k === 0 ? a + b * c : k === 1 ? a * 2 - b * Math.min(c, 2) : (a + b) * c;
      const l = k === 0 ? [{ m: '= ' + a + ' + ' + b * c }] : k === 1 ? [{ m: '= ' + a * 2 + ' ' + M + ' ' + b * Math.min(c, 2) }] : [{ m: '= ' + (a + b) + ' × ' + c }];
      return auto(nb4('Calcule : <strong>' + e + '</strong>', r, { clavier: '-', correction: { texte: k === 2 ? 'On calcule d’abord entre parenthèses.' : 'La multiplication est prioritaire.', lignes: [{ m: e }].concat(l, [{ m: '= ' + num(r) }]) } }), 'a4-priorites', 'Priorités');
    },
    () => { // produit astucieux
      const [x, y] = pick([[25, 4], [5, 2], [50, 2], [20, 5], [125, 8]]), k = rnd(3, 19), e = x + ' × ' + k + ' × ' + y;
      return auto(nb4('Calcule astucieusement : <strong>' + e + '</strong>', x * y * k, { clavier: '', correction: { texte: 'On regroupe ' + x + ' × ' + y + ' = ' + x * y + '.', lignes: [{ m: e + ' = ' + x * y + ' × ' + k + ' = ' + x * y * k }] } }), 'a4-astucieux', 'Calcul mental');
    },
    () => { // × et ÷ par 10, 100, 1000, 0,1
      const x = rr(rnd(11, 999) / pick([10, 100])), [op, f] = pick([['×', 10], ['×', 100], ['×', 1000], ['÷', 10], ['÷', 100], ['×', 0.1]]);
      const r = op === '×' ? x * f : x / f, e = dfmt6(x) + ' ' + op + ' ' + dfmt6(f);
      return auto(nb4('Calcule : <strong>' + e + '</strong>', Number(r.toFixed(6)), { correction: { texte: op === '×' && f >= 10 ? 'Multiplier par ' + f + ' : la virgule se déplace de ' + (String(f).length - 1) + ' rang' + (f > 10 ? 's' : '') + ' vers la droite.' : 'Diviser par 10 (ou multiplier par 0,1) : la virgule se déplace vers la gauche.', lignes: [{ m: e + ' = ' + dfmt6(r) }] } }), 'a4-puissances10', 'Calcul mental');
    },
    () => { // moitié, double, quart
      const k = pick(['moitié', 'double', 'quart']), x = k === 'quart' ? 4 * rnd(3, 25) : rr(rnd(11, 99) / (Math.random() < 0.5 ? 1 : 10) * (k === 'moitié' ? 2 : 1));
      const r = k === 'moitié' ? x / 2 : k === 'double' ? 2 * x : x / 4;
      return auto(nb4('Quel est <strong>' + (k === 'double' ? 'le double' : k === 'moitié' ? 'la moitié' : 'le quart') + ' de ' + dfmt(x) + '</strong> ?', rr(r), { prefixe: '', correction: { texte: '', lignes: [{ m: dfmt(x) + (k === 'double' ? ' × 2' : k === 'moitié' ? ' ÷ 2' : ' ÷ 4') + ' = ' + dfmt(rr(r)) }] } }), 'a4-moitie', 'Calcul mental');
    },
    () => { // ordre de grandeur (QCM)
      const a = rnd(2, 9) * 10 + pick([-1, 1, 2, -2]), b = rnd(2, 9) * 10 + pick([-1, 1, -2]), ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10, v = ra * rb;
      return auto(qcmQ('Sans poser le calcul : <strong>' + a + ' × ' + b + '</strong> est proche de…', [String(v), String(v * 10), String(v / 10), String(v * 100)], 0, 'On arrondit : ' + a + ' ≈ ' + ra + ' et ' + b + ' ≈ ' + rb + '.', [{ m: ra + ' × ' + rb + ' = ' + v }]), 'a4-grandeur', 'Ordre de grandeur');
    }
  ];
  const AUTO4_RELATIFS = [
    () => auto(addRel1(), 'a4-rel-add1', 'Relatifs'),
    () => auto(addRel2(), 'a4-rel-add2', 'Relatifs'),
    () => auto(THEMES_REL_MULT(), 'a4-rel-mult', 'Relatifs'),
    () => { // comparer
      const a = rr(vRel(Math.random() < 0.5, 12) * (Math.random() < 0.7 ? -1 : 1)); let b; do { b = rr(vRel(Math.random() < 0.5, 12) * (Math.random() < 0.7 ? -1 : 1)); } while (b === a || (a > 0 && b > 0));
      const bonne = a < b ? 0 : 1;
      return auto(qcmQ('Compare : <strong>' + dfmt(a) + ' … ' + dfmt(b) + '</strong>', ['&lt;', '&gt;'], bonne, a < 0 && b < 0 ? 'Entre deux négatifs, le plus grand est le plus proche de zéro.' : 'Un négatif est toujours plus petit qu’un positif.', [{ m: dfmt(a) + (a < b ? ' &lt; ' : ' &gt; ') + dfmt(b) }], 'Quel signe ?'), 'a4-rel-comparer', 'Relatifs');
    }
  ];
  const AUTO4_FRACTIONS = [
    () => { // comparer deux fractions
      const b = rnd(2, 6), k = rnd(2, 3), d = b * k; let a, c; do { a = rnd(1, 2 * b); c = rnd(1, 2 * d); } while (a * k === c || gcd(a, b) !== 1 || gcd(c, d) !== 1);
      const bonne = a * k < c ? 0 : 1, f1 = F(a, b), f2 = F(c, d);
      return auto(qcmQ('Compare : <strong>' + f1 + ' … ' + f2 + '</strong>', ['&lt;', '&gt;'], bonne, 'On met au même dénominateur, puis on compare les numérateurs.', [{ m: f1 + ' = ' + F(a * k, d) + (bonne === 0 ? ' &lt; ' : ' &gt; ') + f2 }], 'Quel signe ?'), 'a4-frac-comparer', 'Fractions');
    },
    () => { // fraction d'une quantité
      const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 10], [7, 10]]), q = b * rnd(2, 12), r = q / b * a;
      return auto(nb4('Calcule <strong>' + F(a, b) + ' de ' + q + '</strong>.', r, { clavier: '', correction: { texte: 'On divise par ' + b + ', puis on multiplie par ' + a + '.', lignes: [{ m: q + ' ÷ ' + b + ' = ' + q / b }, { m: q / b + ' × ' + a + ' = ' + r }] } }), 'a4-frac-quantite', 'Fractions');
    },
    () => { // fraction égale
      const [a, b] = fracIrrA(9), k = rnd(2, 8), haut = Math.random() < 0.5;
      return auto(nb4('Complète : <strong>' + F(a, b) + ' = ' + (haut ? F(TROU, b * k) : F(a * k, TROU)) + '</strong>', haut ? a * k : b * k, { clavier: '', prefixe: '? = ', correction: { texte: 'On multiplie le numérateur et le dénominateur par ' + k + '.', lignes: [{ m: F(a, b) + ' = ' + F(a + ' × ' + k, b + ' × ' + k) + ' = ' + F(a * k, b * k) }] } }), 'a4-frac-egale', 'Fractions');
    },
    () => { // écriture décimale
      const [a, b] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10], [3, 10], [7, 10], [3, 2], [5, 4], [1, 20]]);
      return auto(nb4('Donne l’écriture décimale de <strong>' + F(a, b) + '</strong>.', a / b, { correction: { texte: 'Une fraction est un quotient : ' + a + ' ÷ ' + b + '.', lignes: [{ m: F(a, b) + ' = ' + a + ' ÷ ' + b + ' = ' + dfmt(a / b) }] } }), 'a4-frac-decimale', 'Fractions');
    },
    () => { // simplifier
      const [a, b] = fracIrrA(9), k = rnd(2, 9), disp = F(k * a, k * b);
      return auto(nbQ(disp, Q(a, b), { enonce: pt('Simplifie au maximum : ' + disp), clavier: '/', irreductible: true, correction: { texte: k * a + ' et ' + k * b + ' sont divisibles par ' + k + '.', lignes: [{ m: disp + ' = ' + F(k * a + ' ÷ ' + k, k * b + ' ÷ ' + k) + ' = ' + F(a, b) }] } }), 'a4-frac-simplifier', 'Fractions');
    }
  ];
  const AUTO4_PROPORTION = [
    () => { // quatrième proportionnelle
      const p = pick([2, 3, 4, 5, 1.5, 2.5, 6]), q1 = rnd(2, 6); let q2; do { q2 = rnd(2, 10); } while (q2 === q1);
      const [obj, u] = pick([['kg de pommes', 'kg'], ['cahiers', ''], ['litres de jus', 'L'], ['places de cinéma', '']]);
      return auto(nb4(q1 + ' ' + obj + ' coûtent ' + dfmt(rr(p * q1)) + ' €. Combien coûtent <strong>' + q2 + ' ' + obj + '</strong> ?', rr(p * q2), { prefixe: 'Prix = ', suffixe: '€', correction: { texte: 'On calcule d’abord le prix d’une unité.', lignes: [{ m: dfmt(rr(p * q1)) + ' ÷ ' + q1 + ' = ' + dfmt(p) + ' €' }, { m: dfmt(p) + ' × ' + q2 + ' = ' + dfmt(rr(p * q2)) + ' €' }] } }), 'a4-prop-4e', 'Proportionnalité');
    },
    () => { // pourcentages simples
      const [pc, base] = pick([[10, 10], [50, 2], [25, 4], [20, 5], [75, 4], [5, 20]]), n = base * rnd(2, 30), r = n * pc / 100;
      return auto(nb4('Calcule <strong>' + pc + ' % de ' + n + '</strong>.', r, { correction: { texte: pc + ' % = ' + F(pc, 100) + (pc === 50 ? ' : c’est la moitié.' : pc === 25 ? ' : c’est le quart.' : pc === 10 ? ' : on divise par 10.' : '.'), lignes: [{ m: n + ' × ' + pc + ' ÷ 100 = ' + dfmt(r) }] } }), 'a4-pourcent', 'Pourcentages');
    },
    () => { // prix unitaire
      const p = pick([1.5, 2.5, 0.5, 3, 1.2, 0.8]), q = rnd(2, 8);
      return auto(nb4(q + ' stylos coûtent ' + dfmt(rr(p * q)) + ' €. Quel est le <strong>prix d’un stylo</strong> ?', p, { prefixe: 'Prix = ', suffixe: '€', correction: { texte: 'On divise le prix total par le nombre de stylos.', lignes: [{ m: dfmt(rr(p * q)) + ' ÷ ' + q + ' = ' + dfmt(p) + ' €' }] } }), 'a4-prix-unitaire', 'Proportionnalité');
    },
    () => { // échelle
      const [ech, u, f] = pick([[1000, 'm', 10], [100, 'm', 1], [50000, 'km', 0.5], [100000, 'km', 1]]), c = rnd(2, 9), r = rr(c * f);
      return auto(nb4('Sur un plan à l’échelle <strong>1/' + ech.toLocaleString('fr-FR') + '</strong>, deux points sont à ' + c + ' cm. Quelle est la <strong>distance réelle</strong> en ' + u + ' ?', r, { prefixe: 'Distance = ', suffixe: u, correction: { texte: '1 cm sur le plan représente ' + ech.toLocaleString('fr-FR') + ' cm en réalité, soit ' + dfmt(f) + ' ' + u + '.', lignes: [{ m: c + ' × ' + dfmt(f) + ' = ' + dfmt(r) + ' ' + u }] } }), 'a4-echelle', 'Échelle');
    }
  ];
  const UNITES4 = [['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'], ['L', 'dL', 'cL', 'mL']];
  const AUTO4_GRANDEURS = [
    () => { // conversions
      const L = pick([UNITES4[0], UNITES4[0], UNITES4[1], UNITES4[2]]), cles = L === UNITES4[1] ? [0, 3, 6] : L === UNITES4[2] ? [0, 1, 2, 3] : [0, 3, 5, 6];
      let i, j; do { i = pick(cles); j = pick(cles); } while (i === j || Math.abs(i - j) > 3);
      const x = rr(rnd(2, 95) / pick([1, 10])), r = Number((x * Math.pow(10, j - i)).toFixed(6));
      return auto(nb4('Convertis : <strong>' + dfmt6(x) + ' ' + L[i] + ' = ? ' + L[j] + '</strong>', r, { prefixe: '', suffixe: L[j], correction: { texte: 'De ' + L[i] + ' à ' + L[j] + ', on ' + (j > i ? 'multiplie' : 'divise') + ' par ' + Math.pow(10, Math.abs(j - i)).toLocaleString('fr-FR') + '.', lignes: [{ m: dfmt6(x) + ' ' + L[i] + ' = ' + dfmt6(r) + ' ' + L[j] }] } }), 'a4-conversion', 'Conversions');
    },
    () => { // durées
      const k = pick([0, 1]);
      if (k === 0) { const h = rnd(1, 4), m = pick([5, 10, 15, 20, 30, 40, 45, 50]); return auto(nb4('Convertis en minutes : <strong>' + h + ' h ' + m + ' min</strong>', h * 60 + m, { clavier: '', prefixe: '', suffixe: 'min', correction: { texte: '1 h = 60 min.', lignes: [{ m: h + ' × 60 + ' + m + ' = ' + (h * 60 + m) + ' min' }] } }), 'a4-duree', 'Durées'); }
      const h = pick([0.5, 1.5, 2.5, 0.25, 1.25, 0.75]); return auto(nb4('Convertis en minutes : <strong>' + dfmt(h) + ' h</strong>', h * 60, { clavier: '', prefixe: '', suffixe: 'min', correction: { texte: '1 h = 60 min, donc ' + dfmt(h) + ' h = ' + dfmt(h) + ' × 60 min.', lignes: [{ m: dfmt(h) + ' × 60 = ' + h * 60 + ' min' }] } }), 'a4-duree-dec', 'Durées');
    },
    () => { // périmètre et aire du rectangle
      const L = rnd(3, 15), l = rnd(2, L - 1), aire = Math.random() < 0.5;
      return auto(nb4('Un rectangle mesure ' + L + ' cm sur ' + l + ' cm. Calcule son <strong>' + (aire ? 'aire' : 'périmètre') + '</strong>.', aire ? L * l : 2 * (L + l), { clavier: '', prefixe: (aire ? 'Aire' : 'Périmètre') + ' = ', suffixe: aire ? 'cm²' : 'cm', correction: { texte: aire ? 'Aire du rectangle = longueur × largeur.' : 'Périmètre du rectangle = 2 × (longueur + largeur).', lignes: [{ m: aire ? L + ' × ' + l + ' = ' + L * l + ' cm²' : '2 × (' + L + ' + ' + l + ') = ' + 2 * (L + l) + ' cm' }] } }), 'a4-rectangle', 'Aires et périmètres');
    },
    () => { // aire du triangle
      const b = 2 * rnd(2, 8), h = rnd(2, 12);
      return auto(nb4('Un triangle a une base de ' + b + ' cm et une hauteur de ' + h + ' cm. Calcule son <strong>aire</strong>.', b * h / 2, { clavier: '', prefixe: 'Aire = ', suffixe: 'cm²', correction: { texte: 'Aire du triangle = base × hauteur ÷ 2.', lignes: [{ m: b + ' × ' + h + ' ÷ 2 = ' + b * h / 2 + ' cm²' }] } }), 'a4-triangle-aire', 'Aires et périmètres');
    },
    () => { // disque, avec π ≈ 3,14
      const r = rnd(1, 10), aire = Math.random() < 0.5, v = aire ? rr(3.14 * r * r) : rr(2 * 3.14 * r);
      return auto(nb4('Un cercle a un rayon de ' + r + ' cm. Calcule ' + (aire ? 'l’<strong>aire du disque</strong>' : 'son <strong>périmètre</strong>') + ' en prenant π ≈ 3,14.', v, { prefixe: (aire ? 'Aire' : 'Périmètre') + ' ≈ ', suffixe: aire ? 'cm²' : 'cm', correction: { texte: aire ? 'Aire du disque = π × rayon × rayon.' : 'Périmètre du cercle = 2 × π × rayon.', lignes: [{ m: aire ? '3,14 × ' + r + ' × ' + r + ' = ' + dfmt(v) + ' cm²' : '2 × 3,14 × ' + r + ' = ' + dfmt(v) + ' cm' }] } }), 'a4-disque', 'Aires et périmètres');
    }
  ];
  const AUTO4_GEOMETRIE = [
    () => { // angle manquant
      const a = rnd(25, 100), b = rnd(20, 150 - a);
      return auto(nb4('Dans un triangle, deux angles mesurent ' + a + '° et ' + b + '°. Quelle est la mesure du <strong>troisième angle</strong> ?', 180 - a - b, { clavier: '', prefixe: 'Angle = ', suffixe: '°', correction: { texte: 'La somme des angles d’un triangle est égale à 180°.', lignes: [{ m: '180 ' + M + ' ' + a + ' ' + M + ' ' + b + ' = ' + (180 - a - b) + '°' }] } }), 'a4-angle-triangle', 'Angles');
    },
    () => { // triangle isocèle
      if (Math.random() < 0.5) { const s = 2 * rnd(10, 60); return auto(nb4('Un triangle isocèle a un angle au sommet principal de ' + s + '°. Combien mesure <strong>chacun des deux autres angles</strong> ?', (180 - s) / 2, { clavier: '', prefixe: 'Angle = ', suffixe: '°', correction: { texte: 'Les deux angles à la base d’un triangle isocèle sont égaux.', lignes: [{ m: '(180 ' + M + ' ' + s + ') ÷ 2 = ' + (180 - s) / 2 + '°' }] } }), 'a4-isocele', 'Angles'); }
      const b = rnd(20, 85); return auto(nb4('Un triangle isocèle a deux angles à la base de ' + b + '°. Combien mesure l’<strong>angle au sommet principal</strong> ?', 180 - 2 * b, { clavier: '', prefixe: 'Angle = ', suffixe: '°', correction: { texte: 'Les deux angles à la base sont égaux, et la somme des angles vaut 180°.', lignes: [{ m: '180 ' + M + ' 2 × ' + b + ' = ' + (180 - 2 * b) + '°' }] } }), 'a4-isocele-sommet', 'Angles');
    },
    () => { // angles opposés par le sommet, angle plat
      const a = rnd(20, 160), plat = Math.random() < 0.5;
      return auto(nb4(plat ? 'Deux angles adjacents forment un <strong>angle plat</strong>. L’un mesure ' + a + '°. Combien mesure l’autre ?' : 'Deux angles sont <strong>opposés par le sommet</strong>. L’un mesure ' + a + '°. Combien mesure l’autre ?', plat ? 180 - a : a, { clavier: '', prefixe: 'Angle = ', suffixe: '°', correction: { texte: plat ? 'Un angle plat mesure 180°.' : 'Deux angles opposés par le sommet ont la même mesure.', lignes: [{ m: plat ? '180 ' + M + ' ' + a + ' = ' + (180 - a) + '°' : a + '°' }] } }), plat ? 'a4-angle-plat' : 'a4-opposes', 'Angles');
    },
    () => { // nature d'un triangle (QCM)
      const k = pick(['rectangle', 'isocèle', 'équilatéral', 'quelconque']);
      let a, b;
      if (k === 'rectangle') { a = 90; b = rnd(20, 70); if (b === 45) b = 40; }
      else if (k === 'isocèle') { a = rnd(25, 80); if (a === 60 || a === 45) a = 50; b = Math.random() < 0.5 ? a : 180 - 2 * a; }
      else if (k === 'équilatéral') { a = 60; b = 60; }
      else { do { a = rnd(25, 85); b = rnd(25, 85); } while (a === b || a + b >= 150 || 180 - a - b === a || 180 - a - b === b || a === 90 || b === 90 || 180 - a - b === 90 || a + b <= 95); }
      const c = 180 - a - b, opts = ['rectangle', 'isocèle', 'équilatéral', 'quelconque'];
      return auto(qcmQ('Un triangle a deux angles de ' + a + '° et ' + b + '°. Quelle est sa <strong>nature</strong> ?', opts.map((o) => 'triangle ' + o), opts.indexOf(k), 'On calcule d’abord le troisième angle : 180 ' + M + ' ' + a + ' ' + M + ' ' + b + ' = ' + c + '°.', [{ m: 'Angles : ' + a + '°, ' + b + '° et ' + c + '° : triangle ' + k + '.' }]), 'a4-nature', 'Angles');
    }
  ];
  const AUTO4_PARTIES = [AUTO4_CALCUL, AUTO4_RELATIFS, AUTO4_FRACTIONS, AUTO4_PROPORTION, AUTO4_GRANDEURS, AUTO4_GEOMETRIE];
  let THEMES_REL_MULT = () => null;

  /* =====================================================================
     PROPORTIONNALITÉ (4e) : tableaux, graphiques, quatrième proportionnelle, ratios, pourcentages
     ===================================================================== */
  const prN = (x) => dfmt(rr(x));                                                     // 18,5 ; 1,85
  const prEu = (x) => { const v = rr(x); return Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','); }; // prix : 18,50
  const prOk = (x, d) => Math.abs(x * Math.pow(10, d) - Math.round(x * Math.pow(10, d))) < 1e-7;   // au plus d chiffres après la virgule
  const prQ = (enonce, v, texte, lignes, cat, pre, suf) => fnQ(enonce, decQ(rr(v)), texte, lignes, cat, { prefixe: pre || '= ', suffixe: suf || '', clavier: ',', decimal: true });
  const tabP = (l1, v1, l2, v2) => '</p><div class="tab-fn-zone"><table class="tab-fn tab-p"><tr><th>' + l1 + '</th>' + v1.map((c) => '<td>' + c + '</td>').join('') +
    '</tr><tr><th>' + l2 + '</th>' + v2.map((c) => '<td>' + c + '</td>').join('') + '</tr></table></div><p class="txt">';
  // situations pour les tableaux : grandeurs, valeurs possibles, coefficients, sens du coefficient
  const PR_TAB = [
    { l1: 'Nombre de croissants', l2: 'Prix (€)', xs: [2, 3, 4, 5, 6, 8, 10, 12], k: [0.9, 1.1, 1.2, 1.15], prix: 1, sens: 'le prix d’un croissant', q: (x) => 'Quel est le prix de <strong>' + x + ' croissants</strong> ?' },
    { l1: 'Masse de pommes (kg)', l2: 'Prix (€)', xs: [2, 3, 4, 5, 6, 8, 10], k: [2.4, 2.8, 3.2, 1.9], prix: 1, sens: 'le prix d’un kilogramme de pommes', q: (x) => 'Quel est le prix de <strong>' + x + ' kg</strong> de pommes ?' },
    { l1: 'Volume d’essence (L)', l2: 'Prix (€)', xs: [10, 15, 20, 25, 30, 40, 50], k: [1.75, 1.82, 1.9, 1.68], prix: 1, sens: 'le prix d’un litre d’essence', q: (x) => 'Quel est le prix de <strong>' + x + ' L</strong> d’essence ?' },
    { l1: 'Nombre de tickets', l2: 'Prix (€)', xs: [2, 4, 5, 6, 8, 10], k: [1.6, 1.7, 1.9, 2.1], prix: 1, sens: 'le prix d’un ticket', q: (x) => 'Quel est le prix de <strong>' + x + ' tickets</strong> ?' },
    { l1: 'Longueur de tissu (m)', l2: 'Prix (€)', xs: [2, 3, 4, 5, 6, 7], k: [6.5, 8, 12.5, 9], prix: 1, sens: 'le prix d’un mètre de tissu', q: (x) => 'Quel est le prix de <strong>' + x + ' m</strong> de tissu ?' },
    { l1: 'Durée (min)', l2: 'Distance (km)', xs: [5, 10, 15, 20, 30, 40, 60], k: [0.3, 0.25, 0.4, 0.2], sens: 'la distance parcourue en une minute', q: (x) => 'Quelle distance est parcourue en <strong>' + x + ' min</strong> ?' },
    { l1: 'Nombre de pages', l2: 'Durée d’impression (s)', xs: [4, 5, 10, 12, 20, 25], k: [3, 4, 2.5, 1.5], sens: 'la durée pour imprimer une page', q: (x) => 'Combien de secondes faut-il pour imprimer <strong>' + x + ' pages</strong> ?' },
    { l1: 'Temps de charge (min)', l2: 'Autonomie gagnée (km)', xs: [5, 10, 15, 20, 30, 40], k: [4.2, 3.5, 5, 2.8], sens: 'les kilomètres gagnés en une minute de charge', q: (x) => 'Combien de kilomètres sont gagnés en <strong>' + x + ' min</strong> de charge ?' }
  ];
  const prValeurs = (c, n) => shuffle(c.xs.slice()).slice(0, n).sort((a, b) => a - b);
  const prFmt = (c, v) => (c.prix ? prEu(v) : prN(v));
  function prTableau(propor) {
    const c = pick(PR_TAB), xs = prValeurs(c, rnd(3, 4)), k = pick(c.k);
    let ys = xs.map((x) => rr(k * x));
    if (!propor) {
      if (Math.random() < 0.5) { const a = c.prix ? pick([2, 3, 5, 8, 10]) : pick([1, 2, 3, 5]); ys = xs.map((x) => rr(a + k * x)); } // une partie fixe (abonnement, carte…)
      else { const i = rnd(1, xs.length - 1); ys[i] = rr(ys[i] + pick([-1, 1]) * (c.prix ? pick([0.5, 1, 2]) : pick([1, 2]))); }     // une valeur qui ne suit pas
    }
    return { c, xs, ys, k };
  }
  const prQuotients = (t) => t.xs.map((x, i) => { const q = t.ys[i] / x; return prFmt(t.c, t.ys[i]) + ' ÷ ' + x + (prOk(q, 3) ? ' = ' : ' ≈ ') + prN(Math.round(q * 1000) / 1000); }).join(' ; ');
  const PR_GRAPH = [['Temps (min)', 'Hauteur d’eau (cm)'], ['Durée (h)', 'Distance (km)'], ['Masse (kg)', 'Prix (€)'], ['Nombre d’objets', 'Masse (g)'], ['Temps (s)', 'Volume (L)']];
  function prGraphe(cas) {
    const u = 34, W = 7 * u + 50, H = 8 * u + 62, X = (a) => 40 + a * u, Y = (b) => H - 30 - b * u, [lx, ly] = pick(PR_GRAPH), sx = pick([1, 2, 5]), sy = pick([5, 10, 20]);
    let pts;
    if (cas === 0) { const k = pick([1, 1.5, 2]); pts = [1, 2, 4, 6].filter((x) => k * x <= 8 && Number.isInteger(k * x)).map((x) => [x, k * x]); if (pts.length < 3) pts = [[1, 1], [3, 3], [5, 5], [7, 7]]; }
    else if (cas === 1) { const b = pick([1, 2, 3]), k = pick([0.5, 1]); pts = [0, 2, 4, 6].map((x) => [x, b + k * x]); }
    else pts = pick([[[0, 0], [2, 1], [4, 3], [6, 7]], [[0, 0], [1, 3], [3, 5], [6, 6]], [[0, 0], [2, 2], [4, 3], [6, 3.5]], [[1, 1], [2, 3], [4, 4], [6, 7]]]);
    let s = '<svg class="graph pr-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graphique">';
    for (let i = 0; i <= 7; i++) s += '<line class="g-grille" x1="' + X(i) + '" y1="' + Y(0) + '" x2="' + X(i) + '" y2="' + Y(8) + '"/>';
    for (let j = 0; j <= 8; j++) s += '<line class="g-grille" x1="' + X(0) + '" y1="' + Y(j) + '" x2="' + X(7) + '" y2="' + Y(j) + '"/>';
    s += '<line class="g-axe" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(7) + '" y2="' + Y(0) + '"/><line class="g-axe" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(0) + '" y2="' + Y(8) + '"/>';
    for (let i = 1; i <= 7; i++) s += '<text x="' + X(i) + '" y="' + (Y(0) + 14) + '" text-anchor="middle">' + i * sx + '</text>';
    for (let j = 2; j <= 8; j += 2) s += '<text x="' + (X(0) - 5) + '" y="' + (Y(j) + 4) + '" text-anchor="end">' + j * sy + '</text>';
    s += '<text x="' + (X(0) - 5) + '" y="' + (Y(0) + 14) + '" text-anchor="end">0</text>';
    s += '<text class="g-titre" x="' + (X(0) + 6) + '" y="14">' + ly + '</text><text class="g-titre" x="' + X(7) + '" y="' + (H - 2) + '" text-anchor="end">' + lx + '</text>';
    s += '<polyline class="pr-pointilles" points="' + pts.map(([a, b]) => X(a) + ',' + Y(b)).join(' ') + '"/>';
    pts.forEach(([a, b]) => { s += '<path class="pr-croix" d="M' + (X(a) - 5) + ' ' + (Y(b) - 5) + 'l10 10m0 -10l-10 10"/>'; });
    return s + '</svg>';
  }
  const PR_1 = [
    () => { // proportionnel ou pas ?
      const prop = Math.random() < 0.5, t = prTableau(prop);
      return qcmUniq('pr-ouinon', 'Ce tableau est-il un <strong>tableau de proportionnalité</strong> ?' + tabP(t.c.l1, t.xs, t.c.l2, t.ys.map((y) => prFmt(t.c, y))), prop ? 'Oui' : 'Non', [prop ? 'Non' : 'Oui'],
        'On divise chaque nombre de la 2e ligne par celui de la 1re ligne : si on trouve toujours le même nombre, c’est un tableau de proportionnalité.',
        [{ m: prQuotients(t) }, { m: prop ? 'Les quotients sont égaux : c’est un tableau de proportionnalité (coefficient ' + prN(t.k) + ').' : 'Les quotients ne sont pas tous égaux : ce n’est pas un tableau de proportionnalité.' }], 'Ta réponse :');
    },
    () => { // coefficient
      const t = prTableau(true);
      return prQ('Ce tableau est un tableau de proportionnalité. Quel est le <strong>coefficient de proportionnalité</strong> (pour passer de la 1re ligne à la 2e) ?' + tabP(t.c.l1, t.xs, t.c.l2, t.ys.map((y) => prFmt(t.c, y))), t.k,
        'coefficient = 2e ligne ÷ 1re ligne.', [{ m: prFmt(t.c, t.ys[0]) + ' ÷ ' + t.xs[0] + ' = ' + prN(t.k) }, { m: 'Ce coefficient représente ' + t.c.sens + '.' }], 'pr-coef', 'coefficient = ');
    },
    () => { // compléter le tableau
      const t = prTableau(true), i = rnd(0, t.xs.length - 1), ligne2 = Math.random() < 0.7 || t.xs.length < 3;
      const j = (i + 1) % t.xs.length, v1 = t.xs.map((x, n) => (!ligne2 && n === i ? '…' : x)), v2 = t.ys.map((y, n) => (ligne2 && n === i ? '…' : prFmt(t.c, y)));
      const rep = ligne2 ? t.ys[i] : t.xs[i];
      return prQ('Ce tableau est un tableau de proportionnalité. Quel nombre faut-il écrire à la place des <strong>…</strong> ?' + tabP(t.c.l1, v1, t.c.l2, v2), rep,
        'On calcule le coefficient avec une colonne complète, puis on multiplie (ou on divise) par ce coefficient.',
        [{ m: 'coefficient : ' + prFmt(t.c, t.ys[j]) + ' ÷ ' + t.xs[j] + ' = ' + prN(t.k) }, { m: ligne2 ? t.xs[i] + ' × ' + prN(t.k) + ' = ' + prFmt(t.c, rep) : prFmt(t.c, t.ys[i]) + ' ÷ ' + prN(t.k) + ' = ' + rep }], 'pr-completer', '… = ');
    },
    () => { // calculer une valeur non écrite dans le tableau (prix de 32 L…)
      const t = prTableau(true); let x; do { x = rnd(2, Math.max(...t.xs) * 2); } while (t.xs.includes(x));
      return prQ('Ce tableau est un tableau de proportionnalité.' + tabP(t.c.l1, t.xs, t.c.l2, t.ys.map((y) => prFmt(t.c, y))) + t.c.q(x), rr(t.k * x),
        'On multiplie par le coefficient de proportionnalité.', [{ m: 'coefficient : ' + prFmt(t.c, t.ys[0]) + ' ÷ ' + t.xs[0] + ' = ' + prN(t.k) }, { m: x + ' × ' + prN(t.k) + ' = ' + prFmt(t.c, t.k * x) }], 'pr-valeur', '= ', t.c.l2.match(/\((.*)\)/)[1]);
    },
    () => { // graphique
      const cas = rnd(0, 2);
      return qcmUniq('pr-graphe', 'Ce graphique représente-t-il une situation de <strong>proportionnalité</strong> ?</p>' + prGraphe(cas) + '<p class="txt">',
        ['Oui : les points sont alignés avec l’origine', 'Non : les points sont alignés, mais pas avec l’origine', 'Non : les points ne sont pas alignés'][cas],
        ['Oui : les points sont alignés avec l’origine', 'Non : les points sont alignés, mais pas avec l’origine', 'Non : les points ne sont pas alignés'],
        'Une situation est de proportionnalité si et seulement si ses points sont alignés avec l’origine du repère.',
        [{ m: ['Les points sont sur une droite qui passe par l’origine : c’est une situation de proportionnalité.', 'Les points sont alignés, mais la droite ne passe pas par l’origine : ce n’est pas une situation de proportionnalité.', 'Les points ne sont pas alignés : ce n’est pas une situation de proportionnalité.'][cas] }], 'Ta réponse :');
    }
  ];

  /* ---------- niveau 2 : quatrième proportionnelle et ratios ---------- */
  function prQuatrieme() {
    let a, c, k, b, d;
    do { a = pick([rnd(2, 20), rnd(11, 99) / 10]); c = pick([rnd(2, 30), rnd(11, 99) / 10, 10 * rnd(1, 12)]); k = pick([0.5, 1.5, 2, 2.5, 3, 4, 5, 10, 0.4, 1.2, 0.8, 1.25, 20]); b = rr(a * k); d = rr(c * k); }
    while (a === c || !prOk(a * k, 2) || !prOk(c * k, 2) || b === d);
    const pos = rnd(0, 3), nom = pick(['x', 'y']), V = [a, c, b, d].map((v, i) => (i === pos ? '<i>' + nom + '</i>' : prN(v)));
    const f = [[2, 1, 3, 'b × c ÷ d'], [0, 3, 2, 'a × d ÷ b'], [0, 3, 1, 'a × d ÷ c'], [2, 1, 0, 'b × c ÷ a']][pos]; // valeurs utilisées : [p1, p2, diviseur]
    const vals = [a, c, b, d], rep = vals[pos];
    const egal = pos === 0 || pos === 3 ? (pos === 0 ? '<i>' + nom + '</i> × ' + prN(d) + ' = ' + prN(b) + ' × ' + prN(c) : prN(a) + ' × <i>' + nom + '</i> = ' + prN(b) + ' × ' + prN(c))
      : (pos === 1 ? prN(a) + ' × ' + prN(d) + ' = ' + prN(b) + ' × <i>' + nom + '</i>' : prN(a) + ' × ' + prN(d) + ' = <i>' + nom + '</i> × ' + prN(c));
    return prQ('Ce tableau est un tableau de proportionnalité. Calcule <i>' + nom + '</i>.</p><div class="tab-fn-zone"><table class="tab-fn tab-p2"><tr><td>' + V[0] + '</td><td>' + V[1] + '</td></tr><tr><td>' + V[2] + '</td><td>' + V[3] + '</td></tr></table></div><p class="txt">', rep,
      'Égalité des produits en croix : dans le tableau, les produits des nombres en diagonale sont égaux.',
      [{ m: egal, c: 'Produits en croix.' }, { m: '<i>' + nom + '</i> = ' + prN(vals[f[0]]) + ' × ' + prN(vals[f[1]]) + ' ÷ ' + prN(vals[f[2]]) + ' = ' + prN(rep) }], 'pr-croix', nom + ' = ');
  }
  // problèmes : a (grandeur 2) pour b (grandeur 1)
  const PR_PB = [
    { t: (a, b) => 'Un car consomme <strong>' + a + ' L</strong> de gazole pour <strong>' + b + ' km</strong>. Sa consommation est proportionnelle à la distance.', b: [50, 80, 100, 40], k: [0.3, 0.35, 0.32, 0.4, 0.25],
      q1: (c) => 'Quelle quantité de gazole faut-il pour <strong>' + c + ' km</strong> ?', u2: 'L', q2: (c) => 'Quelle distance peut-il parcourir avec <strong>' + c + ' L</strong> ?', u1: 'km' },
    { t: (a, b) => 'Une recette de crêpes demande <strong>' + a + ' g</strong> de farine pour <strong>' + b + ' personnes</strong>.', b: [4, 6, 8], k: [50, 40, 62.5, 37.5, 45],
      q1: (c) => 'Quelle masse de farine faut-il pour <strong>' + c + ' personnes</strong> ?', u2: 'g', q2: (c) => 'Pour combien de personnes peut-on cuisiner avec <strong>' + c + ' g</strong> de farine ?', u1: 'personnes', entier: true },
    { t: (a, b) => 'Un robinet débite <strong>' + a + ' L</strong> d’eau en <strong>' + b + ' minutes</strong>, toujours au même rythme.', b: [2, 3, 4, 5], k: [12, 8, 7.5, 9, 15],
      q1: (c) => 'Quel volume d’eau coule en <strong>' + c + ' minutes</strong> ?', u2: 'L', q2: (c) => 'Combien de minutes faut-il pour remplir une baignoire de <strong>' + c + ' L</strong> ?', u1: 'min' },
    { t: (a, b) => 'Une voiture électrique gagne <strong>' + a + ' km</strong> d’autonomie en <strong>' + b + ' minutes</strong> de charge. L’autonomie gagnée est proportionnelle au temps de charge.', b: [10, 20, 30, 25], k: [4.2, 3.6, 5, 4.8],
      q1: (c) => 'Combien de kilomètres gagne-t-elle en <strong>' + c + ' minutes</strong> ?', u2: 'km', q2: (c) => 'Combien de minutes de charge faut-il pour gagner <strong>' + c + ' km</strong> ?', u1: 'min' },
    { t: (a, b) => 'Léna roule à vélo à vitesse constante : elle parcourt <strong>' + a + ' km</strong> en <strong>' + b + ' minutes</strong>.', b: [10, 15, 20, 30], k: [0.3, 0.25, 0.4, 0.28],
      q1: (c) => 'Quelle distance parcourt-elle en <strong>' + c + ' minutes</strong> ?', u2: 'km', q2: (c) => 'Combien de minutes lui faut-il pour parcourir <strong>' + c + ' km</strong> ?', u1: 'min' },
    { t: (a, b) => '<strong>' + b + ' m</strong> de tissu coûtent <strong>' + prEu(a) + ' €</strong>. Le prix est proportionnel à la longueur.', b: [2, 3, 4, 5], k: [7.5, 8.4, 12.5, 9.2, 6.8], prix: true,
      q1: (c) => 'Quel est le prix de <strong>' + c + ' m</strong> de tissu ?', u2: '€', q2: (c) => 'Quelle longueur de tissu peut-on acheter avec <strong>' + prEu(c) + ' €</strong> ?', u1: 'm' }
  ];
  function prProbleme() {
    const P = pick(PR_PB), b = pick(P.b), k = pick(P.k), a = rr(k * b);
    const inverse = Math.random() < 0.4;
    let c, rep;
    for (let n = 0; n < 200; n++) {
      if (!inverse) { c = pick([rnd(2, 12) * b / 2, rnd(2, 40) * (P.entier ? 1 : 5), rnd(3, 30)]); c = Math.round(c); rep = rr(k * c); if (c !== b && prOk(k * c, 2) && c > 0) break; }
      else { const x = P.entier ? rnd(2, 20) : rnd(2, 30) * pick([1, 5]); c = rr(k * x); rep = x; if (x !== b && prOk(k * x, 2)) break; }
    }
    const lignes = [{ m: inverse ? b + ' ↔ ' + (P.prix ? prEu(a) : prN(a)) + ' et ? ↔ ' + (P.prix ? prEu(c) : prN(c)) : b + ' ↔ ' + (P.prix ? prEu(a) : prN(a)) + ' et ' + c + ' ↔ ?', c: 'Tableau de proportionnalité.' },
      { m: inverse ? '? = ' + b + ' × ' + prN(c) + ' ÷ ' + prN(a) + ' = ' + prN(rep) : '? = ' + c + ' × ' + prN(a) + ' ÷ ' + b + ' = ' + prN(rep), c: 'Produit en croix.' }];
    return prQ(P.t(P.prix ? a : prN(a), b) + ' ' + (inverse ? P.q2(P.prix ? c : prN(c)) : P.q1(c)), rep, 'On fait un tableau de proportionnalité avec les deux grandeurs, puis on utilise l’égalité des produits en croix (ou le coefficient).', lignes, 'pr-probleme', '= ', inverse ? P.u1 : P.u2);
  }
  // ratios
  const PR_PARTAGE = [
    { t: (T, r) => 'La tombola du collège a rapporté <strong>' + T + ' €</strong>. Cette somme est partagée entre ' + r.length + ' associations selon le ratio <strong>' + r.join(' : ') + '</strong>.', qui: ['la 1re association', 'la 2e association', 'la 3e association'], u: '€' },
    { t: (T, r) => 'Une prime de <strong>' + T + ' €</strong> est répartie entre ' + r.length + ' services d’une entreprise selon le ratio <strong>' + r.join(' : ') + '</strong>.', qui: ['le 1er service', 'le 2e service', 'le 3e service'], u: '€' },
    { t: (T, r) => 'Le budget de <strong>' + T + ' €</strong> d’une sortie scolaire est réparti entre ' + (r.length === 3 ? 'le transport, l’activité et le repas' : 'le transport et l’activité') + ' selon le ratio <strong>' + r.join(' : ') + '</strong>.', qui: ['le transport', 'l’activité', 'le repas'], u: '€' },
    { t: (T, r) => 'Un mélange de <strong>' + T + ' L</strong> contient ' + (r.length === 3 ? 'trois liquides A, B et C' : 'deux liquides A et B') + ' dans le ratio <strong>' + r.join(' : ') + '</strong>.', qui: ['le liquide A', 'le liquide B', 'le liquide C'], u: 'L' },
    { t: (T, r) => 'Après un vide-grenier, ' + (r.length === 3 ? 'Inès, Malo et Sarah' : 'Inès et Malo') + ' se partagent les <strong>' + T + ' €</strong> gagnés selon le ratio <strong>' + r.join(' : ') + '</strong>.', qui: ['Inès', 'Malo', 'Sarah'], u: '€' }
  ];
  function prPartage() {
    const P = pick(PR_PARTAGE), r = Array.from({ length: rnd(2, 3) }, () => rnd(1, 7)), s = r.reduce((x, y) => x + y, 0);
    if (r.every((x) => x === r[0])) r[0]++;
    const S = r.reduce((x, y) => x + y, 0), part = pick([rnd(5, 120), rnd(2, 60) * 5, rnd(11, 99) / 2]), T = rr(S * part), i = rnd(0, r.length - 1), quoi = Math.random() < 0.25 ? 'part' : 'qui';
    const lignes = [{ m: 'Nombre de parts : ' + r.join(' + ') + ' = ' + S }, { m: 'Une part : ' + prN(T) + ' ÷ ' + S + ' = ' + prN(part) + ' ' + P.u }];
    if (quoi === 'qui') lignes.push({ m: 'Pour ' + P.qui[i] + ' : ' + r[i] + ' × ' + prN(part) + ' = ' + prN(r[i] * part) + ' ' + P.u });
    return prQ(P.t(prN(T), r) + ' ' + (quoi === 'part' ? 'Quelle est la <strong>valeur d’une part</strong> ?' : 'Combien revient-il à <strong>' + P.qui[i] + '</strong> ?'), quoi === 'part' ? part : r[i] * part,
      'Ratio a : b : c : on compte le nombre total de parts, on calcule la valeur d’une part, puis on multiplie par le nombre de parts de chacun.', lignes, 'pr-partage', '= ', P.u);
  }
  const PR_MELANGE = [
    ['sirop de grenadine', 'eau', 'cL', 'Pour une boisson, on mélange du sirop de grenadine et de l’eau'],
    ['peinture bleue', 'peinture jaune', 'L', 'Pour obtenir une peinture verte, on mélange de la peinture bleue et de la peinture jaune'],
    ['ciment', 'sable', 'kg', 'Pour du mortier, on mélange du ciment et du sable'],
    ['jus d’orange', 'limonade', 'cL', 'Pour un cocktail sans alcool, on mélange du jus d’orange et de la limonade'],
    ['filles', 'garçons', '', 'Dans un club de théâtre, on compte des filles et des garçons']
  ];
  function prMelange() {
    const [A, B, u, phrase] = pick(PR_MELANGE), a = rnd(1, 5); let b; do { b = rnd(1, 8); } while (b === a || gcd(a, b) !== 1);
    const unite = u ? ' ' + u : '', personnes = !u, m = personnes ? rnd(2, 6) : pick([rnd(2, 12), rnd(2, 10) * 5]), f = rnd(1, 3);
    const tete = phrase + ' selon le ratio <strong>' + a + ' : ' + b + '</strong> (' + a + ' part' + (a > 1 ? 's' : '') + ' de ' + A + ' pour ' + b + ' part' + (b > 1 ? 's' : '') + ' de ' + B + ').';
    if (f === 1) return prQ(tete + ' ' + (personnes ? 'Il y a <strong>' + a * m + ' ' + A + '</strong>. Combien y a-t-il de ' + B + ' ?' : 'On utilise <strong>' + a * m + unite + '</strong> de ' + A + '. Quelle quantité de ' + B + ' faut-il ?'), b * m,
      'On cherche la valeur d’une part, puis on multiplie par le nombre de parts.', [{ m: 'Une part : ' + a * m + ' ÷ ' + a + ' = ' + m + unite }, { m: B + ' : ' + b + ' × ' + m + ' = ' + b * m + unite }], 'pr-melange', '= ', u || B);
    if (f === 2) return prQ(tete + ' ' + (personnes ? 'Il y a <strong>' + (a + b) * m + ' membres</strong> en tout. Combien y a-t-il de ' + A + ' ?' : 'On veut préparer <strong>' + (a + b) * m + unite + '</strong> en tout. Quelle quantité de ' + A + ' faut-il ?'), a * m,
      'Total des parts, valeur d’une part, puis nombre de parts de ' + A + '.', [{ m: 'Nombre de parts : ' + a + ' + ' + b + ' = ' + (a + b) }, { m: 'Une part : ' + (a + b) * m + ' ÷ ' + (a + b) + ' = ' + m + unite }, { m: A + ' : ' + a + ' × ' + m + ' = ' + a * m + unite }], 'pr-melange', '= ', u || A);
    return prQ(tete + ' ' + (personnes ? 'Il y a <strong>' + b * m + ' ' + B + '</strong>. Combien y a-t-il de membres en tout ?' : 'On utilise <strong>' + b * m + unite + '</strong> de ' + B + '. Quelle quantité de mélange obtient-on ?'), (a + b) * m,
      'Valeur d’une part, puis nombre total de parts.', [{ m: 'Une part : ' + b * m + ' ÷ ' + b + ' = ' + m + unite }, { m: 'Total : (' + a + ' + ' + b + ') × ' + m + ' = ' + (a + b) * m + unite }], 'pr-melange', '= ', u || 'membres');
  }
  const PR_2 = [prQuatrieme, prQuatrieme, prProbleme, prProbleme, prPartage, prMelange];

  /* ---------- niveau 3 : pourcentages ---------- */
  const PR_OBJETS = [['une console de jeux', 'console'], ['un casque audio', 'casque'], ['une paire de baskets', 'paire de baskets'], ['un vélo', 'vélo'], ['une veste', 'veste'], ['une trottinette', 'trottinette'], ['un sac à dos', 'sac à dos'], ['une enceinte', 'enceinte']];
  const PR_PART = [
    (p, N) => 'Dans un collège de <strong>' + N + ' élèves</strong>, <strong>' + p + ' %</strong> mangent à la cantine.', // [phrase, unité, question quantité]
    (p, N) => 'Une forêt de <strong>' + N + ' hectares</strong> est composée à <strong>' + p + ' %</strong> de chênes.',
    (p, N) => 'Un village compte <strong>' + N + ' habitants</strong>. <strong>' + p + ' %</strong> d’entre eux ont moins de 18 ans.',
    (p, N) => 'Un réservoir de <strong>' + N + ' L</strong> est rempli à <strong>' + p + ' %</strong>.'
  ];
  const PR_PART_Q = ['Combien d’élèves mangent à la cantine ?', 'Quelle surface est occupée par les chênes ?', 'Combien d’habitants ont moins de 18 ans ?', 'Quel volume d’eau contient-il ?'];
  const PR_PART_U = ['élèves', 'ha', 'habitants', 'L'];
  function prPourcentQuantite() {
    let p, N, i = rnd(0, 3);
    do { p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]); N = i === 1 ? rnd(4, 60) * 10 : i === 3 ? pick([40, 60, 80, 120, 150, 200, 250]) : rnd(12, 90) * 10; } while (!prOk(p * N / 100, i === 1 || i === 3 ? 1 : 0));
    return prQ(PR_PART[i](p, N) + ' ' + PR_PART_Q[i], p * N / 100, 'Calculer x % d’une quantité : x ÷ 100 × quantité.', [{ m: p + ' ÷ 100 × ' + N + ' = ' + prN(p * N / 100) }], 'pc-quantite', '= ', PR_PART_U[i]);
  }
  function prPrixFinal() {
    const [o] = pick(PR_OBJETS), baisse = Math.random() < 0.65; let P, p;
    do { P = pick([rnd(20, 99), rnd(10, 60) * 5, rnd(10, 50) * 10]); p = pick([5, 10, 15, 20, 25, 30, 40, 50]); } while (!prOk(P * p / 100, 2));
    const m = rr(P * p / 100), F = baisse ? P - m : P + m;
    const enonce = baisse ? 'Pendant les soldes, ' + o + ' qui coûtait <strong>' + prEu(P) + ' €</strong> bénéficie d’une réduction de <strong>' + p + ' %</strong>. Quel est son <strong>nouveau prix</strong> ?'
      : 'Le prix d’' + o.replace(/^une? /, (x) => (x === 'une ' ? 'une ' : 'un ')) + ' qui coûtait <strong>' + prEu(P) + ' €</strong> augmente de <strong>' + p + ' %</strong>. Quel est son <strong>nouveau prix</strong> ?';
    return prQ(enonce, F, 'On calcule d’abord le montant de la ' + (baisse ? 'réduction' : 'hausse') + ' (' + p + ' % du prix), puis on ' + (baisse ? 'le soustrait au' : 'l’ajoute au') + ' prix de départ.',
      [{ m: p + ' ÷ 100 × ' + prEu(P) + ' = ' + prEu(m) + ' €', c: baisse ? 'Montant de la réduction.' : 'Montant de la hausse.' }, { m: prEu(P) + (baisse ? ' ' + M + ' ' : ' + ') + prEu(m) + ' = ' + prEu(F) + ' €' }], 'pc-final', '= ', '€');
  }
  function prTotal() {
    const f = rnd(1, 3); let p, T;
    do { p = pick([5, 10, 15, 18, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80]); T = f === 1 ? pick([rnd(20, 99), rnd(10, 60) * 5]) : f === 2 ? rnd(30, 90) * 10 : rnd(6, 30); } while (!prOk(p * T / 100, f === 2 ? 0 : 2) || p * T / 100 < 1);
    const v = rr(p * T / 100), [o] = pick(PR_OBJETS);
    const enonce = f === 1 ? 'Le prix d’' + o.replace(/^une? /, (x) => x) + ' a baissé de <strong>' + prEu(v) + ' €</strong>, ce qui correspond à une baisse de <strong>' + p + ' %</strong>. Quel était son <strong>prix de départ</strong> ?'
      : f === 2 ? '<strong>' + v + ' élèves</strong> d’un collège sont externes, ce qui représente <strong>' + p + ' %</strong> des élèves. Combien d’élèves y a-t-il <strong>en tout</strong> dans ce collège ?'
        : 'Un randonneur a parcouru <strong>' + prN(v) + ' km</strong>, soit <strong>' + p + ' %</strong> de son parcours. Quelle est la <strong>longueur totale</strong> du parcours ?';
    const u = f === 1 ? '€' : f === 2 ? 'élèves' : 'km';
    return prQ(enonce, T, 'La quantité totale correspond à 100 %. On fait un tableau de proportionnalité et on utilise le produit en croix.',
      [{ m: (f === 1 ? prEu(v) : prN(v)) + ' ↔ ' + p + ' % et ? ↔ 100 %', c: 'Tableau de proportionnalité.' }, { m: '? = ' + (f === 1 ? prEu(v) : prN(v)) + ' × 100 ÷ ' + p + ' = ' + (f === 1 ? prEu(T) : T) + ' ' + u, c: 'Produit en croix.' }], 'pc-total', '= ', u);
  }
  function prDeterminer() {
    if (Math.random() < 0.5) { // part / total
      let N, p; do { N = pick([20, 25, 40, 50, 80, 120, 150, 200, 250, 300, 400, 500]); p = pick([5, 10, 12, 15, 20, 24, 25, 30, 35, 40, 45, 60, 64, 75, 80, 85]); } while (!Number.isInteger(p * N / 100));
      const n = p * N / 100, s = pick([['Sur les ' + N + ' spectateurs d’un concert, ' + n + ' sont venus en transports en commun.', 'des spectateurs sont venus en transports en commun'],
        ['Dans une classe de ' + (N <= 40 ? N : 25) + ' élèves…', ''], ['Sur ' + N + ' tickets de tombola vendus, ' + n + ' sont gagnants.', 'des tickets sont gagnants'],
        ['Un sondage a interrogé ' + N + ' personnes : ' + n + ' pratiquent un sport chaque semaine.', 'des personnes interrogées pratiquent un sport chaque semaine']].filter((x) => x[1]));
      return prQ(s[0] + ' Quel <strong>pourcentage</strong> ' + s[1] + ' ?', p, 'Pourcentage = quantité observée ÷ quantité totale × 100.', [{ m: n + ' ÷ ' + N + ' × 100 = ' + p + ' %' }], 'pc-determiner', '= ', '%');
    }
    let A, p; do { A = pick([20, 25, 40, 50, 60, 80, 120, 150, 200, 250, 400]); p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]); } while (!Number.isInteger(A * p / 100));
    const hausse = Math.random() < 0.6, B = hausse ? A + A * p / 100 : A - A * p / 100, ctx = pick([['Le nombre d’abonnés d’un club de sport', 'abonnés'], ['Le nombre de visiteurs d’un musée un dimanche', 'visiteurs'], ['Le nombre de livres empruntés au CDI en un mois', 'livres']]);
    return prQ(ctx[0] + ' est passé de <strong>' + A + '</strong> à <strong>' + B + '</strong>. Quel est le <strong>pourcentage ' + (hausse ? 'd’augmentation' : 'de baisse') + '</strong> ?', p,
      'On calcule ' + (hausse ? 'l’augmentation' : 'la baisse') + ', puis on la divise par la valeur de départ et on multiplie par 100.',
      [{ m: (hausse ? B + ' ' + M + ' ' + A : A + ' ' + M + ' ' + B) + ' = ' + Math.abs(B - A), c: hausse ? 'Augmentation.' : 'Baisse.' }, { m: Math.abs(B - A) + ' ÷ ' + A + ' × 100 = ' + p + ' %' }], 'pc-evolution', '= ', '%');
  }
  function prDeux() { // deux pourcentages à la suite
    let P, a, b; do { P = pick([rnd(4, 60) * 10, rnd(10, 99) * 5]); a = pick([10, 20, 25, 30, 50]); b = pick([10, 20, 25, 30]); } while (!prOk(P * (100 + a) / 100 * (100 - b) / 100, 2));
    const P1 = rr(P * (100 + a) / 100), F = rr(P1 * (100 - b) / 100), [o] = pick(PR_OBJETS);
    if (Math.random() < 0.5) return prQ('Le prix d’' + o.replace(/^une? /, (x) => x) + ' est de <strong>' + prEu(P) + ' €</strong>. Il augmente de <strong>' + a + ' %</strong>, puis le nouveau prix baisse de <strong>' + b + ' %</strong>. Quel est le <strong>prix final</strong> ?', F,
      'Le deuxième pourcentage s’applique sur le nouveau prix, pas sur le prix de départ.', [{ m: prEu(P) + ' + ' + a + ' ÷ 100 × ' + prEu(P) + ' = ' + prEu(P1) + ' €', c: 'Après la hausse.' }, { m: prEu(P1) + ' ' + M + ' ' + b + ' ÷ 100 × ' + prEu(P1) + ' = ' + prEu(F) + ' €', c: 'Après la baisse.' }], 'pc-deux', '= ', '€');
    const reel = Math.round(((100 + a) * (100 - b) / 100 - 100) * 100) / 100, annonce = Math.random() < 0.5 && reel !== a - b ? reel : a - b, vrai = annonce === reel;
    return qcmUniq('pc-deux-vf', 'Le prix d’' + o.replace(/^une? /, (x) => x) + ' est de <strong>' + prEu(P) + ' €</strong>. Il augmente de <strong>' + a + ' %</strong>, puis baisse de <strong>' + b + ' %</strong>. Le vendeur affirme : « Cela revient à ' + (annonce > 0 ? 'augmenter le prix de ' + prN(annonce) : annonce < 0 ? 'baisser le prix de ' + prN(-annonce) : 'ne pas changer le prix (0') + ' %' + (annonce === 0 ? ')' : '') + '. » A-t-il raison ?',
      vrai ? 'Oui' : 'Non', [vrai ? 'Non' : 'Oui'], 'Le deuxième pourcentage s’applique sur le nouveau prix : on ne peut pas simplement soustraire les pourcentages.',
      [{ m: 'Après la hausse : ' + prEu(P1) + ' € ; après la baisse : ' + prEu(F) + ' €.' }, { m: 'Évolution réelle : (' + prEu(F) + ' ' + M + ' ' + prEu(P) + ') ÷ ' + prEu(P) + ' × 100 = ' + (reel < 0 ? M : '') + prN(Math.abs(reel)) + ' %. ' + (vrai ? 'Il a raison.' : 'Il a tort.') }], 'Ta réponse :');
  }
  const PR_3 = [prPourcentQuantite, prPrixFinal, prPrixFinal, prTotal, prTotal, prDeterminer, prDeterminer, prDeux];

  /* =====================================================================
     NOTION DE FONCTION (3e) : vocabulaire, graphique, tableau, formule, programme de calcul, Scratch
     Situations de la vie courante volontairement différentes de celles du brevet blanc.
     ===================================================================== */
  const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qMul = (a, b) => Q(a.n * b.n, a.d * b.d), qNeg = (a) => Q(-a.n, a.d);
  const qEq = (a, b) => a.n === b.n && a.d === b.d;
  const qDecOk = (q) => { let d = q.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 && q.d <= 100; };
  // écriture d'un nombre rationnel : décimal (avec virgule) si demandé et possible, sinon fraction
  const qTxt = (q, dec) => (q.d === 1 ? num(q.n) : dec && qDecOk(q) ? dfmt(q.n / q.d) : fracRes(q));
  const qPar = (q, dec) => (q.n < 0 || (q.d !== 1 && !(dec && qDecOk(q))) ? P(qTxt(q, dec)) : qTxt(q, dec));  // dans un calcul
  const qPlain = (q, dec) => (q.d === 1 ? num(q.n) : dec && qDecOk(q) ? dfmt(q.n / q.d) : (q.n < 0 ? M : '') + Math.abs(q.n) + '/' + q.d); // texte simple (préfixe)
  const sgF = (a) => (a < 0 ? ' ' + M + ' ' + dfmt(-a) : ' + ' + dfmt(a));
  const nomF = () => pick(['f', 'g', 'h', 'k']);
  const listeEt = (arr) => (arr.length === 0 ? 'aucun antécédent' : arr.length === 1 ? arr[0] : arr.slice(0, -1).join(' ; ') + ' et ' + arr[arr.length - 1]);
  const tabFn = (f, xs, ys) => '</p><div class="tab-fn-zone"><table class="tab-fn"><tr><th><i>x</i></th>' + xs.map((x) => '<td>' + x + '</td>').join('') + '</tr><tr><th>' + f + '(<i>x</i>)</th>' + ys.map((y) => '<td>' + y + '</td>').join('') + '</tr></table></div><p class="txt">';
  const fnQ = (enonce, r, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', enonce: pt(enonce), reponse: r, prefixe: '= ', clavier: '-', cat, correction: { texte, lignes } }, opts || {});
  const fnQcm = (cat, ...args) => Object.assign({ cat }, qcmQ(...args));
  // QCM dont les propositions sont des textes : on retire les doublons, la bonne réponse reste la première
  const qcmUniq = (cat, enonce, bonne, autres, texte, lignes, question) => {
    const opts = [bonne]; autres.forEach((o) => { if (o != null && !opts.includes(o)) opts.push(o); });
    return fnQcm(cat, enonce, opts.slice(0, 4), 0, texte, lignes, question);
  };

  /* ---------- Courbes : une courbe lisse qui passe par des points du quadrillage ---------- */
  // Interpolation monotone (PCHIP) : entre deux points, la courbe ne dépasse jamais les valeurs des extrémités.
  function cheminLisse(pts, X, Y) {
    const n = pts.length, h = [], d = [], m = [];
    for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0]; d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let k = 1; k < n - 1; k++) {
      if (d[k - 1] * d[k] <= 0) m[k] = 0;
      else { const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1]; m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]); }
    }
    let s = 'M' + X(pts[0][0]).toFixed(1) + ' ' + Y(pts[0][1]).toFixed(1);
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], t = h[i] / 3;
      s += ' C' + X(x0 + t).toFixed(1) + ' ' + Y(y0 + m[i] * t).toFixed(1) + ' ' + X(x1 - t).toFixed(1) + ' ' + Y(y1 - m[i + 1] * t).toFixed(1) + ' ' + X(x1).toFixed(1) + ' ' + Y(y1).toFixed(1);
    }
    return s;
  }
  // o : { x0, x1, sx, y0, y1, sy, lx, ly (titres des axes), nom }
  function courbeSVG(pts, o) {
    const u = 24, cols = Math.round((o.x1 - o.x0) / o.sx), rows = Math.round((o.y1 - o.y0) / o.sy);
    const gL = 40, gT = o.ly ? 22 : 10, W = gL + cols * u + 16, H = gT + rows * u + (o.lx ? 34 : 22);
    const X = (x) => gL + (x - o.x0) / o.sx * u, Y = (y) => gT + (o.y1 - y) / o.sy * u;
    const ax = o.x0 <= 0 && o.x1 >= 0 ? 0 : o.x0, ay = o.y0 <= 0 && o.y1 >= 0 ? 0 : o.y0;
    const pasX = cols > 12 ? 2 : 1, pasY = rows > 12 ? 2 : 1;
    let s = '<svg class="graph fn-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Représentation graphique de la fonction ' + (o.nom || 'f') + '">';
    for (let i = 0; i <= cols; i++) s += '<line class="g-grille" x1="' + X(o.x0 + i * o.sx) + '" y1="' + Y(o.y0) + '" x2="' + X(o.x0 + i * o.sx) + '" y2="' + Y(o.y1) + '"/>';
    for (let j = 0; j <= rows; j++) s += '<line class="g-grille" x1="' + X(o.x0) + '" y1="' + Y(o.y0 + j * o.sy) + '" x2="' + X(o.x1) + '" y2="' + Y(o.y0 + j * o.sy) + '"/>';
    s += '<line class="g-axe" x1="' + X(o.x0) + '" y1="' + Y(ay) + '" x2="' + X(o.x1) + '" y2="' + Y(ay) + '"/><line class="g-axe" x1="' + X(ax) + '" y1="' + Y(o.y0) + '" x2="' + X(ax) + '" y2="' + Y(o.y1) + '"/>';
    for (let i = 0; i <= cols; i += pasX) { const x = rr(o.x0 + i * o.sx); if (x === ax && ay === 0 && ax === 0) continue; s += '<text x="' + X(x) + '" y="' + (Y(ay) + 14) + '" text-anchor="middle">' + dfmt(x) + '</text>'; }
    for (let j = 0; j <= rows; j += pasY) { const y = rr(o.y0 + j * o.sy); if (y === ay && ax === 0 && ay === 0) continue; s += '<text x="' + (X(ax) - 4) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + dfmt(y) + '</text>'; }
    if (ax === 0 && ay === 0) s += '<text x="' + (X(0) - 4) + '" y="' + (Y(0) + 14) + '" text-anchor="end">0</text>';
    if (o.lx) s += '<text class="g-titre" x="' + X(o.x1) + '" y="' + (H - 4) + '" text-anchor="end">' + o.lx + '</text>';
    if (o.ly) s += '<text class="g-titre" x="' + (X(ax) + 4) + '" y="14" text-anchor="start">' + o.ly + '</text>';
    s += '<path class="g-courbe" d="' + cheminLisse(pts, X, Y) + '"/>';
    return s + '</svg>';
  }
  // Valeurs entières qui montent et descendent (pas de palier), entre lo et hi
  function marche(n, lo, hi, depart) {
    for (let essai = 0; essai < 200; essai++) {
      let y = depart != null ? depart : rnd(lo, hi), dir = Math.random() < 0.5 ? 1 : -1, tours = 0, depuis = 0;
      const v = [y];
      for (let i = 1; i < n; i++) {
        if ((depuis >= 2 && Math.random() < 0.35) || y + dir > hi || y + dir < lo) { dir = -dir; tours++; depuis = 0; }
        const pas = Math.random() < 0.25 && y + 2 * dir <= hi && y + 2 * dir >= lo ? 2 : 1;
        y += pas * dir; depuis++; v.push(y);
      }
      if (tours >= 2 && new Set(v).size >= 4) return v;
    }
    return Array.from({ length: n }, (_, i) => lo + (i % 2));
  }
  // antécédents lisibles d'une valeur : aucun morceau de courbe ne doit la traverser entre deux points du quadrillage
  const lisible = (v, y) => v.every((a, i) => i === 0 || !(Math.min(a, v[i - 1]) < y && y < Math.max(a, v[i - 1])));
  const antecedents = (xs, v, y) => xs.filter((x, i) => v[i] === y);

  // Courbe « abstraite » : x de −5 à 5
  function courbeAbstraite() {
    const xs = Array.from({ length: 11 }, (_, i) => i - 5), v = marche(11, -4, 5);
    return { xs, v, svg: (nom) => courbeSVG(xs.map((x, i) => [x, v[i]]), { x0: -5, x1: 5, sx: 1, y0: -4, y1: 5, sy: 1, nom }) };
  }
  // Situations concrètes (aucune n'est celle du brevet blanc, du contrôle ou des fiches)
  const CONTEXTES = [
    { t: '<strong>Altitude</strong> (en m) d’une randonneuse selon la <strong>distance parcourue</strong> (en km).', lx: 'distance (km)', ly: 'altitude (m)',
      x0: 0, sx: 1, n: 11, sy: 100, lo: 4, hi: 11, ybase: 3, ux: 'km', uy: 'm', fx: (x) => x + ' km',
      img: (x) => 'Quelle est son altitude après <strong>' + x + ' km</strong> ?', ant: (y) => 'À quelle(s) distance(s) est-elle à <strong>' + y + ' m d’altitude</strong> ?',
      max: 'Quelle est l’altitude la plus haute atteinte pendant la randonnée ?', phr: (x, y) => 'Après ' + x + ' km, la randonneuse est à ' + y + ' m d’altitude.', pre: ['altitude = ', 'distance = '] },
    { t: '<strong>Nombre de visiteurs</strong> présents dans un musée selon l’<strong>heure</strong>.', lx: 'heure (h)', ly: 'visiteurs',
      x0: 9, sx: 1, n: 10, sy: 50, lo: 0, hi: 8, depart: 0, ux: 'h', uy: 'visiteurs', fx: (x) => x + ' h',
      img: (x) => 'Combien de visiteurs y a-t-il dans le musée à <strong>' + x + ' h</strong> ?', ant: (y) => 'À quelle(s) heure(s) y a-t-il <strong>' + y + ' visiteurs</strong> ?',
      max: 'Quel est le plus grand nombre de visiteurs présents en même temps ?', phr: (x, y) => 'À ' + x + ' h, il y a ' + y + ' visiteurs dans le musée.', pre: ['', 'heure : '] },
    { t: '<strong>Charge de la batterie</strong> (en %) d’un téléphone selon l’<strong>heure</strong>.', lx: 'heure (h)', ly: 'charge (%)',
      x0: 8, sx: 1, n: 13, sy: 10, lo: 2, hi: 10, ytop: 10, ux: 'h', uy: '%', fx: (x) => x + ' h',
      img: (x) => 'Quelle est la charge de la batterie à <strong>' + x + ' h</strong> ?', ant: (y) => 'À quelle(s) heure(s) la batterie est-elle chargée à <strong>' + y + ' %</strong> ?',
      max: 'Quelle est la charge la plus haute de la batterie sur cette période ?', phr: (x, y) => 'À ' + x + ' h, la batterie est chargée à ' + y + ' %.', pre: ['charge = ', 'heure : '] },
    { t: '<strong>Hauteur d’eau</strong> (en m) dans un port selon l’<strong>heure</strong> (marée).', lx: 'heure (h)', ly: 'hauteur d’eau (m)',
      x0: 0, sx: 2, n: 12, sy: 1, lo: 1, hi: 8, ux: 'h', uy: 'm', fx: (x) => x + ' h',
      img: (x) => 'Quelle est la hauteur d’eau à <strong>' + x + ' h</strong> ?', ant: (y) => 'À quelle(s) heure(s) la hauteur d’eau est-elle de <strong>' + y + ' m</strong> ?',
      max: 'Quelle est la hauteur d’eau maximale sur cette période ?', phr: (x, y) => 'À ' + x + ' h, la hauteur d’eau est de ' + y + ' m.', pre: ['hauteur = ', 'heure : '] },
    { t: '<strong>Fréquence cardiaque</strong> (en battements/min) d’une cycliste selon la <strong>durée</strong> de l’entraînement (en min).', lx: 'durée (min)', ly: 'battements/min',
      x0: 0, sx: 5, n: 11, sy: 10, lo: 7, hi: 15, ybase: 6, depart: 7, ux: 'min', uy: 'battements/min', fx: (x) => x + ' min',
      img: (x) => 'Quelle est sa fréquence cardiaque après <strong>' + x + ' min</strong> ?', ant: (y) => 'Après combien de temps est-elle à <strong>' + y + ' battements/min</strong> ?',
      max: 'Quelle est la fréquence cardiaque la plus élevée pendant l’entraînement ?', phr: (x, y) => 'Après ' + x + ' min, la cycliste est à ' + y + ' battements par minute.', pre: ['', 'durée : '] }
  ];
  function courbeContexte() {
    const c = pick(CONTEXTES), g = marche(c.n, c.lo, c.hi, c.depart), xs = Array.from({ length: c.n }, (_, i) => c.x0 + i * c.sx), v = g.map((k) => k * c.sy);
    const yb = (c.ybase || 0) * c.sy;
    const svg = courbeSVG(xs.map((x, i) => [x, v[i]]), { x0: c.x0, x1: xs[xs.length - 1], sx: c.sx, y0: yb, y1: (c.ytop != null ? c.ytop : c.hi + 1) * c.sy, sy: c.sy, lx: c.lx, ly: c.ly, nom: 'f' });
    return { c, xs, v, svg };
  }
  // Propositions pour « quels sont les antécédents de y ? »
  function propsAntecedents(xs, v, y, fmt) {
    const bons = antecedents(xs, v, y), F0 = (arr) => listeEt(arr.map(fmt)), opts = [];
    const voisins = bons.length ? bons.map((x) => xs[Math.min(xs.length - 1, xs.indexOf(x) + 1)]) : [];
    if (bons.length > 1) opts.push(F0(bons.slice(0, -1)), F0(bons.slice(1)));
    if (xs.includes(y)) opts.push(F0([v[xs.indexOf(y)]].filter(() => true)));     // confusion image / antécédent
    if (voisins.length) opts.push(F0([...new Set(voisins)].sort((a, b) => a - b)));
    const autre = xs.filter((x) => !bons.includes(x));
    opts.push(F0(bons.concat([pick(autre)]).sort((a, b) => a - b)), F0([pick(autre)]), F0([]));
    return { bonne: F0(bons), autres: shuffle(opts.filter((o) => o !== F0(bons))) };
  }

  const PHRASES_VRAIES = [(f, a, b) => b + ' est l’image de ' + a + ' par ' + f, (f, a, b) => a + ' a pour image ' + b + ' par ' + f,
    (f, a, b) => a + ' est un antécédent de ' + b + ' par ' + f, (f, a, b) => b + ' a pour antécédent ' + a + ' par ' + f];
  const nbVoc = () => (Math.random() < 0.3 ? dfmt(rndNZ(-80, 80) / 10) : num(rndNZ(-12, 15)));

  // ★ Vocabulaire et lecture graphique
  const FCT_1 = [
    () => { // phrase → égalité
      const f = nomF(); let a, b; do { a = nbVoc(); b = nbVoc(); } while (a === b);
      const ph = pick(PHRASES_VRAIES)(f, a, b);
      return qcmUniq('f-voc-egalite', 'On sait que : « <strong>' + ph + '</strong> ». Quelle égalité traduit cette phrase ?', f + '(' + a + ') = ' + b, [f + '(' + b + ') = ' + a, f + '(' + a + ') = ' + f + '(' + b + ')', f + ' × ' + a + ' = ' + b],
        'L’antécédent est le nombre de départ, il se met entre les parenthèses ; l’image est le résultat : ' + f + '(antécédent) = image.', [{ m: f + '(' + a + ') = ' + b, c: a + ' est l’antécédent, ' + b + ' est l’image.' }]);
    },
    () => { // égalité → phrase
      const f = nomF(); let a, b; do { a = nbVoc(); b = nbVoc(); } while (a === b);
      const fausses = [(f, a, b) => a + ' est l’image de ' + b + ' par ' + f, (f, a, b) => b + ' est un antécédent de ' + a + ' par ' + f, (f, a, b) => b + ' a pour image ' + a + ' par ' + f, (f, a, b) => a + ' a pour antécédent ' + b + ' par ' + f];
      return qcmUniq('f-voc-phrase', 'On sait que <strong>' + f + '(' + a + ') = ' + b + '</strong>. Quelle phrase est juste ?', pick(PHRASES_VRAIES)(f, a, b), shuffle(fausses).slice(0, 3).map((g) => g(f, a, b)),
        f + '(' + a + ') = ' + b + ' : le nombre de départ ' + a + ' est un antécédent de ' + b + ', et le résultat ' + b + ' est l’image de ' + a + '.', [{ m: f + '(' + a + ') = ' + b }]);
    },
    () => { // lire une image sur la courbe
      const C = courbeAbstraite(), f = nomF(), i = rnd(0, 10), x = C.xs[i], y = C.v[i];
      return fnQ('Voici la courbe représentative d’une fonction ' + f + '. Lis l’<strong>image de ' + num(x) + '</strong> par ' + f + '.</p>' + C.svg(f) + '<p class="txt">', Q(y),
        'Pour l’image de ' + num(x) + ' : on part de ' + num(x) + ' sur l’axe horizontal (abscisses), on monte ou on descend jusqu’à la courbe, puis on lit la valeur sur l’axe vertical (ordonnées).', [{ m: f + '(' + num(x) + ') = ' + num(y) }], 'f-gr-image', { prefixe: f + '(' + num(x) + ') = ' });
    },
    () => { // lire les antécédents sur la courbe (QCM)
      let C, y; do { C = courbeAbstraite(); y = rnd(-4, 5); } while (!lisible(C.v, y) || antecedents(C.xs, C.v, y).length === 0 || (antecedents(C.xs, C.v, y).length === 1 && Math.random() < 0.6));
      const f = nomF(), P0 = propsAntecedents(C.xs, C.v, y, num), bons = antecedents(C.xs, C.v, y);
      return qcmUniq('f-gr-antecedents', 'Voici la courbe représentative d’une fonction ' + f + '. Quels sont les <strong>antécédents de ' + num(y) + '</strong> par ' + f + ' ?</p>' + C.svg(f) + '<p class="txt">', P0.bonne, P0.autres,
        'Pour les antécédents de ' + num(y) + ' : on part de ' + num(y) + ' sur l’axe vertical, on trace la droite horizontale, et on lit l’abscisse de <strong>chaque</strong> point où elle coupe la courbe.', [{ m: bons.map((x) => f + '(' + num(x) + ') = ' + num(y)).join(' ; ') }]);
    },
    () => { // combien d'antécédents ?
      let C, y; do { C = courbeAbstraite(); y = rnd(-4, 5); } while (!lisible(C.v, y));
      const f = nomF(), bons = antecedents(C.xs, C.v, y);
      return fnQ('Voici la courbe représentative d’une fonction ' + f + '. <strong>Combien</strong> le nombre ' + num(y) + ' a-t-il d’antécédents par ' + f + ' ?</p>' + C.svg(f) + '<p class="txt">', Q(bons.length),
        'On trace la droite horizontale à la hauteur ' + num(y) + ' et on compte les points où elle coupe la courbe. Un nombre a une seule image, mais il peut avoir 0, 1 ou plusieurs antécédents.',
        [{ m: bons.length ? 'Antécédents : ' + bons.map(num).join(' ; ') : 'La droite ne coupe pas la courbe : aucun antécédent.' }], 'f-gr-nombre', { prefixe: 'Nombre d’antécédents : ', clavier: '' });
    },
    () => { // situation concrète : image
      const S = courbeContexte(), i = rnd(1, S.xs.length - 1), x = S.xs[i], y = S.v[i];
      return fnQ(S.c.t + ' ' + S.c.img(x) + '</p>' + S.svg + '<p class="txt">', Q(y), 'On part de ' + S.c.fx(x) + ' sur l’axe horizontal, on va jusqu’à la courbe, puis on lit la valeur sur l’axe vertical.',
        [{ m: 'f(' + x + ') = ' + y }, { m: S.c.phr(x, y) }], 'f-ctx-image', { prefixe: S.c.pre[0] || '= ', suffixe: S.c.uy, clavier: '' });
    },
    () => { // situation concrète : antécédents (QCM)
      let S, y, bons; do { S = courbeContexte(); y = pick(S.v); bons = antecedents(S.xs, S.v, y); } while (!lisible(S.v, y) || bons.length < 2 || bons.length > 3);
      const P0 = propsAntecedents(S.xs, S.v, y, S.c.fx);
      return qcmUniq('f-ctx-antecedents', S.c.t + ' ' + S.c.ant(y) + '</p>' + S.svg + '<p class="txt">', P0.bonne, P0.autres.map((o) => o.replace('aucun antécédent', 'jamais')),
        'On cherche les antécédents de ' + y + ' : on part de ' + y + ' sur l’axe vertical et on lit l’abscisse de chaque point de la courbe à cette hauteur.', bons.map((x) => ({ m: S.c.phr(x, y) })));
    },
    () => { // situation concrète : maximum
      const S = courbeContexte(), mx = Math.max(...S.v), x = S.xs[S.v.indexOf(mx)];
      return fnQ(S.c.t + ' ' + S.c.max + '</p>' + S.svg + '<p class="txt">', Q(mx), 'On cherche le point le plus haut de la courbe, puis on lit sa valeur sur l’axe vertical.',
        [{ m: S.c.phr(x, mx) }], 'f-ctx-max', { prefixe: S.c.pre[0] || '= ', suffixe: S.c.uy, clavier: '' });
    },
    () => { // situation concrète : interpréter f(a) = b
      const S = courbeContexte(), i = rnd(1, S.xs.length - 1), x = S.xs[i], y = S.v[i];
      const j = (i + rnd(2, S.xs.length - 2)) % S.xs.length, autreX = S.xs[j] === x ? S.xs[(j + 1) % S.xs.length] : S.xs[j];
      return qcmUniq('f-ctx-interpreter', S.c.t + ' On note f cette fonction. Que signifie l’égalité <strong>f(' + x + ') = ' + y + '</strong> ?', S.c.phr(x, y),
        [S.c.phr(y, x), S.c.phr(autreX, y), S.c.phr(x, y + S.c.sy)], 'Dans f(' + x + ') = ' + y + ', ' + x + ' est le nombre de départ (axe horizontal) et ' + y + ' son image (axe vertical).', [{ m: S.c.phr(x, y) }]);
    }
  ];

  /* ---------- Formules ---------- */
  // un nombre de départ : entier, décimal ou fraction ; X = écriture dans un calcul
  function valeurX(type) {
    if (type === 'frac') { const q = pick([Q(1, 2), Q(-1, 2), Q(3, 2), Q(-3, 2), Q(2, 3), Q(-2, 3), Q(1, 3), Q(1, 4), Q(-5, 2)]); return { q, dec: false }; }
    if (type === 'dec') { const q = pick([Q(1, 2), Q(-1, 2), Q(3, 2), Q(-3, 2), Q(5, 2), Q(-5, 2), Q(1, 5), Q(-6, 5)]); return { q, dec: true }; }
    return { q: Q(rndNZ(-7, 7)), dec: false };
  }
  // modèles de formules : e = écriture, f = calcul exact, s = remplacement de x par X
  const kx = (a, L) => (a === 1 ? '' : a === -1 ? M : num(a)) + (L || 'x');
  const kX = (a, X) => (a === 1 ? '' : a === -1 ? M : num(a) + ' × ') + X;
  const FORMULES = {
    aff: () => { const a = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]), b = rndNZ(-9, 9); return { e: kx(a) + sgF(b), f: (x) => qAdd(qMul(Q(a), x), Q(b)), s: (X) => kX(a, X) + sgF(b), a, b, aff: true }; },
    carre: () => { const a = pick([1, 1, 2, 3, -1]), c = rndNZ(-9, 9); return { e: kx(a, 'x²') + sgF(c), f: (x) => qAdd(qMul(Q(a), qMul(x, x)), Q(c)), s: (X) => kX(a, X + '²') + sgF(c) }; },
    prod: () => { const k = rndNZ(-6, 6); return { e: 'x(x' + sgF(k) + ')', f: (x) => qMul(x, qAdd(x, Q(k))), s: (X) => X + ' × (' + X + sgF(k) + ')' }; },
    deux: () => { let a, b; do { a = rndNZ(-6, 6); b = rndNZ(-6, 6); } while (a === b); return { e: '(x' + sgF(a) + ')(x' + sgF(b) + ')', f: (x) => qMul(qAdd(x, Q(a)), qAdd(x, Q(b))), s: (X) => '(' + X + sgF(a) + ') × (' + X + sgF(b) + ')' }; },
    trin: () => { const a = pick([2, 3, -2]), b = rndNZ(-5, 5), c = rndNZ(-9, 9); return { e: kx(a, 'x²') + (b < 0 ? ' ' + M + ' ' : ' + ') + kx(Math.abs(b)) + sgF(c), f: (x) => qAdd(qAdd(qMul(Q(a), qMul(x, x)), qMul(Q(b), x)), Q(c)), s: (X) => kX(a, X + '²') + (b < 0 ? ' ' + M + ' ' : ' + ') + kX(Math.abs(b), X) + sgF(c) }; }
  };
  const imageFormule = (nomsF, typeX) => {
    const f = nomF(), T = FORMULES[pick(nomsF)](), V = valeurX(typeX), X = qPar(V.q, V.dec), r = T.f(V.q), xp = qPlain(V.q, V.dec);
    return { f, T, V, X, r, xp };
  };
  const optsNombre = (r, dec) => ({ reponse: r, clavier: r.d === 1 ? '-' : dec && qDecOk(r) ? '-,' : '-/', irreductible: 'conseil', decimal: !!(dec && qDecOk(r) && r.d !== 1) });

  // tableau de valeurs
  function tableauFonction() {
    const xs = pick([[-3, -2, -1, 0, 1, 2, 3], [-4, -2, 0, 1, 3, 5, 8], [-2, -1.5, -1, 0, 0.5, 2, 4], [-6, -3, 0, 2, 4, 6, 9], [-1, 0, 1, 2, 3, 4, 5, 6]]);
    let v; do { const pool = shuffle(Array.from({ length: 13 }, (_, i) => i - 6)).slice(0, 5); v = xs.map(() => pick(pool)); } while (new Set(v).size > xs.length - 2 || new Set(v).size < 4);
    return { xs, v, html: (f) => tabFn(f, xs.map(dfmt), v.map(dfmt)) };
  }

  // ★★ Tableau de valeurs et formule
  const FCT_2 = [
    () => { // tableau : image
      const f = nomF(), T = tableauFonction(), i = rnd(0, T.xs.length - 1), x = T.xs[i], y = T.v[i];
      return fnQ('Voici un tableau de valeurs d’une fonction ' + f + '. Quelle est l’<strong>image de ' + dfmt(x) + '</strong> par ' + f + ' ?' + T.html(f), Q(y),
        'Dans un tableau de valeurs, les antécédents sont sur la 1re ligne et leurs images sur la 2e ligne, juste en dessous.', [{ m: f + '(' + dfmt(x) + ') = ' + num(y) }], 'f-tab-image', { prefixe: f + '(' + dfmt(x) + ') = ' });
    },
    () => { // tableau : antécédents (QCM)
      const f = nomF(); let T, y; do { T = tableauFonction(); y = pick(T.v); } while (antecedents(T.xs, T.v, y).length < 1 || (!T.xs.includes(y) && Math.random() < 0.6));
      const P0 = propsAntecedents(T.xs, T.v, y, dfmt), bons = antecedents(T.xs, T.v, y);
      return qcmUniq('f-tab-antecedents', 'Voici un tableau de valeurs d’une fonction ' + f + '. D’après ce tableau, quels sont les <strong>antécédents de ' + num(y) + '</strong> par ' + f + ' ?' + T.html(f), P0.bonne.replace('aucun antécédent', 'aucun'), P0.autres.map((o) => o.replace('aucun antécédent', 'aucun')),
        'On cherche ' + num(y) + ' sur la 2e ligne (les images), puis on lit les nombres au-dessus, sur la 1re ligne.', [{ m: bons.map((x) => f + '(' + dfmt(x) + ') = ' + num(y)).join(' ; ') }]);
    },
    () => { // l'erreur d'un élève : antécédent et image inversés ?
      const f = nomF(), juste = Math.random() < 0.4; let T, i, j;
      do { T = tableauFonction(); i = rnd(0, T.xs.length - 1); j = T.xs.indexOf(T.v[i]); } while (!juste && (j < 0 || T.v[j] === T.xs[i] || T.xs[i] === T.v[i]));
      const x = T.xs[i], y = T.v[i], [prenom, pr] = pick([['Noah', 'il'], ['Inaya', 'elle'], ['Yanis', 'il'], ['Maëlys', 'elle'], ['Rayan', 'il'], ['Sofia', 'elle']]);
      const ecrit = juste ? f + '(' + dfmt(x) + ') = ' + num(y) : f + '(' + num(y) + ') = ' + dfmt(x);
      return fnQcm('f-tab-erreur', 'Voici un tableau de valeurs d’une fonction ' + f + '.' + T.html(f) + prenom + ' lit ce tableau et écrit sur sa copie : « <strong>' + ecrit + '</strong> ». A-t-' + pr + ' raison ?', ['Oui', 'Non'], juste ? 0 : 1,
        'Dans le tableau, ' + num(y) + ' est sous ' + dfmt(x) + ' : ' + num(y) + ' est l’image de ' + dfmt(x) + ', donc ' + f + '(' + dfmt(x) + ') = ' + num(y) + '.' + (juste ? '' : ' En écrivant ' + ecrit + ', ' + prenom + ' a inversé l’antécédent et l’image : d’après le tableau, ' + f + '(' + num(y) + ') = ' + num(T.v[j]) + '.'),
        [{ m: f + '(' + dfmt(x) + ') = ' + num(y) }], 'Ta réponse :');
    },
    () => { // formule : image d'un entier
      const I = imageFormule(['aff', 'carre', 'prod', 'deux', 'trin'], 'ent');
      return fnQ('On considère la fonction ' + I.f + ' définie par <strong>' + I.f + '(x) = ' + I.T.e + '</strong>. Calcule l’<strong>image de ' + I.xp + '</strong>.', I.r,
        'On remplace x par ' + I.xp + ' dans l’expression' + (I.V.q.n < 0 ? ', en mettant ' + I.xp + ' entre parenthèses' : '') + '. Priorités : d’abord les puissances, puis × , puis + et ' + M + '.',
        [{ m: I.f + '(' + I.xp + ') = ' + I.T.s(I.X) }, { m: I.f + '(' + I.xp + ') = ' + qTxt(I.r) }], 'f-formule-image', Object.assign({ prefixe: I.f + '(' + I.xp + ') = ' }, optsNombre(I.r)));
    },
    () => { // formule : image d'une fraction ou d'un décimal
      const I = imageFormule(['aff', 'carre', 'prod'], pick(['frac', 'dec']));
      return fnQ('On considère la fonction ' + I.f + ' définie par <strong>' + I.f + '(x) = ' + I.T.e + '</strong>. Calcule <strong>' + I.f + '(' + qTxt(I.V.q, I.V.dec) + ')</strong>.', I.r,
        'On remplace x par ' + qTxt(I.V.q, I.V.dec) + ' entre parenthèses. ' + (I.V.dec ? 'Avec la calculatrice, on n’oublie pas les parenthèses.' : 'Rappel : ' + F('a', 'b') + ' × ' + F('c', 'd') + ' = ' + F('a × c', 'b × d') + '.'),
        [{ m: I.f + '(' + qTxt(I.V.q, I.V.dec) + ') = ' + I.T.s(I.X) }, { m: I.f + '(' + qTxt(I.V.q, I.V.dec) + ') = ' + qTxt(I.r, I.V.dec) }], 'f-formule-frac', Object.assign({ prefixe: I.f + '(' + I.xp + ') = ' }, optsNombre(I.r, I.V.dec)));
    },
    () => { // vrai ou faux avec une formule
      const f = nomF(), T = FORMULES[pick(['carre', 'prod', 'aff', 'deux'])](), a = rndNZ(-6, 6), r = T.f(Q(a)).n;
      const mode = rnd(0, 3); let b = r, vrai = true;
      if (mode === 1) { b = r + pick([-2, -1, 1, 2]); vrai = false; }
      if (mode === 2) { b = T.f(Q(-a)).n; vrai = b === r; }
      const ph = pick(PHRASES_VRAIES)(f, num(a), num(b)), X = a < 0 ? '(' + num(a) + ')' : num(a);
      return fnQcm('f-formule-vf', 'On considère la fonction ' + f + ' définie par <strong>' + f + '(x) = ' + T.e + '</strong>. Vrai ou faux : « <strong>' + ph + '</strong> » ?', ['Vrai', 'Faux'], vrai ? 0 : 1,
        'La phrase veut dire ' + f + '(' + num(a) + ') = ' + num(b) + '. On calcule ' + f + '(' + num(a) + ') pour vérifier.',
        [{ m: f + '(' + num(a) + ') = ' + T.s(X) + ' = ' + num(r) }, { m: vrai ? 'C’est vrai.' : num(r) + ' ≠ ' + num(b) + ' : c’est faux.' }], 'Ta réponse :');
    },
    () => { // associer un tableau à sa formule
      const cands = [], vus = new Set(), xs = [-2, -1, 0, 1, 2, 3];
      const ajoute = (e, fn) => { const key = xs.map(fn).join(','); if (!vus.has(key)) { vus.add(key); cands.push({ e, v: xs.map(fn) }); } };
      const a = pick([2, 3, 4]), b = rndNZ(-5, 5), c = rnd(1, 6);
      ajoute(kx(a) + sgF(b), (x) => a * x + b); ajoute(kx(b) + sgF(a), (x) => b * x + a); ajoute('x²' + sgF(c), (x) => x * x + c); ajoute(kx(a, 'x²') + sgF(b), (x) => a * x * x + b);
      ajoute('x' + sgF(c), (x) => x + c); ajoute(kx(-a) + sgF(b), (x) => -a * x + b); ajoute('x²', (x) => x * x);
      const bon = pick(cands.slice(0, 4)), autres = shuffle(cands.filter((k) => k !== bon)).slice(0, 3), f = nomF();
      return qcmUniq('f-tab-formule', 'Voici le tableau de valeurs d’une fonction ' + f + '. Quelle est l’expression de ' + f + '(x) ?' + tabFn(f, xs.map(num), bon.v.map(num)), f + '(x) = ' + bon.e, autres.map((k) => f + '(x) = ' + k.e),
        'On teste chaque expression avec les nombres du tableau : la bonne doit donner toutes les images.', [{ m: xs.slice(0, 3).map((x, i) => f + '(' + num(x) + ') = ' + num(bon.v[i])).join(' ; ') + ' …' }]);
    },
    () => { // antécédent par une fonction affine
      const f = nomF(), a = pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = rndNZ(-9, 9), x = Math.random() < 0.75 ? Q(rndNZ(-8, 8)) : Q(rndNZ(-9, 9), Math.abs(a)), c = qAdd(qMul(Q(a), x), Q(b));
      return fnQ('On considère la fonction ' + f + ' définie par <strong>' + f + '(x) = ' + kx(a) + sgF(b) + '</strong>. Calcule l’<strong>antécédent de ' + num(c.n) + '</strong> par ' + f + '.', x,
        'On cherche x tel que ' + f + '(x) = ' + num(c.n) + ' : on résout l’équation.', [{ m: kx(a) + sgF(b) + ' = ' + num(c.n) }, { m: kx(a) + ' = ' + num(c.n) + sgF(-b) }, { m: kx(a) + ' = ' + num(c.n - b) }, { m: 'x = ' + F(num(c.n - b), num(a)) + ' = ' + qTxt(x) }],
        'f-formule-antecedent', Object.assign({ prefixe: 'x = ' }, optsNombre(x)));
    },
    () => { // situation concrète avec une formule
      const S = pick([
        () => { const p = rnd(6, 12), b = rnd(3, 8), h = rnd(2, 6), ant = Math.random() < 0.5, tot = p * h + b;
          return { t: 'Une base nautique loue des kayaks. Le prix à payer (en €) pour <i>x</i> heures de location est <strong>P(x) = ' + p + 'x + ' + b + '</strong> (' + b + ' € de gilet, puis ' + p + ' € par heure).',
            q: ant ? 'Lina a payé <strong>' + tot + ' €</strong>. Combien d’heures a-t-elle loué son kayak ?' : 'Calcule <strong>P(' + h + ')</strong>, le prix pour ' + h + ' heures.', r: ant ? h : tot, pre: ant ? 'x = ' : 'P(' + h + ') = ', suf: ant ? 'h' : '€',
            l: ant ? [{ m: p + 'x + ' + b + ' = ' + tot }, { m: p + 'x = ' + (tot - b) }, { m: 'x = ' + (tot - b) + ' ÷ ' + p + ' = ' + h + ' h' }] : [{ m: 'P(' + h + ') = ' + p + ' × ' + h + ' + ' + b + ' = ' + tot + ' €' }], ant }; },
        () => { const c = pick([-10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 100]), ant = Math.random() < 0.4, fv = 1.8 * c + 32;
          return { t: 'Aux États-Unis, la température se mesure en degrés Fahrenheit (°F). Pour une température <i>x</i> en degrés Celsius, on a <strong>F(x) = 1,8x + 32</strong>.',
            q: ant ? 'À New York, il fait <strong>' + dfmt(fv) + ' °F</strong>. Quelle est la température en degrés Celsius ?' : 'Il fait <strong>' + num(c) + ' °C</strong> à Lyon. Calcule F(' + num(c) + ') pour avoir la température en °F.', r: ant ? c : fv, pre: ant ? 'x = ' : 'F(' + num(c) + ') = ', suf: ant ? '°C' : '°F',
            l: ant ? [{ m: '1,8x + 32 = ' + dfmt(fv) }, { m: '1,8x = ' + dfmt(rr(fv - 32)) }, { m: 'x = ' + dfmt(rr(fv - 32)) + ' ÷ 1,8 = ' + num(c) + ' °C' }] : [{ m: 'F(' + num(c) + ') = 1,8 × ' + (c < 0 ? '(' + num(c) + ')' : c) + ' + 32 = ' + dfmt(fv) + ' °F' }], ant }; },
        () => { const h0 = pick([20, 24, 30]), v = pick([1.5, 2, 2.5]), t = rnd(2, Math.floor(h0 / v) - 2), ant = Math.random() < 0.5, ht = rr(h0 - v * t);
          return { t: 'Une bougie de ' + h0 + ' cm se consume. Sa hauteur (en cm) au bout de <i>t</i> heures est <strong>h(t) = ' + h0 + ' ' + M + ' ' + dfmt(v) + 't</strong>.',
            q: ant ? 'Au bout de combien d’heures la bougie mesure-t-elle <strong>' + dfmt(ht) + ' cm</strong> ?' : 'Calcule <strong>h(' + t + ')</strong>, la hauteur de la bougie au bout de ' + t + ' heures.', r: ant ? t : ht, pre: ant ? 't = ' : 'h(' + t + ') = ', suf: ant ? 'h' : 'cm',
            l: ant ? [{ m: h0 + ' ' + M + ' ' + dfmt(v) + 't = ' + dfmt(ht) }, { m: dfmt(v) + 't = ' + h0 + ' ' + M + ' ' + dfmt(ht) + ' = ' + dfmt(rr(h0 - ht)) }, { m: 't = ' + dfmt(rr(h0 - ht)) + ' ÷ ' + dfmt(v) + ' = ' + t + ' h' }] : [{ m: 'h(' + t + ') = ' + h0 + ' ' + M + ' ' + dfmt(v) + ' × ' + t + ' = ' + dfmt(ht) + ' cm' }], ant }; },
        () => { const V0 = pick([600, 900, 1200, 1500]), d = pick([20, 25, 30, 50]), tmax = V0 / d, ant = Math.random() < 0.5, t = rnd(2, Math.floor(tmax) - 1);
          return { t: 'On vide une piscine gonflable. Le volume d’eau restant (en L) au bout de <i>x</i> minutes est <strong>V(x) = ' + V0 + ' ' + M + ' ' + d + 'x</strong>.',
            q: ant ? 'Au bout de combien de minutes la piscine est-elle <strong>vide</strong> ? (Cherche l’antécédent de 0.)' : 'Calcule <strong>V(' + t + ')</strong>, le volume restant au bout de ' + t + ' minutes.', r: ant ? tmax : V0 - d * t, pre: ant ? 'x = ' : 'V(' + t + ') = ', suf: ant ? 'min' : 'L',
            l: ant ? [{ m: V0 + ' ' + M + ' ' + d + 'x = 0' }, { m: d + 'x = ' + V0 }, { m: 'x = ' + V0 + ' ÷ ' + d + ' = ' + dfmt(tmax) + ' min' }] : [{ m: 'V(' + t + ') = ' + V0 + ' ' + M + ' ' + d + ' × ' + t + ' = ' + (V0 - d * t) + ' L' }], ant }; },
        () => { const k = pick([2, 3, 4]), c = rnd(2, 9), ant = false;
          return { t: 'On agrandit un carré de côté <i>x</i> cm en ajoutant ' + k + ' cm à chaque côté. L’aire (en cm²) du nouveau carré est <strong>A(x) = (x + ' + k + ')²</strong>.',
            q: 'Calcule <strong>A(' + c + ')</strong>.', r: (c + k) * (c + k), pre: 'A(' + c + ') = ', suf: 'cm²', l: [{ m: 'A(' + c + ') = (' + c + ' + ' + k + ')² = ' + (c + k) + '² = ' + (c + k) * (c + k) + ' cm²' }], ant }; }
      ])();
      return fnQ(S.t + ' ' + S.q, decQ(rr(S.r)), S.ant ? 'Chercher la durée (ou la température) qui donne ce résultat, c’est chercher un antécédent : on résout une équation.' : 'On remplace la lettre par la valeur dans la formule.', S.l,
        S.ant ? 'f-ctx-formule-ant' : 'f-ctx-formule', { prefixe: S.pre, suffixe: S.suf, clavier: '-,', decimal: true });
    },
    () => { // proportionnalité
      const a = pick([2, 3, 4, 5, 1.5, 2.5]), b = rnd(1, 9), c = rnd(1, 9);
      const bonne = dfmt(a) + 'x', autres = [dfmt(a) + 'x + ' + b, 'x² ', 'x + ' + c, dfmt(a) + 'x²'].map((e) => e.trim());
      return qcmUniq('f-proportionnalite', 'Parmi ces fonctions, laquelle modélise une <strong>situation de proportionnalité</strong> ?', 'f(x) = ' + bonne, shuffle(autres).slice(0, 3).map((e) => 'f(x) = ' + e),
        'Une situation de proportionnalité est représentée par une fonction de la forme f(x) = ax (sa courbe est une droite qui passe par l’origine).', [{ m: 'f(x) = ' + bonne + ' : on multiplie toujours par ' + dfmt(a) + '.' }]);
    }
  ];

  /* ---------- ★★★ Programmes de calcul et Scratch ---------- */
  // une étape : ['add', a] ['mul', k] ['sq'] ['subX'] ['addX'] ['mulX'] ['mulXp', b]
  const ETAPE_TXT = { add: (a) => (a < 0 ? 'Soustraire ' + (-a) : 'Ajouter ' + a), mul: (k) => 'Multiplier par ' + k, sq: () => 'Mettre au carré', subX: () => 'Soustraire le nombre de départ', addX: () => 'Ajouter le nombre de départ',
    mulX: () => 'Multiplier par le nombre de départ', mulXp: (b) => 'Multiplier par le nombre de départ ' + (b < 0 ? 'diminué de ' + (-b) : 'augmenté de ' + b) };
  const PROGS = [
    () => { const a = rndNZ(-9, 9), k = rnd(2, 6); return { et: [['add', a], ['mul', k]], e: k + '(x' + sgF(a) + ')', faux: [k + 'x' + sgF(a), 'x' + sgF(k * a), 'x' + sgF(a) + ' + ' + k], zero: true }; },
    () => { const k = rnd(2, 7), a = rndNZ(-9, 9); return { et: [['mul', k], ['add', a]], e: k + 'x' + sgF(a), faux: [k + '(x' + sgF(a) + ')', kx(a) + sgF(k), 'x' + sgF(k + a)], zero: true }; },
    () => { const a = rndNZ(-6, 6); return { et: [['add', a], ['sq']], e: '(x' + sgF(a) + ')²', faux: ['x²' + sgF(a), 'x' + sgF(a) + '²', 'x² + ' + a * a], zero: true }; },
    () => { const k = rnd(2, 5); return { et: [['sq'], ['mul', k], ['subX']], e: k + 'x² ' + M + ' x', faux: ['(' + k + 'x)² ' + M + ' x', k + 'x² ' + M + ' ' + k, k + '(x ' + M + ' x)²'] }; },
    () => { const k = rnd(2, 5), a = rndNZ(-9, 9); return { et: [['mul', k], ['add', a], ['mulX']], e: 'x(' + k + 'x' + sgF(a) + ')', faux: [k + 'x²' + sgF(a), '(' + k + 'x' + sgF(a) + ')²', 'x + ' + k + 'x' + sgF(a)] }; },
    () => { const a = rndNZ(-6, 6), b = rndNZ(-9, 9); return { et: [['add', a], ['mulX'], ['add', b]], e: 'x(x' + sgF(a) + ')' + sgF(b), faux: ['(x' + sgF(a) + ')(x' + sgF(b) + ')', 'x²' + sgF(a) + sgF(b), 'x(x' + sgF(a + b) + ')'] }; },
    () => { const a = rndNZ(-8, 8); return { et: [['add', a], ['mulX']], e: 'x(x' + sgF(a) + ')', faux: ['x²' + sgF(a), '(x' + sgF(a) + ')²', 'x + x' + sgF(a)], nul: a }; },
    () => { const a = rndNZ(-6, 6), k = rnd(2, 5); return { et: [['sq'], ['add', a], ['mul', k]], e: k + '(x²' + sgF(a) + ')', faux: [k + 'x²' + sgF(a), '(' + k + 'x)²' + sgF(a), k + '(x' + sgF(a) + ')²'] }; }
  ];
  // calcule le programme pour un nombre de départ x (rationnel), avec les lignes de calcul
  function executer(et, x, dec) {
    let r = x; const lignes = [];
    et.forEach(([op, k]) => {
      const R = r.n < 0 ? P(qTxt(r, dec)) : qTxt(r, dec), avant = r, Xn = x.n < 0 ? P(qTxt(x, dec)) : qTxt(x, dec);
      if (op === 'add') { r = qAdd(r, Q(k)); lignes.push(qTxt(avant, dec) + sgF(k) + ' = ' + qTxt(r, dec)); }
      else if (op === 'mul') { r = qMul(r, Q(k)); lignes.push(R + ' × ' + k + ' = ' + qTxt(r, dec)); }
      else if (op === 'sq') { r = qMul(r, r); lignes.push((avant.n < 0 || avant.d !== 1 ? P(qTxt(avant, dec)) : qTxt(avant, dec)) + '² = ' + qTxt(r, dec)); }
      else if (op === 'subX') { r = qAdd(r, qNeg(x)); lignes.push(qTxt(avant, dec) + ' ' + M + ' ' + Xn + ' = ' + qTxt(r, dec)); }
      else if (op === 'addX') { r = qAdd(r, x); lignes.push(qTxt(avant, dec) + ' + ' + Xn + ' = ' + qTxt(r, dec)); }
      else if (op === 'mulX') { r = qMul(r, x); lignes.push(R + ' × ' + Xn + ' = ' + qTxt(r, dec)); }
      else if (op === 'mulXp') { const s = qAdd(x, Q(k)); r = qMul(r, s); lignes.push(R + ' × ' + P(qTxt(x, dec) + sgF(k)) + ' = ' + R + ' × ' + (s.n < 0 ? P(qTxt(s, dec)) : qTxt(s, dec)) + ' = ' + qTxt(r, dec)); }
    });
    return { r, lignes: lignes.map((m) => ({ m })) };
  }
  const progHTML = (et) => '</p><p class="prog">Choisir un nombre<br>' + et.map(([op, k]) => ETAPE_TXT[op](k)).join('<br>') + '</p><p class="txt">';
  const fevaluer = (et, x) => executer(et, x).r;
  // script Scratch du programme (avec, éventuellement, un nombre à trouver)
  function scriptProg(et, trou) {
    const v = 'résultat', blocs = [sHat(), demander(), mettre('x', reponse()), mettre(v, sVar('x'))];
    et.forEach(([op, k], i) => {
      const T0 = (val) => (trou === i ? sTrou : sIn(val));
      if (op === 'add') blocs.push(k < 0 ? mettre(v, sOp(sVar(v), '-', T0(-k))) : ajouter(T0(k), v));
      else if (op === 'mul') blocs.push(mettre(v, sOp(sVar(v), '*', T0(k))));
      else if (op === 'sq') blocs.push(mettre(v, sOp(sVar(v), '*', sVar(v))));
      else if (op === 'subX') blocs.push(mettre(v, sOp(sVar(v), '-', sVar('x'))));
      else if (op === 'addX') blocs.push(mettre(v, sOp(sVar(v), '+', sVar('x'))));
      else if (op === 'mulX') blocs.push(mettre(v, sOp(sVar(v), '*', sVar('x'))));
      else if (op === 'mulXp') blocs.push(mettre(v, sOp(sVar(v), '*', sOp(sVar('x'), k < 0 ? '-' : '+', T0(Math.abs(k))))));
    });
    blocs.push(dire(sVar(v)));
    return script(blocs);
  }

  const FCT_3 = [
    () => { // calculer avec un programme : entier négatif, fraction ou décimal
      const Pg = pick(PROGS)(), f = nomF(), V = valeurX(pick(['ent', 'frac', 'dec', 'ent'])), x = V.q.d === 1 && V.q.n > 0 ? qNeg(V.q) : V.q, E = executer(Pg.et, x, V.dec);
      return fnQ('On considère le programme de calcul ci-dessous, associé à une fonction ' + f + '.' + progHTML(Pg.et) + 'Calcule <strong>' + f + '(' + qTxt(x, V.dec) + ')</strong>.', E.r,
        'On applique les étapes dans l’ordre au nombre ' + qTxt(x, V.dec) + (x.n < 0 ? ', en le mettant entre parenthèses quand c’est nécessaire' : '') + '.', E.lignes.concat([{ m: f + '(' + qTxt(x, V.dec) + ') = ' + qTxt(E.r, V.dec) }]),
        'f-prog-calcul', Object.assign({ prefixe: f + '(' + qPlain(x, V.dec) + ') = ' }, optsNombre(E.r, V.dec)));
    },
    () => { // expression g(x) (QCM)
      const Pg = pick(PROGS)(), f = nomF();
      return qcmUniq('f-prog-expression', 'On note x le nombre choisi au départ et ' + f + ' la fonction associée à ce programme de calcul. Quelle est l’expression de ' + f + '(x) ?' + progHTML(Pg.et), f + '(x) = ' + Pg.e, Pg.faux.map((e) => f + '(x) = ' + e),
        'On applique chaque étape à x. Les parenthèses sont indispensables quand on multiplie (ou qu’on met au carré) un résultat qui contient déjà une addition ou une soustraction.', [{ m: f + '(x) = ' + Pg.e }]);
    },
    () => { // « est-il vrai que … est un antécédent de … ? »
      const Pg = pick(PROGS)(), f = nomF(), x = rndNZ(-6, 7), r = fevaluer(Pg.et, Q(x)).n, faux = Math.random() < 0.5, piege = fevaluer(Pg.et, Q(-x)).n;
      const m = faux ? (piege !== r ? piege : r + pick([-3, -1, 1, 2])) : r, E = executer(Pg.et, Q(x));
      return fnQcm('f-prog-verifier', 'On considère le programme de calcul ci-dessous, associé à une fonction ' + f + '.' + progHTML(Pg.et) + 'Est-il vrai que <strong>' + num(x) + ' est un antécédent de ' + num(m) + '</strong> par ' + f + ' ?', ['Oui', 'Non'], m === r ? 0 : 1,
        'Il faut vérifier si ' + f + '(' + num(x) + ') = ' + num(m) + ' : on applique le programme au nombre ' + num(x) + '.', E.lignes.concat([{ m: f + '(' + num(x) + ') = ' + num(r) + (m === r ? ' : c’est vrai.' : ' ≠ ' + num(m) + ' : c’est faux.') }]), 'Ta réponse :');
    },
    () => { // quel nombre choisir au départ pour obtenir … ?
      const choix = rnd(1, 3);
      if (choix === 3) { // produit nul : deux nombres
        const Pg = PROGS[6](), a = Pg.nul, f = nomF(), opt = (u, v) => 'x = ' + num(u) + ' ou x = ' + num(v);
        return qcmUniq('f-prog-zero2', 'Avec ce programme de calcul, <strong>quel(s) nombre(s)</strong> faut-il choisir au départ pour obtenir <strong>0</strong> ?' + progHTML(Pg.et), opt(0, -a), [opt(0, a), opt(a, -a), 'x = ' + num(-a) + ' seulement'],
          'Le programme donne ' + f + '(x) = ' + Pg.e + '. Un produit est nul si l’un de ses facteurs est nul.', [{ m: Pg.e + ' = 0' }, { m: 'x = 0 ou x' + sgF(a) + ' = 0' }, { m: opt(0, -a) }]);
      }
      const Pg = PROGS[choix === 1 ? 0 : 1](), [[o1, v1], [o2, v2]] = Pg.et, x = Q(rndNZ(-8, 8)), cible = fevaluer(Pg.et, x).n, f = nomF();
      const lignes = choix === 1 ? [{ m: v2 + '(x' + sgF(v1) + ') = ' + num(cible) }, { m: 'x' + sgF(v1) + ' = ' + num(cible) + ' ÷ ' + v2 + ' = ' + num(cible / v2) }, { m: 'x = ' + num(x.n) }]
        : [{ m: v1 + 'x' + sgF(v2) + ' = ' + num(cible) }, { m: v1 + 'x = ' + num(cible - v2) }, { m: 'x = ' + num(cible - v2) + ' ÷ ' + v1 + ' = ' + num(x.n) }];
      return fnQ('Avec ce programme de calcul, <strong>quel nombre</strong> faut-il choisir au départ pour obtenir <strong>' + num(cible) + '</strong> ?' + progHTML(Pg.et), x,
        'On peut « remonter » le programme en faisant les opérations inverses, ou résoudre l’équation ' + f + '(x) = ' + num(cible) + ' avec ' + f + '(x) = ' + Pg.e + '.', lignes, 'f-prog-depart', { prefixe: 'Nombre de départ : ' });
    },
    () => { // Scratch : compléter le script
      let Pg, idx; do { Pg = pick(PROGS)(); idx = Pg.et.findIndex(([op]) => ['add', 'mul', 'mulXp'].includes(op)); } while (idx < 0);
      const k = Math.abs(Pg.et[idx][1]);
      return fnQ('Ce script doit calculer le résultat du programme de calcul ci-dessous. <strong>Quel nombre faut-il écrire à la place des pointillés ?</strong>' + progHTML(Pg.et).replace('<p class="txt">', '') + '<div class="sb-zone">' + scriptProg(Pg.et, idx) + '</div><p class="txt">', Q(k),
        'Chaque étape du programme correspond à un bloc du script, dans le même ordre. Dans Scratch, * veut dire « multiplier ».', [{ m: 'Étape ' + (idx + 1) + ' : ' + ETAPE_TXT[Pg.et[idx][0]](Pg.et[idx][1]) }], 'f-scratch-trou', { prefixe: '… = ', clavier: '' });
    },
    () => { // Scratch : quelle fonction le script calcule-t-il ? (QCM)
      const Pg = pick(PROGS)(), f = nomF();
      return qcmUniq('f-scratch-expression', 'On tape un nombre x. Ce script calcule l’image de x par une fonction ' + f + '. Quelle est l’expression de ' + f + '(x) ?</p><div class="sb-zone">' + scriptProg(Pg.et) + '</div><p class="txt">', f + '(x) = ' + Pg.e, Pg.faux.map((e) => f + '(x) = ' + e),
        'On suit le script : la variable « résultat » part de x, puis chaque bloc la transforme. Dans Scratch, * veut dire « multiplier ».', [{ m: 'x → ' + Pg.et.map(([op, k]) => ETAPE_TXT[op](k).toLowerCase()).join(' → ') }, { m: f + '(x) = ' + Pg.e }]);
    }
  ];


  /* ---------- Arithmétique (3e) : nombres entiers uniquement ---------- */
  const estPremA = (n) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
  const facteursA = (n) => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
  const decompTxt = (n) => facteursA(n).join(' × ');
  const diviseursA = (n) => { const d = []; for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k); return d; };
  const pgcdA = (a, b) => (b ? pgcdA(b, a % b) : a), ppcmA = (a, b) => a / pgcdA(a, b) * b;
  const nbA = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');     // 7 650
  const entQ = (enonce, r, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', enonce: pt(enonce), reponse: Q(r), prefixe: '= ', clavier: '', cat, correction: { texte, lignes } }, opts || {});
  const qcmA = (cat, ...args) => Object.assign({ cat }, qcmQ(...args));

  const ARITH_1 = [
    () => { // division euclidienne : quotient ou reste
      const b = rnd(7, 25), q = rnd(8, 60), r = rnd(0, b - 1), a = b * q + r, quoi = pick(['quotient', 'reste']);
      return entQ('On effectue la division euclidienne de <strong>' + a + '</strong> par <strong>' + b + '</strong>. Quel est le <strong>' + quoi + '</strong> ?', quoi === 'quotient' ? q : r,
        'Division euclidienne : a = b × q + r, avec r &lt; b.', [{ m: a + ' = ' + b + ' × ' + q + ' + ' + r, c: r + ' &lt; ' + b }, { m: 'quotient ' + q + ', reste ' + r }], 'ar-euclide-' + quoi, { prefixe: quoi.charAt(0).toUpperCase() + quoi.slice(1) + ' = ' });
    },
    () => { // divisible ?
      const b = rnd(3, 15), oui = Math.random() < 0.5, a = b * rnd(9, 80) + (oui ? 0 : rnd(1, b - 1)), q = Math.floor(a / b), r = a % b;
      return qcmA('ar-divisible', '<strong>' + a + '</strong> est-il divisible par <strong>' + b + '</strong> ?', ['Oui', 'Non'], r === 0 ? 0 : 1,
        'a est divisible par b si le reste de la division euclidienne de a par b est 0.', [{ m: a + ' = ' + b + ' × ' + q + ' + ' + r }, { m: r === 0 ? 'Reste 0 : ' + a + ' est divisible par ' + b + ' (c’est un multiple de ' + b + ').' : 'Reste ' + r + ' : ' + a + ' n’est pas divisible par ' + b + '.' }], 'Choisis :');
    },
    () => { // multiples de n (QCM comme le contrôle)
      const n = pick([6, 8, 9, 12, 15, 18]), m = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 3).sort((x, y) => x - y).map((k) => n * k), dv = diviseursA(n).filter((d) => d > 1 && d < n), d3 = shuffle(dv.slice()).slice(0, 3).sort((x, y) => x - y);
      const mix = [dv[0], n, 2 * n];
      const opts = [m.join(' ; '), d3.join(' ; '), mix.join(' ; ')];
      return qcmA('ar-multiples', 'Parmi les listes suivantes, laquelle ne contient que des <strong>multiples de ' + n + '</strong> ?', opts, 0, 'Un multiple de ' + n + ' est dans la table de ' + n + ' : ' + n + ' × 1, ' + n + ' × 2, …',
        [{ m: m.map((x) => x + ' = ' + n + ' × ' + x / n).join(' ; ') }, { m: dv[0] + ' est un diviseur de ' + n + ', pas un multiple.' }], 'Choisis :');
    },
    () => { // trois diviseurs (QCM comme les exercices bilan)
      const n = pick([84, 60, 72, 90, 96, 126, 150]), dv = diviseursA(n).filter((d) => d > 1 && d < n), bons = shuffle(dv.slice()).slice(0, 3).sort((x, y) => x - y);
      let faux; do { faux = [pick(dv), rnd(5, 13), pick(dv)].sort((x, y) => x - y); } while (faux.every((d) => n % d === 0) || new Set(faux).size < 3);
      return qcmA('ar-diviseurs', 'Cite trois <strong>diviseurs de ' + n + '</strong>.', [bons.join(' ; '), [n, 2 * n, 3 * n].join(' ; '), faux.join(' ; ')], 0, 'Un diviseur de ' + n + ' divise ' + n + ' sans reste ; ' + n + ', ' + 2 * n + ', ' + 3 * n + ' sont des multiples.',
        [{ m: bons.map((d) => n + ' = ' + d + ' × ' + n / d).join(' ; ') }], 'Choisis :');
    },
    () => { // critères de divisibilité
      const d = pick([2, 3, 5, 9]), regle = { 2: 'il est pair (chiffre des unités 0, 2, 4, 6 ou 8)', 3: 'la somme de ses chiffres est divisible par 3', 5: 'son chiffre des unités est 0 ou 5', 9: 'la somme de ses chiffres est divisible par 9' }[d];
      const bon = d * rnd(15, 110); let opts = [bon];
      while (opts.length < 4) { const x = rnd(100, 999); if (x % d !== 0 && !opts.includes(x)) opts.push(x); }
      const sc = (x) => String(x).split('').reduce((a, c) => a + +c, 0);
      return qcmA('ar-critere-' + d, 'Lequel de ces nombres est <strong>divisible par ' + d + '</strong> ?', opts.map(String), 0, 'Un nombre est divisible par ' + d + ' si ' + regle + '.',
        [{ m: d === 3 || d === 9 ? bon + ' : ' + String(bon).split('').join(' + ') + ' = ' + sc(bon) : bon + ' : chiffre des unités ' + (bon % 10) }], 'Choisis :');
    },
    () => { // nombre de diviseurs
      const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 45, 48, 50, 60, 72, 84, 100]), dv = diviseursA(n);
      return entQ('Combien le nombre <strong>' + n + '</strong> a-t-il de <strong>diviseurs</strong> (en comptant 1 et ' + n + ') ?', dv.length,
        'On cherche les diviseurs deux par deux : ' + n + ' = 1 × ' + n + ', …', [{ m: 'Diviseurs de ' + n + ' : ' + dv.join(' ; ') }, { m: dv.length + ' diviseurs' }], 'ar-nb-diviseurs', { prefixe: '', suffixe: 'diviseurs' });
    }
  ];
  const COMPOSES = [91, 119, 133, 143, 161, 187, 203, 209, 217, 221, 247, 253, 259, 287, 289, 299, 301, 323, 341, 361, 377, 391, 403, 407, 423, 437, 451, 469, 481, 493, 511, 517, 529, 533, 551, 559, 589];
  const ARITH_2 = [
    () => { // premier ou non
      let n; const prem = Math.random() < 0.45; if (prem) { do { n = rnd(53, 500); } while (!estPremA(n)); } else n = pick(COMPOSES);
      const dv = diviseursA(n).filter((d) => d > 1 && d < n), lim = Math.floor(Math.sqrt(n));
      return qcmA('ar-premier', '<strong>' + n + '</strong> est-il un nombre premier ?', ['Oui', 'Non'], prem ? 0 : 1, 'Un nombre premier n’a que deux diviseurs : 1 et lui-même. Pour prouver qu’il n’est pas premier, il suffit de lui trouver un autre diviseur.',
        [{ m: prem ? 'Aucun nombre premier jusqu’à ' + lim + ' ne divise ' + n + ' : ' + n + ' est premier.' : n + ' = ' + dv[0] + ' × ' + n / dv[0] + ' : ' + n + ' n’est pas premier.' }], 'Choisis :');
    },
    () => { // lequel est premier ?
      const p = pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61]), autres = shuffle([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 25, 35, 45, 15]).slice(0, 3);
      return qcmA('ar-lequel-premier', 'Lequel de ces nombres est <strong>premier</strong> ?', [p].concat(autres).map(String), 0, 'Il faut connaître par cœur les nombres premiers : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61.',
        autres.map((x) => ({ m: x + ' = ' + facteursA(x)[0] + ' × ' + x / facteursA(x)[0] })), 'Choisis :');
    },
    () => { // décomposition (QCM comme le contrôle)
      let f, n; do { f = []; const k = rnd(3, 5); for (let i = 0; i < k; i++) f.push(pick([2, 2, 3, 3, 5, 5, 7, 11, 13])); f.sort((a, b) => a - b); n = f.reduce((a, b) => a * b, 1); } while (n < 60 || n > 2000 || new Set(f).size < 2);
      const bon = f.join(' × ');
      const i = f.findIndex((x, j) => j < f.length - 1), compo = [f[i] * f[i + 1]].concat(f.filter((_, j) => j !== i && j !== i + 1)).sort((a, b) => b - a).join(' × '); // un facteur non premier
      const manque = f.slice(1).join(' × ');                                                                 // produit trop petit
      const autre = f.map((x, j) => (j === f.length - 1 ? (x === 2 ? 3 : 2) : x)).join(' × ');               // un facteur changé
      const opts = [...new Set([bon, compo, manque, autre])];
      return qcmA('ar-decomposition', 'Quelle est la <strong>décomposition en produit de facteurs premiers</strong> de <strong>' + nbA(n) + '</strong> ?', opts, 0,
        'Tous les facteurs doivent être premiers, et leur produit doit redonner ' + n + '. On divise par 2 tant que c’est possible, puis par 3, par 5…', [{ m: nbA(n) + ' = ' + bon }], 'Choisis :');
    },
    () => { // fraction irréductible en décomposant
      let a, b, k; do { k = pick([6, 9, 10, 12, 14, 15, 18, 21, 24, 30, 36, 42, 45]); a = rnd(2, 13); b = rnd(2, 13); } while (a === b || pgcdA(a, b) !== 1);
      const N = a * k, D = b * k;
      return { type: 'nombre', enonce: pt('Rends la fraction ' + F(nbA(N), nbA(D)) + ' <strong>irréductible</strong>, en décomposant le numérateur et le dénominateur en produit de facteurs premiers.'), reponse: Q(a, b), prefixe: '= ', clavier: '/', irreductible: true, cat: 'ar-fraction',
        correction: { texte: 'On décompose, puis on simplifie par les facteurs communs.', lignes: [{ m: N + ' = ' + decompTxt(N) }, { m: D + ' = ' + decompTxt(D) }, { m: F(N, D) + ' = ' + F(decompTxt(N), decompTxt(D)) + ' = ' + F(a, b), c: 'Facteurs communs : ' + decompTxt(k) + ' (= ' + k + ').' }] } };
    },
    () => { // proportion
      const [quoi, a0, b0, x, y] = pick([['garçons', 'garçons', 'filles', 210, 250], ['bonbons rouges', 'bonbons rouges', 'bonbons verts', 230, 120]]);
      const a = x + 10 * rnd(-6, 6), b = y + 10 * rnd(-6, 6), T = a + b;
      return { type: 'nombre', enonce: pt('Il y a ' + a + ' ' + a0 + ' et ' + b + ' ' + b0 + '. Quelle est la <strong>proportion de ' + quoi + '</strong> ? (fraction)'), reponse: Q(a, T), prefixe: '= ', clavier: '/', irreductible: 'conseil', cat: 'ar-proportion',
        correction: { texte: 'Proportion = effectif concerné ÷ effectif total.', lignes: [{ m: 'Total : ' + a + ' + ' + b + ' = ' + T }, { m: F(a, T) + (Q(a, T).d !== T ? ' = ' + F(Q(a, T).n, Q(a, T).d) : '') }] } };
    }
  ];
  // ★★★ PGCD et PPCM (calculatrice autorisée : la correction donne directement le résultat)
  const CALC = ' <em>(calculatrice autorisée)</em>';
  const ARITH_3 = [
    () => { // PGCD : paquets identiques
      const [qui, obj, it1, it2, disp, veut, peut] = pick([['Un pâtissier', 'tartelettes identiques', 'morceaux de pommes', 'framboises', 'dispose', 'Il veut', 'Peut-il'], ['Un couple', 'sachets identiques', 'dragées roses', 'dragées blanches', 'dispose', 'Il veut', 'Peut-il'],
        ['Une confiseuse', 'paquets de biscuits identiques', 'biscuits au chocolat', 'biscuits à la vanille', 'dispose', 'Elle veut', 'Peut-elle'], ['Deux mariés', 'paniers identiques', 'dragées au chocolat', 'dragées aux amandes', 'disposent', 'Ils veulent', 'Peuvent-ils']]);
      let g, m, n; do { g = rnd(9, 60); m = rnd(4, 15); n = rnd(4, 15); } while (m === n || pgcdA(m, n) !== 1 || g * Math.max(m, n) > 1000);
      const a = g * m, b = g * n, sujet = qui + ' ' + disp + ' de ' + a + ' ' + it1 + ' et de ' + b + ' ' + it2 + '. ' + veut + ' faire le maximum de ' + obj + ', en utilisant tout. ';
      const k = pick(['max', 'compo', 'peut']);
      if (k === 'max') return entQ(sujet + '<strong>Combien ' + peut.toLowerCase().replace('-', ' ').replace(/^peut (il|elle)$/, 'peut-$1').replace(/^peuvent ils$/, 'peuvent-ils') + ' en faire au maximum ?</strong>' + CALC, g, 'On cherche le plus grand nombre qui divise ' + a + ' et ' + b + ' : c’est le PGCD.', [{ m: 'PGCD(' + a + ' ; ' + b + ') = ' + g, c: 'À la calculatrice.' }, { m: g + ' au maximum' }], 'ar-pgcd-max');
      if (k === 'compo') { const lequel = Math.random() < 0.5; return entQ(sujet + 'Avec le nombre maximal, <strong>combien de ' + (lequel ? it1 : it2) + ' y aura-t-il dans chacun ?</strong>' + CALC, lequel ? m : n, 'On calcule d’abord le PGCD, puis on divise.', [{ m: 'PGCD(' + a + ' ; ' + b + ') = ' + g }, { m: (lequel ? a : b) + ' ÷ ' + g + ' = ' + (lequel ? m : n) }], 'ar-pgcd-compo'); }
      const divs = diviseursA(g).filter((d) => d > 2 && d < g), ok = divs.length && Math.random() < 0.5, X = ok ? pick(divs) : (() => { let x; do { x = rnd(4, 30); } while (a % x === 0 && b % x === 0); return x; })();
      return qcmA('ar-pgcd-peut', sujet + '<strong>' + peut + ' en faire ' + X + ' ?</strong>', ['Oui', 'Non'], a % X === 0 && b % X === 0 ? 0 : 1, 'Il faut que ' + X + ' divise à la fois ' + a + ' et ' + b + '.',
        [{ m: a + ' ÷ ' + X + ' = ' + (a % X ? dv(a / X) : a / X) + ' ; ' + b + ' ÷ ' + X + ' = ' + (b % X ? dv(b / X) : b / X) }, { m: a % X === 0 && b % X === 0 ? 'Les deux divisions tombent juste : oui.' : 'Une division ne tombe pas juste : non.' }], 'Choisis :');
    },
    () => { // PPCM : se retrouver en même temps
      const ctx = pick([
        { t: (p, q) => 'Deux bus partent ensemble du terminus à 7 h. Le bus A part toutes les ' + p + ' min et le bus B toutes les ' + q + ' min.', u: 'min', P: [[36, 24], [20, 30], [15, 25], [12, 18], [40, 30], [45, 30]], fin: (L) => { const h = 7 * 60 + L; return 'soit à ' + Math.floor(h / 60) + ' h ' + String(h % 60).padStart(2, '0'); } },
        { t: (p, q) => 'Deux bateaux partent ensemble de Marseille le 1er mars. L’un part tous les ' + p + ' jours, l’autre tous les ' + q + ' jours.', u: 'jours', P: [[8, 12], [6, 14], [10, 15], [6, 10], [9, 12], [4, 14]], fin: (L) => { const d = new Date(2027, 2, 1 + L); return 'soit le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); } },
        { t: (p, q) => 'Deux satellites tournent autour d’une planète : l’un fait un tour en ' + p + ' h, l’autre en ' + q + ' h. Ils sont alignés avec la planète en ce moment.', u: 'h', P: [[42, 86], [12, 18], [16, 24], [30, 45], [28, 42]], fin: (L) => 'soit ' + Math.floor(L / 24) + ' jours et ' + (L % 24) + ' h' },
        { t: (p, q) => 'Deux élèves commencent en même temps un circuit d’entraînement : un tour dure ' + p + ' s pour l’élève A et ' + q + ' s pour l’élève B.', u: 's', P: [[280, 350], [120, 180], [150, 200], [90, 120], [240, 300]], fin: (L) => 'soit ' + Math.floor(L / 60) + ' min ' + (L % 60) + ' s' }
      ]);
      const [p, q] = shuffle(pick(ctx.P).slice()), L = ppcmA(p, q);
      return entQ(ctx.t(p, q) + ' <strong>Au bout de combien de temps (en ' + ctx.u + ') se retrouveront-ils ensemble pour la première fois ?</strong>' + CALC, L,
        'Répétitions, périodicité : on utilise le PPCM.', [{ m: 'PPCM(' + p + ' ; ' + q + ') = ' + L, c: 'À la calculatrice.' }, { m: L + ' ' + ctx.u + ', ' + ctx.fin(L) }], 'ar-ppcm', { suffixe: ctx.u, prefixe: '' });
    }
  ];

  /* ---------- Trigonométrie (3e) : triangle rectangle en R, angle étudié en V, troisième sommet W.
     Côté adjacent à l'angle = [RV], côté opposé = [RW], hypoténuse = [VW]. ---------- */
  const NOMS_TRIGO = [['A', 'B', 'C'], ['V', 'O', 'L'], ['P', 'G', 'R'], ['E', 'F', 'G'], ['D', 'C', 'H'], ['R', 'S', 'T'], ['K', 'L', 'M'], ['I', 'J', 'K']];
  const angTxt = (n) => n.W + n.V + '̂' + n.R;          // « WV̂R »
  const seg = (a, b) => '[' + a + b + ']';
  function figTrigo(n, adj, opp, lab) {
    const r = Math.max(0.6, Math.min(1.7, opp / adj)), th = Math.random() * Math.PI * 2; // figure à main levée : pas de triangle trop étroit
    const pts = { R: [0, 0], V: [Math.cos(th), Math.sin(th)], W: [-r * Math.sin(th), r * Math.cos(th)] };
    const xs = Object.values(pts).map((p) => p[0]), ys = Object.values(pts).map((p) => p[1]), Wf = 300, Hf = 210, pad = 46;
    const sc = Math.min((Wf - 2 * pad - 30) / (Math.max(...xs) - Math.min(...xs) || 1), (Hf - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
    const ox = (Wf - (Math.max(...xs) - Math.min(...xs)) * sc) / 2 - Math.min(...xs) * sc, oy = (Hf - (Math.max(...ys) - Math.min(...ys)) * sc) / 2 - Math.min(...ys) * sc;
    const P = {}; for (const k in pts) P[k] = [pts[k][0] * sc + ox, pts[k][1] * sc + oy];
    const G = [(P.R[0] + P.V[0] + P.W[0]) / 3, (P.R[1] + P.V[1] + P.W[1]) / 3];
    const dehors = (x, y, d) => { const dx = x - G[0], dy = y - G[1], m = Math.hypot(dx, dy) || 1; return [x + dx / m * d, y + dy / m * d]; };
    const f = (p) => p.map((v) => v.toFixed(1)).join(',');
    let svg = '<svg class="fig" viewBox="0 0 ' + Wf + ' ' + Hf + '" role="img" aria-label="Triangle ' + n.R + n.V + n.W + ' rectangle en ' + n.R + '"><polygon points="' + [P.R, P.V, P.W].map(f).join(' ') + '" class="fig-tri"/>';
    const u = (a, b) => { const d = [P[b][0] - P[a][0], P[b][1] - P[a][1]], m = Math.hypot(...d); return [d[0] / m, d[1] / m]; };
    const u1 = u('R', 'V'), u2 = u('R', 'W'), c = 11;
    svg += '<polyline points="' + f([P.R[0] + u1[0] * c, P.R[1] + u1[1] * c]) + ' ' + f([P.R[0] + (u1[0] + u2[0]) * c, P.R[1] + (u1[1] + u2[1]) * c]) + ' ' + f([P.R[0] + u2[0] * c, P.R[1] + u2[1] * c]) + '" class="fig-angle"/>';
    // arc de l'angle étudié en V
    const a1 = u('V', 'R'), a2 = u('V', 'W'), ra = 24, d1 = [P.V[0] + a1[0] * ra, P.V[1] + a1[1] * ra], d2 = [P.V[0] + a2[0] * ra, P.V[1] + a2[1] * ra];
    const sweep = (a1[0] * a2[1] - a1[1] * a2[0]) > 0 ? 1 : 0;
    svg += '<path d="M' + f(d1) + ' A' + ra + ' ' + ra + ' 0 0 ' + sweep + ' ' + f(d2) + '" class="fig-arc"/>';
    if (lab.angle) { const b = [(a1[0] + a2[0]), (a1[1] + a2[1])], m = Math.hypot(...b) || 1, t = [P.V[0] + b[0] / m * 50, P.V[1] + b[1] / m * 50]; svg += '<text data-ang="1" x="' + t[0].toFixed(1) + '" y="' + (t[1] + 4).toFixed(1) + '" text-anchor="middle" class="fig-long' + (lab.angle === '?' ? ' fig-inc' : '') + '">' + lab.angle + '</text>'; }
    ['R', 'V', 'W'].forEach((k) => { const [x, y] = dehors(P[k][0], P[k][1], 14); svg += '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle" class="fig-sommet">' + n[k] + '</text>'; });
    [['R', 'V', lab.adj], ['R', 'W', lab.opp], ['V', 'W', lab.hyp]].forEach(([p, q, t]) => { if (!t) return; const [x, y] = etiqCote(P[p], P[q], G, t, t === '?' ? 17 : 13);
      svg += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" class="fig-long' + (t === '?' ? ' fig-inc' : '') + '">' + t + '</text>'; });
    return svg + '</svg>';
  }
  const nomsTrigo = () => { const L = shuffle(pick(NOMS_TRIGO).slice()); return { R: L[0], V: L[1], W: L[2] }; };
  const TRIPLES_T = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
  const FORM = { cos: ['cos', 'adjacent', 'hypoténuse', 'CAH'], sin: ['sin', 'opposé', 'hypoténuse', 'SOH'], tan: ['tan', 'opposé', 'adjacent', 'TOA'] };
  const degres = (x) => x * Math.PI / 180, versDeg = (x) => x * 180 / Math.PI;
  const enonceTrigo = (n) => 'Le triangle ' + n.R + n.V + n.W + ' est rectangle en ' + n.R + '.';

  const TRIGO_1 = [
    () => { // écrire cos, sin ou tan sous forme de fraction
      const [p, q, h] = pick(TRIPLES_T), k = pick([1, 1, 2]), n = nomsTrigo(), swap = Math.random() < 0.5, adj = (swap ? q : p) * k, opp = (swap ? p : q) * k, hyp = h * k, fn = pick(['cos', 'sin', 'tan']);
      const [nf, haut, bas, moyen] = FORM[fn], vals = { adjacent: [seg(n.R, n.V), adj, n.R + n.V], 'opposé': [seg(n.R, n.W), opp, n.R + n.W], 'hypoténuse': [seg(n.V, n.W), hyp, n.V + n.W] };
      return { type: 'nombre', fraction: true, enonce: pt(enonceTrigo(n) + ' ' + n.R + n.V + ' = ' + adj + ' cm, ' + n.R + n.W + ' = ' + opp + ' cm et ' + n.V + n.W + ' = ' + hyp + ' cm. Écris <strong>' + nf + '(' + angTxt(n) + ')</strong> sous forme de fraction.') +
          figTrigo(n, adj, opp, { adj: adj + ' cm', opp: opp + ' cm', hyp: hyp + ' cm' }), reponse: Q(vals[haut][1], vals[bas][1]), prefixe: nf + '(' + angTxt(n) + ') = ', clavier: '/', cat: 'tr-rapport-' + fn,
        correction: { texte: moyen + ' : ' + nf + ' = ' + haut + ' ÷ ' + bas + '. Pour l’angle ' + angTxt(n) + ', l’hypoténuse est ' + seg(n.V, n.W) + ' (en face de l’angle droit), le côté adjacent ' + seg(n.R, n.V) + ' (il touche l’angle) et le côté opposé ' + seg(n.R, n.W) + '.',
          lignes: [{ m: nf + '(' + angTxt(n) + ') = ' + F(haut, bas) + ' = ' + F(vals[haut][2], vals[bas][2]) + ' = ' + F(vals[haut][1], vals[bas][1]) }] } };
    },
    () => { // vocabulaire (QCM)
      const n = nomsTrigo(), quoi = pick(['l’hypoténuse', 'le côté adjacent', 'le côté opposé']), opts = [seg(n.V, n.W), seg(n.R, n.V), seg(n.R, n.W)], bonne = quoi === 'l’hypoténuse' ? 0 : quoi === 'le côté adjacent' ? 1 : 2;
      return Object.assign(qcmQ(enonceTrigo(n) + ' Pour l’angle <strong>' + angTxt(n) + '</strong>, quel est <strong>' + quoi + '</strong> ?</p>' + figTrigo(n, rnd(3, 8), rnd(3, 8), {}) + '<p class="txt">', opts, bonne,
        'L’hypoténuse est en face de l’angle droit ; le côté adjacent touche l’angle (sans être l’hypoténuse) ; le côté opposé est en face de l’angle.', [{ m: 'hypoténuse ' + opts[0] + ' ; adjacent ' + opts[1] + ' ; opposé ' + opts[2] }], 'Choisis :'), { cat: 'tr-voca' });
    }
  ];
  // ★★ Calculer une longueur, arrondie au dixième
  const TRIGO_2 = [
    () => {
      const n = nomsTrigo(), a = rnd(20, 70), connu = pick(['hyp', 'adj', 'opp']), L = rnd(30, 150) / 10;
      const cherche = pick({ hyp: ['adj', 'opp'], adj: ['opp', 'hyp'], opp: ['adj', 'hyp'] }[connu]);
      const vrai = { hyp: 0, adj: 0, opp: 0 }; vrai[connu] = L;
      if (connu === 'hyp') { vrai.adj = L * Math.cos(degres(a)); vrai.opp = L * Math.sin(degres(a)); }
      if (connu === 'adj') { vrai.hyp = L / Math.cos(degres(a)); vrai.opp = L * Math.tan(degres(a)); }
      if (connu === 'opp') { vrai.hyp = L / Math.sin(degres(a)); vrai.adj = L / Math.tan(degres(a)); }
      const fn = (connu === 'hyp' || cherche === 'hyp') ? ((connu === 'adj' || cherche === 'adj') ? 'cos' : 'sin') : 'tan';
      const nomC = { adj: n.R + n.V, opp: n.R + n.W, hyp: n.V + n.W }, [nf, haut, bas, moyen] = FORM[fn], cle = { adjacent: 'adj', 'opposé': 'opp', 'hypoténuse': 'hyp' };
      const x = Math.round(vrai[cherche] * 10) / 10, enHaut = cle[haut] === cherche, autre = enHaut ? cle[bas] : cle[haut];
      const lab = { adj: '', opp: '', hyp: '', angle: a + '°' }; lab[connu] = dv(L) + ' cm'; lab[cherche] = '?';
      const calc = enHaut ? nomC[cherche] + ' = ' + dv(L) + ' × ' + nf + '(' + a + '°)' : nomC[cherche] + ' = ' + dv(L) + ' ÷ ' + nf + '(' + a + '°)';
      return { type: 'nombre', decimal: true, enonce: pt(enonceTrigo(n) + ' ' + angTxt(n) + ' = ' + a + '° et ' + nomC[connu] + ' = ' + dv(L) + ' cm. <strong>Calcule ' + nomC[cherche] + '</strong>, arrondie au dixième.') + figTrigo(n, vrai.adj, vrai.opp, lab),
        reponse: decQ(x), prefixe: nomC[cherche] + ' ≈ ', suffixe: 'cm', clavier: ',', cat: 'tr-long-' + fn + (enHaut ? '-mult' : '-div'),
        correction: { texte: 'Étape 1 : on connaît l’angle ' + angTxt(n) + ' et ' + nomC[connu] + ' ; on cherche ' + nomC[cherche] + '. Étape 2 : ' + haut + ' et ' + bas + ', donc ' + moyen + ' : on utilise le ' + ({ cos: 'cosinus', sin: 'sinus', tan: 'tangente' })[fn] + '.',
          lignes: [{ m: nf + '(' + angTxt(n) + ') = ' + F(nomC[cle[haut]], nomC[cle[bas]]), c: 'Étape 3 : la formule en entier.' }, { m: nf + '(' + a + '°) = ' + (enHaut ? F(nomC[cherche], dv(L)) : F(dv(L), nomC[cherche])), c: 'Étape 4 : on remplace.' },
            { m: calc + ' ≈ ' + dv(x) + ' cm', c: 'Étape 5 : produit en croix.' }] } };
    }
  ];
  // ★★★ Calculer un angle, arrondi au degré
  const TRIGO_3 = [
    () => {
      const n = nomsTrigo(), fn = pick(['cos', 'sin', 'tan']), [nf, haut, bas, moyen] = FORM[fn];
      let adj, opp, hyp; do { adj = rnd(20, 120) / 10; opp = rnd(20, 120) / 10; } while (Math.abs(adj - opp) < 0.5);
      hyp = Math.hypot(adj, opp);
      const val = { adjacent: adj, 'opposé': opp, 'hypoténuse': hyp }, nomC = { adjacent: n.R + n.V, 'opposé': n.R + n.W, 'hypoténuse': n.V + n.W };
      // les deux longueurs données sont celles de la formule ; l'hypoténuse donnée est arrondie au dixième et devient la vraie valeur
      if (fn !== 'tan') { hyp = Math.round(hyp * 10) / 10; val['hypoténuse'] = hyp; }
      const q = val[haut] / val[bas], ang = versDeg(fn === 'cos' ? Math.acos(q) : fn === 'sin' ? Math.asin(q) : Math.atan(q)), x = Math.round(ang);
      const lab = { adj: '', opp: '', hyp: '', angle: '?' }, k = { adjacent: 'adj', 'opposé': 'opp', 'hypoténuse': 'hyp' }; lab[k[haut]] = dv(val[haut]) + ' cm'; lab[k[bas]] = dv(val[bas]) + ' cm';
      const inv = { cos: 'arccos', sin: 'arcsin', tan: 'arctan' }[fn];
      return { type: 'nombre', decimal: true, enonce: pt(enonceTrigo(n) + ' ' + nomC[haut] + ' = ' + dv(val[haut]) + ' cm et ' + nomC[bas] + ' = ' + dv(val[bas]) + ' cm. <strong>Calcule la mesure de l’angle ' + angTxt(n) + '</strong>, arrondie au degré.') + figTrigo(n, adj, opp, lab),
        reponse: decQ(x), prefixe: angTxt(n) + ' ≈ ', suffixe: '°', clavier: '', cat: 'tr-angle-' + fn,
        correction: { texte: 'On connaît le côté ' + haut + ' et ' + (bas === 'hypoténuse' ? 'l’hypoténuse' : 'le côté ' + bas) + ' : ' + moyen + ', on utilise le ' + ({ cos: 'cosinus', sin: 'sinus', tan: 'tangente' })[fn] + ', puis la touche ' + nf + '⁻¹ de la calculatrice (en mode degrés).',
          lignes: [{ m: nf + '(' + angTxt(n) + ') = ' + F(nomC[haut], nomC[bas]) + ' = ' + F(dv(val[haut]), dv(val[bas])) }, { m: angTxt(n) + ' = ' + inv + '(' + F(dv(val[haut]), dv(val[bas])) + ') ≈ ' + x + '°' }] } };
    },
    () => { // la tyrolienne (type brevet)
      const h = pick([6, 7, 8, 9, 10, 12]), d = pick([15, 18, 20, 22, 25, 30]), ang = versDeg(Math.atan(h / d)), x = Math.round(ang);
      return { type: 'nombre', decimal: true, enonce: pt('Le câble d’une tyrolienne part d’une cabane à <strong>' + h + ' m</strong> de hauteur et arrive au pied d’un arbre situé à <strong>' + d + ' m</strong> de distance horizontale. Le sol est horizontal et la cabane est à la verticale. La réglementation exige que l’angle entre le câble et l’horizontale soit inférieur à 30°. <strong>Calcule cet angle</strong>, arrondi au degré.'),
        reponse: decQ(x), prefixe: 'angle ≈ ', suffixe: '°', clavier: '', cat: 'tr-tyrolienne',
        correction: { texte: 'Le câble, la cabane et le sol forment un triangle rectangle. Pour l’angle au pied de l’arbre, la hauteur est le côté opposé et la distance horizontale le côté adjacent : TOA, on utilise la tangente.',
          lignes: [{ m: 'tan(angle) = ' + F('opposé', 'adjacent') + ' = ' + F(h, d) }, { m: 'angle = arctan(' + F(h, d) + ') ≈ ' + x + '°' }, { m: x < 30 ? x + '° < 30° : la tyrolienne est conforme.' : x + '° ≥ 30° : la tyrolienne n’est pas conforme.' }] } };
    }
  ];

  /* ---------- Théorème de Thalès et sa réciproque (3e) ----------
     Notations : sommet commun A ; M sur (AB), N sur (AC) ; (MN) // (BC). Emboîtés : M sur [AB] ; papillon : A entre M et B. */
  const LETTRES_TH = [['A', 'B', 'C', 'M', 'N'], ['A', 'B', 'C', 'R', 'T'], ['R', 'S', 'T', 'M', 'N'], ['O', 'E', 'F', 'G', 'H'], ['S', 'U', 'V', 'K', 'L'], ['A', 'D', 'E', 'B', 'C'], ['I', 'J', 'K', 'L', 'P']];
  // Figure : lab = longueurs affichées sur AM, AB, AN, AC, MN, BC ('' = rien, '?' = inconnue)
  function figThales(papillon, nm, lab, k) {
    let A, B, C, M, N;
    if (!papillon) { A = [46, 24]; B = [64, 190]; C = [262, 150]; const t = Math.min(0.75, Math.max(0.35, k)); M = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; N = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t]; }
    else { A = [150, 104]; const vB = [92, 62], vC = [112, -30], t = Math.min(1.1, Math.max(0.45, k)); B = [A[0] + vB[0], A[1] + vB[1]]; C = [A[0] + vC[0], A[1] + vC[1]]; M = [A[0] - vB[0] * t, A[1] - vB[1] * t]; N = [A[0] - vC[0] * t, A[1] - vC[1] * t]; }
    const P = { A, B, C, M, N }, G = [(A[0] + B[0] + C[0] + M[0] + N[0]) / 5, (A[1] + B[1] + C[1] + M[1] + N[1]) / 5];
    const seg = (p, q, cl) => '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" class="' + (cl || 'fig-tri') + '"/>';
    const nomP = (cle) => { const p = P[cle], dx = p[0] - G[0], dy = p[1] - G[1], d = Math.hypot(dx, dy) || 1; return '<text x="' + (p[0] + dx / d * 13 - 5).toFixed(1) + '" y="' + (p[1] + dy / d * 13 + 5).toFixed(1) + '" class="fig-sommet">' + nm[cle] + '</text>'; };
    const longueur = (p, q, txt, cote, dist) => { if (!txt) return ''; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]), ny = q[0] - p[0], d = Math.hypot(nx, ny) || 1, s0 = (cote || 1) * (dist || 14);
      return '<text x="' + (mx + nx / d * s0).toFixed(1) + '" y="' + (my + ny / d * s0 + 4).toFixed(1) + '" text-anchor="middle" class="fig-long' + (txt === '?' ? ' fig-inc' : '') + '">' + txt + '</text>'; };
    const cAM = 1; // longueurs placées à l'extérieur de la figure
    return '<svg class="fig" viewBox="-30 -6 350 224" role="img" aria-label="Configuration de Thalès">' +
      seg(papillon ? M : A, B) + seg(papillon ? N : A, C) + seg(B, C) + seg(M, N, 'fig-tri fig-par') +
      ['A', 'B', 'C', 'M', 'N'].map(nomP).join('') +
      longueur(A, M, lab.AM, cAM, 18) + (papillon ? longueur(A, B, lab.AB, 1) : longueur(M, B, lab.MB, 1, 18)) + longueur(A, N, lab.AN, -cAM, 16) + (papillon ? longueur(A, C, lab.AC, -1) : longueur(N, C, lab.NC, -1, 16)) +
      longueur(M, N, lab.MN, papillon ? 1 : -1) + longueur(B, C, lab.BC, 1) +
      (!papillon && lab.AB ? longueur(M, B, nm.A + nm.B + ' = ' + lab.AB, 1, lab.MB ? 40 : 22) : '') +
      (!papillon && lab.AC ? longueur(N, C, nm.A + nm.C + ' = ' + lab.AC, -1, lab.NC ? 34 : 20) : '') + '</svg>';
  }
  const thNoms = () => { const L = pick(LETTRES_TH); return { A: L[0], B: L[1], C: L[2], M: L[3], N: L[4] }; };
  const cm = (x) => dv(x) + ' cm';
  const egaliteTh = (n) => F(n.A + n.M, n.A + n.B) + ' = ' + F(n.A + n.N, n.A + n.C) + ' = ' + F(n.M + n.N, n.B + n.C);
  const hypTh = (n, pap) => 'Les points ' + n.A + ', ' + n.M + ', ' + n.B + ' sont alignés, ainsi que ' + n.A + ', ' + n.N + ', ' + n.C + ', et les droites (' + n.M + n.N + ') et (' + n.B + n.C + ') sont parallèles.';
  // Un triangle « grand » ABC et un coefficient k : les longueurs du petit triangle sont k fois plus grandes
  function tirageTh(papillon) {
    let AB, AC, BC; do { AB = rnd(4, 15); AC = rnd(4, 15); BC = rnd(3, 15); } while (AB + AC <= BC + 1 || AB + BC <= AC + 1 || AC + BC <= AB + 1);
    const k = papillon ? pick([0.5, 0.6, 0.75, 0.8, 1.5, 1.2]) : pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.2]);
    return { AB, AC, BC, AM: r3(AB * k), AN: r3(AC * k), MN: r3(BC * k), k };
  }
  const thQ = (enonce, x, texte, lignes, cat, unite) => ({ type: 'nombre', decimal: true, enonce, reponse: decQ(r3(x)), prefixe: '= ', suffixe: unite || 'cm', clavier: ',', cat, correction: { texte, lignes } });

  const THALES_1 = [
    () => { // écrire l'égalité de Thalès (QCM)
      const n = thNoms(), pap = Math.random() < 0.5, d = tirageTh(pap);
      const bon = egaliteTh(n);
      const faux = [F(n.A + n.M, n.A + n.B) + ' = ' + F(n.A + n.C, n.A + n.N) + ' = ' + F(n.M + n.N, n.B + n.C),
        F(n.A + n.M, n.A + n.C) + ' = ' + F(n.A + n.N, n.A + n.B) + ' = ' + F(n.M + n.N, n.B + n.C),
        F(n.A + n.M, n.A + n.B) + ' = ' + F(n.A + n.N, n.A + n.C) + ' = ' + F(n.B + n.C, n.M + n.N)];
      return qcmQ(hypTh(n, pap) + ' Quelle égalité donne le théorème de Thalès ?</p>' + figThales(pap, n, { AM: '', AB: '', AN: '', AC: '', MN: '', BC: '' }, d.k) + '<p class="txt">', [bon].concat(faux), 0,
        'On écrit les côtés du petit triangle ' + n.A + n.M + n.N + ' en haut, et les côtés correspondants du grand triangle ' + n.A + n.B + n.C + ' en bas, dans le même ordre.', [{ m: bon }], 'Choisis l’égalité :');
    }
  ];
  const THALES_2 = [
    () => { // calculer une longueur (côté du petit triangle, côté parallèle, ou côté du grand)
      const pap = Math.random() < 0.45, n = thNoms(), d = tirageTh(pap), qui = pick(['AM', 'AN', 'MN', 'MN', 'AB', 'BC']);
      // données : pour MN ou BC, il faut AM et AB ; sinon les deux côtés de l'autre droite
      const donne = qui === 'MN' ? ['AM', 'AB', 'BC'] : qui === 'BC' ? ['AM', 'AB', 'MN'] : qui === 'AM' ? ['AB', 'AN', 'AC'] : qui === 'AN' ? ['AM', 'AB', 'AC'] : ['AM', 'AN', 'AC'];
      const lab = { AM: '', AB: '', AN: '', AC: '', MN: '', BC: '' }; donne.forEach((x) => { lab[x] = cm(d[x]); }); lab[qui] = '?';
      const nomS = (x) => x.split('').map((c) => n[c]).join(''), txtD = donne.map((x) => nomS(x) + ' = ' + cm(d[x])).join(' ; ');
      const val = d[qui];
      // le rapport connu, et l'égalité utile
      const rConnu = qui === 'AM' || qui === 'AB' ? ['AN', 'AC'] : ['AM', 'AB'], rInc = qui === 'AM' || qui === 'AB' ? ['AM', 'AB'] : qui === 'AN' ? ['AN', 'AC'] : ['MN', 'BC'];
      const egal = F(nomS(rInc[0]), nomS(rInc[1])) + ' = ' + F(nomS(rConnu[0]), nomS(rConnu[1]));
      const autre = rInc[0] === qui ? rInc[1] : rInc[0], enHaut = rInc[0] === qui;
      const calc = enHaut ? dv(d[autre]) + ' × ' + dv(d[rConnu[0]]) + ' ÷ ' + dv(d[rConnu[1]]) : dv(d[autre]) + ' × ' + dv(d[rConnu[1]]) + ' ÷ ' + dv(d[rConnu[0]]);
      return thQ(pt(hypTh(n, pap) + ' ' + txtD + '. <strong>Calcule ' + nomS(qui) + '.</strong>') + figThales(pap, n, lab, d.k), val,
        'D’après le théorème de Thalès, ' + egaliteTh(n) + '. On garde l’égalité qui contient ' + nomS(qui) + ' et trois longueurs connues, puis on fait un produit en croix.',
        [{ m: egal }, { m: (enHaut ? F(nomS(qui), dv(d[autre])) : F(dv(d[autre]), nomS(qui))) + ' = ' + F(dv(d[rConnu[0]]), dv(d[rConnu[1]])) }, { m: nomS(qui) + ' = ' + calc + ' = ' + cm(val) }], 'th-' + qui.toLowerCase() + (pap ? '-pap' : ''));
    }
  ];
  const THALES_3 = [
    () => { // réciproque : les droites sont-elles parallèles ?
      const n = thNoms(), pap = Math.random() < 0.4, d = tirageTh(pap), par = Math.random() < 0.5;
      const AN = par ? d.AN : r3(d.AN + pick([-0.5, 0.5, -0.3, 0.4, 0.2])), lab = { AM: cm(d.AM), AB: cm(d.AB), AN: cm(AN), AC: cm(d.AC), MN: '', BC: '' };
      const p1 = r3(d.AM * d.AC), p2 = r3(AN * d.AB);
      return qcmQ('Les points ' + n.A + ', ' + n.M + ', ' + n.B + ' sont alignés, ainsi que ' + n.A + ', ' + n.N + ', ' + n.C + ', dans le même ordre. ' + n.A + n.M + ' = ' + cm(d.AM) + ' ; ' + n.A + n.B + ' = ' + cm(d.AB) + ' ; ' + n.A + n.N + ' = ' + cm(AN) + ' ; ' + n.A + n.C + ' = ' + cm(d.AC) + '. <strong>Les droites (' + n.M + n.N + ') et (' + n.B + n.C + ') sont-elles parallèles ?</strong></p>' + figThales(pap, n, lab, d.k) + '<p class="txt">',
        ['Oui', 'Non'], Math.abs(p1 - p2) < 1e-9 ? 0 : 1,
        'On compare les rapports ' + F(n.A + n.M, n.A + n.B) + ' et ' + F(n.A + n.N, n.A + n.C) + ' (avec les produits en croix). S’ils sont égaux et que les points sont dans le même ordre, les droites sont parallèles (réciproque de Thalès) ; sinon, elles ne le sont pas.',
        [{ m: n.A + n.M + ' × ' + n.A + n.C + ' = ' + dv(d.AM) + ' × ' + dv(d.AC) + ' = ' + dv(p1) }, { m: n.A + n.N + ' × ' + n.A + n.B + ' = ' + dv(AN) + ' × ' + dv(d.AB) + ' = ' + dv(p2) },
          { m: Math.abs(p1 - p2) < 1e-9 ? 'Les rapports sont égaux : les droites sont parallèles.' : 'Les rapports ne sont pas égaux : les droites ne sont pas parallèles.' }], 'Choisis :');
    },
    () => { // longueur à reconstituer : AB = AM + MB, puis côté parallèle
      const n = thNoms(), d = tirageTh(false), MB = r3(d.AB - d.AM), lab = { AM: cm(d.AM), MB: cm(MB), AB: '', AN: '', AC: '', MN: '?', BC: cm(d.BC) };
      return thQ(pt(hypTh(n, false) + ' ' + n.A + n.M + ' = ' + cm(d.AM) + ' ; ' + n.M + n.B + ' = ' + cm(MB) + ' ; ' + n.B + n.C + ' = ' + cm(d.BC) + '. <strong>Calcule ' + n.M + n.N + '.</strong>') + figThales(false, n, lab, d.k), d.MN,
        'On calcule d’abord ' + n.A + n.B + ' (les points sont alignés), puis on utilise le théorème de Thalès.',
        [{ m: n.A + n.B + ' = ' + n.A + n.M + ' + ' + n.M + n.B + ' = ' + dv(d.AM) + ' + ' + dv(MB) + ' = ' + cm(d.AB) }, { m: F(n.M + n.N, n.B + n.C) + ' = ' + F(n.A + n.M, n.A + n.B) }, { m: n.M + n.N + ' = ' + dv(d.BC) + ' × ' + dv(d.AM) + ' ÷ ' + dv(d.AB) + ' = ' + cm(d.MN) }], 'th-reconstituer');
    },
    () => { // la rivière : deux perpendiculaires à une même droite sont parallèles
      const eb = pick([4, 5, 6, 8]), ae = eb * pick([3, 4, 5]), bd = pick([1, 1.5, 2]), ac = r3(bd * ae / eb); // AE multiple de EB : le résultat tombe juste
      const n = { A: 'E', B: 'A', C: 'C', M: 'B', N: 'D' }, lab = { AM: eb + ' pas', AB: ae + ' pas', AN: '', AC: '', MN: bd + ' pas', BC: '?' };
      return thQ(pt('Pour connaître la largeur AC d’une rivière, des enfants comptent leurs pas. Les points A, E, B sont alignés, ainsi que C, E, D. Les droites (AC) et (BD) sont toutes les deux perpendiculaires à (AB). AE = ' + ae + ' pas ; EB = ' + eb + ' pas ; BD = ' + dv(bd) + ' pas. <strong>Calcule la largeur AC, en pas.</strong>') + figThales(true, n, lab, eb / ae), ac,
        'Deux droites perpendiculaires à une même droite sont parallèles : (AC) // (BD). On peut donc utiliser le théorème de Thalès.',
        [{ m: '(AC) ⊥ (AB) et (BD) ⊥ (AB), donc (AC) // (BD).' }, { m: F('EB', 'EA') + ' = ' + F('BD', 'AC') }, { m: 'AC = ' + dv(bd) + ' × ' + ae + ' ÷ ' + eb + ' = ' + dv(ac) + ' pas' }], 'th-riviere', 'pas');
    },
    () => { // hauteur d'un bâtiment grâce à l'ombre
      const baton = pick([1, 1.2, 1.5, 2]), ombreB = pick([0.8, 1.5, 2, 2.5, 3]), ombreI = pick([12, 15, 18, 20, 24, 30]), h0 = baton * ombreI / ombreB, juste = Math.abs(h0 * 10 - Math.round(h0 * 10)) < 1e-9, h = juste ? r3(h0) : Math.round(h0 * 10) / 10;
      return thQ(pt('Au même moment de la journée, un bâton vertical de ' + dv(baton) + ' m a une ombre de ' + dv(ombreB) + ' m, et l’ombre d’un immeuble mesure ' + ombreI + ' m. Les rayons du soleil sont parallèles et le bâton est dans l’ombre de l’immeuble, au bout de celle-ci (configuration de Thalès). <strong>Quelle est la hauteur de l’immeuble' + (juste ? '' : ' (arrondie au dixième)') + ' ?</strong>'), h,
        'Le bâton et l’immeuble sont verticaux, donc parallèles : les longueurs sont proportionnelles (théorème de Thalès).', [{ m: F('hauteur', dv(baton)) + ' = ' + F(ombreI, dv(ombreB)) }, { m: 'hauteur = ' + dv(baton) + ' × ' + ombreI + ' ÷ ' + dv(ombreB) + (juste ? ' = ' : ' ≈ ') + dv(h) + ' m' }], 'th-ombre', 'm');
    }
  ];

  /* ---------- Équations (4e et 3e) et équation produit nul (3e) ---------- */
  const X = '<i>x</i>';
  const qS = (q) => (q.d === 1 ? num(q.n) : (q.n < 0 ? M : '') + F(Math.abs(q.n), q.d));      // nombre rationnel affiché
  const cfX = (a) => (a === 1 ? X : a === -1 ? M + X : num(a) + X);
  const linE = (a, b) => (a === 0 ? num(b) : cfX(a) + (b > 0 ? ' + ' + b : b < 0 ? ' ' + M + ' ' + -b : ''));   // ax + b
  const signeNb = (b) => (b >= 0 ? ' + ' + b : ' ' + M + ' ' + -b);
  // Étapes pour ax + b = cx + d (« chacun rentre chez soi »)
  function etapesEq(a, b, c, d) {
    const L = [{ m: linE(a, b) + ' = ' + linE(c, d) }];
    const A = a - c, B = d - b;
    if (c !== 0) L.push({ m: linE(A, b) + ' = ' + num(d), c: (c > 0 ? 'On soustrait ' + cfX(c) : 'On ajoute ' + cfX(-c)) + ' des deux côtés.' });
    if (b !== 0) L.push({ m: cfX(A) + ' = ' + num(B), c: (b > 0 ? 'On soustrait ' + b : 'On ajoute ' + -b) + ' des deux côtés.' });
    const sol = Q(B, A);
    if (A !== 1) L.push({ m: X + ' = ' + F(num(B), num(A)) + (sol.d !== Math.abs(A) || sol.n !== B * Math.sign(A) || A < 0 ? ' = ' + qS(sol) : ''), c: 'On divise par ' + num(A) + ' des deux côtés.' });
    return { L, sol };
  }
  const verifTxt = (a, b, c, d, sol) => (sol.d === 1 ? 'Vérification : en remplaçant ' + X + ' par ' + num(sol.n) + ', on trouve ' + num(a * sol.n + b) + ' des deux côtés.' : '');
  const eqQ = (enonce, sol, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', enonce: pt(enonce), reponse: sol, prefixe: 'x = ', clavier: '-/', irreductible: 'conseil', cat, correction: { texte, lignes } }, opts || {});
  const sNZ = (m) => rndNZ(-m, m);
  const solEq = (fracP) => (Math.random() < fracP ? (() => { let n, d; do { d = rnd(2, 5); n = sNZ(11); } while (gcd(n, d) !== 1); return Q(n, d); })() : Q(sNZ(12)));
  const EQ_1 = [
    () => { // x + a = b
      const a = sNZ(15), x0 = sNZ(15), b = x0 + a;
      const e = Math.random() < 0.75 ? X + signeNb(a) + ' = ' + num(b) : num(a) + ' + ' + X + ' = ' + num(b);
      return eqQ('Résous l’équation : <strong>' + e + '</strong>', Q(x0), 'On isole ' + X + ' : ' + (a > 0 ? 'on soustrait ' + a : 'on ajoute ' + -a) + ' des deux côtés.',
        [{ m: e }, { m: X + ' = ' + num(b) + (a > 0 ? ' ' + M + ' ' + a : ' + ' + -a), c: (a > 0 ? '− ' + a : '+ ' + -a) + ' des deux côtés' }, { m: X + ' = ' + num(x0) }], 'eq-plus');
    },
    () => { // ax = b
      const a = rndNZ(-9, 9) || 2, aa = Math.abs(a) === 1 ? 3 * Math.sign(a) : a, sol = solEq(0.3), b = sol.n * aa / sol.d;
      if (!Number.isInteger(b)) return EQ_1[1]();
      return eqQ('Résous l’équation : <strong>' + cfX(aa) + ' = ' + num(b) + '</strong>', sol, 'On divise par ' + num(aa) + ' des deux côtés.',
        etapesEq(aa, 0, 0, b).L, 'eq-fois');
    }
  ];
  const EQ_2 = [
    () => { // ax + b = c
      let a, sol, b, c; do { a = sNZ(9); if (Math.abs(a) === 1) a *= 3; sol = solEq(0.2); b = sNZ(15); c = a * sol.n / sol.d + b; } while (!Number.isInteger(c));
      const st = etapesEq(a, b, 0, c);
      return eqQ('Résous l’équation : <strong>' + linE(a, b) + ' = ' + num(c) + '</strong>', st.sol, 'On isole d’abord le terme en ' + X + ', puis on divise. ' + verifTxt(a, b, 0, c, st.sol), st.L, 'eq-2etapes');
    },
    () => { // ax + b = cx + d
      let a, c, sol, b, d; do { a = sNZ(9); c = sNZ(9); sol = solEq(0.2); b = sNZ(12); d = (a - c) * sol.n / sol.d + b; } while (a === c || !Number.isInteger(d) || d === 0);
      const st = etapesEq(a, b, c, d);
      return eqQ('Résous l’équation : <strong>' + linE(a, b) + ' = ' + linE(c, d) + '</strong>', st.sol, 'Chacun rentre chez soi : la famille des ' + X + ' à gauche, la famille des nombres à droite. ' + verifTxt(a, b, c, d, st.sol), st.L, 'eq-deux-cotes');
    }
  ];
  const EQ_3 = [
    () => { // k(x + p) = mx + q
      let k, p, m, x0, q; do { k = pick([2, 3, 4, 5, -2, -3]); p = sNZ(7); m = sNZ(6); x0 = sNZ(9); q = k * (x0 + p) - m * x0; } while (m === k || q === 0);
      const st = etapesEq(k, k * p, m, q), e = k + P(X + signeNb(p)) + ' = ' + linE(m, q);
      return eqQ('Résous l’équation : <strong>' + e.replace(/^-/, M) + '</strong>', st.sol, 'On développe d’abord, puis chacun rentre chez soi.', [{ m: e.replace(/^-/, M) }, { m: linE(k, k * p) + ' = ' + linE(m, q), c: 'On développe.' }].concat(st.L.slice(1)), 'eq-parentheses');
    },
    () => { // tester une solution (QCM)
      let a, b, c, d, x0, t; do { a = sNZ(8); c = sNZ(8); b = sNZ(10); x0 = sNZ(6); d = (a - c) * x0 + b; t = Math.random() < 0.5 ? x0 : x0 + pick([-2, -1, 1, 2]); } while (a === c);
      const ok = t === x0, g = a * t + b, dr = c * t + d;
      return qcmQ(X + ' = ' + num(t) + ' est-il solution de l’équation <strong>' + linE(a, b) + ' = ' + linE(c, d) + '</strong> ?', ['Oui', 'Non'], ok ? 0 : 1, 'On remplace ' + X + ' par ' + num(t) + ' de chaque côté et on compare.',
        [{ m: 'À gauche : ' + num(a) + ' × ' + (t < 0 ? P(num(t)) : t) + signeNb(b) + ' = ' + num(g) }, { m: 'À droite : ' + num(c) + ' × ' + (t < 0 ? P(num(t)) : t) + signeNb(d) + ' = ' + num(dr) }, { m: g === dr ? 'Les deux côtés sont égaux : oui.' : num(g) + ' ≠ ' + num(dr) + ' : non.' }], 'Choisis :');
    },
    () => { // mise en équation (comme le cours)
      if (Math.random() < 0.5) { const C0 = pick([15, 20, 25, 30]), p0 = pick([5, 6, 7, 8, 9]), n = rnd(3, 12), T = C0 + p0 * n;
        return eqQ('Une carte d’abonnement de cinéma coûte ' + C0 + ' €. Avec cette carte, une entrée coûte ' + p0 + ' €. Un client a payé <strong>' + T + ' €</strong> en tout. On note ' + X + ' le nombre d’entrées : résous ' + C0 + ' + ' + p0 + X + ' = ' + T + '. Combien d’entrées a-t-il payées ?', Q(n),
          'On traduit l’énoncé : carte + prix des entrées = total.', [{ m: C0 + ' + ' + p0 + X + ' = ' + T }, { m: p0 + X + ' = ' + (T - C0), c: 'On soustrait ' + C0 + '.' }, { m: X + ' = ' + (T - C0) + ' ÷ ' + p0 + ' = ' + n, c: 'On divise par ' + p0 + '.' }], 'eq-cinema', { prefixe: 'x = ', clavier: '' }); }
      const br = pick([1.6, 1.8, 2, 2.2]), ec = pick([0.3, 0.4, 0.5, 0.6]), x0 = rr((br + ec) / 2);
      return eqQ('À la boulangerie, Paul achète 2 croissants et une brioche à ' + dfmt(br) + ' €. Le lendemain, il dépense ' + dfmt(ec) + ' € de plus en achetant 4 croissants. On note ' + X + ' le prix d’un croissant : 2' + X + ' + ' + dfmt(br) + ' + ' + dfmt(ec) + ' = 4' + X + '. Quel est le prix d’un croissant ?', decQ(x0),
        'Chacun rentre chez soi : les ' + X + ' d’un côté, les nombres de l’autre.', [{ m: '2' + X + ' + ' + dfmt(rr(br + ec)) + ' = 4' + X }, { m: dfmt(rr(br + ec)) + ' = 2' + X, c: 'On soustrait 2' + X + '.' }, { m: X + ' = ' + dfmt(x0) + ' €', c: 'On divise par 2.' }], 'eq-croissants', { clavier: ',', suffixe: '€', decimal: true, irreductible: undefined });
    }
  ];
  // Équation produit nul : on demande la plus petite ou la plus grande des deux solutions
  // Un facteur s'écrit ax + b ou, comme dans le cours, b + ax (par exemple 3 − 7x) ; sa solution est −b/a.
  const linRev = (a, b) => num(b) + (a > 0 ? ' + ' : ' ' + M + ' ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + X;
  const PN = [
    () => {
      let a, b, c, d, s1, s2;
      do { a = pick([1, 2, 3, 4, 5, -2, -3, 7]); b = sNZ(9); c = pick([1, 2, 3, 4, 6, -1, -7]); d = sNZ(11); s1 = Q(-b, a); s2 = Q(-d, c); } while (s1.n * s2.d === s2.n * s1.d);
      const unSeul = Math.random() < 0.25, inv = !unSeul && Math.random() < 0.35;
      const f1 = unSeul ? X : '(' + (inv ? linRev(a, b) : linE(a, b)) + ')', f1nu = unSeul ? X : (inv ? linRev(a, b) : linE(a, b));
      const sols = [unSeul ? Q(0) : s1, s2], vals = sols.map((q) => q.n / q.d), petite = Math.random() < 0.5;
      const rep1 = sols[(petite ? vals[0] < vals[1] : vals[0] > vals[1]) ? 0 : 1], e = f1 + '(' + linE(c, d) + ')';
      const L = [{ m: e + ' = 0' }, { m: f1nu + ' = 0 &nbsp; ou &nbsp; ' + linE(c, d) + ' = 0', c: 'Un produit est nul si l’un au moins de ses facteurs est nul.' },
        { m: X + ' = ' + qS(sols[0]) + ' &nbsp; ou &nbsp; ' + X + ' = ' + qS(sols[1]) }];
      return eqQ('Résous l’équation <strong>' + e + ' = 0</strong>. Donne la <strong>plus ' + (petite ? 'petite' : 'grande') + '</strong> des deux solutions.', rep1,
        'Si un produit de facteurs est nul, alors l’un au moins des facteurs est nul.', L, 'pn-' + (unSeul ? 'x' : inv ? 'inverse' : 'deux'));
    }
  ];


  /* ---------- Statistiques (4e : effectifs, fréquences, moyennes, classes ; 3e : + médiane, type brevet) ---------- */
  const r1 = (x) => Math.round(x * 10) / 10, r0 = (x) => Math.round(x);
  const exact1 = (x) => Math.abs(x * 10 - Math.round(x * 10)) < 1e-9;
  const liste = (L) => '<span class="liste">' + L.map(dfmt).join(' ; ') + '</span>';
  const somme = (L) => L.reduce((a, b) => a + b, 0);
  // Tableau d'effectifs : en lignes (comme au tableau) si les valeurs sont courtes, en colonnes si elles sont longues (salaires, classes)
  const tabStat = (titres, lignes) => {
    const long = lignes[0].some((x) => String(x).replace(/&[a-z]+;/g, '<').length > 4);
    if (!long) return '</p><table class="tab-proba tab-stat">' + lignes.map((l, i) => '<tr><th>' + titres[i] + '</th>' + l.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table><p class="txt">';
    return '</p><table class="tab-proba tab-stat tab-col"><tr>' + titres.map((t) => '<th>' + t + '</th>').join('') + '</tr>' +
      lignes[0].map((_, j) => '<tr>' + lignes.map((l) => '<td>' + l[j] + '</td>').join('') + '</tr>').join('') + '</table><p class="txt">';
  };
  // réponse décimale (arrondie si besoin) ; fréquence : fraction ou décimal acceptés
  const statQ = (enonce, x, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', decimal: true, enonce: pt(enonce), reponse: decQ(rr(x)), prefixe: '= ', clavier: ',', cat, correction: { texte, lignes } }, opts || {});
  const freqQ = (enonce, a, b, texte, lignes, cat) => ({ type: 'nombre', enonce: pt(enonce), reponse: Q(a, b), prefixe: 'f = ', clavier: '/,', irreductible: 'conseil', cat, correction: { texte, lignes } });
  const arrondiTxt = (x, d) => (d === 1 ? (exact1(x) ? '' : ' (arrondis au dixième)') : (Number.isInteger(x) ? '' : ' (arrondis à l’unité)'));
  const tri = (L) => L.slice().sort((a, b) => a - b);
  // Diagramme en barres avec quadrillage, pour lire des effectifs
  function barresStat(cats, effs, titreX, titre) {
    const mx = Math.max(...effs), pas = mx > 150 ? 20 : mx > 60 ? 10 : mx > 30 ? 5 : mx > 12 ? 2 : 1, haut = Math.ceil(mx / pas) * pas, W = 320, Hh = 170, x0 = 34, bw = (W - x0 - 8) / cats.length;
    let g = '';
    for (let v = 0; v <= haut; v += pas) { const y = Hh - v / haut * (Hh - 14); g += '<line x1="' + x0 + '" y1="' + y.toFixed(1) + '" x2="' + (W - 6) + '" y2="' + y.toFixed(1) + '" class="st-grille"/>' + (v % (pas * 2) === 0 || pas === 5 ? '<text x="' + (x0 - 5) + '" y="' + (y + 3.5).toFixed(1) + '" class="st-ax" text-anchor="end">' + v + '</text>' : ''); }
    const barres = effs.map((e, i) => { const h = e / haut * (Hh - 14), x = x0 + i * bw + bw * 0.2; return '<rect x="' + x.toFixed(1) + '" y="' + (Hh - h).toFixed(1) + '" width="' + (bw * 0.6).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#d6336c"/><text x="' + (x + bw * 0.3).toFixed(1) + '" y="' + (Hh + 14) + '" class="st-ax" text-anchor="middle">' + cats[i] + '</text>'; }).join('');
    return '</p><figure class="st-fig"><figcaption>' + titre + '</figcaption><svg viewBox="0 0 ' + W + ' ' + (Hh + 32) + '" role="img" aria-label="' + titre + '">' + g + barres +
      '<text x="' + ((W + x0) / 2) + '" y="' + (Hh + 29) + '" class="st-ax" text-anchor="middle">' + titreX + '</text></svg></figure><p class="txt">';
  }
  const NOTES = () => Array.from({ length: rnd(7, 11) }, () => rnd(3, 19));
  const effTable = (vals, effMax) => vals.map(() => rnd(1, effMax));

  // ===== 4e =====
  const STAT4_1 = [
    () => { // effectif total
      const vals = [0, 1, 2, 3, 4, 5], effs = effTable(vals, 12), T = somme(effs);
      return statQ('Le tableau donne le nombre d’emprunts de livres au CDI par des collégiens en un mois. Quel est l’<strong>effectif total</strong> ?' + tabStat(['Nombre de livres', 'Effectif'], [vals, effs]), T,
        'L’effectif total est la somme de tous les effectifs.', [{ m: effs.join(' + ') + ' = ' + T }], 'st-total', { prefixe: 'Effectif total = ', clavier: '' });
    },
    () => { // effectif d'une valeur dans une liste
      const L = NOTES(), v = pick(L), e = L.filter((x) => x === v).length;
      return statQ('Voici les notes d’un contrôle : ' + liste(L) + '. Quel est l’<strong>effectif de la note ' + v + '</strong> ?', e, 'On compte combien de fois la note ' + v + ' apparaît dans la série.',
        [{ m: 'La note ' + v + ' apparaît ' + e + ' fois.' }], 'st-effectif', { prefixe: 'Effectif = ', clavier: '' });
    },
    () => { // fréquence (fraction ou décimal)
      const vals = [8, 10, 12, 14, 16], effs = effTable(vals, 8), i = rnd(0, 4), T = somme(effs);
      return freqQ('Notes d’une classe :' + tabStat(['Note', 'Effectif'], [vals, effs]) + 'Quelle est la <strong>fréquence de la note ' + vals[i] + '</strong> ? (fraction ou nombre décimal)', effs[i], T,
        'Fréquence = effectif ÷ effectif total.', [{ m: 'Effectif total : ' + effs.join(' + ') + ' = ' + T }, { m: 'f = ' + F(effs[i], T) + (Q(effs[i], T).d !== T ? ' = ' + fracQ(Q(effs[i], T)) : '') }], 'st-freq');
    },
    () => { // fréquence en pourcentage
      const T = pick([20, 25, 40, 50, 24, 30]), e = rnd(2, Math.floor(T * 0.6)), f = e / T * 100, val = Number.isInteger(f) ? f : r0(f);
      const [quoi, cat] = pick([['élèves viennent au collège à vélo', 'élèves'], ['élèves ont un animal de compagnie', 'élèves'], ['élèves font du sport en club', 'élèves']]);
      return statQ('Dans une classe de ' + T + ' élèves, ' + e + ' ' + quoi + '. Quelle est la <strong>fréquence en pourcentage</strong>' + arrondiTxt(f, 0) + ' ?', val,
        'Fréquence en % = effectif ÷ effectif total × 100.', [{ m: e + ' ÷ ' + T + ' × 100 = ' + dfmt(rr(f)) + (Number.isInteger(f) ? '' : ' ≈ ' + val) + ' %' }], 'st-freq-pct', { prefixe: 'f = ', suffixe: '%' });
    },
    () => { // étendue
      const L = NOTES(), E = Math.max(...L) - Math.min(...L);
      return statQ('Voici les notes d’un contrôle : ' + liste(L) + '. Quelle est l’<strong>étendue</strong> de cette série ?', E, 'Étendue = valeur maximale − valeur minimale.',
        [{ m: Math.max(...L) + ' ' + M + ' ' + Math.min(...L) + ' = ' + E }], 'st-etendue', { prefixe: 'Étendue = ', clavier: '' });
    }
  ];
  const STAT4_2 = [
    () => { // moyenne d'une petite série
      const L = NOTES(), m = somme(L) / L.length, val = exact1(m) ? m : r1(m);
      return statQ('Voici les notes d’un élève : ' + liste(L) + '. Calcule sa <strong>moyenne</strong>' + arrondiTxt(m, 1) + '.', val, 'Moyenne = somme des valeurs ÷ effectif total.',
        [{ m: '(' + L.join(' + ') + ') ÷ ' + L.length }, { m: '= ' + somme(L) + ' ÷ ' + L.length + ' = ' + dfmt(rr(m)) + (exact1(m) ? '' : '… ≈ ' + dfmt(val)) }], 'st-moy');
    },
    () => { // moyenne de décimaux (tailles)
      const L = Array.from({ length: rnd(5, 7) }, () => rnd(175, 215) / 100), m = somme(L) / L.length, val = Math.round(m * 100) / 100;
      return statQ('Tailles (en m) des joueurs d’une équipe de basket : ' + liste(L) + '. Calcule la <strong>taille moyenne</strong>' + (Math.abs(m - val) < 1e-9 ? '' : ' (arrondie au centième)') + '.', val, 'Moyenne = somme des valeurs ÷ effectif total.',
        [{ m: dfmt(rr(somme(L))) + ' ÷ ' + L.length + ' ≈ ' + dfmt(val) + ' m' }], 'st-moy-dec', { suffixe: 'm' });
    },
    () => { // moyenne pondérée
      const vals = [0, 1, 2, 3, 4], effs = effTable(vals, 9), T = somme(effs), S = somme(vals.map((v, i) => v * effs[i])), m = S / T, val = exact1(m) ? m : r1(m);
      return statQ('Nombre de livres empruntés au CDI en un mois :' + tabStat(['Nombre de livres', 'Effectif'], [vals, effs]) + 'Calcule le <strong>nombre moyen</strong> de livres empruntés' + arrondiTxt(m, 1) + '.', val,
        'Moyenne pondérée : on additionne les produits « valeur × effectif », puis on divise par l’effectif total.',
        [{ m: '(' + vals.map((v, i) => v + ' × ' + effs[i]).join(' + ') + ') ÷ ' + T }, { m: '= ' + S + ' ÷ ' + T + ' = ' + dfmt(rr(m)) + (exact1(m) ? '' : '… ≈ ' + dfmt(val)) }], 'st-moy-pond');
    }
  ];
  const STAT4_3 = [
    () => { // effectif d'une classe à partir d'une liste
      const L = Array.from({ length: 16 }, () => rnd(60, 139) / 10), a = pick([6, 8, 10, 12]), e = L.filter((x) => x >= a && x < a + 2).length;
      return statQ('Lancers de javelot (en m) : ' + liste(L) + '. Combien de lancers sont dans la classe <strong>' + a + ' ≤ ℓ &lt; ' + (a + 2) + '</strong> ?', e,
        'On compte les valeurs supérieures ou égales à ' + a + ' et strictement inférieures à ' + (a + 2) + '.', [{ m: e + ' lancers : ' + (L.filter((x) => x >= a && x < a + 2).map(dfmt).join(' ; ') || 'aucun') }], 'st-classe-eff', { prefixe: 'Effectif = ', clavier: '' });
    },
    () => { // fréquence en % d'une classe
      const cl = ['2 ≤ a &lt; 4', '4 ≤ a &lt; 6', '6 ≤ a &lt; 8', '8 ≤ a &lt; 10'], effs = effTable(cl, 9), T = somme(effs), i = rnd(0, 3), f = effs[i] / T * 100, val = Number.isInteger(f) ? f : r1(f);
      return statQ('Âges (en mois) des enfants d’une crèche :' + tabStat(['Âge a', 'Effectif'], [cl, effs]) + 'Quelle est la <strong>fréquence en %</strong> de la classe ' + cl[i] + (Number.isInteger(f) ? '' : ' (arrondie au dixième)') + ' ?', val,
        'Fréquence en % = effectif ÷ effectif total × 100.', [{ m: 'Effectif total : ' + T }, { m: effs[i] + ' ÷ ' + T + ' × 100 ≈ ' + dfmt(val) + ' %' }], 'st-classe-freq', { prefixe: 'f = ', suffixe: '%' });
    },
    () => { // moyenne avec les milieux de classes
      const a0 = pick([0, 10, 20]), amp = pick([10, 20]), cl = [0, 1, 2, 3].map((k) => [a0 + k * amp, a0 + (k + 1) * amp]), effs = effTable(cl, 12), T = somme(effs);
      const mil = cl.map(([a, b]) => (a + b) / 2), S = somme(mil.map((x, i) => x * effs[i])), m = S / T, val = exact1(m) ? m : r1(m);
      return statQ('Âge des patients admis aux urgences un jeudi :' + tabStat(['Âge (ans)', 'Effectif'], [cl.map(([a, b]) => a + ' ≤ âge &lt; ' + b), effs]) + 'Calcule l’<strong>âge moyen</strong> en prenant le milieu de chaque classe' + arrondiTxt(m, 1) + '.', val,
        'On remplace chaque classe par son milieu, puis on calcule une moyenne pondérée.', [{ m: 'Milieux : ' + mil.join(' ; ') }, { m: '(' + mil.map((x, i) => x + ' × ' + effs[i]).join(' + ') + ') ÷ ' + T }, { m: '= ' + S + ' ÷ ' + T + ' ≈ ' + dfmt(val) + ' ans' }], 'st-classe-moy', { suffixe: 'ans' });
    },
    () => { // lecture d'un diagramme en barres
      const cats = [0, 1, 2, 3, 4, 5, 6], effs = cats.map(() => 2 * rnd(1, 9)), T = somme(effs);
      return statQ('Le diagramme donne le nombre de frères et sœurs des élèves d’un collège. Quel est l’<strong>effectif total</strong> ?' + barresStat(cats, effs, 'Nombre de frères et sœurs', 'Frères et sœurs des élèves'), T,
        'On lit la hauteur de chaque barre, puis on additionne.', [{ m: effs.join(' + ') + ' = ' + T }], 'st-diagramme', { prefixe: 'Effectif total = ', clavier: '' });
    },
    () => { // affirmation à vérifier (comme Eva)
      const cl = ['2 ≤ a &lt; 4', '4 ≤ a &lt; 6', '6 ≤ a &lt; 8', '8 ≤ a &lt; 10'], effs = effTable(cl, 9), T = somme(effs), cum = effs[0] + effs[1] + effs[2], pc = pick([50, 60, 75, 80]), vrai = cum / T * 100 >= pc;
      return qcmQ('Âges (en mois) des enfants d’une crèche :' + tabStat(['Âge a', 'Effectif'], [cl, effs]) + 'Eva affirme : « Au moins ' + pc + ' % des enfants ont moins de 8 mois. » A-t-elle raison ?', ['Oui', 'Non'], vrai ? 0 : 1,
        'On additionne les effectifs des enfants de moins de 8 mois, puis on calcule le pourcentage.', [{ m: effs[0] + ' + ' + effs[1] + ' + ' + effs[2] + ' = ' + cum + ' enfants sur ' + T }, { m: cum + ' ÷ ' + T + ' × 100 ≈ ' + dfmt(r1(cum / T * 100)) + ' % : ' + (vrai ? 'oui' : 'non') }], 'Choisis :');
    }
  ];

  // ===== 4e (chapitre 5) : médiane, diagramme circulaire, tableur, problèmes =====
  const fq = (cat, ...a) => fnQcm(cat, ...a);
  const fmtE = (v) => (v >= 1000 ? v.toLocaleString('fr-FR') : dfmt(v));
  const med4 = (L) => { const S = tri(L), n = S.length; return n % 2 ? { v: S[(n - 1) / 2], rang: 'la ' + (n + 1) / 2 + '<sup>e</sup> valeur', S } : { v: (S[n / 2 - 1] + S[n / 2]) / 2, rang: 'entre la ' + n / 2 + '<sup>e</sup> et la ' + (n / 2 + 1) + '<sup>e</sup> valeur', S }; };
  const deplie = (vals, effs) => { const S = []; vals.forEach((v, i) => { for (let k = 0; k < effs[i]; k++) S.push(v); }); return S; };
  const COUL_C = ['#74c0fc', '#ffc9a8', '#b2f2bb', '#ffe08a', '#d0bfff', '#ffa8a8'];
  // Diagramme circulaire : angles (en degrés) écrits dans les secteurs, noms autour
  function camembert(noms, angles, titre, sansAngles) {
    const cx = 150, cy = 105, R = 78; let a0 = -90, g = '';
    const P = (a, r) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    angles.forEach((an, i) => {
      const a1 = a0 + an, [x0, y0] = P(a0, R), [x1, y1] = P(a1, R), m = a0 + an / 2;
      g += '<path d="M' + cx + ',' + cy + ' L' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A' + R + ',' + R + ' 0 ' + (an > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' Z" fill="' + COUL_C[i % 6] + '" stroke="#22223b" stroke-width="1.5"/>';
      const [tx, ty] = P(m, R * 0.6); if (!sansAngles) g += '<text x="' + tx.toFixed(1) + '" y="' + (ty + 5).toFixed(1) + '" text-anchor="middle" class="st-camv">' + an + '°</text>';
      const [lx, ly] = P(m, R + 12), c = Math.cos(m * Math.PI / 180);
      g += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + (c > 0.25 ? 'start' : c < -0.25 ? 'end' : 'middle') + '" class="st-camn">' + noms[i] + '</text>';
      a0 = a1;
    });
    return '</p><figure class="st-fig"><figcaption>' + titre + '</figcaption><svg viewBox="0 0 300 210" role="img" aria-label="' + titre + '">' + g + '</svg></figure><p class="txt">';
  }
  // effectifs entiers dont les angles sont entiers (total diviseur de 360)
  const effsCirc = (k) => { const T = pick([20, 24, 30, 36, 40, 45, 60, 72]); let e; do { e = Array.from({ length: k - 1 }, () => rnd(2, Math.floor(T / k) + 4)); } while (somme(e) >= T - 1); e.push(T - somme(e)); return shuffle(e); };
  const SPORTS = ['Football', 'Judo', 'Natation', 'Danse', 'Basket', 'Tennis'], ACTIV = ['Badminton', 'Football', 'Danse', 'Escalade', 'Handball'], TRANSP = ['Bus', 'À pied', 'Voiture', 'Vélo'];
  const repasEffs = () => [0, 1, 2, 3, 4, 5].map(() => 10 * rnd(4, 13));
  const bonbons = () => { const base = [4, 36, 53, 79, 145, 82, 56, 38, 7]; return base.map((x) => Math.max(1, x + rnd(-Math.ceil(x / 5), Math.ceil(x / 5)))); };
  const VALS_B = [56, 57, 58, 59, 60, 61, 62, 63, 64], COLS = 'ABCDEFGHIJKL';
  const tableur = (titre, vals, effs, total) => '</p><div class="tab-defile"><table class="tab-proba tab-stat tab-tableur"><tr><th></th>' + COLS.slice(0, vals.length + 2).split('').map((c) => '<th>' + c + '</th>').join('') + '</tr>' +
    '<tr><th>1</th><td>' + titre + '</td>' + vals.map((v) => '<td>' + v + '</td>').join('') + '<td>Total</td></tr><tr><th>2</th><td>Effectif</td>' + effs.map((v) => '<td>' + v + '</td>').join('') + '<td>' + (total || '') + '</td></tr></table></div><p class="txt">';
  const perfs = (k) => { let L; do { L = Array.from({ length: k }, () => rnd(1930, 2070) / 100); } while (new Set(L).size < k - 1); return L; };

  const STAT4_N1 = [
    () => { // diagramme en barres : « k fois ou moins »
      const effs = repasEffs(), k = rnd(1, 3), nb = somme(effs.slice(0, k + 1));
      return statQ('Le diagramme donne la répartition des élèves d’un collège selon le nombre de repas pris à la cantine par semaine. Combien d’élèves mangent à la cantine <strong>' + k + ' fois par semaine ou moins</strong> ?' + barresStat([0, 1, 2, 3, 4, 5], effs, 'Nombre de repas par semaine', 'Repas à la cantine'), nb,
        '« ' + k + ' fois ou moins », c’est 0, 1' + (k > 1 ? ', … ou ' + k : ' ou ' + k) + ' fois : on additionne ces effectifs.', [{ m: effs.slice(0, k + 1).join(' + ') + ' = ' + nb + ' élèves' }], 'st4-barres-moins', { prefixe: '', suffixe: 'élèves', clavier: '' });
    },
    () => { // diagramme en barres : pourcentage arrondi à l'unité
      const effs = repasEffs(), T = somme(effs), k = rnd(3, 5), f = effs[k] / T * 100, val = r0(f);
      return statQ('Le diagramme donne la répartition des élèves d’un collège selon le nombre de repas pris à la cantine par semaine. Quel <strong>pourcentage</strong> des élèves mange à la cantine <strong>' + k + ' fois</strong> par semaine' + (Number.isInteger(f) ? '' : ' (arrondi à l’unité)') + ' ?' + barresStat([0, 1, 2, 3, 4, 5], effs, 'Nombre de repas par semaine', 'Repas à la cantine'), val,
        'On calcule d’abord l’effectif total, puis : effectif ÷ effectif total × 100.', [{ m: 'Effectif total : ' + effs.join(' + ') + ' = ' + T }, { m: effs[k] + ' ÷ ' + T + ' × 100 ' + (Number.isInteger(f) ? '= ' : '≈ ') + val + ' %' }], 'st4-barres-pct', { prefixe: '', suffixe: '%' });
    },
    () => { // tableau : fréquence en % (transports)
      const T = pick([20, 25, 40, 50]); let e; do { e = [rnd(4, 18), rnd(3, 12), rnd(2, 10)]; } while (somme(e) >= T - 1); e.push(T - somme(e));
      const i = rnd(0, 3), f = e[i] / T * 100;
      return statQ('Moyen de transport utilisé par ' + T + ' élèves pour venir au collège :' + tabStat(['Transport', 'Effectif'], [TRANSP, e]) + 'Quelle est la <strong>fréquence en %</strong> des élèves qui viennent ' + ['en bus', 'à pied', 'en voiture', 'à vélo'][i] + ' ?', f,
        'Fréquence en % = effectif ÷ effectif total × 100.', [{ m: e[i] + ' ÷ ' + T + ' × 100 = ' + dfmt(f) + ' %' }], 'st4-freq-tab', { prefixe: 'f = ', suffixe: '%' });
    },
    () => STAT4_3[3]() // lecture de diagramme : effectif total
  ];

  const STAT4_N2 = [
    () => { // moyenne à partir d'un diagramme en barres
      const effs = repasEffs(), T = somme(effs), S = somme(effs.map((e, i) => e * i)), m = S / T, val = exact1(m) ? m : r1(m);
      return statQ('Le diagramme donne la répartition des élèves selon le nombre de repas pris à la cantine par semaine. Calcule le <strong>nombre moyen</strong> de repas par élève' + arrondiTxt(m, 1) + '.' + barresStat([0, 1, 2, 3, 4, 5], effs, 'Nombre de repas par semaine', 'Repas à la cantine'), val,
        'Moyenne pondérée : on additionne les produits « valeur × effectif », puis on divise par l’effectif total.',
        [{ m: '(' + effs.map((e, i) => i + ' × ' + e).join(' + ') + ') ÷ ' + T }, { m: '= ' + S + ' ÷ ' + T + (exact1(m) ? ' = ' : ' ≈ ') + dfmt(val) }], 'st4-moy-barres');
    },
    () => { // moyenne d'une feuille de calcul (bonbons), au centième
      const effs = bonbons(), T = somme(effs), S = somme(effs.map((e, i) => e * VALS_B[i])), m = S / T, val = Math.round(m * 100) / 100;
      return statQ('Une machine doit mettre 60 bonbons par paquet. On a compté les bonbons de plusieurs paquets :' + tableur('Nombre de bonbons', VALS_B, effs) + 'Calcule le <strong>nombre moyen</strong> de bonbons par paquet' + (Math.abs(m - val) < 1e-9 ? '' : ' (arrondi au centième)') + '.', val,
        'Moyenne pondérée : (56 × effectif + 57 × effectif + …) ÷ effectif total.', [{ m: 'Effectif total : ' + T }, { m: '(' + VALS_B.map((v, i) => v + ' × ' + effs[i]).join(' + ') + ') ÷ ' + T }, { m: '= ' + S + ' ÷ ' + T + ' ≈ ' + dfmt(val) }], 'st4-moy-tableur');
    },
    () => { // moyenne de performances au centième
      const L = perfs(8), m = somme(L) / 8, val = Math.round(m * 100) / 100;
      return statQ('Temps (en s) des 8 finalistes d’un 200 m : ' + liste(L) + '. Calcule la <strong>moyenne</strong> des performances' + (Math.abs(m - val) < 1e-9 ? '' : ' (arrondie au centième)') + '.', val,
        'Moyenne = somme des valeurs ÷ effectif total.', [{ m: dfmt(rr(somme(L))) + ' ÷ 8 ≈ ' + dfmt(val) + ' s' }], 'st4-moy-perf', { suffixe: 's' });
    },
    () => { // tableur : frères et sœurs
      const effs = [rnd(2, 8), rnd(6, 14), rnd(4, 9), rnd(1, 6), rnd(0, 3)], T = somme(effs), S = somme(effs.map((e, i) => e * i)), m = S / T, val = exact1(m) ? m : r1(m);
      return statQ('On a demandé à des élèves combien ils ont de frères et sœurs :' + tableur('Frères et sœurs', [0, 1, 2, 3, 4], effs) + 'Calcule le <strong>nombre moyen</strong> de frères et sœurs' + arrondiTxt(m, 1) + '.', val,
        'Moyenne pondérée : on additionne les produits « valeur × effectif », puis on divise par l’effectif total.', [{ m: '(' + effs.map((e, i) => i + ' × ' + e).join(' + ') + ') ÷ ' + T }, { m: '= ' + S + ' ÷ ' + T + (exact1(m) ? ' = ' : ' ≈ ') + dfmt(val) }], 'st4-moy-fs');
    }
  ];

  const STAT4_N3 = [
    () => STAT4_1[4](), // étendue d'une liste
    () => { // médiane d'une liste de notes (impair ou pair)
      const n = pick([7, 9, 11, 13, 8, 10, 12]), L = Array.from({ length: n }, () => rnd(2, 20)), md = med4(L);
      return statQ('Notes d’un élève : ' + liste(L) + '. Quelle est la <strong>médiane</strong> de cette série ?', md.v,
        'On range la série dans l’ordre croissant, puis on cherche la valeur du milieu.', [{ m: 'Série rangée : ' + md.S.join(' ; ') }, { m: n + ' valeurs : la médiane est ' + md.rang + (n % 2 ? '' : ' (moyenne des deux)') + '.' }, { m: 'Médiane = ' + dfmt(md.v) }], 'st4-med-' + (n % 2 ? 'impair' : 'pair'), { prefixe: 'Médiane = ' });
    },
    () => { // médiane de 8 performances (décimaux)
      let L, md; do { L = perfs(8); md = med4(L); } while (Math.round(md.v * 1000) % 10 !== 0);
      return statQ('Temps (en s) des 8 finalistes d’un 200 m : ' + liste(L) + '. Quelle est la <strong>médiane</strong> de cette série ?', md.v,
        '8 est pair : la médiane est la moyenne des 4<sup>e</sup> et 5<sup>e</sup> valeurs de la série rangée.', [{ m: 'Série rangée : ' + md.S.map(dfmt).join(' ; ') }, { m: '(' + dfmt(md.S[3]) + ' + ' + dfmt(md.S[4]) + ') ÷ 2 = ' + dfmt(md.v) + ' s' }], 'st4-med-perf', { prefixe: 'Médiane = ', suffixe: 's' });
    },
    () => { // médiane d'un tableau d'effectifs
      const vals = [0, 1, 2, 3, 4, 5, 6], effs = vals.map(() => rnd(1, 9)), S = deplie(vals, effs), md = med4(S), T = S.length; let c = 0; const cums = effs.map((e) => (c += e));
      return statQ('Nombre de livres empruntés au CDI en un mois par des collégiens :' + tabStat(['Nombre de livres', 'Effectif'], [vals, effs]) + 'Quelle est la <strong>médiane</strong> de cette série ?', md.v,
        'Les valeurs sont déjà rangées dans le tableau. On cherche où se trouve le milieu grâce aux effectifs cumulés.', [{ m: 'Effectif total : ' + T + ' ; la médiane est ' + md.rang + '.' }, { m: 'Effectifs cumulés : ' + cums.join(' ; ') }, { m: 'Médiane = ' + dfmt(md.v) }], 'st4-med-tab', { prefixe: 'Médiane = ' });
    },
    () => { // compléter la phrase d'interprétation
      const n = pick([9, 11, 15, 25]), L = Array.from({ length: n }, () => rnd(3, 20)), md = med4(L);
      return statQ('Notes d’un contrôle : ' + liste(L) + '. Complète : « Au moins la moitié des élèves ont eu <strong>…</strong> ou moins. »', md.v,
        'Le nombre qui complète cette phrase est la médiane.', [{ m: 'Série rangée : ' + md.S.join(' ; ') }, { m: n + ' valeurs : la médiane est ' + md.rang + ', donc ' + dfmt(md.v) + '.' }], 'st4-med-phrase', { prefixe: '', clavier: ',' });
    },
    () => { // étendue d'un tableau (bonbons), une valeur peut avoir un effectif nul
      const effs = bonbons(); if (Math.random() < 0.5) effs[8] = 0; if (Math.random() < 0.3) effs[0] = 0;
      const pres = VALS_B.filter((v, i) => effs[i] > 0), E = Math.max(...pres) - Math.min(...pres);
      return statQ('Nombre de bonbons dans des paquets :' + tableur('Nombre de bonbons', VALS_B, effs) + 'Quelle est l’<strong>étendue</strong> de cette série ?', E,
        'Étendue = plus grande valeur − plus petite valeur de la série (une valeur d’effectif 0 n’est pas dans la série).', [{ m: Math.max(...pres) + ' ' + M + ' ' + Math.min(...pres) + ' = ' + E }], 'st4-etendue-tab', { prefixe: 'Étendue = ', clavier: '' });
    }
  ];

  const STAT4_N4 = [
    () => { // angle d'un secteur à partir des effectifs
      const k = pick([3, 4, 4, 5]), e = effsCirc(k), T = somme(e), noms = shuffle(ACTIV.slice()).slice(0, k), i = rnd(0, k - 1), an = e[i] * 360 / T;
      return statQ('Répartition des ' + T + ' inscrits à l’association sportive :' + tabStat(['Activité', 'Effectif'], [noms, e]) + 'Dans un diagramme circulaire, quel est l’<strong>angle</strong> du secteur « ' + noms[i] + ' » ?', an,
        'Angle = effectif ÷ effectif total × 360°.', [{ m: e[i] + ' ÷ ' + T + ' × 360 = ' + an + '°' }], 'st4-angle', { prefixe: 'Angle = ', suffixe: '°', clavier: '' });
    },
    () => { // angle à partir d'une fréquence en %
      const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75]), an = p * 3.6;
      return statQ('Dans une enquête, <strong>' + p + ' %</strong> des élèves ont choisi la natation. Quel est l’<strong>angle</strong> du secteur « Natation » dans le diagramme circulaire ?', an,
        'Le tour complet (360°) représente 100 %. Angle = fréquence × 360°.', [{ m: p + ' ÷ 100 × 360 = ' + dfmt(an) + '°' }], 'st4-angle-pct', { prefixe: 'Angle = ', suffixe: '°' });
    },
    () => { // lire un diagramme circulaire : effectif
      const k = 4, e = effsCirc(k), T = somme(e), noms = shuffle(SPORTS.slice()).slice(0, k), ang = e.map((x) => x * 360 / T), i = rnd(0, k - 1);
      return statQ('Les ' + T + ' élèves d’un groupe ont indiqué leur sport préféré.' + camembert(noms, ang, 'Sport préféré') + 'Combien d’élèves ont choisi <strong>' + noms[i].toLowerCase() + '</strong> ?', e[i],
        'L’angle est proportionnel à l’effectif : 360° correspondent aux ' + T + ' élèves.', [{ m: ang[i] + ' ÷ 360 × ' + T + ' = ' + e[i] + ' élèves' }], 'st4-cam-eff', { prefixe: '', suffixe: 'élèves', clavier: '' });
    },
    () => { // lire un diagramme circulaire : pourcentage de deux secteurs
      const k = 4, e = effsCirc(k), T = somme(e), noms = shuffle(SPORTS.slice()).slice(0, k), ang = e.map((x) => x * 360 / T); let i = rnd(0, 3), j; do { j = rnd(0, 3); } while (j === i);
      const s = ang[i] + ang[j], f = s / 360 * 100, val = exact1(f) ? f : r1(f);
      return statQ('Sport préféré des élèves d’une classe :' + camembert(noms, ang, 'Sport préféré') + 'Quel <strong>pourcentage</strong> des élèves a choisi ' + noms[i].toLowerCase() + ' ou ' + noms[j].toLowerCase() + (exact1(f) ? '' : ' (arrondi au dixième)') + ' ?', val,
        'Le tour complet (360°) représente 100 % des élèves.', [{ m: ang[i] + '° + ' + ang[j] + '° = ' + s + '°' }, { m: s + ' ÷ 360 × 100 ' + (exact1(f) ? '= ' : '≈ ') + dfmt(val) + ' %' }], 'st4-cam-pct', { prefixe: '', suffixe: '%' });
    },
    () => { // formule de l'effectif total
      const n = rnd(5, 9), der = COLS[n], tot = COLS[n + 1];
      return qcmUniq('st4-tab-somme', 'Dans une feuille de calcul, les effectifs sont dans les cellules B2 à ' + der + '2. Quelle formule faut-il saisir en <strong>' + tot + '2</strong> pour obtenir l’<strong>effectif total</strong> ?',
        '=SOMME(B2:' + der + '2)', ['=SOMME(B1:' + der + '1)', '=SOMME(B2;' + der + '2)', '=MOYENNE(B2:' + der + '2)', '=B2+' + der + '2'],
        '« : » veut dire « de … à … » : =SOMME(B2:' + der + '2) additionne toutes les cellules de B2 à ' + der + '2. Avec « ; », seules B2 et ' + der + '2 seraient additionnées.', [{ m: '=SOMME(B2:' + der + '2)' }], 'Choisis :');
    },
    () => { // sens d'une cellule
      const effs = bonbons(), j = rnd(0, 8), c = COLS[j + 1];
      return qcmUniq('st4-tab-cellule', 'Nombre de bonbons dans des paquets :' + tableur('Nombre de bonbons', VALS_B, effs) + 'Que signifie le nombre ' + effs[j] + ' dans la cellule <strong>' + c + '2</strong> ?',
        effs[j] + ' paquets contiennent ' + VALS_B[j] + ' bonbons.', [VALS_B[j] + ' paquets contiennent ' + effs[j] + ' bonbons.', 'Il y a ' + effs[j] + ' bonbons en tout.', effs[j] + ' % des paquets contiennent ' + VALS_B[j] + ' bonbons.'],
        'La ligne 1 donne le nombre de bonbons, la ligne 2 le nombre de paquets (l’effectif).', [{ m: effs[j] + ' paquets contiennent ' + VALS_B[j] + ' bonbons.' }], 'Choisis :');
    },
    () => { // SOMMEPROD
      return qcmUniq('st4-tab-sommeprod', 'Ligne 1 : le nombre de frères et sœurs (B1 à F1). Ligne 2 : les effectifs (B2 à F2). G2 contient l’effectif total. Que calcule la formule <strong>=SOMMEPROD(B1:F1;B2:F2)/G2</strong> ?',
        'La moyenne de la série', ['L’effectif total', 'La médiane de la série', 'L’étendue de la série'],
        'SOMMEPROD additionne les produits « valeur × effectif » ; on divise par l’effectif total : c’est la moyenne pondérée.', [{ m: '(B1×B2 + C1×C2 + … + F1×F2) ÷ G2 = moyenne' }], 'Choisis :');
    }
  ];

  const STAT4_N5 = [
    () => { // valeur extrême : moyenne ou médiane après changement
      const b = rnd(6, 10), L = [b, b + 1, b + 2, b + 3, b + 4].map((x, i) => x + (i > 2 ? rnd(0, 2) : 0)), plus = pick([30, 40, 50]), L2 = L.slice(0, 4).concat(L[4] + plus), quoi = Math.random() < 0.55 ? 'moyenne' : 'médiane';
      const v = quoi === 'moyenne' ? somme(L2) / 5 : med4(L2).v;
      return statQ('Cinq amis ont ' + L.join(' €, ') + ' €. Le dernier reçoit ' + plus + ' € de plus. Quelle est la nouvelle <strong>' + quoi + '</strong> ?', v,
        quoi === 'moyenne' ? 'Une valeur extrême fait beaucoup augmenter la moyenne.' : 'La valeur du milieu ne change pas : une valeur extrême ne change pas la médiane.',
        quoi === 'moyenne' ? [{ m: '(' + L2.join(' + ') + ') ÷ 5 = ' + dfmt(v) + ' €' }, { m: 'Avant : ' + dfmt(somme(L) / 5) + ' €' }] : [{ m: 'Série rangée : ' + L2.join(' ; ') }, { m: 'Médiane = 3<sup>e</sup> valeur = ' + v + ' € (comme avant)' }], 'st4-extreme-' + (quoi === 'moyenne' ? 'moy' : 'med'), { prefixe: '', suffixe: '€' });
    },
    () => { // comparer deux classes de même moyenne
      let A, B; do { A = Array.from({ length: 10 }, () => rnd(3, 20)); B = Array.from({ length: 10 }, () => rnd(8, 14)); B[9] += somme(A) - somme(B); } while (B[9] < 7 || B[9] > 15 || Math.min(...A) > 5 || Math.max(...A) < 17);
      const m = somme(A) / 10, eA = Math.max(...A) - Math.min(...A), eB = Math.max(...B) - Math.min(...B);
      return qcmUniq('st4-comparer', 'Notes de deux classes à un devoir commun.<br>Classe A : ' + liste(A) + '<br>Classe B : ' + liste(B) + '<br>Quelle phrase est juste ?',
        'Les deux classes ont la même moyenne, mais les notes de la classe A sont plus dispersées.', ['La classe A a une meilleure moyenne que la classe B.', 'Les notes de la classe B sont plus dispersées que celles de la classe A.', 'Les deux classes ont la même moyenne et la même étendue.'],
        'On compare les moyennes, puis les étendues (dispersion).', [{ m: 'Moyennes : ' + somme(A) + ' ÷ 10 = ' + dfmt(m) + ' et ' + somme(B) + ' ÷ 10 = ' + dfmt(m) }, { m: 'Étendues : A = ' + eA + ' ; B = ' + eB }], 'Choisis :');
    },
    () => { // critère de qualité : plus de 80 % entre 58 et 62
      let effs, T, nb, p; do { effs = bonbons(); if (Math.random() < 0.5) { effs[1] += rnd(20, 60); effs[7] += rnd(10, 40); } T = somme(effs); nb = somme(effs.slice(2, 7)); p = nb / T * 100; } while (Math.abs(p - 80) < 0.3);
      const oui = p > 80;
      return fq('st4-qualite', 'Nombre de bonbons dans des paquets :' + tableur('Nombre de bonbons', VALS_B, effs) + 'On veut que <strong>plus de 80 %</strong> des paquets contiennent entre 58 (inclus) et 62 (inclus) bonbons. Est-ce le cas ?', ['Oui', 'Non'], oui ? 0 : 1,
        'On additionne les effectifs de 58 à 62, puis on calcule le pourcentage.', [{ m: effs.slice(2, 7).join(' + ') + ' = ' + nb + ' paquets sur ' + T }, { m: nb + ' ÷ ' + T + ' × 100 ≈ ' + dfmt(r1(p)) + ' % : ' + (oui ? 'oui' : 'non') }], 'Choisis :');
    },
    () => { // « au moins 2 élèves sur 5 »
      const [a, b] = pick([[2, 5], [3, 5], [1, 2], [3, 4], [1, 4]]), seuil = 20 * a / b; let L, nb; do { L = Array.from({ length: 20 }, () => rnd(60, 140) / 10); nb = L.filter((x) => x >= 10).length; } while (nb === seuil);
      const oui = nb > seuil, txt = b === 2 ? '1 élève sur 2' : a + ' élève' + (a > 1 ? 's' : '') + ' sur ' + b;
      return fq('st4-sur5', 'Lancers de javelot (en m) de 20 élèves : ' + liste(L) + '. Est-il vrai que <strong>plus de ' + txt + '</strong> ont lancé à 10 m ou plus ?', ['Oui', 'Non'], oui ? 0 : 1,
        txt + ', c’est ' + F(a, b) + ' des 20 élèves, soit ' + seuil + ' élèves.', [{ m: F(a, b) + ' × 20 = ' + seuil }, { m: nb + ' lancers de 10 m ou plus' + (oui ? ' &gt; ' : ' &lt; ') + seuil + ' : ' + (oui ? 'oui' : 'non') }], 'Choisis :');
    },
    () => { // plus de la moitié ?
      let e, T; do { e = effsCirc(4); T = somme(e); } while (e[0] + e[1] === T / 2);
      const noms = shuffle(ACTIV.slice()).slice(0, 4), s = e[0] + e[1], oui = s > T / 2;
      return fq('st4-moitie', 'Répartition des inscrits à l’association sportive :' + tabStat(['Activité', 'Effectif'], [noms, e]) + 'Est-il vrai que <strong>plus de la moitié</strong> des inscrits pratiquent ' + noms[0].toLowerCase() + ' ou ' + noms[1].toLowerCase() + ' ?', ['Oui', 'Non'], oui ? 0 : 1,
        'On compare l’effectif des deux activités avec la moitié de l’effectif total.', [{ m: e[0] + ' + ' + e[1] + ' = ' + s + ' ; moitié de ' + T + ' = ' + T / 2 }, { m: s + (oui ? ' &gt; ' : ' &lt; ') + T / 2 + ' : ' + (oui ? 'oui' : 'non') }], 'Choisis :');
    },
    () => { // note manquante pour une moyenne donnée
      const n = pick([4, 5]), m = rnd(10, 14); let L, x; do { L = Array.from({ length: n - 1 }, () => rnd(6, 19)); x = n * m - somme(L); } while (x < 0 || x > 20);
      return statQ('Léa a eu ' + L.join(' ; ') + ' à ses ' + (n - 1) + ' premiers contrôles. Quelle note doit-elle avoir au ' + n + '<sup>e</sup> pour avoir <strong>exactement ' + m + ' de moyenne</strong> ?', x,
        'La somme des ' + n + ' notes doit être égale à ' + n + ' × ' + m + '.', [{ m: n + ' × ' + m + ' = ' + n * m }, { m: n * m + ' ' + M + ' (' + L.join(' + ') + ') = ' + x }], 'st4-manquante', { prefixe: 'Note = ', clavier: '' });
    },
    () => { // bonus : 5 notes, moyenne et médiane imposées
      let a, b, md, m, e, x; do { md = rnd(8, 13); m = rnd(9, 14); a = rnd(2, md - 2); b = rnd(a, md); e = rnd(md + 2, 20); x = 5 * m - a - b - md - e; } while (x < md || x > e || m === md);
      return statQ('Une série de 5 notes rangées dans l’ordre croissant : <strong>' + a + ' ; ' + b + ' ; ' + md + ' ; … ; ' + e + '</strong>. Sa moyenne est ' + m + ' et sa médiane est ' + md + '. Quelle est la note manquante ?', x,
        'La somme des 5 notes est 5 × ' + m + ' = ' + 5 * m + '.', [{ m: 5 * m + ' ' + M + ' (' + [a, b, md, e].join(' + ') + ') = ' + x }, { m: 'On vérifie : ' + md + ' ≤ ' + x + ' ≤ ' + e + ', la médiane reste ' + md + '.' }], 'st4-bonus', { prefixe: 'Note = ', clavier: '' });
    },
    () => Object.assign(STAT4_3[4](), { cat: 'st4-eva' })
  ];

  const STAT4_N6 = [
    () => STAT4_3[0](), () => STAT4_3[1](), () => STAT4_3[2](),
    () => { // centre d'une classe
      const amp = pick([2, 5, 10, 20]), a = amp * rnd(0, 6), c = a + amp / 2;
      return statQ('Quel est le <strong>centre</strong> de la classe <strong>' + a + ' ≤ x &lt; ' + (a + amp) + '</strong> ?', c, 'Le centre (milieu) d’une classe est la moyenne de ses deux bornes.', [{ m: '(' + a + ' + ' + (a + amp) + ') ÷ 2 = ' + dfmt(c) }], 'st4-centre', { prefixe: 'Centre = ' });
    },
    () => { // amplitude
      const amp = pick([2, 4, 5, 10, 20]), a = amp * rnd(1, 6);
      return statQ('Quelle est l’<strong>amplitude</strong> de la classe <strong>' + a + ' ≤ ℓ &lt; ' + (a + amp) + '</strong> ?', amp, 'L’amplitude d’une classe est sa largeur : borne supérieure − borne inférieure.', [{ m: (a + amp) + ' ' + M + ' ' + a + ' = ' + amp }], 'st4-amplitude', { prefixe: 'Amplitude = ', clavier: '' });
    }
  ];

  // ===== 4e (chapitre 6) : carrés et racines carrées =====
  const RAC = (n) => '<span class="rac">√<span class="rac-in">' + n + '</span></span>';
  const estCarre = (n) => Number.isInteger(Math.sqrt(n));
  const nonCarre = (a, b) => { let n; do { n = rnd(a, b); } while (estCarre(n)); return n; };
  const VF = ['Vrai', 'Faux'];
  const sommeCh = (n) => String(n).split('').reduce((a, c) => a + +c, 0);
  const RAC4_1 = [
    () => { const a = pick([rnd(2, 12), rnd(2, 12), rnd(13, 15), pick([20, 25, 30, 50])]);
      return statQ('Calcule sans calculatrice : <strong>' + a + '²</strong>', a * a, 'Le carré d’un nombre est le produit de ce nombre par lui-même.', [{ m: a + '² = ' + a + ' × ' + a + ' = ' + a * a }], 'r1-carre', { clavier: '' }); },
    () => { const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15]), x = k / 10, v = k * k / 100;
      return statQ('Calcule sans calculatrice : <strong>' + dfmt(x) + '²</strong>', v, 'Attention aux décimales : ' + dfmt(x) + ' × ' + dfmt(x) + ' a deux chiffres après la virgule.', [{ m: dfmt(x) + '² = ' + dfmt(x) + ' × ' + dfmt(x) + ' = ' + dfmt(v) }], 'r1-carre-dec'); },
    () => { const k = rnd(2, 12);
      return statQ('Calcule sans calculatrice : <strong>(' + M + k + ')²</strong>', k * k, 'Le produit de deux nombres négatifs est positif : un carré n’est jamais négatif.', [{ m: '(' + M + k + ')² = (' + M + k + ') × (' + M + k + ') = ' + k * k }], 'r1-carre-neg', { clavier: '' }); },
    () => { let a, b; do { a = rnd(1, 7); b = rnd(2, 9); } while (gcd(a, b) !== 1 || a >= b);
      return { type: 'nombre', enonce: pt('Calcule : <strong>(' + F(a, b) + ')²</strong>'), reponse: Q(a * a, b * b), prefixe: '= ', clavier: '/', cat: 'r1-carre-frac',
        correction: { texte: 'On élève au carré le numérateur et le dénominateur.', lignes: [{ m: '(' + F(a, b) + ')² = ' + F(a + ' × ' + a, b + ' × ' + b) + ' = ' + F(a * a, b * b) }] } }; },
    () => { const k = rnd(4, 12), c = k * k, autres = shuffle([c - 1, c + 1, c + 2, c - 2, k * 2 * 5, (k * k + (k + 1) * (k + 1)) >> 1].filter((x) => x > 1 && !estCarre(x)));
      return qcmUniq('r1-parfait', 'Lequel de ces nombres est un <strong>carré parfait</strong> ?', String(c), autres.map(String),
        'Un carré parfait est le carré d’un nombre entier. Les carrés parfaits jusqu’à 144 sont à connaître.', [{ m: k + '² = ' + c }], 'Choisis :'); },
    () => { const n = rnd(10, 19);
      return statQ('On sait que <strong>' + n + '² = ' + n * n + '</strong>. Sans calculatrice, calcule <strong>' + (n + 1) + '²</strong>.', (n + 1) * (n + 1),
        'L’écart entre deux carrés parfaits qui se suivent est 3, 5, 7, 9… : de ' + n + '² à ' + (n + 1) + '², on ajoute ' + n + ' + ' + (n + 1) + ' = ' + (2 * n + 1) + '.', [{ m: n * n + ' + ' + (2 * n + 1) + ' = ' + (n + 1) * (n + 1) }], 'r1-ecart', { clavier: '' }); },
    () => { const k = rnd(2, 12), dir = Math.random() < 0.5, lit = Math.random() < 0.25;
      const [a, b] = lit ? pick([['x²', 'x'], ['x', 'x²'], [RAC('a'), 'a'], ['a', RAC('a')]]) : dir ? [k * k, k] : [k, k * k];
      const bonne = lit ? (a === 'x²' || a === 'a' ? 'le carré' : 'la racine carrée') : (dir ? 'le carré' : 'la racine carrée');
      return fq('r1-voca', 'Complète : « <strong>' + a + '</strong> est … de <strong>' + b + '</strong>. »', ['le carré', 'la racine carrée'], bonne === 'le carré' ? 0 : 1,
        bonne === 'le carré' ? a + ' est obtenu en multipliant ' + b + ' par lui-même.' : 'Le carré de ' + a + ' est ' + b + ', donc ' + a + ' est la racine carrée de ' + b + '.', [{ m: a + ' est ' + bonne + ' de ' + b + '.' }], 'Choisis :'); }
  ];
  const RAC4_2 = [
    () => { const k = pick([0, 1, rnd(2, 12), rnd(2, 12), rnd(4, 12)]);
      return statQ('Calcule sans calculatrice : <strong>' + RAC(k * k) + '</strong>', k, 'On cherche le nombre positif dont le carré est ' + k * k + '.', [{ m: RAC(k * k) + ' = ' + k + ' car ' + k + '² = ' + k * k }], 'r2-exacte', { clavier: '' }); },
    () => { const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), v = k / 10, c = k * k / 100;
      return statQ('Calcule sans calculatrice : <strong>' + RAC(dfmt(c)) + '</strong>', v, 'On cherche le nombre positif dont le carré est ' + dfmt(c) + '.', [{ m: RAC(dfmt(c)) + ' = ' + dfmt(v) + ' car ' + dfmt(v) + '² = ' + dfmt(c) }], 'r2-dec'); },
    () => { const n = nonCarre(2, 40);
      return statQ('Calcule : <strong>(' + RAC(n) + ')²</strong>', n, 'Par définition, le carré de ' + RAC(n) + ' est ' + n + '.', [{ m: '(' + RAC(n) + ')² = ' + RAC(n) + ' × ' + RAC(n) + ' = ' + n }], 'r2-carre-rac', { clavier: '' }); },
    () => { const k = rnd(2, 12), cas = rnd(0, 1);
      return cas ? statQ('Complète : <strong>… = ' + k + '²</strong> &nbsp; donc &nbsp; ' + RAC('…') + ' = ' + k + '.', k * k, k + '² = ' + k + ' × ' + k + '.', [{ m: k * k + ' = ' + k + '² donc ' + RAC(k * k) + ' = ' + k }], 'r2-trou', { prefixe: '… = ', clavier: '' })
        : statQ('Complète : <strong>' + k * k + ' = …²</strong> &nbsp; donc &nbsp; ' + RAC(k * k) + ' = …', k, 'Quel nombre multiplié par lui-même donne ' + k * k + ' ?', [{ m: k * k + ' = ' + k + '² donc ' + RAC(k * k) + ' = ' + k }], 'r2-trou', { prefixe: '… = ', clavier: '' }); },
    () => { const k = rnd(3, 12), n = nonCarre(3, 15);
      const L = [[RAC(k * k) + ' = ' + 2 * k, false, 'Prendre la racine carrée, ce n’est pas diviser par 2 : ' + RAC(k * k) + ' = ' + k + ' car ' + k + '² = ' + k * k + '.'],
        [RAC(k * k) + ' = ' + k, true, k + '² = ' + k * k + ' et ' + k + ' est positif.'],
        [M + k * k + ' a une racine carrée.', false, 'Un carré n’est jamais négatif : un nombre négatif n’a pas de racine carrée.'],
        [RAC(n) + ' = ' + n * n, false, RAC(n) + '² = ' + n + ', pas ' + n * n + '. C’est ' + n + '² qui vaut ' + n * n + '.'],
        ['(' + M + k + ')² = ' + k * k, true, '(' + M + k + ') × (' + M + k + ') = ' + k * k + '.'],
        ['Le carré de ' + k + ' est ' + 2 * k + '.', false, 'Le carré de ' + k + ' est ' + k + ' × ' + k + ' = ' + k * k + ', pas ' + k + ' × 2.'],
        [RAC(2) + ' = 1,4 exactement.', false, '1,4² = 1,96 ≠ 2 : 1,4 n’est qu’une valeur approchée de ' + RAC(2) + '.'],
        [RAC(0) + ' = 0', true, '0² = 0.'],
        ['La racine carrée d’un nombre positif est toujours positive ou nulle.', true, 'C’est la définition : la racine carrée est le nombre positif dont le carré est le nombre de départ.']];
      const [aff, vrai, exp] = pick(L);
      return fq('r2-vf', 'Vrai ou faux ? <strong>' + aff + '</strong>', VF, vrai ? 0 : 1, exp, [{ m: vrai ? 'Vrai' : 'Faux' }], 'Choisis :'); },
    () => { const k = rnd(3, 12), u = pick(['cm', 'm']);
      return statQ('Un carré a une aire de <strong>' + k * k + ' ' + u + '²</strong>. Quelle est la longueur de son côté ?', k, 'Si un carré a pour aire b, la longueur de son côté est ' + RAC('b') + '.', [{ m: RAC(k * k) + ' = ' + k + ' ' + u }], 'r2-cote', { prefixe: 'côté = ', suffixe: u, clavier: '' }); }
  ];
  const ordreTxt = (L) => L.map((x) => x.t).join(' &lt; ');
  const RAC4_3 = [
    () => { const n = nonCarre(2, 150), a = Math.floor(Math.sqrt(n)), h = Math.floor(n / 2);
      return qcmUniq('r3-encadrer', 'Encadre <strong>' + RAC(n) + '</strong> entre deux nombres entiers qui se suivent.', a + ' &lt; ' + RAC(n) + ' &lt; ' + (a + 1),
        [(a - 1) + ' &lt; ' + RAC(n) + ' &lt; ' + a, (a + 1) + ' &lt; ' + RAC(n) + ' &lt; ' + (a + 2), h + ' &lt; ' + RAC(n) + ' &lt; ' + (h + 1), (a - 2) + ' &lt; ' + RAC(n) + ' &lt; ' + (a - 1)].filter((s) => !s.startsWith('-')),
        'On encadre ' + n + ' par deux carrés parfaits qui se suivent.', [{ m: a * a + ' &lt; ' + n + ' &lt; ' + (a + 1) * (a + 1) }, { m: 'donc ' + a + ' &lt; ' + RAC(n) + ' &lt; ' + (a + 1) }], 'Choisis :'); },
    () => { const n = nonCarre(5, 150), a = Math.floor(Math.sqrt(n)), haut = Math.random() < 0.5;
      return statQ(haut ? 'Quel est le <strong>plus petit carré parfait supérieur</strong> à ' + n + ' ?' : 'Quel est le <strong>plus grand carré parfait inférieur</strong> à ' + n + ' ?', haut ? (a + 1) * (a + 1) : a * a,
        'Les carrés parfaits : 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144…', [{ m: a * a + ' &lt; ' + n + ' &lt; ' + (a + 1) * (a + 1) }], 'r3-parfait-proche', { clavier: '' }); },
    () => { const n = nonCarre(3, 150), a = Math.floor(Math.sqrt(n));
      return statQ('Sans calculatrice : ' + RAC(n) + ' est compris entre deux entiers qui se suivent. Quel est le <strong>plus petit</strong> des deux ?', a,
        'On encadre ' + n + ' par deux carrés parfaits qui se suivent.', [{ m: a * a + ' &lt; ' + n + ' &lt; ' + (a + 1) * (a + 1) + ' donc ' + a + ' &lt; ' + RAC(n) + ' &lt; ' + (a + 1) }], 'r3-entier', { clavier: '' }); },
    () => { const k = rnd(3, 12); let n; do { n = rnd(Math.max(2, (k - 1) * (k - 1)), (k + 1) * (k + 1)); } while (n === k * k && Math.random() < 0.7);
      const rep = n < k * k ? 0 : n > k * k ? 1 : 2, opts = [RAC(n) + ' &lt; ' + k, RAC(n) + ' &gt; ' + k, RAC(n) + ' = ' + k];
      return fq('r3-comparer', 'Compare sans calculatrice <strong>' + RAC(n) + '</strong> et <strong>' + k + '</strong>.', opts, rep,
        'On compare les carrés : ' + k + ' = ' + RAC(k * k) + '.', [{ m: k + ' = ' + RAC(k * k) + ' et ' + n + (rep === 0 ? ' &lt; ' : rep === 1 ? ' &gt; ' : ' = ') + k * k }, { m: opts[rep] }], 'Choisis :'); },
    () => { let k, a, b, L; do { k = rnd(3, 9); a = nonCarre(k * k - 2 * k + 2, (k + 1) * (k + 1) + 2 * k); b = nonCarre(k * k - 2 * k + 2, (k + 1) * (k + 1) + 2 * k);
        L = [{ t: String(k), v: k }, { t: String(k + 1), v: k + 1 }, { t: RAC(a), v: Math.sqrt(a) }, { t: RAC(b), v: Math.sqrt(b) }]; } while (a === b || new Set(L.map((x) => x.v)).size < 4);
      const bon = L.slice().sort((x, y) => x.v - y.v), faux1 = L.slice().sort((x, y) => (x.t.includes('√') ? +x.t.match(/>(\d+)</)[1] : x.v) - (y.t.includes('√') ? +y.t.match(/>(\d+)</)[1] : y.v));
      const autres = [ordreTxt(faux1)]; for (let i = 0; i < 12; i++) { const P = shuffle(L.slice()); if (P.findIndex((x) => x.v === k) < P.findIndex((x) => x.v === k + 1)) autres.push(ordreTxt(P)); }
      return qcmUniq('r3-ranger', 'Range dans l’ordre croissant, sans calculatrice : ' + shuffle(L.slice()).map((x) => x.t).join(' &nbsp;;&nbsp; '), ordreTxt(bon), autres,
        'On écrit les entiers sous forme de racines carrées : ' + k + ' = ' + RAC(k * k) + ' et ' + (k + 1) + ' = ' + RAC((k + 1) * (k + 1)) + ', puis on compare les nombres sous les racines.', [{ m: bon.map((x) => (x.t.includes('√') ? x.t : RAC(x.v * x.v))).join(' &lt; ') }, { m: ordreTxt(bon) }], 'Choisis :'); },
    () => { let lo, t, cand, s; for (;;) { lo = 10 * rnd(1, 10); const hi = lo + pick([40, 50, 60]); cand = []; for (let i = 1; i * i <= hi; i++) if (i * i > lo) cand.push(i * i); if (cand.length < 2) continue; t = pick(cand); s = sommeCh(t); if (cand.filter((c) => sommeCh(c) === s).length === 1) break; }
      const borne = Math.ceil((Math.max(...cand) + 1) / 10) * 10;
      return statQ('Devinette : je suis un <strong>carré parfait</strong> compris entre ' + lo + ' et ' + borne + '. La somme de mes chiffres est ' + s + '. Qui suis-je ?', t,
        'On liste les carrés parfaits entre ' + lo + ' et ' + borne + ', puis on calcule la somme de leurs chiffres.', [{ m: cand.filter((c) => c < borne).join(' ; ') }, { m: t + ' : ' + String(t).split('').join(' + ') + ' = ' + s }], 'r3-devinette', { prefixe: '', clavier: '' }); },
    () => { let k, m, L; do { k = rnd(5, 14); m = pick([10, 20, 25, 30, 40, 50, 60]); L = []; for (let x = k * k + 1; x < (k + 1) * (k + 1); x++) if (x % m === 0) L.push(x); } while (L.length !== 1);
      return statQ('Je suis un nombre entier, <strong>multiple de ' + m + '</strong>. Ma racine carrée est comprise entre ' + k + ' et ' + (k + 1) + '. Qui suis-je ?', L[0],
        k + ' &lt; ' + RAC('n') + ' &lt; ' + (k + 1) + ' donc ' + k * k + ' &lt; n &lt; ' + (k + 1) * (k + 1) + '.', [{ m: k * k + ' &lt; n &lt; ' + (k + 1) * (k + 1) }, { m: 'Le seul multiple de ' + m + ' : ' + L[0] }], 'r3-multiple', { prefixe: 'n = ', clavier: '' }); }
  ];
  RAC4_1.push(
    () => { const c = pick([rnd(2, 9) + pick([0, 0.5, 0.2, 0.4, 0.8]), pick([1.5, 2.5, 3.5, 6.4, 7.2, 0.9, 1.2, 4.8])]), A = Math.round(c * c * 10000) / 10000, u = pick(['cm', 'm']);
      return statQ('Un carré a pour côté <strong>' + dfmt(c) + ' ' + u + '</strong>. Quelle est son <strong>aire</strong> ?', A, 'Aire d’un carré = côté × côté.', [{ m: dfmt(c) + ' × ' + dfmt(c) + ' = ' + dfmt(A) + ' ' + u + '²' }], 'r1-aire-dec', { prefixe: 'aire = ', suffixe: u + '²' }); },
    () => { const n = rnd(1, 3), k = pick(['²', '³']), e = k === '²' ? 2 : 3; const x = pick([2, 3]), r = Math.pow(10, 2 * x);
      return statQ('Calcule sans calculatrice le carré de <strong>10<sup>' + x + '</sup></strong> (écris le résultat en nombre entier).', r, '10<sup>' + x + '</sup> = ' + Math.pow(10, x) + ', donc son carré est ' + Math.pow(10, x) + ' × ' + Math.pow(10, x) + '.', [{ m: '(10<sup>' + x + '</sup>)² = ' + Math.pow(10, x) + ' × ' + Math.pow(10, x) + ' = ' + r }], 'r1-puiss10', { clavier: '' }); }
  );
  RAC4_2.push(
    () => { const c = pick([1.1, 1.2, 1.3, 1.5, 2.5, 3.2, 6.4, 7.3, 8.1, 0.7, 0.9, 4.5, 5.6]), A = Math.round(c * c * 10000) / 10000, u = pick(['cm', 'm']);
      return statQ('Un carré a une aire de <strong>' + dfmt(A) + ' ' + u + '²</strong>. Quelle est la longueur de son <strong>côté</strong> ?', c, 'Le côté est la racine carrée de l’aire. On cherche le nombre dont le carré est ' + dfmt(A) + '.', [{ m: dfmt(c) + ' × ' + dfmt(c) + ' = ' + dfmt(A) + ', donc ' + RAC(dfmt(A)) + ' = ' + dfmt(c) + ' ' + u }], 'r2-cote-dec', { prefixe: 'côté = ', suffixe: u }); },
    () => { const x = pick([1, 2, 3]), r = Math.pow(10, 2 * x);
      return statQ('Calcule sans calculatrice : <strong>' + RAC(r.toLocaleString('fr-FR')) + '</strong>', Math.pow(10, x), 'On cherche le nombre dont le carré est ' + r.toLocaleString('fr-FR') + ' : c’est 10<sup>' + x + '</sup>.', [{ m: RAC(r.toLocaleString('fr-FR')) + ' = ' + Math.pow(10, x) + ' car ' + Math.pow(10, x) + '² = ' + r.toLocaleString('fr-FR') }], 'r2-puiss10', { clavier: '' }); }
  );
  const r2d = (x) => Math.round(x * 100) / 100, r1d = (x) => Math.round(x * 10) / 10;
  const RAC4_4 = [
    () => { const n = nonCarre(2, 400), [d, nom] = pick([[0, 'à l’unité'], [1, 'au dixième'], [2, 'au centième']]), v = Math.round(Math.sqrt(n) * 10 ** d) / 10 ** d;
      return statQ('Avec la calculatrice, donne l’arrondi ' + nom + ' de <strong>' + RAC(n) + '</strong>.', v, 'On tape √ puis ' + n + ' et on arrondit ' + nom + '.', [{ m: RAC(n) + ' ≈ ' + dfmt(r2d(Math.sqrt(n) * 1000) / 1000) + '… ≈ ' + dfmt(v) }], 'r4-arrondi', { prefixe: '≈ ' }); },
    () => { const A = nonCarre(20, 200), u = pick(['m', 'cm']);
      return qcmUniq('r4-exact', 'Un carré a une aire de <strong>' + A + ' ' + u + '²</strong>. Quelle est la <strong>longueur exacte</strong> de son côté ?', RAC(A) + ' ' + u, [dfmt(A / 2) + ' ' + u, dfmt(A / 4) + ' ' + u, A + '² ' + u],
        'Si un carré a pour aire b, la longueur exacte de son côté est ' + RAC('b') + '. On garde le symbole √ tant qu’on ne demande pas d’arrondi.', [{ m: 'côté = ' + RAC(A) + ' ' + u }], 'Choisis :'); },
    () => { const A = nonCarre(20, 200), v = r2d(Math.sqrt(A));
      return statQ('Le jardin de Lina est un carré d’aire <strong>' + A + ' m²</strong>. Donne la longueur de son côté, arrondie au centième.', v, 'Côté = racine carrée de l’aire.', [{ m: 'côté = ' + RAC(A) + ' ≈ ' + dfmt(v) + ' m' }], 'r4-cote', { prefixe: 'côté ≈ ', suffixe: 'm' }); },
    () => { const A = nonCarre(20, 200), P = 4 * Math.sqrt(A), v = r1d(P);
      return statQ('Un jardin carré a une aire de <strong>' + A + ' m²</strong>. Calcule son <strong>périmètre</strong>, arrondi au dixième.', v, 'On garde la valeur exacte du côté (' + RAC(A) + ') et on arrondit seulement à la fin.', [{ m: 'P = 4 × ' + RAC(A) + ' ≈ ' + dfmt(r2d(P * 100) / 100) + '… ≈ ' + dfmt(v) + ' m' }], 'r4-perimetre', { prefixe: 'P ≈ ', suffixe: 'm' }); },
    () => { const A = nonCarre(30, 400), P = 4 * Math.sqrt(A), rl = Math.ceil(P / 10), prix = pick([25, 30, 35, 40]), cout = Math.random() < 0.5;
      return statQ('Un jardin carré a une aire de <strong>' + A + ' m²</strong>. On veut l’entourer d’un grillage vendu en rouleaux de 10 m' + (cout ? ', à ' + prix + ' € le rouleau. <strong>Combien va-t-on payer ?</strong>' : '. <strong>Combien de rouleaux</strong> faut-il acheter ?'), cout ? rl * prix : rl,
        'Périmètre = 4 × ' + RAC(A) + ', puis on arrondit le nombre de rouleaux à l’entier supérieur (un rouleau entamé doit être acheté).', [{ m: 'P = 4 × ' + RAC(A) + ' ≈ ' + dfmt(r1d(P)) + ' m' }, { m: dfmt(r1d(P)) + ' ÷ 10 ≈ ' + dfmt(r2d(P / 10)) + ' → ' + rl + ' rouleaux' }].concat(cout ? [{ m: rl + ' × ' + prix + ' = ' + rl * prix + ' €' }] : []), cout ? 'r4-cout' : 'r4-rouleaux', { prefixe: '', suffixe: cout ? '€' : 'rouleaux', clavier: '' }); },
    () => { const k = rnd(5, 15);
      return statQ('Sans calculatrice : le terrain de Nora est un carré de <strong>' + k * k + ' m²</strong>. Quel est son <strong>périmètre</strong> ?', 4 * k, 'On cherche d’abord le côté : la racine carrée de l’aire.', [{ m: 'côté = ' + RAC(k * k) + ' = ' + k + ' m' }, { m: 'P = 4 × ' + k + ' = ' + 4 * k + ' m' }], 'r4-perim-exact', { prefixe: 'P = ', suffixe: 'm', clavier: '' }); }
  ];

  // ===== 4e (chapitre 9) : produits et quotients de relatifs =====
  const sg9 = () => (Math.random() < 0.55 ? -1 : 1), v9 = (m) => rnd(2, m) * sg9();
  const SIGNES3 = ['positif', 'négatif', 'nul'];
  const prodTxt = (f) => f.map((x, i) => fa(x, i === 0)).join(' × ');
  const r39 = (x) => Math.round(x * 1000) / 1000;
  const REL9_1 = [
    () => { const n = rnd(4, 5), zero = Math.random() < 0.15; let f; do { f = Array.from({ length: n }, () => pick([1, 2, 3, 5, 7, 8, 9, 11, 12, 0.5]) * sg9()); } while (!f.some((x) => x < 0));
      if (zero) f[rnd(1, n - 1)] = 0; const nn = f.filter((x) => x < 0).length, rep = zero ? 2 : nn % 2 ? 1 : 0;
      return fq('r9-signe-prod', 'Sans calculer, donne le signe du produit : <strong>' + prodTxt(f) + '</strong>', SIGNES3, rep,
        zero ? 'L’un des facteurs est 0 : le produit est nul.' : 'On compte les facteurs négatifs : ' + nn + ', c’est un nombre ' + (nn % 2 ? 'impair : le produit est négatif.' : 'pair : le produit est positif.'), [{ m: zero ? 'Produit nul' : nn + ' facteur' + (nn > 1 ? 's' : '') + ' négatif' + (nn > 1 ? 's' : '') + ' → ' + SIGNES3[rep] }], 'Choisis :'); },
    () => { const a = rnd(1, 15), b = rnd(2, 15), avant = Math.random() < 0.5, na = Math.random() < 0.5, nb2 = Math.random() < 0.5;
      const nbM = (avant ? 1 : 0) + (na ? 1 : 0) + (nb2 ? 1 : 0), e = (avant ? M : '') + F((na ? M : '') + a, (nb2 ? M : '') + b), rep = nbM % 2 ? 1 : 0;
      return fq('r9-signe-quot', 'Sans calculer, ce nombre est-il positif ou négatif ? &nbsp;<strong>' + e + '</strong>', ['positif', 'négatif'], rep,
        'Même règle que pour le produit. On compte les signes « ' + M + ' » : ' + nbM + (nbM % 2 ? ' (impair) : négatif.' : ' (pair) : positif.'), [{ m: e + ' est ' + ['positif', 'négatif'][rep] }], 'Choisis :'); },
    () => { const a = pick([0.2, 0.4, 0.5, 0.3, 0.7, 0.9, 1.2, 1.3, 1.5, 2.5, 0.1, 0.6]), b = pick([rnd(2, 9), rnd(2, 9), 10, 100, pick([30, 60])]); let sa, sb; do { sa = sg9(); sb = sg9(); } while (sa > 0 && sb > 0);
      let x = a * sa, y = b * sb; if (Math.random() < 0.5) [x, y] = [y, x]; const r = r39(x * y), e = fa(x, true) + ' × ' + fa(y);
      return relQ(e, r, signeTxt(Math.sign(x * y), 'le produit') + ' Puis ' + dfmt(Math.abs(x)) + ' × ' + dfmt(Math.abs(y)) + ' = ' + dfmt(Math.abs(r)) + '.', [{ m: e + ' = ' + num(r).replace('.', ',') }], 'r9-prod-dec'); },
    () => { const b = rnd(2, 9), q = pick([0.9, 0.5, 4.2, 2.1, 3.1, 7.1, 0.4, 1.2, 0.8, 4.9, 7.3]), a = r39(q * b); let sa, sb; do { sa = sg9(); sb = sg9(); } while (sa > 0 && sb > 0);
      const x = a * sa, y = b * sb, r = r39(x / y), frac = Math.random() < 0.4, e = frac ? F(dfmt(x), dfmt(y)) : fa(x, true) + ' ÷ ' + fa(y);
      return relQ(e, r, signeTxt(Math.sign(x * y), 'le quotient') + ' Puis ' + dfmt(a) + ' ÷ ' + b + ' = ' + dfmt(q) + '.', [{ m: e + ' = ' + dfmt(r) }], 'r9-quot-dec'); },
    () => { const b = rnd(2, 12), q = pick([rnd(2, 12), rnd(2, 9) * 10, pick([1.25, 1.5, 2.5, 0.5])]), a = r39(q * b * (q < 2 && !Number.isInteger(q) ? 4 : 1)), bb = q < 2 && !Number.isInteger(q) ? b * 4 : b;
      let sa, sb; do { sa = sg9(); sb = sg9(); } while (sa > 0 && sb > 0); const x = a * sa, y = bb * sb, r = r39(x / y), e = F(num(x), num(y));
      return relQ(e, r, signeTxt(Math.sign(x * y), 'le quotient') + ' Puis on divise les distances à zéro.', [{ m: e + ' = ' + dfmt(r) }], 'r9-quot-frac'); }
  ];
  const REL9_2 = [
    () => { const a = rnd(1, 12), k = rnd(0, 3), dec = k === 3 ? pick([0.3, 0.2, 0.5, 0.1]) : 0;
      const [e, r, t] = [[P(M + a) + '<sup>2</sup>', a * a, 'Le carré porte sur (' + M + a + ') : (' + M + a + ') × (' + M + a + ') = ' + a * a + '.'], [M + a + '<sup>2</sup>', -a * a, 'Le carré porte seulement sur ' + a + ' : ' + M + a + '<sup>2</sup> = ' + M + P(a + ' × ' + a) + ' = ' + M + a * a + '.'],
        [M + P(M + a) + '<sup>2</sup>', -a * a, '(' + M + a + ')<sup>2</sup> = ' + a * a + ', puis on prend l’opposé : ' + M + a * a + '.'], [P(M + dfmt(dec)) + '<sup>2</sup>', r39(dec * dec), '(' + M + dfmt(dec) + ') × (' + M + dfmt(dec) + ') = ' + dfmt(r39(dec * dec)) + '.']][k];
      return relQ(e, r, t, [{ m: e + ' = ' + dfmt(r) }], 'r9-carre'); },
    () => { const dec = Math.random() < 0.25; let a, x; if (dec) { a = pick([7, 5, -5, -0.2, 0.5, -0.5, 4]); x = pick([-0.2, 0.3, -2, 5, -0.4, 2]); if (Math.abs(a) < 1 && Math.abs(x) < 1) x = 5 * sg9(); } else { a = v9(11); x = v9(11); }
      const p = r39(a * x), e = Math.random() < 0.5 ? fa(a, true) + ' × ' + TROU + ' = ' + dfmt(p) : TROU + ' × ' + fa(a) + ' = ' + dfmt(p);
      return Object.assign(relQ(e, x, 'On cherche le nombre qui, multiplié par ' + dfmt(a) + ', donne ' + dfmt(p) + ' : on calcule ' + dfmt(p) + ' ÷ ' + fa(a) + '.', [{ m: '? = ' + dfmt(p) + ' ÷ ' + fa(a) + ' = ' + dfmt(x) }], 'r9-trou-mul'), { prefixe: '? = ' }); },
    () => { const d = v9(9), q = v9(9), a = d * q, quel = Math.random() < 0.5;
      return quel ? Object.assign(relQ(num(a) + ' ÷ ' + TROU + ' = ' + num(q), d, 'On cherche le diviseur : ' + num(a) + ' ÷ ' + fa(q) + '.', [{ m: '? = ' + num(a) + ' ÷ ' + fa(q) + ' = ' + num(d) }], 'r9-trou-div'), { prefixe: '? = ' })
        : Object.assign(relQ(TROU + ' ÷ ' + fa(d) + ' = ' + num(q), a, 'On cherche le dividende : on multiplie ' + num(q) + ' par ' + num(d) + '.', [{ m: '? = ' + num(q) + ' × ' + fa(d) + ' = ' + num(a) }], 'r9-trou-div'), { prefixe: '? = ' }); },
    () => { const n = pick([rnd(5, 20), pick([98, 99, 100, 101, 50, 37])]), r = n % 2 ? -1 : 1;
      return relQ('(' + M + '1) × (' + M + '1) × … × (' + M + '1), avec <strong>' + n + ' facteurs</strong> égaux à ' + M + '1', r, n + ' facteurs négatifs : c’est un nombre ' + (n % 2 ? 'impair, donc le produit est négatif.' : 'pair, donc le produit est positif.') + ' Et 1 × 1 × … × 1 = 1.', [{ m: '= ' + num(r) }], 'r9-moins1'); },
    () => { const k = rnd(0, 4); let f;
      if (k === 0) f = shuffle([25, rnd(2, 9), -4]).map((x) => x * (Math.random() < 0.3 ? -1 : 1));
      else if (k === 1) f = [2.5, -2, -3, -4].map((x) => Math.abs(x) * sg9()).concat([]);
      else if (k === 2) f = [100, -pick([0.07, 0.03, 0.05, 0.09]), 2, 5, -20].map((x, i) => (i ? x : x));
      else if (k === 3) f = [-5, -pick([2, 4]), -pick([20, 30]), 0.5];
      else f = shuffle([v9(9), 0, v9(7), pick([-0.5, 0.5, -32])]);
      const pr = r39(f.reduce((a, b) => a * b, 1)) + 0, e = prodTxt(f), nn = f.filter((x) => x < 0).length;
      return relQ(e, pr, f.includes(0) ? 'L’un des facteurs est 0 : le produit est nul.' : nn + ' facteur' + (nn > 1 ? 's' : '') + ' négatif' + (nn > 1 ? 's' : '') + ' : le produit est ' + (nn % 2 ? 'négatif' : 'positif') + '. On regroupe les facteurs malins (25 × 4 = 100, 2 × 5 = 10, 0,5 × 2 = 1…).', [{ m: e + ' = ' + dfmt(pr) }], 'r9-malin'); }
  ];
  const REL9_3 = [
    () => { let a, b, c, d, N, D; do { a = v9(10); b = v9(10); c = v9(6); d = v9(6); N = a * b; D = c * d; } while (N % D !== 0 || Math.abs(N / D) > 30);
      const e = F(fa(a, true) + ' × ' + fa(b), fa(c, true) + ' × ' + fa(d)), r = N / D, nn = [a, b, c, d].filter((x) => x < 0).length;
      return relQ(e, r, nn + ' nombre' + (nn > 1 ? 's' : '') + ' négatif' + (nn > 1 ? 's' : '') + ' en tout : le quotient est ' + (nn % 2 ? 'négatif.' : 'positif.') + ' On calcule le numérateur et le dénominateur.', [{ m: e + ' = ' + F(num(N), num(D)) }, { m: '= ' + num(r) }], 'r9-quot-prod'); },
    () => { const k = rnd(0, 5); let e, r, L;
      if (k === 0) { const b = v9(6), q = v9(6), a = b * q, c = v9(9), d = v9(9); e = num(a) + ' ÷ ' + fa(b) + ' + ' + fa(c) + ' × ' + fa(d); r = q + c * d; L = [{ m: e }, { m: '= ' + num(q) + plusR(c * d) }, { m: '= ' + num(r) }]; }
      else if (k === 1) { const a = rnd(2, 20), b = rnd(2, 9), c = v9(9); e = a + ' ' + M + ' ' + b + ' × ' + fa(c); r = a - b * c; L = [{ m: e }, { m: '= ' + a + ' ' + M + ' ' + fa(b * c) }, { m: '= ' + num(r) }]; }
      else if (k === 2) { let c, q, s0, a, b; do { c = v9(6); q = v9(5); s0 = c * q; a = rnd(1, 15); b = a - s0; } while (b < 1 || b > 25); e = P(a + ' ' + M + ' ' + b) + ' ÷ ' + fa(c); r = q; L = [{ m: e }, { m: '= ' + fa(s0, true) + ' ÷ ' + fa(c) }, { m: '= ' + num(r) }]; }
      else if (k === 3) { const b = v9(9), q = v9(9), a = b * q, c = rnd(2, 6) * sg9(); e = num(a) + ' ÷ ' + fa(b) + ' × ' + fa(c); r = q * c; L = [{ m: e, c: 'De gauche à droite.' }, { m: '= ' + fa(q, true) + ' × ' + fa(c) }, { m: '= ' + num(r) }]; }
      else if (k === 4) { const b = v9(9), q = v9(9), a = b * q, c = rnd(2, 9), k2 = rnd(2, 4) * sg9(); e = fa(k2, true) + ' × [' + num(a) + ' ÷ ' + fa(b) + ' ' + M + ' ' + c + ']'; r = k2 * (q - c); L = [{ m: e }, { m: '= ' + fa(k2, true) + ' × [' + num(q) + ' ' + M + ' ' + c + ']' }, { m: '= ' + fa(k2, true) + ' × ' + fa(q - c) }, { m: '= ' + num(r) }]; }
      else { const a = rnd(2, 6), b = rnd(2, 6), c = rnd(10, 30), t = rnd(0, 1); if (t) { e = P(M + a) + '<sup>2</sup> ' + M + ' ' + P(M + b) + '<sup>2</sup>'; r = a * a - b * b; L = [{ m: e }, { m: '= ' + a * a + ' ' + M + ' ' + b * b }, { m: '= ' + num(r) }]; } else { e = c + ' ' + M + ' ' + P(M + a) + '<sup>2</sup>'; r = c - a * a; L = [{ m: e }, { m: '= ' + c + ' ' + M + ' ' + a * a }, { m: '= ' + num(r) }]; } }
      return relQ(e, r, 'Priorités : parenthèses et crochets, puis carrés, puis × et ÷ (de gauche à droite), puis + et −.', L, 'r9-prio'); },
    () => { let a, b, c, d, e2, N, D; do { a = rnd(2, 9) * sg9(); b = rnd(2, 9) * sg9(); c = rnd(2, 5) * sg9(); d = rnd(2, 5); e2 = rnd(2, 6); N = a * b; D = c * c - d * e2; } while (D === 0 || N % D !== 0 || Math.abs(N / D) > 20);
      const ex = F(fa(a, true) + ' × ' + fa(b), (c < 0 ? P(M + -c) : c) + '<sup>2</sup> ' + M + ' ' + d + ' × ' + e2), r = N / D;
      return relQ(ex, r, 'Avec un trait de fraction, on calcule d’abord le numérateur et le dénominateur (le carré avant la multiplication, puis la soustraction).', [{ m: ex + ' = ' + F(num(N), c * c + ' ' + M + ' ' + d * e2) }, { m: '= ' + F(num(N), num(D)) + ' = ' + num(r) }], 'r9-prio-frac'); },
    () => { const k = rnd(0, 2); let calc, bonne;
      if (k === 0) { const a = rnd(5, 12), b = rnd(2, 4), c = rnd(2, 5); calc = a + ' ' + M + ' ' + b + ' × (' + M + c + ') = ' + (a - b) + ' × (' + M + c + ') = ' + num((a - b) * -c); bonne = 'La multiplication est prioritaire : il fallait calculer ' + b + ' × (' + M + c + ') d’abord. Résultat : ' + num(a + b * c) + '.'; }
      else if (k === 1) { const a = rnd(3, 9); calc = M + a + '<sup>2</sup> = ' + a * a; bonne = 'Le carré porte seulement sur ' + a + ' : ' + M + a + '<sup>2</sup> = ' + M + a * a + '.'; }
      else { const a = rnd(2, 9), b = rnd(2, 9); calc = M + a + ' ' + M + ' ' + b + ' = ' + a * b + ', car « moins par moins donne plus »'; bonne = 'C’est une soustraction, pas un produit : ' + M + a + ' ' + M + ' ' + b + ' = ' + M + (a + b) + '.'; }
      const autres = ['Il n’y a pas d’erreur.', 'Le carré porte seulement sur le nombre, sans le signe : le résultat est négatif.', 'La multiplication est prioritaire sur la soustraction.', 'C’est une soustraction, pas un produit : la règle des signes ne s’applique pas.'].filter((t) => !bonne.startsWith(t.slice(0, 20)));
      return qcmUniq('r9-erreur', 'Un élève a écrit : <strong>' + calc + '</strong>. Quelle est son erreur ?', bonne, autres.slice(0, 3), 'Relis bien le calcul : priorités, carré, ou confusion entre somme et produit.', [{ m: bonne }], 'Choisis :'); }
  ];
  // Problèmes
  const MOTS9 = ['MATHEMATIQUES', 'MULTIPLICATION', 'DIVISION', 'RELATIF', 'COLLEGE', 'NEGATIF', 'POSITIF', 'QUOTIENT', 'PRODUIT', 'CALCUL', 'FRACTION', 'TABLEAU', 'NOMBRE', 'PRIORITE', 'OPERATION', 'TEMPERATURE'];
  function pyramide(base, mil, haut) { const c = (x) => '<span class="pyr-c' + (x === '?' ? ' pyr-q' : '') + '">' + (x === '?' ? '?' : x === '' ? '&nbsp;' : dfmt(x)) + '</span>';
    return '</p><div class="pyr"><div>' + c(haut) + '</div><div>' + mil.map(c).join('') + '</div><div>' + base.map(c).join('') + '</div></div><p class="txt">'; }
  const REL9P_1 = [
    () => { const d = pick([5, 8, 12, 15, 20, 25]), t = rnd(3, 12), r = -d * t;
      return relQ(pt('Un sous-marin part de la surface (altitude 0 m) et descend de ' + d + ' m par minute. Quelle est son <strong>altitude</strong> au bout de ' + t + ' minutes ?'), r, 'Descendre de ' + d + ' m par minute, c’est ' + M + d + ' m par minute.', [{ m: t + ' × (' + M + d + ') = ' + num(r) + ' m' }], 'p9-alt'); },
    () => { const d = pick([5, 8, 12, 15, 20, 25]), t = rnd(4, 15), H = d * t;
      return Object.assign(relQ(pt('Un sous-marin part de la surface et descend de ' + d + ' m par minute. Au bout de combien de minutes atteint-il l’altitude <strong>' + M + H + ' m</strong> ?'), t, 'On cherche combien de fois ' + M + d + ' pour arriver à ' + M + H + '.', [{ m: '(' + M + H + ') ÷ (' + M + d + ') = ' + t + ' minutes' }], 'p9-temps'), { prefixe: '', suffixe: 'min' }); },
    () => { const T0 = rnd(2, 12), b = pick([2.5, 1.5, 3, 2, 0.5]), h = rnd(3, 9), r = r39(T0 - b * h);
      return Object.assign(relQ(pt('Une alpiniste part du camp de base où il fait ' + T0 + ' °C. À chaque heure de montée, la température baisse de ' + dfmt(b) + ' °C. Quelle température fait-il après <strong>' + h + ' heures</strong> de montée ?'), r, 'Température = ' + T0 + ' + ' + h + ' × (' + M + dfmt(b) + ').', [{ m: T0 + ' + ' + h + ' × (' + M + dfmt(b) + ') = ' + T0 + ' ' + M + ' ' + dfmt(r39(b * h)) + ' = ' + dfmt(r) + ' °C' }], 'p9-temp'), { suffixe: '°C' }); },
    () => { const a = rnd(2, 5), b = rnd(1, 4), x = rnd(1, 8), y = rnd(2, 10), r = a * x - b * y, nom = pick(['Tom', 'Zoé', 'Nina', 'Ilyes', 'Sarah']);
      return Object.assign(relQ(pt('À un jeu, une bonne réponse rapporte ' + a + ' points et une mauvaise réponse en fait perdre ' + b + '. ' + nom + ' a ' + x + ' bonnes réponses et ' + y + ' mauvaises. Quel est son <strong>score</strong> ?'), r, 'Score = ' + x + ' × ' + a + ' + ' + y + ' × (' + M + b + ').', [{ m: x + ' × ' + a + ' + ' + y + ' × (' + M + b + ') = ' + a * x + ' ' + M + ' ' + b * y + ' = ' + num(r) }], 'p9-score'), { prefixe: 'Score = ' }); }
  ];
  const REL9P_2 = [
    () => { const mul = Math.random() < 0.5, k = rnd(2, 6), c = rnd(2, 15), x0 = mul ? v9(12) : 4 * v9(15) * (k === 4 ? 1 : 1);
      const xs = mul ? x0 : k * rnd(2, 15) * sg9(), r = mul ? xs * k + c : xs / k - c;
      const prog = mul ? '<li>Multiplier par ' + k + '.</li><li>Ajouter ' + c + '.</li>' : '<li>Diviser par ' + k + '.</li><li>Soustraire ' + c + '.</li>';
      return relQ(pt('Programme de calcul :</p><ul class="prog9">' + '<li>Choisir un nombre.</li>' + prog + '</ul><p class="txt">Quel résultat obtient-on en choisissant <strong>' + num(xs) + '</strong> ?'), r, 'On applique les étapes dans l’ordre.', [{ m: mul ? fa(xs, true) + ' × ' + k + ' = ' + num(xs * k) + ' ; ' + num(xs * k) + ' + ' + c + ' = ' + num(r) : fa(xs, true) + ' ÷ ' + k + ' = ' + num(xs / k) + ' ; ' + num(xs / k) + ' ' + M + ' ' + c + ' = ' + num(r) }], 'p9-prog'); },
    () => { const mul = Math.random() < 0.5, k = rnd(2, 6), c = rnd(2, 15), xs = mul ? v9(15) : k * rnd(2, 15) * sg9(), r = mul ? xs * k + c : xs / k - c;
      const prog = mul ? '<li>Multiplier par ' + k + '.</li><li>Ajouter ' + c + '.</li>' : '<li>Diviser par ' + k + '.</li><li>Soustraire ' + c + '.</li>';
      return Object.assign(relQ(pt('Programme de calcul :</p><ul class="prog9"><li>Choisir un nombre.</li>' + prog + '</ul><p class="txt">Quel nombre faut-il choisir pour obtenir <strong>' + num(r) + '</strong> ?'), xs, 'On remonte le programme avec les opérations inverses.', [{ m: mul ? '(' + num(r) + ' ' + M + ' ' + c + ') ÷ ' + k + ' = ' + num(xs) : '(' + num(r) + ' + ' + c + ') × ' + k + ' = ' + num(xs) }], 'p9-prog-inv'), { prefixe: 'nombre = ' }); },
    () => { const n = pick([5, 7, 7, 4]); let L, s; do { L = Array.from({ length: n }, () => rnd(-9, 5)); s = L.reduce((a, b) => a + b, 0); } while (!Number.isInteger(s * 10 / n) || s >= 0);
      const m = s / n; return Object.assign(relQ(pt('Températures relevées à 8 h pendant ' + n + ' jours, en °C : ' + L.map(num).join(' ; ') + '. Calcule la <strong>température moyenne</strong>.'), m, 'Moyenne = somme des températures ÷ ' + n + '.', [{ m: 'Somme : ' + num(s) }, { m: num(s) + ' ÷ ' + n + ' = ' + dfmt(m) + ' °C' }], 'p9-moyenne'), { suffixe: '°C' }); },
    () => { const mot = pick(MOTS9), v = mot.split('').filter((c) => 'AEIOUY'.includes(c)).length, cs = mot.length - v, r = cs - 2 * v;
      return Object.assign(relQ(pt('Dans un mot, chaque consonne vaut 1 point et chaque voyelle vaut ' + M + '2 points. Quel est le score du mot <strong>' + mot + '</strong> ?'), r, 'On compte les consonnes et les voyelles (A, E, I, O, U, Y).', [{ m: cs + ' consonnes et ' + v + ' voyelles' }, { m: cs + ' × 1 + ' + v + ' × (' + M + '2) = ' + cs + ' ' + M + ' ' + 2 * v + ' = ' + num(r) }], 'p9-mot'), { prefixe: 'Score = ' }); }
  ];
  const REL9P_3 = [
    () => { let b; do { b = [v9(5), pick([-1, 1, 2, -2, 3, -3, 0.5, -0.5]), v9(5)]; } while (!b.some((x) => x < 0));
      const m = [r39(b[0] * b[1]), r39(b[1] * b[2])], h = r39(m[0] * m[1]), cas = rnd(0, 1);
      if (cas === 0) return Object.assign(relQ(pt('Pyramide multiplicative : chaque case est le <strong>produit</strong> des deux cases juste en dessous. Quel nombre faut-il écrire en haut ?' + pyramide(b, ['', ''], '?')), h, 'On remplit la ligne du milieu, puis la case du haut.', [{ m: fa(b[0], true) + ' × ' + fa(b[1]) + ' = ' + dfmt(m[0]) + ' ; ' + fa(b[1], true) + ' × ' + fa(b[2]) + ' = ' + dfmt(m[1]) }, { m: fa(m[0], true) + ' × ' + fa(m[1]) + ' = ' + dfmt(h) }], 'p9-pyr'), { prefixe: '? = ' });
      return Object.assign(relQ(pt('Pyramide multiplicative : chaque case est le <strong>produit</strong> des deux cases juste en dessous. Quel nombre manque en bas ?' + pyramide([b[0], '?', b[2]], [m[0], ''], '')), b[1], 'On cherche le nombre qui, multiplié par ' + dfmt(b[0]) + ', donne ' + dfmt(m[0]) + '.', [{ m: dfmt(m[0]) + ' ÷ ' + fa(b[0]) + ' = ' + dfmt(b[1]) }], 'p9-pyr'), { prefixe: '? = ' }); },
    () => { const a = rnd(2, 5), b = rnd(1, 4), N = pick([10, 12, 15, 20]), maxi = Math.random() < 0.3;
      return Object.assign(relQ(pt('À un jeu de ' + N + ' questions, une bonne réponse rapporte ' + a + ' points et une mauvaise en fait perdre ' + b + '. On répond à toutes les questions. Quel est le <strong>plus ' + (maxi ? 'grand' : 'petit') + ' score</strong> possible ?'), maxi ? a * N : -b * N, maxi ? 'Toutes les réponses sont bonnes.' : 'Toutes les réponses sont fausses.', [{ m: maxi ? N + ' × ' + a + ' = ' + a * N : N + ' × (' + M + b + ') = ' + num(-b * N) }], 'p9-extreme'), { prefixe: 'Score = ' }); },
    () => { const a = rnd(2, 5), b = rnd(1, 4), N = pick([10, 12, 14, 15, 20]), x = b * N / (a + b), oui = Number.isInteger(x);
      return fq('p9-zero', 'À un jeu de ' + N + ' questions, une bonne réponse rapporte ' + a + ' points et une mauvaise en fait perdre ' + b + '. Peut-on obtenir <strong>exactement 0 point</strong> en répondant aux ' + N + ' questions ?', ['Oui', 'Non'], oui ? 0 : 1,
        'Avec x bonnes réponses : ' + a + 'x ' + M + ' ' + b + '(' + N + ' ' + M + ' x) = 0, donc ' + (a + b) + 'x = ' + b * N + '.', [{ m: 'x = ' + b * N + ' ÷ ' + (a + b) + (oui ? ' = ' + x + ' : oui (' + x + ' bonnes et ' + (N - x) + ' mauvaises).' : ' n’est pas un nombre entier : non.') }], 'Choisis :'); }
  ];

  // ===== 4e (chapitre 10) : multiplier et diviser des fractions =====
  const fr10 = (n, d) => F(num(n), num(d)), frQ = (q, premier) => frS(q.n, q.d, premier);
  const qad = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d), qsb = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d), qml = (x, y) => Q(x.n * y.n, x.d * y.d), qdv = (x, y) => Q(x.n * y.d, x.d * y.n);
  const fracA = (dmax, nmax) => { let n, d; do { d = rnd(2, dmax); n = rnd(1, nmax || d * 2); } while (gcd(n, d) !== 1 || n === d); return Q(n, d); };
  const fracP = (dmax) => { let n, d; do { d = rnd(2, dmax); n = rnd(1, d - 1); } while (gcd(n, d) !== 1); return Q(n, d); };
  const fQ = (enonce, r, texte, lignes, cat, opts) => { const q = Object.assign(nbQ(enonce, r, { clavier: '-/', irreductible: true, cat, correction: { texte, lignes } }), opts || {});
    const m = /^(Calcule et simplifie|Simplifie avant de calculer|Calcule) : (.+)$/.exec(enonce); if (m) { q.enonce = m[2]; q.consigne = m[1] + '.'; } return q; };
  const UNITES10 = [['€', 'de 60 €', 60], ['élèves', 'de 45 élèves', 45], ['km', 'de 42 km', 42], ['min', 'de 90 min', 90], ['L', 'de 50 L', 50], ['h', 'de 24 h', 24]];
  const FRAC10_1 = [
    () => { const d = pick([3, 4, 5, 6, 8, 10]), n = pick([1, 2, 3, 4, 5, 7].filter((x) => x < d && gcd(x, d) === 1)), u = pick(['€', 'élèves', 'km', 'min', 'L', 'h']), N = d * rnd(2, 12), r = n * N / d;
      return fQ('Calcule les <strong>' + F(n, d) + ' de ' + N + ' ' + u + '</strong>.', Q(r), 'Prendre une fraction d’un nombre, c’est multiplier : ' + F(n, d) + ' × ' + N + '.', [{ m: F(n, d) + ' × ' + N + ' = ' + F(n + ' × ' + N, d) + ' = ' + F(n * N, d) + ' = ' + r + ' ' + u }], 'f10-qte', { suffixe: u, clavier: '' }); },
    () => { const a = fracA(9, 8), b = fracA(9, 8), r = qml(a, b), e = frQ(a, true) + ' × ' + frQ(b);
      return fQ('Calcule et simplifie : ' + e, r, 'On multiplie les numérateurs entre eux et les dénominateurs entre eux.', [{ m: e + ' = ' + F(a.n + ' × ' + b.n, a.d + ' × ' + b.d) + ' = ' + F(a.n * b.n, a.d * b.d) }].concat(r.d !== a.d * b.d ? [{ m: '= ' + fracRes(r), c: 'On simplifie.' }] : []), 'f10-prod'); },
    () => { const k = rnd(2, 9) * (Math.random() < 0.3 ? -1 : 1), a = fracA(12, 11), r = qml(Q(k), a), e = num(k) + ' × ' + frQ(a);
      return fQ('Calcule et simplifie : ' + e, r, 'Un entier s’écrit avec le dénominateur 1 : ' + num(k) + ' = ' + F(num(k), 1) + '. On ne multiplie que le numérateur.', [{ m: e + ' = ' + F(num(k) + ' × ' + a.n, a.d) + ' = ' + fracRes(r) }], 'f10-entier'); },
    () => { const a = fracA(9, 9), neg = Math.random() < 0.3, r = qml(a, a), e = '(' + (neg ? M : '') + F(a.n, a.d) + ')<sup>2</sup>';
      return fQ('Calcule : ' + e, r, 'Le carré d’une fraction : on élève au carré le numérateur et le dénominateur.' + (neg ? ' Un carré est toujours positif.' : ''), [{ m: e + ' = ' + F(a.n + '<sup>2</sup>', a.d + '<sup>2</sup>') + ' = ' + fracRes(r) }], 'f10-carre'); },
    () => { let s; do { s = [0, 0, 0, 0].map(() => (Math.random() < 0.45 ? -1 : 1)); } while (s.every((x) => x > 0));
      const ent = Math.random() < 0.25; let a = rnd(1, 9), b = rnd(2, 9), c = rnd(1, 9), d = rnd(2, 9);
      const e = ent ? num(s[0] * a) + ' × ' + fr10(s[2] * c, s[3] * d) : fr10(s[0] * a, s[1] * b) + ' × ' + fr10(s[2] * c, s[3] * d);
      const nn = ent ? [s[0], s[2], s[3]] : s, neg = nn.filter((x) => x < 0).length % 2, r = ent ? Q(s[0] * a * s[2] * c, s[3] * d) : Q(s[0] * a * s[2] * c, s[1] * b * s[3] * d);
      return fQ('Calcule et simplifie : ' + e, r, 'On détermine d’abord le signe : ' + nn.filter((x) => x < 0).length + ' signe(s) « ' + M + ' », donc le résultat est ' + (neg ? 'négatif.' : 'positif.'), [{ m: e + ' = ' + (neg ? M : '') + F(a + ' × ' + c, (ent ? '' : b + ' × ') + d) + ' = ' + fracRes(r) }], 'f10-signes'); },
    () => { let a, b, c, d, r; do { a = rnd(2, 50); b = rnd(2, 40); c = rnd(2, 50); d = rnd(2, 40); r = Q(a * c, b * d); } while (gcd(a, d) < 3 || gcd(c, b) < 3 || r.d === 1 || r.n > 30 || r.d > 30 || a === b || c === d);
      const sg = Math.random() < 0.35 ? -1 : 1; if (sg < 0) { r = Q(-r.n, r.d); }
      const e = (sg < 0 ? fr10(-a, b) : F(a, b)) + ' × ' + F(c, d);
      return fQ('Simplifie avant de calculer : ' + e, r, 'On écrit le produit sur une seule fraction, on décompose pour faire apparaître les facteurs communs, puis on simplifie.', [{ m: e + ' = ' + (sg < 0 ? M : '') + F(a + ' × ' + c, b + ' × ' + d) }, { m: '= ' + fracRes(r) }], 'f10-simplif'); },
    () => { const k = rnd(0, 2), E = ['Il faut aussi multiplier les dénominateurs entre eux.', 'Le nombre entier ne multiplie que le numérateur.', 'Pour multiplier, on ne met pas au même dénominateur.', 'Il n’y a pas d’erreur.']; let calc, juste;
      if (k === 0) { const b = rnd(3, 9), a = rnd(1, b - 1), c = rnd(1, 9); calc = F(a, b) + ' × ' + F(c, b) + ' = ' + F(a * c, b); juste = F(a * c, b * b); }
      else if (k === 1) { const kk = rnd(2, 6), b = rnd(3, 9), a = rnd(1, b - 1); calc = kk + ' × ' + F(a, b) + ' = ' + F(kk * a, kk * b); juste = fracRes(Q(kk * a, b)); }
      else { const b = 2, d = 4, a = 1, c = pick([1, 3]); calc = F(a, b) + ' × ' + F(c, d) + ' = ' + F(2 * a, 4) + ' × ' + F(c, d) + ' = ' + F(2 * a * c, 4); juste = fracRes(Q(a * c, b * d)); }
      return qcmUniq('f10-erreur', 'Un élève a écrit : <strong>' + calc + '</strong>. Quelle est son erreur ?', E[k], E.filter((x, i) => i !== k), 'On multiplie les numérateurs entre eux et les dénominateurs entre eux.', [{ m: 'Résultat correct : ' + juste }], 'Choisis :'); }
  ];
  const DEC_INV = [[0.25, Q(4)], [0.5, Q(2)], [0.2, Q(5)], [0.4, Q(5, 2)], [0.75, Q(4, 3)], [1.25, Q(4, 5)], [2.5, Q(2, 5)], [0.1, Q(10)]];
  const FRAC10_2 = [
    () => { const k = rnd(0, 5); let disp, r;
      if (k === 0) { const n = rnd(2, 12) * (Math.random() < 0.4 ? -1 : 1); disp = num(n); r = Q(1, n); }
      else if (k <= 2) { const a = fracA(12, 11), s = Math.random() < 0.4 ? -1 : 1; disp = (s < 0 ? M : '') + F(a.n, a.d); r = Q(s * a.d, a.n); }
      else if (k === 3) { const a = fracA(9, 9); disp = fr10(a.n, -a.d); r = Q(-a.d, a.n); }
      else { const [x, inv] = pick(DEC_INV); disp = dfmt(x); r = inv; }
      return fQ('Quel est l’<strong>inverse</strong> de ' + disp + ' ?', r, 'Deux nombres sont inverses si leur produit est 1. L’inverse garde le signe.', [{ m: 'Inverse de ' + disp + ' : ' + fracRes(r) }, { m: disp + ' × ' + frQ(r) + ' = 1' }], 'f10-inverse', { prefixe: 'Inverse = ' }); },
    () => { const a = fracA(9, 9), k = rnd(1, 4), t = rnd(0, 2); let y, quoi;
      if (t === 0) { y = Math.random() < 0.5 ? F(a.d * k, a.n * k) : F(a.d, a.n); quoi = 'Inverses'; }
      else if (t === 1) { y = Math.random() < 0.5 ? fr10(-a.n * k, a.d * k) : fr10(a.n * k, -a.d * k); quoi = 'Opposés'; }
      else { y = Math.random() < 0.5 ? fr10(a.d * k, -a.n * k) : F(a.d * k + 1, a.n * k); quoi = 'Ni inverses ni opposés'; }
      return fq('f10-inv-opp', 'Les nombres <strong>' + F(a.n, a.d) + '</strong> et <strong>' + y + '</strong> sont-ils inverses ou opposés ?', ['Inverses', 'Opposés', 'Ni inverses ni opposés'], ['Inverses', 'Opposés', 'Ni inverses ni opposés'].indexOf(quoi),
        'Inverses : leur produit vaut 1. Opposés : leur somme vaut 0.', [{ m: quoi }], 'Choisis :'); },
    () => { const k = rnd(0, 2); let disp, r;
      if (k === 0) { const a = fracA(9, 9), s = Math.random() < 0.4 ? -1 : 1; disp = fr10(s * a.n, a.d); r = Q(s * a.d, a.n); } else if (k === 1) { const n = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1); disp = num(n); r = Q(1, n); } else { const n = rnd(2, 12); disp = F(1, n); r = Q(n); }
      return fQ('Complète : <strong>' + disp + ' × ' + TROU + ' = 1</strong>', r, 'Le nombre cherché est l’inverse de ' + disp + '.', [{ m: '? = ' + fracRes(r) }], 'f10-trou-inv', { prefixe: '? = ' }); },
    () => { const n = pick([2, 3, 4, 5, 8, 10]), cas = rnd(0, 1); let disp, r;
      if (cas === 0) { const k = rnd(2, 9); disp = String(k); r = k * n; } else { const b = pick([2, 4].filter((x) => n % x === 0 && x < n)); if (!b) { const k = rnd(2, 6); disp = String(k); r = k * n; } else { disp = F(1, b); r = n / b; } }
      return fQ('Combien de fois <strong>' + F(1, n) + '</strong> dans <strong>' + disp + '</strong> ?', Q(r), 'On divise : ' + disp + ' ÷ ' + F(1, n) + ' = ' + disp + ' × ' + n + '.', [{ m: disp + ' ÷ ' + F(1, n) + ' = ' + disp + ' × ' + n + ' = ' + r }], 'f10-combien', { prefixe: '', clavier: '' }); },
    () => { const k = rnd(0, 3); let a, b, e, r, L;
      if (k <= 1) { a = fracA(9, 9); b = fracA(9, 9); const s = k === 1 ? -1 : 1; if (k === 1 && Math.random() < 0.5) { e = frQ(a, true) + ' ÷ ' + P(M + F(b.n, b.d)); } else e = frQ(a, true) + ' ÷ ' + (s < 0 ? fr10(b.n, -b.d) : F(b.n, b.d)); r = qdv(a, Q(s * b.n, b.d)); L = [{ m: e + ' = ' + frQ(a, true) + ' × ' + (s < 0 ? P(M + F(b.d, b.n)) : F(b.d, b.n)) }, { m: '= ' + fracRes(r) }]; }
      else if (k === 2) { a = fracA(9, 9); const n = rnd(2, 9); e = frQ(a, true) + ' ÷ ' + n; r = qdv(a, Q(n)); L = [{ m: e + ' = ' + frQ(a, true) + ' × ' + F(1, n) }, { m: '= ' + fracRes(r) }]; }
      else { b = fracA(9, 9); const n = rnd(2, 9); e = n + ' ÷ ' + frQ(b); r = qdv(Q(n), b); L = [{ m: e + ' = ' + n + ' × ' + F(b.d, b.n) }, { m: '= ' + fracRes(r) }]; }
      return fQ('Calcule et simplifie : ' + e, r, 'Diviser par un nombre, c’est multiplier par son inverse : on garde la 1<sup>re</sup> fraction et on inverse la 2<sup>e</sup>.', L, 'f10-div'); },
    () => { let a, b, c, d, r; do { a = rnd(2, 30); b = rnd(2, 15); c = rnd(2, 30); d = rnd(2, 40); r = Q(a * d, b * c); } while (gcd(a, c) < 3 || gcd(d, b) < 2 || Math.abs(r.n) > 30 || r.d > 20 || a === b || c === d);
      const sg = Math.random() < 0.4; const e = (sg ? fr10(-a, b) : F(a, b)) + ' ÷ ' + F(c, d); if (sg) r = Q(-r.n, r.d);
      return fQ('Calcule et simplifie : ' + e, r, 'On multiplie par l’inverse, puis on simplifie avant de calculer.', [{ m: e + ' = ' + (sg ? fr10(-a, b) : F(a, b)) + ' × ' + F(d, c) }, { m: '= ' + (sg ? M : '') + F(a + ' × ' + d, b + ' × ' + c) + ' = ' + fracRes(r) }], 'f10-div-simplif'); },
    () => { const n = rnd(3, 9), d = pick([3, 4, 5, 6]), N = d * rnd(2, 6), bon = Math.random() < 0.5, R = bon ? 2 * N / d : 2 * N / d + pick([1, 2, -1]);
      const L = [['Pour multiplier deux fractions, il faut les mettre au même dénominateur.', false, 'C’est seulement pour additionner ou soustraire.'], ['L’inverse de ' + F(n, 2) + ' est ' + M + F(n, 2) + '.', false, 'C’est l’opposé. L’inverse est ' + F(2, n) + '.'],
        ['Les ' + F(2, d) + ' de ' + N + ', c’est ' + R + '.', bon, F(2, d) + ' × ' + N + ' = ' + 2 * N / d + '.'], ['Diviser par ' + F(1, n) + ', c’est multiplier par ' + n + '.', true, 'L’inverse de ' + F(1, n) + ' est ' + n + '.'],
        ['0 a pour inverse 0.', false, '0 n’a pas d’inverse : 0 × … = 0, jamais 1.'], ['L’inverse d’un nombre négatif est négatif.', true, 'L’inverse garde le signe (le produit doit valoir 1, positif).'], ['Diviser par ' + n + ', c’est multiplier par ' + F(1, n) + '.', true, 'L’inverse de ' + n + ' est ' + F(1, n) + '.']];
      const [aff, vrai, exp] = pick(L);
      return fq('f10-vf', 'Vrai ou faux ? <strong>' + aff + '</strong>', ['Vrai', 'Faux'], vrai ? 0 : 1, exp, [{ m: vrai ? 'Vrai' : 'Faux' }], 'Choisis :'); }
  ];
  const FRAC10_3 = [
    () => { const k = rnd(0, 3); let a, b, c, e, r, L;
      do { a = fracA(8, 7); b = fracA(8, 7); c = fracA(8, 9); } while (false);
      if (k === 0) { const p = qml(b, c); r = qsb(a, p); e = frQ(a, true) + ' ' + M + ' ' + frQ(b) + ' × ' + frQ(c); L = [{ m: e }, { m: '= ' + frQ(a, true) + ' ' + M + ' ' + frQ(p), c: 'La multiplication d’abord.' }, { m: '= ' + fracRes(r) }]; }
      else if (k === 1) { const p = qml(b, c); e = frQ(a, true) + ' + ' + frQ(b) + ' × ' + fr10(-c.n, c.d); r = qsb(a, p); L = [{ m: e }, { m: '= ' + frQ(a, true) + ' ' + M + ' ' + frQ(p), c: 'La multiplication d’abord.' }, { m: '= ' + fracRes(r) }]; }
      else if (k === 2) { const p = qdv(b, c); r = qad(a, p); e = frQ(a, true) + ' + ' + frQ(b) + ' ÷ ' + frQ(c); L = [{ m: e }, { m: '= ' + frQ(a, true) + ' + ' + frQ(b) + ' × ' + F(c.d, c.n) }, { m: '= ' + frQ(a, true) + ' + ' + frQ(p) }, { m: '= ' + fracRes(r) }]; }
      else { const n = rnd(2, 6), p = qml(b, Q(n)); r = qsb(p, a); e = frQ(b, true) + ' × ' + n + ' ' + M + ' ' + frQ(a); L = [{ m: e }, { m: '= ' + frQ(p, true) + ' ' + M + ' ' + frQ(a) }, { m: '= ' + fracRes(r) }]; }
      return fQ('Calcule et simplifie : ' + e, r, 'Priorités : × et ÷ avant + et −. Pour additionner ou soustraire, il faut le même dénominateur.', L, 'f10-prio'); },
    () => { const a = fracA(5, 4), c = fracA(6, 5), plus = Math.random() < 0.4, x = Math.random() < 0.6 ? Q(rnd(-6, 9)) : fracA(9, 8), p = qml(x, a), r = plus ? qad(p, c) : qsb(p, c);
      return fQ('Programme de calcul :</p><ul class="prog9"><li>Choisir un nombre.</li><li>Multiplier par ' + F(a.n, a.d) + '.</li><li>' + (plus ? 'Ajouter ' : 'Soustraire ') + F(c.n, c.d) + '.</li></ul><p class="txt">Quel résultat obtient-on en partant de <strong>' + fracRes(x) + '</strong> ?', r,
        'On applique les étapes dans l’ordre.', [{ m: frQ(x, true) + ' × ' + F(a.n, a.d) + ' = ' + fracRes(p) }, { m: fracRes(p) + (plus ? ' + ' : ' ' + M + ' ') + F(c.n, c.d) + ' = ' + fracRes(r) }], 'f10-prog'); },
    () => { const a = fracA(5, 4), c = fracA(6, 5), plus = Math.random() < 0.4, cible = Math.random() < 0.5 ? Q(0) : Q(rnd(1, 4)), avant = plus ? qsb(cible, c) : qad(cible, c), x = qdv(avant, a);
      return fQ('Programme de calcul :</p><ul class="prog9"><li>Choisir un nombre.</li><li>Multiplier par ' + F(a.n, a.d) + '.</li><li>' + (plus ? 'Ajouter ' : 'Soustraire ') + F(c.n, c.d) + '.</li></ul><p class="txt">Quel nombre faut-il choisir pour obtenir <strong>' + fracRes(cible) + '</strong> ?', x,
        'On remonte le programme : opérations inverses, dans l’ordre inverse.', [{ m: fracRes(cible) + (plus ? ' ' + M + ' ' : ' + ') + F(c.n, c.d) + ' = ' + fracRes(avant) }, { m: frQ(avant, true) + ' ÷ ' + F(a.n, a.d) + ' = ' + frQ(avant, true) + ' × ' + F(a.d, a.n) + ' = ' + fracRes(x) }], 'f10-prog-inv', { prefixe: 'nombre = ' }); },
    () => { const k = rnd(0, 4), n = rnd(2, 9), a = fracA(9, 9); let txt, r;
      if (k === 0) { txt = 'L’inverse de l’opposé de ' + n; r = Q(-1, n); } else if (k === 1) { txt = 'L’inverse de la moitié de ' + F(a.n, a.d); r = Q(2 * a.d, a.n); } else if (k === 2) { txt = 'L’opposé du tiers de l’inverse de ' + n; r = Q(-1, 3 * n); }
      else if (k === 3) { txt = 'Le double de l’inverse de ' + F(a.n, a.d); r = Q(2 * a.d, a.n); } else { txt = 'L’opposé de l’inverse de ' + F(a.n, a.d); r = Q(-a.d, a.n); }
      return fQ('Traduis par une fraction simplifiée : <strong>' + txt + '</strong>.', r, 'On lit la phrase de la fin vers le début : on part du nombre, puis on applique chaque mot.', [{ m: '= ' + fracRes(r) }], 'f10-traduire'); }
  ];
  // Problèmes
  const FRAC10P_1 = [
    () => { const a = fracP(5), b = fracP(4), r = qml(a, b), [obj, verbe] = pick([['d’une pizza', 'mange'], ['d’un gâteau', 'mange'], ['d’une tablette de chocolat', 'mange'], ['d’un réservoir', 'utilise']]);
      return fQ('Il reste ' + F(a.n, a.d) + ' ' + obj + '. Karim ' + verbe + ' les ' + F(b.n, b.d) + ' de ce reste. Quelle fraction ' + obj.replace('d’une ', 'de la ').replace('d’un ', 'du ') + ' entier(e) cela représente-t-il ?', r,
        '« Les ' + F(b.n, b.d) + ' du reste » : on multiplie.', [{ m: F(b.n, b.d) + ' × ' + F(a.n, a.d) + ' = ' + fracRes(r) }], 'p10-reste'); },
    () => { const n = pick([4, 5, 6, 8, 10, 12]), b = pick([2, 3, 4, 5].filter((x) => n % x === 0)), a = rnd(1, b * 3); const vol = Q(a, b), r = a * n / b;
      if (!Number.isInteger(r) || r < 2) return FRAC10P_1[1]();
      return fQ('Une bouteille contient ' + fracRes(vol) + ' de litre de jus. Combien de verres de ' + F(1, n) + ' de litre peut-on remplir ?', Q(r), '« Combien de verres » : on divise par ' + F(1, n) + ', c’est-à-dire on multiplie par ' + n + '.', [{ m: frQ(vol, true) + ' ÷ ' + F(1, n) + ' = ' + frQ(vol, true) + ' × ' + n + ' = ' + r }], 'p10-verres', { prefixe: '', suffixe: 'verres', clavier: '' }); },
    () => { const d = pick([3, 4, 5, 6, 8]), n = pick([1, 2, 3, 5, 7].filter((x) => x < d && gcd(x, d) === 1)), N = d * rnd(4, 40), [qui, act] = pick([['adhérents', 'pratiquent le football'], ['élèves', 'mangent à la cantine'], ['habitants', 'ont plus de 60 ans'], ['spectateurs', 'sont des enfants']]);
      return fQ('Un club compte ' + N + ' ' + qui + '. Les ' + F(n, d) + ' ' + act + '. Combien de ' + qui + ' cela représente-t-il ?', Q(n * N / d), '« Les ' + F(n, d) + ' de » : on multiplie.', [{ m: F(n, d) + ' × ' + N + ' = ' + n * N / d }], 'p10-qte', { prefixe: '', suffixe: qui, clavier: '' }); }
  ];
  const FRAC10P_2 = [
    () => { let a, b, N; do { a = fracA(8, 7); b = fracA(6, 5); N = a.d * b.d * rnd(2, 20); } while (a.n >= a.d || b.n >= b.d || N > 900); const r = qml(a, b), combien = Math.random() < 0.5;
      const txt = 'Un collège compte ' + N + ' élèves. Les ' + F(a.n, a.d) + ' mangent à la cantine. Parmi eux, ' + F(b.n, b.d) + ' ont choisi le menu végétarien. ';
      return combien ? fQ(txt + '<strong>Combien d’élèves</strong> ont choisi le menu végétarien ?', Q(r.n * N / r.d), 'On calcule la fraction ' + F(b.n, b.d) + ' × ' + F(a.n, a.d) + ', puis on la prend de ' + N + '.', [{ m: F(b.n, b.d) + ' × ' + F(a.n, a.d) + ' = ' + fracRes(r) }, { m: fracRes(r) + ' × ' + N + ' = ' + r.n * N / r.d }], 'p10-cantine-nb', { prefixe: '', suffixe: 'élèves', clavier: '' })
        : fQ(txt + 'Quelle <strong>fraction des élèves du collège</strong> a choisi le menu végétarien ?', r, '« ' + F(b.n, b.d) + ' des ' + F(a.n, a.d) + ' » : on multiplie.', [{ m: F(b.n, b.d) + ' × ' + F(a.n, a.d) + ' = ' + fracRes(r) }], 'p10-cantine-fr'); },
    () => { const t = pick([Q(3, 4), Q(1, 2), Q(2, 3), Q(1, 4), Q(3, 2), Q(5, 4)]), v = pick([12, 16, 20, 24, 30, 36, 40]), dist = v * t.n / t.d;
      if (!Number.isInteger(dist)) return FRAC10P_2[1]();
      return fQ('Nour parcourt ' + dist + ' km à vélo en ' + F(t.n, t.d) + ' d’heure. Quelle est sa <strong>vitesse moyenne</strong> en km/h ?', Q(v), 'Vitesse = distance ÷ durée.', [{ m: dist + ' ÷ ' + F(t.n, t.d) + ' = ' + dist + ' × ' + F(t.d, t.n) + ' = ' + v + ' km/h' }], 'p10-vitesse', { prefixe: 'v = ', suffixe: 'km/h', clavier: '' }); },
    () => { const lait = pick([Q(2, 3), Q(3, 4), Q(1, 2), Q(4, 5)]), part = pick([Q(3, 4), Q(1, 2), Q(2, 3), Q(3, 2)]), r = qml(lait, part), verres = Math.random() < 0.5;
      if (verres) { const n = pick([4, 8, 10, 12, 20]), k = r.n * n / r.d; if (!Number.isInteger(k)) return FRAC10P_2[2]();
        return fQ('Une recette demande ' + F(lait.n, lait.d) + ' de litre de lait. Lina prépare les ' + F(part.n, part.d) + ' de la recette, avec un verre doseur de ' + F(1, n) + ' de litre. <strong>Combien de verres</strong> doit-elle remplir ?', Q(k), 'Quantité : ' + F(part.n, part.d) + ' × ' + F(lait.n, lait.d) + ', puis on divise par ' + F(1, n) + '.', [{ m: F(part.n, part.d) + ' × ' + F(lait.n, lait.d) + ' = ' + fracRes(r) + ' L' }, { m: frQ(r, true) + ' ÷ ' + F(1, n) + ' = ' + frQ(r, true) + ' × ' + n + ' = ' + k }], 'p10-recette-verres', { prefixe: '', suffixe: 'verres', clavier: '' }); }
      return fQ('Une recette demande ' + F(lait.n, lait.d) + ' de litre de lait. Lina prépare les ' + F(part.n, part.d) + ' de la recette. Quelle quantité de lait (en litre) doit-elle utiliser ?', r, '« Les ' + F(part.n, part.d) + ' de » : on multiplie.', [{ m: F(part.n, part.d) + ' × ' + F(lait.n, lait.d) + ' = ' + fracRes(r) + ' L' }], 'p10-recette', { suffixe: 'L' }); },
    () => { let a, b, r; do { a = fracA(8, 5); b = fracA(6, 3); r = qsb(qsb(Q(1), a), b); } while (a.n >= a.d || b.n >= b.d || r.n <= 0);
      return fQ('Dans un club, les ' + F(a.n, a.d) + ' des adhérents font du football et ' + F(b.n, b.d) + ' font du basket. Les autres font de la danse. Quelle <strong>fraction</strong> des adhérents fait de la danse ?', r, 'Le club entier représente 1. On enlève les deux fractions.', [{ m: '1 ' + M + ' ' + F(a.n, a.d) + ' ' + M + ' ' + F(b.n, b.d) + ' = ' + fracRes(r) }], 'p10-danse'); }
  ];
  const FRAC10P_3 = [
    () => { const d1 = pick([3, 4, 5]), reste12 = rnd(2, 12) * (d1 === 5 ? 1 : 1), n1 = 1, f1 = Q(n1, d1), rest1 = qsb(Q(1), f1), fin = qml(rest1, Q(1, 2)), depart = reste12 * fin.d / fin.n, quoi = Math.random() < 0.5;
      if (!Number.isInteger(depart)) return FRAC10P_3[0]();
      const txt = 'Inès dépense ' + F(1, d1) + ' de son argent au cinéma, puis la moitié de ce qui lui reste pour un livre. ';
      return quoi ? fQ(txt + 'Quelle <strong>fraction</strong> de son argent lui reste-t-il à la fin ?', fin, 'Après le cinéma, il reste ' + fracRes(rest1) + ' ; elle en dépense la moitié.', [{ m: '1 ' + M + ' ' + F(1, d1) + ' = ' + fracRes(rest1) }, { m: F(1, 2) + ' × ' + fracRes(rest1) + ' = ' + fracRes(fin) }], 'p10-argent-fr')
        : fQ(txt + 'Il lui reste alors ' + reste12 + ' €. Combien avait-elle <strong>au départ</strong> ?', Q(depart), 'Il lui reste ' + fracRes(fin) + ' de son argent, ce qui fait ' + reste12 + ' €.', [{ m: 'Reste : ' + F(1, 2) + ' × ' + fracRes(rest1) + ' = ' + fracRes(fin) }, { m: reste12 + ' ÷ ' + fracRes(fin) + ' = ' + depart + ' €' }], 'p10-argent', { prefixe: '', suffixe: '€', clavier: '' }); },
    () => { const k = rnd(2, 4), t = pick([2, 2, 3]), f = t === 2 ? Q(1, 2) : Q(1, 3), r = Q(Math.pow(t - 1, k), Math.pow(t, k)), mots = ['', '', 'puis encore ', 'puis encore '];
      const etapes = Array.from({ length: k }, (_, i) => (i === 0 ? F(f.n, f.d) + ' du gâteau' : (i === 1 ? 'puis ' : 'puis encore ') + F(f.n, f.d) + ' du ' + (i === 1 ? 'reste' : 'nouveau reste'))).join(', ');
      return fQ('Yanis mange ' + etapes + '. Quelle <strong>fraction du gâteau</strong> reste-t-il ?', r, 'À chaque fois, il reste ' + F(t - 1, t) + ' de ce qu’il y avait.', [{ m: Array(k).fill(F(t - 1, t)).join(' × ') + ' = ' + fracRes(r) }], 'p10-gateau'); },
    () => { let a, b, c, N, r; do { a = fracA(8, 4); b = fracA(6, 3); c = fracA(7, 6); N = rnd(4, 30) * 24; r = qml(qsb(qsb(Q(1), a), b), c); } while (a.n >= a.d || b.n >= b.d || c.n >= c.d || r.n <= 0 || (N * r.n) % r.d !== 0);
      return fQ('Un club compte ' + N + ' adhérents. Les ' + F(a.n, a.d) + ' font du football, ' + F(b.n, b.d) + ' du basket, les autres de la danse. Parmi les danseurs, ' + F(c.n, c.d) + ' sont des filles. <strong>Combien</strong> y a-t-il de danseuses ?', Q(N * r.n / r.d),
        'Fraction de danseurs : 1 ' + M + ' ' + F(a.n, a.d) + ' ' + M + ' ' + F(b.n, b.d) + ', puis on multiplie par ' + F(c.n, c.d) + ' et par ' + N + '.', [{ m: 'Danse : ' + fracRes(qsb(qsb(Q(1), a), b)) }, { m: F(c.n, c.d) + ' × ' + fracRes(qsb(qsb(Q(1), a), b)) + ' = ' + fracRes(r) }, { m: fracRes(r) + ' × ' + N + ' = ' + N * r.n / r.d }], 'p10-danseuses', { prefixe: '', suffixe: 'danseuses', clavier: '' }); }
  ];

  // ===== 4e-3e (chapitre 11) : équations =====
  const xP = (t) => (t < 0 ? P(num(t)) : String(t));
  const EQ11_1 = [
    () => { const quad = Math.random() < 0.25; let a, b, c, d, x0, t, ok;
      if (quad) { do { x0 = rnd(1, 6); c = sNZ(6); d = sNZ(9); b = c * x0 + d - x0 * x0; t = Math.random() < 0.5 ? x0 : x0 + pick([-1, 1, 2]); } while (b === 0 || t === 0);
        const g = t * t + b, dr = c * t + d; ok = g === dr; const e = X + '<sup>2</sup>' + signeNb(b) + ' = ' + linE(c, d);
        return fq('eq11-tester', 'Le nombre <strong>' + num(t) + '</strong> est-il solution de l’équation <strong>' + e + '</strong> ?', ['Oui', 'Non'], ok ? 0 : 1, 'On remplace ' + X + ' par ' + num(t) + ' dans chaque membre, séparément.',
          [{ m: 'À gauche : ' + xP(t) + '<sup>2</sup>' + signeNb(b) + ' = ' + num(g) }, { m: 'À droite : ' + num(c) + ' × ' + xP(t) + signeNb(d) + ' = ' + num(dr) }, { m: ok ? 'Même résultat : oui.' : num(g) + ' ≠ ' + num(dr) + ' : non.' }], 'Choisis :'); }
      do { a = sNZ(8); c = Math.random() < 0.4 ? 0 : sNZ(8); b = sNZ(10); x0 = rnd(-5, 6); d = (a - c) * x0 + b; t = Math.random() < 0.5 ? x0 : x0 + pick([-2, -1, 1, 2]); } while (a === c);
      const g = a * t + b, dr = c * t + d; ok = g === dr; const e = linE(a, b) + ' = ' + linE(c, d);
      return fq('eq11-tester', 'Le nombre <strong>' + num(t) + '</strong> est-il solution de l’équation <strong>' + e + '</strong> ?', ['Oui', 'Non'], ok ? 0 : 1, 'On remplace ' + X + ' par ' + num(t) + ' dans chaque membre, séparément.',
        [{ m: 'À gauche : ' + num(a) + ' × ' + xP(t) + signeNb(b) + ' = ' + num(g) }].concat(c ? [{ m: 'À droite : ' + num(c) + ' × ' + xP(t) + signeNb(d) + ' = ' + num(dr) }] : [{ m: 'À droite : ' + num(d) }]).concat([{ m: ok ? 'Même résultat : oui.' : num(g) + ' ≠ ' + num(dr) + ' : non.' }]), 'Choisis :'); },
    () => { const k = rnd(0, 4); let e, sol, L, t, opts;
      if (k === 0) { const a = sNZ(15), x0 = sNZ(15), b = x0 + a; e = X + signeNb(a) + ' = ' + num(b); sol = Q(x0); t = a > 0 ? 'On soustrait ' + a + ' aux deux membres.' : 'On ajoute ' + -a + ' aux deux membres.'; L = [{ m: X + ' = ' + num(b) + (a > 0 ? ' ' + M + ' ' + a : ' + ' + -a) + ' = ' + num(x0) }]; }
      else if (k === 1) { const a = pick([0.5, 1.5, 2.5, 3.5, 1.2, 0.8]) * (Math.random() < 0.6 ? -1 : 1), x0 = rnd(-6, 9) + pick([0, 0.5]), b = rr(x0 + a); e = X + (a > 0 ? ' + ' + dfmt(a) : ' ' + M + ' ' + dfmt(-a)) + ' = ' + dfmt(b); sol = decQ(rr(x0)); t = (a > 0 ? 'On soustrait ' : 'On ajoute ') + dfmt(Math.abs(a)) + ' aux deux membres.'; L = [{ m: X + ' = ' + dfmt(b) + (a > 0 ? ' ' + M + ' ' : ' + ') + dfmt(Math.abs(a)) + ' = ' + dfmt(x0) }]; opts = { clavier: '-,/' }; }
      else if (k === 2) { const a = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1), x0 = sNZ(9), b = a * x0; e = cfX(a) + ' = ' + num(b); sol = Q(x0); t = 'On divise les deux membres par ' + num(a) + '.'; L = [{ m: X + ' = ' + F(num(b), num(a)) + ' = ' + num(x0) }]; }
      else if (k === 3) { const d = rnd(2, 9), x0 = sNZ(9) * d, b = x0 / d; e = F(X, d) + ' = ' + num(b); sol = Q(x0); t = 'On multiplie les deux membres par ' + d + '.'; L = [{ m: X + ' = ' + num(b) + ' × ' + d + ' = ' + num(x0) }]; }
      else { let a, b; do { a = rnd(2, 9); b = sNZ(20); } while (b % a === 0); e = a + X + ' = ' + num(b); sol = Q(b, a); t = 'On divise par ' + a + ' : la solution n’est pas entière, on garde une fraction.'; L = [{ m: X + ' = ' + qS(sol) }]; }
      return eqQ('Résous : <strong>' + e + '</strong>', sol, t, L, 'eq11-etape', opts); },
    () => { const k = rnd(0, 5), a = rnd(2, 6), c = rnd(2, 9), x0 = rnd(-4, 6); let aff, v, exp;
      if (k === 0) { const n0 = x0 + (Math.random() < 0.5 ? 0 : pick([-1, 1])), b = sNZ(9), cc = a * x0 + b; aff = num(n0) + ' est solution de l’équation ' + linE(a, b) + ' = ' + num(cc) + '.'; v = a * n0 + b === cc; exp = num(a) + ' × ' + xP(n0) + signeNb(b) + ' = ' + num(a * n0 + b) + (v ? '' : ' ≠ ' + num(cc)) + '.'; }
      else if (k === 1) { const b = rnd(-9, 9), aa = rnd(2, 9); aff = 'La solution de ' + X + ' + ' + aa + ' = ' + num(b) + ' est ' + num(aa + b) + '.'; v = false; exp = 'On soustrait ' + aa + ' : ' + X + ' = ' + num(b) + ' ' + M + ' ' + aa + ' = ' + num(b - aa) + '.'; }
      else if (k === 2) { const m = a * x0, dd = pick([1, 1, 2]); aff = 'Les équations ' + a + X + ' = ' + num(m) + ' et ' + a + X + ' + 1 = ' + num(m + dd) + ' ont la même solution.'; v = dd === 1; exp = v ? 'On a ajouté 1 aux deux membres.' : 'À gauche on a ajouté 1, à droite ' + dd + ' : les solutions sont différentes.'; }
      else if (k === 3) { aff = 'Pour résoudre ' + c + X + ' = ' + c * a + ', on soustrait ' + c + ' aux deux membres.'; v = false; exp = 'On divise par ' + c + ' : ' + X + ' = ' + a + '.'; }
      else if (k === 4) { aff = 'La solution d’une équation est toujours un nombre entier.'; v = false; exp = 'Par exemple 3' + X + ' = 2 a pour solution ' + F(2, 3) + '.'; }
      else { aff = 'On ne change pas les solutions en multipliant les deux membres par un même nombre différent de 0.'; v = true; exp = 'C’est une des règles de la balance.'; }
      return fq('eq11-vf', 'Vrai ou faux ? <strong>' + aff + '</strong>', ['Vrai', 'Faux'], v ? 0 : 1, exp, [{ m: v ? 'Vrai' : 'Faux' }], 'Choisis :'); }
  ];
  const EQ11_2 = [
    () => { let a, b, c, sol; do { a = sNZ(9); if (Math.abs(a) === 1) a = 2 * a; b = sNZ(15); sol = Math.random() < 0.2 ? (() => { let n, d; do { d = rnd(2, 5); n = sNZ(11); } while (gcd(n, d) !== 1); return Q(n, d); })() : Q(sNZ(10)); c = a * sol.n / sol.d + b; } while (!Number.isInteger(c));
      const st = etapesEq(a, b, 0, c); return eqQ('Résous : <strong>' + linE(a, b) + ' = ' + num(c) + '</strong>', st.sol, 'On enlève d’abord le nombre ajouté (ou soustrait), puis on divise.', st.L, 'eq11-2etapes'); },
    () => { let a, c, b, d, x0; do { a = sNZ(9); c = sNZ(9); b = sNZ(12); x0 = Math.random() < 0.15 ? 0 : sNZ(8); d = (a - c) * x0 + b; } while (a === c || d === 0);
      const st = etapesEq(a, b, c, d); return eqQ('Résous : <strong>' + linE(a, b) + ' = ' + linE(c, d) + '</strong>', st.sol, 'Chacun rentre chez soi : les termes en ' + X + ' d’un côté, les nombres de l’autre.', st.L, 'eq11-membres'); },
    () => { let a, c, b, d, x0; do { a = rnd(2, 6); c = rnd(1, 5); b = sNZ(9); x0 = rnd(0, 5); d = (a - c) * x0 + b; } while (a === c);
      const xs = [0, 1, 2, 3, 4, 5], g = xs.map((x) => a * x + b), dr = xs.map((x) => c * x + d);
      return eqQ('Par essais : utilise le tableau pour trouver la solution de <strong>' + linE(a, b) + ' = ' + linE(c, d) + '</strong>.</p><table class="tab-proba tab-stat"><tr><th>' + X + '</th>' + xs.map((x) => '<td>' + x + '</td>').join('') + '</tr><tr><th>' + linE(a, b) + '</th>' + g.map((v) => '<td>' + num(v) + '</td>').join('') + '</tr><tr><th>' + linE(c, d) + '</th>' + dr.map((v) => '<td>' + num(v) + '</td>').join('') + '</tr></table><p class="txt">',
        Q(x0), 'La solution est la valeur de ' + X + ' pour laquelle les deux lignes donnent le même résultat.', [{ m: 'Pour ' + X + ' = ' + x0 + ' : ' + num(a * x0 + b) + ' et ' + num(c * x0 + d) }], 'eq11-essais'); },
    () => { const k = rnd(0, 2), E = ['Il fallait soustraire, pas ajouter.', 'Il fallait diviser, pas soustraire.', 'Il fallait diviser par un nombre négatif : le signe change.', 'Il n’y a pas d’erreur.']; let calc, juste;
      if (k === 0) { const a = rnd(2, 6), x0 = rnd(1, 6), b = rnd(2, 9), c = a * x0 + b; calc = a + X + ' + ' + b + ' = ' + c + ' &nbsp;→&nbsp; ' + a + X + ' = ' + (c + b) + ' &nbsp;→&nbsp; ' + X + ' = ' + qS(Q(c + b, a)); juste = X + ' = ' + x0; }
      else if (k === 1) { let a, x0; do { a = rnd(2, 9); x0 = rnd(2, 9); } while (a * x0 - a === x0); calc = a + X + ' = ' + a * x0 + ' &nbsp;→&nbsp; ' + X + ' = ' + a * x0 + ' ' + M + ' ' + a + ' = ' + (a * x0 - a); juste = X + ' = ' + x0; }
      else { const a = rnd(2, 9), x0 = rnd(2, 9); calc = M + a + X + ' = ' + a * x0 + ' &nbsp;→&nbsp; ' + X + ' = ' + a * x0 + ' ÷ ' + a + ' = ' + x0; juste = X + ' = ' + M + x0; }
      return qcmUniq('eq11-erreur', 'Un élève a écrit : <strong>' + calc + '</strong>. Quelle est son erreur ?', E[k], E.filter((x, i) => i !== k), 'Pour enlever une opération, on fait l’opération inverse aux deux membres.', [{ m: 'Bonne solution : ' + juste }], 'Choisis :'); }
  ];
  const EQ11_3 = [
    () => { const k = rnd(0, 3); let e, a, b, c, d, L0, x0;
      for (;;) { x0 = sNZ(8);
        if (k === 0) { const m = rnd(2, 6), p = sNZ(6); a = m; b = m * p; c = 0; d = m * (x0 + p); e = m + P(X + signeNb(p)) + ' = ' + num(d); }
        else if (k === 1) { const m = rnd(2, 6), p = sNZ(5), q = rnd(2, 5); a = m; b = m * p; c = q; d = m * (x0 + p) - q * x0; e = m + P(X + signeNb(p)) + ' = ' + linE(q, d); }
        else if (k === 2) { const m = rnd(2, 4), u = rnd(2, 5), v = sNZ(5), n = rnd(2, 5), w = sNZ(5); a = m * u; b = m * v; c = n; d = n * w; e = m + P(linE(u, v)) + ' = ' + n + P(X + signeNb(w)); if (m * (u * x0 + v) !== n * (x0 + w)) { if (a === c) continue; const s = Q(d - b, a - c); if (s.d !== 1) continue; x0 = s.n; } }
        else { const k0 = rnd(5, 15), m = rnd(2, 4), p = rnd(1, 5), q = rnd(1, 6); a = -m; b = k0 - m * p; c = q; d = 0; e = k0 + ' ' + M + ' ' + m + P(X + ' + ' + p) + ' = ' + (q === 1 ? '' : q) + X; const s = Q(b, q + m); if (s.d !== 1) continue; x0 = s.n; }
        if (a !== c && (a * x0 + b) === (c * x0 + d)) break; }
      const st = etapesEq(a, b, c, d); return eqQ('Résous : <strong>' + e + '</strong>', st.sol, 'On développe et on réduit d’abord, puis chacun rentre chez soi.', [{ m: e }, { m: linE(a, b) + ' = ' + linE(c, d), c: 'On développe et on réduit.' }].concat(st.L.slice(1)), 'eq11-parentheses'); },
    () => { const k = rnd(0, 3), a = rnd(2, 9), x0 = rnd(2, 12); let ph, bon, aut;
      if (k === 0) { const b = 2 * x0 + a; ph = 'Je double un nombre, puis j’ajoute ' + a + '. Je trouve ' + b + '.'; bon = '2' + X + ' + ' + a + ' = ' + b; aut = ['2(' + X + ' + ' + a + ') = ' + b, X + ' + 2 × ' + a + ' = ' + b, '2' + X + ' = ' + a + ' + 2 × ' + b]; }
      else if (k === 1) { const b = 3 * x0 - a; ph = 'Je triple un nombre, puis j’enlève ' + a + '. Je trouve ' + num(b) + '.'; bon = '3' + X + ' ' + M + ' ' + a + ' = ' + num(b); aut = ['3(' + X + ' ' + M + ' ' + a + ') = ' + num(b), X + ' ' + M + ' 3 × ' + a + ' = ' + num(b), '3' + X + ' + ' + a + ' = ' + num(b)]; }
      else if (k === 2) { ph = 'J’ajoute ' + a + ' à un nombre. Je trouve le double de ce nombre.'; bon = X + ' + ' + a + ' = 2' + X; aut = ['2' + X + ' + ' + a + ' = ' + X, X + ' + ' + a + ' = 2', '2(' + X + ' + ' + a + ') = ' + X]; }
      else { const d = pick([2, 3, 4, 5]); ph = (d === 2 ? 'La moitié' : d === 3 ? 'Le tiers' : d === 4 ? 'Le quart' : 'Le cinquième') + ' d’un nombre est égal à ' + a + '.'; bon = F(X, d) + ' = ' + a; aut = [d + X + ' = ' + a, X + ' ' + M + ' ' + d + ' = ' + a, F(d, X) + ' = ' + a]; }
      return qcmUniq('eq11-traduire', 'Quelle équation traduit la phrase : « ' + ph + ' » ?', bon, aut, 'On note ' + X + ' le nombre, puis on traduit chaque mot dans l’ordre.', [{ m: bon }], 'Choisis :'); },
    () => { const k = rnd(0, 2), a = rnd(2, 9); let ph, sol, L;
      if (k === 0) { const x0 = rnd(2, 15), b = 2 * x0 + a; ph = 'Je double un nombre, puis j’ajoute ' + a + '. Je trouve ' + b + '.'; sol = Q(x0); L = [{ m: '2' + X + ' + ' + a + ' = ' + b }, { m: '2' + X + ' = ' + (b - a) }, { m: X + ' = ' + x0 }]; }
      else if (k === 1) { const x0 = rnd(2, 15), b = 3 * x0 - a; ph = 'Je triple un nombre, puis j’enlève ' + a + '. Je trouve ' + num(b) + '.'; sol = Q(x0); L = [{ m: '3' + X + ' ' + M + ' ' + a + ' = ' + num(b) }, { m: '3' + X + ' = ' + (b + a) }, { m: X + ' = ' + x0 }]; }
      else { ph = 'J’ajoute ' + a + ' à un nombre. Je trouve le double de ce nombre.'; sol = Q(a); L = [{ m: X + ' + ' + a + ' = 2' + X }, { m: a + ' = ' + X, c: 'On soustrait ' + X + '.' }]; }
      return eqQ('« ' + ph + ' » Quel est ce nombre ?', sol, 'On note ' + X + ' le nombre, on écrit l’équation, puis on la résout.', L, 'eq11-phrase', { prefixe: 'nombre = ' }); }
  ];
  // Problèmes
  const pbQ = (enonce, sol, texte, lignes, cat, pref, suf, clav) => eqQ(enonce, sol, texte, lignes, cat, { prefixe: pref || '', suffixe: suf || '', clavier: clav == null ? '' : clav });
  const EQ11P_1 = [
    () => { const I = pick([20, 25, 30, 35, 40, 50]), m = pick([10, 12, 15, 18, 20, 25]), n = rnd(3, 12), T = I + m * n;
      return pbQ('L’inscription à une salle de sport coûte ' + I + ' €, puis chaque mois coûte ' + m + ' €. Yanis a payé ' + T + ' € en tout. Pendant <strong>combien de mois</strong> est-il allé à la salle ?', Q(n), 'Soit ' + X + ' le nombre de mois : ' + I + ' + ' + m + X + ' = ' + T + '.', [{ m: I + ' + ' + m + X + ' = ' + T }, { m: m + X + ' = ' + (T - I) }, { m: X + ' = ' + n }], 'eq11p-salle', '', 'mois'); },
    () => { const k = rnd(3, 6), p = rnd(12, 40) / 10, f = rnd(15, 45) / 10, T = rr(k * p + f), [obj, autre] = pick([['cahiers identiques', 'un stylo'], ['stylos identiques', 'un cahier'], ['croissants', 'une baguette']]);
      return pbQ('Samir achète ' + k + ' ' + obj + ' et ' + autre + ' à ' + dfmt(f) + ' €. Il paie ' + dfmt(T) + ' € en tout. Quel est le <strong>prix d’un ' + obj.split(' ')[0].replace(/s$/, '') + '</strong> ?', decQ(rr(p)), 'Soit ' + X + ' le prix d’un ' + obj.split(' ')[0].replace(/s$/, '') + ' : ' + k + X + ' + ' + dfmt(f) + ' = ' + dfmt(T) + '.', [{ m: k + X + ' + ' + dfmt(f) + ' = ' + dfmt(T) }, { m: k + X + ' = ' + dfmt(rr(T - f)) }, { m: X + ' = ' + dfmt(p) + ' €' }], 'eq11p-achat', '', '€', ','); },
    () => { const k = rnd(2, 5), z = rnd(4, 25), T = (k + 1) * z, [a, b] = pick([['Ali', 'Zoé'], ['Nina', 'Tom'], ['Malo', 'Inès']]);
      return pbQ(a + ' a ' + ['', '', 'deux', 'trois', 'quatre', 'cinq'][k] + ' fois plus d’argent que ' + b + '. À eux deux, ils ont ' + T + ' €. Combien d’argent <strong>' + b + '</strong> a-t-' + (['Zoé', 'Inès'].includes(b) ? 'elle' : 'il') + ' ?', Q(z), 'Soit ' + X + ' l’argent de ' + b + ' : ' + a + ' a ' + k + X + ', donc ' + X + ' + ' + k + X + ' = ' + T + '.', [{ m: X + ' + ' + k + X + ' = ' + T }, { m: (k + 1) + X + ' = ' + T }, { m: X + ' = ' + z + ' €' }], 'eq11p-partage', '', '€'); }
  ];
  const EQ11P_2 = [
    () => { const a = rnd(2, 8), x0 = rnd(20, 90) / 10, Pm = rr(2 * (x0 + x0 + a));
      return pbQ('Un rectangle a pour largeur ' + X + ' cm et pour longueur (' + X + ' + ' + a + ') cm. Son périmètre est égal à ' + dfmt(Pm) + ' cm. Quelle est la <strong>largeur ' + X + '</strong> ?', decQ(rr(x0)), 'Périmètre = 2 × (longueur + largeur).', [{ m: '2(' + X + ' + ' + X + ' + ' + a + ') = ' + dfmt(Pm) }, { m: '4' + X + ' + ' + 2 * a + ' = ' + dfmt(Pm) }, { m: '4' + X + ' = ' + dfmt(rr(Pm - 2 * a)) }, { m: X + ' = ' + dfmt(x0) + ' cm' }], 'eq11p-rectangle', X + ' = ', 'cm', ','); },
    () => { let a, b, c, d, x0; do { a = rnd(2, 7); c = rnd(1, 6); b = rnd(1, 12); x0 = rnd(1, 12); d = (a - c) * x0 - b; } while (a <= c || d < 1);
      return pbQ('Programme A : choisir un nombre, le multiplier par ' + a + ', puis soustraire ' + b + '. Programme B : choisir un nombre, le multiplier par ' + c + ', puis ajouter ' + d + '. Quel nombre faut-il choisir pour que les deux programmes donnent <strong>le même résultat</strong> ?', Q(x0), 'On écrit ' + a + X + ' ' + M + ' ' + b + ' = ' + (c === 1 ? '' : c) + X + ' + ' + d + ', puis on résout.', [{ m: a + X + ' ' + M + ' ' + b + ' = ' + (c === 1 ? '' : c) + X + ' + ' + d }, { m: (a - c) + X + ' = ' + (b + d) }, { m: X + ' = ' + x0 }], 'eq11p-programmes', X + ' = '); },
    () => { let f1, f2, r1, r2, t; do { f1 = rnd(2, 5); f2 = rnd(0, 2); r1 = rnd(10, 20); r2 = rnd(15, 35); t = (f1 - f2) * 100 / (r2 - r1); } while (r2 <= r1 || f1 <= f2 || !Number.isInteger(t) || t < 5 || t > 90);
      const e = (c) => dfmt(c / 100);
      return pbQ('Location de trottinettes. Société A : ' + f1 + ' € pour débloquer, puis ' + e(r1) + ' € par minute. Société B : ' + f2 + ' € pour débloquer, puis ' + e(r2) + ' € par minute. Pour <strong>quelle durée</strong> paie-t-on le même prix ?', Q(t), 'Soit ' + X + ' la durée en minutes : ' + f1 + ' + ' + e(r1) + X + ' = ' + f2 + ' + ' + e(r2) + X + '.', [{ m: f1 + ' + ' + e(r1) + X + ' = ' + f2 + ' + ' + e(r2) + X }, { m: (f1 - f2) + ' = ' + e(r2 - r1) + X }, { m: X + ' = ' + (f1 - f2) + ' ÷ ' + e(r2 - r1) + ' = ' + t + ' min' }], 'eq11p-trottinette', '', 'min'); },
    () => { const [n1, f1, n2, f2] = pick([[4, 'Un carré', 3, 'un triangle équilatéral'], [6, 'Un hexagone régulier', 4, 'un carré'], [5, 'Un pentagone régulier', 3, 'un triangle équilatéral']]), a = rnd(1, 6), x0 = n2 * a / (n1 - n2);
      if (!Number.isInteger(x0)) return EQ11P_2[3]();
      return pbQ(f1 + ' a pour côté ' + X + ' cm et ' + f2 + ' a pour côté (' + X + ' + ' + a + ') cm. Pour quelle valeur de ' + X + ' ont-ils <strong>le même périmètre</strong> ?', Q(x0), 'Périmètres : ' + n1 + X + ' et ' + n2 + '(' + X + ' + ' + a + ').', [{ m: n1 + X + ' = ' + n2 + '(' + X + ' + ' + a + ')' }, { m: n1 + X + ' = ' + n2 + X + ' + ' + n2 * a }, { m: (n1 - n2 === 1 ? '' : n1 - n2) + X + ' = ' + n2 * a }, { m: X + ' = ' + x0 + ' cm' }], 'eq11p-perimetres', X + ' = ', 'cm'); },
    () => { let p1, A, p2, x; do { p1 = rnd(4, 9); p2 = rnd(1, 4); A = rnd(10, 40); x = A / (p1 - p2); } while (p1 <= p2 || !Number.isInteger(x));
      return pbQ('Piscine. Tarif 1 : ' + p1 + ' € par entrée. Tarif 2 : un abonnement de ' + A + ' €, puis ' + p2 + ' € par entrée. Pour <strong>combien d’entrées</strong> paie-t-on le même prix avec les deux tarifs ?', Q(x), 'Soit ' + X + ' le nombre d’entrées : ' + p1 + X + ' = ' + A + ' + ' + p2 + X + '.', [{ m: p1 + X + ' = ' + A + ' + ' + p2 + X }, { m: (p1 - p2) + X + ' = ' + A }, { m: X + ' = ' + x }], 'eq11p-piscine', '', 'entrées'); }
  ];
  const EQ11P_3 = [
    () => { const x0 = rnd(5, 60), n = pick([3, 3, 4]), S = n * x0 + n * (n - 1) / 2, grand = Math.random() < 0.4, r = grand ? x0 + n - 1 : x0;
      return pbQ('La somme de ' + n + ' nombres entiers qui se suivent est ' + S + '. Quel est le <strong>plus ' + (grand ? 'grand' : 'petit') + '</strong> de ces nombres ?', Q(r), 'Soit ' + X + ' le plus petit : les nombres sont ' + X + ', ' + X + ' + 1' + (n > 2 ? ', ' + X + ' + 2' : '') + (n > 3 ? ', ' + X + ' + 3' : '') + '.', [{ m: n + X + ' + ' + n * (n - 1) / 2 + ' = ' + S }, { m: X + ' = ' + x0 }].concat(grand ? [{ m: 'Le plus grand : ' + x0 + ' + ' + (n - 1) + ' = ' + r }] : []), 'eq11p-consecutifs'); },
    () => { let m, k, d, f; do { m = pick([2, 2, 3]); k = rnd(2, 12); d = rnd(15, 40); f = (d - (m - 1) * k) / (m - 1); } while (!Number.isInteger(f) || f < 2);
      return pbQ('Martin a ' + d + ' ans de plus que son fils. Dans ' + k + ' ans, l’âge de Martin sera ' + (m === 2 ? 'le double' : 'le triple') + ' de l’âge de son fils. Quel est l’<strong>âge du fils</strong> aujourd’hui ?', Q(f), 'Soit ' + X + ' l’âge du fils : dans ' + k + ' ans, ' + X + ' + ' + d + ' + ' + k + ' = ' + m + '(' + X + ' + ' + k + ').', [{ m: X + ' + ' + (d + k) + ' = ' + m + X + ' + ' + m * k }, { m: (d + k - m * k) + ' = ' + (m - 1 === 1 ? '' : m - 1) + X }, { m: X + ' = ' + f + ' ans' }], 'eq11p-ages', '', 'ans'); },
    () => { let m, n, x; do { m = pick([2, 3, 3, 4]); n = rnd(4, 20); x = n / (m - 1); } while (!Number.isInteger(x));
      const nom = pick(['Lina', 'Hugo', 'Sami', 'Jade']);
      return pbQ('Dans ' + n + ' ans, ' + nom + ' aura ' + (m === 2 ? 'le double' : m === 3 ? 'le triple' : 'le quadruple') + ' de son âge actuel. Quel âge a-t-' + (['Lina', 'Jade'].includes(nom) ? 'elle' : 'il') + ' aujourd’hui ?', Q(x), 'Soit ' + X + ' l’âge actuel : ' + X + ' + ' + n + ' = ' + m + X + '.', [{ m: X + ' + ' + n + ' = ' + m + X }, { m: n + ' = ' + (m - 1 === 1 ? '' : m - 1) + X }, { m: X + ' = ' + x + ' ans' }], 'eq11p-triple', '', 'ans'); },
    () => { const a = rnd(2, 6), b = rnd(2, 9), egal = Math.random() < 0.5, c = egal ? a * b : a * b + pick([-3, -2, 2, 3, 5]);
      return fq('eq11p-toujours', 'Programme A : choisir un nombre, le multiplier par ' + a + ', puis ajouter ' + c + '. Programme B : choisir un nombre, lui ajouter ' + b + ', puis multiplier le résultat par ' + a + '. Les deux programmes donnent-ils <strong>toujours le même résultat</strong> ?', ['Oui', 'Non'], egal ? 0 : 1,
        'On écrit les deux expressions en fonction de ' + X + ' et on développe.', [{ m: 'A : ' + a + X + ' + ' + c + ' ; B : ' + a + '(' + X + ' + ' + b + ') = ' + a + X + ' + ' + a * b }, { m: egal ? 'Les expressions sont égales : oui.' : c + ' ≠ ' + a * b + ' : non.' }], 'Choisis :'); },
    () => { const a = rnd(2, 6), b = rnd(2, 12);
      return pbQ('Programme : choisir un nombre, lui ajouter ' + b + ', puis multiplier le résultat par ' + a + '. Quel nombre faut-il choisir pour obtenir <strong>0</strong> ?', Q(-b), a + '(' + X + ' + ' + b + ') = 0 : un produit est nul si l’un des facteurs est nul.', [{ m: a + '(' + X + ' + ' + b + ') = 0' }, { m: X + ' + ' + b + ' = 0' }, { m: X + ' = ' + num(-b) }], 'eq11p-zero', X + ' = ', '', '-'); }
  ];

  // ===== 4e (chapitre 1) : opérations avec des relatifs (rappels, somme algébrique) =====
  const d1R1 = (x) => dfmt(rr(x)), ad1R1 = (x) => dfmt(rr(Math.abs(x)));
  const nbdR1 = () => (Math.random() < 0.5 ? rnd(1, 30) : rnd(5, 300) / 10);              // distance à zéro : entier ou décimal
  const sgn1R1 = () => (Math.random() < 0.5 ? -1 : 1);
  // terme d'une somme algébrique : mode 0 « + a » ou « − a » ; mode 1 « + (±a) » ; mode 2 « − (±a) »
  const termeTxtR1 = (t, i) => { const x = t.x; if (i === 0) return dfmt(x);
    if (t.m === 0) return x >= 0 ? ' + ' + d1R1(x) : ' ' + M + ' ' + ad1R1(x);
    if (t.m === 1) return ' + ' + P(x >= 0 ? '+' + d1R1(x) : M + ad1R1(x));
    return ' ' + M + ' ' + P(x > 0 ? M + d1R1(x) : '+' + ad1R1(x)); };
  const sommeTxtR1 = (T) => T.map(termeTxtR1).join('');
  const simpleTxtR1 = (T) => T.map((t, i) => (i === 0 ? dfmt(t.x) : t.x >= 0 ? ' + ' + d1R1(t.x) : ' ' + M + ' ' + ad1R1(t.x))).join('');
  const sommeCorrR1 = (T) => { const pos = T.filter((t) => t.x > 0).map((t) => d1R1(t.x)), neg = T.filter((t) => t.x < 0).map((t) => ad1R1(t.x)), sp = rr(T.filter((t) => t.x > 0).reduce((a, t) => a + t.x, 0)), sn = rr(T.filter((t) => t.x < 0).reduce((a, t) => a + t.x, 0)), s = rr(sp + sn);
    const L = [{ m: sommeTxtR1(T) }]; if (T.some((t) => t.m)) L.push({ m: '= ' + simpleTxtR1(T), c: 'On transforme les soustractions de nombres entre parenthèses.' });
    L.push({ m: '= ' + (pos.length ? d1R1(sp) : '0') + ' ' + M + ' ' + (neg.length ? d1R1(-sn) : '0'), c: 'On regroupe les termesR1 de même signe : ' + (pos.join(' + ') || '0') + ' d’un côté, ' + (neg.join(' + ') || '0') + ' de l’autre.' }, { m: '= ' + dfmt(s) }); return { L, s }; };
  const termesR1 = (n, dec, modes) => { const T = []; for (let i = 0; i < n; i++) { const a = dec && Math.random() < 0.5 ? rnd(5, 150) / 10 : rnd(1, 20); let x = a * sgn1R1(); const m = i === 0 ? 0 : pick(modes); T.push({ x: rr(x), m }); } return T; };
  const REL1_1 = [
    () => { const a = nbdR1() * sgn1R1();
      return statQ('Quel est l’<strong>opposé</strong> de ' + dfmt(a) + ' ?', -a, 'L’opposé change le signe : la somme des deux nombres vaut 0.', [{ m: 'opposé de ' + dfmt(a) + ' = ' + dfmt(-a) }], 'r1x-oppose', { prefixe: '', clavier: '-,' }); },
    () => { let L; do { L = Array.from({ length: 4 }, () => rr(sgn1R1() * (Math.random() < 0.5 ? rnd(1, 12) : rnd(5, 120) / 10))); } while (new Set(L.map(Math.abs)).size < 4 || new Set(L).size < 4);
      const petit = Math.random() < 0.6, b = petit ? Math.min(...L) : Math.max(...L), opts = L.map(dfmt);
      return fq('r1x-comparer', 'Parmi ces nombres, lequel est le <strong>plus ' + (petit ? 'petit' : 'grand') + '</strong> ? &nbsp;' + opts.join(' &nbsp;;&nbsp; '), opts, L.indexOf(b), 'Un nombre négatif est plus petit qu’un nombre positif. Entre deux négatifs, le plus petit est celui qui a la plus grande distance à zéro.', [{ m: 'Le plus ' + (petit ? 'petit' : 'grand') + ' : ' + dfmt(b) }], 'Choisis :'); },
    () => { let a, b; do { a = rnd(1, 30) * sgn1R1(); b = rnd(1, 30) * sgn1R1(); } while (Math.abs(a) === Math.abs(b) || a * b > 0);
      return statQ('Entre ' + dfmt(a) + ' et ' + dfmt(b) + ', quel nombre a la <strong>plus grande distance à zéro</strong> ?', Math.abs(a) > Math.abs(b) ? a : b, 'La distance à zéro d’un nombre est sa valeur sans le signe.', [{ m: 'Distances à zéro : ' + Math.abs(a) + ' et ' + Math.abs(b) }], 'r1x-distance', { prefixe: '', clavier: '-,' }); },
    () => { const k = rnd(0, 3); let a, b, e, r, t;
      if (k === 0) { a = nbdR1(); b = nbdR1(); e = d1R1(a) + ' + ' + d1R1(b); r = a + b; t = 'Deux nombres positifs : on additionne.'; }
      else if (k === 1) { a = -nbdR1(); b = -nbdR1(); e = dfmt(a) + ' + ' + P(dfmt(b)); r = a + b; t = 'Même signe : on garde le signe commun et on additionne les distances à zéro.'; }
      else if (k === 2) { do { a = -nbdR1(); b = nbdR1(); } while (a + b === 0); e = dfmt(a) + ' + ' + d1R1(b); r = a + b; t = 'Signes contraires : on garde le signe de la plus grande distance à zéro et on soustrait les distances.'; }
      else { do { a = nbdR1(); b = -nbdR1(); } while (a + b === 0); e = d1R1(a) + ' + ' + P(dfmt(b)); r = a + b; t = 'Signes contraires : on garde le signe de la plus grande distance à zéro et on soustrait les distances.'; }
      return relQ(e, rr(r), t, [{ m: e + ' = ' + dfmt(rr(r)) }], 'r1x-add'); },
    () => { const k = rnd(0, 2); let a, b, e, r;
      if (k === 0) { a = rnd(1, 20); b = rnd(a + 1, 30); e = a + ' ' + M + ' ' + b; r = a - b; }
      else if (k === 1) { a = -rnd(1, 20); b = rnd(1, 20); e = dfmt(a) + ' ' + M + ' ' + b; r = a - b; }
      else { a = rnd(5, 150) / 10; b = rr(a + rnd(5, 150) / 10); e = d1R1(a) + ' ' + M + ' ' + d1R1(b); r = a - b; }
      return relQ(e, rr(r), 'Sans parenthèses : ' + e + ' = ' + (k === 1 ? dfmt(a) + ' + ' + P(M + b) : d1R1(a) + ' + ' + P(M + d1R1(b))) + '. On applique la règle de l’addition.', [{ m: e + ' = ' + dfmt(rr(r)) }], 'r1x-sans-par'); },
    () => { const a = rr(rnd(5, 150) / 10), b = rr(rnd(5, 150) / 10);
      return Object.assign(relQ(d1R1(a) + ' ' + M + ' ' + d1R1(b) + ' = ' + d1R1(a) + ' + ( ' + TROU + ' )', -b, 'Soustraire ' + d1R1(b) + ', c’est ajouter son opposé.', [{ m: d1R1(a) + ' ' + M + ' ' + d1R1(b) + ' = ' + d1R1(a) + ' + ' + P(M + d1R1(b)) }], 'r1x-ecriture'), { prefixe: '? = ' }); }
  ];
  const REL1_2 = [
    () => { const k = rnd(0, 3); let a, b, e, r;
      do { a = Math.random() < 0.6 ? rnd(1, 45) * sgn1R1() : rr(rnd(5, 300) / 10 * sgn1R1()); b = Math.random() < 0.6 ? rnd(1, 45) : rr(rnd(5, 300) / 10); } while (a === b);
      const neg = k % 2 === 1; e = dfmt(a) + ' ' + M + ' ' + P(neg ? M + dfmt(b).replace(M, '') : '+' + dfmt(b).replace(M, '')); r = neg ? a + b : a - b;
      return relQ(e, rr(r), 'Pour soustraire un nombre relatif, on ajoute son opposé.', [{ m: e + ' = ' + dfmt(a) + ' + ' + P((neg ? '+' : M) + d1R1(b)) }, { m: '= ' + dfmt(rr(r)) }], 'r1x-sous'); },
    () => { const x = rr(sgn1R1() * rnd(1, 20)), r = rr(x - rnd(1, 15) * sgn1R1()), k = rnd(0, 2); let e, sol, t;
      if (k === 0) { const a = rnd(1, 15) * sgn1R1(), b = rr(a - rnd(1, 12) * sgn1R1()); e = dfmt(a) + ' ' + M + ' ' + TROU + ' = ' + dfmt(b); sol = a - b; t = 'On cherche ce qu’on a soustrait : ' + dfmt(a) + ' ' + M + ' ' + dfmt(b) + '.'; }
      else if (k === 1) { const a = rr(rnd(5, 120) / 10 * sgn1R1()), b = rr(rnd(5, 120) / 10 * sgn1R1()); e = dfmt(a) + ' + ' + TROU + ' = ' + dfmt(b); sol = rr(b - a); t = 'On cherche le nombre à ajouter : ' + dfmt(b) + ' ' + M + ' ' + P(dfmt(a)) + '.'; }
      else { const a = rnd(1, 15) * sgn1R1(), b = rnd(1, 15) * sgn1R1(), c = rnd(1, 15) * sgn1R1(), tot = a + b + c; e = dfmt(a) + ' + ' + P(dfmt(b)).replace(/^\(\)/, '') + ' + ' + TROU + ' = ' + dfmt(tot + rnd(-9, 9)); const cible = parseFloat(e.split('= ')[1].replace(M, '-').replace(',', '.')); sol = cible - a - b; t = 'On calcule d’abord ' + dfmt(a) + ' + ' + P(dfmt(b)) + ' = ' + dfmt(a + b) + ', puis on cherche ce qui manque.'; }
      return Object.assign(relQ(e, rr(sol), t, [{ m: '? = ' + dfmt(rr(sol)) }], 'r1x-trou'), { prefixe: '? = ' }); },
    () => { const L = [['Hydrogène', -259, -253], ['Brome', -7, 59], ['Éther', -116.5, 34.5], ['Fluor', -220, -188], ['Mercure', -39, 357], ['Chlore', -101.5, -34], ['Azote', -210, -196], ['Oxygène', -218, -183], ['Éthanol', -114, 78], ['Argent', 962, 2162]], [nom, f, e] = pick(L);
      return Object.assign(relQ('Pour le corps « ' + nom + ' », la température de fusion est ' + dfmt(f) + ' °C et celle d’ébullition est ' + dfmt(e) + ' °C. Calcule la <strong>différence</strong> : ébullition ' + M + ' fusion.', rr(e - f), 'Différence = ébullition − fusion.', [{ m: dfmt(e) + ' ' + M + ' ' + P(dfmt(f)) + ' = ' + dfmt(e) + ' + ' + d1R1(Math.abs(f)).replace(/^/, f < 0 ? '' : M) + ' = ' + dfmt(rr(e - f)) + ' °C' }], 'r1x-diff'), { suffixe: '°C', prefixe: 'diff. = ' }); }
  ];
  const REL1_3 = [
    () => { const T = termesR1(rnd(4, 5), false, [0, 0, 1, 2]), { L, s } = sommeCorrR1(T), e = sommeTxtR1(T);
      return relQ(e, s, 'Somme algébrique : on transforme les soustractions de nombres entre parenthèses, puis on regroupe les termesR1 de même signe.', L, 'r1x-somme-ent'); },
    () => { const T = termesR1(rnd(5, 6), true, [0, 0, 1, 2, 2]), { L, s } = sommeCorrR1(T), e = sommeTxtR1(T);
      return relQ(e, s, 'Somme algébrique : on transforme les soustractions de nombres entre parenthèses, puis on regroupe les termesR1 de même signe.', L, 'r1x-somme-dec'); },
    () => { const T = termesR1(rnd(5, 6), false, [0]), { L, s } = sommeCorrR1(T), e = sommeTxtR1(T);
      return relQ(e, s, 'On regroupe les nombres positifs d’un côté et les nombres négatifs de l’autre, puis on calcule.', L, 'r1x-somme-0'); },
    () => { const a = rnd(1, 9) * sgn1R1(), b = rr(rnd(1, 40) / 10 * sgn1R1()), c = rr(rnd(1, 40) / 10 * sgn1R1()), n = rr(rnd(-30, 30) / 10), r = rr(-(rr(n + a) - b)); const [A, B] = [a, b];
      return Object.assign(relQ('Programme de calcul :</p><ul class="prog9"><li>Choisir un nombre.</li><li>Ajouter ' + dfmt(A) + '.</li><li>Soustraire ' + dfmt(B) + '.</li><li>Prendre l’opposé du résultat.</li></ul><p class="txt">Quel résultat obtient-on en partant de <strong>' + dfmt(n) + '</strong> ?', r, 'On applique les étapes dans l’ordre.', [{ m: dfmt(n) + ' + ' + P(dfmt(A)) + ' = ' + dfmt(rr(n + A)) }, { m: dfmt(rr(n + A)) + ' ' + M + ' ' + P(dfmt(B)) + ' = ' + dfmt(rr(n + A - B)) }, { m: 'opposé de ' + dfmt(rr(n + A - B)) + ' = ' + dfmt(r) }], 'r1x-prog'), { prefixe: '' }); },
    () => { const T = termesR1(rnd(4, 5), true, [0, 0, 1, 2]), s = sommeCorrR1(T).s, k = rnd(1, T.length - 1), r = T[k].x; let e = ''; const T2 = T.map((t, i) => (i === k ? null : t));
      const txt = T2.map((t, i) => (t === null ? (i === 0 ? TROU : ' + ' + TROU) : termeTxtR1(t, i))).join('');
      return Object.assign(relQ(txt + ' = ' + dfmt(s), r, 'On calcule la somme des autres termesR1, puis on cherche ce qui manque pour atteindre ' + dfmt(s) + '.', [{ m: 'Les autres termesR1 valent ' + dfmt(rr(s - r)) }, { m: '? = ' + dfmt(s) + ' ' + M + ' ' + P(dfmt(rr(s - r))) + ' = ' + dfmt(r) }], 'r1x-somme-trou'), { prefixe: '? = ' }); }
  ];
  // Problèmes
  const REL1P_1 = [
    () => { const t = rr(-rnd(10, 90) / 10), v = rr(rnd(10, 90) / 10), up = Math.random() < 0.6, r = rr(up ? t + v : t - v), qq = pick(['ce matin', 'à l’aube', 'au lever du jour']);
      return Object.assign(relQ(pt('La température était de ' + dfmt(t) + ' °C ' + qq + '. Elle a ' + (up ? 'augmenté' : 'baissé') + ' de ' + d1R1(v) + ' °C dans l’après-midi. Quelle est la température actuelle ?'), r, (up ? 'Augmenter' : 'Baisser') + ' de ' + d1R1(v) + ', c’est ' + (up ? 'ajouter ' : 'soustraire ') + d1R1(v) + '.', [{ m: dfmt(t) + (up ? ' + ' : ' ' + M + ' ') + d1R1(v) + ' = ' + dfmt(r) + ' °C' }], 'p1x-temp'), { suffixe: '°C' }); },
    () => { const s = rr(-rnd(50, 400) / 10), v = rr(rnd(50, 600) / 10), dep = Math.random() < 0.65, r = rr(dep ? s + v : s - v);
      return Object.assign(relQ(pt('Un compte bancaire présente un solde de ' + dfmt(s) + ' €. ' + (dep ? 'Un dépôt de ' + d1R1(v) + ' € est effectué' : 'Un retrait de ' + d1R1(v) + ' € est effectué') + '. Quel est le nouveau solde ?'), r, 'Un dépôt s’ajoute, un retrait se soustrait.', [{ m: dfmt(s) + (dep ? ' + ' : ' ' + M + ' ') + d1R1(v) + ' = ' + dfmt(r) + ' €' }], 'p1x-compte'), { suffixe: '€' }); },
    () => { const h = rr(-rnd(20, 100) / 10), v = rr(rnd(20, 120) / 10), mont = Math.random() < 0.5, r = rr(mont ? h + v : h - v), alt = pick(['de la baignoire', 'du lac']);
      return Object.assign(relQ(pt('Un plongeur est à ' + dfmt(h) + ' m. Il ' + (mont ? 'remonte' : 'descend') + ' de ' + d1R1(v) + ' m. À quelle altitude est-il maintenant ?'), r, 'Monter, c’est ajouter ; descendre, c’est soustraire.', [{ m: dfmt(h) + (mont ? ' + ' : ' ' + M + ' ') + d1R1(v) + ' = ' + dfmt(r) + ' m' }], 'p1x-plongeur'), { suffixe: 'm' }); }
  ];
  const REL1P_2 = [
    () => { const h = rr(-rnd(100, 400) / 10), a = rr(rnd(30, 150) / 10), b = rr(rnd(100, 400) / 10), r = rr(h - a + b);
      return Object.assign(relQ(pt('Un plongeur est à ' + dfmt(h) + ' mètres, il descend encore de ' + d1R1(a) + ' mètres, puis remonte de ' + d1R1(b) + ' mètres. Quelle est sa nouvelle profondeur (en mètres) ?'), r, 'On enchaîne : ' + dfmt(h) + ' ' + M + ' ' + d1R1(a) + ' + ' + d1R1(b) + '.', [{ m: dfmt(h) + ' ' + M + ' ' + d1R1(a) + ' + ' + d1R1(b) }, { m: '= ' + dfmt(rr(h - a)) + ' + ' + d1R1(b) + ' = ' + dfmt(r) + ' m' }], 'p1x-plongeur3'), { suffixe: 'm' }); },
    () => { const t = rr(-rnd(30, 150) / 10), a = rr(rnd(50, 200) / 10), b = rr(rnd(20, 100) / 10), r = rr(t + a - b);
      return Object.assign(relQ(pt('Une température de ' + dfmt(t) + ' °C a augmenté de ' + d1R1(a) + ' °C, puis baissé de ' + d1R1(b) + ' °C. Quelle est la température finale ?'), r, 'On enchaîne : ' + dfmt(t) + ' + ' + d1R1(a) + ' ' + M + ' ' + d1R1(b) + '.', [{ m: dfmt(t) + ' + ' + d1R1(a) + ' ' + M + ' ' + d1R1(b) + ' = ' + dfmt(rr(t + a)) + ' ' + M + ' ' + d1R1(b) + ' = ' + dfmt(r) + ' °C' }], 'p1x-temp3'), { suffixe: '°C' }); },
    () => { const d = rr(rnd(200, 800) / 10), p = rr(rnd(50, d * 10 - 50) / 10), n = rnd(10, 40), r = rr(-d + p - n);
      return Object.assign(relQ(pt('Une dette de ' + d1R1(d) + ' € est partiellement remboursée de ' + d1R1(p) + ' €, puis une nouvelle dette de ' + n + ' € est contractée. Quelle est la situation financière finale ? (Une dette est un nombre négatif.)'), r, 'Dette : nombre négatif. Rembourser, c’est ajouter ; une nouvelle dette se soustrait.', [{ m: M + d1R1(d) + ' + ' + d1R1(p) + ' ' + M + ' ' + n + ' = ' + dfmt(rr(-d + p)) + ' ' + M + ' ' + n + ' = ' + dfmt(r) + ' €' }], 'p1x-dette'), { suffixe: '€' }); }
  ];
  const REL1P_3 = [
    () => { const debut = pick([125, 225, 80, 150, 310, 95]), recettes = [['Salaire', rnd(1300, 1800)], ['Virement reçu de M. Business', rnd(60, 200)]], dep = [['Loyer', rnd(450, 700)], ['Abonnement TV/internet/téléphone', rnd(25, 45)], ['Courses', rnd(250, 480)], ['Amende de stationnement', rnd(17, 90)], ['Remboursement de cotisations bancaires', rnd(20, 50)]]; dep.length = rnd(4, 5);
      const lignes = shuffle(recettes.map((x) => ({ n: x[0], v: x[1], s: 1 })).concat(dep.map((x) => ({ n: x[0], v: x[1], s: -1 })))), r = debut + lignes.reduce((a, l) => a + l.s * l.v, 0);
      return Object.assign(relQ(pt('Opérations bancaires d’une personne en un mois (le solde au début du mois est de ' + debut + ' €) :</p><ul class="prog9">' + lignes.map((l) => '<li>' + l.n + (l.s > 0 ? ' (reçu)' : ' (payé)') + ' : ' + l.v + ' €</li>').join('') + '</ul><p class="txt">Calcule le <strong>solde</strong> à la fin du mois.'), r,
        'Ce qui est reçu s’ajoute, ce qui est payé se soustrait.', [{ m: debut + lignes.map((l) => (l.s > 0 ? ' + ' : ' ' + M + ' ') + l.v).join('') }, { m: '= ' + dfmt(r) + ' €' }], 'p1x-solde'), { suffixe: '€' }); },
    () => { const n = pick([10, 20, 30, 40, 50, 100, 100]);
      return statQ('Combien vaut la somme <strong>1 + 2 + 3 + … + ' + n + '</strong> ? (Astuce : associe le premier et le dernier terme.)', n * (n + 1) / 2, 'On associe 1 et ' + n + ', 2 et ' + (n - 1) + '… : chaque paire vaut ' + (n + 1) + ', et il y a ' + n / 2 + ' paires.', [{ m: n / 2 + ' × ' + (n + 1) + ' = ' + n * (n + 1) / 2 }], 'p1x-gauss', { prefixe: '', clavier: '' }); },
    () => { const a = rnd(-9, 9), s = rnd(1, 9), sous = rr(rnd(10, 60) / 10);
      const [h, b] = [rnd(3000, 9000), rnd(100, 900)];
      return Object.assign(relQ(pt('Un avion vole à ' + h + ' m d’altitude. Un sous-marin est à ' + M + b + ' m. Quelle est la <strong>différence d’altitude</strong> entre l’avion et le sous-marin ?'), h + b, 'Différence = altitude de l’avion − altitude du sous-marin.', [{ m: h + ' ' + M + ' ' + P(M + b) + ' = ' + h + ' + ' + b + ' = ' + (h + b) + ' m' }], 'p1x-denivele'), { suffixe: 'm', clavier: '' }); }
  ];

  // ===== 4e (chapitre 3) : nombres rationnels, comparaison, addition et soustraction =====
  const frC = (q) => F(q.n, q.d), qv = (q) => q.n / q.d;
  const SYM = ['&lt;', '&gt;', '='];
  const cmpQ = (cat, a, b, texte, lignes, intro) => { const v = qv(a) - qv(b), i = Math.abs(v) < 1e-12 ? 2 : v < 0 ? 0 : 1;
    return fq(cat, (intro || 'Compare les deux fractions') + ' :<br><span class="cmp-ligne">' + frC(a) + ' &nbsp;…&nbsp; ' + frC(b) + '</span>', SYM, i, texte, lignes, 'Choisis le bon signe :'); };
  const fracND = (dens, nmax) => { const d = pick(dens); return Q(rnd(1, nmax || d * 2 - 1), d); };
  const PROP = [['dénominateur', 'le plus grand numérateur', 'le plus petit numérateur'], ['numérateur', 'le plus petit dénominateur', 'le plus grand dénominateur']];
  const COMP1 = [
    () => { const k = rnd(0, 1), [m, bon, mauv] = PROP[k];
      return fq('r3c-propriete', 'Complète : « Si deux fractions ont le même <strong>' + m + '</strong>, alors la plus grande est celle qui a … »', [bon, mauv], 0, k === 0 ? 'Quand on partage en parts égales (même dénominateur), plus on en prend (grand numérateur), plus la fraction est grande.' : 'Avec le même numérateur, la fraction est d’autant plus grande que les parts sont grandes, c’est-à-dire que le dénominateur est petit.', [{ m: 'Même ' + m + ' : la plus grande a ' + bon + '.' }], 'Choisis :'); },
    () => { let n, d; do { d = rnd(2, 15); n = rnd(1, 2 * d); } while (n === d && Math.random() < 0.7); const r = n < d ? 0 : n > d ? 1 : 2, opts = ['inférieure à 1', 'supérieure à 1', 'égale à 1'];
      return fq('r3c-un', 'La fraction <strong>' + F(n, d) + '</strong> est … ', opts, r, 'Une fraction est supérieure à 1 si son numérateur est supérieur à son dénominateur, inférieure à 1 s’il est inférieur.', [{ m: n + (n < d ? ' &lt; ' : n > d ? ' &gt; ' : ' = ') + d + ' donc ' + F(n, d) + ' est ' + opts[r] }], 'Choisis :'); },
    () => { const d = rnd(3, 15); let a, b; do { a = rnd(1, 2 * d); b = rnd(1, 2 * d); } while (a === b);
      return cmpQ('r3c-meme-den', { n: a, d }, { n: b, d }, 'Même dénominateur : la plus grande fraction est celle qui a le plus grand numérateur.', [{ m: F(a, d) + (a < b ? ' &lt; ' : ' &gt; ') + F(b, d) }]); },
    () => { const n = rnd(1, 9); let a, b; do { a = rnd(n + 1, 20); b = rnd(n + 1, 20); } while (a === b);
      return cmpQ('r3c-meme-num', { n, d: a }, { n, d: b }, 'Même numérateur : la plus grande fraction est celle qui a le plus petit dénominateur.', [{ m: F(n, a) + (a > b ? ' &lt; ' : ' &gt; ') + F(n, b) }]); },
    () => { const [d, k] = pick([[3, 3], [4, 2], [5, 2], [6, 2], [3, 4], [4, 3], [5, 3]]); let a, b; do { a = rnd(1, d * 2 - 1); b = rnd(1, d * k * 2 - 1); } while (a * k === b);
      return cmpQ('r3c-multiple', { n: a, d }, { n: b, d: d * k }, 'On met les fractions au même dénominateur : ' + F(a, d) + ' = ' + F(a * k, d * k) + '.', [{ m: F(a, d) + ' = ' + F(a + ' × ' + k, d + ' × ' + k) + ' = ' + F(a * k, d * k) }, { m: F(a * k, d * k) + (a * k < b ? ' &lt; ' : ' &gt; ') + F(b, d * k) }]); }
  ];
  const COMP2 = [
    () => { let a, b, da, db; do { da = pick([3, 4, 5, 6, 7, 8, 9]); db = pick([3, 4, 5, 6, 7, 8, 9]); a = rnd(1, da - 1); b = rnd(1, db - 1); } while (da === db || a * db === b * da);
      const D = da * db; return cmpQ('r3c-diff', { n: a, d: da }, { n: b, d: db }, 'Dénominateurs différents : on les met au même dénominateur (ici ' + D + ').', [{ m: F(a, da) + ' = ' + F(a * db, D) + ' &nbsp;et&nbsp; ' + F(b, db) + ' = ' + F(b * da, D) }, { m: a * db < b * da ? 'Donc ' + F(a, da) + ' &lt; ' + F(b, db) : 'Donc ' + F(a, da) + ' &gt; ' + F(b, db) }]); },
    () => { let a, b, k1, k2, base1, base2; do { base1 = Q(rnd(1, 9), rnd(2, 10)); base2 = Q(rnd(1, 9), rnd(2, 10)); k1 = rnd(2, 5); k2 = rnd(2, 5); } while (base1.d === 1 || base2.d === 1 || (base1.n === base2.n && base1.d === base2.d) || base1.n >= base1.d * 2 || base2.n >= base2.d * 2);
      a = { n: base1.n * k1, d: base1.d * k1 }; b = { n: base2.n * k2, d: base2.d * k2 };
      return cmpQ('r3c-simplifier', a, b, 'On simplifie d’abord : ' + F(a.n, a.d) + ' = ' + F(base1.n, base1.d) + ' et ' + F(b.n, b.d) + ' = ' + F(base2.n, base2.d) + '.', [{ m: F(a.n, a.d) + ' = ' + F(base1.n, base1.d) + ' ; ' + F(b.n, b.d) + ' = ' + F(base2.n, base2.d) }, { m: 'On compare ensuite avec le même dénominateur.' }], 'Pense à simplifier : compare'); },
    () => { const [x, y] = pick([[10, 15], [4, 6], [6, 9], [14, 21], [8, 12], [9, 15]]); const eq = Math.random() < 0.8, a = Q(x, y), b = eq ? Q(x * 2, y * 2) : Q(x + 1, y);
      return cmpQ('r3c-egales', { n: x, d: y }, eq ? { n: b.n * 3, d: b.d * 3 } : { n: x + 1, d: y }, 'On simplifie ou on met au même dénominateur : deux fractions peuvent être égales.', [{ m: 'Comparaison au même dénominateur.' }]); },
    () => { let L, dens; do { const dd = pick([[3, 4, 6, 12], [2, 3, 4, 6], [5, 10, 20, 4], [4, 8, 16, 2], [3, 6, 9, 18]]); dens = shuffle(dd.slice()).slice(0, 3); L = dens.map((d) => Q(rnd(1, d * 2 - 1), d)); } while (new Set(L.map(qv)).size < 3 || L.some((q) => q.d === 1) || L.some((q, i) => (dens[i] !== q.d)));
      const S = L.slice().sort((x, y) => qv(x) - qv(y)), t = (A) => A.map(frC).join(' &lt; '), opts = [t(S)]; for (let i = 0; i < 8; i++) { const P2 = shuffle(L.slice()); const s2 = t(P2); if (!opts.includes(s2)) opts.push(s2); }
      return qcmUniq('r3c-ranger', 'Range dans l’ordre croissant : &nbsp;' + L.map(frC).join(' &nbsp;;&nbsp; '), opts[0], opts.slice(1, 5), 'On met toutes les fractions au même dénominateur, puis on compare les numérateurs.', [{ m: 'Dénominateur commun : ' + L.reduce((a, q) => a * q.d / gcd(a, q.d), 1) }, { m: opts[0] }], 'Choisis :'); },
    () => { let L; do { L = [0, 1, 2].map(() => Q(rnd(1, 11), pick([3, 4, 5, 6, 8, 10, 12]))); } while (new Set(L.map(qv)).size < 3 || L.some((q) => q.d === 1));
      const mx = Math.max(...L.map(qv)), i = L.findIndex((q) => qv(q) === mx), opts = L.map(frC);
      return fq('r3c-plusgrand', 'Quelle est la <strong>plus grande</strong> de ces fractions ? &nbsp;' + opts.join(' &nbsp;;&nbsp; '), opts, i, 'On met les fractions au même dénominateur pour les comparer.', [{ m: 'La plus grande : ' + opts[i] }], 'Choisis :'); }
  ];
  const COMP3 = [
    () => { let L; do { L = shuffle([[1, 5], [1, 6], [9, 30], [1, 3], [1, 4], [3, 10], [5, 20], [1, 8], [3, 8], [2, 9], [1, 12]]).slice(0, 4).map(([n, d]) => Q(n, d)).map((q, i) => q); } while (new Set(L.map(qv)).size < 4);
      const raw = [[1, 5], [1, 6], [9, 30], [1, 3], [1, 4], [3, 10], [5, 20], [1, 8], [3, 8], [2, 9], [1, 12]]; const four = shuffle(raw).slice(0, 4); if (new Set(four.map(([n, d]) => n / d)).size < 4) return COMP3[0]();
      const noms = shuffle(['Jus d’ananas', 'Sirop de grenadine', 'Jus d’orange', 'Limonade']), mx = Math.max(...four.map(([n, d]) => n / d)), i = four.findIndex(([n, d]) => n / d === mx);
      return fq('r3c-cocktail', 'Recette d’un cocktail : ' + noms.map((x, k) => x + ' ' + F(four[k][0], four[k][1])).join(', ') + '. Quel est l’<strong>ingrédient le plus présent</strong> ?', noms, i, 'On compare les fractions en les mettant au même dénominateur.', [{ m: noms.map((x, k) => x + ' : ' + F(four[k][0], four[k][1])).join(' ; ') }, { m: 'Le plus présent : ' + noms[i] }], 'Choisis :'); },
    () => { const sets = [[[5, 4], [4, 3], [13, 12]], [[7, 4], [5, 3], [11, 6]], [[9, 8], [7, 6], [5, 4]]], S = pick(sets), cs = ['blanc', 'bleu', 'en verre'], mx = Math.max(...S.map(([n, d]) => n / d));
      if (new Set(S.map(([n, d]) => n / d)).size < 3) return COMP3[1]();
      const i = S.findIndex(([n, d]) => n / d === mx), mots = (q) => F(q[0], q[1]);
      return fq('r3c-vases', 'Léo choisit le vase de plus grande contenance. Vase blanc : ' + mots(S[0]) + ' L, vase bleu : ' + mots(S[1]) + ' L, vase en verre : ' + mots(S[2]) + ' L. Quel vase achète-t-il ?', ['blanc', 'bleu', 'en verre'], i, 'On compare les fractions en les mettant au même dénominateur.', [{ m: 'Vase ' + cs[i] + ' : la plus grande contenance.' }], 'Choisis :'); },
    () => { const [P, places, h] = pick([[600, 10, 50], [400, 8, 50], [900, 20, 50], [300, 5, 50], [1000, 25, 50]]), ok = places * h >= P;
      return fq('r3c-parking', 'Dans un parking, la loi exige qu’<strong>au moins 1 place sur ' + h + '</strong> soit réservée aux personnes handicapées. Un parking de ' + P + ' places en réserve ' + places + '. Le gérant respecte-t-il la loi ?', ['Oui', 'Non'], ok ? 0 : 1, 'On compare ' + F(places, P) + ' et ' + F(1, h) + '.', [{ m: F(1, h) + ' = ' + F(P / h, P) + ' donc il faut au moins ' + P / h + ' places' }, { m: places + (ok ? ' ≥ ' : ' &lt; ') + P / h + ' : ' + (ok ? 'oui' : 'non') }], 'Choisis :'); },
    () => { const n = rnd(2, 6), d = pick([5, 6, 8, 9, 10, 12, 15]), a = Q(rnd(1, 2 * d - 1), d), ok = qv(a) > 2 / 3; if (Math.abs(qv(a) - 2 / 3) < 1e-9) return COMP3[3]();
      return fq('r3c-heure', 'Amanda a travaillé <strong>' + frC(a) + ' d’heure</strong> en histoire. A-t-elle dépassé les <strong>deux tiers d’heure</strong> ?', ['Oui', 'Non'], ok ? 0 : 1, 'On compare ' + frC(a) + ' et ' + F(2, 3) + ' en les mettant au même dénominateur.', [{ m: F(a.n, a.d) + ' = ' + F(a.n * 3, a.d * 3) + ' et ' + F(2, 3) + ' = ' + F(2 * a.d, a.d * 3) }, { m: ok ? 'Oui' : 'Non' }], 'Choisis :'); },
    () => { const S = shuffle([[3, 4], [10, 12], [21, 24], [2, 3], [5, 9], [11, 18], [7, 8], [5, 6], [13, 18]]).slice(0, 3), v = S.map(([n, d]) => n / d); if (new Set(v.map((x) => Math.round(x * 1e9))).size < 3) return COMP3[4]();
      const E = ['au primaire', 'au collège', 'au lycée'], i = v.indexOf(Math.max(...v));
      return fq('r3c-scolarises', 'Dans une agglomération : ' + S.map(([n, d], k) => F(n, d) + ' des enfants sont scolarisés ' + E[k]).join(', ') + '. Où la <strong>part d’élèves scolarisés est-elle la plus grande</strong> ?', ['primaire', 'collège', 'lycée'], i, 'On compare les trois fractions.', [{ m: S.map(([n, d]) => F(n, d)).join(' ; ') }, { m: ['primaire', 'collège', 'lycée'][i] }], 'Choisis :'); }
  ];
  // Problèmes d’addition et de soustraction de fractions
  const DEN3 = [3, 4, 5, 6, 8, 9, 10, 12, 15, 20];
  const parts = (k, cap) => { for (let t = 0; t < 400; t++) { const L = Array.from({ length: k }, () => { const d = pick(DEN3); return Q(rnd(1, Math.max(1, Math.floor(d / 2))), d); }); const s = L.reduce(qad, Q(0)); if (L.every((q) => q.d > 1) && qv(s) < 0.92 && qv(s) > 0.2 && s.d <= 60 && new Set(L.map((q) => q.n + '/' + q.d)).size === k) return L; } return [Q(1, 3), Q(1, 5)]; };
  const FP1 = [
    () => { const [a, b] = parts(2), r = qad(a, b), [obj, verbe] = pick([['du sucre', 'utilise'], ['de la farine', 'utilise'], ['de l’eau d’une réserve', 'utilise']]);
      return fQ('Un boulanger ' + verbe + ' ' + frC(a) + ' ' + obj + ' pour la pâte et ' + frC(b) + ' pour la garniture. <strong>Quelle fraction</strong> a-t-il utilisée en tout ?', r, 'On additionne : il faut le même dénominateur.', [{ m: frC(a) + ' + ' + frC(b) + ' = ' + fracRes(r) }], 'p3-somme2'); },
    () => { const [a, b] = parts(2), r = qsb(qsb(Q(1), a), b), nom = pick(['Paul', 'Inès', 'Nour', 'Hugo']);
      return fQ(nom + ' lit un livre : il termine ' + frC(a) + ' du livre le premier jour et ' + frC(b) + ' le deuxième jour. Quelle fraction du livre lui <strong>reste-t-il à lire</strong> ?', r, 'Le livre entier représente 1 : on enlève ce qui est déjà lu.', [{ m: '1 ' + M + ' (' + frC(a) + ' + ' + frC(b) + ') = ' + fracRes(r) }], 'p3-reste2'); },
    () => { const L = parts(3), r = L.reduce(qad, Q(0));
      return fQ('Mégane donne ' + frC(L[0]) + ' de ses stylos à un ami, ' + frC(L[1]) + ' à une amie, puis encore ' + frC(L[2]) + ' à Paul-Léo. Quelle <strong>fraction de ses stylos</strong> a-t-elle donnée ?', r, 'On additionne les trois fractions après les avoir mises au même dénominateur.', [{ m: L.map(frC).join(' + ') + ' = ' + fracRes(r) }], 'p3-somme3'); }
  ];
  const FP2 = [
    () => { const [a, b] = [Q(1, 4), Q(3, 10)], c = Q(1, 20), r = qsb(qad(a, b), c), reste = qsb(Q(1), r), q = Math.random() < 0.5;
      return fQ('Léa fait une randonnée : elle marche ' + frC(a) + ' de la distance totale le matin et ' + frC(b) + ' l’après-midi. Ensuite, elle revient en arrière sur ' + frC(c) + ' de la distance pour retrouver un objet perdu. ' + (q ? 'Quelle fraction de la distance totale a-t-elle parcourue après avoir retrouvé son objet ?' : 'Quelle fraction de la distance lui <strong>reste-t-il</strong> à parcourir ?'), q ? r : reste,
        q ? 'Elle avance de ' + frC(a) + ' + ' + frC(b) + ', puis recule de ' + frC(c) + '.' : 'Elle a parcouru ' + fracRes(r) + ' : il reste 1 − ' + fracRes(r) + '.', [{ m: q ? frC(a) + ' + ' + frC(b) + ' ' + M + ' ' + frC(c) + ' = ' + fracRes(r) : '1 ' + M + ' ' + fracRes(r) + ' = ' + fracRes(reste) }], q ? 'p3-rando' : 'p3-rando-reste'); },
    () => { const L = parts(3), r = qsb(Q(1), L.reduce(qad, Q(0)));
      return fQ('Un collège distribue des bonbons aux participants d’un concours : le premier reçoit ' + frC(L[0]) + ' des bonbons, le deuxième ' + frC(L[1]) + ' et le troisième ' + frC(L[2]) + '. Quelle fraction des bonbons <strong>reste-t-il</strong> pour les autres ?', r, 'Le total vaut 1 : on enlève les trois parts.', [{ m: '1 ' + M + ' (' + L.map(frC).join(' + ') + ') = ' + fracRes(r) }], 'p3-bonbons'); },
    () => { const [a, b] = [Q(2, 3), Q(1, 5)], r = qsb(qsb(Q(1), a), b);
      const [A, B] = pick([[[2, 3], [1, 5]], [[1, 2], [1, 4]], [[3, 5], [1, 4]], [[1, 3], [2, 5]], [[3, 4], [1, 6]]]).map(([n, d]) => Q(n, d)), R = qsb(qsb(Q(1), A), B);
      return fQ('Parmi les élèves de troisième d’un collège, ' + frC(A) + ' veulent poursuivre au lycée, ' + frC(B) + ' veulent aller en apprentissage et les autres sont indécis. Quelle <strong>fraction</strong> des élèves est indécise ?', R, 'On enlève les deux parts connues : 1 − ' + frC(A) + ' − ' + frC(B) + '.', [{ m: '1 ' + M + ' ' + frC(A) + ' ' + M + ' ' + frC(B) + ' = ' + fracRes(R) }], 'p3-indecis'); },
    () => { const [A, B] = pick([[[7, 9], [1, 6]], [[1, 2], [1, 3]], [[3, 8], [1, 4]], [[2, 5], [1, 3]]]).map(([n, d]) => Q(n, d)), R = qsb(qsb(Q(1), A), B), [x, y] = pick([['Killian', 'Lina'], ['Sarah', 'Malo']]);
      return fQ(x + ' a tondu ' + frC(A) + ' du terrain et ' + y + ' en a tondu ' + frC(B) + '. Yassine tond le reste. Quelle <strong>part</strong> du terrain a tondu Yassine ?', R, 'On additionne les parts de ' + x + ' et ' + y + ', puis on les enlève de 1.', [{ m: '1 ' + M + ' (' + frC(A) + ' + ' + frC(B) + ') = ' + fracRes(R) }], 'p3-pelouse'); }
  ];
  const FP3 = [
    () => { const [A, B] = pick([[[3, 5], [1, 4]], [[1, 2], [1, 3]], [[2, 5], [1, 4]], [[1, 3], [2, 5]]]).map(([n, d]) => Q(n, d)), R = qsb(qsb(Q(1), A), B), k = rnd(2, 12) * 100, fortune = k * R.d, part = fortune * R.n / R.d;
      return fQ('Trois sœurs héritent de leur oncle. La première reçoit ' + frC(A) + ' de la fortune, la deuxième ' + frC(B) + '. La part de la troisième sœur vaut <strong>' + part.toLocaleString('fr-FR') + ' €</strong>. À combien s’élève la fortune de l’oncle ?', Q(fortune), 'La 3e sœur reçoit 1 − ' + frC(A) + ' − ' + frC(B) + ' = ' + fracRes(R) + ' de la fortune.', [{ m: 'Part de la 3e sœur : ' + fracRes(R) }, { m: part + ' ÷ ' + frC(R) + ' = ' + part + ' × ' + F(R.d, R.n) + ' = ' + fortune.toLocaleString('fr-FR') + ' €' }], 'p3-fortune', { prefixe: '', suffixe: '€', clavier: '' }); },
    () => { const [A, B] = pick([[[2, 3], [1, 5]], [[1, 2], [1, 3]], [[3, 8], [1, 4]], [[1, 2], [1, 5]]]).map(([n, d]) => Q(n, d)), R = qsb(qsb(Q(1), A), B), ind = R.n * rnd(2, 12) * 5, total = ind * R.d / R.n;
      return fQ('Parmi les élèves de troisième, ' + frC(A) + ' veulent poursuivre au lycée, ' + frC(B) + ' veulent aller en apprentissage et les autres sont indécis. Il y a <strong>' + ind + ' élèves indécis</strong>. Combien y a-t-il d’élèves de troisième en tout ?', Q(total), 'Les indécis représentent ' + fracRes(R) + ' des élèves : ' + ind + ' ÷ ' + frC(R) + '.', [{ m: 'Indécis : 1 ' + M + ' ' + frC(A) + ' ' + M + ' ' + frC(B) + ' = ' + fracRes(R) }, { m: ind + ' × ' + F(R.d, R.n) + ' = ' + total + ' élèves' }], 'p3-total', { prefixe: '', suffixe: 'élèves', clavier: '' }); },
    () => { const [A, B] = pick([[[7, 9], [1, 6]], [[1, 2], [1, 3]], [[3, 8], [1, 4]], [[2, 5], [1, 3]]]).map(([n, d]) => Q(n, d)), R = qsb(qsb(Q(1), A), B), surf = R.n * rnd(2, 12) * 10, total = surf * R.d / R.n;
      return fQ('Killian a tondu ' + frC(A) + ' du terrain et Lina en a tondu ' + frC(B) + '. Yassine a tondu le reste, soit <strong>' + surf + ' m²</strong>. Quelle est l’aire du terrain de l’oncle ?', Q(total), 'Yassine a tondu ' + fracRes(R) + ' du terrain.', [{ m: 'Part de Yassine : ' + fracRes(R) }, { m: surf + ' ÷ ' + frC(R) + ' = ' + total + ' m²' }], 'p3-terrain', { prefixe: '', suffixe: 'm²', clavier: '' }); },
    () => { const D = pick([18, 36, 72]), a = Q(1, 3), b = Q(2, 9), c = Q(8, 18), tot = qad(qad(a, b), c), rest = qsb(Q(1), tot), p = Q(rest.n, rest.d * 2);
      const vals = pick([[[1, 3], [2, 9], [8, 18]], [[1, 2], [1, 4], [2, 8]], [[1, 4], [1, 6], [2, 12]]]).map(([n, d]) => Q(n, d)), brute = [pick([[1, 3], [1, 2], [1, 4]])]; const T = [[1, 3, 2, 9, 8, 18], [1, 2, 1, 4, 2, 8], [1, 4, 1, 6, 3, 12]], g = pick(T), c1 = Q(g[0], g[1]), c2 = Q(g[2], g[3]), c3 = Q(g[4], g[5]), parts3 = [[g[0], g[1]], [g[2], g[3]], [g[4], g[5]]], cap = qad(qad(c1, c2), c3), rst = qsb(Q(1), cap);
      if (rst.n <= 0) return FP3[3]();
      const mots = (n, d) => F(n, d), chacun = Q(rst.n, rst.d * 2);
      return fQ('Trois pirates se partagent un butin. Le capitaine prend ' + mots(g[0], g[1]) + ' des pièces, plus encore ' + mots(g[2], g[3]) + ', plus encore ' + mots(g[4], g[5]) + '. Les deux autres pirates se partagent <strong>équitablement</strong> le reste. Quelle fraction du butin reçoit <strong>chacun des deux autres</strong> ?', chacun, 'Part du capitaine : ' + fracRes(cap) + '. Reste : 1 − ' + fracRes(cap) + '. On partage ce reste en 2.', [{ m: 'Capitaine : ' + parts3.map(([n, d]) => F(n, d)).join(' + ') + ' = ' + fracRes(cap) }, { m: 'Reste : 1 ' + M + ' ' + fracRes(cap) + ' = ' + fracRes(rst) }, { m: 'Chacun : ' + fracRes(rst) + ' ÷ 2 = ' + fracRes(chacun) }], 'p3-pirates'); }
  ];

  // ===== 4e (chapitre 8) : vitesse et conversions, débits =====
  const dc = (x) => dfmt(rr(x)), hm = (sec) => hmin(sec);
  const nbV = (enonce, v, suf, pref, texte, lignes, cat, opts) => Object.assign(nombreQ(enonce, v, suf, pref, texte, lignes), { cat, consigne: 'Vitesses et conversions' }, opts || {});
  const duV = (enonce, sec, unites, texte, lignes, cat, pref) => Object.assign(dureeQ(enonce, sec, unites, texte, lignes), { cat, prefixe: pref || '= ' });
  const UL = [['km', 1e5, 'cm'], ['km', 1e3, 'm'], ['m', 100, 'cm'], ['m', 1e3, 'mm'], ['hm', 100, 'm'], ['dam', 1e4, 'mm']];
  const VIT8_1 = [
    () => { const k = rnd(0, 5), [u1, f, u2] = UL[k], x = pick([2.3, 0.4, 1.5, 3.07, 12, 0.25, 4.8, 7]); const sens = Math.random() < 0.6;
      return sens ? nbV('Convertis <strong>' + dv(x) + ' ' + u1 + '</strong> en <strong>' + u2 + '</strong>.', x * f, u2, '= ', 'Dans le tableau de conversion, on décale la virgule.', [{ m: dv(x) + ' ' + u1 + ' = ' + dv(x * f) + ' ' + u2 }], 'v8-longueur')
        : nbV('Convertis <strong>' + dv(rr(x * f)) + ' ' + u2 + '</strong> en <strong>' + u1 + '</strong>.', x, u1, '= ', 'Dans le tableau de conversion, on décale la virgule.', [{ m: dv(rr(x * f)) + ' ' + u2 + ' = ' + dv(x) + ' ' + u1 }], 'v8-longueur'); },
    () => { const h = rnd(1, 5), m = pick([3, 6, 12, 21, 24, 27, 30, 36, 42, 45, 48]), x = h + m / 60 * 1; const dec = rr(h + m / 60);
      const c = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80]), X = h + c / 100, mm = c * 60 / 100;
      return duV('Convertis <strong>' + dv(X) + ' h</strong> en heures et minutes.', h * 3600 + mm * 60, ['h', 'min'], 'La partie décimale est une fraction d’heure : on la multiplie par 60. Attention : 2,35 h ne fait pas 2 h 35 min !', [{ m: dv(X) + ' h = ' + h + ' h + ' + dv(c / 100) + ' × 60 min' }, { m: '= ' + h + ' h ' + mm + ' min' }], 'v8-decimal'); },
    () => { const s = pick([4500, 5400, 7200, 3900, 9000, 6300, 10800, 2700, 8100]), x = s / 3600, hh = Math.floor(s / 3600), mi = (s % 3600) / 60;
      return duV('Convertis <strong>' + s + ' s</strong> en heures et minutes.', s, ['h', 'min'], 'Une heure, c’est 3 600 secondes ; une minute, 60 secondes.', [{ m: s + ' s = ' + s + ' ÷ 60 = ' + s / 60 + ' min' }, { m: s / 60 + ' min = ' + hmin(s) }], 'v8-sec-h'); },
    () => { const h = rnd(2, 6), c = pick([30, 50, 75, 20, 80, 40, 60]), mm = c * 0.6, wrong = h + ' h ' + c + ' min', juste = h + ' h ' + mm + ' min', X = h + c / 100;
      if (!Number.isInteger(mm)) return VIT8_1[3]();
      return qcmUniq('v8-erreur', 'Léa dit : « Mon trajet a duré <strong>' + dv(X) + ' h</strong>, donc ' + wrong + '. » Quelle est la bonne durée ?', juste, [wrong, h + ' h ' + (c * 6) + ' min', dv(X) + ' min'], 'Une heure contient 60 minutes, pas 100 : on multiplie la partie décimale par 60.', [{ m: dv(c / 100) + ' h = ' + dv(c / 100) + ' × 60 min = ' + mm + ' min' }, { m: dv(X) + ' h = ' + juste }], 'Choisis :'); },
    () => { const h = rnd(1, 4), m = pick([6, 12, 15, 24, 30, 45, 48, 18, 36]), s = pick([0, 0, 0, 30]); const x = h + m / 60 + s / 3600;
      return nbV('Convertis <strong>' + h + ' h ' + m + ' min' + (s ? ' ' + s + ' s' : '') + '</strong> en heures (écriture décimale' + (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? '' : ', arrondie au centième') + ').', Math.round(x * 100) / 100, 'h', '= ', 'On convertit les minutes et les secondes en heures : ÷ 60, ÷ 3 600.', [{ m: h + ' + ' + m + ' ÷ 60' + (s ? ' + ' + s + ' ÷ 3 600' : '') + ' = ' + dv(Math.round(x * 100) / 100) + ' h' }], 'v8-hdec'); }
  ];
  const VIT8_2 = [
    () => { const t = pick([['m/min', 250, 60, 'km/h'], ['m/min', 120, 60, 'km/h'], ['km/min', 15, 60, 'km/h'], ['m/min', 500, 60, 'km/h']]), [u, v, f] = t, r = u === 'm/min' ? v * 60 / 1000 : v * 60;
      return nbV('Convertis <strong>' + v + ' ' + u + '</strong> en km/h.', r, 'km/h', '= ', u === 'm/min' ? 'En 1 h = 60 min, on parcourt 60 fois plus de mètres ; puis 1 000 m = 1 km.' : 'En 1 h = 60 min, on parcourt 60 fois plus de kilomètres.', [{ m: v + ' ' + u + ' = ' + v + ' × 60 ' + (u === 'm/min' ? 'm/h = ' + dv(v * 60) + ' m/h = ' + dv(r) + ' km/h' : 'km/h = ' + dv(r) + ' km/h') }], 'v8-autre'); },
    () => { const kmh = pick([72, 90, 108, 36, 54, 126, 144, 45, 18, 63]), r = kmh / 3.6;
      return nbV('Convertis <strong>' + kmh + ' km/h</strong> en m/s.', r, 'm/s', '= ', 'km/h → m/s : on divise par 3,6 (1 km = 1 000 m et 1 h = 3 600 s).', [{ m: kmh + ' km/h = ' + kmh + ' × 1 000 ÷ 3 600 m/s' }, { m: '= ' + dv(r) + ' m/s' }], 'v8-kmh-ms'); },
    () => { const ms = pick([1.5, 2, 5, 8, 12, 20, 25, 340, 0.5, 7.5]), r = ms * 3.6;
      return nbV('Convertis <strong>' + dv(ms) + ' m/s</strong> en km/h.', r, 'km/h', '= ', 'm/s → km/h : on multiplie par 3,6.', [{ m: dv(ms) + ' m/s = ' + dv(ms) + ' × 3,6 km/h = ' + dv(r) + ' km/h' }], 'v8-ms-kmh'); },
    () => { const [A, a, uA, B, b, uB] = pick([['un TGV', 80, 'km en 15 min', 'une voiture', 90, 'km/h'], ['une nageuse', 100, 'm en 50 s', 'un piéton', 6, 'km/h'], ['un cycliste', 500, 'm en 1 min', 'une trottinette', 25, 'km/h'], ['un guépard', 300, 'm en 10 s', 'une voiture', 100, 'km/h'], ['un piéton', 1, 'km en 12 min', 'un cycliste', 18, 'km/h']]);
      const kmhA = uA.startsWith('km en') ? a * 60 / parseInt(uA.match(/\d+/)[0]) : uA.includes('m en 1 min') ? a * 60 / 1000 : uA.includes('50 s') ? a / 50 * 3.6 : a / 10 * 3.6;
      const opts = [A, B], i = kmhA > b ? 0 : 1; if (Math.abs(kmhA - b) < 1e-9) return VIT8_2[3]();
      return fq('v8-comparer', 'Qui va le plus vite : <strong>' + A + '</strong> (' + a + ' ' + uA + ') ou <strong>' + B + '</strong> (' + b + ' ' + uB + ') ?', opts.map((x) => x.charAt(0).toUpperCase() + x.slice(1)), i, 'Pour comparer des vitesses, on les exprime d’abord dans la même unité (ici en km/h).', [{ m: A + ' : ' + dv(rr(kmhA)) + ' km/h' }, { m: B + ' : ' + b + ' km/h' }], 'Choisis :'); }
  ];
  const VIT8_3 = [
    () => { const v = pick([10, 12, 15, 6, 8, 20, 30]), t = pick([20, 30, 40, 50, 60, 75, 90, 120]), V = v * t / 60; if (!Number.isInteger(V) && !Number.isInteger(V * 2)) return VIT8_3[0]();
      return nbV('Un robinet remplit un récipient de <strong>' + dv(V) + ' L</strong> en <strong>' + (t >= 60 ? Math.floor(t / 60) + ' min' + (t % 60 ? ' ' + t % 60 + ' s' : '') : t + ' s') + '</strong>. Quel est son débit en L/min ?', v, 'L/min', 'débit = ', 'Débit = volume ÷ durée. La durée doit être en minutes.', [{ m: 't = ' + dv(t / 60) + ' min' }, { m: 'débit = ' + dv(V) + ' ÷ ' + dv(t / 60) + ' = ' + v + ' L/min' }], 'v8-debit'); },
    () => { const d = pick([12, 15, 20, 30]), V = d * pick([5, 10, 12, 15]), mins = V / d, m = Math.floor(mins), s = Math.round((mins - m) * 60);
      return duV('Avec un débit de <strong>' + d + ' L/min</strong>, combien de temps faut-il pour remplir une baignoire de <strong>' + V + ' L</strong> ?', Math.round(mins * 60), ['min', 's'], 'Durée = volume ÷ débit.', [{ m: V + ' ÷ ' + d + ' = ' + dv(mins) + ' min' }, { m: dv(mins) + ' min = ' + m + ' min ' + s + ' s' }], 'v8-debit-t', 't = '); },
    () => { const m3 = pick([1, 2, 3, 0.5, 1.5, 4, 0.2]), r = m3 * 1000 * 60;
      return nbV('Convertis un débit de <strong>' + dv(m3) + ' m³/s</strong> en L/min.', r, 'L/min', '= ', '1 m³ = 1 000 L et 1 min = 60 s : on multiplie par 1 000, puis par 60.', [{ m: dv(m3) + ' m³/s = ' + dv(m3 * 1000) + ' L/s' }, { m: dv(m3 * 1000) + ' L/s = ' + dv(m3 * 1000) + ' × 60 L/min = ' + dv(r) + ' L/min' }], 'v8-debit-conv'); },
    () => { const L = pick([1500, 1200, 600, 3000, 900, 2400]), r = L * 60 / 1000;
      return nbV('Une pompe a un débit de <strong>' + dv(L) + ' L/min</strong>. Convertis ce débit en m³/h.', r, 'm³/h', '= ', '1 h = 60 min, donc on multiplie par 60 ; 1 000 L = 1 m³, donc on divise par 1 000.', [{ m: dv(L) + ' L/min = ' + dv(L * 60) + ' L/h' }, { m: dv(L * 60) + ' L/h = ' + dv(r) + ' m³/h' }], 'v8-debit-conv2'); }
  ];
  // Graphique distance-durée : segments de 10 min, distances entières (quadrillage de 1 km, repères tous les 5 km)
  function grapheDT(P, T, D) { const W = 330, H = 175, x0 = 40, y0 = 20, xs = (W - x0 - 10) / T, ys = (H - y0 - 30) / D; let g = '';
    for (let d = 0; d <= D; d++) g += '<line x1="' + x0 + '" y1="' + (H - 30 - d * ys) + '" x2="' + (W - 10) + '" y2="' + (H - 30 - d * ys) + '" class="st-grille"' + (d % 5 ? ' stroke-opacity=".3"' : '') + '/>' + (d % 5 === 0 ? '<text x="' + (x0 - 5) + '" y="' + (H - 27 - d * ys) + '" class="st-ax" text-anchor="end">' + d + '</text>' : '');
    for (let t = 0; t <= T; t += 10) g += '<line x1="' + (x0 + t * xs) + '" y1="' + y0 + '" x2="' + (x0 + t * xs) + '" y2="' + (H - 30) + '" class="st-grille"/><text x="' + (x0 + t * xs) + '" y="' + (H - 16) + '" class="st-ax" text-anchor="middle">' + t + '</text>';
    g += '<polyline points="' + P.map(([t, d]) => (x0 + t * xs).toFixed(1) + ',' + (H - 30 - d * ys).toFixed(1)).join(' ') + '" fill="none" stroke="#d6336c" stroke-width="2.5"/><text x="' + (x0 + (W - x0) / 2) + '" y="' + (H - 2) + '" class="st-ax" text-anchor="middle">durée (min)</text><text x="12" y="' + (y0 - 6) + '" class="st-ax">distance (km)</text>';
    return '</p><figure class="st-fig"><figcaption>Distance parcourue par Cédric</figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graphique distance en fonction de la durée">' + g + '</svg></figure><p class="txt">'; }
  const graphe8 = () => { const n = pick([5, 5, 6]), T = n * 10, seg = 10; for (;;) { const inc = Array.from({ length: n }, () => rnd(2, 8)); if (new Set(inc).size < n) continue; let d = 0; const P = [[0, 0]]; inc.forEach((x, i) => { d += x; P.push([seg * (i + 1), d]); }); return { P, T, D: Math.ceil(d / 5) * 5, seg }; } };
  const VIT8_G = [
    () => { const { P, T, D } = graphe8(), i = rnd(1, P.length - 2), t = P[i][0], d = P[i][1];
      return nbV('Lis le graphique : quelle distance Cédric a-t-il parcourue au bout de <strong>' + t + ' minutes</strong> ?' + grapheDT(P, T, D), d, 'km', 'd = ', 'On lit l’ordonnée du point d’abscisse ' + t + ' min.', [{ m: 'Au bout de ' + t + ' min : ' + d + ' km' }], 'v8-graph-lire', { clavier: '' }); },
    () => { const { P, T, D } = graphe8(), i = rnd(1, P.length - 2), t = P[i][0], d = P[i][1];
      return nbV('Lis le graphique : combien de temps Cédric a-t-il mis pour faire les <strong>' + d + ' premiers km</strong> ?' + grapheDT(P, T, D), t, 'min', 't = ', 'On lit l’abscisse du point d’ordonnée ' + d + ' km.', [{ m: d + ' km sont atteints au bout de ' + t + ' min' }], 'v8-graph-temps', { clavier: '' }); },
    () => { const { P, T, D } = graphe8(), tot = P[P.length - 1][1], v = tot / (T / 60);
      return nbV('Calcule la <strong>vitesse moyenne</strong> de Cédric sur tout le parcours, en km/h.' + grapheDT(P, T, D), v, 'km/h', 'v = ', 'Vitesse moyenne = distance totale ÷ durée totale (en heures).', [{ m: 'd = ' + tot + ' km en ' + T + ' min = ' + dv(T / 60) + ' h' }, { m: 'v = ' + tot + ' ÷ ' + dv(T / 60) + ' = ' + dv(rr(v)) + ' km/h' }], 'v8-graph-vmoy'); },
    () => { const { P, T, D, seg } = graphe8(), pentes = P.slice(1).map((p, i) => p[1] - P[i][1]), rapide = Math.max(...pentes), i = pentes.indexOf(rapide), lent = Math.random() < 0.5, cible = lent ? Math.min(...pentes) : rapide, j = pentes.indexOf(cible);
      const toutes = P.slice(1).map((p, k) => 'de ' + P[k][0] + ' à ' + p[0] + ' min'), bonne = toutes[j], opts = [bonne].concat(shuffle(toutes.filter((x, k) => k !== j)).slice(0, 3)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0])), jj = opts.indexOf(bonne);
      return fq('v8-graph-rapide', 'Pendant quelle partie du trajet Cédric ' + (lent ? 'va-t-il le <strong>moins</strong> vite' : 'va-t-il le <strong>plus</strong> vite') + ' ?' + grapheDT(P, T, D), opts, jj, 'Plus le segment est incliné (« raide »), plus la vitesse est grande : la distance augmente plus vite.', [{ m: 'Entre les durées ' + bonne + ' : ' + cible + ' km en ' + seg + ' min' }], 'Choisis :'); }
  ];
  const ptsV = (h, m) => String(h).padStart(2, '0') + ' h ' + String(m).padStart(2, '0');
  const VIT8P_1 = [
    () => { const d = pick([27, 34, 21, 18, 45]), h = pick([2, 3, 4]), m = pick([0, 30, 15, 45]), t = h + m / 60, v = Math.round(d / t * 10) / 10;
      return nbV('Des amis descendent une rivière en canoë : <strong>' + d + ' km en ' + h + ' h ' + (m ? m + ' min' : '') + '</strong>. Calcule leur vitesse moyenne en km/h' + (Number.isInteger(d / t * 10) ? '' : ' (arrondie au dixième)') + '.', v, 'km/h', 'v = ', 'On convertit la durée en heures : ' + dv(t) + ' h. Puis v = d ÷ t.', [{ m: h + ' h ' + m + ' min = ' + dv(t) + ' h' }, { m: 'v = ' + d + ' ÷ ' + dv(t) + (Number.isInteger(d / t * 10) ? ' = ' : ' ≈ ') + dv(v) + ' km/h' }], 'p8-canoe'); },
    () => { const v = pick([96, 104, 80, 120, 72, 90]), h = rnd(1, 3), m = pick([15, 30, 45]), t = h + m / 60, d = v * t;
      return nbV('Un automobiliste roule pendant <strong>' + h + ' h ' + m + ' min</strong> à la vitesse moyenne de <strong>' + v + ' km/h</strong>. Quelle distance parcourt-il ?', d, 'km', 'd = ', 'd = v × t, avec t en heures.', [{ m: h + ' h ' + m + ' min = ' + dv(t) + ' h' }, { m: 'd = ' + v + ' × ' + dv(t) + ' = ' + dv(d) + ' km' }], 'p8-distance'); },
    () => { const [h1, m1] = [rnd(6, 16), pick([0, 10, 19, 25, 40, 49])], dh = rnd(2, 5), dm = pick([10, 20, 30, 40, 45]), tot = h1 * 60 + m1 + dh * 60 + dm, h2 = Math.floor(tot / 60), m2 = tot % 60, dur = dh + dm / 60, v = pick([80, 90, 100, 120, 60]), d = Math.round(v * dur * 10) / 10;
      return nbV('Un train part à <strong>' + h1 + ' h ' + String(m1).padStart(2, '0') + '</strong> et arrive à <strong>' + h2 + ' h ' + String(m2).padStart(2, '0') + '</strong>, après avoir parcouru <strong>' + dv(d) + ' km</strong>. Calcule sa vitesse moyenne en km/h' + (Number.isInteger(d / dur * 10) ? '' : ' (arrondie à l’unité)') + '.', Number.isInteger(d / dur * 10) ? d / dur : Math.round(d / dur), 'km/h', 'v = ', 'On calcule d’abord la durée du trajet, puis on la convertit en heures.', [{ m: 'Durée : ' + dh + ' h ' + dm + ' min = ' + dv(Math.round(dur * 100) / 100) + ' h' }, { m: 'v = ' + dv(d) + ' ÷ ' + dv(Math.round(dur * 100) / 100) + (Number.isInteger(d / dur * 10) ? ' = ' : ' ≈ ') + dv(Math.round(d / dur)) + ' km/h' }], 'p8-train'); }
  ];
  const VIT8P_2 = [
    () => { const s = pick([6, 8, 12, 5, 9, 15]), v = pick([330, 340]), d = s * v;
      return nbV('Le son se déplace à <strong>' + v + ' m/s</strong>. On entend le tonnerre <strong>' + s + ' s</strong> après avoir vu l’éclair. À quelle distance (en mètres) se situe l’orage ?', d, 'm', 'd = ', 'Distance = vitesse × durée.', [{ m: 'd = ' + v + ' × ' + s + ' = ' + dv(d) + ' m' }], 'p8-orage-d'); },
    () => { const v = 340, k = pick([5.1, 3.4, 6.8, 1.7, 8.5, 10.2]), t = k * 1000 / v;
      return nbV('Le son se déplace à <strong>340 m/s</strong>. Une personne voit un éclair à <strong>' + dv(k) + ' km</strong> d’elle. Au bout de combien de secondes entend-elle le tonnerre ?', t, 's', 't = ', 'On convertit la distance en mètres : ' + dv(k) + ' km = ' + dv(k * 1000) + ' m. Puis t = d ÷ v.', [{ m: 't = ' + dv(k * 1000) + ' ÷ 340 = ' + dv(t) + ' s' }], 'p8-orage-t'); },
    () => { const L = pick([110, 90, 130]), d = pick([5, 4, 3, 6]), t = pick([2.5, 2, 3, 1.5, 2.25]), min = Math.floor(t), s = Math.round((t - min) * 60), v = d / (t / 60), inf = v > L; if (Math.abs(v - L) < 1) return VIT8P_2[2]();
      return fq('p8-radar', 'Un radar tronçon mesure la vitesse moyenne entre deux points distants de <strong>' + d + ' km</strong>. La vitesse est limitée à <strong>' + L + ' km/h</strong>. Une voiture met <strong>' + min + ' min' + (s ? ' ' + s + ' s' : '') + '</strong>. Est-elle en infraction ?', ['Oui', 'Non'], inf ? 0 : 1, 'On calcule sa vitesse moyenne et on la compare à la limite.', [{ m: dv(t) + ' min = ' + dv(t / 60) + ' h' }, { m: 'v = ' + d + ' ÷ ' + dv(t / 60) + ' = ' + dv(rr(v)) + ' km/h' + (inf ? ' > ' : ' < ') + L }], 'Choisis :'); },
    () => { const [n, d, t] = pick([['Usain Bolt', 100, 9.58], ['Usain Bolt', 200, 19.19], ['Une athlète', 400, 48], ['Un nageur', 50, 22]]), V = pick([30, 25, 35, 40]), ms = d / t, kmh = ms * 3.6; if (Math.abs(kmh - V) < 0.5) return VIT8P_2[3]();
      return fq('p8-athlete', n + ' parcourt <strong>' + d + ' m en ' + dv(t) + ' s</strong>. Va-t-il plus vite qu’un véhicule qui roule à <strong>' + V + ' km/h</strong> ?', ['Oui', 'Non'], kmh > V ? 0 : 1, 'On convertit sa vitesse en km/h : m/s × 3,6.', [{ m: d + ' ÷ ' + dv(t) + ' ≈ ' + dv(Math.round(ms * 100) / 100) + ' m/s' }, { m: '≈ ' + dv(Math.round(kmh * 10) / 10) + ' km/h' + (kmh > V ? ' > ' : ' < ') + V + ' km/h' }], 'Choisis :'); }
  ];
  const VIT8P_3 = [
    () => { const d = pick([60, 40, 30, 90, 120]), [a, b] = pick([[30, 20], [60, 40], [40, 24], [30, 15], [15, 10]]), t = d / a + d / b, v = 2 * d / t, avis = Math.random() < 0.5 ? (a + b) / 2 : Math.round(v);
      return nbV('Un cycliste fait un trajet de <strong>' + d + ' km</strong> à l’aller à <strong>' + a + ' km/h</strong>, et au retour à <strong>' + b + ' km/h</strong>. Quelle est sa <strong>vitesse moyenne</strong> sur l’aller-retour ? (arrondie à l’unité)', Math.round(v), 'km/h', 'v = ', 'Vitesse moyenne = distance totale ÷ durée totale. Ce n’est pas la moyenne des deux vitesses !', [{ m: 'Aller : ' + d + ' ÷ ' + a + ' = ' + dv(Math.round(d / a * 100) / 100) + ' h ; retour : ' + d + ' ÷ ' + b + ' = ' + dv(Math.round(d / b * 100) / 100) + ' h' }, { m: 'v = ' + 2 * d + ' ÷ ' + dv(Math.round(t * 100) / 100) + ' ≈ ' + Math.round(v) + ' km/h' }], 'p8-aller-retour', { clavier: '' }); },
    () => { const [nat, nv, cyc, cv, cou, cm, cs, dist] = [1500, pick([50, 60, 75]), 40, pick([30, 32, 36, 40]), 10, pick([4, 5, 6]), pick([0, 30]), 3], tn = nat / nv, tc = cyc / cv * 60, tr = cou * (cm + cs / 60), tot = tn + tc + tr + 6, dep = 11 * 60 + 0, fin = dep + tot, h = Math.floor(fin / 60), m = Math.round(fin % 60);
      if (Math.abs(tot - Math.round(tot)) > 1e-9) return VIT8P_3[1]();
      return duV('Triathlon : natation <strong>' + nat + ' m à ' + nv + ' m/min</strong>, cyclisme <strong>' + cyc + ' km à ' + cv + ' km/h</strong>, course <strong>' + cou + ' km à ' + cm + ' min ' + (cs ? cs + ' s ' : '') + 'par km</strong>. Il prévoit 3 min de transition après chacune des deux premières épreuves. Départ à 11 h : <strong>à quelle heure</strong> peut-il espérer finir ?', fin * 60, ['h', 'min'], 'On calcule chaque durée en minutes, on ajoute les 2 transitions (6 min), puis on ajoute à l’heure de départ.', [{ m: 'Natation : ' + nat + ' ÷ ' + nv + ' = ' + dv(tn) + ' min' }, { m: 'Vélo : ' + cyc + ' ÷ ' + cv + ' = ' + dv(tc / 60) + ' h = ' + dv(tc) + ' min' }, { m: 'Course : ' + cou + ' × ' + dv(cm + cs / 60) + ' = ' + dv(tr) + ' min' }, { m: 'Total : ' + dv(tot) + ' min = ' + hmin(tot * 60) + ' → fin à ' + h + ' h ' + m + ' min' }], 'p8-triathlon', 'heure = '); },
    () => { const sat = { v: 3.074, d: 264900 }, sec = Math.round(sat.d / sat.v), h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      return duV('Un satellite géostationnaire se déplace à <strong>3,074 km/s</strong> sur une orbite de <strong>264 900 km</strong>. Combien de temps met-il pour faire un tour de la Terre ? (en heures, minutes et secondes ; que remarques-tu ?)', sec, ['h', 'min', 's'], 'Durée = distance ÷ vitesse, puis on convertit les secondes.', [{ m: '264 900 ÷ 3,074 ≈ ' + sec + ' s' }, { m: sec + ' s = ' + h + ' h ' + m + ' min ' + s + ' s', c: 'Environ 24 h : c’est la durée d’un jour, donc le satellite reste au-dessus du même point.' }], 'p8-satellite', 't = '); }
  ];

  // ===== 4e (chapitre 2) : géométrie dans l'espace : reconnaître des solides, volumes =====
  const rdn = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
  const NOMS_SOL = ['un cube', 'un pavé droit', 'un cylindre', 'un cône', 'une pyramide', 'un prisme droit'];
  const capi = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const arr10 = (x, d) => (d === 0 ? ' (arrondi à l’unité)' : d === 1 ? ' (arrondi au dixième)' : '');
  const volQ = (enonce, v, unite, texte, lignes, cat, d) => statQ(enonce + (d == null ? '' : '.') , rdn(v, d == null ? 3 : d), texte, lignes, cat, { prefixe: 'V ≈ ', suffixe: unite });
  const ESP1 = [
    () => { const n = pick(NOMS_SOL), alt = shuffle(NOMS_SOL.filter((x) => x !== n)).slice(0, 3), opts = shuffle([n].concat(alt));
      return fq('e2-nom', 'Quel est le nom de ce solide ?</p>' + figureSolide(n) + '<p class="txt">', opts.map(capi), opts.indexOf(n), 'On regarde les faces : des rectangles, des disques, des triangles…', [{ m: capi(n) }], 'Choisis :'); },
    () => { const L = [['Il a deux bases qui sont des polygones superposables et toutes ses autres faces sont des rectangles.', 'un prisme droit'], ['Ses bases sont deux disques superposables de même rayon. On l’obtient en faisant tourner un rectangle autour d’un de ses côtés.', 'un cylindre'], ['Une de ses faces est un polygone (la base) et toutes les autres faces sont des triangles qui ont un sommet commun.', 'une pyramide'], ['Sa base est un disque. On l’obtient en faisant tourner un triangle rectangle autour d’un des côtés de l’angle droit.', 'un cône']], [txt, rep] = pick(L), opts = ['un prisme droit', 'un cylindre', 'une pyramide', 'un cône'];
      return fq('e2-def', 'De quel solide s’agit-il ? <strong>' + txt + '</strong>', opts.map(capi), opts.indexOf(rep), 'On compare avec les définitions du cours.', [{ m: capi(rep) }], 'Choisis :'); },
    () => { const L = [['un cylindre', 'deux disques'], ['un cône', 'un disque'], ['une pyramide dont la base est un carré', 'un carré'], ['un prisme droit dont les bases sont des triangles', 'deux triangles'], ['une pyramide dont la base est un triangle', 'un triangle'], ['un prisme droit dont les bases sont des pentagones', 'deux pentagones']], [q, r] = pick(L), opts = ['un disque', 'deux disques', 'un carré', 'un triangle', 'deux triangles', 'deux pentagones', 'un rectangle'];
      const choix = shuffle([r].concat(shuffle(opts.filter((x) => x !== r)).slice(0, 3)));
      return fq('e2-base', 'Quelle est la nature de la ou des base(s) d’<strong>' + q + '</strong> ?', choix.map(capi), choix.indexOf(r), 'Une pyramide ou un cône a une seule base ; un prisme ou un cylindre en a deux.', [{ m: capi(r) }], 'Choisis :'); },
    () => { const n = rnd(3, 9), pyr = Math.random() < 0.5, k = pick(['faces', 'arêtes', 'sommets']);
      const [f, a, s] = pyr ? [n + 1, 2 * n, n + 1] : [n + 2, 3 * n, 2 * n], rep = k === 'faces' ? f : k === 'arêtes' ? a : s;
      return statQ((pyr ? 'Une <strong>pyramide</strong> a pour base un polygone à ' + n + ' côtés' : 'Un <strong>prisme droit</strong> a pour bases des polygones à ' + n + ' côtés') + '. Combien a-t-il de <strong>' + k + '</strong> ?', rep, pyr ? 'Pyramide : ' + (k === 'faces' ? 'la base + ' + n + ' triangles.' : k === 'arêtes' ? n + ' arêtes de la base + ' + n + ' arêtes latérales.' : n + ' sommets de la base + le sommet de la pyramide.') : 'Prisme : ' + (k === 'faces' ? '2 bases + ' + n + ' rectangles.' : k === 'arêtes' ? n + ' + ' + n + ' arêtes des bases + ' + n + ' arêtes latérales.' : n + ' sommets sur chaque base.'), [{ m: capi(k) + ' : ' + rep }], 'e2-compter', { prefixe: '', clavier: '' }); },
    () => { const L = [['d’un prisme droit ou d’un cylindre', 'Aire de la base × hauteur'], ['d’une pyramide ou d’un cône', 'Aire de la base × hauteur ÷ 3']], [q, r] = pick(L), opts = ['Aire de la base × hauteur', 'Aire de la base × hauteur ÷ 3', 'Aire de la base × hauteur ÷ 2', 'Aire de la base + hauteur'];
      return fq('e2-formule', 'Quelle formule donne le <strong>volume ' + q + '</strong> ?', opts, opts.indexOf(r), 'Prisme et cylindre : aire de la base × hauteur. Pyramide et cône : le tiers de cette valeur.', [{ m: r }], 'Choisis :'); }
  ];
  const ESP2 = [
    () => { const L = rnd(3, 12), l = rnd(2, 9), h = rnd(2, 10), u = pick(['cm', 'm']);
      return statQ('Un pavé droit mesure <strong>' + L + ' ' + u + '</strong> de long, <strong>' + l + ' ' + u + '</strong> de large et <strong>' + h + ' ' + u + '</strong> de haut. Calcule son volume.', L * l * h, 'Aire de la base × hauteur : (longueur × largeur) × hauteur.', [{ m: 'V = ' + L + ' × ' + l + ' × ' + h + ' = ' + L * l * h + ' ' + u + '³' }], 'e2-pave', { prefixe: 'V = ', suffixe: u + '³', clavier: '' }); },
    () => { const b = pick([2, 4, 6, 8, 3]), ht = pick([2, 3, 4, 5, 6]), H = rnd(3, 12), A = b * ht / 2, u = pick(['cm', 'm']);
      return statQ('Un prisme droit a pour base un <strong>triangle</strong> de base ' + b + ' ' + u + ' et de hauteur ' + ht + ' ' + u + '. La hauteur du prisme est <strong>' + H + ' ' + u + '</strong>. Calcule son volume.', A * H, 'Aire du triangle = base × hauteur ÷ 2 ; puis V = aire de la base × hauteur du prisme.', [{ m: 'Aire de la base = ' + b + ' × ' + ht + ' ÷ 2 = ' + dfmt(A) + ' ' + u + '²' }, { m: 'V = ' + dfmt(A) + ' × ' + H + ' = ' + dfmt(A * H) + ' ' + u + '³' }], 'e2-prisme', { prefixe: 'V = ', suffixe: u + '³' }); },
    () => { const r = rnd(2, 9), h = rnd(3, 12), d = pick([0, 1]), diam = Math.random() < 0.4, V = Math.PI * r * r * h;
      return statQ('Un cylindre a ' + (diam ? 'un <strong>diamètre</strong> de ' + 2 * r : 'un <strong>rayon</strong> de ' + r) + ' cm et une hauteur de <strong>' + h + ' cm</strong>. Calcule son volume' + arr10(0, d) + '.', rdn(V, d), (diam ? 'Le rayon est la moitié du diamètre : ' + r + ' cm. ' : '') + 'Aire de la base (un disque) = π × rayon² ; puis V = aire × hauteur.', [{ m: 'Aire de la base = π × ' + r + '² = ' + dfmt(rdn(Math.PI * r * r, 2)) + ' cm²' }, { m: 'V = π × ' + r + '² × ' + h + ' ≈ ' + dfmt(rdn(V, d)) + ' cm³' }], 'e2-cylindre', { prefixe: 'V ≈ ', suffixe: 'cm³' }); },
    () => { const c = rnd(3, 12), h = rnd(3, 12), V = c * c * h / 3, rect = Math.random() < 0.4, c2 = rnd(2, 9), VV = rect ? c * c2 * h / 3 : V;
      return statQ('Une pyramide a pour base un ' + (rect ? 'rectangle de <strong>' + c + ' cm</strong> sur <strong>' + c2 + ' cm</strong>' : 'carré de côté <strong>' + c + ' cm</strong>') + ' et pour hauteur <strong>' + h + ' cm</strong>. Calcule son volume' + (Number.isInteger(VV * 10) ? '' : ' (arrondi au dixième)') + '.', rdn(VV, 1), 'Volume d’une pyramide = aire de la base × hauteur ÷ 3.', [{ m: 'Aire de la base = ' + (rect ? c + ' × ' + c2 : c + ' × ' + c) + ' = ' + (rect ? c * c2 : c * c) + ' cm²' }, { m: 'V = ' + (rect ? c * c2 : c * c) + ' × ' + h + ' ÷ 3 ' + (Number.isInteger(VV * 10) ? '= ' : '≈ ') + dfmt(rdn(VV, 1)) + ' cm³' }], 'e2-pyramide', { prefixe: 'V ≈ ', suffixe: 'cm³' }); },
    () => { const r = rnd(2, 8), h = rnd(3, 12), V = Math.PI * r * r * h / 3, diam = Math.random() < 0.4;
      return statQ('Un cône de révolution a ' + (diam ? 'un <strong>diamètre</strong> de ' + 2 * r : 'un <strong>rayon</strong> de ' + r) + ' cm et une hauteur de <strong>' + h + ' cm</strong>. Calcule son volume (arrondi au dixième).', rdn(V, 1), (diam ? 'Rayon = ' + r + ' cm. ' : '') + 'Volume d’un cône = aire de la base × hauteur ÷ 3, avec une base en forme de disque.', [{ m: 'V = π × ' + r + '² × ' + h + ' ÷ 3 ≈ ' + dfmt(rdn(V, 1)) + ' cm³' }], 'e2-cone', { prefixe: 'V ≈ ', suffixe: 'cm³' }); },
    () => { const pyr = Math.random() < 0.5, A = pyr ? 3 * rnd(2, 15) : rnd(5, 40), h = rnd(2, 12), V = pyr ? A * h / 3 : A * h;
      return statQ((pyr ? 'Une pyramide' : 'Un prisme droit') + ' a une base d’aire <strong>' + A + ' cm²</strong> et une hauteur de <strong>' + h + ' cm</strong>. Quel est son volume ?', V, pyr ? 'Pyramide : V = aire de la base × hauteur ÷ 3.' : 'Prisme droit : V = aire de la base × hauteur.', [{ m: 'V = ' + A + ' × ' + h + (pyr ? ' ÷ 3' : '') + ' = ' + dfmt(V) + ' cm³' }], 'e2-aire-base', { prefixe: 'V = ', suffixe: 'cm³', clavier: pyr ? '' : '' }); },
    () => { let L, l, h, V; do { L = pick([20, 25, 30, 40, 50, 60]); l = pick([10, 20, 25, 30, 40]); h = pick([10, 20, 25, 30, 40]); V = L * l * h; } while (V % 10 !== 0 || V / 1000 > 100); const litres = V / 1000;
      return statQ('Un aquarium est un pavé droit de <strong>' + L + ' cm</strong> de long, <strong>' + l + ' cm</strong> de large et <strong>' + h + ' cm</strong> de haut. Quel est son volume en <strong>litres</strong> ? (1 L = 1 000 cm³)', litres, 'On calcule le volume en cm³, puis on divise par 1 000.', [{ m: 'V = ' + L + ' × ' + l + ' × ' + h + ' = ' + V + ' cm³' }, { m: V + ' ÷ 1 000 = ' + dfmt(litres) + ' L' }], 'e2-litres', { prefixe: 'V = ', suffixe: 'L' }); }
  ];
  const ESP3 = [
    () => { const L = pick([50, 60, 40]), l = pick([30, 25, 40]), h = pick([40, 30, 50]), V = L * l * h / 1000, deb = pick([5, 10, 6, 15]), p = pick([80, 75, 90]), eau = V * p / 100, t = eau / deb;
      if (!Number.isInteger(rdn(t * 60, 0)) || Math.abs(t * 10 - Math.round(t * 10)) > 1e-9) return ESP3[0]();
      const q = Math.random() < 0.5; return q ? statQ('Un aquarium de <strong>' + L + ' cm × ' + l + ' cm × ' + h + ' cm</strong> est rempli à <strong>' + p + ' %</strong> de sa capacité. Quel volume d’eau contient-il, en litres ?', eau, 'Capacité = ' + dfmt(V) + ' L ; on en prend ' + p + ' %.', [{ m: 'V = ' + L + ' × ' + l + ' × ' + h + ' = ' + L * l * h + ' cm³ = ' + dfmt(V) + ' L' }, { m: dfmt(V) + ' × ' + p + ' ÷ 100 = ' + dfmt(eau) + ' L' }], 'e2-aquarium', { prefixe: '', suffixe: 'L' })
        : statQ('Un aquarium de <strong>' + L + ' cm × ' + l + ' cm × ' + h + ' cm</strong> est rempli à <strong>' + p + ' %</strong> de sa capacité avec un tuyau de débit <strong>' + deb + ' L/min</strong>. Combien de temps (en minutes) faut-il ?', t, 'Volume d’eau = ' + p + ' % de la capacité ; durée = volume ÷ débit.', [{ m: 'Capacité : ' + dfmt(V) + ' L ; eau : ' + dfmt(eau) + ' L' }, { m: dfmt(eau) + ' ÷ ' + deb + ' = ' + dfmt(t) + ' min' }], 'e2-aquarium-t', { prefixe: 't = ', suffixe: 'min' }); },
    () => { const [ab, ce, bk] = pick([[5, 3, 10], [4, 2, 10], [6, 3, 12], [8, 3, 10], [4, 3, 15]]), L = pick([20, 30, 40, 50]), l = pick([20, 30, 40]), hh = pick([10, 20]), Vb = ab * ce / 2 * bk, Vc = L * l * hh, n = Math.floor(Vc / Vb);
      return statQ('Une barre de chocolat est un prisme droit dont la base est un triangle de base <strong>' + ab + ' cm</strong> et de hauteur <strong>' + ce + ' cm</strong>, et dont la hauteur est <strong>' + bk + ' cm</strong>. Un carton mesure <strong>' + L + ' cm × ' + l + ' cm × ' + hh + ' cm</strong>. Combien de barres peut-on mettre <strong>au maximum</strong> dans un carton ?', n, 'On calcule le volume d’une barre et celui du carton, puis on divise (en gardant seulement le nombre entier de barres).', [{ m: 'Barre : ' + ab + ' × ' + ce + ' ÷ 2 × ' + bk + ' = ' + dfmt(Vb) + ' cm³' }, { m: 'Carton : ' + L + ' × ' + l + ' × ' + hh + ' = ' + Vc + ' cm³' }, { m: Vc + ' ÷ ' + dfmt(Vb) + ' = ' + dfmt(rdn(Vc / Vb, 2)) + ' → ' + n + ' barres' }], 'e2-chocolat', { prefixe: '', suffixe: 'barres', clavier: '' }); },
    () => { const L = pick([25, 20, 50, 10]), l = pick([12, 10, 15, 8]), h = pick([2, 2.5, 3, 1.5]), p = pick([80, 90, 75]), prix = pick([4.14, 3.5, 2.8]), V = L * l * h * p / 100, cout = rdn(V * prix, 2);
      return statQ('Une piscine est un pavé droit de <strong>' + L + ' m</strong> sur <strong>' + l + ' m</strong>, profond de <strong>' + dfmt(h) + ' m</strong>. On la remplit à <strong>' + p + ' %</strong>. Le m³ d’eau coûte <strong>' + dfmt(prix) + ' €</strong>. Combien coûte le remplissage ?' + (Number.isInteger(cout * 100) ? '' : ''), cout, 'Volume total = L × l × h ; volume d’eau = ' + p + ' % du total ; puis on multiplie par le prix du m³.', [{ m: 'V = ' + L + ' × ' + l + ' × ' + dfmt(h) + ' = ' + dfmt(L * l * h) + ' m³' }, { m: p + ' % : ' + dfmt(L * l * h) + ' × ' + p + ' ÷ 100 = ' + dfmt(rdn(V, 3)) + ' m³' }, { m: dfmt(rdn(V, 3)) + ' × ' + dfmt(prix) + ' = ' + dfmt(cout) + ' €' }], 'e2-piscine', { prefixe: '', suffixe: '€' }); },
    () => { const d = pick([6, 8, 10]), h = pick([5, 10, 12]), r = d / 2, V = Math.PI * r * r * h / 3 * 2, t = pick([0, 1]), debit = pick([4.7, 5, 3.5, 2.5]);
      return t === 0 ? statQ('Un sablier est formé de <strong>deux cônes identiques</strong> de <strong>' + d + ' cm de diamètre</strong> et de <strong>' + h + ' cm de hauteur</strong>, reliés par leur pointe. Calcule le volume total du sablier (arrondi au dixième).', rdn(V, 1), 'Volume d’un cône = π × r² × h ÷ 3, avec r = ' + r + ' cm. Il y a deux cônes.', [{ m: 'Un cône : π × ' + r + '² × ' + h + ' ÷ 3 ≈ ' + dfmt(rdn(V / 2, 2)) + ' cm³' }, { m: 'Deux cônes : ≈ ' + dfmt(rdn(V, 1)) + ' cm³' }], 'e2-sablier', { prefixe: 'V ≈ ', suffixe: 'cm³' })
        : statQ('Dans un sablier formé de <strong>deux cônes identiques</strong> (diamètre <strong>' + d + ' cm</strong>, hauteur <strong>' + h + ' cm</strong>), tout le sable est dans le cône du haut. Il s’écoule à <strong>' + dfmt(debit) + ' cm³ par minute</strong>. Combien de temps faut-il pour que tout le sable passe dans le cône du bas ? (en minutes, arrondi au dixième)', rdn(V / 2 / debit, 1), 'Volume d’un cône = π × r² × h ÷ 3 ; durée = volume ÷ débit.', [{ m: 'Un cône : π × ' + r + '² × ' + h + ' ÷ 3 ≈ ' + dfmt(rdn(V / 2, 2)) + ' cm³' }, { m: dfmt(rdn(V / 2, 2)) + ' ÷ ' + dfmt(debit) + ' ≈ ' + dfmt(rdn(V / 2 / debit, 1)) + ' min' }], 'e2-sablier-t', { prefixe: 't ≈ ', suffixe: 'min' }); },
    () => { let R, dr; do { R = pick([15, 12, 18]); dr = pick([3, 2, 4]); } while (R - 3 * dr < 3); const nC = 4, hc = pick([6, 5, 4]), c0 = pick([24, 20, 30]), dc = pick([8, 6, 5]), nP = 3, hp = pick([8, 6, 10]);
      let VC = 0, VP = 0; for (let i = 0; i < nC; i++) VC += Math.PI * Math.pow(R - i * dr, 2) * hc; for (let i = 0; i < nP; i++) VP += Math.pow(c0 - i * dc, 2) * hp;
      if (Math.abs(VC - VP) < 50) return ESP3[4]();
      const opts = ['La tour de cylindres', 'La tour de pavés'], i = VC > VP ? 0 : 1;
      return fq('e2-tours', 'Deux pièces montées. <strong>Tour A</strong> : ' + nC + ' gâteaux cylindriques de même hauteur <strong>' + hc + ' cm</strong>, le rayon du bas est <strong>' + R + ' cm</strong> et il diminue de ' + dr + ' cm à chaque étage. <strong>Tour B</strong> : ' + nP + ' pavés à base carrée de même hauteur <strong>' + hp + ' cm</strong>, le côté du bas est <strong>' + c0 + ' cm</strong> et il diminue de ' + dc + ' cm à chaque étage. Quelle tour a le <strong>plus grand volume</strong> ?', opts, i, 'On calcule le volume de chaque étage, puis on additionne.', [{ m: 'Tour A : ' + [0, 1, 2, 3].map((k) => 'π × ' + (R - k * dr) + '² × ' + hc).join(' + ') + ' ≈ ' + dfmt(rdn(VC, 0)) + ' cm³' }, { m: 'Tour B : ' + [0, 1, 2].map((k) => (c0 - k * dc) + '² × ' + hp).join(' + ') + ' = ' + dfmt(VP) + ' cm³' }, { m: opts[i] }], 'Choisis :'); },
    () => { const lg = pick([25, 20, 30]), L = pick([480, 400, 600, 300]), e = pick([0.4, 0.5, 0.3, 0.2]), n = pick([7, 5, 6, 4]), dbt = 30, V = lg * L * e, eau = V / 2, k = pick(['neige', 'eau', 'temps', 'reste']), p = pick([80, 70, 90]);
      const t = V / (n * dbt); if ((k === 'temps' && Math.abs(t * 100 - Math.round(t * 100)) > 1e-9)) return ESP3[5]();
      const txt = 'Une piste de ski rectangulaire mesure <strong>' + lg + ' m</strong> de large et <strong>' + L + ' m</strong> de long. On veut une couche de neige de <strong>' + dfmt(e) + ' m</strong> d’épaisseur. Un canon à neige produit 2 m³ de neige avec 1 m³ d’eau, et ' + n + ' canons produisent chacun <strong>30 m³ de neige par heure</strong>. ';
      return k === 'neige' ? statQ(txt + 'Quel <strong>volume de neige</strong> faut-il produire ?', V, 'Volume = largeur × longueur × épaisseur.', [{ m: lg + ' × ' + L + ' × ' + dfmt(e) + ' = ' + dfmt(V) + ' m³' }], 'e2-neige', { prefixe: '', suffixe: 'm³' })
        : k === 'eau' ? statQ(txt + 'Quel <strong>volume d’eau</strong> est utilisé ?', eau, 'Il faut 1 m³ d’eau pour 2 m³ de neige : on divise le volume de neige par 2.', [{ m: 'Neige : ' + dfmt(V) + ' m³' }, { m: dfmt(V) + ' ÷ 2 = ' + dfmt(eau) + ' m³' }], 'e2-neige-eau', { prefixe: '', suffixe: 'm³' })
        : k === 'temps' ? statQ(txt + 'Combien d’<strong>heures</strong> faut-il aux ' + n + ' canons pour produire toute la neige ?', t, 'Les ' + n + ' canons produisent ' + n * dbt + ' m³ de neige par heure.', [{ m: 'Neige : ' + dfmt(V) + ' m³ ; production : ' + n + ' × 30 = ' + n * dbt + ' m³/h' }, { m: dfmt(V) + ' ÷ ' + n * dbt + ' = ' + dfmt(rdn(t, 2)) + ' h' }], 'e2-neige-t', { prefixe: 't = ', suffixe: 'h' })
        : statQ(txt + 'À la fin de la journée, il ne reste que <strong>' + p + ' %</strong> de la neige sur la piste. Quel volume de neige reste-t-il ?', rdn(V * p / 100, 2), 'On calcule d’abord le volume de neige produit, puis ' + p + ' % de ce volume.', [{ m: 'Neige : ' + dfmt(V) + ' m³' }, { m: dfmt(V) + ' × ' + p + ' ÷ 100 = ' + dfmt(rdn(V * p / 100, 2)) + ' m³' }], 'e2-neige-reste', { prefixe: '', suffixe: 'm³' }); },
    () => { const d = pick([8, 6, 7, 10]), h = pick([10, 12, 9, 15]), V = Math.PI * d * d / 4 * h, t = pick(['conserve', 'cornet']);
      return t === 'conserve' ? statQ('Une boîte de conserve est un cylindre de <strong>' + d + ' cm de diamètre</strong> et de <strong>' + h + ' cm de hauteur</strong>. Calcule une valeur approchée de son volume, à l’unité près, en cm³.', rdn(V, 0), 'Le rayon est ' + dfmt(d / 2) + ' cm. V = π × r² × h.', [{ m: 'V = π × ' + dfmt(d / 2) + '² × ' + h + ' ≈ ' + dfmt(rdn(V, 0)) + ' cm³' }], 'e2-conserve', { prefixe: 'V ≈ ', suffixe: 'cm³', clavier: '' })
        : statQ('Un cornet de glace a la forme d’un cône de <strong>' + d + ' cm de diamètre</strong> et de <strong>' + h + ' cm de hauteur</strong>. Calcule le volume de glace qu’il peut contenir à ras bord, arrondi au dixième, en cm³.', rdn(V / 3, 1), 'Cône : V = π × r² × h ÷ 3, avec r = ' + dfmt(d / 2) + ' cm.', [{ m: 'V = π × ' + dfmt(d / 2) + '² × ' + h + ' ÷ 3 ≈ ' + dfmt(rdn(V / 3, 1)) + ' cm³' }], 'e2-cornet', { prefixe: 'V ≈ ', suffixe: 'cm³' }); }
  ];

  // ===== 3e =====
  const medianeTxt = (L) => { const S = tri(L), n = S.length; return n % 2 ? { v: S[(n - 1) / 2], rang: 'la ' + (n + 1) / 2 + 'e valeur' } : { v: (S[n / 2 - 1] + S[n / 2]) / 2, rang: 'entre la ' + n / 2 + 'e et la ' + (n / 2 + 1) + 'e valeur' }; };
  const STAT3_1 = [
    () => STAT4_2[0](),
    () => STAT4_1[4](),
    () => { // fréquence d'une note dans une petite série
      const L = NOTES(), v = pick(L), e = L.filter((x) => x === v).length, f = e / L.length * 100, val = Number.isInteger(f) ? f : r1(f);
      return statQ('Notes de Julie : ' + liste(L) + '. Quelle est la <strong>fréquence en %</strong> de la note ' + v + (Number.isInteger(f) ? '' : ' (arrondie au dixième)') + ' ?', val,
        'Fréquence en % = effectif ÷ effectif total × 100.', [{ m: 'La note ' + v + ' apparaît ' + e + ' fois sur ' + L.length + '.' }, { m: e + ' ÷ ' + L.length + ' × 100 ≈ ' + dfmt(val) + ' %' }], 'st3-freq', { prefixe: 'f = ', suffixe: '%' });
    }
  ];
  const STAT3_2 = [
    () => { // médiane d'une petite série (impaire ou paire)
      const n = pick([7, 9, 11, 8, 10]), L = Array.from({ length: n }, () => rnd(2, 19)), S = tri(L), md = medianeTxt(L);
      return statQ('Notes de Nadir : ' + liste(L) + '. Quelle est la <strong>médiane</strong> de cette série ?', md.v,
        'On range la série dans l’ordre croissant. La médiane partage la série en deux groupes de même effectif.',
        [{ m: 'Série rangée : ' + S.join(' ; ') }, { m: n + ' valeurs : la médiane est ' + md.rang + (n % 2 ? '' : ' (on fait la moyenne des deux)') + '.' }, { m: 'Médiane = ' + dfmt(md.v) }], 'st3-med-' + (n % 2 ? 'impair' : 'pair'), { prefixe: 'Médiane = ' });
    },
    () => { // médiane à partir d'un tableau d'effectifs
      const vals = pick([[0, 1, 2, 3, 4, 5], [1100, 1200, 1300, 1500, 1800, 2000]]), effs = effTable(vals, 7), T = somme(effs);
      const S = []; vals.forEach((v, i) => { for (let k = 0; k < effs[i]; k++) S.push(v); });
      const md = medianeTxt(S), sal = vals[0] > 100, aff = vals.map((v) => (sal ? v.toLocaleString('fr-FR') : v));
      let cum = 0; const cums = effs.map((e) => (cum += e));
      return statQ((sal ? 'Salaires (en €) des employés d’une entreprise :' : 'Nombre de livres empruntés au CDI en un mois :') + tabStat([sal ? 'Salaire (€)' : 'Nombre de livres', 'Effectif'], [aff, effs]) + 'Quelle est la <strong>médiane</strong> de cette série ?', md.v,
        'On divise l’effectif total par 2 pour savoir où la série est coupée, puis on cherche cette valeur grâce aux effectifs cumulés.',
        [{ m: 'Effectif total : ' + T + ' ; médiane : ' + md.rang }, { m: 'Effectifs cumulés : ' + cums.join(' ; ') }, { m: 'Médiane = ' + (sal ? md.v.toLocaleString('fr-FR') : dfmt(md.v)) }], 'st3-med-tableau', { prefixe: 'Médiane = ', suffixe: sal ? '€' : '' });
    }
  ];
  const STAT3_3 = [
    () => { // diagramme en barres : affirmation « plus de 30 % »
      const cats = [0, 1, 2, 3, 4, 5, 6, 7, 8], effs = cats.map(() => 2 * rnd(5, 20)), T = somme(effs), k = rnd(4, 6), nb = somme(effs.slice(k)), pc = pick([20, 25, 30, 35, 40]), vrai = nb / T * 100 > pc;
      return qcmQ('Distance parcourue à vélo (en km) par les élèves d’un collège pour venir au collège.' + barresStat(cats, effs, 'Distance (km)', 'Distance parcourue à vélo') + 'Affirmation : « Plus de ' + pc + ' % des élèves parcourent au moins ' + k + ' km. » Est-elle vraie ?', ['Vrai', 'Faux'], vrai ? 0 : 1,
        'On calcule l’effectif total, puis l’effectif des élèves qui parcourent ' + k + ' km ou plus, et on compare le pourcentage.', [{ m: 'Effectif total : ' + T }, { m: 'Au moins ' + k + ' km : ' + effs.slice(k).join(' + ') + ' = ' + nb }, { m: nb + ' ÷ ' + T + ' × 100 ≈ ' + dfmt(r1(nb / T * 100)) + ' % : ' + (vrai ? 'vrai' : 'faux') }], 'Choisis :');
    },
    () => { // formule de tableur
      const n = rnd(6, 9), der = 'ABCDEFGHIJ'[n], moy = Math.random() < 0.6;
      const opts = moy ? ['=MOYENNE(B2:' + der + '2)', '=SOMME(B2:' + der + '2)', '=MOYENNE(B1:' + der + '1)', '=B2+' + der + '2/' + n] : ['=SOMME(B2:' + der + '2)', '=MOYENNE(B2:' + der + '2)', '=SOMME(B1:' + der + '1)', '=B2*' + der + '2'];
      return qcmQ('Dans un tableur, la ligne 1 contient les années et la ligne 2 les ' + (moy ? 'températures maximales' : 'effectifs') + ', de la colonne B à la colonne ' + der + '. Quelle formule permet de calculer ' + (moy ? 'la <strong>moyenne des températures</strong>' : 'l’<strong>effectif total</strong>') + ' ?', opts, 0,
        (moy ? 'MOYENNE' : 'SOMME') + ' s’applique aux valeurs de la ligne 2, de B2 à ' + der + '2.', [{ m: opts[0] }], 'Choisis :');
    },
    () => { // valeur manquante grâce à l'étendue
      const L = Array.from({ length: 8 }, () => rnd(170, 290) / 10), mn = Math.min(...L), E = rr(Math.max(...L) - mn + rnd(5, 40) / 10), nv = rr(mn + E);
      return statQ('Températures maximales (en °C) relevées le 25 juin de 8 années : ' + liste(L) + '. On ajoute l’année suivante : l’étendue de la nouvelle série est <strong>' + dfmt(E) + ' °C</strong>, et cette année-là a été la plus chaude. Quelle température a été relevée ?', nv,
        'Étendue = valeur maximale − valeur minimale, donc valeur maximale = valeur minimale + étendue.', [{ m: dfmt(mn) + ' + ' + dfmt(E) + ' = ' + dfmt(nv) + ' °C' }], 'st3-etendue-inv', { prefixe: 'T = ', suffixe: '°C' });
    },
    () => { // objectif de moyenne
      const L = Array.from({ length: 7 }, () => rnd(52, 76)), m = somme(L) / L.length, obj = pick([60, 62, 65, 68]), ok = m <= obj;
      return qcmQ('Masse (en kg) d’aliments jetés à la cantine, chaque semaine pendant 7 semaines : ' + liste(L) + '. L’objectif était une moyenne qui ne dépasse pas <strong>' + obj + ' kg</strong>. L’objectif est-il atteint ?', ['Oui', 'Non'], ok ? 0 : 1,
        'On calcule la moyenne des 7 semaines, puis on la compare à l’objectif.', [{ m: somme(L) + ' ÷ 7 ≈ ' + dfmt(r1(m)) + ' kg' }, { m: dfmt(r1(m)) + (ok ? ' ≤ ' : ' &gt; ') + obj + ' : ' + (ok ? 'oui' : 'non') }], 'Choisis :');
    },
    () => { // interprétation de la médiane
      const md = rnd(22, 27);
      return qcmQ('La médiane des températures maximales relevées le 25 juin de 2010 à 2018 est <strong>' + md + ' °C</strong>. Que signifie ce résultat ?', ['Au moins la moitié des années, la température a été inférieure ou égale à ' + md + ' °C.', 'La température moyenne est de ' + md + ' °C.', md + ' °C est la température la plus souvent relevée.', 'Toutes les années, la température a été de ' + md + ' °C.'], 0,
        'La médiane partage la série ordonnée en deux groupes de même effectif.', [{ m: 'Au moins la moitié des valeurs sont ≤ ' + md + ' et au moins la moitié sont ≥ ' + md + '.' }], 'Choisis :');
    },
    () => { // affirmation avec une fraction
      const ages = [10, 11, 12, 13, 14, 15], effs = ages.map(() => rnd(1, 12)), T = somme(effs), nb = effs[4] + effs[5], frac = pick([[1, 5], [1, 4], [1, 3]]), vrai = nb * frac[1] === T * frac[0];
      return qcmQ('Âge des élèves inscrits à l’escalade :' + tabStat(['Âge', 'Effectif'], [ages, effs]) + 'Le professeur affirme : « ' + F(frac[0], frac[1]) + ' des élèves inscrits ont 14 ans ou plus. » A-t-il raison ?', ['Oui', 'Non'], vrai ? 0 : 1,
        'On compare la fraction d’élèves de 14 ans ou plus avec ' + frac[0] + '/' + frac[1] + '.', [{ m: '14 ans ou plus : ' + effs[4] + ' + ' + effs[5] + ' = ' + nb + ' sur ' + T }, { m: F(nb, T) + (vrai ? ' = ' : ' ≠ ') + F(frac[0], frac[1]) }], 'Choisis :');
    }
  ];

  /* ---------- Scratch : des scripts dessinés avec les blocs de Scratch, et toujours un nombre à trouver ---------- */
  const SB = { ev: '#ffbf00', cap: '#5cb1d6', var: '#ff8c1a', look: '#9966ff', op: '#59c059', ctl: '#ffab19', mv: '#4c97ff', pen: '#0fbd8c', mes: '#ff6680' };
  const sIn = (v) => '<span class="sb-in">' + v + '</span>';
  const sTrou = '<span class="sb-in sb-trou">…</span>';
  const sRep = (k, h) => '<span class="sb-rep" style="--k:' + SB[k] + '">' + h + '</span>';
  const sVar = (n) => sRep('var', n);
  const sOp = (a, o, b) => sRep('op', a + ' ' + o + ' ' + b);
  const sBool = (a, o, b) => '<span class="sb-rep sb-bool" style="--k:' + SB.op + '">' + a + ' ' + o + ' ' + b + '</span>';
  const sB = (k, h, cls) => '<div class="sb-b' + (cls ? ' ' + cls : '') + '" style="--k:' + SB[k] + '">' + h + '</div>';
  const sHat = () => sB('ev', 'quand <span class="sb-drapeau" aria-label="drapeau vert">⚑</span> est cliqué', 'sb-hat');
  const sDef = (nom) => sB('mes', 'définir <span class="sb-rep" style="--k:#ff4d6a">' + nom + '</span>', 'sb-hat sb-def');
  const sC = (k, tete, dedans) => '<div class="sb-c" style="--k:' + SB[k] + '"><div class="sb-b">' + tete + '</div><div class="sb-dedans">' + dedans.join('') + '</div><div class="sb-pied"></div></div>';
  const sSi = (cond, a, b) => '<div class="sb-c" style="--k:' + SB.ctl + '"><div class="sb-b">si ' + cond + ' alors</div><div class="sb-dedans">' + a.join('') + '</div><div class="sb-b sb-milieu">sinon</div><div class="sb-dedans">' + b.join('') + '</div><div class="sb-pied"></div></div>';
  const script = (blocs) => '<div class="sb-script">' + blocs.join('') + '</div>';
  const mettre = (v, h) => sB('var', 'mettre ' + sVar(v) + ' à ' + h);
  const ajouter = (h, v) => sB('var', 'ajouter ' + h + ' à ' + sVar(v));
  const dire = (h, sec) => sB('look', 'dire ' + h + (sec ? ' pendant ' + sIn(sec) + ' secondes' : ''));
  const demander = () => sB('cap', 'demander ' + sIn('Choisis un nombre') + ' et attendre');
  const reponse = () => sRep('cap', 'réponse');
  const scratchQ = (enonce, r, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', enonce, reponse: Q(r), prefixe: '… = ', clavier: '-', cat, correction: { texte, lignes } }, opts || {});
  const POLY = { 3: ['triangle', 'un triangle équilatéral'], 4: ['carré', 'un carré'], 5: ['pentagone', 'un pentagone régulier'], 6: ['hexagone', 'un hexagone régulier'], 8: ['octogone', 'un octogone régulier'] };
  function figurePoly(n, cote, legende) {
    const R0 = 52, pts = [];
    for (let k = 0; k < n; k++) { const a = Math.PI / 2 + Math.PI / n + 2 * Math.PI * k / n; pts.push([80 + R0 * Math.cos(a), 66 + R0 * Math.sin(a)]); }
    const [p0, p1] = [pts[0], pts[1]], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2 + 16;
    return '<figure class="sb-fig"><svg viewBox="0 0 160 140" role="img" aria-label="' + esc0(legende) + '"><polygon points="' + pts.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' ') + '" fill="rgba(15,189,140,.12)" stroke="#0fbd8c" stroke-width="3" stroke-linejoin="round"/>' +
      (cote ? '<text x="' + mx.toFixed(1) + '" y="' + Math.min(136, my).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">' + cote + '</text>' : '') + '</svg><figcaption>' + legende + '</figcaption></figure>';
  }
  const esc0 = (s) => String(s).replace(/<[^>]+>/g, '');
  function figureRect(L, l, montrer) {
    const w = 120, h = Math.max(36, Math.round(120 * l / L));
    return '<figure class="sb-fig"><svg viewBox="0 0 176 ' + (h + 44) + '" role="img" aria-label="rectangle"><rect x="14" y="10" width="' + w + '" height="' + h + '" fill="rgba(15,189,140,.12)" stroke="#0fbd8c" stroke-width="3"/>' +
      '<text x="74" y="' + (h + 28) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">' + (montrer.L ? L + ' pas' : '?') + '</text>' +
      '<text x="140" y="' + (10 + h / 2 + 4) + '" font-size="13" font-weight="700" fill="currentColor">' + (montrer.l ? l : '?') + '</text></svg><figcaption>un rectangle de ' + L + ' pas sur ' + l + ' pas</figcaption></figure>';
  }
  const enonceScratch = (txt, scr, fig) => '<p class="txt">' + txt + '</p><div class="sb-zone">' + scr + (fig || '') + '</div>';

  // ★ Programmes de calcul et tirages aléatoires
  const SCRATCH_1 = [
    () => { // programme de calcul
      const v = pick(['x', 'nombre']), n = rnd(2, 9) * (Math.random() < 0.15 ? -1 : 1), ops = [];
      const choix = shuffle([['fois', rnd(2, 5)], ['plus', rnd(2, 12)], ['moins', rnd(2, 9)], ['carre', 0]]).slice(0, rnd(2, 3));
      let x = n; const lignes = [{ m: v + ' = ' + num(n), c: 'On répond ' + num(n) + '.' }], blocs = [sHat(), demander(), mettre(v, reponse())];
      choix.forEach(([op, k]) => {
        if (op === 'fois') { x = x * k; blocs.push(mettre(v, sOp(sVar(v), '*', sIn(k)))); lignes.push({ m: v + ' = ' + num(x / k) + ' × ' + k + ' = ' + num(x) }); }
        else if (op === 'plus') { x = x + k; blocs.push(ajouter(sIn(k), v)); lignes.push({ m: v + ' = ' + num(x - k) + ' + ' + k + ' = ' + num(x) }); }
        else if (op === 'moins') { x = x - k; blocs.push(mettre(v, sOp(sVar(v), '-', sIn(k)))); lignes.push({ m: v + ' = ' + num(x + k) + ' ' + M + ' ' + k + ' = ' + num(x) }); }
        else { const a = x; x = x * x; blocs.push(mettre(v, sOp(sVar(v), '*', sVar(v)))); lignes.push({ m: v + ' = ' + (a < 0 ? '(' + num(a) + ')' : a) + ' × ' + (a < 0 ? '(' + num(a) + ')' : a) + ' = ' + num(x) }); }
      });
      blocs.push(dire(sVar(v)));
      return scratchQ(enonceScratch('On exécute ce programme et on répond <strong>' + num(n) + '</strong>. Quel nombre le lutin dit-il à la fin ?', script(blocs)), x,
        'On suit le script de haut en bas, en mettant à jour la variable « ' + v + ' » à chaque bloc.', lignes, 'sc-calcul', { prefixe: 'Le lutin dit ' });
    },
    () => { // tirage aléatoire : compléter « nombre aléatoire entre … et … »
      const [txt, a, b, v] = pick([['On lance un dé à 6 faces.', 1, 6, 'dé'], ['On lance un dé à 12 faces.', 1, 12, 'dé'], ['On tire au hasard une carte numérotée de 1 à 10.', 1, 10, 'carte'],
        ['On tire au hasard un jeton numéroté de 1 à 20.', 1, 20, 'jeton'], ['On choisit au hasard un chiffre (de 0 à 9).', 0, 9, 'chiffre'], ['On tire une boule numérotée de 0 à 50.', 0, 50, 'boule'],
        ['On fait tourner une roue partagée en 8 secteurs numérotés de 1 à 8.', 1, 8, 'secteur'], ['On tire au hasard un mois de l’année (numéros 1 à 12).', 1, 12, 'mois']]);
      const manque = Math.random() < 0.5 ? 'a' : 'b';
      const blocs = [sHat(), mettre(v, sRep('op', 'nombre aléatoire entre ' + (manque === 'a' ? sTrou : sIn(a)) + ' et ' + (manque === 'b' ? sTrou : sIn(b)))), dire(sVar(v), 2)];
      return scratchQ(enonceScratch(txt + ' On veut que le lutin simule cette expérience. <strong>Quel nombre faut-il écrire à la place des pointillés ?</strong>', script(blocs)), manque === 'a' ? a : b,
        '« nombre aléatoire entre a et b » donne un nombre entier au hasard de a à b, a et b compris.', [{ m: 'nombre aléatoire entre ' + a + ' et ' + b, c: 'Les résultats possibles vont de ' + a + ' à ' + b + '.' }], 'sc-alea');
    }
  ];
  // ★★ Boucles et conditions
  const SCRATCH_2 = [
    () => { // compteur dans une boucle
      const a = rnd(0, 10), n = rnd(3, 8), k = rnd(2, 9), v = pick(['compteur', 'score', 'total']);
      return scratchQ(enonceScratch('Quel nombre le lutin dit-il à la fin de ce script ?', script([sHat(), mettre(v, sIn(a)), sC('ctl', 'répéter ' + sIn(n) + ' fois', [ajouter(sIn(k), v)]), dire(sVar(v))])), a + n * k,
        'Le bloc à l’intérieur de « répéter » est fait ' + n + ' fois : on ajoute ' + n + ' fois ' + k + '.', [{ m: a + ' + ' + n + ' × ' + k + ' = ' + (a + n * k) }], 'sc-compteur', { prefixe: 'Le lutin dit ' });
    },
    () => { // doublement
      const s = rnd(1, 5), n = rnd(2, 5), v = 'x';
      const lignes = []; let x = s; for (let i = 1; i <= n; i++) { lignes.push({ m: 'tour ' + i + ' : ' + x + ' × 2 = ' + x * 2 }); x *= 2; }
      return scratchQ(enonceScratch('Quel nombre le lutin dit-il à la fin de ce script ?', script([sHat(), mettre(v, sIn(s)), sC('ctl', 'répéter ' + sIn(n) + ' fois', [mettre(v, sOp(sVar(v), '*', sIn(2)))]), dire(sVar(v))])), x,
        'À chaque tour de boucle, x est multiplié par 2.', lignes, 'sc-double', { prefixe: 'Le lutin dit ' });
    },
    () => { // si … alors … sinon
      const s = rnd(5, 20), k = rnd(2, 5), k2 = rnd(3, 15), op = pick(['>', '<']);
      let r0; do { r0 = rnd(1, 30); } while (r0 === s);
      const vrai = op === '>' ? r0 > s : r0 < s, res = vrai ? r0 * k : r0 + k2;
      const opH = op === '>' ? '&gt;' : '&lt;'; // le signe s'écrit en entité HTML
      return scratchQ(enonceScratch('On répond <strong>' + r0 + '</strong>. Quel nombre le lutin dit-il ?', script([sHat(), demander(), sSi(sBool(reponse(), opH, sIn(s)), [dire(sOp(reponse(), '*', sIn(k)))], [dire(sOp(reponse(), '+', sIn(k2)))])])), res,
        'On teste la condition : si elle est vraie, on fait seulement la partie « alors » ; sinon, seulement la partie « sinon ».',
        [{ m: r0 + ' ' + opH + ' ' + s + ' est ' + (vrai ? 'vrai' : 'faux') }, { m: vrai ? r0 + ' × ' + k + ' = ' + res : r0 + ' + ' + k2 + ' = ' + res }], 'sc-si', { prefixe: 'Le lutin dit ' });
    },
    () => { // boucles imbriquées
      const n = rnd(2, 5), m = rnd(2, 4);
      return scratchQ(enonceScratch('Combien de fois le lutin dit-il « Bonjour ! » ?', script([sHat(), sC('ctl', 'répéter ' + sIn(n) + ' fois', [sC('ctl', 'répéter ' + sIn(m) + ' fois', [dire(sIn('Bonjour !'), 1)])])])), n * m,
        'La boucle intérieure est faite ' + m + ' fois, à chacun des ' + n + ' tours de la boucle extérieure.', [{ m: n + ' × ' + m + ' = ' + n * m }], 'sc-imbrique', { prefixe: '', suffixe: 'fois' });
    },
    () => { // nombre de répétitions manquant
      const k = rnd(2, 9), n = rnd(3, 9), v = 'total';
      return scratchQ(enonceScratch('À la fin, le lutin dit <strong>' + n * k + '</strong>. <strong>Quel nombre faut-il écrire à la place des pointillés ?</strong>', script([sHat(), mettre(v, sIn(0)), sC('ctl', 'répéter ' + sTrou + ' fois', [ajouter(sIn(k), v)]), dire(sVar(v))])), n,
        'Chaque tour de boucle ajoute ' + k + ' : on cherche combien de fois ' + k + ' font ' + n * k + '.', [{ m: n * k + ' ÷ ' + k + ' = ' + n }], 'sc-repet');
    }
  ];
  // ★★★ Tracer une figure
  const SCRATCH_3 = [
    () => { // polygone régulier
      const n = pick([3, 3, 4, 4, 5, 6, 6, 8]), L = pick([30, 40, 50, 60, 80, 100]), a = 360 / n, [nom, desc] = POLY[n], trou = pick(['angle', 'angle', 'repeter', 'cote']), perso = Math.random() < 0.5;
      const corps = [sC('ctl', 'répéter ' + (trou === 'repeter' ? sTrou : sIn(n)) + ' fois', [sB('mv', 'avancer de ' + (trou === 'cote' ? sTrou : sIn(L)) + ' pas'), sB('mv', 'tourner ↻ de ' + (trou === 'angle' ? sTrou : sIn(a)) + ' degrés')])];
      const scr = perso
        ? script([sDef(nom), sB('pen', 'stylo en position d’écriture')].concat(corps)) + script([sHat(), sB('pen', 'effacer tout'), sB('mes', nom)])
        : script([sHat(), sB('pen', 'effacer tout'), sB('pen', 'stylo en position d’écriture')].concat(corps));
      const fig = figurePoly(n, trou === 'cote' ? '' : L + ' pas', desc + (trou === 'cote' ? ' de périmètre ' + n * L + ' pas' : ''));
      const r = trou === 'angle' ? a : trou === 'repeter' ? n : L;
      const texte = trou === 'angle' ? 'À chaque sommet, le lutin tourne de l’angle extérieur : 360° ÷ ' + n + ' = ' + a + '°.' + (n === 3 ? ' Attention : pour un triangle équilatéral, c’est 120°, et non 60° (l’angle intérieur).' : '')
        : trou === 'repeter' ? desc.charAt(0).toUpperCase() + desc.slice(1) + ' a ' + n + ' côtés : on répète ' + n + ' fois « avancer, tourner ».' : 'Les ' + n + ' côtés ont la même longueur : on divise le périmètre par ' + n + '.';
      const lignes = trou === 'angle' ? [{ m: '360 ÷ ' + n + ' = ' + a }] : trou === 'repeter' ? [{ m: n + ' côtés, donc ' + n + ' répétitions', c: 'Vérification : ' + n + ' × ' + a + '° = 360°.' }] : [{ m: n * L + ' ÷ ' + n + ' = ' + L }];
      return scratchQ(enonceScratch('On veut que le lutin trace la figure ci-contre. <strong>Quel nombre faut-il écrire à la place des pointillés ?</strong>', scr, fig), r, texte, lignes, 'sc-poly-' + trou);
    },
    () => { // rectangle
      const L = pick([60, 80, 100, 120]), l = pick([30, 40, 50]), trou = pick(['l', 'angle', 'repeter']);
      const corps = sC('ctl', 'répéter ' + (trou === 'repeter' ? sTrou : sIn(2)) + ' fois', [sB('mv', 'avancer de ' + sIn(L) + ' pas'), sB('mv', 'tourner ↻ de ' + (trou === 'angle' ? sTrou : sIn(90)) + ' degrés'),
        sB('mv', 'avancer de ' + (trou === 'l' ? sTrou : sIn(l)) + ' pas'), sB('mv', 'tourner ↻ de ' + sIn(90) + ' degrés')]);
      const r = trou === 'l' ? l : trou === 'angle' ? 90 : 2;
      return scratchQ(enonceScratch('On veut que le lutin trace la figure ci-contre. <strong>Quel nombre faut-il écrire à la place des pointillés ?</strong>', script([sHat(), sB('pen', 'effacer tout'), sB('pen', 'stylo en position d’écriture'), corps]), figureRect(L, l, { L: true, l: true })), r,
        trou === 'l' ? 'Le script trace une longueur, puis une largeur : la largeur du rectangle est ' + l + ' pas.' : trou === 'angle' ? 'Les angles d’un rectangle sont droits : le lutin tourne de 90°.' : 'Un tour de boucle trace une longueur et une largeur : il en faut 2 pour fermer le rectangle.',
        [{ m: trou === 'l' ? 'largeur = ' + l : trou === 'angle' ? 'angle = 90' : '2 × (longueur + largeur) = périmètre' }], 'sc-rect-' + trou);
    }
  ];

  /* ---------- Probabilités (une seule épreuve, situations d'équiprobabilité) ---------- */
  const estPrem = (n) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
  const ens = (L) => '{' + L.join(' ; ') + '}';
  const frP = (a, b) => { const q = Q(a, b); return F(a, b) + (q.d !== b && a !== 0 ? ' = ' + (q.d === 1 ? q.n : F(q.n, q.d)) : ''); };
  // Réponse : fraction ou décimal (les deux sont acceptés) ; une fraction non simplifiée est acceptée avec un conseil
  const probQ = (enonce, a, b, texte, lignes, cat, opts) => Object.assign({ type: 'nombre', enonce: pt(enonce), reponse: Q(a, b), prefixe: 'p = ', clavier: '/,', irreductible: 'conseil', cat, correction: { texte, lignes } }, opts || {});
  const probDecQ = (enonce, x, texte, lignes, cat) => ({ type: 'nombre', decimal: true, enonce: pt(enonce), reponse: decQ(rr(x)), prefixe: 'p = ', clavier: '/,', cat, correction: { texte, lignes } });
  const FORMULE = 'p = nombre d’issues réalisant l’événement ÷ nombre total d’issues.';
  // Événements sur des nombres de 1 à n
  const EVTS_N = [
    { nom: 'obtenir un nombre pair', f: (x) => x % 2 === 0 },
    { nom: 'obtenir un nombre impair', f: (x) => x % 2 === 1 },
    { nom: 'obtenir un nombre premier', f: estPrem },
    { m: 3 }, { m: 4 }, { m: 5 },
    { sup: true }, { inf: true }, { egal: true }
  ];
  function evtN(n) {
    const e = pick(EVTS_N);
    if (e.m) return { nom: 'obtenir un multiple de ' + e.m, f: (x) => x % e.m === 0 };
    if (e.sup) { const k = rnd(2, n - 1); return { nom: 'obtenir un nombre supérieur ou égal à ' + k, f: (x) => x >= k, k, type: 'sup' }; }
    if (e.inf) { const k = rnd(2, n - 1); return { nom: 'obtenir un nombre inférieur à ' + k, f: (x) => x < k, k, type: 'inf' }; }
    if (e.egal) { const k = rnd(1, n); return { nom: 'obtenir le numéro ' + k, f: (x) => x === k }; }
    return e;
  }
  const SUPPORTS = [
    (n) => 'On lance un dé équilibré à ' + n + ' faces numérotées de 1 à ' + n + '.',
    (n) => 'Un sac opaque contient ' + n + ' jetons indiscernables au toucher, numérotés de 1 à ' + n + '. On tire un jeton au hasard.',
    (n) => 'Une roue est partagée en ' + n + ' secteurs identiques numérotés de 1 à ' + n + '. On la fait tourner.'
  ];
  const COULEURS = [['rouge', 'rouges'], ['verte', 'vertes'], ['bleue', 'bleues'], ['noire', 'noires'], ['jaune', 'jaunes'], ['blanche', 'blanches']];
  const urne = (k) => shuffle(COULEURS.slice()).slice(0, k).map(([s1, pl]) => ({ s1, pl, n: rnd(1, 7) }));
  const urneTxt = (U) => U.map((c, i) => (i === U.length - 1 && i ? 'et ' : '') + c.n + ' boule' + (c.n > 1 ? 's ' + c.pl : ' ' + c.s1)).join(', ').replace(', et', ' et');
  const CARTES = [
    ['obtenir l’as de pique', 1, 'Il n’y a qu’un as de pique.'], ['obtenir un 10', 4, 'Il y a un 10 dans chacune des 4 familles.'], ['obtenir un as', 4, 'Il y a un as dans chacune des 4 familles.'],
    ['obtenir un roi noir (pique ou trèfle)', 2, 'Le roi de pique et le roi de trèfle.'], ['obtenir une carte rouge (cœur ou carreau)', 16, '2 familles de 8 cartes : 16 cartes rouges.'],
    ['obtenir un cœur', 8, 'Une famille compte 8 cartes.'], ['obtenir une figure (valet, dame ou roi)', 12, '3 figures dans chacune des 4 familles.'], ['obtenir une dame rouge', 2, 'La dame de cœur et la dame de carreau.']
  ];

  // ★ Vocabulaire
  const ALEA_OUI = ['Lancer un dé à 6 faces', 'Tirer une carte d’un jeu de 32 cartes', 'Choisir un mois au hasard dans l’année', 'Faire tourner une roue numérotée de 1 à 12', 'Jouer à pile ou face', 'Tirer au sort le prénom d’un élève de la classe', 'Choisir un livre au hasard dans une bibliothèque', 'Jouer au loto'];
  const ALEA_NON = ['Mesurer la masse exacte d’une bouteille de lait', 'Prendre la taille d’un élève avec un mètre', 'Compter le nombre d’élèves présents en classe', 'Faire tomber un objet', 'Calculer 12 × 5', 'Lire l’heure sur une horloge', 'Faire bouillir de l’eau'];
  const PROBA_VOCA = [
    () => { // expérience aléatoire ou non
      const oui = Math.random() < 0.5, x = pick(oui ? ALEA_OUI : ALEA_NON);
      return qcmQ('« <strong>' + x + '</strong> » : est-ce une expérience aléatoire ?', ['Oui', 'Non'], oui ? 0 : 1,
        'Une expérience est aléatoire quand on connaît les résultats possibles, mais qu’on ne peut pas savoir à l’avance lequel va se produire.', [{ m: oui ? 'Oui : le résultat dépend du hasard.' : 'Non : le résultat est connu ou se mesure, il ne dépend pas du hasard.' }], 'Choisis :');
    },
    () => { // nombre d'issues d'un événement
      const n = pick([6, 8, 10, 12]), e = evtN(n), L = Array.from({ length: n }, (_, i) => i + 1).filter(e.f);
      return Object.assign(probQ(SUPPORTS[0](n) + ' Combien d’issues réalisent l’événement « <strong>' + e.nom + '</strong> » ?', L.length, 1,
        'On écrit toutes les issues qui réalisent l’événement.', [{ m: ens(L) + ' : ' + L.length + ' issue' + (L.length > 1 ? 's' : '') }], 'p-issues'), { prefixe: '', suffixe: 'issue(s)', clavier: '' });
    },
    () => { // certain, impossible, ni l'un ni l'autre
      const n = pick([6, 8, 12]), k = pick(['certain', 'impossible', 'ni']);
      const E = { certain: ['obtenir un nombre entier', 'obtenir un nombre inférieur ou égal à ' + n, 'obtenir un nombre plus grand que 0'],
        impossible: ['obtenir ' + (n + 1), 'obtenir 0', 'obtenir un nombre supérieur à ' + n], ni: ['obtenir un nombre pair', 'obtenir un multiple de 3', 'obtenir ' + rnd(1, n)] }[k];
      const opts = ['un événement certain', 'un événement impossible', 'ni l’un ni l’autre'];
      return qcmQ(SUPPORTS[0](n) + ' L’événement « <strong>' + pick(E) + '</strong> » est…', opts, ['certain', 'impossible', 'ni'].indexOf(k),
        'Certain : il se produit à coup sûr (probabilité 1). Impossible : il ne peut pas se produire (probabilité 0).', [{ m: 'Les issues sont 1, 2, …, ' + n + '.' }], 'Choisis :');
    },
    () => { // incompatibles
      const n = pick([6, 8, 10, 12]); let a, b, A, B;
      do { a = evtN(n); b = evtN(n); A = Array.from({ length: n }, (_, i) => i + 1).filter(a.f); B = Array.from({ length: n }, (_, i) => i + 1).filter(b.f); } while (a.nom === b.nom || !A.length || !B.length);
      const comm = A.filter((x) => B.includes(x));
      return qcmQ(SUPPORTS[0](n) + ' Les événements « <strong>' + a.nom + '</strong> » et « <strong>' + b.nom + '</strong> » sont-ils incompatibles ?', ['Oui', 'Non'], comm.length ? 1 : 0,
        'Deux événements sont incompatibles s’ils ne peuvent pas se réaliser en même temps : aucune issue commune.', [{ m: ens(A) + ' et ' + ens(B) }, { m: comm.length ? 'Issue(s) commune(s) : ' + comm.join(' ; ') + ' : non, ils ne sont pas incompatibles.' : 'Aucune issue commune : ils sont incompatibles.' }], 'Choisis :');
    },
    () => { // issues réalisant l'événement contraire
      const n = pick([6, 8, 10]); let e, L; do { e = evtN(n); L = Array.from({ length: n }, (_, i) => i + 1).filter(e.f); } while (!L.length || L.length === n);
      const tous = Array.from({ length: n }, (_, i) => i + 1), C = tous.filter((x) => !e.f(x));
      const faux1 = L, faux2 = C.length > 1 ? C.slice(0, -1) : tous, faux3 = tous;
      const opts = [ens(C), ens(faux1), ens(faux2), ens(faux3)].filter((o, i, t) => t.indexOf(o) === i);
      return qcmQ(SUPPORTS[0](n) + ' Quelles issues réalisent l’<strong>événement contraire</strong> de « ' + e.nom + ' » ?', opts, 0,
        'L’événement contraire se réalise quand l’événement ne se réalise pas : ce sont toutes les autres issues.', [{ m: 'Événement : ' + ens(L) }, { m: 'Contraire : ' + ens(C) }], 'Choisis :');
    }
  ];

  // ★★ Calculer une probabilité
  const PROBA_CALCUL = [
    () => { // nombres de 1 à n
      const n = pick([6, 8, 10, 12, 20]), e = evtN(n), L = Array.from({ length: n }, (_, i) => i + 1).filter(e.f);
      return probQ(pick(SUPPORTS)(n) + ' Quelle est la probabilité de l’événement « <strong>' + e.nom + '</strong> » ?', L.length, n, FORMULE,
        [{ m: 'Issues favorables : ' + (L.length ? ens(L) : 'aucune') + ' : ' + L.length + ' issue' + (L.length > 1 ? 's' : '') + ' sur ' + n }, { m: 'p = ' + frP(L.length, n) }], 'p-nombres');
    },
    () => { // urne de boules de couleurs
      const U = urne(rnd(2, 4)), tot = U.reduce((x, c) => x + c.n, 0), k = pick(['une', 'une', 'ou', 'pas']), c = pick(U);
      let evt, fav;
      if (k === 'ou' && U.length > 2) { const d = pick(U.filter((x) => x !== c)); evt = 'tirer une boule ' + c.s1 + ' ou ' + d.s1; fav = c.n + d.n; }
      else if (k === 'pas') { evt = 'ne pas tirer une boule ' + c.s1; fav = tot - c.n; }
      else { evt = 'tirer une boule ' + c.s1; fav = c.n; }
      return probQ('Un sac opaque contient ' + urneTxt(U) + ', indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité de « <strong>' + evt + '</strong> » ?', fav, tot, FORMULE,
        [{ m: 'Nombre total de boules : ' + U.map((x) => x.n).join(' + ') + ' = ' + tot }, { m: 'Issues favorables : ' + fav }, { m: 'p = ' + frP(fav, tot) }], 'p-urne-' + k);
    },
    () => { // jeu de 32 cartes
      const [evt, fav, expl] = pick(CARTES);
      return probQ('On tire au hasard une carte dans un jeu de <strong>32 cartes</strong> (4 familles : pique, cœur, carreau, trèfle ; dans chacune : 7, 8, 9, 10, valet, dame, roi, as). Quelle est la probabilité de « <strong>' + evt + '</strong> » ?', fav, 32, FORMULE + ' ' + expl,
        [{ m: 'p = ' + frP(fav, 32) }], 'p-cartes');
    },
    () => { // événement contraire
      if (Math.random() < 0.5) { const p0 = rnd(5, 95) / 100; return probDecQ('La probabilité d’un événement A est p(A) = <strong>' + dfmt(p0) + '</strong>. Quelle est la probabilité de l’événement contraire Ā ?', 1 - p0, 'p(Ā) = 1 ' + M + ' p(A).', [{ m: 'p(Ā) = 1 ' + M + ' ' + dfmt(p0) + ' = ' + dfmt(rr(1 - p0)) }], 'p-contraire-dec'); }
      const [a, b] = fracIrrA(12); const a2 = a < b ? a : b - 1 || 1;
      return probQ('La probabilité d’un événement A est p(A) = <strong>' + F(a2, b) + '</strong>. Quelle est la probabilité de l’événement contraire Ā ?', b - a2, b, 'p(Ā) = 1 ' + M + ' p(A).',
        [{ m: 'p(Ā) = 1 ' + M + ' ' + F(a2, b) + ' = ' + F(b, b) + ' ' + M + ' ' + F(a2, b) + ' = ' + frP(b - a2, b) }], 'p-contraire-frac');
    },
    () => { // probabilité manquante : la somme vaut 1
      const k = rnd(3, 4), parts = []; let reste = 100;
      for (let i = 0; i < k - 1; i++) { const v = 5 * rnd(1, Math.max(1, Math.floor((reste - 5 * (k - i - 1)) / 5 / 1.6))); parts.push(v); reste -= v; }
      parts.push(reste);
      const noms = shuffle(['rouge', 'bleu', 'vert', 'jaune', 'orange']).slice(0, k);
      return probDecQ('Une roue est partagée en secteurs de couleurs. Voici les probabilités : ' + noms.slice(0, -1).map((c, i) => 'p(' + c + ') = ' + dfmt(parts[i] / 100)).join(' ; ') + '. La roue n’a pas d’autre couleur que ' + noms.join(', ') + '. Quelle est la probabilité de <strong>' + noms[k - 1] + '</strong> ?', reste / 100,
        'La somme des probabilités de toutes les issues vaut 1.', [{ m: 'p(' + noms[k - 1] + ') = 1 ' + M + ' (' + parts.slice(0, -1).map((v) => dfmt(v / 100)).join(' + ') + ')' }, { m: '= 1 ' + M + ' ' + dfmt(rr(1 - reste / 100)) + ' = ' + dfmt(reste / 100) }], 'p-manquante');
    }
  ];

  // ★★★ Raisonner (type contrôle)
  const PROBA_RAISON = [
    () => { // tableau à double entrée
      const ctx = pick([
        { titre: 'Dans un collège, on a interrogé des élèves de 3e.', l: ['Filles', 'Garçons'], c: ['Demi-pensionnaires', 'Externes'], qui: 'élève' },
        { titre: 'Un hôtel accueille des touristes.', l: ['Parlent anglais', 'Ne parlent pas anglais'], c: ['Français', 'Étrangers'], qui: 'touriste' },
        { titre: 'Un club de sport compte des adhérents.', l: ['Moins de 15 ans', '15 ans et plus'], c: ['Football', 'Natation'], qui: 'adhérent' }
      ]);
      const v = [[rnd(3, 30), rnd(3, 30)], [rnd(3, 30), rnd(3, 30)]], L = [v[0][0] + v[0][1], v[1][0] + v[1][1]], Cc = [v[0][0] + v[1][0], v[0][1] + v[1][1]], T = L[0] + L[1];
      const tab = '<table class="tab-proba"><tr><th></th><th>' + ctx.c[0] + '</th><th>' + ctx.c[1] + '</th><th>Total</th></tr>' +
        ctx.l.map((x, i) => '<tr><th>' + x + '</th><td>' + v[i][0] + '</td><td>' + v[i][1] + '</td><td>' + L[i] + '</td></tr>').join('') +
        '<tr><th>Total</th><td>' + Cc[0] + '</td><td>' + Cc[1] + '</td><td>' + T + '</td></tr></table>';
      const k = pick(['case', 'ligne', 'colonne']), i = rnd(0, 1), j = rnd(0, 1);
      const evt = k === 'case' ? ctx.l[i] + ' et ' + ctx.c[j].toLowerCase() : k === 'ligne' ? ctx.l[i] : ctx.c[j];
      const fav = k === 'case' ? v[i][j] : k === 'ligne' ? L[i] : Cc[j];
      return probQ(ctx.titre + ' On choisit un ' + ctx.qui + ' au hasard. Quelle est la probabilité qu’il fasse partie de la catégorie « <strong>' + evt + '</strong> » ?</p>' + tab + '<p class="txt">', fav, T,
        'On lit dans le tableau : ' + fav + ' ' + ctx.qui + 's concernés sur ' + T + ' au total.', [{ m: 'p = ' + frP(fav, T) }], 'p-tableau-' + k);
    },
    () => { // comparer à un nombre
      const n = pick([8, 10, 12, 20]); let e, L; do { e = evtN(n); L = Array.from({ length: n }, (_, i) => i + 1).filter(e.f); } while (!L.length || L.length === n);
      const p0 = L.length / n; let x; do { x = pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]); } while (Math.abs(x - p0) < 1e-9);
      return qcmQ(SUPPORTS[1](n) + ' La probabilité de « <strong>' + e.nom + '</strong> » est-elle supérieure à <strong>' + dfmt(x) + '</strong> ?', ['Oui', 'Non'], p0 > x ? 0 : 1, 'On calcule la probabilité, puis on la compare (on peut l’écrire en nombre décimal).',
        [{ m: 'Issues favorables : ' + ens(L) }, { m: 'p = ' + F(L.length, n) + ' = ' + dfmt(rr(p0)) + (Number.isInteger(p0 * 100) ? '' : '…') + (p0 > x ? ' &gt; ' : ' &lt; ') + dfmt(x) }], 'Choisis :');
    },
    () => { // on retire des jetons, puis on recalcule
      const n = pick([10, 12, 15, 20]), m = pick([3, 4, 5]), tous = Array.from({ length: n }, (_, i) => i + 1), reste = tous.filter((x) => x % m !== 0);
      const e = pick([{ nom: 'obtenir un nombre premier', f: estPrem }, { nom: 'obtenir un nombre pair', f: (x) => x % 2 === 0 }, { nom: 'obtenir un nombre impair', f: (x) => x % 2 === 1 }]);
      const L = reste.filter(e.f);
      return probQ('Une urne contient ' + n + ' boules numérotées de 1 à ' + n + '. On <strong>enlève tous les multiples de ' + m + '</strong>, puis on tire une boule au hasard. Quelle est la probabilité de « <strong>' + e.nom + '</strong> » ?', L.length, reste.length,
        'On compte d’abord les boules qui restent, puis les issues favorables parmi elles.', [{ m: 'Il reste ' + reste.length + ' boules : ' + ens(reste) }, { m: 'Issues favorables : ' + ens(L) }, { m: 'p = ' + frP(L.length, reste.length) }], 'p-retire');
    },
    () => { // quel événement a cette probabilité ? (dé à 6 faces)
      const E = [['obtenir 4', '1/6'], ['obtenir un nombre pair', '1/2'], ['obtenir un multiple de 3', '1/3'], ['obtenir un nombre inférieur à 5', '2/3'], ['obtenir 7', '0'], ['obtenir un nombre inférieur à 7', '1'], ['obtenir un nombre supérieur ou égal à 5', '1/3']];
      const cible = pick(E.slice(0, 6)), autres = shuffle(E.filter((x) => x[1] !== cible[1])).filter((x, i, t) => t.findIndex((y) => y[1] === x[1]) === i).slice(0, 3);
      const aff = (p0) => (p0.includes('/') ? F(p0.split('/')[0], p0.split('/')[1]) : p0);
      return qcmQ('On lance un dé équilibré à 6 faces. Quel événement a une probabilité égale à <strong>' + aff(cible[1]) + '</strong> ?', [cible[0]].concat(autres.map((x) => x[0])), 0,
        'On calcule la probabilité de chaque événement.', [cible].concat(autres).map((x) => ({ m: '« ' + x[0] + ' » : ' + aff(x[1]) })), 'Choisis :');
    },
    () => { // couleurs et numéros (comme l'exercice 7 de la fiche)
      const a = rnd(3, 6), b = rnd(4, 8), c = rnd(5, 10), T = a + b + c, k = pick(['couleur', 'numero', 'numero']);
      if (k === 'couleur') { const [nom, f] = pick([['blanche', a], ['noire', b], ['grise', c]]); return probQ('Une urne contient ' + a + ' boules blanches numérotées de 1 à ' + a + ', ' + b + ' boules noires numérotées de 1 à ' + b + ' et ' + c + ' boules grises numérotées de 1 à ' + c + '. On tire une boule au hasard. Quelle est la probabilité de « <strong>tirer une boule ' + nom + '</strong> » ?', f, T, FORMULE, [{ m: 'Nombre total de boules : ' + a + ' + ' + b + ' + ' + c + ' = ' + T }, { m: 'p = ' + frP(f, T) }], 'p-couleurs'); }
      const num = rnd(1, c), f = [a, b, c].filter((x) => num <= x).length;
      return probQ('Une urne contient ' + a + ' boules blanches numérotées de 1 à ' + a + ', ' + b + ' boules noires numérotées de 1 à ' + b + ' et ' + c + ' boules grises numérotées de 1 à ' + c + '. On tire une boule au hasard. Quelle est la probabilité de « <strong>tirer une boule portant le numéro ' + num + '</strong> » ?', f, T, FORMULE,
        [{ m: 'Boules portant le numéro ' + num + ' : ' + f + ' (une par couleur qui va jusqu’à ' + num + ')' }, { m: 'Nombre total de boules : ' + T }, { m: 'p = ' + frP(f, T) }], 'p-numeros');
    }
  ]; // relié plus bas à l'exerciseur « Multiplier et diviser » (niveau ★)

  const THEMES = [
    /* ---------------- Automatismes du brevet ---------------- */
    {
      id: 'automatismes', classes: ['3e'], domaine: 'Automatismes', parties: true,
      titre: 'Automatismes du brevet',
      resume: 'Des questions courtes et variées, comme au brevet. Choisis une partie, ou mélange tout.',
      consigne: 'Automatisme', rappel: 'Sans calculatrice !',
      niveaux: [
        { nom: 'Nombres et calculs', court: 'Nombres', gen: () => pick(AUTO_NOMBRES)() },
        { nom: 'Calcul littéral', court: 'Littéral', gen: () => pick(AUTO_LITTERAL_FACILE)() },
        { nom: 'Fonctions et données', court: 'Fonctions', gen: () => pick(AUTO_FONCTIONS)() },
        { nom: 'Géométrie', court: 'Géométrie', gen: () => pick(AUTO_GEOMETRIE)() },
        { nom: 'Tout mélangé', court: 'Mélange', gen: () => pick(pick(AUTO_PARTIES))() }
      ]
    },
    {
      id: 'scratch', classes: ['4e', '3e'], domaine: 'Scratch',
      titre: 'Programmes Scratch',
      resume: 'Lire un script, compléter un bloc, prévoir ce que dit le lutin ou ce qu’il trace.',
      consigne: 'Scratch', clavier: '-',
      niveaux: [
        { nom: 'Programmes de calcul et hasard', gen: () => pick(SCRATCH_1)() },
        { nom: 'Boucles et conditions', gen: () => pick(SCRATCH_2)() },
        { nom: 'Tracer une figure', gen: () => pick(SCRATCH_3)() }
      ]
    },
    {
      id: 'statistiques-4e', classes: ['4e'], domaine: 'Statistiques', parties: true,
      titre: 'Statistiques',
      resume: 'Fréquences, moyennes, médiane, étendue, diagramme circulaire et tableur.',
      consigne: 'Statistiques', clavier: ',',
      niveaux: [
        { nom: 'Effectifs et fréquences', court: 'Fréquences', gen: () => pick(STAT4_1.slice(0, 4).concat(STAT4_N1))() },
        { nom: 'Moyennes', court: 'Moyennes', gen: () => pick(STAT4_2.concat(STAT4_N2))() },
        { nom: 'Médiane et étendue', court: 'Médiane', gen: () => pick(STAT4_N3)() },
        { nom: 'Diagramme circulaire et tableur', court: 'Diagrammes', gen: () => pick(STAT4_N4)() },
        { nom: 'Problèmes : comparer, interpréter', court: 'Problèmes', gen: () => pick(STAT4_N5)() },
        { nom: 'Pour aller plus loin : classes', court: 'Classes (3e)', gen: () => pick(STAT4_N6)() }
      ]
    },
    {
      id: 'espace-4e', classes: ['4e'], domaine: 'Géométrie',
      titre: 'Solides et volumes',
      resume: 'Reconnaître prismes, cylindres, pyramides et cônes, puis calculer leur volume.',
      consigne: 'Solides et volumes', clavier: ',', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'Reconnaître des solides', gen: () => pick(ESP1)() },
        { nom: 'Calculer un volume', gen: () => pick(ESP2)() },
        { nom: 'Problèmes de volumes', gen: () => pick(ESP3)() }
      ]
    },
    {
      id: 'conversions-4e', classes: ['4e'], domaine: 'Grandeurs et mesures',
      titre: 'Conversions, vitesses et débits',
      resume: 'Longueurs et durées, autres unités de vitesse, comparer des vitesses, débits et lecture de graphiques.',
      consigne: 'Vitesses et conversions', clavier: ',', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'Conversions de longueurs et de durées', gen: () => pick(VIT8_1)() },
        { nom: 'Convertir et comparer des vitesses', gen: () => pick(VIT8_2)() },
        { nom: 'Débits et graphiques', gen: () => pick(VIT8_3.concat(VIT8_G, VIT8_G))() }
      ]
    },
    {
      id: 'vitesses-pb-4e', classes: ['4e'], domaine: 'Grandeurs et mesures',
      titre: 'Vitesses : problèmes',
      resume: 'Canoë, train, orage, radar, athlètes, aller-retour, triathlon et satellite.',
      consigne: 'Problème', clavier: ',', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'Durées en heures et minutes', gen: () => pick(VIT8P_1)() },
        { nom: 'Orage, radar, comparaisons', gen: () => pick(VIT8P_2)() },
        { nom: 'Défis', gen: () => pick(VIT8P_3)() }
      ]
    },
    {
      id: 'fractions-comp-4e', classes: ['4e'], domaine: 'Fractions',
      titre: 'Comparer des fractions',
      resume: 'Fractions supérieures ou inférieures à 1, même dénominateur ou numérateur, dénominateur commun, ranger et problèmes.',
      consigne: 'Compare.', clavier: '',
      niveaux: [
        { nom: 'Les propriétés', gen: () => pick(COMP1)() },
        { nom: 'Dénominateurs différents', gen: () => pick(COMP2)() },
        { nom: 'Problèmes de comparaison', gen: () => pick(COMP3)() }
      ]
    },
    {
      id: 'fractions-pb-add-4e', classes: ['4e'], domaine: 'Fractions',
      titre: 'Fractions et problèmes',
      resume: 'Ce qui est utilisé, ce qui reste, retrouver le total à partir d’une part.',
      consigne: 'Problème', clavier: '/', irreductible: true,
      niveaux: [
        { nom: 'Additionner', gen: () => pick(FP1)() },
        { nom: 'Ce qui reste', gen: () => pick(FP2)() },
        { nom: 'Retrouver le total', gen: () => pick(FP3)() }
      ]
    },
    {
      id: 'fractions-mult-4e', classes: ['4e'], domaine: 'Fractions',
      titre: 'Multiplier et diviser des fractions',
      resume: 'Fraction d’une quantité, produits, signes, simplifications, inverse, quotients et priorités.',
      consigne: 'Fractions', clavier: '-/', irreductible: true, rappel: 'Sans calculatrice. Résultat simplifié.',
      niveaux: [
        { nom: 'Multiplier', gen: () => pick(FRAC10_1)() },
        { nom: 'Inverse et diviser', gen: () => pick(FRAC10_2)() },
        { nom: 'Enchaîner les calculs', gen: () => { let q; do { q = pick(FRAC10_3)(); } while (Math.max(Math.abs(q.reponse.n), q.reponse.d) > 60); return q; } }
      ]
    },
    {
      id: 'fractions-pb-4e', classes: ['4e'], domaine: 'Fractions',
      titre: 'Problèmes : multiplier et diviser des fractions',
      resume: 'Fraction d’un reste, verres et recettes, vitesse, cantine, argent de poche.',
      consigne: 'Problème', clavier: '/', irreductible: true,
      niveaux: [
        { nom: 'Une étape', gen: () => pick(FRAC10P_1)() },
        { nom: 'Deux étapes', gen: () => pick(FRAC10P_2)() },
        { nom: 'Défis', gen: () => pick(FRAC10P_3)() }
      ]
    },
    {
      id: 'relatifs-prod-4e', classes: ['4e'], domaine: 'Nombres relatifs',
      titre: 'Produits et quotients de relatifs',
      resume: 'Signes, décimaux, carrés, facteurs malins, quotients de produits et priorités.',
      consigne: 'Calcule.', clavier: '-,', rappel: 'Sans calculatrice !',
      niveaux: [
        { nom: 'Signes et calcul mental', gen: () => pick(REL9_1)() },
        { nom: 'Carrés, trous, plusieurs facteurs', gen: () => pick(REL9_2)() },
        { nom: 'Quotients de produits et priorités', gen: () => pick(REL9_3)() }
      ]
    },
    {
      id: 'relatifs-pb-4e', classes: ['4e'], domaine: 'Nombres relatifs',
      titre: 'Relatifs : problèmes',
      resume: 'Sous-marin, températures, jeux de points, programmes de calcul, pyramides.',
      consigne: 'Problème', clavier: '-,',
      niveaux: [
        { nom: 'Situations', gen: () => pick(REL9P_1)() },
        { nom: 'Programmes et moyennes', gen: () => pick(REL9P_2)() },
        { nom: 'Défis', gen: () => pick(REL9P_3)() }
      ]
    },
    {
      id: 'racines-4e', classes: ['4e'], domaine: 'Carrés et racines carrées',
      titre: 'Carrés et racines carrées',
      resume: 'Carrés parfaits, racines carrées exactes, encadrements, calculatrice et problèmes de carrés.',
      consigne: 'Carrés et racines', clavier: ',',
      niveaux: [
        { nom: 'Carrés et carrés parfaits', gen: () => pick(RAC4_1)() },
        { nom: 'Racines carrées exactes', gen: () => pick(RAC4_2)() },
        { nom: 'Encadrer, comparer, ranger', gen: () => pick(RAC4_3)() }
      ]
    },
    {
      id: 'racines-calc-4e', classes: ['4e'], domaine: 'Carrés et racines carrées',
      titre: 'Racines carrées : calculatrice et problèmes',
      resume: 'Arrondis, côté et périmètre d’un carré, grillage et rouleaux.',
      consigne: 'Racines carrées', clavier: ',',
      niveaux: [
        { nom: 'Arrondis et valeur exacte', gen: () => pick(RAC4_4.slice(0, 3))() },
        { nom: 'Périmètres', gen: () => pick([RAC4_4[3], RAC4_4[5], RAC4_4[2]])() },
        { nom: 'Problèmes de grillage', gen: () => pick([RAC4_4[4], RAC4_4[4], RAC4_4[3], RAC4_4[1]])() }
      ]
    },
    {
      id: 'statistiques-3e', classes: ['3e'], domaine: 'Statistiques',
      titre: 'Statistiques',
      resume: 'Moyenne, étendue, fréquence, médiane, et questions type brevet.',
      consigne: 'Statistiques', clavier: ',',
      niveaux: [
        { nom: 'Petites séries', gen: () => pick(STAT3_1)() },
        { nom: 'Médiane', gen: () => pick(STAT3_2)() },
        { nom: 'Type brevet', gen: () => pick(STAT3_3)() }
      ]
    },
    {
      id: 'equations', classes: ['4e', '3e'], domaine: 'Calcul littéral',
      titre: 'Résoudre une équation',
      resume: 'Trouver la valeur de x : une étape, deux étapes, avec des parenthèses, et mettre en équation.',
      consigne: 'Équation', clavier: '-/',
      niveaux: [
        { nom: 'Une étape', gen: () => pick(EQ_1)() },
        { nom: 'Deux étapes', gen: () => pick(EQ_2)() },
        { nom: 'Parenthèses et problèmes', gen: () => pick(EQ_3)() }
      ]
    },
    {
      id: 'equations-methode', classes: ['4e', '3e'], domaine: 'Calcul littéral',
      titre: 'Équations : méthode',
      resume: 'Tester un nombre, une étape, deux étapes, l’inconnue des deux côtés, parenthèses, mise en équation.',
      consigne: 'Équation', clavier: '-/',
      niveaux: [
        { nom: 'Tester et une étape', gen: () => pick(EQ11_1)() },
        { nom: 'Deux étapes, deux membres', gen: () => pick(EQ11_2)() },
        { nom: 'Parenthèses et traduction', gen: () => pick(EQ11_3)() }
      ]
    },
    {
      id: 'equations-pb', classes: ['4e', '3e'], domaine: 'Calcul littéral',
      titre: 'Équations : problèmes',
      resume: 'Choisir l’inconnue, écrire l’équation, la résoudre : tarifs, partages, périmètres, âges.',
      consigne: 'Problème', clavier: '',
      niveaux: [
        { nom: 'Une équation simple', gen: () => pick(EQ11P_1)() },
        { nom: 'Comparer deux situations', gen: () => pick(EQ11P_2)() },
        { nom: 'Défis', gen: () => pick(EQ11P_3)() }
      ]
    },
    {
      id: 'produit-nul', classes: ['3e'], domaine: 'Calcul littéral',
      titre: 'Équation produit nul',
      resume: 'Résoudre (ax + b)(cx + d) = 0 : un produit est nul si l’un de ses facteurs est nul.',
      consigne: 'Équation produit nul', clavier: '-/',
      niveaux: [{ nom: 'Équation produit nul', gen: () => PN[0]() }]
    },
    {
      id: 'thales', classes: ['3e'], domaine: 'Géométrie',
      titre: 'Théorème de Thalès',
      resume: 'Écrire l’égalité de Thalès, calculer une longueur, utiliser la réciproque, résoudre un problème.',
      consigne: 'Théorème de Thalès', clavier: ',',
      niveaux: [
        { nom: 'Écrire l’égalité de Thalès', gen: () => Object.assign({ cat: 'th-egalite' }, THALES_1[0]()) },
        { nom: 'Calculer une longueur', gen: () => THALES_2[0]() },
        { nom: 'Réciproque et problèmes', gen: () => { const i = rnd(0, THALES_3.length - 1); return Object.assign({ cat: 'th3-' + i }, THALES_3[i]()); } }
      ]
    },
    {
      id: 'trigonometrie', classes: ['3e'], domaine: 'Géométrie',
      titre: 'Trigonométrie',
      resume: 'Cosinus, sinus, tangente : écrire le rapport, calculer une longueur, calculer un angle.',
      consigne: 'Trigonométrie', rappel: 'Calculatrice en mode degrés',
      niveaux: [
        { nom: 'Écrire cos, sin ou tan', gen: () => (Math.random() < 0.75 ? TRIGO_1[0]() : TRIGO_1[1]()) },
        { nom: 'Calculer une longueur', gen: () => TRIGO_2[0]() },
        { nom: 'Calculer un angle', gen: () => (Math.random() < 0.8 ? TRIGO_3[0]() : TRIGO_3[1]()) }
      ]
    },
    {
      id: 'arithmetique', classes: ['3e'], domaine: 'Arithmétique',
      titre: 'Arithmétique',
      resume: 'Division euclidienne, multiples et diviseurs, nombres premiers, fractions irréductibles, PGCD et PPCM.',
      consigne: 'Arithmétique', clavier: '',
      niveaux: [
        { nom: 'Division euclidienne, multiples et diviseurs', gen: () => pick(ARITH_1)() },
        { nom: 'Nombres premiers et décomposition', gen: () => pick(ARITH_2)() },
        { nom: 'PGCD et PPCM (calculatrice)', gen: () => pick(ARITH_3)() }
      ]
    },
    {
      id: 'fonctions', classes: ['3e'], domaine: 'Fonctions',
      titre: 'Notion de fonction',
      resume: 'Image et antécédent : lire une courbe, un tableau de valeurs, calculer avec une formule ou un programme de calcul, Scratch.',
      consigne: 'Fonctions', clavier: '-',
      niveaux: [
        { nom: 'Vocabulaire et lecture graphique', gen: () => pick(FCT_1)() },
        { nom: 'Tableau de valeurs et formule', gen: () => pick(FCT_2)() },
        { nom: 'Programme de calcul et Scratch', gen: () => pick(FCT_3)() }
      ]
    },
    {
      id: 'proportionnalite', classes: ['4e'], domaine: 'Proportionnalité',
      titre: 'Proportionnalité',
      resume: 'Tableaux et graphiques, quatrième proportionnelle et produit en croix, ratios, pourcentages.',
      consigne: 'Proportionnalité', clavier: ',',
      niveaux: [
        { nom: 'Tableaux et graphiques', gen: () => pick(PR_1)() },
        { nom: 'Quatrième proportionnelle et ratios', gen: () => pick(PR_2)() },
        { nom: 'Pourcentages', gen: () => pick(PR_3)() }
      ]
    },
    {
      id: 'probabilites', classes: ['3e'], domaine: 'Probabilités',
      titre: 'Probabilités',
      resume: 'Vocabulaire, calculer une probabilité, événement contraire, tableaux : expériences à une épreuve.',
      consigne: 'Probabilités', clavier: '/,',
      niveaux: [
        { nom: 'Vocabulaire', gen: () => Object.assign(pick(PROBA_VOCA)(), { consigne: 'Vocabulaire' }) },
        { nom: 'Calculer une probabilité', gen: () => pick(PROBA_CALCUL)() },
        { nom: 'Raisonner', gen: () => pick(PROBA_RAISON)() }
      ]
    },
    {
      id: 'automatismes-4e', classes: ['4e'], domaine: 'Automatismes de 4e', parties: true,
      titre: 'Automatismes de 4e',
      resume: 'Des questions courtes et variées pour entretenir ce que tu sais déjà. Choisis une partie, ou mélange tout.',
      consigne: 'Automatisme', rappel: 'Sans calculatrice !',
      niveaux: [
        { nom: 'Calcul mental et priorités', court: 'Calcul', gen: () => pick(AUTO4_CALCUL)() },
        { nom: 'Nombres relatifs', court: 'Relatifs', gen: () => pick(AUTO4_RELATIFS)() },
        { nom: 'Fractions', court: 'Fractions', gen: () => pick(AUTO4_FRACTIONS)() },
        { nom: 'Proportionnalité et pourcentages', court: 'Proportion.', gen: () => pick(AUTO4_PROPORTION)() },
        { nom: 'Grandeurs et unités', court: 'Grandeurs', gen: () => pick(AUTO4_GRANDEURS)() },
        { nom: 'Géométrie', court: 'Géométrie', gen: () => pick(AUTO4_GEOMETRIE)() },
        { nom: 'Tout mélangé', court: 'Mélange', gen: () => pick(pick(AUTO4_PARTIES))() }
      ]
    },

    /* ---------------- Calcul littéral ---------------- */
    {
      id: 'simplifier-expr', classes: ['4e', '3e'], domaine: 'Calcul littéral',
      titre: 'Simplifier une expression',
      resume: 'Supprimer les signes × et écrire les produits avec des exposants.',
      consigne: 'Simplifie l’expression.',
      niveaux: [
        { nom: 'Un produit simple', gen() { const L = pick(LETTRES); return simplifierQ([produit(pick(PAT1), L)], [L]); } },
        { nom: 'Produits avec exposants', gen() { const L = pick(LETTRES); return simplifierQ([produit(pick(PAT2), L)], [L]); } },
        { nom: 'Sommes de produits', gen() {
          const n = rnd(2, 3), Ls = shuffle(LETTRES.slice()).slice(0, n);
          return simplifierQ(Ls.map((L) => produit(pick(PAT1.concat(PAT2)), L)), Ls.slice().sort());
        } }
      ]
    },
    {
      id: 'reduire', classes: ['4e', '3e'], domaine: 'Calcul littéral',
      titre: 'Réduire une expression',
      resume: 'Regrouper les termes de même nature : les x avec les x, les nombres avec les nombres.',
      consigne: 'Réduis l’expression.',
      niveaux: [
        { nom: 'Deux sortes de termes', gen() {
          const L = pick(LETTRES), c1 = rnd(3, 15), t = [X1(c1, L)];
          t.push(Math.random() < 0.5 ? X1(-rnd(1, c1 - 1), L) : X1(rnd(1, 12), L));
          if (Math.random() < 0.6) t.push(T(rnd(1, 15)), T(rnd(1, 15)));
          if (t.length === 2) return reduireQ(t, L);
          const [a, b, c, d] = t; return reduireQ(pick([[a, b, c, d], [a, c, b, d], [a, c, d, b], [c, a, d, b]]), L);
        } },
        { nom: 'Avec des soustractions', gen() {
          const L = pick(['x', 'x', 'y', 'a']);
          let xs; do { xs = [X1(rnd(1, 15), L)]; for (let i = rnd(1, 2); i > 0; i--) xs.push(X1(rndNZ(-15, 15), L)); } while (!reduire(xs).length);
          const cs = []; for (let i = rnd(2, 3); i > 0; i--) cs.push(T(rndNZ(-20, 20)));
          return reduireQ(premierPositif(xs.concat(cs)), L);
        } },
        { nom: 'Avec des x²', gen() {
          const L = pick(['x', 'x', 'x', 'y', 'a']);
          if (Math.random() < 0.2) {
            const f = pick([[X2(rnd(2, 25), L), X1(rndNZ(-15, 15), L)], [T(rnd(2, 20)), X1(rndNZ(-9, 9), L)], [X2(rnd(2, 12), L), T(rndNZ(-20, 20))], [X1(rnd(2, 12), L), X2(rndNZ(-9, 9), L)]]);
            return reduireQ(f, L);
          }
          let x2; do { x2 = [X2(rnd(1, 12), L), X2(rndNZ(-12, 12), L)]; } while (!reduire(x2).length);
          const x1 = [X1(rndNZ(-12, 12), L), X1(rndNZ(-12, 12), L)];
          const cs = []; for (let i = rnd(1, 2); i > 0; i--) cs.push(T(rndNZ(-15, 15)));
          return reduireQ(premierPositif(x2.concat(x1, cs)), L);
        } }
      ]
    },
    {
      id: 'distributivite', classes: ['3e'], domaine: 'Calcul littéral',
      titre: 'Distributivité simple',
      resume: 'Développer k(a + b), puis réduire. Supprimer des parenthèses.',
      consigne: 'Développe et réduis.',
      niveaux: [
        { nom: 'k(x + a)', gen() {
          const L = pick(LETTRES), k = T(rnd(2, 9)), a = rnd(1, 12);
          const terms = pick([[X1(1, L), T(a)], [T(a), X1(1, L)], [X1(1, L), T(-a)], [T(a), X1(-1, L)]]);
          const disp = pick([kAvant(k) + par(terms), k.c + ' × ' + par(terms), par(terms) + ' × ' + k.c]);
          const res = terms.map((t) => mulT(k, t));
          return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: prodDisplay(k, terms), c: 'On distribue ' + k.c + '.' }, { m: fmtL(res) }], TXT_DIST, [L]);
        } },
        { nom: 'kx(ax + b)', gen() {
          const L = pick(['x', 'x', 'y', 'a', 'z']);
          if (Math.random() < 0.2) { // −(ax + b + cx²)
            const terms = shuffle([X1(rndNZ(-9, 9), L), T(rndNZ(-12, 12)), X2(rndNZ(-9, 9), L)]), res = terms.map(neg), disp = M + par(terms);
            return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: fmtL(res), c: 'On change le signe de chaque terme.' }],
              'Un signe − devant une parenthèse (sans nombre ni lettre) : on enlève les parenthèses en changeant tous les signes à l\u2019intérieur.', [L]);
          }
          const k = Math.random() < 0.6 ? X1(rndNZ(-6, 6), L) : T(pick([-9, -7, -5, -4, -3, -2, 2, 3, 4, 6, 8]));
          const terms = binome(L, rndNZ(-9, 9), rndNZ(-12, 12));
          const res = terms.map((t) => mulT(k, t)), disp = kAvant(k) + par(terms);
          return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: prodDisplay(k, terms), c: 'On distribue ' + fmtT(k, true) + '.' }, { m: fmtL(res) }],
            TXT_DIST + ' Attention aux signes, et x × x = x².', [L]);
        } },
        { nom: 'Développer et réduire', gen() {
          const L = pick(['x', 'x', 'y', 'z']), f = rnd(1, 4);
          if (f === 1) { // k(ax + b) + c
            const k = T(rnd(2, 9)), terms = binome(L, rnd(1, 9), rndNZ(-9, 9)), c = T(rndNZ(-15, 15));
            const dev = terms.map((t) => mulT(k, t)).concat(c), disp = k.c + par(terms) + fmtT(c, false);
            return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'On développe.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DIST, [L]);
          }
          if (f === 2) { // k(ax + b) + mx(px + q)
            const k = T(rnd(2, 6)), t1 = binome(L, rnd(1, 9), rndNZ(-9, 9)), m = X1(rnd(1, 5), L), t2 = [X1(rnd(1, 6), L), T(rndNZ(-9, 9))];
            const dev = t1.map((t) => mulT(k, t)).concat(t2.map((t) => mulT(m, t))), disp = k.c + par(t1) + ' + ' + kAvant(m) + par(t2);
            return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'On développe chaque produit.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DIST, [L]);
          }
          if (f === 3) { // (ax + b) − (c + dx) [+ (ex − f)]
            const p1 = binome(L, rndNZ(-9, 9), rndNZ(-9, 9)), p2 = binome(L, rndNZ(-9, 9), rndNZ(-9, 9));
            const avec3 = Math.random() < 0.5, p3 = binome(L, rndNZ(-9, 9), rndNZ(-9, 9));
            const disp = (Math.random() < 0.5 ? par(p1) : fmtL(p1)) + ' ' + M + ' ' + par(p2) + (avec3 ? ' + ' + par(p3) : '');
            const dev = p1.concat(p2.map(neg), avec3 ? p3 : []);
            return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'Parenthèse précédée de − : on change le signe de chaque terme. Précédée de + : on enlève simplement les parenthèses.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }],
              'Pour supprimer une parenthèse précédée du signe −, on change le signe de tous les termes qu’elle contient : −(a − b) = −a + b.', [L]);
          }
          const e = T(rnd(2, 20)), k = rnd(2, 9), terms = binome(L, rndNZ(-9, 9), rndNZ(-9, 9)); // e − k(ax + b)
          const dev = [e].concat(terms.map((t) => mulT(T(-k), t))), disp = e.c + ' ' + M + ' ' + k + par(terms);
          return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'On distribue ' + M + k + ' à chaque terme de la parenthèse.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }],
            'Le signe − devant le facteur fait partie du facteur : on multiplie chaque terme de la parenthèse par ' + M + k + '.', [L]);
        } }
      ]
    },
    {
      id: 'double-distributivite', classes: ['3e'], domaine: 'Calcul littéral',
      titre: 'Double distributivité',
      resume: 'Développer (a + b)(c + d), puis réduire.',
      consigne: 'Développe et réduis.',
      niveaux: [
        { nom: '(x + a)(x + b)', gen() {
          const L = pick(['x', 'x', 'y', 'a', 'n']), B1 = [X1(1, L), T(rnd(1, 9))], B2 = [X1(1, L), T(rnd(1, 9))], dev = expand(B1, B2), disp = par(B1) + par(B2);
          return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'Quatre produits.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DOUBLE, [L]);
        } },
        { nom: 'Avec des signes −', gen() {
          const L = pick(['x', 'x', 'y', 'u', 'n']);
          const B1 = binome(L, coefX(), rndNZ(-9, 9)), B2 = binome(L, coefX(), rndNZ(-9, 9)), dev = expand(B1, B2), disp = par(B1) + par(B2);
          return exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'Quatre produits : attention aux signes.' }, { m: fmtL(canon(dev)), c: 'On réduit.' }], TXT_DOUBLE, [L]);
        } },
        { nom: 'Expressions complètes', gen() {
          const L = pick(['x', 'y', 'z']), f = rnd(1, 4);
          const B1 = binome(L, coefX(), rndNZ(-9, 9)), B2 = binome(L, coefX(), rndNZ(-9, 9)), dev = expand(B1, B2);
          if (f === 4) { // kx(a + bx) − (…)(…)
            const k = X1(rnd(2, 6), L), t = binome(L, rndNZ(-6, 6), rndNZ(-9, 9)), d1 = t.map((u) => mulT(k, u)), red = canon(dev), tout = d1.concat(red.map(neg));
            const disp = fmtT(k, true) + par(t) + ' ' + M + ' ' + par(B1) + par(B2);
            return exprQ(pick(NOMS), disp, tout, [{ m: disp }, { m: fmtL(d1) + ' ' + M + ' ' + par(red), c: 'On développe chaque produit, en gardant les parenthèses après le signe −.' },
              { m: fmtL(d1) + suite(red.map(neg)), c: 'On supprime les parenthèses en changeant les signes.' }, { m: fmtL(canon(tout)), c: 'On réduit.' }],
            'Pour les experts : on développe les deux produits séparément. Le second est précédé d\u2019un signe − : on le garde entre parenthèses, puis on change les signes.', [L]);
          }
          if (f === 1) { // k + (…)(…)
            const k = T(rnd(1, 15)), tout = [k].concat(dev), disp = k.c + ' + ' + par(B1) + par(B2);
            return exprQ(pick(NOMS), disp, tout, [{ m: disp }, { m: fmtL(tout), c: 'On développe le produit.' }, { m: fmtL(canon(tout)), c: 'On réduit.' }],
              'Le produit est prioritaire sur l’addition : on le développe d’abord. ' + TXT_DOUBLE, [L]);
          }
          if (f === 2) { // kx − (…)(…)
            const k = X1(rnd(1, 9), L), red = canon(dev), tout = [k].concat(red.map(neg)), disp = fmtT(k, true) + ' ' + M + ' ' + par(B1) + par(B2);
            return exprQ(pick(NOMS), disp, tout, [{ m: disp }, { m: fmtT(k, true) + ' ' + M + ' ' + par(red), c: 'On développe et on réduit le produit, en gardant les parenthèses.' },
              { m: fmtT(k, true) + suite(red.map(neg)), c: 'Parenthèse précédée de − : on change tous les signes.' }, { m: fmtL(canon(tout)), c: 'On réduit.' }],
            'Avec un signe − devant le produit, on développe le produit entre parenthèses, puis on supprime les parenthèses en changeant les signes.', [L]);
          }
          const B = [X1(rnd(1, 6), L), T(rndNZ(-9, 9))], d2 = expand(B, B), disp = par(B) + '<sup>2</sup>';
          return exprQ(pick(NOMS), disp, d2, [{ m: disp }, { m: par(B) + par(B), c: 'Un carré est un produit par lui-même.' }, { m: fmtL(d2) }, { m: fmtL(canon(d2)), c: 'On réduit.' }], TXT_DOUBLE, [L]);
        } }
      ]
    },

    {
      id: 'distributivite-4e', classes: ['4e'], domaine: 'Calcul littéral',
      titre: 'Distributivité',
      resume: 'Développer k(a + b), puis avec un facteur négatif, puis la double distributivité (a + b)(c + d).',
      consigne: 'Développe.',
      niveaux: [
        { nom: 'k(x + a)', gen() {
          const L = pick(LETTRES), k = T(rnd(2, 9)), a = rnd(1, 12);
          const terms = pick([[X1(1, L), T(a)], [T(a), X1(1, L)], [X1(1, L), T(-a)], [T(a), X1(-1, L)], [X1(rnd(2, 5), L), T(a)], [X1(rnd(2, 5), L), T(-a)]]);
          const disp = pick([kAvant(k) + par(terms), kAvant(k) + par(terms), k.c + ' × ' + par(terms), par(terms) + ' × ' + k.c]);
          const res = terms.map((t) => mulT(k, t));
          return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: prodDisplay(k, terms), c: 'On distribue ' + k.c + ' à chaque terme.' }, { m: fmtL(res) }], TXT_DIST, [L]);
        } },
        { nom: 'Facteur négatif, kx(ax + b)', gen() {
          const L = pick(['x', 'x', 'y', 'a', 'z']);
          if (Math.random() < 0.6) { // −k(…) : le point clé de la 4e
            const k = T(-rnd(2, 9)), a = rnd(1, 12), c = pick([1, 1, 2, 3, 4, 5]);
            const terms = pick([[X1(c, L), T(a)], [X1(c, L), T(-a)], [T(a), X1(c, L)], [T(a), X1(-c, L)]]);
            const res = terms.map((t) => mulT(k, t)), disp = kAvant(k) + par(terms);
            return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: prodDisplay(k, terms), c: 'On distribue ' + fmtT(k, true) + ' à chaque terme, avec son signe.' }, { m: fmtL(res) }],
              'Le signe − fait partie du facteur : on multiplie chaque terme de la parenthèse par ' + fmtT(k, true) + '. Règle des signes : (−) × (+) = (−) et (−) × (−) = (+).', [L]);
          }
          const k = X1(Math.random() < 0.75 ? rnd(2, 6) : -rnd(2, 5), L), terms = binome(L, rnd(1, 7), rndNZ(-9, 9));
          const res = terms.map((t) => mulT(k, t)), disp = kAvant(k) + par(terms);
          return exprQ(pick(NOMS), disp, res, [{ m: disp }, { m: prodDisplay(k, terms), c: 'On distribue ' + fmtT(k, true) + ' à chaque terme.' }, { m: fmtL(res) }],
            TXT_DIST + ' Attention : ' + L + ' × ' + L + ' = ' + L + '².', [L]);
        } },
        { nom: 'Double distributivité', gen() {
          const L = pick(['x', 'x', 'y', 'a', 'n']), f = rnd(1, 3);
          let B1, B2;
          if (f === 1) { B1 = [X1(1, L), T(rnd(1, 9))]; B2 = [X1(1, L), T(rnd(1, 9))]; }
          else if (f === 2) { B1 = [X1(rnd(1, 5), L), T(rnd(1, 9))]; B2 = [X1(rnd(2, 5), L), T(rnd(1, 9))]; }
          else { [B1, B2] = ordreHasard([X1(rnd(1, 4), L), T(-rnd(1, 9))], [X1(rnd(1, 4), L), T(rnd(1, 9))]); } // un seul signe −
          const dev = expand(B1, B2), disp = par(B1) + par(B2);
          return Object.assign(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'Quatre produits' + (f === 3 ? ' : attention au signe −.' : '.') }, { m: fmtL(canon(dev)), c: 'On réduit les termes en ' + L + '.' }], TXT_DOUBLE, [L]),
            { consigne: 'Développe et réduis.' });
        } }
      ]
    },
    {
      id: 'identite-remarquable', classes: ['3e'], domaine: 'Calcul littéral',
      titre: 'Identité remarquable',
      resume: 'Développer (a − b)(a + b) = a² − b².',
      consigne: 'Développe et réduis.',
      niveaux: [
        { nom: '(x − a)(x + a)', gen() {
          const L = pick(['x', 'x', 'y', 'a', 'n']);
          return irQ(X1(1, L), T(rnd(1, 12)), L);
        } },
        { nom: '(5x − 9)(5x + 9)', gen() {
          const L = pick(['x', 'x', 'y', 'z']);
          return Math.random() < 0.75 ? irQ(X1(pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), L), T(rnd(1, 12)), L) : irQ(T(rnd(1, 12)), X1(rnd(1, 9), L), L);
        } },
        { nom: 'Pour les experts', gen() {
          const L = pick(['x', 'x', 'y']), f = rnd(1, 3), a = X1(rnd(1, 6), L), b = T(rnd(1, 9));
          const [P1, P2] = ordreHasard([a, b], [a, neg(b)]), ir = [carre(a), neg(carre(b))], dispIR = par(P1) + par(P2);
          const k = f === 3 ? T(rnd(2, 7)) : X1(rnd(2, 7), L), t = f === 3 ? [X1(1, L), T(rndNZ(-9, 9))] : binome(L, rndNZ(-6, 6), rndNZ(-9, 9));
          const d1 = t.map((u) => mulT(k, u)), dispK = fmtT(k, true) + par(t);
          let disp, tout, lignes;
          if (f === 1) { // kx(…) + (a + b)(a − b)
            disp = dispK + ' + ' + dispIR; tout = d1.concat(ir);
            lignes = [{ m: disp }, { m: fmtL(d1) + suite(ir), c: 'On développe chaque partie : distributivité, puis identité remarquable.' }, { m: fmtL(canon(tout)), c: 'On réduit.' }];
          } else { // (a + b)(a − b) − kx(…)   ou   k(…) − (a + b)(a − b)
            const [A, B] = f === 2 ? [ir, d1] : [d1, ir];
            disp = f === 2 ? dispIR + ' ' + M + ' ' + dispK : dispK + ' ' + M + ' ' + dispIR; tout = A.concat(B.map(neg));
            lignes = [{ m: disp }, { m: fmtL(A) + ' ' + M + ' ' + par(B), c: 'On développe chaque partie, en gardant les parenthèses après le signe −.' },
              { m: fmtL(A) + suite(B.map(neg)), c: 'On supprime les parenthèses en changeant les signes.' }, { m: fmtL(canon(tout)), c: 'On réduit.' }];
          }
          return exprQ(pick(NOMS), disp, tout, lignes, 'On utilise (a − b)(a + b) = a² − b² avec a = ' + fmtT(a, true) + ' et b = ' + b.c + ', donc ' + dispIR + ' = ' + fmtL(ir) + '.', [L]);
        } }
      ]
    },
    {
      id: 'factorisation', classes: ['3e'], domaine: 'Calcul littéral',
      titre: 'Factoriser',
      resume: 'Transformer une somme en produit : facteur commun ou a² − b².',
      consigne: 'Factorise au maximum.',
      niveaux: [
        { nom: 'Facteur commun : un nombre', gen() {
          const L = pick(['x', 'x', 'y', 'n', 'a']);
          let p, q; do { p = rnd(1, 9); q = rndNZ(-12, 12); } while (gcd(p, q) !== 1);
          const k = T(Math.random() < 0.15 ? -rnd(2, 9) : rnd(2, 9));
          const inner = Math.random() < 0.2 ? [X2(p, L), T(q)] : ordreHasard(X1(p, L), T(q));
          return factoQ(inner.map((t) => mulT(k, t)), k, inner, L);
        } },
        { nom: 'Facteur commun : avec une lettre', gen() {
          const L = pick(['x', 'x', 't', 'a', 'y']);
          let p, q; do { p = rnd(1, 9); q = rndNZ(-9, 9); } while (gcd(p, q) !== 1);
          const k = X1(pick([1, 1, 2, 3, 4, 5, 6]), L), inner = ordreHasard(X1(p, L), T(q));
          return factoQ(shuffle(inner.map((t) => mulT(k, t))), k, inner, L);
        } },
        { nom: 'a² − b² ou facteur entre parenthèses', gen() {
          const L = pick(['x', 'x', 'y']);
          if (Math.random() < 0.6) { // a² − b²
            let a, b;
            do {
              const m = rnd(1, 9), n = rnd(1, 12);
              [a, b] = Math.random() < 0.8 ? [X1(m, L), T(n)] : [T(n), X1(m, L)];
            } while (gcd(a.c, b.c) !== 1);
            const terms = [carre(a), neg(carre(b))], nom = pick(NOMS), rep = par([a, b]) + par([a, neg(b)]);
            const q = exprQ(nom, fmtL(terms), terms, [{ m: fmtL(terms) }, { m: sq(a) + ' ' + M + ' ' + sq(b), c: 'On reconnaît a² − b² avec a = ' + fmtT(a, true) + ' et b = ' + fmtT(b, true) + '.' }, { m: rep }],
              'On utilise l’identité remarquable « dans l’autre sens » : a² − b² = (a + b)(a − b).', [L]);
            return Object.assign(q, { facto: true, reponseHTML: rep });
          }
          // (c)(d) ± (c)(e) = (c)(d ± e)
          let c, d, e, s, sum;
          do {
            c = binome(L, rnd(1, 6), rndNZ(-9, 9)); d = binome(L, rndNZ(-6, 6), rndNZ(-9, 9));
            e = Math.random() < 0.3 ? [T(rnd(2, 9))] : binome(L, rndNZ(-6, 6), rndNZ(-9, 9)); s = pick([1, -1]);
            sum = canon(d.concat(s > 0 ? e : e.map(neg)));
          } while (sum.length < 2 || gcd(sum[0].c, sum[1].c) !== 1 || gcd(c[0].c, c[1].c) !== 1 || fmtL(canon(sum)) === fmtL(canon(c)));
          const dispE = e.length === 1 ? String(e[0].c) : par(e);
          const disp = par(c) + par(d) + ' ' + (s > 0 ? '+' : M) + ' ' + (e.length === 1 ? e[0].c + par(c) : par(c) + dispE);
          const total = expand(c, d).concat(expand(c, e).map((t) => (s > 0 ? t : neg(t))));
          const rep = par(c) + par(sum), nom = pick(NOMS);
          const q = exprQ(nom, disp, total, [{ m: disp }, { m: par(c) + '[' + par(d) + ' ' + (s > 0 ? '+' : M) + ' ' + dispE + ']', c: par(c) + ' est un facteur commun aux deux termes.' }, { m: rep, c: 'On réduit dans le crochet.' }],
            'On repère le facteur commun ' + par(c) + ', on le met devant, et on écrit le reste entre crochets. Attention au signe − devant le second produit.', [L]);
          return Object.assign(q, { facto: true, reponseHTML: rep });
        } }
      ]
    },

    /* ---------------- Géométrie ---------------- */
    {
      id: 'pythagore', classes: ['4e', '3e'], domaine: 'Géométrie',
      titre: 'Théorème de Pythagore',
      resume: 'Écrire l’égalité de Pythagore et calculer une longueur dans un triangle rectangle.',
      consigne: 'Théorème de Pythagore', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'L’égalité et l’hypoténuse', gen() {
          const sansFigure = Math.random() < 1 / 3;
          return Math.random() < 0.35 ? Object.assign(questionEgalite(sansFigure), { cat: 'pyth-egalite' }) : Object.assign(questionPythagore('hyp', tripletEntier(), false, sansFigure), { cat: 'pyth-hyp' });
        } },
        { nom: 'Un côté de l’angle droit', gen() {
          return Object.assign(questionPythagore('cote', longueursDecimales('cote'), true, Math.random() < 1 / 3), { cat: 'pyth-cote' });
        } },
        { nom: 'Mélange', gen() {
          const cherche = Math.random() < 0.5 ? 'hyp' : 'cote';
          return Object.assign(questionPythagore(cherche, longueursDecimales(cherche), true, Math.random() < 1 / 3), { cat: 'pyth-' + cherche });
        } }
      ]
    },
    {
      id: 'reciproque-pythagore', classes: ['4e', '3e'], domaine: 'Géométrie',
      titre: 'Réciproque de Pythagore',
      resume: 'Dire si un triangle est rectangle, et en quel point.',
      consigne: 'Réciproque du théorème de Pythagore', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'Le triangle est-il rectangle ?', gen: questionReciproque }
      ]
    },

    /* ---------------- Grandeurs et mesures ---------------- */
    {
      id: 'vitesses', classes: ['4e', '3e'], domaine: 'Grandeurs et mesures',
      titre: 'Vitesses et conversions',
      resume: 'Convertir des durées, calculer une vitesse, une distance ou une durée, convertir des km/h en m/s.',
      consigne: 'Calcule.', rappel: 'Prépare ta calculatrice !',
      niveaux: [
        { nom: 'Conversions de durées', gen: () => pick(conversionsDurees)() },
        { nom: 'Vitesse, distance, durée', gen: calculVDT },
        { nom: 'km/h et m/s, problèmes', gen: () => (Math.random() < 0.6 ? pick(conversionsVitesses.slice(0, 2)) : pick(conversionsVitesses.slice(2)))() }
      ]
    },

    /* ---------------- Fractions ---------------- */
    {
      id: 'fractions-egales', classes: ['4e', '3e'], domaine: 'Fractions',
      titre: 'Fractions égales',
      resume: 'Trouver le nombre manquant pour que deux fractions soient égales.',
      consigne: 'Complète pour que les fractions soient égales.',
      niveaux: [
        { nom: 'En multipliant', gen() {
          const { n: a, d: b } = fracIrr(2, 10), k = rnd(2, 9), haut = Math.random() < 0.5;
          return { type: 'nombre', prefixe: '? = ', clavier: '', reponse: Q(haut ? a * k : b * k),
            enonce: F(a, b) + ' = ' + (haut ? F(TROU, b * k) : F(a * k, TROU)),
            correction: { texte: (haut ? 'Le dénominateur ' + b + ' est multiplié par ' + k + ' (' + b + ' × ' + k + ' = ' + b * k + ')' : 'Le numérateur ' + a + ' est multiplié par ' + k + ' (' + a + ' × ' + k + ' = ' + a * k + ')') + ' : on multiplie aussi ' + (haut ? 'le numérateur' : 'le dénominateur') + ' par ' + k + '.',
              lignes: [{ m: F(a, b) + ' = ' + F(a + ' × ' + k, b + ' × ' + k) + ' = ' + F(a * k, b * k) }] } };
        } },
        { nom: 'En divisant', gen() {
          const { n: a, d: b } = fracIrr(2, 10), k = rnd(2, 9), haut = Math.random() < 0.5;
          return { type: 'nombre', prefixe: '? = ', clavier: '', reponse: Q(haut ? a : b),
            enonce: F(a * k, b * k) + ' = ' + (haut ? F(TROU, b) : F(a, TROU)),
            correction: { texte: (haut ? 'Le dénominateur ' + b * k + ' est divisé par ' + k : 'Le numérateur ' + a * k + ' est divisé par ' + k) + ' : on divise aussi ' + (haut ? 'le numérateur' : 'le dénominateur') + ' par ' + k + '.',
              lignes: [{ m: F(a * k, b * k) + ' = ' + F(a * k + ' ÷ ' + k, b * k + ' ÷ ' + k) + ' = ' + F(a, b) }] } };
        } },
        { nom: 'En deux étapes', gen() {
          const { n: a, d: b } = fracIrr(2, 9); let k, m; do { k = rnd(2, 6); m = rnd(2, 7); } while (k === m);
          const haut = Math.random() < 0.5;
          return { type: 'nombre', prefixe: '? = ', clavier: '', reponse: Q(haut ? a * m : b * m),
            enonce: F(a * k, b * k) + ' = ' + (haut ? F(TROU, b * m) : F(a * m, TROU)),
            correction: { texte: 'On ne passe pas directement d’une fraction à l’autre : on simplifie d’abord, puis on multiplie.',
              lignes: [{ m: F(a * k, b * k) + ' = ' + F(a, b), c: '÷ ' + k }, { m: '= ' + F(a * m, b * m), c: '× ' + m }] } };
        } }
      ]
    },
    {
      id: 'simplifier-fractions', classes: ['4e', '3e'], domaine: 'Fractions',
      titre: 'Simplifier une fraction',
      resume: 'Rendre une fraction irréductible, en une ou plusieurs étapes.',
      consigne: 'Simplifie au maximum.',
      niveaux: [
        { nom: 'Une étape', gen() {
          const { n: a, d: b } = fracIrr(2, 12), k = pick([2, 2, 3, 3, 5, 5, 7, 10]);
          return { type: 'nombre', prefixe: '= ', clavier: '/', irreductible: true, reponse: Q(a, b), enonce: F(a * k, b * k),
            correction: { texte: a * k + ' et ' + b * k + ' sont tous les deux divisibles par ' + k + '. On divise le numérateur et le dénominateur par ' + k + '.',
              lignes: [{ m: F(a * k, b * k) + ' = ' + F(a * k + ' ÷ ' + k, b * k + ' ÷ ' + k) }, { m: '= ' + F(a, b) }] } };
        } },
        { nom: 'Plusieurs étapes', gen() {
          const { n: a, d: b } = fracIrr(2, 9), k = pick([4, 6, 8, 9, 12, 14, 15, 18, 25, 27]), n = a * k, d = b * k;
          return { type: 'nombre', prefixe: '= ', clavier: '/', irreductible: true, reponse: Q(a, b), enonce: F(n, d),
            correction: { texte: n + ' et ' + d + ' sont divisibles par ' + k + '. On peut diviser directement par ' + k + ', ou simplifier en plusieurs étapes avec les critères de divisibilité (par 2, 3, 5…).',
              lignes: [{ m: F(n, d) }].concat(etapesSimplif(n, d)) } };
        } },
        { nom: 'Grands nombres et signes', gen() {
          let a, b, k; do { ({ n: a, d: b } = fracIrr(2, 15)); k = pick([12, 15, 16, 18, 20, 24, 28, 30, 36, 42, 45]); } while (a * k > 300 || b * k > 300);
          const n = a * k, d = b * k, signe = Math.random() < 0.35 ? pick(['devant', 'haut', 'bas']) : '';
          const enonce = signe === 'devant' ? M + F(n, d) : signe === 'haut' ? F(M + n, d) : signe === 'bas' ? F(n, M + d) : F(n, d);
          const lignes = [{ m: enonce }];
          if (signe) lignes.push({ m: '= ' + M + F(n, d), c: 'Un seul signe − : la fraction est négative.' });
          etapesSimplif(n, d).forEach((l) => lignes.push({ m: '= ' + (signe ? M : '') + l.m.slice(2), c: l.c }));
          return { type: 'nombre', prefixe: '= ', clavier: signe ? '-/' : '/', irreductible: true, reponse: Q(signe ? -a : a, b), enonce,
            correction: { texte: 'Le plus grand diviseur commun de ' + n + ' et ' + d + ' est ' + k + '. On peut aussi simplifier en plusieurs étapes.' + (signe ? ' Écris le signe − devant la fraction (ou au numérateur).' : ''), lignes } };
        } }
      ]
    },
    {
      id: 'addition-fractions', classes: ['4e', '3e'], domaine: 'Fractions',
      titre: 'Additionner et soustraire',
      resume: 'Mettre au même dénominateur, calculer, puis simplifier le résultat.',
      consigne: 'Calcule. Simplifie le résultat si possible.',
      niveaux: [
        { nom: 'Un dénominateur dans la table de l\u2019autre', gen() {
          return sommeQ(tirerSomme(deuxMultiple), TXT_MULTIPLE + TXT_NEG);
        } },
        { nom: 'Dénominateurs premiers entre eux', gen() {
          return sommeQ(tirerSomme(deuxPremiers), TXT_PREMIERS + TXT_NEG);
        } },
        { nom: 'Mélange, trois fractions et parenthèses', gen() {
          const f = pick([1, 2, 3, 3, 4, 4]);
          if (f === 1) return sommeQ(tirerSomme(deuxMultiple), TXT_MULTIPLE + TXT_NEG);
          if (f === 2) return sommeQ(tirerSomme(deuxPremiers), TXT_PREMIERS + TXT_NEG);
          if (f === 3) return sommeQ(tirerSomme(() => {
            const D = pick([6, 8, 10, 12, 12, 15, 18, 20, 24]), dv = shuffle(diviseurs(D)).slice(0, 2);
            const items = shuffle([fracItem(D), fracItem(dv[0]), fracItem(dv[1] || D)]);
            items[1].s = pick([1, -1]); items[2].s = pick([1, -1, -1]);
            return items;
          }), 'On cherche un dénominateur commun (ici, l\u2019un des dénominateurs est un multiple des autres), puis on calcule de gauche à droite.' + TXT_NEG);
          const g = rnd(1, 3);
          return sommeQ(tirerSomme(() => {
            const D = pick([12, 18, 20, 24, 30, 36]), dv = diviseurs(D).concat(D), d = () => pick(dv);
            if (g === 1) return [fracItem(d()), { s: pick([1, -1]), g: [fracItem(d()), fracItem(d(), -1)] }];
            if (g === 2) return [{ s: 1, g: [fracItem(d()), fracItem(d(), -1)] }, fracItem(d(), -1)];
            return [{ s: 1, g: [fracItem(d()), fracItem(d(), -1)] }, { s: pick([1, -1]), g: [fracItem(d()), fracItem(d(), -1)] }];
          }), 'On calcule d\u2019abord ce qui est entre parenthèses, puis le reste, de gauche à droite.' + TXT_NEG);
        } }
      ]
    },
    {
      id: 'additionner-relatifs', classes: ['4e', '3e'], domaine: 'Nombres relatifs',
      titre: 'Additionner et soustraire des relatifs',
      resume: 'Ajouter et soustraire des nombres positifs et négatifs, entiers ou décimaux.',
      consigne: 'Calcule.', clavier: '-,',
      niveaux: [
        { nom: 'Deux nombres', gen: addRel1 },
        { nom: 'Soustraire un négatif, nombre manquant', gen: addRel2 },
        { nom: 'Suites de calculs', gen: addRel3 }
      ]
    },
    {
      id: 'relatifs-somme-4e', classes: ['4e'], domaine: 'Nombres relatifs',
      titre: 'Opérations avec des relatifs : rappels',
      resume: 'Opposé, distance à zéro, écriture sans parenthèses, soustraction, sommes algébriques et programme de calcul.',
      consigne: 'Calcule.', clavier: '-,', rappel: 'Sans calculatrice !',
      niveaux: [
        { nom: 'Rappels de 5e et addition', gen: () => pick(REL1_1)() },
        { nom: 'Soustraction', gen: () => pick(REL1_2)() },
        { nom: 'Sommes algébriques', gen: () => pick(REL1_3)() }
      ]
    },
    {
      id: 'relatifs-pb1-4e', classes: ['4e'], domaine: 'Nombres relatifs',
      titre: 'Additions de relatifs : problèmes',
      resume: 'Températures, comptes bancaires, plongeur, dettes, solde du mois.',
      consigne: 'Problème', clavier: '-,',
      niveaux: [
        { nom: 'Une opération', gen: () => pick(REL1P_1)() },
        { nom: 'Plusieurs opérations', gen: () => pick(REL1P_2)() },
        { nom: 'Défis', gen: () => pick(REL1P_3)() }
      ]
    },
    {
      id: 'multiplier-relatifs', classes: ['4e', '3e'], domaine: 'Nombres relatifs',
      titre: 'Multiplier et diviser des relatifs',
      resume: 'La règle des signes : produits, quotients, facteurs manquants, puis priorités et carrés.',
      consigne: 'Calcule.', clavier: '-,',
      niveaux: [
        { nom: 'Deux nombres', gen() {
          const div = Math.random() < 0.35, dec = Math.random() < 0.25;
          let a, b, r;
          if (div) { const q = dec ? pick([1.2, 2.4, 0.6, 1.5, 3.5, 0.8]) : rnd(2, 9); b = rnd(2, 9); if (dec) b = rnd(2, 5); a = rr(q * b); r = q; }
          else if (dec) { a = pick([0.5, 1.5, 2.5, 0.2, 1.2, 0.4, 0.3, 0.7]); b = rnd(2, 9); r = rr(a * b); }
          else { a = rnd(2, 12); b = rnd(2, 10); r = a * b; }
          let sa, sb; do { sa = Math.random() < 0.6 ? -1 : 1; sb = Math.random() < 0.6 ? -1 : 1; } while (sa > 0 && sb > 0);
          if (!div && Math.random() < 0.5) [a, b] = [b, a];
          a *= sa; b *= sb; r = rr(r * sa * sb);
          const op = div ? ' ÷ ' : ' × ', e = fa(a, true) + op + fa(b);
          return relQ(e, r, signeTxt(sa * sb, div ? 'le quotient' : 'le produit', 2), [{ m: e + ' = ' + fa(r, true) }], div ? 'quotient' : dec ? 'decimal' : 'produit');
        } },
        { nom: 'Plusieurs facteurs, facteur manquant', gen() {
          const k = pick(['prod', 'prod', 'mul-trou', 'div-trou']);
          if (k === 'prod') {
            const n = pick([3, 3, 4]); let f, p;
            do { f = Array.from({ length: n }, () => pick([1, 2, 2, 3, 3, 4, 5, 6, 10]) * (Math.random() < 0.55 ? -1 : 1)); p = f.reduce((x, y) => x * y, 1); } while (Math.abs(p) > 300 || f.filter((x) => x < 0).length === 0);
            const nn = f.filter((x) => x < 0).length, e = f.map((x, i) => fa(x, i === 0)).join(' × ');
            return relQ(e, p, 'Il y a ' + nn + ' facteur' + (nn > 1 ? 's' : '') + ' négatif' + (nn > 1 ? 's' : '') + ' : c’est un nombre ' + (nn % 2 ? 'impair, donc le produit est négatif.' : 'pair, donc le produit est positif.') + ' Ensuite, on multiplie les distances à zéro.',
              [{ m: e + ' = ' + (p < 0 ? M : '') + f.map((x) => Math.abs(x)).join(' × ') }, { m: '= ' + num(p) }], 'prod' + n);
          }
          const a = rnd(2, 9) * (Math.random() < 0.6 ? -1 : 1), x = rnd(2, 9) * (Math.random() < 0.6 ? -1 : 1), p = a * x;
          if (k === 'mul-trou') {
            const e = Math.random() < 0.5 ? fa(a, true) + ' × ' + TROU + ' = ' + num(p) : TROU + ' × ' + fa(a) + ' = ' + num(p);
            return Object.assign(relQ(e, x, 'On cherche le nombre qui, multiplié par ' + num(a) + ', donne ' + num(p) + ' : on divise ' + num(p) + ' par ' + num(a) + '. ' + signeTxt(Math.sign(p) * Math.sign(a), 'le quotient', 2),
              [{ m: '? = ' + num(p) + ' ÷ ' + fa(a) + ' = ' + num(x) }], 'mul-trou'), { prefixe: '? = ' });
          }
          const e = TROU + ' ÷ ' + fa(a) + ' = ' + num(x);
          return Object.assign(relQ(e, p, 'On cherche le nombre qui, divisé par ' + num(a) + ', donne ' + num(x) + ' : on multiplie ' + num(x) + ' par ' + num(a) + '. ' + signeTxt(Math.sign(x) * Math.sign(a), 'le produit', 2),
            [{ m: '? = ' + num(x) + ' × ' + fa(a) + ' = ' + num(p) }], 'div-trou'), { prefixe: '? = ' });
        } },
        { nom: 'Priorités et carrés', gen() { let q; do { q = this.calcul(); } while (!q.enonce.includes(M)); return q; }, calcul() {
          const k = pick(['somme-prod', 'deux-prod', 'parentheses', 'carre', 'quotient']), v = (m) => rnd(2, m) * (Math.random() < 0.55 ? -1 : 1);
          if (k === 'somme-prod') {
            const a = v(9), b = v(6), c = v(6), p = b * c, r = a + p, e = fa(a, true) + ' + ' + fa(b) + ' × ' + fa(c);
            return relQ(e, r, 'La multiplication est prioritaire : on la calcule d’abord.', [{ m: e }, { m: '= ' + fa(a, true) + plusR(p) }, { m: '= ' + num(r) }], k);
          }
          if (k === 'deux-prod') {
            const a = v(6), b = v(6), c = v(6), d = v(6), p = a * b, q = c * d, r = p - q, e = fa(a, true) + ' × ' + fa(b) + ' ' + M + ' ' + fa(c) + ' × ' + fa(d);
            return relQ(e, r, 'On calcule d’abord les deux produits, puis la soustraction. Soustraire un nombre, c’est ajouter son opposé.',
              [{ m: e }, { m: '= ' + fa(p, true) + ' ' + M + ' ' + fa(q) }].concat(q < 0 ? [{ m: '= ' + fa(p, true) + plusR(-q) }] : []).concat([{ m: '= ' + num(r) }]), k);
          }
          if (k === 'parentheses') {
            let a, b; do { a = v(9); b = v(9); } while (a + b === 0);
            const c = v(6), s0 = a + b, r = s0 * c, e = P(fa(a, true) + plusR(b)) + ' × ' + fa(c);
            return relQ(e, r, 'On calcule d’abord ce qui est entre parenthèses.', [{ m: e }, { m: '= ' + fa(s0, true) + ' × ' + fa(c) }, { m: '= ' + num(r) }], k);
          }
          if (k === 'carre') {
            const a = rnd(2, 6), avecPar = Math.random() < 0.5, val = avecPar ? a * a : -a * a, c = v(5), fois = Math.random() < 0.5;
            const sq = avecPar ? P(M + a) + '<sup>2</sup>' : M + a + '<sup>2</sup>';
            const r = fois ? val * c : val + c, e = sq + (fois ? ' × ' + fa(c) : plusR(c));
            return relQ(e, r, avecPar ? 'Le carré porte sur (' + M + a + ') : ' + P(M + a) + '<sup>2</sup> = ' + P(M + a) + ' × ' + P(M + a) + ' = ' + a * a + '.'
              : 'Attention : le carré porte seulement sur ' + a + ' : ' + M + a + '<sup>2</sup> = ' + M + P(a + ' × ' + a) + ' = ' + M + a * a + '.',
              [{ m: e }, { m: '= ' + fa(val, true) + (fois ? ' × ' + fa(c) : plusR(c)) }, { m: '= ' + num(r) }], avecPar ? 'carre-par' : 'carre-sans');
          }
          let c, d; do { c = v(9); d = v(9); } while (c - d === 0 || Math.abs(c - d) > 12);
          const den = c - d, q = v(6), n0 = q * den, e = fa(n0, true) + ' ÷ ' + P(fa(c, true) + ' ' + M + ' ' + fa(d));
          return relQ(e, q, 'On calcule d’abord ce qui est entre parenthèses, puis la division.', [{ m: e }, { m: '= ' + fa(n0, true) + ' ÷ ' + fa(den) }, { m: '= ' + num(q) }], k);
        } }
      ]
    }
  ];

  /* ---------- Rappels de cours : « base » toujours affichée, puis un complément propre à certains niveaux ---------- */
  const sup2 = (x) => x + '<sup>2</sup>', ex = (s) => '<p class="ex"><em>Ex. :</em> ' + s + '</p>', p = (s) => '<p>' + s + '</p>';
  const COURS = {
    'multiplier-relatifs': { base: '<p class="regles">positif × positif = <b>positif</b><br>négatif × négatif = <b>positif</b><br>positif × négatif = <b>négatif</b><br>négatif × positif = <b>négatif</b></p>' + p('Même règle pour la division ÷.') + ex('(' + M + '6) × (' + M + '7) = 42'),
      niv: { 2: p('Plusieurs facteurs : un nombre <b>pair</b> de facteurs négatifs donne un résultat <b>positif</b> ; un nombre <b>impair</b>, un résultat <b>négatif</b>.') + ex('(' + M + '2) × 3 × (' + M + '5) = 30'),
        3: p('Priorités : d’abord les parenthèses, puis × et ÷, puis + et ' + M + '.') + p(sup2('(' + M + '3)') + ' = 9, mais ' + M + sup2('3') + ' = ' + M + '9.') } },
    'simplifier-expr': { base: p('3 × <i>x</i> = 3<i>x</i> &nbsp; <i>a</i> × <i>b</i> = <i>ab</i> &nbsp; <i>x</i> × <i>x</i> = <i>x</i><sup>2</sup> &nbsp; <i>x</i> × <i>x</i> × <i>x</i> = <i>x</i><sup>3</sup>') + ex('2 × <i>x</i> × 5 × <i>x</i> = 10<i>x</i><sup>2</sup>'),
      niv: { 3: p('On simplifie chaque produit séparément : 3 × <i>x</i> + 2 × <i>x</i> × <i>x</i> = 3<i>x</i> + 2<i>x</i><sup>2</sup>') } },
    reduire: { base: p('On regroupe les <i>x</i> avec les <i>x</i>, et les nombres avec les nombres.') + ex('5<i>x</i> + 3 + 2<i>x</i> + 4 = 7<i>x</i> + 7') + p('3<i>x</i> + 2 ne se réduit pas.'),
      niv: { 2: p('5<i>x</i> ' + M + ' 8<i>x</i> = ' + M + '3<i>x</i>'), 3: p('<i>x</i><sup>2</sup> et <i>x</i> ne se regroupent pas : 4<i>x</i><sup>2</sup> + 3<i>x</i> ' + M + ' <i>x</i><sup>2</sup> = 3<i>x</i><sup>2</sup> + 3<i>x</i>') } },
    distributivite: { base: p('<i>k</i>(<i>a</i> + <i>b</i>) = <i>ka</i> + <i>kb</i> &nbsp; <i>k</i>(<i>a</i> ' + M + ' <i>b</i>) = <i>ka</i> ' + M + ' <i>kb</i>') + ex('3(<i>x</i> + 4) = 3<i>x</i> + 12'),
      niv: { 2: p('2<i>x</i>(3<i>x</i> + 5) = 6<i>x</i><sup>2</sup> + 10<i>x</i>'), 3: p('2(<i>x</i> + 3) ' + M + ' 3(<i>x</i> ' + M + ' 1) = 2<i>x</i> + 6 ' + M + ' 3<i>x</i> + 3 = ' + M + '<i>x</i> + 9') } },
    'double-distributivite': { base: p('(<i>a</i> + <i>b</i>)(<i>c</i> + <i>d</i>) = <i>ac</i> + <i>ad</i> + <i>bc</i> + <i>bd</i>') + ex('(<i>x</i> + 2)(<i>x</i> + 5) = <i>x</i><sup>2</sup> + 5<i>x</i> + 2<i>x</i> + 10 = <i>x</i><sup>2</sup> + 7<i>x</i> + 10'),
      niv: { 2: p('(<i>x</i> ' + M + ' 3)(<i>x</i> + 4) = <i>x</i><sup>2</sup> + 4<i>x</i> ' + M + ' 3<i>x</i> ' + M + ' 12 = <i>x</i><sup>2</sup> + <i>x</i> ' + M + ' 12') } },
    'distributivite-4e': { base: p('<i>k</i>(<i>a</i> + <i>b</i>) = <i>ka</i> + <i>kb</i> &nbsp; <i>k</i>(<i>a</i> ' + M + ' <i>b</i>) = <i>ka</i> ' + M + ' <i>kb</i>') + ex('3(<i>x</i> + 4) = 3<i>x</i> + 12'),
      niv: { 2: p('Le signe ' + M + ' fait partie du facteur : on le multiplie avec chaque terme.') + ex(M + '3(<i>x</i> ' + M + ' 4) = ' + M + '3<i>x</i> + 12') + ex('2<i>x</i>(3<i>x</i> + 5) = 6<i>x</i><sup>2</sup> + 10<i>x</i>'),
        3: p('(<i>a</i> + <i>b</i>)(<i>c</i> + <i>d</i>) = <i>ac</i> + <i>ad</i> + <i>bc</i> + <i>bd</i>') + ex('(<i>x</i> + 2)(<i>x</i> + 5) = <i>x</i><sup>2</sup> + 5<i>x</i> + 2<i>x</i> + 10 = <i>x</i><sup>2</sup> + 7<i>x</i> + 10') } },
    'identite-remarquable': { base: p('(<i>a</i> ' + M + ' <i>b</i>)(<i>a</i> + <i>b</i>) = <i>a</i><sup>2</sup> ' + M + ' <i>b</i><sup>2</sup>') + ex('(<i>x</i> ' + M + ' 3)(<i>x</i> + 3) = <i>x</i><sup>2</sup> ' + M + ' 9'),
      niv: { 2: p('(5<i>x</i>)<sup>2</sup> = 25<i>x</i><sup>2</sup>, donc (5<i>x</i> ' + M + ' 9)(5<i>x</i> + 9) = 25<i>x</i><sup>2</sup> ' + M + ' 81') } },
    factorisation: { base: p('<i>ka</i> + <i>kb</i> = <i>k</i>(<i>a</i> + <i>b</i>)') + ex('6<i>x</i> + 15 = 3(2<i>x</i> + 5)'),
      niv: { 2: p('4<i>x</i><sup>2</sup> + 6<i>x</i> = 2<i>x</i>(2<i>x</i> + 3)'), 3: p('<i>a</i><sup>2</sup> ' + M + ' <i>b</i><sup>2</sup> = (<i>a</i> ' + M + ' <i>b</i>)(<i>a</i> + <i>b</i>)') + ex('<i>x</i><sup>2</sup> ' + M + ' 49 = (<i>x</i> ' + M + ' 7)(<i>x</i> + 7)') } },
    pythagore: { base: p('Si ABC est rectangle en A, alors <b>BC<sup>2</sup> = AB<sup>2</sup> + AC<sup>2</sup></b>.') + p('BC est l’hypoténuse : le côté opposé à l’angle droit, le plus long.'),
      niv: { 1: p('BC = √(AB<sup>2</sup> + AC<sup>2</sup>)'), 2: p('AB<sup>2</sup> = BC<sup>2</sup> ' + M + ' AC<sup>2</sup>'), 3: p('BC = √(AB<sup>2</sup> + AC<sup>2</sup>) &nbsp; AB<sup>2</sup> = BC<sup>2</sup> ' + M + ' AC<sup>2</sup>') } },
    'reciproque-pythagore': { base: p('On calcule séparément le carré du plus grand côté et la somme des carrés des deux autres.') + p('Égaux : le triangle est rectangle, au sommet opposé au plus grand côté. Différents : il n’est pas rectangle.') + ex('5<sup>2</sup> = 25 et 3<sup>2</sup> + 4<sup>2</sup> = 25, donc le triangle est rectangle.') },
    vitesses: { base: p('<b><i>v</i> = <i>d</i> ÷ <i>t</i></b> &nbsp; <i>d</i> = <i>v</i> × <i>t</i> &nbsp; <i>t</i> = <i>d</i> ÷ <i>v</i>') + p('1 h = 60 min = 3 600 s &nbsp; 0,5 h = 30 min &nbsp; 0,25 h = 15 min'),
      niv: { 3: p('km/h → m/s : ÷ 3,6 &nbsp; m/s → km/h : × 3,6') + ex('72 km/h = 20 m/s') } },
    'fractions-egales': { base: p('On multiplie ou on divise le numérateur <b>et</b> le dénominateur par le même nombre.') + ex(F(2, 3) + ' = ' + F('2 × 4', '3 × 4') + ' = ' + F(8, 12)) },
    'simplifier-fractions': { base: p('On divise le numérateur et le dénominateur par un diviseur commun, jusqu’à ce qu’il n’y en ait plus : la fraction est irréductible.') +
      p('Divisible par 2 : le nombre est pair. Par 3 : la somme des chiffres est dans la table de 3. Par 5 : il se termine par 0 ou 5.') + ex(F(18, 24) + ' = ' + F(3, 4) + ' (on a divisé par 6)'),
      niv: { 3: p(F(M + '<i>a</i>', M + '<i>b</i>') + ' = ' + F('<i>a</i>', '<i>b</i>') + ' &nbsp; ' + F('<i>a</i>', M + '<i>b</i>') + ' = ' + M + F('<i>a</i>', '<i>b</i>')) } },
    'addition-fractions': { base: p('On met d’abord au même dénominateur, puis on additionne les numérateurs. On n’additionne <b>jamais</b> les dénominateurs.') + ex(F(1, 4) + ' + ' + F(5, 12) + ' = ' + F(3, 12) + ' + ' + F(5, 12) + ' = ' + F(8, 12) + ' = ' + F(2, 3)),
      niv: { 2: p(F(2, 7) + ' ' + M + ' ' + F(1, 6) + ' = ' + F(12, 42) + ' ' + M + ' ' + F(7, 42) + ' = ' + F(5, 42)), 3: p('Parenthèses d’abord, puis de gauche à droite.') } }
  };
  COURS['additionner-relatifs'] = { base: p('Même signe : on ajoute les distances à zéro et on garde le signe.') + ex(M + '3 ' + M + ' 4 = ' + M + '7') +
      p('Signes contraires : on soustrait les distances à zéro et on garde le signe du nombre le plus éloigné de zéro.') + ex(M + '9 + 4 = ' + M + '5'),
    niv: { 2: p('Soustraire un nombre, c’est ajouter son opposé.') + ex('3 ' + M + ' (' + M + '5) = 3 + 5 = 8'),
      3: p('On regroupe les nombres positifs et les nombres négatifs.') + ex('4 ' + M + ' (' + M + '6) ' + M + ' 9 + 2 = 4 + 6 ' + M + ' 9 + 2 = 12 ' + M + ' 9 = 3') } };
  THEMES.forEach((t) => { if (COURS[t.id]) t.cours = COURS[t.id]; });
  COURS.probabilites = { base: '<p class="regles">p(A) = ' + F('nombre d’issues réalisant A', 'nombre total d’issues') + '</p>' + p('(quand toutes les issues ont la même probabilité)') +
      p('Une probabilité est comprise entre 0 et 1. Événement impossible : 0. Événement certain : 1.') + p('La somme des probabilités de toutes les issues vaut 1.') + p('<b>p(Ā) = 1 ' + M + ' p(A)</b>') +
      ex('Sac de 2 rouges, 3 vertes, 5 bleues : p(verte) = ' + F(3, 10)),
    niv: { 1: p('Incompatibles : ils ne peuvent pas se réaliser en même temps (aucune issue commune).') + p('Contraire Ā : il se réalise quand A ne se réalise pas.'),
      3: p('Tableau à double entrée : p = ' + F('effectif concerné', 'effectif total') + '.') } };
  THEMES.find((t) => t.id === 'probabilites').cours = COURS.probabilites;
  THEMES.find((t) => t.id === 'fonctions').cours = { base: p('Une fonction <b>f</b> associe à chaque nombre <i>x</i> <b>un seul</b> nombre, noté <b>f(<i>x</i>)</b>.') +
      '<p class="regles">f(2) = 5 : &nbsp;5 est l’<b>image</b> de 2 &nbsp;·&nbsp; 2 est <b>un antécédent</b> de 5</p>' + p('L’antécédent est le nombre de départ (entre parenthèses), l’image est le résultat.'),
    niv: { 1: p('Sur un graphique : les antécédents se lisent sur l’axe <b>horizontal</b> (abscisses), les images sur l’axe <b>vertical</b> (ordonnées).') + p('Un nombre a <b>une seule image</b>, mais il peut avoir 0, 1 ou plusieurs antécédents.'),
      2: p('Tableau de valeurs : 1re ligne <i>x</i> (antécédents), 2e ligne f(<i>x</i>) (images).') + p('Formule : on remplace <i>x</i> par le nombre, entre parenthèses s’il est négatif.') + ex('f(<i>x</i>) = 2<i>x</i> ' + M + ' 3 : f(' + M + '4) = 2 × (' + M + '4) ' + M + ' 3 = ' + M + '11') + p('Pour un antécédent, on résout l’équation f(<i>x</i>) = … .'),
      3: p('Programme de calcul : on applique les étapes à <i>x</i>, en mettant des parenthèses autour de ce qui est déjà calculé.') + ex('Ajouter 3, puis multiplier par 2 : f(<i>x</i>) = 2(<i>x</i> + 3)') + p('Dans Scratch, <b>*</b> veut dire « multiplier ».') } };
  THEMES.find((t) => t.id === 'proportionnalite').cours = { base: p('Tableau de proportionnalité : on passe de la 1re ligne à la 2e en multipliant toujours par le même nombre, le <b>coefficient de proportionnalité</b>.') + '<p class="regles">coefficient = ' + F('2e ligne', '1re ligne') + '</p>',
    niv: { 1: p('Proportionnel ou pas ? On divise chaque nombre de la 2e ligne par celui de la 1re : toujours le même résultat → proportionnel.') + p('Graphique : situation de proportionnalité ⟺ points <b>alignés avec l’origine</b> du repère.'),
      2: p('<b>Produit en croix</b> : dans un tableau de proportionnalité, les produits en diagonale sont égaux.') + ex('2,3 → 4,6 et 13 → <i>x</i> : 2,3 × <i>x</i> = 4,6 × 13, donc <i>x</i> = 4,6 × 13 ÷ 2,3 = 26') + p('Ratio 2 : 3 : 5 parts en tout ; valeur d’une part = total ÷ 5 ; puis 2 parts et 3 parts.'),
      3: p('<i>x</i> % d’une quantité : <i>x</i> ÷ 100 × quantité.') + p('Retrouver le total : le total correspond à <b>100 %</b> (produit en croix).') + '<p class="regles">pourcentage = ' + F('quantité observée', 'quantité totale') + ' × 100</p>' + p('Deux pourcentages à la suite : le 2e s’applique sur le nouveau prix.') } };
  THEMES.find((t) => t.id === 'arithmetique').cours = { base: p('Division euclidienne de a par b : <b>a = b × q + r</b> avec <b>r &lt; b</b> (q : quotient, r : reste).') + ex('457 = 13 × 35 + 2') +
      p('Si le reste est 0 : a est un <b>multiple</b> de b ; b est un <b>diviseur</b> de a ; a est <b>divisible</b> par b ; a est dans la table de b.'),
    niv: { 1: p('Divisible par 2 : pair ; par 3 : somme des chiffres divisible par 3 ; par 5 : se termine par 0 ou 5 ; par 9 : somme des chiffres divisible par 9.'),
      2: p('Un nombre <b>premier</b> n’a que deux diviseurs : 1 et lui-même (1 n’est pas premier).') + p('À connaître : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61.') +
        p('Pour rendre une fraction irréductible, on décompose le numérateur et le dénominateur en produit de facteurs premiers, puis on simplifie.') + ex('300 = 2 × 2 × 3 × 5 × 5'),
      3: p('Répétitions, périodicité (se retrouver en même temps) : <b>PPCM</b>.') + p('Partager en un maximum de paquets identiques (diviser par le plus grand nombre possible) : <b>PGCD</b>.') + p('PGCD et PPCM se calculent à la calculatrice.') } };
  THEMES.find((t) => t.id === 'trigonometrie').cours = { base: p('Seulement dans un <b>triangle rectangle</b>. L’<b>hypoténuse</b> est le plus grand côté, en face de l’angle droit ; le côté <b>adjacent</b> touche l’angle ; le côté <b>opposé</b> est en face.') +
      '<p class="regles">cos = ' + F('adjacent', 'hypoténuse') + ' &nbsp; sin = ' + F('opposé', 'hypoténuse') + ' &nbsp; tan = ' + F('opposé', 'adjacent') + '</p>' + p('<b>CAH SOH TOA</b>… « Casse-toi ! ». Jamais sur l’angle droit.'),
    niv: { 2: p('Les 5 étapes : 1. traduire les données ; 2. choisir la formule (CAH SOH TOA) ; 3. l’écrire en entier ; 4. remplacer ; 5. produit en croix.') + ex('cos(30°) = ' + F('AC', '8') + ' donc AC = 8 × cos(30°) ≈ 6,9 cm'),
      3: p('Pour un angle : on calcule le rapport, puis on utilise <b>cos⁻¹</b>, <b>sin⁻¹</b> ou <b>tan⁻¹</b> sur la calculatrice (en mode degrés).') + ex('tan(x) = ' + F(3, 4) + ' donc x = tan⁻¹(3 ÷ 4) ≈ 37°') } };
  THEMES.find((t) => t.id === 'thales').cours = { base: p('Si A, M, B sont alignés, A, N, C sont alignés et <b>(MN) // (BC)</b>, alors les longueurs des côtés sont proportionnelles :') +
      '<p class="regles">' + F('AM', 'AB') + ' = ' + F('AN', 'AC') + ' = ' + F('MN', 'BC') + '</p>' + p('Petit triangle en haut, grand triangle en bas, dans le même ordre. Les triangles peuvent être emboîtés ou en « papillon ».') +
      p('Si le parallélisme n’est pas donné : deux droites perpendiculaires à une même droite sont parallèles.'),
    niv: { 2: p('On garde l’égalité qui contient la longueur cherchée et trois longueurs connues, puis on fait un <b>produit en croix</b>.') + ex(F('AM', '6') + ' = ' + F('3', '4') + ' donc AM = 6 × 3 ÷ 4 = 4,5'),
      3: p('<b>Réciproque</b> : si ' + F('AM', 'AB') + ' = ' + F('AN', 'AC') + ' et si les points sont dans le même ordre, alors (MN) // (BC). Sinon, les droites ne sont pas parallèles.') +
        p('<em>Thalès de Milet (vers −625) aurait prédit l’éclipse de soleil du 28 mai −585… mais son théorème était connu avant lui des Babyloniens.</em>') } };
  THEMES.find((t) => t.id === 'equations').cours = { base: p('Résoudre une équation, c’est arriver à <b>' + X + ' = nombre</b>.') +
      p('On ne change pas une équation si l’on <b>ajoute, soustrait, multiplie ou divise</b> par un même nombre <b>des deux côtés</b>.') + ex(X + ' + 7 = 3 → ' + X + ' = 3 ' + M + ' 7 = ' + M + '4'),
    niv: { 2: p('« Chacun rentre chez soi » : la famille des ' + X + ' à gauche du signe =, la famille des nombres à droite.') + ex('8' + X + ' ' + M + ' 4 = 6' + X + ' + 2 → 2' + X + ' = 6 → ' + X + ' = 3') + p('On peut vérifier en remplaçant ' + X + ' par la solution des deux côtés.'),
      3: p('S’il y a des parenthèses, on <b>développe d’abord</b>.') + p('Mise en équation : on choisit l’inconnue (' + X + '), puis on traduit l’énoncé.') } };
  THEMES.find((t) => t.id === 'produit-nul').cours = { base: p('<b>Si un produit de facteurs est nul, alors l’un au moins des facteurs est nul.</b>') + p('Si a × b = 0, alors a = 0 ou b = 0.') +
      ex('(' + X + ' ' + M + ' 3)(2' + X + ' + 5) = 0 : ' + X + ' ' + M + ' 3 = 0 ou 2' + X + ' + 5 = 0, donc ' + X + ' = 3 ou ' + X + ' = ' + M + F(5, 2)) };
  [[STAT4_3, 'st4-3-'], [STAT3_3, 'st3-3-']].forEach(([L, nom]) => L.forEach((g, i) => { L[i] = () => Object.assign({ cat: nom + i }, g()); }));
  const coursStatBase = '<p class="regles">Fréquence = ' + F('effectif', 'effectif total') + ' &nbsp; ; &nbsp; fréquence en % = ' + F('effectif', 'effectif total') + ' × 100</p>' +
    p('<b>Étendue</b> = valeur maximale ' + M + ' valeur minimale') + p('<b>Moyenne</b> = ' + F('somme des valeurs', 'effectif total'));
  const coursPond = p('<b>Moyenne pondérée</b> : on additionne les produits « valeur × effectif », puis on divise par l’effectif total.');
  THEMES.find((t) => t.id === 'statistiques-4e').cours = { base: coursStatBase,
    niv: { 2: coursPond + ex('(0 × 3 + 1 × 5 + 2 × 2) ÷ 10 = 0,9'),
      3: p('<b>Médiane</b> : on range les valeurs dans l’ordre croissant. Effectif impair : la valeur du milieu ; effectif pair : la moyenne des deux valeurs du milieu.') + ex('25 valeurs : 25 = 12 + 1 + 12, la 13<sup>e</sup> ; 12 valeurs : entre la 6<sup>e</sup> et la 7<sup>e</sup>') + p('Au moins la moitié des valeurs sont inférieures ou égales à la médiane.') + p('<b>Étendue</b> = valeur maximale ' + M + ' valeur minimale.'),
      4: '<p class="regles">Angle = ' + F('effectif', 'effectif total') + ' × 360°</p>' + p('Le tour complet (360°) correspond à l’effectif total, donc à 100 %.') + p('Tableur : =SOMME(B2:J2) additionne de B2 à J2 ; =SOMMEPROD(B1:F1;B2:F2)/G2 donne la moyenne pondérée.'),
      5: p('Une valeur extrême peut beaucoup changer la <b>moyenne</b>, mais elle change peu (ou pas) la <b>médiane</b>.') + p('Pour comparer deux séries : on compare les moyennes et les médianes, puis l’étendue (plus elle est petite, plus les valeurs sont resserrées).') + p('Valeur manquante : la somme des valeurs = moyenne × effectif total.'),
      6: p('Pour une moyenne de classes, on prend le <b>milieu</b> de chaque classe (20 ≤ âge &lt; 40 : milieu 30).') + p('La classe 6 ≤ ℓ &lt; 8 contient 6, mais pas 8.') } };
  THEMES.find((t) => t.id === 'espace-4e').cours = { base: '<p class="regles">Prisme droit, cylindre : V = aire de la base × hauteur<br>Pyramide, cône : V = aire de la base × hauteur ÷ 3</p>' + p('Aires de base : carré c × c ; rectangle L × l ; triangle (base × hauteur) ÷ 2 ; disque π × r².') + p('1 L = 1 000 cm³ = 1 dm³ ; 1 m³ = 1 000 L.'),
    niv: { 1: p('<b>Prisme droit</b> : deux bases superposables, les autres faces sont des rectangles. <b>Cylindre</b> : deux bases qui sont des disques. <b>Pyramide</b> : une base, les autres faces sont des triangles de même sommet. <b>Cône</b> : une base en disque et un sommet.') + p('Pyramide à base de n côtés : n + 1 faces, 2n arêtes, n + 1 sommets.'), 2: ex('Cylindre de rayon 3 cm et de hauteur 5 cm : V = π × 3² × 5 ≈ 141,4 cm³'), 3: p('Pour savoir combien d’objets rentrent dans une boîte, on divise les volumes et on garde la partie entière.') } };
  const coursV8 = '<p class="regles">v = ' + F('d', 't') + ' &nbsp; ; &nbsp; d = v × t &nbsp; ; &nbsp; t = ' + F('d', 'v') + '</p>' + p('Les unités doivent correspondre : km et h pour des km/h ; m et s pour des m/s. 2,35 h ne fait pas 2 h 35 min : 0,35 h = 0,35 × 60 min = 21 min.') + p('km/h → m/s : on divise par 3,6. m/s → km/h : on multiplie par 3,6.');
  THEMES.find((t) => t.id === 'conversions-4e').cours = { base: coursV8,
    niv: { 1: p('Longueurs : tableau km hm dam m dm cm mm. Durées : 1 h = 60 min = 3 600 s.'), 2: ex('130 km/h = 130 000 m ÷ 3 600 s ≈ 36,1 m/s &nbsp; ; &nbsp; 250 m/min = 15 000 m/h = 15 km/h') + p('Pour comparer deux vitesses, on les exprime dans la même unité.'),
      3: p('<b>Débit</b> = ' + F('volume', 'durée') + ' (par exemple en L/min). 1 m³ = 1 000 L.') + p('Sur un graphique distance-durée, un segment plus incliné correspond à une vitesse plus grande ; un segment horizontal, c’est un arrêt.') } };
  THEMES.find((t) => t.id === 'vitesses-pb-4e').cours = { base: coursV8, niv: { 2: p('Son : 340 m/s. L’orage est à d = 340 × (nombre de secondes entre l’éclair et le tonnerre).'), 3: p('Aller-retour : vitesse moyenne = distance totale ÷ durée totale. Ce n’est pas la moyenne des deux vitesses.') } };
  const coursRat3 = p('<b>Comparer</b> : numérateur plus grand que le dénominateur → fraction supérieure à 1. Même dénominateur : la plus grande a le plus grand numérateur. Même numérateur : la plus grande a le plus petit dénominateur. Sinon, on met au même dénominateur.') + p('<b>Additionner ou soustraire</b> : il faut le même dénominateur, puis on garde le dénominateur et on additionne ou soustrait les numérateurs. On simplifie le résultat.');
  THEMES.find((t) => t.id === 'fractions-comp-4e').cours = { base: coursRat3, niv: { 2: ex(F(2, 3) + ' et ' + F(3, 4) + ' : ' + F(8, 12) + ' &lt; ' + F(9, 12)), 3: p('Pour savoir si une fraction dépasse 1/50, 2/3… on la compare à cette fraction avec le même dénominateur.') } };
  THEMES.find((t) => t.id === 'fractions-pb-add-4e').cours = { base: coursRat3 + p('Le tout représente 1 : ce qui reste, c’est 1 moins les parts déjà prises.'),
    niv: { 2: ex('1 ' + M + ' ' + F(3, 5) + ' ' + M + ' ' + F(1, 4) + ' = ' + F(20, 20) + ' ' + M + ' ' + F(12, 20) + ' ' + M + ' ' + F(5, 20) + ' = ' + F(3, 20)), 3: p('Si une part vaut a euros et représente ' + F('n', 'd') + ' du total, le total vaut a ÷ ' + F('n', 'd') + ' = a × ' + F('d', 'n') + '.') } };
  const coursRel1 = p('<b>Addition</b> : même signe → on garde le signe commun et on additionne les distances à zéro ; signes contraires → on garde le signe de la plus grande distance à zéro et on soustrait.') + p('<b>Soustraction</b> : soustraire un nombre, c’est ajouter son opposé.') + ex('9 ' + M + ' (' + M + '5) = 9 + 5 = 14 &nbsp; ; &nbsp; ' + M + '4 ' + M + ' 3 = ' + M + '7');
  THEMES.find((t) => t.id === 'relatifs-somme-4e').cours = { base: coursRel1,
    niv: { 1: p('En 4e, on n’écrit plus toujours les parenthèses : 8,7 ' + M + ' 5,3 = 8,7 + (' + M + '5,3). L’opposé de ' + M + '7 est 7.'), 3: p('<b>Somme algébrique</b> : on transforme les soustractions entre parenthèses, puis on regroupe les termes de même signe.') + ex('2,1 ' + M + ' 9 + 6,2 ' + M + ' 8,3 + 15,3 = (2,1 + 6,2 + 15,3) ' + M + ' (9 + 8,3) = 23,6 ' + M + ' 17,3 = 6,3') } };
  THEMES.find((t) => t.id === 'relatifs-pb1-4e').cours = { base: coursRel1 + p('Une dette, une baisse, une descente se traduisent par un nombre négatif ou une soustraction.'),
    niv: { 3: p('Somme de 1 à n : on associe le premier et le dernier terme (1 + n), le deuxième et l’avant-dernier… Il y a n ÷ 2 paires.') } };
  const coursEq11 = p('Une <b>équation</b> est une égalité avec une inconnue ' + X + '. Une <b>solution</b> rend l’égalité vraie. Pour tester un nombre, on calcule chaque membre séparément.') + p('Règles de la balance : on peut ajouter ou soustraire un même nombre aux deux membres, multiplier ou diviser par un même nombre <b>différent de 0</b>.');
  THEMES.find((t) => t.id === 'equations-methode').cours = { base: coursEq11,
    niv: { 1: p('Pour « enlever » une opération, on fait l’opération inverse.') + ex(X + ' + 7 = 3 → ' + X + ' = ' + M + '4 &nbsp; ; &nbsp; ' + M + '3' + X + ' = 15 → ' + X + ' = ' + M + '5 &nbsp; ; &nbsp; ' + F(X, 4) + ' = 5 → ' + X + ' = 20'),
      2: ex('3' + X + ' + 5 = 20 → 3' + X + ' = 15 → ' + X + ' = 5') + p('Inconnue des deux côtés : « chacun rentre chez soi ».') + ex('8' + X + ' ' + M + ' 4 = 6' + X + ' + 2 → 2' + X + ' = 6 → ' + X + ' = 3'),
      3: p('Avec des parenthèses : on développe et on réduit d’abord.') + ex('3(' + X + ' + 2) = 18 → 3' + X + ' + 6 = 18 → ' + X + ' = 4') + p('Traduire : « le double » 2' + X + ', « le triple » 3' + X + ', « le quart » ' + F(X, 4) + '.') } };
  THEMES.find((t) => t.id === 'equations-pb').cours = { base: coursEq11 + p('Méthode : 1. je choisis l’inconnue (« Soit ' + X + '… ») ; 2. j’écris l’équation ; 3. je la résous ; 4. je vérifie et je réponds par une phrase.'),
    niv: { 1: ex('Carte 20 €, entrée 8 €, total 60 € : 20 + 8' + X + ' = 60 → ' + X + ' = 5'), 2: p('Deux situations au même prix : on écrit l’égalité des deux expressions, puis chacun rentre chez soi.'), 3: p('Trois entiers qui se suivent : ' + X + ', ' + X + ' + 1, ' + X + ' + 2. Dans n ans, l’âge ' + X + ' devient ' + X + ' + n.') } };
  const coursF10 = '<p class="regles">' + F('a', 'b') + ' × ' + F('c', 'd') + ' = ' + F('a × c', 'b × d') + ' &nbsp; ; &nbsp; ' + F('a', 'b') + ' ÷ ' + F('c', 'd') + ' = ' + F('a', 'b') + ' × ' + F('d', 'c') + '</p>' + p('On détermine d’abord le signe, puis on simplifie avant de calculer. Pour multiplier, on ne met pas au même dénominateur.');
  THEMES.find((t) => t.id === 'fractions-mult-4e').cours = { base: coursF10,
    niv: { 1: p('Les ' + F(3, 4) + ' de 20 = ' + F(3, 4) + ' × 20 = 15. Un entier s’écrit avec le dénominateur 1 : 7 = ' + F(7, 1) + '.') + ex(F(14, 15) + ' × ' + F(5, 21) + ' = ' + F('2 × 7 × 5', '3 × 5 × 3 × 7') + ' = ' + F(2, 9)),
      2: p('<b>Inverse</b> de a : ' + F(1, 'a') + ' ; inverse de ' + F('a', 'b') + ' : ' + F('b', 'a') + '. Leur produit vaut 1. 0 n’a pas d’inverse.') + p('L’opposé change le signe (somme nulle) ; l’inverse garde le signe (produit égal à 1).') + p('Diviser par un nombre, c’est multiplier par son inverse.'),
      3: p('Priorités : parenthèses, carrés, × et ÷, puis + et −. Pour additionner ou soustraire, il faut le même dénominateur.') + ex(F(2, 3) + ' ' + M + ' ' + F(1, 3) + ' × ' + F(4, 5) + ' = ' + F(10, 15) + ' ' + M + ' ' + F(4, 15) + ' = ' + F(2, 5)) } };
  THEMES.find((t) => t.id === 'fractions-pb-4e').cours = { base: coursF10 + p('« La fraction de », « les deux tiers du reste » : on multiplie. « Combien de fois », « combien de parts » : on divise. « En tout », « ce qui reste » : on additionne ou on soustrait.'),
    niv: { 2: p('Vitesse = distance ÷ durée.') + ex('15 km en ' + F(3, 4) + ' h : 15 ÷ ' + F(3, 4) + ' = 15 × ' + F(4, 3) + ' = 20 km/h'), 3: p('Le tout représente 1. Ce qui reste après avoir dépensé ' + F(1, 3) + ' : 1 ' + M + ' ' + F(1, 3) + ' = ' + F(2, 3) + '.') } };
  const coursRel9 = p('<b>Règle des signes</b> (produit et quotient) : même signe → positif ; signes différents → négatif. Puis on multiplie ou on divise les distances à zéro.') + p('Plusieurs facteurs : nombre pair de facteurs négatifs → positif ; impair → négatif. Un facteur nul → produit nul.');
  THEMES.find((t) => t.id === 'relatifs-prod-4e').cours = { base: coursRel9,
    niv: { 1: ex(F(M + 'a', M + 'b') + ' = ' + F('a', 'b') + ' &nbsp; ; &nbsp; ' + F(M + 'a', 'b') + ' = ' + F('a', M + 'b') + ' = ' + M + F('a', 'b')) + p('Attention : ' + M + '2 ' + M + ' 3 = ' + M + '5 est une soustraction, pas un produit.'),
      2: p('(' + M + '5)<sup>2</sup> = 25 : le carré porte sur ' + M + '5. &nbsp; ' + M + '5<sup>2</sup> = ' + M + '25 : le carré porte seulement sur 5.') + p('Facteur manquant : ? × a = b donne ? = b ÷ a.') + p('Astuce : on regroupe les facteurs (25 × 4 = 100 ; 2 × 5 = 10 ; 0,5 × 2 = 1).'),
      3: p('<b>Priorités</b> : parenthèses (les plus intérieures d’abord), puis carrés, puis × et ÷ de gauche à droite, puis + et −.') + p('Avec un trait de fraction : on calcule d’abord le numérateur et le dénominateur.') } };
  THEMES.find((t) => t.id === 'relatifs-pb-4e').cours = { base: coursRel9 + p('Une baisse, une perte, une descente se traduisent par un nombre négatif.'),
    niv: { 1: ex('Descendre de 15 m par minute pendant 6 min : 6 × (' + M + '15) = ' + M + '90 m'), 2: p('Pour remonter un programme de calcul, on fait les opérations inverses dans l’ordre inverse.') + p('Moyenne = somme des valeurs ÷ nombre de valeurs.'),
      3: p('Pyramide : chaque case est le produit des deux cases juste en dessous.') } };
  const coursRacBase = p('<b>Carré</b> : a² = a × a. Un carré n’est jamais négatif.') + '<p class="regles">1 · 4 · 9 · 16 · 25 · 36 · 49 · 64 · 81 · 100 · 121 · 144</p>' + p('<b>Racine carrée</b> de b (b positif) : le nombre positif dont le carré est b. ' + RAC(49) + ' = 7 car 7² = 49.');
  THEMES.find((t) => t.id === 'racines-4e').cours = { base: coursRacBase,
    niv: { 1: p('Carrés parfaits : les carrés des nombres entiers. Écart entre deux carrés qui se suivent : 3, 5, 7, 9…') + ex('0,3² = 0,09 &nbsp; (' + M + '5)² = 25 &nbsp; (' + F(2, 5) + ')² = ' + F(4, 25)),
      2: p('(' + RAC('b') + ')² = b. Un nombre négatif n’a pas de racine carrée.') + p('Attention : prendre la racine carrée, ce n’est pas diviser par 2 ! ' + RAC(16) + ' = 4, pas 8.') + ex(RAC('0,25') + ' = 0,5 car 0,5² = 0,25'),
      3: p('On encadre le nombre par deux carrés parfaits qui se suivent.') + ex('81 &lt; 92 &lt; 100 donc 9 &lt; ' + RAC(92) + ' &lt; 10') + p('Pour ranger : on écrit les entiers en racines (6 = ' + RAC(36) + ').') } };
  THEMES.find((t) => t.id === 'racines-calc-4e').cours = { base: coursRacBase + p('Un carré d’aire b a pour côté ' + RAC('b') + ' (valeur exacte).') + p('On garde la valeur exacte pendant les calculs, on arrondit seulement à la fin.'),
    niv: { 2: ex('Aire 30 cm² : P = 4 × ' + RAC(30) + ' ≈ 21,9 cm'), 3: p('Rouleaux : on arrondit à l’<b>entier supérieur</b> (un rouleau entamé doit être acheté).') } };
  THEMES.find((t) => t.id === 'statistiques-3e').cours = { base: coursStatBase + coursPond,
    niv: { 2: p('<b>Médiane</b> : on range la série dans l’ordre croissant ; la médiane la partage en deux groupes de même effectif.') + ex('9 valeurs : la 5e ; 10 valeurs : entre la 5e et la 6e (moyenne des deux)'),
      3: p('La médiane signifie : au moins la moitié des valeurs sont inférieures ou égales à la médiane.') + p('Tableur : =MOYENNE(B2:J2), =SOMME(B2:J2).') } };
  // Automatismes du brevet (Fonctions et données) : moyenne, fréquence, et médiane avec un petit rappel
  AUTO_FONCTIONS.push(() => { const k = pick(['moy', 'freq', 'med']);
    if (k === 'moy') return auto(STAT4_2[0](), 'st-auto-moy', 'Statistiques');
    if (k === 'freq') return auto(STAT4_1[3](), 'st-auto-freq', 'Statistiques');
    const q = STAT3_2[0](); q.enonce = q.enonce.replace('</p>', ' <em class="petit-rappel">(Rappel : on range la série dans l’ordre croissant ; la médiane la partage en deux groupes de même effectif.)</em></p>');
    return auto(q, 'st-auto-med', 'Statistiques'); });
  THEMES.find((t) => t.id === 'scratch').cours = { base: p('Un script se lit de haut en bas, bloc par bloc. Une variable garde un nombre : « mettre x à … » le remplace, « ajouter … à x » l’augmente.'),
    niv: { 1: p('<b>nombre aléatoire entre a et b</b> : un nombre entier au hasard de a à b, a et b compris.') + ex('dé à 6 faces : nombre aléatoire entre 1 et 6'),
      2: p('<b>répéter n fois</b> : les blocs à l’intérieur sont faits n fois.') + p('<b>si … alors … sinon</b> : si la condition est vraie, on fait la partie « alors », sinon la partie « sinon ».'),
      3: p('Polygone régulier à n côtés : <b>répéter n fois</b> « avancer de (côté) ; tourner de <b>360 ÷ n</b> degrés ».') + ex('triangle équilatéral : 120° ; carré : 90° ; hexagone : 60°') } };
  { const g0 = EQ_3[1]; EQ_3[1] = () => Object.assign({ cat: 'eq-tester' }, g0()); }
  // un « type » pour chaque question en QCM (variété dans une série)
  [[PROBA_VOCA, 'p-voca'], [PROBA_RAISON, 'p-raison']].forEach(([L, nom]) => L.forEach((g, i) => { L[i] = () => Object.assign({ cat: nom + i }, g()); }));
  const mult = THEMES.find((t) => t.id === 'multiplier-relatifs');
  // quelques questions de probabilités en plus dans les automatismes du brevet (partie Fonctions et données)
  AUTO_FONCTIONS.push(() => { const [g, c] = pick([[PROBA_CALCUL[0], 'nombres'], [PROBA_CALCUL[3], 'contraire'], [PROBA_CALCUL[2], 'cartes'], [PROBA_RAISON[0], 'tableau']]); return auto(g(), 'p-auto-' + c, 'Probabilités'); }); THEMES_REL_MULT = () => mult.niveaux[0].gen();
  const auto4 = THEMES.find((t) => t.id === 'automatismes-4e'); if (auto4) auto4.rattrapage = true;
  const auto0 = THEMES.find((t) => t.id === 'automatismes'); if (auto0) auto0.rattrapage = true; // question de rattrapage après une erreur

  /* =====================================================================
     BREVET BLANC (3e) : épreuve d'automatismes (20 min) et brevet d'entraînement (4 exercices)
     Situations volontairement différentes du brevet blanc de l'an dernier et des fiches papier.
     ===================================================================== */
  /* ---------- Partie 1 : automatismes ---------- */
  function figureRepere(x, y) {
    const u = 26, n = 4, W = 2 * n * u + 20, X = (a) => 10 + (a + n) * u, Y = (b) => 10 + (n - b) * u;
    let s = '<svg class="graph" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Un point A dans un repère">';
    for (let k = -n; k <= n; k++) s += '<line class="g-grille" x1="' + X(k) + '" y1="' + Y(-n) + '" x2="' + X(k) + '" y2="' + Y(n) + '"/><line class="g-grille" x1="' + X(-n) + '" y1="' + Y(k) + '" x2="' + X(n) + '" y2="' + Y(k) + '"/>';
    s += '<line class="g-axe" x1="' + X(-n) + '" y1="' + Y(0) + '" x2="' + X(n) + '" y2="' + Y(0) + '"/><line class="g-axe" x1="' + X(0) + '" y1="' + Y(-n) + '" x2="' + X(0) + '" y2="' + Y(n) + '"/>';
    for (let k = -n + 1; k < n; k++) if (k) s += '<text x="' + X(k) + '" y="' + (Y(0) + 13) + '" text-anchor="middle">' + num(k) + '</text><text x="' + (X(0) - 4) + '" y="' + (Y(k) + 4) + '" text-anchor="end">' + num(k) + '</text>';
    s += '<text x="' + (X(0) - 4) + '" y="' + (Y(0) + 13) + '" text-anchor="end">0</text>';
    s += '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="4.5" fill="currentColor"/><text x="' + (X(x) + 7) + '" y="' + (Y(y) - 6) + '" font-weight="700">A</text>';
    return s + '</svg>';
  }
  // solides dessinés en perspective cavalière
  const SOLIDES = {
    'un cube': '<rect x="30" y="40" width="70" height="70"/><path d="M30 40l28-22h70l-28 22M128 18v70l-28 22"/><path class="cache" d="M30 110l28-22h70M58 88V18"/>',
    'un pavé droit': '<rect x="20" y="50" width="100" height="56"/><path d="M20 50l26-22h100l-26 22M146 28v56l-26 22"/><path class="cache" d="M20 106l26-22h100M46 84V28"/>',
    'un cylindre': '<ellipse cx="80" cy="30" rx="44" ry="13"/><path d="M36 30v76M124 30v76M36 106a44 13 0 0 0 88 0"/><path class="cache" d="M36 106a44 13 0 0 1 88 0"/>',
    'un cône': '<path d="M80 12L36 106M80 12l44 94M36 106a44 13 0 0 0 88 0"/><path class="cache" d="M36 106a44 13 0 0 1 88 0M80 12v94"/>',
    'une pyramide': '<path d="M84 12L28 98l46 18 60-22zM84 12l-10 104"/><path class="cache" d="M28 98l58-20 48 16M84 12l2 66"/>',
    'un prisme droit': '<path d="M24 104h82l-41-58zM24 104l26-20M106 104l26-20M65 46l26-20M91 26l41 58"/><path class="cache" d="M50 84h82M50 84l41-58"/>'
  };
  const figureSolide = (nom) => '<svg class="fig solide" viewBox="0 0 160 124" role="img" aria-label="Un solide">' + SOLIDES[nom] + '</svg>';
  const qNum = (q, k) => Object.assign(q, { consigne: 'Question ' + k + ' · ' + (q.consigne || 'Automatisme') });
  // Partie 1 du brevet blanc : 8 questions en 20 minutes.
  // Les 5 notions prioritaires (coordonnées, fractions × et ÷, double distributivité, solide, cos/sin/tan) sont toujours là ;
  // les 3 autres questions sont tirées parmi les autres automatismes.
  const BB_AUTO_PRIO = [
    () => { // coordonnées d'un point
      let x, y; do { x = rndNZ(-3, 3); y = rndNZ(-3, 3); } while (Math.abs(x) === Math.abs(y));
      const c = (a, b) => '(' + num(a) + ' ; ' + num(b) + ')';
      return auto(qcmQ('Quelles sont les <strong>coordonnées du point A</strong> dans ce repère ?</p>' + figureRepere(x, y) + '<p class="txt">', [c(x, y), c(y, x), c(-x, y), c(x, -y)], 0,
        'On lit d’abord l’abscisse (sur l’axe horizontal), puis l’ordonnée (sur l’axe vertical) : A(abscisse ; ordonnée).', [{ m: 'A' + c(x, y) }]), 'bb-coord', 'Repérage');
    },
    () => pick([AUTO_NOMBRES[2], AUTO_NOMBRES[3]])() /* multiplication ou division de fractions */,
    () => { // double distributivité (saisie ou QCM)
      const a = pick([1, 2, 2, 3, 4]), c = pick([1, 1, 2, 3]), b = rndNZ(-7, 7), d = rndNZ(-7, 7);
      const B1 = [X1(a, 'x'), T(b)], B2 = [X1(c, 'x'), T(d)], dev = expand(B1, B2), disp = par(B1) + par(B2), r = canon(dev);
      if (Math.random() < 0.4) {
        const fx = (A, B, C) => fmtL(canon([X2(A, 'x'), X1(B, 'x'), T(C)]));
        const bon = fmtL(r), opts = [bon, fx(a * c, a * d - b * c, b * d), fx(a * c, a * d + b * c, -b * d), fx(a * c, 0, b * d), fmtL(canon([X1(a + c, 'x'), T(b + d)]))];
        return auto(qcmUniq('bb-double', 'Quelle est la forme <strong>développée et réduite</strong> de l’expression <strong>' + disp + '</strong> ?', bon, opts.slice(1),
          TXT_DOUBLE, [{ m: disp }, { m: '= ' + fmtL(dev) }, { m: '= ' + bon }]), 'bb-double', 'Calcul littéral');
      }
      return auto(autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: fmtL(dev), c: 'Chaque terme de la 1re parenthèse multiplie chaque terme de la 2de.' }, { m: fmtL(r), c: 'On réduit.' }], TXT_DOUBLE, ['x']), 'bb-double', 'Développe et réduis :'), 'bb-double', 'Calcul littéral');
    },
    () => { // nom d'un solide
      const noms = Object.keys(SOLIDES), bon = pick(noms), autres = shuffle(noms.filter((n) => n !== bon)).slice(0, 3);
      return auto(qcmQ('Comment s’appelle ce <strong>solide</strong> ?</p>' + figureSolide(bon) + '<p class="txt">', [bon].concat(autres).map((n) => n.charAt(0).toUpperCase() + n.slice(1)), 0,
        'Pavé droit et cube : 6 faces rectangulaires (carrées pour le cube). Cylindre : 2 disques. Cône : 1 disque et un sommet. Pyramide : des faces triangulaires qui se rejoignent au sommet. Prisme droit : 2 bases polygonales identiques.', [{ m: 'C’est ' + bon + '.' }]), 'bb-solide', 'Solides');
    },
    () => AUTO_GEOMETRIE[4]()
  ];
  // La reconnaissance d'un solide fait aussi partie des automatismes de révision (partie Géométrie), en bonne place
  [0, 1, 2].forEach(() => AUTO_GEOMETRIE.push(BB_AUTO_PRIO[3]));
  const THEME_SOLIDE = { id: 'bb-solide-src', consigne: 'Automatisme', niveaux: [{ nom: 'Géométrie', gen: BB_AUTO_PRIO[3] }] };
  const BB_AUTO_AUTRES = [
    () => pick([AUTO_NOMBRES[0], AUTO_NOMBRES[0], AUTO_NOMBRES[9]])(),
    () => { // distributivité simple avec un facteur négatif devant
      const k = Math.random() < 0.8 ? T(pick([-2, -3, -4, -5, -6, -1])) : X1(pick([-1, -2, -3]), 'x');
      const B = premierPositif([X1(rndNZ(-6, 6), 'x'), T(rndNZ(-9, 9))]), dev = B.map((t) => mulT(k, t)), disp = kAvant(k) + par(B);
      return auto(autoExpr(exprQ(pick(NOMS), disp, dev, [{ m: disp }, { m: prodDisplay(k, B), c: 'On multiplie ' + fmtT(k, true) + ' par chaque terme.' }, { m: fmtL(dev) }],
        'Le facteur ' + fmtT(k, true) + ' est négatif : il change le signe de chaque terme de la parenthèse (règle des signes : ' + M + ' × ' + M + ' donne +).', ['x']), 'bb-simple', 'Développe et réduis :'), 'bb-simple', 'Calcul littéral');
    },
    () => pick([AUTO_NOMBRES[5], AUTO_NOMBRES[4], AUTO_NOMBRES[12], AUTO_NOMBRES[10]])(),
    () => pick([AUTO_FONCTIONS[0], AUTO_FONCTIONS[1], AUTO_FONCTIONS[2], AUTO_FONCTIONS[3], AUTO_FONCTIONS[6], () => auto(FCT_1[0](), 'bb-voc', 'Fonctions')])(),
    () => pick([AUTO_LITTERAL[3], AUTO_GEOMETRIE[1], AUTO_GEOMETRIE[7], AUTO_GEOMETRIE[5], AUTO_NOMBRES[8], AUTO_NOMBRES[6], AUTO_LITTERAL[4]])(),
    () => AUTO_NOMBRES[1]() /* addition ou soustraction de fractions */
  ];
  const sujetAutomatismes = () => shuffle(BB_AUTO_PRIO.concat(shuffle(BB_AUTO_AUTRES.slice()).slice(0, 3))).map((g, i) => qNum(g(), i + 1));

  /* ---------- Partie 2 : brevet d'entraînement ---------- */
  const lettreQ = (i) => 'abcdefgh'[i];
  // numérote les questions d'un exercice et indique le chapitre (pour le bilan par exercice)
  const exercice = (n, chap, lien, contexte, questions) => questions.map((q, i) => Object.assign(q, {
    consigne: 'Exercice ' + n + ' · ' + chap + ' · question ' + lettreQ(i), ex: { n, chap, lien },
    enonce: '<p class="txt bb-ctx">' + contexte + '</p>' + q.enonce.replace(/^<p class="txt">/, '<p class="txt"><strong>' + lettreQ(i) + ')</strong> ')
  }));

  function exProbas(n) {
    const [txt, N, obj] = pick([['Une roue de loterie est partagée en {N} secteurs identiques, numérotés de 1 à {N}. On la fait tourner et on lit le numéro du secteur obtenu.', pick([12, 15, 16, 18, 24]), 'secteur'],
      ['Un jeu contient {N} cartes numérotées de 1 à {N}. On tire une carte au hasard.', pick([15, 18, 24, 30]), 'carte'],
      ['Dans une boîte, il y a {N} jetons indiscernables au toucher, numérotés de 1 à {N}. On tire un jeton au hasard.', pick([12, 16, 18, 24, 30]), 'jeton']]);
    const ctx = txt.replace(/\{N\}/g, N), L = Array.from({ length: N }, (_, i) => i + 1), Q0 = [];
    const k = pick([3, 4, 5]), mult = L.filter((x) => x % k === 0);
    Q0.push(fnQ('Quelle est la probabilité d’obtenir un <strong>multiple de ' + k + '</strong> ?', Q(mult.length, N), 'Les issues sont équiprobables : p = nombre d’issues favorables ÷ nombre total d’issues.',
      [{ m: 'Multiples de ' + k + ' : ' + mult.join(' ; ') + ' (' + mult.length + ' issues)' }, { m: 'p = ' + F(mult.length, N) + (gcd(mult.length, N) > 1 ? ' = ' + fracQ(Q(mult.length, N)) : '') }], null, { prefixe: 'p = ', clavier: '/,', irreductible: 'conseil' }));
    if (Math.random() < 0.5) {
      const dv0 = L.filter((x) => N % x === 0);
      Q0.push(fnQ('Quelle est la probabilité d’obtenir un <strong>diviseur de ' + N + '</strong> ?', Q(dv0.length, N), 'On liste tous les diviseurs de ' + N + ' (sans oublier 1 et ' + N + ').',
        [{ m: 'Diviseurs de ' + N + ' : ' + dv0.join(' ; ') + ' (' + dv0.length + ' issues)' }, { m: 'p = ' + F(dv0.length, N) + (gcd(dv0.length, N) > 1 ? ' = ' + fracQ(Q(dv0.length, N)) : '') }], null, { prefixe: 'p = ', clavier: '/,', irreductible: 'conseil' }));
    } else {
      const pr = L.filter((x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; });
      Q0.push(fnQ('Quelle est la probabilité d’obtenir un <strong>nombre premier</strong> ?', Q(pr.length, N), 'Un nombre premier a exactement deux diviseurs : 1 et lui-même (1 n’est pas premier).',
        [{ m: 'Nombres premiers : ' + pr.join(' ; ') + ' (' + pr.length + ' issues)' }, { m: 'p = ' + F(pr.length, N) + (gcd(pr.length, N) > 1 ? ' = ' + fracQ(Q(pr.length, N)) : '') }], null, { prefixe: 'p = ', clavier: '/,', irreductible: 'conseil' }));
    }
    Q0.push(fnQ('Quelle est la probabilité de <strong>ne pas</strong> obtenir un multiple de ' + k + ' ?', Q(N - mult.length, N), 'C’est l’événement contraire : p(non A) = 1 ' + M + ' p(A).',
      [{ m: 'p = 1 ' + M + ' ' + F(mult.length, N) + ' = ' + F(N - mult.length, N) + (gcd(N - mult.length, N) > 1 ? ' = ' + fracQ(Q(N - mult.length, N)) : '') }], null, { prefixe: 'p = ', clavier: '/,', irreductible: 'conseil' }));
    // programme Scratch qui simule l'expérience
    const op = pick(['&lt;', '&gt;']), s = rnd(4, N - 4), gagne = L.filter((x) => (op === '&lt;' ? x < s : x > s)), m = pick(L);
    const scr = script([sHat(), mettre(obj, sRep('op', 'nombre aléatoire entre ' + sIn(1) + ' et ' + sIn(N))), sSi(sBool(sVar(obj), op, sIn(s)), [dire(sIn('Gagné'), 2)], [dire(sIn('Perdu'), 2)])]);
    const ctxS = ' On simule ce jeu avec le programme ci-dessous.</p><div class="sb-zone">' + scr + '</div><p class="txt">';
    const opTxt = op === '&lt;' ? 'inférieur à' : 'supérieur à';
    Q0.push(fnQcm(null, ctxS.replace(/^ /, '') + 'Si le nombre tiré est <strong>' + m + '</strong>, que dit le lutin ?', ['Gagné', 'Perdu'], gagne.includes(m) ? 0 : 1,
      'Le lutin dit « Gagné » seulement si le nombre est strictement ' + opTxt + ' ' + s + '.', [{ m: m + (gagne.includes(m) ? (op === '&lt;' ? ' &lt; ' : ' &gt; ') + s + ' : Gagné' : ' n’est pas strictement ' + opTxt + ' ' + s + ' : Perdu') }], 'Ta réponse :'));
    Q0.push(fnQ(ctxS.replace(/^ /, '') + 'Quelle est la probabilité que le lutin dise <strong>« Gagné »</strong> ?', Q(gagne.length, N), 'On compte les nombres de 1 à ' + N + ' strictement ' + opTxt + ' ' + s + '.',
      [{ m: 'Nombres gagnants : ' + (gagne.length > 8 ? gagne[0] + ' ; ' + gagne[1] + ' ; … ; ' + gagne[gagne.length - 1] : gagne.join(' ; ')) + ' (' + gagne.length + ' issues)' }, { m: 'p = ' + F(gagne.length, N) + (gcd(gagne.length, N) > 1 ? ' = ' + fracQ(Q(gagne.length, N)) : '') }], null, { prefixe: 'p = ', clavier: '/,', irreductible: 'conseil' }));
    return exercice(n, 'Probabilités et Scratch', 'probabilites', ctx, Q0);
  }

  function exFonctions(n) {
    let C, y, essais = 0; const Q0 = [];
    do { C = courbeAbstraite(); const ok = []; for (let z = -4; z <= 5; z++) if (lisible(C.v, z) && antecedents(C.xs, C.v, z).length >= 2) ok.push(z); y = ok.length ? pick(ok) : null; } while (y == null && ++essais < 50);
    if (y == null) y = C.v[0];
    let i; do { i = rnd(0, 10); } while (C.xs[i] === 0);
    const x = C.xs[i];
    const gr = '</p>' + C.svg('f') + '<p class="txt">';
    Q0.push(fnQ('<em>Partie 1.</em> Voici la courbe représentative d’une fonction f.' + gr + 'Quelle est l’<strong>image de ' + num(x) + '</strong> par f ?', Q(C.v[i]),
      'On part de ' + num(x) + ' sur l’axe horizontal, on rejoint la courbe, et on lit l’ordonnée.', [{ m: 'f(' + num(x) + ') = ' + num(C.v[i]) }], null, { prefixe: 'f(' + num(x) + ') = ' }));
    const P0 = propsAntecedents(C.xs, C.v, y, num);
    Q0.push(qcmUniq(null, '<em>Partie 1.</em> Voici la courbe représentative d’une fonction f.' + gr + 'Quels sont les <strong>antécédents de ' + num(y) + '</strong> par f ?', P0.bonne, P0.autres,
      'On trace la droite horizontale à la hauteur ' + num(y) + ' et on lit l’abscisse de chaque point d’intersection avec la courbe.', [{ m: antecedents(C.xs, C.v, y).map((a) => 'f(' + num(a) + ') = ' + num(y)).join(' ; ') }]));
    const T0 = FORMULES[pick(['carre', 'trin', 'prod'])](), a = -rnd(1, 5), ra = T0.f(Q(a)), b = rndNZ(-4, 6), rb = T0.f(Q(b)).n, vrai = Math.random() < 0.5, mb = vrai ? rb : rb + pick([-2, 1, 3]);
    const g0 = '<em>Partie 2.</em> On considère la fonction g définie par <strong>g(x) = ' + T0.e + '</strong>. ';
    Q0.push(fnQ(g0 + 'Calcule l’<strong>image de ' + num(a) + '</strong> par g.', ra, 'On remplace x par (' + num(a) + '), entre parenthèses.', [{ m: 'g(' + num(a) + ') = ' + T0.s('(' + num(a) + ')') }, { m: 'g(' + num(a) + ') = ' + num(ra.n) }], null, { prefixe: 'g(' + num(a) + ') = ' }));
    Q0.push(fnQcm(null, g0 + 'Est-il vrai que <strong>' + num(b) + ' est un antécédent de ' + num(mb) + '</strong> par g ?', ['Oui', 'Non'], vrai ? 0 : 1,
      'Il faut vérifier si g(' + num(b) + ') = ' + num(mb) + '.', [{ m: 'g(' + num(b) + ') = ' + T0.s(b < 0 ? '(' + num(b) + ')' : num(b)) + ' = ' + num(rb) }, { m: vrai ? 'Oui : ' + num(b) + ' est un antécédent de ' + num(mb) + '.' : num(rb) + ' ≠ ' + num(mb) + ' : non.' }], 'Ta réponse :'));
    if (Math.random() < 0.5) {
      const T = tableauFonction(); let k0; do { k0 = rnd(0, T.xs.length - 1); } while (T.xs[k0] === 0 && Math.random() < 0.7);
      Q0.push(fnQ('<em>Partie 3.</em> Voici un tableau de valeurs d’une fonction h.' + T.html('h') + 'Quelle est l’<strong>image de ' + dfmt(T.xs[k0]) + '</strong> par h ?', Q(T.v[k0]),
        'L’image se lit sur la 2e ligne, sous le nombre de départ.', [{ m: 'h(' + dfmt(T.xs[k0]) + ') = ' + num(T.v[k0]) }], null, { prefixe: 'h(' + dfmt(T.xs[k0]) + ') = ' }));
    } else {
      const Pg = pick(PROGS)();
      Q0.push(qcmUniq(null, '<em>Partie 3.</em> Voici un programme de calcul, associé à une fonction h. On note x le nombre choisi. Quelle est l’expression de h(x) ?' + progHTML(Pg.et), 'h(x) = ' + Pg.e, Pg.faux.map((e) => 'h(x) = ' + e),
        'On applique chaque étape à x, avec des parenthèses quand c’est nécessaire.', [{ m: 'h(x) = ' + Pg.e }]));
    }
    return exercice(n, 'Fonctions', 'fonctions', 'Cet exercice comporte trois parties indépendantes.', Q0);
  }

  function exPythagore(n) {
    const ctx = pick(['rampe', 'tele', 'jardin']), Q0 = [];
    const dec = (v, pre, suf, texte, lignes, unite) => fnQ('', decQ(v), texte, lignes, null, { prefixe: pre, suffixe: suf, clavier: ',', decimal: true });
    if (ctx === 'rampe') {
      const h = pick([30, 35, 40, 45, 50, 60]), L = pick([500, 600, 650, 700, 750, 800, 900]), r = Math.round(Math.sqrt(h * h + L * L)), pente = Math.round(h / L * 1000) / 10, ok = h / L <= 0.05;
      const c = 'Pour accéder à une salle de sport, on construit une <strong>rampe</strong> pour les fauteuils roulants. Elle monte de <strong>' + h + ' cm</strong> sur une distance horizontale de <strong>' + L + ' cm</strong> (le sol et le mur de la marche sont perpendiculaires).';
      Q0.push(Object.assign(dec(r, 'longueur = ', 'cm', 'La rampe est l’hypoténuse d’un triangle rectangle : on utilise le théorème de Pythagore.', [{ m: 'longueur² = ' + h + '² + ' + L + '² = ' + (h * h + L * L) }, { m: 'longueur = √' + (h * h + L * L) + ' ≈ ' + r + ' cm' }]), { enonce: pt('Calcule la <strong>longueur de la rampe</strong>, arrondie au centimètre.') }));
      Q0.push(Object.assign(dec(pente, 'pente = ', '%', 'La pente, c’est la hauteur divisée par la distance horizontale, exprimée en pourcentage.', [{ m: h + ' ÷ ' + L + ' × 100 ≈ ' + dfmt(pente) + ' %' }]), { enonce: pt('La <strong>pente</strong> de la rampe est égale à hauteur ÷ distance horizontale × 100 (en %). Calcule-la, arrondie au dixième.') }));
      Q0.push(fnQcm(null, 'La loi impose une pente <strong>inférieure ou égale à 5 %</strong>. Cette rampe respecte-t-elle la loi ?', ['Oui', 'Non'], ok ? 0 : 1, 'On compare la pente calculée à 5 %.', [{ m: 'pente ≈ ' + dfmt(pente) + ' % ' + (ok ? '≤' : '&gt;') + ' 5 %' }], 'Ta réponse :'));
      return exercice(n, 'Théorème de Pythagore', 'pythagore', c, Q0);
    }
    if (ctx === 'tele') {
      const D = pick([32, 40, 43, 50, 55, 65]), d = D * 2.54, w = Math.round(d * 16 / Math.sqrt(337)), hh = Math.round(d * 9 / Math.sqrt(337)), dd = Math.round(Math.sqrt(w * w + hh * hh)), pouces = Math.round(Math.sqrt(w * w + hh * hh) / 2.54), exact = Math.sqrt(w * w + hh * hh) / 2.54,
        mini = pick([40, 45, 50, 55, 60].filter((m) => Math.abs(m - exact) >= 1)); // pas de cas limite (54,99 pouces arrondi à 55)
      const c = 'L’écran rectangulaire d’une télévision mesure <strong>' + w + ' cm</strong> de large et <strong>' + hh + ' cm</strong> de haut. La taille d’un écran est la longueur de sa <strong>diagonale</strong>, souvent donnée en pouces (1 pouce = 2,54 cm).';
      Q0.push(Object.assign(dec(dd, 'diagonale = ', 'cm', 'La diagonale partage l’écran en deux triangles rectangles : on utilise le théorème de Pythagore.', [{ m: 'diagonale² = ' + w + '² + ' + hh + '² = ' + (w * w + hh * hh) }, { m: 'diagonale = √' + (w * w + hh * hh) + ' ≈ ' + dd + ' cm' }]), { enonce: pt('Calcule la <strong>diagonale</strong> de l’écran, arrondie au centimètre.') }));
      Q0.push(Object.assign(dec(pouces, 'diagonale = ', 'pouces', 'Pour convertir des centimètres en pouces, on divise par 2,54.', [{ m: '√' + (w * w + hh * hh) + ' ÷ 2,54 ≈ ' + pouces + ' pouces' }]), { enonce: pt('Convertis cette diagonale en <strong>pouces</strong>, arrondie à l’unité.'), clavier: '' }));
      Q0.push(fnQcm(null, 'Yanis veut un écran d’<strong>au moins ' + mini + ' pouces</strong>. Cette télévision lui convient-elle ?', ['Oui', 'Non'], pouces >= mini ? 0 : 1, 'On compare la taille en pouces à ' + mini + '.', [{ m: pouces + (pouces >= mini ? ' ≥ ' : ' &lt; ') + mini }], 'Ta réponse :'));
      return exercice(n, 'Théorème de Pythagore', 'pythagore', c, Q0);
    }
    const a = pick([24, 30, 36, 40, 45]), b = pick([15, 18, 20, 25, 28]), d = Math.round(Math.sqrt(a * a + b * b) * 10) / 10, gain = Math.round((a + b - Math.sqrt(a * a + b * b)) * 10) / 10;
    const [u, v, w0] = pick([[60, 80, 100], [45, 60, 75], [50, 120, 130], [90, 120, 150], [60, 80, 101], [45, 60, 76], [50, 120, 129], [70, 90, 115]]), droit = u * u + v * v === w0 * w0;
    const c = 'Un jardin public a la forme d’un <strong>rectangle</strong> de <strong>' + a + ' m</strong> sur <strong>' + b + ' m</strong>. Pour aller d’un coin au coin opposé, les promeneurs longent deux côtés, ou coupent par la <strong>diagonale</strong>.';
    Q0.push(Object.assign(dec(d, 'diagonale = ', 'm', 'La diagonale est l’hypoténuse d’un triangle rectangle dont les côtés de l’angle droit mesurent ' + a + ' m et ' + b + ' m.', [{ m: 'diagonale² = ' + a + '² + ' + b + '² = ' + (a * a + b * b) }, { m: 'diagonale = √' + (a * a + b * b) + ' ≈ ' + dfmt(d) + ' m' }]), { enonce: pt('Calcule la longueur de la <strong>diagonale</strong>, arrondie au dixième de mètre.') }));
    Q0.push(Object.assign(dec(gain, 'gain = ', 'm', 'On compare le trajet en longeant deux côtés et le trajet par la diagonale.', [{ m: a + ' + ' + b + ' = ' + (a + b) + ' m' }, { m: (a + b) + ' ' + M + ' √' + (a * a + b * b) + ' ≈ ' + dfmt(gain) + ' m' }]), { enonce: pt('Combien de mètres un promeneur <strong>économise-t-il</strong> en prenant la diagonale ? Arrondis au dixième.') }));
    Q0.push(fnQcm(null, 'Pour vérifier qu’un coin du jardin est bien droit, la jardinière plante trois piquets et mesure les côtés du triangle obtenu : <strong>' + u + ' cm</strong>, <strong>' + v + ' cm</strong> et <strong>' + w0 + ' cm</strong>. Le coin est-il droit ?', ['Oui', 'Non'], droit ? 0 : 1,
      'Réciproque du théorème de Pythagore : on compare le carré du plus grand côté à la somme des carrés des deux autres.', [{ m: w0 + '² = ' + w0 * w0 }, { m: u + '² + ' + v + '² = ' + (u * u + v * v) }, { m: droit ? 'Égalité : le triangle est rectangle, le coin est droit.' : 'Pas d’égalité : le coin n’est pas droit.' }], 'Ta réponse :'));
    return exercice(n, 'Théorème de Pythagore', 'pythagore', c, Q0);
  }

  // décomposition en facteurs premiers : QCM avec des pièges
  function decompQcm(N) {
    const f = facteursA(N), bon = f.join(' × '), opts = [bon];
    const i = f.findIndex((x, j) => j < f.length - 1); if (i >= 0) opts.push([f[i] * f[i + 1]].concat(f.filter((_, j) => j !== i && j !== i + 1)).sort((a, b) => a - b).join(' × '));
    opts.push(f.slice(1).join(' × ')); opts.push(f.map((x, j) => (j === f.length - 1 ? (x === 2 ? 3 : 2) : x)).join(' × '));
    return qcmUniq(null, 'Décompose <strong>' + nbA(N) + '</strong> en produit de facteurs premiers.', bon, opts.slice(1),
      'On divise par 2 tant que c’est possible, puis par 3, par 5… Tous les facteurs doivent être premiers, et leur produit doit redonner ' + N + '.', [{ m: nbA(N) + ' = ' + bon }], 'Choisis :');
  }
  function exArithmetique(n) {
    const Q0 = [];
    if (Math.random() < 0.6) { // PGCD : paquets identiques
      let g, p, q; do { g = pick([6, 8, 9, 12, 14, 15, 16, 18, 21, 24]); p = rnd(3, 9); q = rnd(2, 8); } while (p === q || gcd(p, q) !== 1 || g * p > 300 || g * q > 300);
      const A = g * p, B = g * q, de = (m) => (/^[aeiouéèh]/.test(m) ? 'd’' : 'de ') + m;
      const [qui, it1, it2, paq, peut, fin, chacun] = pick([['Une fleuriste a reçu', 'roses', 'tulipes', 'bouquets', 'Peut-elle', 'en utilisant toutes les fleurs', 'chacun'],
        ['Un libraire a reçu', 'mangas', 'bandes dessinées', 'colis', 'Peut-il', 'en utilisant tous les livres', 'chacun'], ['Un club de sport compte', 'filles', 'garçons', 'équipes', 'Peut-il', 'sans laisser personne de côté', 'chacune']]);
      const c = qui + ' <strong>' + A + ' ' + it1 + '</strong> et <strong>' + B + ' ' + it2 + '</strong>. ' + (paq === 'équipes' ? 'Il veut former des équipes' : (peut === 'Peut-elle' ? 'Elle' : 'Il') + ' veut préparer des ' + paq) + ' <strong>identiques</strong> (même nombre de ' + it1 + ' et même nombre de ' + it2 + ' dans ' + chacun + '), ' + fin + '.';
      const kOui = diviseursA(g).filter((x) => x > 1 && x < g), kNon = diviseursA(A).filter((x) => x > 2 && B % x !== 0), k = Math.random() < 0.5 && kOui.length ? pick(kOui) : kNon.length ? pick(kNon) : pick(kOui.concat([g]));
      Q0.push(decompQcm(A));
      Q0.push(fnQcm(null, peut + ' faire <strong>' + k + ' ' + paq + '</strong> ?', ['Oui', 'Non'], A % k === 0 && B % k === 0 ? 0 : 1,
        'Il faut que ' + k + ' divise à la fois ' + A + ' et ' + B + '.', [{ m: A + ' ÷ ' + k + ' = ' + dfmt(rr(A / k)) + ' et ' + B + ' ÷ ' + k + ' = ' + dfmt(rr(B / k)) }, { m: A % k === 0 && B % k === 0 ? 'Les deux divisions tombent juste : oui.' : 'Une division ne tombe pas juste : non.' }], 'Ta réponse :'));
      Q0.push(fnQ('Quel est le <strong>nombre maximal</strong> ' + de(paq) + ' ? <em>(calculatrice autorisée)</em>', Q(g), 'Le nombre ' + de(paq) + ' doit diviser ' + A + ' et ' + B + ' : le plus grand possible est leur PGCD.', [{ m: 'PGCD(' + A + ' ; ' + B + ') = ' + g }], null, { prefixe: '= ', suffixe: paq, clavier: '' }));
      Q0.push(fnQ('Dans ce cas, combien de <strong>' + it1 + '</strong> y aura-t-il dans ' + chacun + ' des ' + g + ' ' + paq + ' ?', Q(p), 'On partage les ' + A + ' ' + it1 + ' en ' + g + '.', [{ m: A + ' ÷ ' + g + ' = ' + p }], null, { prefixe: '= ', suffixe: it1, clavier: '' }));
      Q0.push(fnQ('Et combien de <strong>' + it2 + '</strong> dans ' + chacun + ' ?', Q(q), 'On partage les ' + B + ' ' + it2 + ' en ' + g + '.', [{ m: B + ' ÷ ' + g + ' = ' + q }], null, { prefixe: '= ', suffixe: it2, clavier: '' }));
      return exercice(n, 'Arithmétique', 'arithmetique', c, Q0);
    }
    // PPCM : deux coureurs sur une piste
    let p, q; do { p = pick([72, 80, 84, 90, 96, 100, 105, 108, 120]); q = pick([72, 80, 84, 90, 96, 100, 105, 108, 120]); } while (p >= q || ppcmA(p, q) > 1800 || ppcmA(p, q) === q);
    const L = ppcmA(p, q), t = pick([600, 720, 900, 1080, 1200, 1440, 1800]), ok = t % L === 0;
    const c = 'Sur une piste d’athlétisme, Inès fait un tour en <strong>' + p + ' secondes</strong> et Hugo en <strong>' + q + ' secondes</strong>. Ils partent ensemble de la ligne de départ et courent à vitesse constante.';
    Q0.push(decompQcm(p));
    Q0.push(fnQ('Au bout de combien de secondes seront-ils <strong>de nouveau ensemble</strong> sur la ligne de départ pour la première fois ? <em>(calculatrice autorisée)</em>', Q(L), 'Ils se retrouvent au bout d’un multiple commun des deux durées : le plus petit est le PPCM.', [{ m: 'PPCM(' + p + ' ; ' + q + ') = ' + L + ' s' }], null, { prefixe: '= ', suffixe: 's', clavier: '' }));
    Q0.push(fnQ('Combien de tours <strong>Inès</strong> aura-t-elle faits à ce moment-là ?', Q(L / p), 'On divise la durée par le temps d’un tour.', [{ m: L + ' ÷ ' + p + ' = ' + L / p + ' tours' }], null, { prefixe: '= ', suffixe: 'tours', clavier: '' }));
    Q0.push(fnQ('Et combien de tours <strong>Hugo</strong> ?', Q(L / q), 'On divise la durée par le temps d’un tour.', [{ m: L + ' ÷ ' + q + ' = ' + L / q + ' tours' }], null, { prefixe: '= ', suffixe: 'tours', clavier: '' }));
    Q0.push(fnQcm(null, 'Seront-ils ensemble sur la ligne de départ au bout de <strong>' + hmin(t) + '</strong> (' + t + ' s) ?', ['Oui', 'Non'], ok ? 0 : 1, 'Ils sont ensemble sur la ligne aux multiples de ' + L + ' s.', [{ m: t + ' ÷ ' + L + ' = ' + dfmt(rr(t / L)) + (ok ? ' : c’est un multiple, oui.' : ' : ce n’est pas un nombre entier, non.') }], 'Ta réponse :'));
    return exercice(n, 'Arithmétique', 'arithmetique', c, Q0);
  }
  // l'ordre des exercices change d'un sujet à l'autre
  const sujetEntrainement = () => shuffle([exProbas, exFonctions, exPythagore, exArithmetique]).flatMap((g, i) => g(i + 1));

  g.BREVET_BLANC = {
    date: '2027-01-11',
    debut: '2026-12-11', // les séries comptent pour le planning à partir de cette date
    themes: [
      { id: 'bb-automatismes', titre: 'Brevet blanc · Automatismes', classes: ['3e'], domaine: 'Brevet blanc', parties: true, sansPause: true, minutes: 20, noteSur: 6, bb: true,
        resume: '8 questions en 20 minutes, sans calculatrice, comme la partie 1 du brevet blanc.', consigne: 'Automatisme', clavier: '-',
        niveaux: [{ nom: 'Partie 1 · Automatismes (20 min)', court: 'Partie 1', gen: () => null }], sujet: sujetAutomatismes },
      { id: 'bb-sujet', titre: 'Brevet blanc · Entraînement', classes: ['3e'], domaine: 'Brevet blanc', parties: true, noteSur: 14, bb: true,
        resume: '4 exercices de brevet : probabilités et Scratch, fonctions, Pythagore, arithmétique. Calculatrice autorisée.', consigne: 'Exercice', clavier: '-',
        niveaux: [{ nom: 'Partie 2 · Brevet d’entraînement', court: 'Partie 2', gen: () => null }], sujet: sujetEntrainement }
    ],
    // les étapes du planning : validées par 8/10 à la série indiquée (serie). Le tableur renvoie les meilleurs scores
    // de chaque élève à chaque connexion : le planning se retrouve donc sur n'importe quel appareil.
    etapes: [
      { id: 'auto', nom: 'Automatismes', court: 'Auto.', lien: 'bb-automatismes', serie: 'bb-automatismes', tests: [['bb-automatismes', 1]], objectif: '7/8 à l’épreuve chronométrée' },
      { id: 'fonctions', serie: 'bb-rev-fonctions', nom: 'Notion de fonction', court: 'Fonctions', lien: 'fonctions', tests: [['fonctions', 2], ['fonctions', 3]], objectif: '8/10 à la série de révision (niveaux ★★ et ★★★)' },
      { id: 'arith', serie: 'bb-rev-arith', nom: 'Arithmétique', court: 'Arithm.', lien: 'arithmetique', tests: [['arithmetique', 2], ['arithmetique', 3]], objectif: '8/10 à la série de révision (niveaux ★★ et ★★★)' },
      { id: 'proba', serie: 'bb-rev-proba', nom: 'Probabilités', court: 'Probas', lien: 'probabilites', tests: [['probabilites', 2], ['probabilites', 3]], objectif: '8/10 à la série de révision (niveaux ★★ et ★★★)' },
      { id: 'pyth', serie: 'bb-rev-pyth', nom: 'Théorème de Pythagore', court: 'Pythagore', lien: 'pythagore', tests: [['pythagore', 2], ['pythagore', 3], ['reciproque-pythagore', 1]], objectif: '8/10 à la série de révision (Pythagore et sa réciproque)' },
      { id: 'scratch', serie: 'bb-rev-scratch', nom: 'Scratch', court: 'Scratch', lien: 'scratch', tests: [['scratch', 1], ['scratch', 2]], objectif: '8/10 à la série de révision (programmes, hasard, boucles)' }
    ],
    bonus: { id: 'bonus-brevet-blanc', titre: 'Bonus révisions brevet blanc', xp: 100 }
  };
  // Parcours de chaque étape : ★, ★★, ★★★ (au moins 6/10 à chacun), puis la série de validation
  const ETOILES_BB = {
    auto: [[['automatismes', 1]], [['automatismes', 2]], [['automatismes', 3], ['automatismes', 3], ['automatismes', 4], ['automatismes', 4], ['@solide', 1]]],
    fonctions: [[['fonctions', 1]], [['fonctions', 2]], [['fonctions', 3]]],
    arith: [[['arithmetique', 1]], [['arithmetique', 2]], [['arithmetique', 3]]],
    proba: [[['probabilites', 1]], [['probabilites', 2]], [['probabilites', 3]]],
    pyth: [[['pythagore', 1]], [['pythagore', 2]], [['reciproque-pythagore', 1]]],
    scratch: [[['scratch', 1]], [['scratch', 2]], [['scratch', 3]]]
  };
  const serieBB = (id, titre, resume, consigne, sources, nomNiv) => ({
    id, titre, classes: ['3e'], domaine: 'Brevet blanc', parties: true, bb: true, n: 10, resume, consigne,
    niveaux: [{ nom: nomNiv, court: nomNiv, gen() {
      const [src, l] = pick(sources), q = src.niveaux[l - 1].gen();
      q.consigne = q.consigne || src.consigne;
      ['clavier', 'prefixe', 'irreductible'].forEach((k) => { if (q[k] == null && src[k] != null) q[k] = src[k]; });
      q.cat = src.id + ':' + l + ':' + (q.cat || '');
      return q;
    } }]
  });
  g.BREVET_BLANC.etapes.forEach((e) => { e.etoiles = (ETOILES_BB[e.id] || []).map((srcs, k) => {
    const sources = srcs.map(([id, l]) => [id === '@solide' ? THEME_SOLIDE : THEMES.find((t) => t.id === id), l]).filter(([t, l]) => t && t.niveaux[l - 1]);
    const nom = [...new Set(srcs.filter(([id]) => id !== '@solide').map(([id, l]) => (THEMES.find((t) => t.id === id) || { niveaux: [] }).niveaux[l - 1]).filter(Boolean).map((n) => n.nom))].join(' · ');
    return { id: 'bb-e-' + e.id + '-' + (k + 1), k: k + 1, nom, theme: serieBB('bb-e-' + e.id + '-' + (k + 1), 'Brevet blanc · ' + e.nom + ' ' + '★'.repeat(k + 1), nom + '.', e.nom, sources, '★'.repeat(k + 1) + ' ' + nom) };
  }); });
  // Séries de révision du planning : 10 questions mélangées, prises dans les niveaux indiqués (tests) de chaque chapitre
  g.BREVET_BLANC.revisions = g.BREVET_BLANC.etapes.filter((e) => e.serie.startsWith('bb-rev-')).map((e) => {
    const sources = e.tests.map(([id, l]) => [THEMES.find((t) => t.id === id), l]).filter(([t, l]) => t && t.niveaux[l - 1]);
    return {
      id: e.serie, titre: 'Révision brevet blanc · ' + e.nom, classes: ['3e'], domaine: 'Brevet blanc', parties: true, bb: true, n: 10,
      resume: 'Série de révision du planning : ' + e.objectif + '.', consigne: e.nom,
      niveaux: [{ nom: 'Série de révision', court: 'Révision', gen() {
        const [src, l] = pick(sources), q = src.niveaux[l - 1].gen();
        q.consigne = q.consigne || src.consigne;
        ['clavier', 'prefixe', 'irreductible'].forEach((k) => { if (q[k] == null && src[k] != null) q[k] = src[k]; });
        q.cat = src.id + ':' + l + ':' + (q.cat || '');
        return q;
      } }]
    };
  }).concat(g.BREVET_BLANC.etapes.flatMap((e) => e.etoiles.map((x) => x.theme)));

  /* =====================================================================
     L'EXPÉDITION DES GRANDS CARREAUX : régions, missions (6 questions, 3 cœurs) et boss
     Les questions viennent des exerciseurs existants (un niveau précis pour chaque porte).
     ===================================================================== */
  // ---------- Critères de divisibilité (questions de l'ancien jeu « Au tableau ! ») ----------
  const estPremD = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const sommeChiffres = (n) => String(n).split('').reduce((s, c) => s + +c, 0);
  const CRIT = { 2: 'il est pair (son chiffre des unités est 0, 2, 4, 6 ou 8)', 5: 'son chiffre des unités est 0 ou 5', 10: 'son chiffre des unités est 0',
    3: 'la somme de ses chiffres est un multiple de 3', 9: 'la somme de ses chiffres est un multiple de 9', 4: 'le nombre formé par ses deux derniers chiffres est un multiple de 4' };
  const tirerN = (test, min, max, veut) => { let n; do { n = rnd(min, max); } while (test(n) !== veut); return n; };
  function divOuiNon(k, min, max) {
    const veut = Math.random() < 0.5, n = tirerN((x) => x % k === 0, min, max, veut);
    const det = k === 3 || k === 9 ? n + ' : ' + String(n).split('').join(' + ') + ' = ' + sommeChiffres(n) + (sommeChiffres(n) % k === 0 ? ', multiple de ' + k : ', pas un multiple de ' + k) : 'Chiffre des unités de ' + n + ' : ' + (n % 10);
    return qcmUniq('div-' + k, 'Le nombre <strong>' + n + '</strong> est-il divisible par <strong>' + k + '</strong> ?', veut ? 'Oui' : 'Non', [veut ? 'Non' : 'Oui'],
      'Un nombre est divisible par ' + k + ' si ' + CRIT[k] + '.', [{ m: det }, { m: veut ? n + ' = ' + k + ' × ' + n / k : n + ' n’est pas divisible par ' + k + '.' }], 'Ta réponse :');
  }
  function divLequel(k, min, max) {
    const bon = tirerN((x) => x % k === 0, min, max, true), autres = [];
    while (autres.length < 3) { const x = tirerN((y) => y % k === 0, min, max, false); if (!autres.includes(x)) autres.push(x); }
    return qcmUniq('div-lequel-' + k, 'Lequel de ces nombres est un <strong>multiple de ' + k + '</strong> ?', String(bon), autres.map(String),
      'Un nombre est divisible par ' + k + ' si ' + CRIT[k] + '.', [{ m: k === 3 || k === 9 ? bon + ' : ' + String(bon).split('').join(' + ') + ' = ' + sommeChiffres(bon) : bon + ' se termine par ' + (bon % 10) }, { m: bon + ' = ' + k + ' × ' + bon / k }], 'Choisis :');
  }
  function divFraction() {
    const b = rnd(2, 9), veut = Math.random() < 0.5; let a;
    if (veut) a = b * rnd(2, 12); else do { a = rnd(10, 9 * b + 20); } while (a % b === 0);
    return qcmUniq('div-frac', 'Le quotient <strong>' + a + ' ÷ ' + b + '</strong> est-il un nombre entier ?', veut ? 'Oui' : 'Non', [veut ? 'Non' : 'Oui'],
      'Le quotient est entier si ' + a + ' est dans la table de ' + b + '.', [{ m: veut ? a + ' = ' + b + ' × ' + a / b + ' : le quotient est ' + a / b + '.' : a + ' = ' + b + ' × ' + Math.floor(a / b) + ' + ' + a % b + ' : il reste ' + a % b + ', le quotient n’est pas entier.' }], 'Ta réponse :');
  }
  function divPremier(min, max) {
    const veut = Math.random() < 0.45, n = tirerN(estPremD, min, max, veut);
    let d = 2; while (!veut && n % d) d++;
    return qcmUniq('div-premier', 'Le nombre <strong>' + n + '</strong> est-il un <strong>nombre premier</strong> ?', veut ? 'Oui' : 'Non', [veut ? 'Non' : 'Oui'],
      'Un nombre premier a exactement deux diviseurs : 1 et lui-même. On cherche un diviseur parmi 2, 3, 5, 7, 11…', [{ m: veut ? n + ' n’est divisible ni par 2, ni par 3, ni par 5, ni par 7' + (n > 121 ? ', ni par 11' : '') + ' : il est premier.' : n + ' = ' + d + ' × ' + n / d + ' : il n’est pas premier.' }], 'Ta réponse :');
  }
  function divDouble() { // divisible à la fois par a et b
    const [a, b] = pick([[2, 3], [2, 5], [3, 5], [2, 9], [5, 9]]), veut = Math.random() < 0.5;
    const n = tirerN((x) => x % a === 0 && x % b === 0, 100, 999, veut);
    return qcmUniq('div-double', 'Le nombre <strong>' + n + '</strong> est-il divisible <strong>à la fois par ' + a + ' et par ' + b + '</strong> ?', veut ? 'Oui' : 'Non', [veut ? 'Non' : 'Oui'],
      'Il faut que les deux critères soient vrais : par ' + a + ', ' + CRIT[a] + ' ; par ' + b + ', ' + CRIT[b] + '.', [{ m: n + (n % a === 0 ? ' est' : ' n’est pas') + ' divisible par ' + a + ' et' + (n % b === 0 ? ' est' : ' n’est pas') + ' divisible par ' + b + '.' }], 'Ta réponse :');
  }
  const DIV_TIERS = {
    1: () => pick([() => divOuiNon(pick([2, 5, 10]), 10, 999), () => divLequel(pick([5, 10]), 11, 200), () => divFraction()])(),
    2: () => pick([() => divOuiNon(pick([3, 9]), 20, 999), () => divLequel(pick([3, 9]), 20, 300), () => divFraction(), () => divOuiNon(pick([2, 5]), 100, 9999)])(),
    3: () => pick([() => divOuiNon(pick([3, 9]), 1000, 99999), () => divDouble(), () => divPremier(2, 100), () => divLequel(9, 100, 999)])()
  };
  const DIV3_TIERS = { 1: DIV_TIERS[2], 2: () => (Math.random() < 0.4 ? divPremier(2, 150) : DIV_TIERS[3]()), 3: () => pick([() => divPremier(50, 200), () => divDouble(), () => divOuiNon(9, 1000, 99999)])() };

  // une question prise dans un exerciseur (ou un générateur) : on recopie ce qui vient du thème (consigne, clavier…)
  function questionDe(src, nom) {
    if (typeof src === 'function') { const q = src(); q.consigne = q.consigne || nom || 'Critères de divisibilité'; return q; }
    const [id, l] = src, t = THEMES.find((x) => x.id === id), q = t.niveaux[l - 1].gen();
    q.consigne = q.consigne || t.consigne;
    ['clavier', 'prefixe', 'irreductible'].forEach((k) => { if (q[k] == null && t[k] != null) q[k] = t[k]; });
    q.cat = id + ':' + l + ':' + (q.cat || '');
    return q;
  }
  const T3 = (id) => [[[id, 1]], [[id, 2]], [[id, 3]]];
  // Boss : des créatures faites de formes géométriques (dessin original)
  const BOSS_SVG = {
    denominateur: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Dénominateur Fou : une créature en forme de fraction">' +
      '<rect x="30" y="8" width="72" height="46" rx="16" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><rect x="14" y="62" width="104" height="8" rx="4" fill="#ffb703" stroke="#fff" stroke-width="2"/>' +
      '<rect x="26" y="78" width="80" height="46" rx="16" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><circle cx="52" cy="30" r="10" fill="#fff"/><circle cx="80" cy="30" r="10" fill="#fff"/>' +
      '<circle cx="55" cy="32" r="5" fill="#22223b"/><circle cx="77" cy="28" r="5" fill="#22223b"/><path d="M48 100 q18 12 36 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M14 66 L2 52 M118 66 L130 52" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    diviseur: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Grand Diviseur : une créature en forme de signe diviser">' +
      '<circle cx="66" cy="22" r="18" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><rect x="8" y="56" width="116" height="20" rx="10" fill="#ffb703" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="66" cy="110" r="18" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><circle cx="59" cy="20" r="4.5" fill="#fff"/><circle cx="73" cy="20" r="4.5" fill="#fff"/>' +
      '<path d="M58 114 h16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M50 8 l8 6 M82 8 l-8 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M8 66 L0 82 M124 66 L132 82" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    sentinelle: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Sentinelle des Angles : un triangle avec un rapporteur en couronne">' +
      '<path d="M30 20 a36 36 0 0 1 72 0z" fill="#ffb703" stroke="#fff" stroke-width="2.4"/><path d="M66 20 V6 M48 22 l-6 -11 M84 22 l6 -11" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M66 26 L118 116 H14 Z" fill="#14866d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M14 116 h12 v-12" fill="none" stroke="#fff" stroke-width="2.4"/>' +
      '<circle cx="66" cy="74" r="15" fill="#fff"/><circle cx="70" cy="76" r="7" fill="#22223b"/><path d="M50 56 l12 6 M82 56 l-12 6 M22 90 L4 76 M110 90 L128 76" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M54 100 q12 -8 24 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    colosse: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Colosse de Thalès : un grand triangle coupé par une droite parallèle">' +
      '<path d="M66 8 L124 124 H8 Z" fill="#14866d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M28 84 H104" stroke="#ffb703" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="56" cy="56" r="8" fill="#fff"/><circle cx="76" cy="56" r="8" fill="#fff"/><circle cx="57" cy="58" r="4" fill="#22223b"/><circle cx="75" cy="58" r="4" fill="#22223b"/>' +
      '<path d="M54 70 h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M30 104 h12 M90 104 h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M20 98 L2 84 M112 98 L130 84" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    crapaud: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Crapaud Littéral : une créature ronde avec un x sur le ventre">' +
      '<ellipse cx="66" cy="80" rx="54" ry="40" fill="#8338ec" stroke="#fff" stroke-width="3"/><circle cx="40" cy="40" r="18" fill="#8338ec" stroke="#fff" stroke-width="3"/><circle cx="92" cy="40" r="18" fill="#8338ec" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="40" cy="40" r="9" fill="#fff"/><circle cx="92" cy="40" r="9" fill="#fff"/><circle cx="42" cy="42" r="4.5" fill="#22223b"/><circle cx="90" cy="42" r="4.5" fill="#22223b"/>' +
      '<path d="M40 66 q26 14 52 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M54 86 l24 24 M78 86 l-24 24" stroke="#ffb703" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M18 112 l-10 12 M114 112 l10 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    inconnue: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Grande Inconnue : une créature en forme de lettre x">' +
      '<path d="M22 22 L110 110 M110 22 L22 110" stroke="#fff" stroke-width="30" stroke-linecap="round"/><path d="M22 22 L110 110 M110 22 L22 110" stroke="#8338ec" stroke-width="24" stroke-linecap="round"/>' +
      '<circle cx="66" cy="66" r="22" fill="#ffb703" stroke="#fff" stroke-width="3"/><circle cx="58" cy="62" r="5" fill="#22223b"/><circle cx="74" cy="62" r="5" fill="#22223b"/>' +
      '<path d="M58 76 q8 6 16 0" fill="none" stroke="#22223b" stroke-width="3" stroke-linecap="round"/><text x="66" y="128" text-anchor="middle" font-weight="900" font-size="14" fill="#fff">? = ?</text></svg>',
    cyclope: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Cyclope des Données : un diagramme circulaire avec un seul œil">' +
      '<circle cx="66" cy="70" r="54" fill="#d6336c" stroke="#fff" stroke-width="3"/><path d="M66 70 L66 16 A54 54 0 0 1 117 54 Z" fill="#ffb703" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M66 70 L117 54 A54 54 0 0 1 96 115 Z" fill="#8338ec" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="58" cy="66" r="20" fill="#fff"/><circle cx="62" cy="68" r="9" fill="#22223b"/>' +
      '<path d="M44 100 q14 8 28 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M14 70 L0 60 M118 90 L132 98" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    courbe: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Courbe Folle : une courbe qui ondule, avec des yeux">' +
      '<path d="M8 120 H126 M12 124 V8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M14 100 C 34 30, 54 30, 66 70 S 98 120, 118 34" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="M14 100 C 34 30, 54 30, 66 70 S 98 120, 118 34" fill="none" stroke="#d6336c" stroke-width="16" stroke-linecap="round"/><circle cx="112" cy="30" r="7" fill="#fff"/><circle cx="124" cy="36" r="7" fill="#fff"/>' +
      '<circle cx="113" cy="31" r="3.5" fill="#22223b"/><circle cx="125" cy="37" r="3.5" fill="#22223b"/><circle cx="40" cy="52" r="4" fill="#ffb703"/><circle cx="92" cy="96" r="4" fill="#ffb703"/></svg>',
    gardien: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Gardien du Grand Carreau : un grand carré quadrillé couronné">' +
      '<path d="M34 22 l10 -16 10 12 12 -14 12 14 10 -12 10 16z" fill="#ffb703" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><rect x="16" y="24" width="100" height="100" rx="10" fill="#fffaf3" stroke="#fff" stroke-width="3"/>' +
      '<path d="M16 49 H116 M16 74 H116 M16 99 H116 M41 24 V124 M66 24 V124 M91 24 V124" stroke="#3a5bd9" stroke-width="1.4" opacity=".45"/><path d="M30 24 V124" stroke="#d64a5c" stroke-width="3"/>' +
      '<circle cx="54" cy="62" r="10" fill="#22223b"/><circle cx="84" cy="62" r="10" fill="#22223b"/><circle cx="57" cy="59" r="3.5" fill="#fff"/><circle cx="87" cy="59" r="3.5" fill="#fff"/>' +
      '<path d="M50 96 q19 -12 38 0" fill="none" stroke="#22223b" stroke-width="4" stroke-linecap="round"/><path d="M16 80 L2 66 M116 80 L130 66" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const REGIONS_CARTE = [ // même carte pour la 4e et la 3e (dessin)
    { id: 'nombres', nom: 'Archipel des Nombres', c: '#3a5bd9', fond: '#e8eefb', x: 44, y: 40, ile: 'M58 86 c -6 -30 34 -52 70 -40 c 34 -16 66 6 62 34 c 22 18 6 54 -26 52 c -18 22 -66 20 -78 -4 c -26 -2 -38 -28 -28 -42z' },
    { id: 'geometrie', nom: 'Ruines de la Géométrie', c: '#14866d', fond: '#e2f3e9', x: 222, y: 142, ile: 'M232 150 c 4 -30 48 -40 72 -22 c 30 -6 50 22 38 46 c 16 22 -4 52 -34 46 c -20 20 -62 12 -66 -14 c -24 -10 -26 -44 -10 -56z' },
    { id: 'calcul', nom: 'Marais du Calcul', c: '#8338ec', fond: '#f1e8fd', x: 82, y: 254, ile: 'M96 262 c 10 -28 56 -30 74 -10 c 34 -8 56 20 40 44 c 10 26 -20 46 -46 36 c -24 18 -64 4 -64 -22 c -20 -14 -16 -42 -4 -48z' },
    { id: 'donnees', nom: 'Observatoire', c: '#d6336c', fond: '#fbe8ef', x: 40, y: 410, ile: 'M62 418 c 6 -26 50 -34 70 -14 c 30 -4 46 22 32 42 c 8 24 -22 40 -44 30 c -24 14 -60 0 -58 -22 c -16 -12 -12 -32 0 -36z' }
  ];
  /* =====================================================================
     6e · CHAPITRE 1 : NOMBRES ENTIERS ET DÉCIMAUX (rang, décomposition, fractions décimales, demi-droite graduée)
     ===================================================================== */
  // 12 345,678 : espaces fines par milliers, virgule
  const f6 = (x) => { let [e, d] = String(Math.round(Math.abs(x) * 1e6) / 1e6).split('.'); e = e.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (x < 0 ? M : '') + e + (d ? ',' + d : ''); };
  const P10 = (k) => Math.pow(10, k);
  const RANGS_E = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille', 'unités de millions', 'dizaines de millions'];
  const RANGS_D = { '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes' };
  const nomRang = (k) => (k >= 0 ? RANGS_E[k] : RANGS_D[k]);
  const deRang = (k) => (/^[aeiouéu]/.test(nomRang(k)) ? 'd’' : 'de ') + nomRang(k);   // « nombre d’unités », « nombre de dizaines »
  const desRang = (k) => 'des ' + nomRang(k);
  // nombre m / 10^d : chiffre et « nombre de » au rang k (k < 0 : décimales)
  const chiffreRang = (m, d, k) => Math.floor(m / P10(k + d)) % 10;
  const nombreRang = (m, d, k) => Math.floor(m / P10(k + d));
  function s6Rang(dec) {
    let d = 0, m, k;
    if (!dec) { const nc = rnd(4, 7); m = rnd(P10(nc - 1), P10(nc) - 1); if (Math.random() < 0.4) { const z = rnd(1, nc - 2); m = m - chiffreRang(m, 0, z) * P10(z); } k = rnd(1, nc - 1); }
    else { d = rnd(2, 3); m = rnd(P10(d), P10(d + 3) - 1); k = pick([-1, -2, -1, -2].concat(d === 3 ? [-3] : []).concat(m >= P10(d + 1) ? [1, 0] : [0])); }
    const nb = f6(m / P10(d)), chiffre = Math.random() < 0.5, rep = chiffre ? chiffreRang(m, d, k) : nombreRang(m, d, k);
    const corr = [{ m: 'Dans ' + nb + ', le chiffre ' + desRang(k) + ' est ' + chiffreRang(m, d, k) + '.' },
      { m: 'Le nombre ' + deRang(k) + ' est ' + f6(nombreRang(m, d, k)) + ' : on garde tous les chiffres jusqu’à celui ' + desRang(k) + '.' }];
    return fnQ('Dans le nombre <strong>' + nb + '</strong>, quel est le <strong>' + (chiffre ? 'chiffre ' + desRang(k) : 'nombre ' + deRang(k)) + '</strong> ?', Q(rep),
      'Le chiffre ' + desRang(k) + ' est un seul chiffre. Le nombre ' + deRang(k) + ' compte combien il y a ' + (/^[aeiouéu]/.test(nomRang(k)) ? 'd’' : 'de ') + nomRang(k) + ' en tout.', corr, chiffre ? 's6-chiffre' : 's6-nombre', { prefixe: '= ', clavier: '' });
  }
  const ROND = (k) => (k >= 0 ? f6(P10(k)) : f6(1 / P10(-k)));
  // décompositions : entier → nombre ; décimal → nombre ; trou dans une décomposition ; « 13 centaines et 25 unités »
  function s6DecompVersNombre(dec, frac) {
    const d = dec ? rnd(1, 3) : 0; let m; do { m = rnd(P10(d + 1), P10(d + 4) - 1); } while (m % 10 === 0 && d > 0);
    const termes = [], s = String(m);
    for (let i = 0; i < s.length; i++) { const c = +s[i], k = s.length - 1 - i - d; if (!c) continue;
      termes.push(k < 0 && frac ? F(c, f6(P10(-k))) : '(' + c + ' × ' + ROND(k) + ')'); }
    shuffle(termes);
    return fnQ('Quel nombre est égal à : ' + termes.join(' + ') + ' ?', decQ(m / P10(d)), 'On place chaque chiffre à son rang, et on met des 0 aux rangs qui manquent.',
      [{ m: termes.join(' + ') + ' = ' + f6(m / P10(d)) }], frac ? 's6-decomp-frac' : dec ? 's6-decomp-dec' : 's6-decomp', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function s6DecompTrou(dec) {
    const d = dec ? rnd(1, 2) : 0; let m, s; do { m = rnd(P10(d + 3), P10(d + 6) - 1); s = String(m); } while (s.split('').filter((c) => c !== '0').length < 3);
    const idx = s.split('').map((c, i) => (c !== '0' ? i : -1)).filter((i) => i >= 0), cache = pick(idx);
    const termes = idx.map((i) => '(' + (i === cache ? '…' : s[i]) + ' × ' + ROND(s.length - 1 - i - d) + ')');
    return fnQ(f6(m / P10(d)) + ' = ' + termes.join(' + ') + '<br>Quel chiffre faut-il écrire à la place des … ?', Q(+s[cache]), 'Le chiffre cherché est celui du rang ' + desRang(s.length - 1 - cache - d).replace('des ', 'des ') + '.',
      [{ m: 'Le chiffre ' + desRang(s.length - 1 - cache - d) + ' de ' + f6(m / P10(d)) + ' est ' + s[cache] + '.' }], 's6-trou', { prefixe: '… = ', clavier: '' });
  }
  function s6Quantites() { // « 13 centaines et 25 unités », « 35 dixièmes et 12 millièmes »
    const dec = Math.random() < 0.5;
    const [k1, k2] = dec ? pick([[-1, -3], [-2, -3], [0, -1], [0, -2], [-1, -2]]) : pick([[2, 0], [6, 2], [4, 2], [3, 0], [5, 1], [3, 1]]);
    const a = rnd(2, 49), b = rnd(2, k1 - k2 >= 2 ? 99 : 9), v = a * P10(k1) + b * P10(k2);
    return fnQ('Écris en chiffres : <strong>' + a + ' ' + nomRang(k1) + ' et ' + b + ' ' + nomRang(k2) + '</strong>.', decQ(Math.round(v * 1e6) / 1e6), 'On calcule chaque quantité, puis on additionne.',
      [{ m: a + ' ' + nomRang(k1) + ' = ' + f6(a * P10(k1)) + ' et ' + b + ' ' + nomRang(k2) + ' = ' + f6(b * P10(k2)) }, { m: f6(a * P10(k1)) + ' + ' + f6(b * P10(k2)) + ' = ' + f6(v) }], 's6-quantites', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function s6QuiSuisJe() {
    if (Math.random() < 0.5) { let u, t; do { u = rnd(1, 3); t = rnd(1, 8); } while (u + t > 9 || 3 * u > 9 || t === u);
      const n = 3 * u * 1000 + (u + t) * 100 + t * 10 + u;
      return fnQ('Je suis un nombre entier à quatre chiffres.<br>• Mon chiffre des dizaines est ' + t + '.<br>• Mon chiffre des unités est ' + u + '.<br>• Mon chiffre des centaines est la somme des unités et des dizaines.<br>• Mon chiffre des unités de mille est le triple des unités.<br><strong>Qui suis-je ?</strong>',
        Q(n), 'On trouve chaque chiffre, puis on les place du plus grand rang au plus petit.', [{ m: 'Centaines : ' + u + ' + ' + t + ' = ' + (u + t) + ' ; unités de mille : 3 × ' + u + ' = ' + 3 * u }, { m: 'Le nombre est ' + f6(n) + '.' }], 's6-qui', { prefixe: '= ', clavier: '' }); }
    const u = pick([2, 4, 6, 8]), di = u / 2;
    const dz = 2 * u > 9 ? u - 1 : 2 * u, mil = Math.min(9, dz), val = Math.round((di * 100 + dz * 10 + u + di / 10 + 3 / 100 + mil / 1000) * 1000) / 1000;
    return fnQ('Je suis un nombre décimal à six chiffres.<br>• Mon chiffre des unités est ' + u + '.<br>• Mon chiffre des centaines et celui des dixièmes valent la moitié des unités.<br>• Mon chiffre des dizaines et celui des millièmes valent ' + dz + '.<br>• Mon chiffre des centièmes est 3.<br><strong>Qui suis-je ?</strong>',
      decQ(val), 'On remplit le tableau de numération, rang par rang.', [{ m: 'Centaines ' + di + ', dizaines ' + dz + ', unités ' + u + ', dixièmes ' + di + ', centièmes 3, millièmes ' + mil }, { m: 'Le nombre est ' + f6(val) + '.' }], 's6-qui-dec', { prefixe: '= ', clavier: ',', decimal: true });
  }
  // fractions décimales
  function s6FracVersDec() {
    const k = rnd(1, 3), a = pick([rnd(1, 9), rnd(11, 99), rnd(101, 999), rnd(1001, 20000)]);
    return fnQ('Donne l’écriture décimale de ' + F(f6(a), f6(P10(k))) + '.', decQ(a / P10(k)), 'Diviser par ' + f6(P10(k)) + ' : le chiffre des unités de ' + f6(a) + ' devient le chiffre ' + desRang(-k) + '.',
      [{ m: F(f6(a), f6(P10(k))) + ' = ' + f6(a / P10(k)) }], 's6-frac-dec', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function s6DecVersFrac() {
    const k = rnd(1, 3), a = rnd(11, 99999); const x = a / P10(k);
    return fnQ('Complète : <strong>' + f6(x) + ' = </strong>' + F('<span class="trou">?</span>', f6(P10(k))), Q(a), 'Le dénominateur est ' + f6(P10(k)) + ' : on compte en ' + nomRang(-k) + '. ' + f6(x) + ' = ' + f6(a) + ' ' + nomRang(-k) + '.',
      [{ m: f6(x) + ' = ' + F(f6(a), f6(P10(k))) }], 's6-dec-frac', { prefixe: '? = ', clavier: '' });
  }
  function s6SommeFrac() {
    if (Math.random() < 0.35) { const k = rnd(1, 3), a = rnd(12, 999); // « 27 dixièmes »
      return fnQ('Écris en chiffres : <strong>' + a + ' ' + nomRang(-k) + '</strong>.', decQ(a / P10(k)), a + ' ' + nomRang(-k) + ', c’est ' + F(a, f6(P10(k))) + '.', [{ m: a + ' ' + nomRang(-k) + ' = ' + F(a, f6(P10(k))) + ' = ' + f6(a / P10(k)) }], 's6-dixiemes', { prefixe: '= ', clavier: ',', decimal: true }); }
    const e = pick([rnd(1, 9), rnd(10, 99)]), deux = Math.random() < 0.4, k1 = deux ? 1 : rnd(1, 3), c1 = rnd(1, 9), c2 = rnd(1, 9), K = deux ? 2 : k1;
    const num = e * P10(K) + c1 * P10(K - k1) + (deux ? c2 : 0);
    const disp = e + ' + ' + F(c1, f6(P10(k1))) + (deux ? ' + ' + F(c2, '100') : '');
    return fnQ('Écris sous la forme d’une seule fraction : <strong>' + disp + ' = </strong>' + F('<span class="trou">?</span>', f6(P10(K))), Q(num), 'On écrit d’abord le nombre en écriture décimale, puis on compte en ' + nomRang(-K) + '.',
      [{ m: disp + ' = ' + f6(num / P10(K)) + ' = ' + F(f6(num), f6(P10(K))) }], 's6-somme-frac', { prefixe: '? = ', clavier: '' });
  }
  // demi-droite graduée : on lit l'abscisse d'un point
  function demiDroite(v0, pas, lab, p, nom, origine) {
    const X = (i) => 24 + i * 22, val = (i) => Math.round((v0 + i * pas) * 1e6) / 1e6;
    let s = '<svg class="fig dd6" viewBox="0 0 356 74" role="img" aria-label="Demi-droite graduée">';
    s += '<line x1="' + (origine ? X(0) : 6) + '" y1="40" x2="340" y2="40" class="dd-l"/><path d="M340 34 L352 40 L340 46" class="dd-l" fill="none"/>';
    for (let i = 0; i <= 13; i++) s += '<line x1="' + X(i) + '" y1="' + (origine && i === 0 ? 31 : 34) + '" x2="' + X(i) + '" y2="' + (origine && i === 0 ? 49 : 46) + '" class="dd-t"/>';
    lab.forEach((i) => { s += '<text x="' + X(i) + '" y="64" text-anchor="middle" class="dd-n">' + f6(val(i)) + '</text>'; });
    s += '<path d="M' + (X(p) - 5) + ' 35 l10 10 m0 -10 l-10 10" class="dd-p"/><text x="' + X(p) + '" y="22" text-anchor="middle" class="dd-nom">' + nom + '</text>';
    return { svg: s + '</svg>', rep: val(p) };
  }
  function s6DemiDroite(niv) {
    let v0, pas, lab, origine = false, p;
    if (niv === 1) { pas = pick([1, 1, 2, 5, 10, 100]); v0 = 0; origine = true; lab = [0, pick([5, 10])]; }
    else if (niv === 2) { pas = pick([10, 20, 50, 100, 250, 500, 1000]); v0 = pas * rnd(2, 40); lab = [rnd(1, 3)]; lab.push(lab[0] + pick([4, 5])); }
    else { pas = pick([0.1, 0.1, 0.01, 0.5, 0.2]); const base = pas === 0.01 ? rnd(10, 200) / 10 : rnd(0, 30); v0 = Math.round((base - rnd(1, 3) * pas) * 100) / 100; if (v0 < 0) v0 = 0; const i0 = Math.round((base - v0) / pas); lab = [i0, i0 + (pas === 0.01 ? 10 : pas === 0.5 ? 2 : pas === 0.2 ? 5 : 10)]; if (lab[1] > 13) lab[1] = i0 + 5; }
    do { p = rnd(1, 13); } while (lab.includes(p) || (niv === 1 && p === 0));
    const nom = pick(['A', 'B', 'C', 'D', 'E', 'M', 'N', 'P', 'R', 'T']), d = demiDroite(v0, pas, lab, p, nom, origine);
    const ecart = Math.round(((v0 + lab[1] * pas) - (v0 + lab[0] * pas)) * 1e6) / 1e6, nbInt = lab[1] - lab[0];
    return fnQ('Quelle est l’<strong>abscisse</strong> du point ' + nom + ' ?</p>' + d.svg + '<p class="txt">', decQ(d.rep),
      'On cherche d’abord ce que vaut <strong>un</strong> petit intervalle (la graduation), puis on compte les intervalles.',
      [{ m: 'Entre ' + f6(v0 + lab[0] * pas) + ' et ' + f6(v0 + lab[1] * pas) + ', il y a ' + nbInt + ' intervalles : ' + f6(ecart) + ' ÷ ' + nbInt + ' = ' + f6(pas) }, { m: 'Le point ' + nom + ' a pour abscisse ' + f6(d.rep) + ' : on note ' + nom + '(' + f6(d.rep) + ').' }],
      's6-dd' + niv, { prefixe: nom + ' ( ', suffixe: ')', clavier: ',', decimal: true });
  }
  const S6 = {
    rangE: () => s6Rang(false), rangD: () => s6Rang(true), decompE: () => s6DecompVersNombre(false), decompD: () => s6DecompVersNombre(true, false), decompF: () => s6DecompVersNombre(true, true),
    trouE: () => s6DecompTrou(false), trouD: () => s6DecompTrou(true), quant: s6Quantites, qui: s6QuiSuisJe, fracDec: s6FracVersDec, decFrac: s6DecVersFrac, somme: s6SommeFrac,
    dd1: () => s6DemiDroite(1), dd2: () => s6DemiDroite(2), dd3: () => s6DemiDroite(3)
  };
  THEMES.push({
    id: 'nombres-6e', classes: ['6e'], domaine: 'Nombres entiers et décimaux', titre: 'Nombres entiers et décimaux',
    resume: 'Rang des chiffres, décompositions, fractions décimales, demi-droite graduée.', consigne: 'Nombres entiers et décimaux', clavier: ',',
    niveaux: [
      { nom: 'Les nombres entiers', gen: () => pick([S6.rangE, S6.rangE, S6.decompE, S6.trouE, S6.dd1])() },
      { nom: 'Les nombres décimaux', gen: () => pick([S6.rangD, S6.decompD, S6.fracDec, S6.decFrac, S6.quant, S6.dd2])() },
      { nom: 'Fractions décimales et défis', gen: () => pick([S6.decompF, S6.trouD, S6.somme, S6.qui, S6.dd3, S6.quant])() }
    ]
  });
  THEMES.find((t) => t.id === 'nombres-6e').cours = { base: p('Chaque chiffre a une valeur qui dépend de son <b>rang</b>. Dans 7 524 : le <b>chiffre</b> des centaines est 5, le <b>nombre</b> de centaines est 75.') +
      p('Rangs : … centaines · dizaines · unités <b>,</b> dixièmes · centièmes · millièmes'),
    niv: { 1: ex('405 802 = (4 × 100 000) + (5 × 1 000) + (8 × 100) + (2 × 1)'),
      2: p('Une <b>fraction décimale</b> a pour dénominateur 10, 100, 1 000…') + ex(F(259, 100) + ' = 2,59 &nbsp; 27 dixièmes = 2,7'),
      3: p('Demi-droite graduée : on calcule la valeur d’<b>une</b> graduation, puis on compte les graduations.') + ex(F(76, 10) + ' = 7 + ' + F(6, 10)) } };

  // Île du Départ (révisions de CM2, très faciles) : lire un nombre, comparer, compléter une suite
  const U19 = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const DIZ6 = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
  function l99(n) {
    if (n < 20) return U19[n];
    const d = Math.floor(n / 10), u = n % 10;
    if (d === 7) return 'soixante' + (u === 1 ? ' et ' : '-') + U19[10 + u];
    if (d === 9) return 'quatre-vingt-' + U19[10 + u];
    if (d === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + U19[u];
    return DIZ6[d] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + U19[u]);
  }
  function l999(n) { const c = Math.floor(n / 100), r = n % 100; let s = c === 0 ? '' : c === 1 ? 'cent' : U19[c] + (r === 0 ? ' cents' : ' cent'); if (r) s += (s ? ' ' : '') + l99(r); return s; }
  function enLettres(n) { // orthographe traditionnelle : deux cents, quatre-vingts, deux mille trois
    if (n === 0) return 'zéro';
    const m = Math.floor(n / 1000), r = n % 1000;
    const sm = m === 0 ? '' : m === 1 ? 'mille' : l999(m).replace(/(cent|vingt)s$/, '$1') + ' mille';
    return (sm + (r ? (sm ? ' ' : '') + l999(r) : '')).trim();
  }
  function depLettres() {
    const n = pick([rnd(21, 99), rnd(101, 999), rnd(1001, 9999), rnd(10001, 99999), 70 + rnd(0, 29)]);
    return fnQ('Écris ce nombre en chiffres : <strong>' + enLettres(n) + '</strong>', Q(n), 'On lit le nombre par classes : d’abord les mille, puis le reste.', [{ m: enLettres(n) + ' = ' + f6(n) }], 'dep-lettres', { prefixe: '= ', clavier: '' });
  }
  function depComparer() {
    let a, b; const t = rnd(1, 3);
    if (t === 1) { a = rnd(100, 9999); b = Math.random() < 0.15 ? a : a + pick([-1, 1]) * pick([1, 10, 100, 9, 90]); }
    else if (t === 2) { const s = String(rnd(1000, 9999)).split(''); a = +s.join(''); [s[1], s[2]] = [s[2], s[1]]; b = +s.join(''); if (a === b) b += 10; }
    else { a = rnd(10, 999); b = rnd(10, 999); }
    const r = a < b ? 0 : a > b ? 1 : 2;
    return Object.assign(fnQcm('dep-comparer', 'Compare ces deux nombres : <strong>' + f6(a) + ' … ' + f6(b) + '</strong>', ['&lt;', '&gt;', '='], r,
      'On compare d’abord le nombre de chiffres, puis les chiffres de gauche à droite.', [{ m: f6(a) + ' ' + ['&lt;', '&gt;', '='][r] + ' ' + f6(b) }], 'Choisis le bon signe :'));
  }
  function depSuite() {
    const pas = pick([2, 5, 10, 25, 50, 100, 1000]), desc = Math.random() < 0.3, s0 = pas * rnd(desc ? 6 : 0, desc ? 20 : 12) + (pas >= 10 ? rnd(0, 9) : 0);
    const T = [0, 1, 2, 3].map((i) => s0 + (desc ? -i : i) * pas), rep = s0 + (desc ? -4 : 4) * pas;
    return fnQ('Complète la suite : <strong>' + T.map(f6).join(' ; ') + ' ; …</strong>', Q(rep), 'On regarde de combien on ' + (desc ? 'enlève' : 'ajoute') + ' à chaque fois.', [{ m: 'On ' + (desc ? 'enlève ' : 'ajoute ') + f6(pas) + ' à chaque fois : ' + f6(T[3]) + (desc ? ' − ' : ' + ') + f6(pas) + ' = ' + f6(rep) }], 'dep-suite', { prefixe: '= ', clavier: '' });
  }
  const BOSS_6E = {
    gobe: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Gobe-Chiffres : une boule bleue avec une grande bouche pleine de chiffres">' +
      '<circle cx="66" cy="70" r="54" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><path d="M30 78 q36 46 72 0 z" fill="#22223b" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<text x="50" y="96" font-weight="900" font-size="16" fill="#ffb703">3</text><text x="62" y="102" font-weight="900" font-size="16" fill="#fff">7</text><text x="74" y="96" font-weight="900" font-size="16" fill="#9be3bd">0</text>' +
      '<circle cx="48" cy="48" r="12" fill="#fff"/><circle cx="84" cy="48" r="12" fill="#fff"/><circle cx="51" cy="50" r="5.5" fill="#22223b"/><circle cx="81" cy="50" r="5.5" fill="#22223b"/>' +
      '<path d="M36 30 l10 6 M96 30 l-10 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M14 74 L2 62 M118 74 L130 62" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  /* =====================================================================
     6e · CHAPITRE 2 : OBJETS GÉOMÉTRIQUES (île 2) ; PERPENDICULAIRES ET PARALLÈLES (île 4)
     ===================================================================== */
  const LETTRES_G = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'U'];
  const nomsG = (n) => shuffle(LETTRES_G.slice()).slice(0, n);
  const svgG = (w, h, corps, label) => '<svg class="fig geo6" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (label || 'Figure') + '">' + corps + '</svg>';
  const croix6 = (x, y) => '<path d="M' + (x - 4) + ' ' + (y - 4) + ' l8 8 m0 -8 l-8 8" class="g6-croix"/>';
  const etiq = (x, y, t, dx, dy) => '<text x="' + (x + (dx || 0)) + '" y="' + (y + (dy == null ? -9 : dy)) + '" text-anchor="middle" class="g6-nom">' + t + '</text>';
  // droite passant par P de direction u, coupée au cadre
  function coupe6(P, u, x0, y0, x1, y1) {
    let tmin = -1e9, tmax = 1e9;
    [[u[0], P[0], x0, x1], [u[1], P[1], y0, y1]].forEach(([d, p, a, b]) => { if (Math.abs(d) < 1e-9) return; const t1 = (a - p) / d, t2 = (b - p) / d; tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2)); });
    return [[P[0] + tmin * u[0], P[1] + tmin * u[1]], [P[0] + tmax * u[0], P[1] + tmax * u[1]]];
  }
  const ligne6 = (A, B, cls) => '<line x1="' + A[0].toFixed(1) + '" y1="' + A[1].toFixed(1) + '" x2="' + B[0].toFixed(1) + '" y2="' + B[1].toFixed(1) + '" class="' + cls + '"/>';
  const angleDroit = (I, u, v, s) => { s = s || 10; const a = [I[0] + u[0] * s, I[1] + u[1] * s], b = [I[0] + (u[0] + v[0]) * s, I[1] + (u[1] + v[1]) * s], c = [I[0] + v[0] * s, I[1] + v[1] * s];
    return '<path d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' L' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + '" class="g6-code"/>'; };
  const unit6 = (deg) => [Math.cos(deg * Math.PI / 180), -Math.sin(deg * Math.PI / 180)];
  // Une droite avec des points (abscisses t sur la droite) : ensembles désignés par [XY], [XY), (XY)
  const ensemble6 = (type, a, b) => (type === 'seg' ? [Math.min(a, b), Math.max(a, b)] : type === 'dd' ? (b > a ? [a, Infinity] : [-Infinity, a]) : [-Infinity, Infinity]);
  const memeEns = (e, f) => e[0] === f[0] && e[1] === f[1];
  const notation = (type, X, Y) => (type === 'seg' ? '[' + X + Y + ']' : type === 'dd' ? '[' + X + Y + ')' : '(' + X + Y + ')');
  function figureLigne(noms, ts, gras, deg) {
    const W = 320, H = 90, u = unit6(deg), C = [160, 50], P = (t) => [C[0] + t * u[0], C[1] + t * u[1]];
    const [E0, E1] = coupe6(C, u, 12, 12, W - 12, H - 6);
    let s = ligne6(E0, E1, 'g6-fin');
    if (gras) { const [a, b] = gras; const A = a === -Infinity ? (u[0] > 0 ? E0 : E1) : P(a), B = b === Infinity ? (u[0] > 0 ? E1 : E0) : P(b); s += ligne6(A, B, 'g6-gras'); }
    noms.forEach((n, i) => { const p = P(ts[i]); s += '<line x1="' + p[0] + '" y1="' + (p[1] - 6) + '" x2="' + p[0] + '" y2="' + (p[1] + 6) + '" class="g6-trait"/>' + etiq(p[0], p[1], n, 0, -11); });
    return svgG(W, H, s, 'Une droite et des points');
  }
  function geoNommer() { // la partie en gras : segment, demi-droite ou droite ?
    const n = rnd(3, 4), noms = nomsG(n), ts = [-110, -40, 30, 100].slice(0, n).map((t, i) => t + (n === 3 ? 20 * i : 0));
    const type = pick(['seg', 'seg', 'dd', 'dd', 'dr']); let i, j; do { i = rnd(0, n - 1); j = rnd(0, n - 1); } while (i === j);
    const vrai = ensemble6(type, ts[i], ts[j]);
    const tous = []; ['seg', 'dd', 'dr'].forEach((ty) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) tous.push({ nom: notation(ty, noms[a], noms[b]), e: ensemble6(ty, ts[a], ts[b]) }); });
    const bons = tous.filter((x) => memeEns(x.e, vrai)), faux = shuffle(tous.filter((x) => !memeEns(x.e, vrai)));
    const bon = pick(bons).nom, autres = [];
    faux.forEach((x) => { if (autres.length < 3 && !autres.includes(x.nom) && (autres.length < 2 ? x.nom.slice(1, 3) === bon.slice(1, 3) || x.nom.slice(1, 3) === bon[2] + bon[1] : true)) autres.push(x.nom); });
    faux.forEach((x) => { if (autres.length < 3 && !autres.includes(x.nom)) autres.push(x.nom); });
    const def = { seg: 'un segment : il s’arrête aux deux points (crochets des deux côtés).', dd: 'une demi-droite : elle part d’un point (son origine, crochet) et continue sans fin de l’autre côté (parenthèse).', dr: 'une droite : elle continue sans fin des deux côtés (parenthèses).' }[type];
    return qcmUniq('g6-nommer', 'Comment peut-on nommer la partie tracée en <strong>gras</strong> ?</p>' + figureLigne(noms, ts, vrai, rnd(-12, 12)) + '<p class="txt">', bon, autres,
      'Segment [AB] : limité par deux points. Demi-droite [AB) : commence en A et passe par B. Droite (AB) : sans fin des deux côtés.', [{ m: 'La partie en gras est ' + def }, { m: 'On peut l’écrire ' + bons.map((x) => x.nom).slice(0, 3).join(' ou ') + '.' }], 'Choisis :');
  }
  function geoAppartient() {
    if (Math.random() < 0.55) { // points sur une même droite
      const n = 3, noms = nomsG(n), ts = [-100, 0, 100].map((t) => t + rnd(-15, 15));
      const type = pick(['seg', 'dd', 'dr', 'seg', 'dd']); let x, a, b; do { x = rnd(0, 2); a = rnd(0, 2); b = rnd(0, 2); } while (a === b);
      const e = ensemble6(type, ts[a], ts[b]), dans = ts[x] >= e[0] && ts[x] <= e[1], obj = notation(type, noms[a], noms[b]);
      return qcmUniq('g6-appartient', 'Complète avec ∈ ou ∉ : <strong>' + noms[x] + ' … ' + obj + '</strong></p>' + figureLigne(noms, ts, null, rnd(-8, 8)) + '<p class="txt">', dans ? '∈' : '∉', [dans ? '∉' : '∈'],
        '∈ veut dire « appartient à » : le point est sur l’objet. ∉ veut dire « n’appartient pas à ».', [{ m: obj + ' est ' + { seg: 'le segment', dd: 'la demi-droite', dr: 'la droite' }[type] + ' ; ' + noms[x] + (dans ? ' est dessus : ' + noms[x] + ' ∈ ' + obj : ' n’est pas dessus : ' + noms[x] + ' ∉ ' + obj) }], 'Choisis le bon signe :');
    }
    // deux droites qui se coupent en I
    const [I, A, B, C, D] = nomsG(5), a1 = rnd(10, 35), a2 = a1 + rnd(55, 110), u = unit6(a1), v = unit6(a2), O = [160, 95];
    const pts = { [I]: [0, 0], [A]: [1, -rnd(70, 110)], [B]: [1, rnd(70, 110)], [C]: [2, -rnd(50, 80)], [D]: [2, rnd(50, 80)] }; // [droite, t]
    const pos = (k) => { const [l, t] = pts[k]; const w = l === 2 ? v : u; return [O[0] + t * w[0], O[1] + t * w[1]]; };
    const [E0, E1] = coupe6(O, u, 10, 10, 310, 180), [F0, F1] = coupe6(O, v, 10, 10, 310, 180);
    let s = ligne6(E0, E1, 'g6-fin') + ligne6(F0, F1, 'g6-fin');
    Object.keys(pts).forEach((k) => { const p = pos(k); s += croix6(p[0], p[1]) + etiq(p[0], p[1], k, 10, -6); });
    const sur = (k, l) => k === I || pts[k][0] === l;
    const objets = [[A, B, 1], [B, A, 1], [A, I, 1], [I, B, 1], [C, D, 2], [D, C, 2], [I, C, 2], [C, I, 2], [A, B, 1]];
    const [X, Y, l] = pick(objets), type = pick(['seg', 'dd', 'dr']), x = pick([I, A, B, C, D].filter((k) => k !== X && k !== Y));
    const tX = pts[X][1], tY = pts[Y][1], e = ensemble6(type, tX, tY), dans = sur(x, l) && (x === I ? 0 : pts[x][1]) >= e[0] && (x === I ? 0 : pts[x][1]) <= e[1];
    const obj = notation(type, X, Y);
    return qcmUniq('g6-appartient2', 'Complète avec ∈ ou ∉ : <strong>' + x + ' … ' + obj + '</strong></p>' + svgG(320, 190, s, 'Deux droites sécantes') + '<p class="txt">', dans ? '∈' : '∉', [dans ? '∉' : '∈'],
      'On repère l’objet ' + obj + ' sur la figure, puis on regarde si le point ' + x + ' est dessus.', [{ m: dans ? x + ' est sur ' + obj + ' : ' + x + ' ∈ ' + obj : x + ' n’est pas sur ' + obj + ' : ' + x + ' ∉ ' + obj }], 'Choisis le bon signe :');
  }
  function geoIntersection() {
    const [I, A, B, C, D, E] = nomsG(6), a1 = rnd(5, 30), a2 = a1 + rnd(60, 110), u = unit6(a1), v = unit6(a2), O = [150 + rnd(-20, 20), 95];
    const sur = (w, t) => [O[0] + t * w[0], O[1] + t * w[1]]; // un seul paramètre t : le point est exactement sur la droite
    const P = { [I]: O, [A]: sur(u, -rnd(80, 110)), [B]: sur(u, rnd(70, 100)), [C]: sur(v, -rnd(55, 75)), [D]: sur(v, rnd(50, 70)) };
    // E : hors des deux droites (au moins 18 px de chacune)
    const dist = (M, w) => Math.abs((M[0] - O[0]) * w[1] - (M[1] - O[1]) * w[0]);
    let Ep; do { Ep = [rnd(30, 290), rnd(25, 170)]; } while (dist(Ep, u) < 18 || dist(Ep, v) < 18 || Object.values(P).some((M) => Math.hypot(M[0] - Ep[0], M[1] - Ep[1]) < 30));
    P[E] = Ep;
    const [E0, E1] = coupe6(O, u, 10, 10, 310, 180), [F0, F1] = coupe6(O, v, 10, 10, 310, 180);
    let s = ligne6(E0, E1, 'g6-fin') + ligne6(F0, F1, 'g6-fin');
    Object.keys(P).forEach((k) => { s += croix6(P[k][0], P[k][1]) + etiq(P[k][0], P[k][1], k, 10, -6); });
    const fig = '</p>' + svgG(320, 190, s, 'Deux droites et des points') + '<p class="txt">';
    if (Math.random() < 0.5) return qcmUniq('g6-intersection', 'Quel est le <strong>point d’intersection</strong> des droites (' + A + B + ') et (' + C + D + ') ?' + fig, I, [E, A, D],
      'Le point d’intersection de deux droites est le point commun aux deux droites.', [{ m: I + ' est à la fois sur (' + A + B + ') et sur (' + C + D + ') : c’est leur point d’intersection.' }], 'Choisis :');
    const cas = rnd(1, 3), trio = cas === 1 ? [A, I, B] : cas === 2 ? [C, D, I] : pick([[A, I, C], [A, E, B], [C, I, B]]), ali = cas <= 2;
    return qcmUniq('g6-alignes', 'Les points <strong>' + shuffle(trio.slice()).join(', ') + '</strong> sont-ils alignés ?' + fig, ali ? 'Oui' : 'Non', [ali ? 'Non' : 'Oui'],
      'Des points sont alignés lorsqu’ils appartiennent à la même droite.', [{ m: ali ? 'Ils sont tous sur la même droite : ils sont alignés.' : 'Il n’existe pas de droite qui passe par les trois points : ils ne sont pas alignés.' }], 'Ta réponse :');
  }
  const VOCAB_G = [
    ['Une portion de droite limitée par <strong>deux points</strong> est…', 'un segment', ['une demi-droite', 'une droite', 'un point']],
    ['Une portion de droite limitée par <strong>un seul point</strong> est…', 'une demi-droite', ['un segment', 'une droite', 'un cercle']],
    ['Le nom d’une <strong>droite</strong> s’écrit…', 'entre parenthèses : (AB)', ['entre crochets : [AB]', 'avec un crochet et une parenthèse : [AB)', 'sans rien : AB']],
    ['Le nom d’un <strong>segment</strong> s’écrit…', 'entre crochets : [AB]', ['entre parenthèses : (AB)', 'avec un crochet et une parenthèse : [AB)', 'sans rien : AB']],
    ['Par deux points distincts, il passe…', 'une seule droite', ['deux droites', 'aucune droite', 'une infinité de droites']],
    ['Les deux points qui limitent un segment s’appellent…', 'ses extrémités', ['ses origines', 'ses milieux', 'ses sommets']],
    ['Le point où commence une demi-droite s’appelle…', 'son origine', ['son extrémité', 'son milieu', 'son sommet']],
    ['Que signifie le symbole <strong>∈</strong> ?', 'appartient à', ['n’appartient pas à', 'est parallèle à', 'est perpendiculaire à']],
    ['Des points sont <strong>alignés</strong> lorsque…', 'ils appartiennent à une même droite', ['ils sont à la même distance', 'ils ont la même lettre', 'ils forment un triangle']],
    ['Une droite a-t-elle une longueur ?', 'Non : elle se prolonge sans fin', ['Oui : elle mesure 10 cm', 'Oui : la distance entre ses deux points', 'Seulement si elle est tracée en rouge']],
    ['Le point commun à deux droites s’appelle…', 'leur point d’intersection', ['leur origine', 'leur milieu', 'leur extrémité']]
  ];
  const geoVocab = () => { const [e, b, a] = pick(VOCAB_G); return qcmUniq('g6-vocab', e, b, a, 'Revois le tableau du cours : point, droite, segment, demi-droite.', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); };

  // île 4 : droites sécantes, parallèles, perpendiculaires
  function deuxDroites(nat) { // renvoie le dessin de (d) et (d')
    const a = rnd(-25, 25), u = unit6(a); let s, b;
    if (nat === 'para') { const n = unit6(a + 90), O1 = [160 - 45 * n[0], 95 - 45 * n[1]], O2 = [160 + 45 * n[0], 95 + 45 * n[1]];
      const [A0, A1] = coupe6(O1, u, 20, 15, 300, 175), [B0, B1] = coupe6(O2, u, 20, 15, 300, 175);
      s = ligne6(A0, A1, 'g6-noir') + ligne6(B0, B1, 'g6-noir') + '<text x="' + (A1[0] - 4) + '" y="' + (A1[1] - 6) + '" text-anchor="end" class="g6-nomd">(d)</text><text x="' + (B1[0] - 4) + '" y="' + (B1[1] - 6) + '" text-anchor="end" class="g6-nomd">(d’)</text>'; }
    else { b = nat === 'perp' ? a + 90 : a + pick([rnd(30, 60), rnd(120, 150)]); const v = unit6(b), O = [160 + rnd(-30, 30), 95];
      const [A0, A1] = coupe6(O, u, 20, 15, 300, 175), [B0, B1] = coupe6(O, v, 20, 15, 300, 175);
      s = ligne6(A0, A1, 'g6-noir') + ligne6(B0, B1, 'g6-noir') + (nat === 'perp' ? angleDroit(O, u, v, 12) : '') +
        '<text x="' + (A1[0] - 4) + '" y="' + (A1[1] - 6) + '" text-anchor="end" class="g6-nomd">(d)</text><text x="' + (B0[1] < B1[1] ? B0[0] + 6 : B1[0] + 6) + '" y="' + (Math.min(B0[1], B1[1]) + 14) + '" class="g6-nomd">(d’)</text>'; }
    return svgG(320, 190, s, 'Deux droites');
  }
  function perpNature() {
    const nat = pick(['para', 'perp', 'sec']);
    const rep = { para: 'parallèles', perp: 'perpendiculaires', sec: 'sécantes (non perpendiculaires)' }[nat];
    return qcmUniq('p6-nature', 'Les droites (d) et (d’) sont…</p>' + deuxDroites(nat) + '<p class="txt">', rep, ['parallèles', 'perpendiculaires', 'sécantes (non perpendiculaires)'].filter((x) => x !== rep),
      'Sécantes : elles ont un point d’intersection. Perpendiculaires : sécantes en formant un angle droit (codé par un petit carré). Parallèles : elles ne sont pas sécantes.',
      [{ m: { para: 'Elles ne se coupent pas : elles sont parallèles, on note (d) // (d’).', perp: 'Elles se coupent en formant un angle droit (le codage) : elles sont perpendiculaires, on note (d) ⊥ (d’).', sec: 'Elles se coupent, mais sans angle droit codé : elles sont sécantes.' }[nat] }], 'Choisis :');
  }
  function perpNotation() {
    const t = rnd(1, 3);
    if (t === 1) { const nat = pick(['para', 'perp']); return qcmUniq('p6-notation', 'Quelle phrase est vraie pour cette figure ?</p>' + deuxDroites(nat) + '<p class="txt">', nat === 'para' ? '(d) // (d’)' : '(d) ⊥ (d’)', [nat === 'para' ? '(d) ⊥ (d’)' : '(d) // (d’)', '(d) ∈ (d’)', '(d) = (d’)'],
      '// se lit « est parallèle à » ; ⊥ se lit « est perpendiculaire à ».', [{ m: nat === 'para' ? 'Les droites sont parallèles : (d) // (d’).' : 'Les droites sont perpendiculaires : (d) ⊥ (d’).' }], 'Choisis :'); }
    const [x, y] = pick([['d', 'd’'], ['AB', 'CD'], ['d₁', 'd₂'], ['EF', 'GH']]), perp = Math.random() < 0.5;
    if (t === 2) return qcmUniq('p6-notation', 'Écris avec un symbole : « les droites (' + x + ') et (' + y + ') sont ' + (perp ? 'perpendiculaires' : 'parallèles') + ' ».', '(' + x + ') ' + (perp ? '⊥' : '//') + ' (' + y + ')', ['(' + x + ') ' + (perp ? '//' : '⊥') + ' (' + y + ')', '(' + x + ') ∈ (' + y + ')', '[' + x + '] ' + (perp ? '⊥' : '//') + ' [' + y + ']'],
      '// : « est parallèle à ». ⊥ : « est perpendiculaire à ». Une droite s’écrit entre parenthèses.', [{ m: '(' + x + ') ' + (perp ? '⊥' : '//') + ' (' + y + ')' }], 'Choisis :');
    return qcmUniq('p6-notation', 'Que signifie <strong>(' + x + ') ' + (perp ? '⊥' : '//') + ' (' + y + ')</strong> ?', 'Les droites (' + x + ') et (' + y + ') sont ' + (perp ? 'perpendiculaires' : 'parallèles') + '.', ['Les droites (' + x + ') et (' + y + ') sont ' + (perp ? 'parallèles' : 'perpendiculaires') + '.', 'Le point ' + x[0] + ' appartient à (' + y + ').', 'Les droites (' + x + ') et (' + y + ') sont sécantes sans angle droit.'],
      '// : « est parallèle à ». ⊥ : « est perpendiculaire à ».', [{ m: (perp ? '⊥' : '//') + ' se lit « est ' + (perp ? 'perpendiculaire' : 'parallèle') + ' à ».' }], 'Choisis :');
  }
  const PROPS = ['Si deux droites sont perpendiculaires à une même droite, alors elles sont parallèles entre elles.',
    'Si deux droites sont parallèles, alors toute droite perpendiculaire à l’une est perpendiculaire à l’autre.',
    'Si deux droites sont parallèles à une même droite, alors elles sont parallèles entre elles.'];
  function perpProprietes() {
    const cas = rnd(0, 2), [a, b, c] = shuffle(['d₁', 'd₂', 'd₃', 'd₄']).slice(0, 3);
    // figure : (a) et (b) presque horizontales, (c) qui les coupe
    const ang = rnd(-6, 6), u = unit6(ang), n = unit6(ang + 90), w = cas === 1 ? n : n;
    const O1 = [160 - 40 * n[0], 95 - 40 * n[1]], O2 = [160 + 40 * n[0], 95 + 40 * n[1]];
    let s = '', donnees, concl, vrai;
    const [A0, A1] = coupe6(O1, u, 15, 15, 305, 178), [B0, B1] = coupe6(O2, u, 15, 15, 305, 178);
    s += ligne6(A0, A1, 'g6-noir') + ligne6(B0, B1, 'g6-noir') + '<text x="' + (A1[0] - 2) + '" y="' + (A1[1] - 6) + '" text-anchor="end" class="g6-nomd">(' + a + ')</text><text x="' + (B1[0] - 2) + '" y="' + (B1[1] - 6) + '" text-anchor="end" class="g6-nomd">(' + b + ')</text>';
    if (cas !== 2) { const C = [130, 95], [C0, C1] = coupe6(C, w, 15, 8, 305, 182); s += ligne6(C0, C1, 'g6-noir') + '<text x="' + (C0[0] + 8) + '" y="' + (C0[1] + 12) + '" class="g6-nomd">(' + c + ')</text>';
      const inter = (O) => { const t = ((C[0] - O[0]) * u[0] + (C[1] - O[1]) * u[1]); return [O[0] + t * u[0], O[1] + t * u[1]]; };
      s += angleDroit(inter(O2), u, n, 11) + (cas === 0 ? angleDroit(inter(O1), u, n, 11) : ''); }
    else { const [D0, D1] = coupe6([160 + 80 * n[0], 95 + 80 * n[1]], u, 15, 15, 305, 178); s += ligne6(D0, D1, 'g6-noir') + '<text x="' + (D1[0] - 2) + '" y="' + (D1[1] - 6) + '" text-anchor="end" class="g6-nomd">(' + c + ')</text>'; }
    if (cas === 0) { donnees = 'On sait que (' + a + ') ⊥ (' + c + ') et (' + b + ') ⊥ (' + c + ').'; concl = '(' + a + ') // (' + b + ')'; }
    else if (cas === 1) { donnees = 'On sait que (' + a + ') // (' + b + ') et (' + c + ') ⊥ (' + b + ').'; concl = '(' + c + ') ⊥ (' + a + ')'; }
    else { donnees = 'On sait que (' + a + ') // (' + c + ') et (' + b + ') // (' + c + ').'; concl = '(' + a + ') // (' + b + ')'; }
    const fig = '</p>' + svgG(320, 190, s, 'Trois droites') + '<p class="txt">';
    const quest = cas === 1 ? 'Que peut-on dire des droites (' + c + ') et (' + a + ') ?' : 'Que peut-on dire des droites (' + a + ') et (' + b + ') ?';
    if (Math.random() < 0.6) {
      const autres = cas === 1 ? ['(' + c + ') // (' + a + ')', 'On ne peut rien dire.', '(' + c + ') ∈ (' + a + ')'] : ['(' + a + ') ⊥ (' + b + ')', 'On ne peut rien dire.', '(' + a + ') ∈ (' + b + ')'];
      return qcmUniq('p6-propriete', donnees + ' ' + quest + fig, concl, autres, 'Raisonnement en 3 étapes : on sait que… ; or (la propriété du cours) ; donc…',
        [{ m: 'On sait que : ' + donnees.replace('On sait que ', '') }, { m: 'Or : ' + PROPS[cas] }, { m: 'Donc : ' + concl + '.' }], 'Choisis la conclusion :');
    }
    return qcmUniq('p6-quelle-prop', donnees + ' Pour démontrer que ' + concl + ', quelle propriété utilise-t-on ?' + fig, PROPS[cas], PROPS.filter((x, i) => i !== cas).concat(['Si deux droites sont sécantes, alors elles sont perpendiculaires.']),
      'On regarde ce que l’on sait (les données) et ce que l’on veut montrer.', [{ m: 'Données : ' + donnees.replace('On sait que ', '') }, { m: 'Propriété : ' + PROPS[cas] }], 'Choisis la propriété :');
  }
  function perpConstruction() { // quelle figure montre la bonne construction ?
    const para = Math.random() < 0.5, figs = [];
    const une = (genre) => { const a = rnd(-15, 20), u = unit6(a), n = unit6(a + 90), O = [55, 66], t0 = rnd(-10, 10), A = [55 + t0 * u[0] - 40 * n[0], 66 + t0 * u[1] - 40 * n[1]];
      const [D0, D1] = coupe6(O, u, 6, 8, 104, 108); let s = ligne6(D0, D1, 'g6-noir') + '<text x="' + (D1[0] - 2) + '" y="' + (D1[1] + 12 > 106 ? D1[1] - 6 : D1[1] + 12) + '" text-anchor="end" class="g6-petit">(d)</text>';
      let P = A, dir;
      if (para) { dir = genre === 'faux2' ? unit6(a + rnd(18, 30) * pick([1, -1])) : u; if (genre === 'faux1') P = [A[0] - 14 * n[0], A[1] - 14 * n[1]]; }
      else { dir = genre === 'faux2' ? unit6(a + 90 + rnd(20, 30) * pick([1, -1])) : n; if (genre === 'faux1') P = [A[0] + 22 * u[0], A[1] + 22 * u[1]]; }
      const [E0, E1] = coupe6(P, dir, 6, 8, 104, 108); s += ligne6(E0, E1, 'g6-vert');
      if (!para && genre !== 'faux2') { const t = (P[0] - O[0]) * u[0] + (P[1] - O[1]) * u[1], I = [O[0] + t * u[0], O[1] + t * u[1]]; s += angleDroit(I, u, [-n[0], -n[1]], 8); }
      s += croix6(A[0], A[1]) + '<text x="' + (A[0] + 8) + '" y="' + (A[1] - 6) + '" class="g6-petit">A</text>';
      return '<svg class="g6-mini" viewBox="0 0 110 112" role="img" aria-label="Figure">' + s + '</svg>'; };
    const ordre = shuffle(['bon', 'faux1', 'faux2']);
    const html = '<div class="g6-figs">' + ordre.map((g, i) => '<figure>' + une(g) + '<figcaption>Figure ' + (i + 1) + '</figcaption></figure>').join('') + '</div>';
    const bon = 'Figure ' + (ordre.indexOf('bon') + 1);
    const raison = { faux1: 'la droite verte ne passe pas par A', faux2: para ? 'la droite verte n’est pas parallèle à (d)' : 'la droite verte ne forme pas un angle droit avec (d)' };
    return qcmUniq('p6-construction', 'Quelle figure montre la droite ' + (para ? '<strong>parallèle</strong>' : '<strong>perpendiculaire</strong>') + ' à (d) passant par A ?</p>' + html + '<p class="txt">', bon, ['Figure 1', 'Figure 2', 'Figure 3'].filter((x) => x !== bon),
      para ? 'La parallèle à (d) passant par A : on fait glisser l’équerre le long de la règle jusqu’à A.' : 'La perpendiculaire à (d) passant par A : un côté de l’angle droit de l’équerre sur (d), l’autre passe par A.',
      ordre.map((g, i) => ({ m: 'Figure ' + (i + 1) + ' : ' + (g === 'bon' ? 'c’est la bonne construction.' : raison[g] + '.') })), 'Choisis :');
  }
  const BOSS_6E_2 = {
    pieuvre: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Pieuvre des Droites : une pieuvre aux bras droits comme des segments">' +
      '<path d="M30 70 L8 118 M46 80 L36 126 M66 84 L66 128 M86 80 L96 126 M102 70 L124 118" stroke="#14866d" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M8 118 l-4 -4 l8 0 z M124 118 l4 -4 l-8 0 z" fill="#fff"/><ellipse cx="66" cy="52" rx="44" ry="40" fill="#14866d" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="50" cy="48" r="11" fill="#fff"/><circle cx="82" cy="48" r="11" fill="#fff"/><circle cx="52" cy="50" r="5" fill="#22223b"/><circle cx="80" cy="50" r="5" fill="#22223b"/>' +
      '<path d="M52 70 q14 8 28 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><text x="66" y="28" text-anchor="middle" font-weight="900" font-size="13" fill="#ffb703">[AB)</text></svg>',
    equerre: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="L’Équerre Géante : une équerre avec des yeux">' +
      '<path d="M18 14 L18 120 L124 120 Z" fill="#14866d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M36 58 L36 102 L80 102 Z" fill="#22223b" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M18 104 h16 v16" fill="none" stroke="#ffb703" stroke-width="3"/><path d="M24 20 v8 M24 36 v8 M24 52 v8 M24 68 v8 M24 84 v8" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="54" cy="84" r="7" fill="#fff"/><circle cx="68" cy="94" r="5" fill="#fff"/><circle cx="55" cy="85" r="3" fill="#22223b"/><circle cx="68" cy="95" r="2.5" fill="#22223b"/>' +
      '<path d="M124 120 L130 104 M18 14 L6 24" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const G6 = { nommer: geoNommer, appartient: geoAppartient, inter: geoIntersection, vocab: geoVocab, nature: perpNature, notation: perpNotation, props: perpProprietes, constr: perpConstruction };
  THEMES.push({
    id: 'geometrie-6e', classes: ['6e'], domaine: 'Géométrie', titre: 'Droites, segments, parallèles',
    resume: 'Point, droite, segment, demi-droite ; appartenance et alignement ; droites parallèles et perpendiculaires.', consigne: 'Objets géométriques',
    niveaux: [
      { nom: 'Vocabulaire et notations', gen: () => pick([G6.vocab, G6.nommer, G6.nommer, G6.inter])() },
      { nom: 'Appartenance et droites particulières', gen: () => pick([G6.appartient, G6.appartient, G6.nature, G6.notation, G6.inter])() },
      { nom: 'Propriétés et constructions', gen: () => pick([G6.props, G6.props, G6.constr, G6.constr, G6.appartient])() }
    ]
  });
  THEMES.find((t) => t.id === 'geometrie-6e').cours = { base: p('Droite (AB) : sans fin des deux côtés. Segment [AB] : limité par A et B. Demi-droite [AB) : commence en A (origine) et passe par B.') + p('∈ : appartient à ; ∉ : n’appartient pas à. Des points sont alignés s’ils sont sur une même droite.'),
    niv: { 2: p('Sécantes : un point d’intersection. Perpendiculaires (⊥) : sécantes avec un angle droit (codé). Parallèles (//) : pas sécantes.'),
      3: p('Deux droites perpendiculaires à une même droite sont parallèles.') + p('Si deux droites sont parallèles, toute perpendiculaire à l’une est perpendiculaire à l’autre.') + p('Deux droites parallèles à une même droite sont parallèles.') } };
  /* =====================================================================
     6e · CHAPITRE 3 : NOMBRES DÉCIMAUX (île 3 : écritures et rang ; île 7 : comparer, ranger, encadrer, intercaler)
     ===================================================================== */
  const dec6 = (m, d) => f6(m / P10(d));                                // m entier, d chiffres après la virgule
  const tirerDec = (ent, d) => { let m; do { m = rnd(P10(d) * ent[0], P10(d) * ent[1]); } while (m % 10 === 0 && d > 0); return m; };
  const NB_MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
  const UNITES_RANG = { 3: ['un', 'millier', 'milliers'], 2: ['une', 'centaine', 'centaines'], 1: ['une', 'dizaine', 'dizaines'], 0: ['une', 'unité', 'unités'], '-1': ['un', 'dixième', 'dixièmes'], '-2': ['un', 'centième', 'centièmes'], '-3': ['un', 'millième', 'millièmes'] };
  const quantiteRang = (n, k) => (n === 1 ? UNITES_RANG[k][0] + ' ' + UNITES_RANG[k][1] : NB_MOTS[n] + ' ' + UNITES_RANG[k][2]);
  function d3Rang() { // rang du chiffre en gras (souligné)
    const d = rnd(1, 4), m = tirerDec([pick([1, 10, 100, 1000]), pick([99, 999, 9999])], d), s = String(m), L = s.length, ie = L - d;
    let pos; do { pos = rnd(0, L - 1); } while (L - 1 - pos - d > 4);
    const k = L - 1 - pos - d, nomR = (x) => (x >= 0 ? RANGS_E[x] : { '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes', '-4': 'dix-millièmes' }[x]);
    let html = '', j = 0;
    const ent = s.slice(0, ie), deci = s.slice(ie);
    ent.split('').forEach((c, i) => { if (i && (ie - i) % 3 === 0) html += ' '; html += j === pos ? '<u class="souligne">' + c + '</u>' : c; j++; });
    html += ',';
    deci.split('').forEach((c) => { html += j === pos ? '<u class="souligne">' + c + '</u>' : c; j++; });
    const voisins = [k + 1, k - 1, k + 2, k - 2, k + 3].filter((x) => x <= 7 && x >= -4 && x !== k).map(nomR);
    return qcmUniq('d3-rang', 'Quel est le <strong>rang</strong> du chiffre souligné dans <strong class="nb-grand">' + html + '</strong> ?', 'chiffre des ' + nomR(k), voisins.slice(0, 3).map((x) => 'chiffre des ' + x),
      'La virgule repère le chiffre des unités. À gauche : unités, dizaines, centaines… À droite : dixièmes, centièmes, millièmes…', [{ m: 'Le chiffre souligné est le chiffre des ' + nomR(k) + '.' }], 'Choisis :');
  }
  function d3Parties() {
    const d = rnd(1, 3), m = tirerDec([2, 999], d), ent = Math.floor(m / P10(d)), dec = m % P10(d), entiere = Math.random() < 0.5;
    return fnQ('Quelle est la <strong>partie ' + (entiere ? 'entière' : 'décimale') + '</strong> du nombre ' + dec6(m, d) + ' ?', entiere ? Q(ent) : decQ(dec / P10(d)),
      'Un nombre est la somme de sa partie entière (avant la virgule) et de sa partie décimale (après la virgule).', [{ m: dec6(m, d) + ' = ' + f6(ent) + ' + ' + dec6(dec, d) }], 'd3-parties', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function d3Ajouter() { // « on ajoute deux dixièmes au nombre A »
    const m = tirerDec([10, 999], 3), k = pick([3, 2, 1, 0, -1, -2, -3]), n = rnd(1, 5), plus = Math.random() < 0.7 || Math.floor(m / P10(k + 3)) < n;
    const r = m + (plus ? 1 : -1) * n * P10(k + 3);
    return fnQ('On considère le nombre A = <strong>' + dec6(m, 3) + '</strong>. Quel nombre obtient-on en ' + (plus ? 'ajoutant ' : 'enlevant ') + '<strong>' + quantiteRang(n, k) + '</strong> ' + (plus ? 'au' : 'au') + ' nombre A ?',
      decQ(r / 1000), 'On repère le chiffre du rang concerné, puis on ' + (plus ? 'ajoute' : 'enlève') + ' : attention aux retenues !', [{ m: quantiteRang(n, k) + ' = ' + f6(n * P10(k)) }, { m: dec6(m, 3) + (plus ? ' + ' : ' − ') + f6(n * P10(k)) + ' = ' + dec6(r, 3) }],
      'd3-ajouter', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function d3Mystere() {
    if (Math.random() < 0.5) { // six chiffres, chiffres donnés (contrôle n°3)
      const c = rnd(1, 9), dz = rnd(0, 9), u = rnd(0, 9), di = c, ce = rnd(0, 9), mi = rnd(1, 9), val = (c * 100000 + dz * 10000 + u * 1000 + di * 100 + ce * 10 + mi) / 1000;
      return fnQ('Je suis un nombre décimal à six chiffres.<br>• Mon chiffre des millièmes est ' + mi + '.<br>• Mon chiffre des dixièmes et celui des centaines sont ' + c + '.<br>• Mon chiffre des unités est ' + u + '.<br>• Mon chiffre des dizaines est ' + dz + '.<br>• Mon chiffre des centièmes est ' + ce + '.<br><strong>Qui suis-je ?</strong>',
        decQ(val), 'On remplit le tableau de numération rang par rang : centaines, dizaines, unités, puis dixièmes, centièmes, millièmes.', [{ m: 'Le nombre est ' + f6(val) + '.' }], 'd3-mystere6', { prefixe: '= ', clavier: ',', decimal: true }); }
    const di = pick([2, 4, 6, 8]), u = di / 2, mi = u + di;
    if (mi > 9) return d3Mystere();
    const val = (u * 1000 + di * 100 + u * 10 + mi) / 1000;
    return fnQ('Je suis un nombre décimal à quatre chiffres.<br>• Mon chiffre des dixièmes est ' + di + '.<br>• Mon chiffre des unités et celui des centièmes sont la moitié de celui des dixièmes.<br>• Mon chiffre des millièmes est la somme de celui des unités et de celui des dixièmes.<br><strong>Qui suis-je ?</strong>',
      decQ(val), 'On trouve d’abord chaque chiffre, puis on les place.', [{ m: 'Unités et centièmes : ' + di + ' ÷ 2 = ' + u + ' ; millièmes : ' + u + ' + ' + di + ' = ' + mi }, { m: 'Le nombre est ' + f6(val) + '.' }], 'd3-mystere4', { prefixe: '= ', clavier: ',', decimal: true });
  }
  function d3Definitions() { // les définitions du « mot caché »
    const a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9), t = rnd(1, 6); let enonce, v, corr;
    if (t === 1) { const m = rnd(1000, 99999); enonce = 'Nombre de dixièmes dans ' + dec6(m, 2); v = Math.floor(m / 10); corr = 'On garde les chiffres jusqu’au rang des dixièmes : ' + f6(v); }
    else if (t === 2) { const n = rnd(11, 99); enonce = n + ' unités ' + a + ' dixième' + (a > 1 ? 's' : ''); v = n + a / 10; corr = n + ' + ' + f6(a / 10) + ' = ' + f6(v); }
    else if (t === 3) { enonce = a + ' millième' + (a > 1 ? 's' : '') + ', ' + b + ' centième' + (b > 1 ? 's' : '') + ' et ' + c + ' dixième' + (c > 1 ? 's' : ''); v = (c * 100 + b * 10 + a) / 1000; corr = 'Dixièmes ' + c + ', centièmes ' + b + ', millièmes ' + a + ' : ' + f6(v); }
    else if (t === 4) { const n = rnd(101, 999); enonce = f6(n) + ' centièmes'; v = n / 100; corr = f6(n) + ' centièmes = ' + F(n, 100) + ' = ' + f6(v); }
    else if (t === 5) { const n = rnd(101, 999); enonce = F(n, '1 000'); v = n / 1000; corr = F(n, '1 000') + ' = ' + f6(v); }
    else { enonce = F(a * 10 + b, 100) + ' + ' + F(c, '1 000'); v = (a * 100 + b * 10 + c) / 1000; corr = f6((a * 10 + b) / 100) + ' + ' + f6(c / 1000) + ' = ' + f6(v); }
    return fnQ('Écris en écriture décimale : <strong>' + enonce + '</strong>', decQ(Math.round(v * 1000) / 1000), 'On place chaque chiffre à son rang dans le tableau de numération.', [{ m: corr }], 'd3-definitions', { prefixe: '= ', clavier: ',', decimal: true });
  }
  // île 7 : comparer, ranger, encadrer, intercaler
  const SIGNES = ['&lt;', '&gt;', '='];
  const signe6 = (a, b) => (a < b - 1e-12 ? 0 : a > b + 1e-12 ? 1 : 2);
  function d7Comparer() {
    const t = rnd(1, 6); let a, b, A, B;
    if (t === 1) { const e = rnd(1, 99), x = rnd(1, 9); a = e + x / 10; b = e + (x - (x > 1 ? 1 : 0)) / 10 + rnd(1, 9) / 100; } // 15,1 / 15,09
    else if (t === 2) { const e = rnd(1, 9), d = [rnd(1, 9), rnd(0, 9), rnd(1, 9)]; a = e + (d[0] * 100 + d[1] * 10 + d[2]) / 1000; b = e + (d[1] * 100 + d[0] * 10 + d[2]) / 1000; if (a === b) b += 0.001; } // 7,101 / 7,011
    else if (t === 3) { const e = rnd(100, 499); a = e + rnd(10, 99) / 100; b = (e - 9 * pick([1, 10])) + rnd(10, 99) / 100; } // 132,45 / 123,46
    else if (t === 4) { const e = rnd(1, 30), x = rnd(1, 9); a = e + x / 10; b = Math.random() < 0.5 ? a : e + x / 100; } // 4,5 / 4,50 ou 4,05
    if (t <= 4) { if (Math.random() < 0.5) [a, b] = [b, a]; A = f6(a); B = f6(b); if (t === 4 && a === b) B = f6(b) + '0'; }
    else if (t === 5) { const p = pick([[rnd(11, 99), 100, rnd(11, 99), 100], [7, 10, 7, 100], [rnd(11, 99), 100, rnd(1, 9), 10], [rnd(11, 99), 100, rnd(101, 999), 1000]]); if (p[0] === p[2] && p[1] === p[3]) p[2]++;
      a = p[0] / p[1]; b = p[2] / p[3]; A = F(p[0], p[1]); B = F(p[2], f6(p[3])); }
    else { const e = rnd(2, 9), x = rnd(1, 9), y = rnd(1, 9); a = e + x / 10; b = e + y / 100 + (Math.random() < 0.5 ? rnd(1, 9) / 10 : 0); A = e + ' + ' + F(x, 10); B = e + ' + ' + (b * 100 % 100 >= 10 ? F(Math.round((b - e) * 100), 100) : F(y, 100)); b = e + (b * 100 % 100 >= 10 ? Math.round((b - e) * 100) / 100 : y / 100); }
    const r = signe6(a, b);
    return fnQcm('d7-comparer', 'Compare : <strong>' + A + ' … ' + B + '</strong>', SIGNES, r, 'On compare d’abord les parties entières, puis les dixièmes, puis les centièmes… On peut ajouter des 0 à la fin de la partie décimale.',
      [{ m: f6(a) + ' ' + SIGNES[r] + ' ' + f6(b) }], 'Choisis le bon signe :');
  }
  function d7Ranger() {
    const e = rnd(0, 9), base = shuffle([e + rnd(1, 9) / 10, e + rnd(1, 99) / 100, e + rnd(1, 999) / 1000, e + 1 + rnd(0, 9) / 100, e + rnd(1, 9) / 10 + rnd(1, 9) / 1000]).map((x) => Math.round(x * 1000) / 1000);
    const L = [...new Set(base)].slice(0, 5); if (L.length < 4) return d7Ranger();
    const t = rnd(1, 3), croiss = Math.random() < 0.6;
    if (t <= 2) { const min = t === 1, v = min ? Math.min(...L) : Math.max(...L);
      return qcmUniq('d7-extreme', 'Quel est le <strong>plus ' + (min ? 'petit' : 'grand') + '</strong> de ces nombres ? <strong>' + L.map(f6).join(' ; ') + '</strong>', f6(v), L.filter((x) => x !== v).map(f6),
        'On compare chiffre par chiffre, de la gauche vers la droite (en complétant avec des 0).', [{ m: 'Rangement croissant : ' + L.slice().sort((x, y) => x - y).map(f6).join(' &lt; ') }], 'Choisis :'); }
    const bon = L.slice().sort((x, y) => (croiss ? x - y : y - x)).map(f6).join(croiss ? ' &lt; ' : ' &gt; ');
    const parLongueur = L.slice().sort((x, y) => (String(x).length - String(y).length) * (croiss ? 1 : -1) || (croiss ? x - y : y - x)).map(f6).join(croiss ? ' &lt; ' : ' &gt; ');
    const commeEntiers = L.slice().sort((x, y) => { const p = +String(x).split('.')[1] || 0, q = +String(y).split('.')[1] || 0; return (Math.floor(x) - Math.floor(y) || p - q) * (croiss ? 1 : -1); }).map(f6).join(croiss ? ' &lt; ' : ' &gt; ');
    const melange = shuffle(L.slice()).map(f6).join(croiss ? ' &lt; ' : ' &gt; ');
    return qcmUniq('d7-ranger', 'Quel rangement est dans l’ordre <strong>' + (croiss ? 'croissant' : 'décroissant') + '</strong> ?', bon, [parLongueur, commeEntiers, melange, L.slice().sort((x, y) => (croiss ? y - x : x - y)).map(f6).join(croiss ? ' &lt; ' : ' &gt; ')],
      'Croissant : du plus petit au plus grand. Attention : 4,9 est plus grand que 4,88 (4,90 &gt; 4,88).', [{ m: bon }], 'Choisis :');
  }
  function d7Encadrer() {
    const t = rnd(1, 4);
    if (t === 1) { const d = rnd(1, 2), m = tirerDec([1, 99], d), x = m / P10(d), suit = Math.random() < 0.5;
      return fnQ('Complète avec un <strong>nombre entier</strong> : ' + (suit ? f6(x) + ' &lt; <span class="trou">?</span>' : '<span class="trou">?</span> &lt; ' + f6(x)) + ' (l’entier qui ' + (suit ? 'suit' : 'précède') + ')', Q(suit ? Math.floor(x) + 1 : Math.floor(x)),
        'Les entiers qui encadrent ' + f6(x) + ' sont ' + Math.floor(x) + ' et ' + (Math.floor(x) + 1) + '.', [{ m: Math.floor(x) + ' &lt; ' + f6(x) + ' &lt; ' + (Math.floor(x) + 1) }], 'd7-entier', { prefixe: '? = ', clavier: '' }); }
    if (t === 2) { const k = rnd(1, 3), n = rnd(P10(k) + 1, 99 * P10(k)), x = n / P10(k); if (n % P10(k) === 0) return d7Encadrer();
      return fnQ('Encadre par deux entiers consécutifs : <span class="trou">?</span> &lt; ' + F(f6(n), f6(P10(k))) + ' &lt; …<br>Quel est l’entier de gauche ?', Q(Math.floor(x)), 'On écrit d’abord la fraction en écriture décimale.',
        [{ m: F(f6(n), f6(P10(k))) + ' = ' + f6(x) }, { m: Math.floor(x) + ' &lt; ' + f6(x) + ' &lt; ' + (Math.floor(x) + 1) }], 'd7-consecutifs', { prefixe: '? = ', clavier: '' }); }
    const pres = t === 3 ? 1 : 2, m = tirerDec([1, 99], 3), x = m / 1000; if (m % P10(3 - pres) === 0) return d7Encadrer();
    const bas = Math.floor(m / P10(3 - pres)) / P10(pres), haut = Math.round((bas + 1 / P10(pres)) * 1000) / 1000, gauche = Math.random() < 0.6;
    return fnQ('Donne un encadrement <strong>au ' + (pres === 1 ? 'dixième' : 'centième') + '</strong> de ' + f6(x) + ' : ' + (gauche ? '<span class="trou">?</span> &lt; ' + f6(x) + ' &lt; …' : '… &lt; ' + f6(x) + ' &lt; <span class="trou">?</span>'),
      decQ(gauche ? bas : haut), 'Au ' + (pres === 1 ? 'dixième' : 'centième') + ' : les deux nombres ont ' + pres + ' chiffre' + (pres > 1 ? 's' : '') + ' après la virgule et se suivent.', [{ m: f6(bas) + ' &lt; ' + f6(x) + ' &lt; ' + f6(haut) }], 'd7-encadrement', { prefixe: '? = ', clavier: ',', decimal: true });
  }
  function d7Intercaler() {
    const t = rnd(1, 3);
    if (t === 1) { const d = rnd(1, 2), m = tirerDec([1, 50], d), a = m / P10(d), b = (m + 1) / P10(d), bon = Math.round((a + rnd(1, 9) / P10(d + 1)) * 1e4) / 1e4;
      const faux = [Math.round((b + rnd(1, 9) / P10(d + 1)) * 1e4) / 1e4, Math.round((a - rnd(1, 9) / P10(d + 1)) * 1e4) / 1e4, Math.round((a + 1 / P10(d - 1 >= 0 ? d - 1 : 0) * (d ? 1 : 0) + 0.5 / P10(d)) * 1e4) / 1e4].filter((x) => x > 0 && (x <= a || x >= b));
      return qcmUniq('d7-intercaler', 'Quel nombre peut-on <strong>intercaler</strong> entre ' + f6(a) + ' et ' + f6(b) + ' ?', f6(bon), faux.map(f6),
        'Entre deux décimaux, on peut toujours intercaler un nombre : on ajoute un chiffre après la virgule (' + f6(a) + ' = ' + f6(a) + '0).', [{ m: f6(a) + ' &lt; ' + f6(bon) + ' &lt; ' + f6(b) }], 'Choisis :'); }
    if (t === 2) { const n = rnd(10, 999), d = rnd(1, 3), plusGrand = Math.random() < 0.5;
      const v = plusGrand ? n - 1 / P10(d) : n + 1 / P10(d);
      return fnQ('Quel est le plus ' + (plusGrand ? 'grand' : 'petit') + ' nombre décimal ' + (plusGrand ? 'inférieur' : 'supérieur') + ' à ' + n + ' ayant <strong>' + NB_MOTS[d] + ' chiffre' + (d > 1 ? 's' : '') + '</strong> après la virgule ?', decQ(Math.round(v * 1e4) / 1e4),
        'On écrit ' + n + ' avec ' + d + ' chiffre' + (d > 1 ? 's' : '') + ' après la virgule, puis on ' + (plusGrand ? 'enlève' : 'ajoute') + ' ' + f6(1 / P10(d)) + '.', [{ m: n + ' = ' + n + ',' + '0'.repeat(d) + ' ; ' + n + ',' + '0'.repeat(d) + (plusGrand ? ' − ' : ' + ') + f6(1 / P10(d)) + ' = ' + f6(v) }], 'd7-defi', { prefixe: '= ', clavier: ',', decimal: true }); }
    return d7VraiFaux();
  }
  function d7VraiFaux() {
    const t = rnd(1, 7); let txt, vrai, why;
    if (t === 1) { const a = rnd(100, 999) / 10; txt = 'Aucun nombre décimal ne peut s’intercaler entre ' + f6(a) + ' et ' + f6(a + 0.1) + '.'; vrai = false; why = 'Faux : par exemple ' + f6(a) + ' &lt; ' + f6(a + 0.05) + ' &lt; ' + f6(a + 0.1) + '.'; }
    else if (t === 2) { const a = rnd(100, 999) / 10, n = Math.floor(a) + 1, b = Math.random() < 0.5 ? Math.round((a + 0.1) * 10) / 10 : n + rnd(0, 1) + rnd(1, 9) / 10;
      txt = 'Aucun nombre entier ne peut s’intercaler entre ' + f6(a) + ' et ' + f6(b) + '.'; vrai = n >= b; why = vrai ? 'Vrai : le premier entier après ' + f6(a) + ' est ' + n + ', qui n’est pas plus petit que ' + f6(b) + '.' : 'Faux : ' + f6(a) + ' &lt; ' + n + ' &lt; ' + f6(b) + '.'; }
    else if (t === 3) { const x = rnd(11, 59), y = rnd(101, 599); vrai = x / 10 > y / 100; txt = x + ' dixièmes est supérieur à ' + y + ' centièmes.'; why = x + ' dixièmes = ' + f6(x / 10) + ' et ' + y + ' centièmes = ' + f6(y / 100) + ' : ' + (vrai ? 'vrai.' : 'faux.'); }
    else if (t === 4) { const e = rnd(1, 9), x = rnd(1, 9), eg = Math.random() < 0.5; txt = f6(e + x / 10) + (eg ? '0' : '') + ' est égal à ' + (eg ? f6(e + x / 10) : e + ',0' + x) + '.'; vrai = eg; why = eg ? 'Vrai : on peut ajouter un 0 à la fin de la partie décimale.' : 'Faux : ' + e + ',0' + x + ' &lt; ' + f6(e + x / 10) + ' (0 dixième contre ' + x + ' dixièmes).'; }
    else if (t === 5) { const a = rnd(10, 90) / 10; txt = 'Il n’existe qu’un seul nombre décimal entre ' + f6(a) + ' et ' + f6(a + 0.2) + '.'; vrai = false; why = 'Faux : ' + f6(a + 0.1) + ', mais aussi ' + f6(a + 0.05) + ', ' + f6(a + 0.15) + '… il y en a une infinité.'; }
    else if (t === 6) { const m = rnd(1001, 9999), x = m / 1000, bas = Math.floor(m / 100) / 10, faux = Math.random() < 0.5, b2 = faux ? Math.round((bas - 0.1) * 10) / 10 : bas;
      txt = 'Un encadrement au dixième de ' + f6(x) + ' est ' + f6(b2) + ' &lt; ' + f6(x) + ' &lt; ' + f6(Math.round((bas + 0.1) * 10) / 10) + '.'; vrai = !faux && m % 100 !== 0; if (m % 100 === 0) return d7VraiFaux(); why = 'Au dixième : ' + f6(bas) + ' &lt; ' + f6(x) + ' &lt; ' + f6(Math.round((bas + 0.1) * 10) / 10) + (vrai ? ' : vrai.' : ' : les deux nombres doivent se suivre, donc faux.'); }
    else { const e = rnd(10, 90), xs = shuffle([e + rnd(1, 9) / 10, e + rnd(1, 99) / 100, e + rnd(1, 9) / 10 + rnd(1, 9) / 100]).map((v) => Math.round(v * 100) / 100); if (new Set(xs).size < 3) return d7VraiFaux();
      txt = xs.map(f6).join(' &lt; ') + '.'; vrai = xs[0] < xs[1] && xs[1] < xs[2]; why = 'Dans l’ordre croissant : ' + xs.slice().sort((a, b) => a - b).map(f6).join(' &lt; ') + (vrai ? ' : vrai.' : ' : faux.'); }
    return qcmUniq('d7-vraifaux', 'Vrai ou faux ? <strong>' + txt + '</strong>', vrai ? 'Vrai' : 'Faux', [vrai ? 'Faux' : 'Vrai'], 'Pour justifier, on compare chiffre par chiffre, ou on cherche un contre-exemple.', [{ m: why }], 'Ta réponse :');
  }
  const BOSS_6E_3 = {
    virgule: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Virgule Vagabonde : une grosse virgule avec des yeux">' +
      '<path d="M52 20 C 92 14, 112 50, 92 84 C 80 104, 58 122, 36 126 C 52 112, 60 100, 58 90 C 34 86, 26 62, 34 42 C 38 30, 44 22, 52 20 Z" fill="#3a5bd9" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="56" cy="48" r="10" fill="#fff"/><circle cx="80" cy="48" r="10" fill="#fff"/><circle cx="58" cy="50" r="4.5" fill="#22223b"/><circle cx="78" cy="50" r="4.5" fill="#22223b"/>' +
      '<path d="M56 70 q12 8 24 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><text x="104" y="30" font-weight="900" font-size="15" fill="#ffb703">0,1</text><text x="8" y="40" font-weight="900" font-size="15" fill="#9be3bd">3,14</text></svg>',
    dragon: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Dragon Rangeur : un dragon dont le dos est fait de nombres rangés">' +
      '<path d="M20 100 Q40 60 70 70 Q100 80 116 44 L124 52 Q110 96 70 92 Q44 90 30 112 Z" fill="#3a5bd9" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M44 66 l6 -16 l6 14 M64 70 l6 -18 l6 18 M86 74 l6 -20 l6 18" fill="#ffb703" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="114" cy="46" r="13" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><circle cx="117" cy="43" r="4" fill="#fff"/><circle cx="118" cy="43" r="2" fill="#22223b"/>' +
      '<path d="M126 52 l6 4 l-6 2" fill="#e5484d"/><text x="30" y="126" font-weight="900" font-size="12" fill="#fff">1,2 &lt; 1,28 &lt; 1,8</text></svg>'
  };
  const D6 = { rang: d3Rang, parties: d3Parties, ajouter: d3Ajouter, mystere: d3Mystere, defs: d3Definitions, comparer: d7Comparer, ranger: d7Ranger, encadrer: d7Encadrer, intercaler: d7Intercaler, vf: d7VraiFaux };
  THEMES.push({
    id: 'decimaux-6e', classes: ['6e'], domaine: 'Nombres entiers et décimaux', titre: 'Nombres décimaux',
    resume: 'Rang des chiffres, écritures, nombres mystères ; comparer, ranger, encadrer, intercaler.', consigne: 'Nombres décimaux', clavier: ',',
    niveaux: [
      { nom: 'Écritures et rang des chiffres', gen: () => pick([D6.rang, D6.parties, D6.ajouter, D6.defs, S6.fracDec, S6.decFrac])() },
      { nom: 'Comparer et ranger', gen: () => pick([D6.comparer, D6.comparer, D6.ranger, D6.mystere, D6.vf])() },
      { nom: 'Encadrer et intercaler', gen: () => pick([D6.encadrer, D6.encadrer, D6.intercaler, D6.vf, D6.ajouter])() }
    ]
  });
  THEMES.find((t) => t.id === 'decimaux-6e').cours = { base: p('Un nombre décimal s’écrit avec une fraction décimale (dénominateur 10, 100, 1 000…). Il est la somme de sa partie entière et de sa partie décimale : 832,326 = 832 + 0,326.'),
    niv: { 1: p('Après la virgule : dixièmes, centièmes, millièmes, dix-millièmes.') + ex('45,67 = ' + F('4 567', 100)),
      2: p('Pour comparer : parties entières d’abord, puis dixièmes, centièmes… On peut ajouter des 0 : 4,9 = 4,90 &gt; 4,88.'),
      3: p('Entre deux décimaux, on peut toujours en intercaler un autre : 6,15 &lt; 6,155 &lt; 6,16.') + p('Encadrement au dixième de 7,386 : 7,3 &lt; 7,386 &lt; 7,4.') } };
  /* =====================================================================
     6e · CHAPITRE « LES ANGLES » (île 6)
     ===================================================================== */
  const chap6 = (s) => '<span class="chap6">' + s + '</span>';
  const chapT = (s) => s[0] + s[1] + '̂' + s[2]; // texte brut (zone de réponse) : AB̂C
  const pt6 = (V, d, r) => { const u = unit6(d); return [V[0] + r * u[0], V[1] + r * u[1]]; };
  const ecart6 = (d1, d2) => ((d2 - d1) % 360 + 360) % 360;
  // secteur coloré de la direction d1 vers d2 (sens inverse des aiguilles d'une montre)
  const secteur6 = (V, d1, d2, r, cls) => { const s = ecart6(d1, d2), a = pt6(V, d1, r), b = pt6(V, d2, r);
    return '<path d="M' + r1(V[0]) + ' ' + r1(V[1]) + ' L' + r1(a[0]) + ' ' + r1(a[1]) + ' A' + r + ' ' + r + ' 0 ' + (s > 180 ? 1 : 0) + ' 0 ' + r1(b[0]) + ' ' + r1(b[1]) + ' Z" class="' + (cls || 'a6-sect') + '"/>'; };
  const mesure6 = (V, d1, d2, r, val, cls) => { const e = ecart6(d1, d2), m = pt6(V, d1 + e / 2, Math.min(70, Math.max(r + 15, 13 / Math.sin(e * Math.PI / 360)))); return '<text x="' + r1(m[0]) + '" y="' + r1(m[1] + 4) + '" text-anchor="middle" class="' + (cls || 'a6-mes') + '">' + val + '</text>'; };
  const point6 = (P, n, dirLab) => { const u = unit6(dirLab), x = r1(P[0]), y = r1(P[1]); return croix6(x, y) + etiq(x, y, n, r1(14 * u[0]), r1(14 * u[1] + 5)); };
  const lab6 = (d, autres) => { const pl = Math.min(...autres.map((o) => ecart6(d, o) || 360)), mo = Math.min(...autres.map((o) => ecart6(o, d) || 360)); return pl >= mo ? d + 90 : d - 90; };
  const demi6 = (V, d, L, cls) => ligne6(V, pt6(V, d, L), cls || 'g6-noir');
  const NATURES = ['aigu', 'droit', 'obtus', 'plat'];
  const natureDe = (m) => (m < 90 ? 'aigu' : m === 90 ? 'droit' : m < 180 ? 'obtus' : 'plat');
  const PRENOMS6 = ['Léo', 'Inès', 'Sami', 'Lina', 'Noah', 'Jade', 'Adam', 'Maya'];
  const RAPPEL_NAT = 'Aigu : moins de 90°. Droit : 90°. Obtus : entre 90° et 180°. Plat : 180°.';

  // --- Mission 1 : nommer un angle ---
  function angNommer() {
    let s, bon, autres, V, A, B;
    if (Math.random() < 0.6) { // éventail de trois demi-droites
      const [S, X, Y, Z] = nomsG(4), d0 = rnd(-8, 14), ds = [d0, d0 + rnd(38, 56)]; ds.push(ds[1] + rnd(38, 56));
      const sym = Math.random() < 0.5, D = ds.map((d) => (sym ? 180 - d : d)), O = [160, 148], N = [X, Y, Z];
      const [i, j] = pick([[0, 1], [1, 2], [0, 2]]), k = 3 - i - j, lo = Math.min(D[i], D[j]), hi = Math.max(D[i], D[j]);
      s = secteur6(O, lo, hi, i + j === 2 ? 22 : 32);
      D.forEach((d, n) => { s += demi6(O, d, 140) + point6(pt6(O, d, rnd(100, 122)), N[n], lab6(d, D)); });
      s += point6(O, S, 270);
      V = S; A = N[i]; B = N[j];
      autres = [chap6(N[k] + S + N[j]), chap6(N[i] + S + N[k]), chap6(S + N[i] + N[j])];
    } else { // triangle
      const N = nomsG(3), P = [[rnd(30, 70), rnd(138, 160)], [rnd(250, 290), rnd(128, 160)], [rnd(110, 210), rnd(28, 50)]];
      const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], dir = (a, b) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI;
      const k = rnd(0, 2), i = (k + 1) % 3, j = (k + 2) % 3; let d1 = dir(P[k], P[i]), d2 = dir(P[k], P[j]); if (ecart6(d1, d2) > 180) [d1, d2] = [d2, d1];
      s = secteur6(P[k], d1, d2, 24) + ligne6(P[0], P[1], 'g6-noir') + ligne6(P[1], P[2], 'g6-noir') + ligne6(P[2], P[0], 'g6-noir');
      P.forEach((p, n) => { s += point6(p, N[n], dir(G, p)); });
      V = N[k]; A = N[i]; B = N[j];
      autres = [chap6(N[k] + N[i] + N[j]), chap6(N[i] + N[j] + N[k]), chap6(N[k] + N[j] + N[i])];
    }
    if (Math.random() < 0.5) [A, B] = [B, A];
    bon = chap6(A + V + B);
    return qcmUniq('a6-nommer', 'Comment s’appelle l’angle <strong>marqué en couleur</strong> ?</p>' + svgG(320, 185, s, 'Un angle marqué') + '<p class="txt">', bon, autres,
      'On nomme un angle avec trois lettres et un chapeau : le sommet est toujours au milieu.', [{ m: 'Le sommet de l’angle marqué est ' + V + ' ; ses côtés passent par ' + A + ' et ' + B + '.' }, { m: 'L’angle s’appelle ' + bon + ' (ou ' + chap6(B + V + A) + ').' }], 'Choisis :');
  }
  function angSommet() {
    const [R, S, T] = nomsG(3), nom = chap6(R + S + T);
    if (Math.random() < 0.5) return qcmUniq('a6-sommet', 'Quel est le <strong>sommet</strong> de l’angle ' + nom + ' ?', S, [R, T, 'On ne peut pas savoir'],
      'Le sommet est la lettre du milieu.', [{ m: 'Dans ' + nom + ', la lettre du milieu est ' + S + ' : le sommet est ' + S + '.' }], 'Choisis :');
    return qcmUniq('a6-cotes', 'Quels sont les <strong>côtés</strong> de l’angle ' + nom + ' ?', '[' + S + R + ') et [' + S + T + ')', ['[' + R + S + ') et [' + T + S + ')', '[' + S + R + '] et [' + S + T + ']', '(' + R + S + ') et (' + S + T + ')'],
      'Les côtés d’un angle sont deux demi-droites qui partent du sommet (la lettre du milieu).', [{ m: 'Le sommet est ' + S + ' : les côtés sont les demi-droites [' + S + R + ') et [' + S + T + ').' }], 'Choisis :');
  }
  const VOCAB_A = [
    ['Un angle est formé par…', 'deux demi-droites de même origine', ['deux droites parallèles', 'deux segments sans point commun', 'trois points alignés']],
    ['L’origine commune des deux côtés d’un angle s’appelle…', 'le sommet', ['le centre', 'le milieu', 'l’extrémité']],
    ['Dans le nom d’un angle, le sommet s’écrit…', 'au milieu des trois lettres', ['en premier', 'en dernier', 'n’importe où']],
    ['L’unité de mesure des angles est…', 'le degré (°)', ['le centimètre (cm)', 'le mètre (m)', 'le litre (L)']],
    ['Un angle droit mesure…', '90°', ['180°', '100°', '45°']],
    ['Un angle plat mesure…', '180°', ['90°', '360°', '100°']],
    ['L’outil pour mesurer un angle est…', 'le rapporteur', ['la règle graduée', 'le compas', 'l’équerre']],
    ['Pour mesurer un angle, on place le centre du rapporteur…', 'sur le sommet de l’angle', ['n’importe où sur un côté', 'au milieu de l’angle', 'au bout d’un côté']],
    ['Pour mesurer un angle, on aligne un « zéro » du rapporteur avec…', 'un côté de l’angle', ['le sommet de l’angle', 'le bord de la feuille', 'le milieu de l’angle']],
    ['Pour coder un angle droit, on dessine…', 'un petit carré', ['un petit arc de cercle', 'une croix', 'deux petits traits']],
    ['Deux angles <strong>supplémentaires</strong> sont deux angles dont la somme des mesures est…', '180°', ['90°', '360°', '100°']],
    ['Deux angles <strong>opposés par le sommet</strong>…', 'ont la même mesure', ['ont pour somme 90°', 'ont pour somme 360°', 'n’ont pas le même sommet']],
    ['Un angle <strong>obtus</strong> mesure…', 'entre 90° et 180°', ['moins de 90°', 'exactement 90°', 'plus de 180°']],
    ['Un angle <strong>aigu</strong> mesure…', 'moins de 90°', ['entre 90° et 180°', 'exactement 90°', 'exactement 180°']],
    ['Un angle dont les côtés sont perpendiculaires est…', 'un angle droit', ['un angle aigu', 'un angle obtus', 'un angle plat']],
    ['Si les points A, B et C sont alignés (B entre A et C), l’angle ABC est…', 'un angle plat', ['un angle droit', 'un angle aigu', 'un angle obtus']]
  ];
  const angVocab = () => { const [e, b, a] = pick(VOCAB_A); return qcmUniq('a6-vocab', e.replace('ABC', chap6('ABC')), b, a, 'Revois le cours : sommet, côtés, nature et mesure d’un angle.', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); };

  // --- Mission 2 : nature d'un angle ---
  function angNatMes() {
    const r = Math.random(), m = r < 0.3 ? pick([90, 90, 180, 180, 89, 91, 89.5, 90.5, 179.9, 179, 93.9, 12.3, 1, 0.5, 99.9, 100.1]) : r < 0.8 ? rnd(1, 179) : rnd(10, 1789) / 10;
    const nat = natureDe(m);
    return qcmUniq('a6-natmes', 'Un angle mesure <strong>' + f6(m) + '°</strong>. Quelle est sa nature ?', nat, NATURES.filter((n) => n !== nat),
      RAPPEL_NAT, [{ m: f6(m) + '° ' + (nat === 'aigu' ? 'est plus petit que 90°' : nat === 'droit' ? 'c’est exactement 90°' : nat === 'obtus' ? 'est entre 90° et 180°' : 'c’est exactement 180°') + ' : l’angle est ' + nat + '.' }], 'Choisis :');
  }
  // un angle dessiné de mesure m ; renvoie le svg
  function figAngle(noms, m, code) {
    const [V, X, Y] = noms, O = [160, 95], d1 = rnd(0, 359), d2 = d1 + m;
    let s = m === 90 ? angleDroit(O, unit6(d1), unit6(d2), 13) : secteur6(O, d1, d2, m > 150 ? 20 : 26);
    s += demi6(O, d1, 86) + demi6(O, d2, 86) + point6(pt6(O, d1, 70), X, lab6(d1, [d2])) + point6(pt6(O, d2, 70), Y, lab6(d2, [d1])) + point6(O, V, d1 + m / 2 + 180);
    return svgG(320, 190, s, 'Un angle');
  }
  function angNatFig() {
    const nat = pick(['aigu', 'aigu', 'obtus', 'obtus', 'droit', 'plat']), m = nat === 'aigu' ? rnd(20, 70) : nat === 'obtus' ? rnd(110, 162) : nat === 'droit' ? 90 : 180;
    const N = nomsG(3), nom = chap6(N[1] + N[0] + N[2]);
    return qcmUniq('a6-natfig', 'Quelle est la nature de l’angle ' + nom + ' ?</p>' + figAngle(N, m) + '<p class="txt">', nat, NATURES.filter((n) => n !== nat),
      'On compare l’angle à un angle droit (le coin de l’équerre). ' + RAPPEL_NAT,
      [{ m: nat === 'droit' ? 'Le petit carré code un angle droit.' : nat === 'plat' ? 'Les trois points sont alignés : l’angle est plat.' : 'L’ouverture est ' + (nat === 'aigu' ? 'plus petite' : 'plus grande') + ' que celle d’un angle droit : l’angle est ' + nat + '.' }], 'Choisis :');
  }
  function angEstimer() {
    let m; do { m = rnd(3, 33) * 5; } while (Math.abs(m - 90) < 15);
    const N = nomsG(3), nom = chap6(N[1] + N[0] + N[2]), autres = [];
    [180 - m, m + 40, m - 40, m + 60, m - 60, m + 80, m - 80].forEach((v) => { if (v >= 10 && v <= 170 && autres.every((a) => Math.abs(a - v) >= 25) && Math.abs(v - m) >= 30) autres.push(v); });
    return qcmUniq('a6-estimer', 'Sans rapporteur, quelle est la mesure de l’angle ' + nom + ' ?</p>' + figAngle(N, m) + '<p class="txt">', m + '°', autres.slice(0, 3).map((v) => v + '°'),
      'On regarde d’abord la nature de l’angle : aigu (moins de 90°) ou obtus (plus de 90°).', [{ m: 'L’angle est ' + natureDe(m) + ' : sa mesure est ' + (m < 90 ? 'plus petite' : 'plus grande') + ' que 90°.' }, { m: chap6(N[1] + N[0] + N[2]) + ' = ' + m + '°' }], 'Choisis :');
  }

  // --- Mission 3 : le rapporteur ---
  const RAP6 = { O: [160, 166], R: 130 };
  function rapporteur6() {
    const O = RAP6.O, R = RAP6.R;
    let s = '<path d="M' + (O[0] - R) + ' ' + O[1] + ' A' + R + ' ' + R + ' 0 0 1 ' + (O[0] + R) + ' ' + O[1] + ' Z" class="a6-rap"/><rect x="' + (O[0] - R - 5) + '" y="' + O[1] + '" width="' + (2 * R + 10) + '" height="10" class="a6-rap"/>', g = '', t = '';
    for (let a = 0; a <= 180; a++) { const L = a % 10 === 0 ? 13 : a % 5 === 0 ? 9 : 5, p = pt6(O, a, R), q = pt6(O, a, R - L); g += 'M' + r1(p[0]) + ' ' + r1(p[1]) + 'L' + r1(q[0]) + ' ' + r1(q[1]); }
    for (let a = 0; a <= 180; a += 10) { const p = pt6(O, a, R - 21), q = pt6(O, a, R - 34); t += '<text x="' + r1(p[0]) + '" y="' + r1(p[1] + 3) + '" text-anchor="middle" class="a6-ext">' + a + '</text><text x="' + r1(q[0]) + '" y="' + r1(q[1] + 3) + '" text-anchor="middle" class="a6-int">' + (180 - a) + '</text>'; }
    const ri = R - 42;
    return s + '<path d="' + g + '" class="a6-grad"/>' + t + '<path d="M' + (O[0] - ri) + ' ' + O[1] + ' A' + ri + ' ' + ri + ' 0 0 1 ' + (O[0] + ri) + ' ' + O[1] + '" class="a6-grad2"/>' +
      '<line x1="' + O[0] + '" y1="' + (O[1] - 7) + '" x2="' + O[0] + '" y2="' + (O[1] + 7) + '" class="a6-centre"/>';
  }
  const svgRap = (corps, label) => '<svg class="fig geo6 rap6" viewBox="0 0 320 196" role="img" aria-label="' + label + '">' + corps + '</svg>';
  // angle de sommet V (au centre, ou décalé), côtés dans les directions dA et dB
  function figRap(noms, V, dA, dB) {
    const [S, A, B] = noms, lo = ecart6(dA, dB) <= 180 ? dA : dB, hi = lo === dA ? dB : dA;
    return svgRap(rapporteur6() + secteur6(V, lo, hi, 20, 'a6-sect') + demi6(V, dA, 150, 'a6-cote') + demi6(V, dB, 150, 'a6-cote') +
      point6(pt6(V, dA, 141), A, Math.abs(Math.sin(dA * Math.PI / 180)) < 0.3 ? 270 : dA) +
      point6(pt6(V, dB, 141), B, Math.abs(Math.sin(dB * Math.PI / 180)) < 0.3 ? 90 : lab6(dB, [dA])) + point6(V, S, 270), 'Un angle et un rapporteur');
  }
  const lectureTxt = (dA, m) => [{ m: 'Le côté posé sur le bord du rapporteur passe par le 0 de la graduation ' + (dA === 0 ? 'extérieure (noire)' : 'intérieure (rose)') + '.' }, { m: 'On lit sur cette graduation, dans l’ordre croissant : ' + m + '°.' }, { m: 'Vérification : l’angle est ' + natureDe(m) + (m === 90 ? '.' : ', ' + m + '° est bien ' + (m < 90 ? 'plus petit' : 'plus grand') + ' que 90°.') }];
  function angLire(pas) {
    const m = rnd(1, 170 / pas) * pas, cote = pick([0, 180]), N = nomsG(3), nom = N[1] + N[0] + N[2];
    return fnQ('Le rapporteur est bien placé. Quelle est la mesure de l’angle ' + chap6(nom) + ' ?</p>' + figRap(N, RAP6.O, cote, cote === 0 ? m : 180 - m) + '<p class="txt">', Q(m),
      'On part du 0 qui est sur un côté de l’angle et on lit sur la même graduation jusqu’à l’autre côté.', lectureTxt(cote, m), 'a6-lire', { prefixe: chapT(nom) + ' = ', suffixe: '°' });
  }
  const angLire10 = () => angLire(10), angLire5 = () => angLire(5);
  function angPiege() {
    let m; do { m = rnd(2, 34) * 5; } while (Math.abs(m - 90) < 15);
    const cote = pick([0, 180]), N = nomsG(3), nom = chap6(N[1] + N[0] + N[2]), fig = figRap(N, RAP6.O, cote, cote === 0 ? m : 180 - m);
    if (Math.random() < 0.5) return qcmUniq('a6-piege', 'Quelle est la mesure de l’angle ' + nom + ' ?</p>' + fig + '<p class="txt">', m + '°', [(180 - m) + '°', (m + 10) + '°', (m - 10) + '°'],
      'Attention à la graduation : on part du 0 posé sur un côté de l’angle.', lectureTxt(cote, m), 'Choisis :');
    const qui = pick(PRENOMS6);
    return qcmUniq('a6-erreur', qui + ' a mesuré <strong>' + (180 - m) + '°</strong> pour l’angle ' + nom + '. C’est faux. Pourquoi ?</p>' + fig + '<p class="txt">', 'Mauvaise graduation : l’angle mesure ' + m + '°.',
      ['Bonne graduation, mais l’angle mesure ' + (190 - m) + '°.', 'Il fallait mettre le centre du rapporteur sur ' + N[1] + '.', 'Un angle ne se mesure pas avec un rapporteur.'],
      'On vérifie toujours avec la nature de l’angle : un angle ' + natureDe(m) + ' ne peut pas mesurer ' + (180 - m) + '°.', lectureTxt(cote, m), 'Choisis :');
  }
  function angMalPlace() {
    const N = nomsG(3), nom = chap6(N[1] + N[0] + N[2]), m = rnd(5, 26) * 5, qui = pick(PRENOMS6), cas = pick(['centre', 'zero']);
    let fig;
    if (cas === 'centre') { const dx = pick([-1, 1]) * rnd(28, 42), V = [RAP6.O[0] + dx, RAP6.O[1]], dA = dx < 0 ? 0 : 180; fig = figRap(N, V, dA, dA === 0 ? m : 180 - m); }
    else { const d1 = pick([rnd(14, 28), 180 - rnd(14, 28)]), m2 = Math.min(m, 150); fig = figRap(N, RAP6.O, d1, d1 < 90 ? d1 + m2 : d1 - m2); }
    const opts = { centre: 'Le centre du rapporteur n’est pas sur le sommet ' + N[0] + '.', zero: 'Aucun « zéro » du rapporteur n’est sur un côté de l’angle.' };
    return qcmUniq('a6-malplace', qui + ' veut mesurer l’angle ' + nom + ', mais le rapporteur est mal placé. Quelle est l’erreur ?</p>' + fig + '<p class="txt">', opts[cas],
      [opts[cas === 'centre' ? 'zero' : 'centre'], 'Le rapporteur est à l’envers : il faut le retourner.', 'Il faut lire la graduation intérieure.'],
      'Pour mesurer un angle : 1) le centre du rapporteur sur le sommet ; 2) un « zéro » sur un côté ; 3) on lit dans l’ordre croissant.', [{ m: opts[cas] }], 'Choisis :');
  }
  function angTracer() {
    let m; do { m = rnd(4, 32) * 5; } while (Math.abs(m - 90) < 15);
    const O = RAP6.O, dx = pick([0, 180]), bon = dx === 0 ? m : 180 - m, piege = 180 - bon, pos = [bon, piege];
    shuffle([bon + 10, bon - 10, bon + 20, bon - 20, piege + 10, piege - 10]).forEach((v) => { if (pos.length < 4 && v >= 8 && v <= 172 && pos.every((p) => Math.abs(p - v) >= 9)) pos.push(v); });
    const L = shuffle(['A', 'B', 'C', 'D']);
    let s = rapporteur6() + demi6(O, dx, 150, 'a6-cote') + croix6(O[0], O[1]) + '<text x="' + O[0] + '" y="' + (O[1] + 24) + '" text-anchor="middle" class="g6-nom">O</text>' +
      '<text x="' + (dx === 0 ? 306 : 14) + '" y="' + (O[1] - 7) + '" text-anchor="middle" class="g6-nomd">x</text>';
    pos.forEach((a, i) => { const p = pt6(O, a, RAP6.R + 5), q = pt6(O, a, RAP6.R + 16); s += '<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="3.5" class="a6-rep"/><text x="' + r1(q[0]) + '" y="' + r1(q[1] + 5) + '" text-anchor="middle" class="a6-repn">' + L[i] + '</text>'; });
    return qcmUniq('a6-tracer', 'On veut tracer l’angle ' + chap6('xOy') + ' de <strong>' + m + '°</strong>. Par quel repère doit passer la demi-droite [Oy) ?</p>' + svgRap(s, 'Un rapporteur posé sur [Ox)') + '<p class="txt">', L[0], L.slice(1),
      'On part du 0 qui est sur [Ox) et on compte ' + m + '° sur la même graduation.', [{ m: '[Ox) passe par le 0 de la graduation ' + (dx === 0 ? 'extérieure (noire)' : 'intérieure (rose)') + ' : on lit ' + m + ' sur cette graduation, au repère ' + L[0] + '.' }, { m: 'Le repère ' + L[1] + ' donnerait un angle de ' + (180 - m) + '° : c’est le piège de la mauvaise graduation.' }], 'Choisis :');
  }

  // --- Mission 4 : calculer avec des angles ---
  function angSuppl() {
    const [A, T, B, D] = nomsG(4), t = rnd(-10, 10), O = [160, 132]; let phi; do { phi = rnd(25, 155); } while (Math.abs(phi - 90) < 10);
    const dB = t, dA = t + 180, dD = t + phi, donneDroite = Math.random() < 0.5, g = donneDroite ? phi : 180 - phi, rep = 180 - g;
    const asked = donneDroite ? A + T + D : D + T + B;
    let s = (donneDroite ? secteur6(O, dB, dD, 24) + mesure6(O, dB, dD, 24, g + '°') + secteur6(O, dD, dA, 18, 'a6-sect2') + mesure6(O, dD, dA, 18, '?', 'a6-mes2')
      : secteur6(O, dD, dA, 24) + mesure6(O, dD, dA, 24, g + '°') + secteur6(O, dB, dD, 18, 'a6-sect2') + mesure6(O, dB, dD, 18, '?', 'a6-mes2'));
    s += ligne6(pt6(O, dA, 150), pt6(O, dB, 150), 'g6-noir') + demi6(O, dD, 128) + point6(pt6(O, dA, 122), A, t - 90) + point6(pt6(O, dB, 122), B, t - 90) + point6(pt6(O, dD, 106), D, lab6(dD, [dA, dB])) + point6(O, T, t - 90);
    const donne = donneDroite ? D + T + B : A + T + D;
    return fnQ('Les points ' + A + ', ' + T + ' et ' + B + ' sont alignés. Calcule la mesure de l’angle ' + chap6(asked) + '.</p>' + svgG(320, 180, s, 'Un angle plat partagé en deux') + '<p class="txt">', Q(rep),
      'Deux angles qui forment ensemble un angle plat sont supplémentaires : leur somme vaut 180°.', [{ m: A + ', ' + T + ' et ' + B + ' sont alignés : ' + chap6(A + T + B) + ' est un angle plat, il mesure 180°.' }, { m: chap6(asked) + ' = 180° − ' + chap6(donne) + ' = 180° − ' + g + '° = ' + rep + '°' }],
      'a6-suppl', { prefixe: chapT(asked) + ' = ', suffixe: '°' });
  }
  function angTrois() {
    const [E, G, F, H, I] = nomsG(5), t = rnd(-8, 8), O = [160, 132]; let a, b; do { a = rnd(20, 70); b = rnd(20, 70); } while (180 - a - b < 30);
    const dF = t, dE = t + 180, dH = t + 180 - a, dI = t + b, rep = 180 - a - b;
    let s = secteur6(O, dH, dE, 26) + mesure6(O, dH, dE, 26, a + '°') + secteur6(O, dF, dI, 26) + mesure6(O, dF, dI, 26, b + '°') + secteur6(O, dI, dH, 18, 'a6-sect2') + mesure6(O, dI, dH, 18, '?', 'a6-mes2');
    s += ligne6(pt6(O, dE, 150), pt6(O, dF, 150), 'g6-noir') + demi6(O, dH, 125) + demi6(O, dI, 125) + point6(pt6(O, dE, 124), E, t - 90) + point6(pt6(O, dF, 124), F, t - 90) + point6(pt6(O, dH, 104), H, lab6(dH, [dE, dF, dI])) + point6(pt6(O, dI, 104), I, lab6(dI, [dE, dF, dH])) + point6(O, G, t - 90);
    const asked = H + G + I;
    return fnQ('Les points ' + E + ', ' + G + ' et ' + F + ' sont alignés. Calcule la mesure de l’angle ' + chap6(asked) + '.</p>' + svgG(320, 180, s, 'Un angle plat partagé en trois') + '<p class="txt">', Q(rep),
      'Les trois angles forment ensemble un angle plat : leur somme vaut 180°.', [{ m: chap6(E + G + F) + ' est un angle plat : ' + a + '° + ' + chap6(asked) + ' + ' + b + '° = 180°' }, { m: chap6(asked) + ' = 180° − ' + a + '° − ' + b + '° = ' + rep + '°' }],
      'a6-trois', { prefixe: chapT(asked) + ' = ', suffixe: '°' });
  }
  function angDroit() {
    const [M, C, Qn, P, N] = nomsG(5), t = rnd(-6, 6), O = [160, 140], a = rnd(15, 60), dQ = t, dM = t + 180, dP = t + a, dN = t + a + 90;
    const choix = pick(['QCN', 'MCN', 'MCP']), asked = { QCN: Qn + C + N, MCN: M + C + N, MCP: M + C + P }[choix], rep = { QCN: a + 90, MCN: 90 - a, MCP: 180 - a }[choix];
    const zone = { QCN: [dQ, dN], MCN: [dN, dM], MCP: [dP, dM] }[choix];
    let s = secteur6(O, dQ, dP, 30) + mesure6(O, dQ, dP, 30, a + '°') + angleDroit(O, unit6(dP), unit6(dN), 13) + secteur6(O, zone[0], zone[1], 20, 'a6-sect2') + mesure6(O, zone[0], zone[1], 20, '?', 'a6-mes2');
    s += ligne6(pt6(O, dM, 150), pt6(O, dQ, 150), 'g6-noir') + demi6(O, dP, 130) + demi6(O, dN, 125) + point6(pt6(O, dM, 124), M, t - 90) + point6(pt6(O, dQ, 124), Qn, t - 90) + point6(pt6(O, dP, 110), P, lab6(dP, [dM, dQ, dN])) + point6(pt6(O, dN, 108), N, lab6(dN, [dM, dQ, dP])) + point6(O, C, t - 90);
    const lig = { QCN: [{ m: chap6(asked) + ' = ' + chap6(Qn + C + P) + ' + ' + chap6(P + C + N) + ' = ' + a + '° + 90° = ' + rep + '°' }],
      MCN: [{ m: chap6(M + C + Qn) + ' est plat (180°) et ' + chap6(P + C + N) + ' est droit (90°).' }, { m: chap6(asked) + ' = 180° − 90° − ' + a + '° = ' + rep + '°' }],
      MCP: [{ m: chap6(M + C + Qn) + ' est plat : ' + chap6(asked) + ' et ' + chap6(P + C + Qn) + ' sont supplémentaires.' }, { m: chap6(asked) + ' = 180° − ' + a + '° = ' + rep + '°' }] }[choix];
    return fnQ('Les points ' + M + ', ' + C + ' et ' + Qn + ' sont alignés. Calcule la mesure de l’angle ' + chap6(asked) + '.</p>' + svgG(320, 180, s, 'Un angle droit et un angle plat') + '<p class="txt">', Q(rep),
      'Un angle droit mesure 90°, un angle plat 180°. On ajoute ou on soustrait les mesures connues.', lig, 'a6-droit', { prefixe: chapT(asked) + ' = ', suffixe: '°' });
  }
  function angAlignes() {
    const [J, K, L, M] = nomsG(4), t = rnd(-6, 6), O = [160, 130], somme = Math.random() < 0.5 ? 180 : 180 + pick([-1, 1]) * rnd(2, 12);
    const x = rnd(95, Math.min(145, somme - 25)), y = somme - x, dJ = t + 180, dM = t + 180 - x, dL = t + 180 - somme, ali = somme === 180;
    let s = secteur6(O, dM, dJ, 22) + mesure6(O, dM, dJ, 22, x + '°') + secteur6(O, dL, dM, 30) + mesure6(O, dL, dM, 30, y + '°');
    s += demi6(O, dJ, 150) + demi6(O, dL, 150) + demi6(O, dM, 125) + point6(pt6(O, dJ, 124), J, t - 90) + point6(pt6(O, dL, 124), L, dL - 90) + point6(pt6(O, dM, 104), M, lab6(dM, [dJ, dL])) + point6(O, K, t - 90);
    return qcmUniq('a6-alignes', 'Les points <strong>' + J + ', ' + K + ' et ' + L + '</strong> sont-ils alignés ? (La figure n’est pas forcément exacte : calcule !)</p>' + svgG(320, 175, s, 'Deux angles côte à côte') + '<p class="txt">', ali ? 'Oui' : 'Non', [ali ? 'Non' : 'Oui', 'On ne peut pas savoir'],
      'Les points sont alignés si l’angle ' + chap6(J + K + L) + ' est plat, c’est-à-dire s’il mesure 180°.', [{ m: chap6(J + K + L) + ' = ' + x + '° + ' + y + '° = ' + somme + '°' }, { m: ali ? 'C’est 180° : l’angle est plat, les points sont alignés.' : somme + '° ≠ 180° : l’angle n’est pas plat, les points ne sont pas alignés.' }], 'Choisis :');
  }
  function angOpposes() {
    const [A, B, C, D, O] = nomsG(5), V = [160, 95], al = rnd(-25, 25); let x; do { x = rnd(35, 145); } while (Math.abs(x - 90) < 12);
    const dA = al, dB = al + 180, dC = al + x, dD = al + x + 180;
    let s = secteur6(V, dA, dC, 24) + mesure6(V, dA, dC, 24, x + '°');
    const base0 = ligne6(pt6(V, dA, 92), pt6(V, dB, 92), 'g6-noir') + ligne6(pt6(V, dC, 92), pt6(V, dD, 92), 'g6-noir') + point6(pt6(V, dA, 74), A, lab6(dA, [dA, dB, dC, dD])) + point6(pt6(V, dB, 74), B, lab6(dB, [dA, dB, dC, dD])) + point6(pt6(V, dC, 74), C, lab6(dC, [dA, dB, dC, dD])) + point6(pt6(V, dD, 74), D, lab6(dD, [dA, dB, dC, dD]));
    const nomQ = Math.random() < 0.35, choix = pick(['BOD', 'BOD', 'AOD', 'BOC']), libre = !nomQ && choix === 'BOC' ? dD + (180 - x) / 2 : dC + (180 - x) / 2;
    const base = base0 + point6(V, O, libre);
    const enonce = 'Les droites (' + A + B + ') et (' + C + D + ') se coupent en ' + O + '.';
    if (nomQ) {
      const bon = Math.random() < 0.5 ? chap6(B + O + D) : chap6(D + O + B);
      return qcmUniq('a6-oppnom', enonce + ' Quel angle est <strong>opposé par le sommet</strong> à l’angle ' + chap6(A + O + C) + ' ?</p>' + svgG(320, 190, s + base, 'Deux droites sécantes') + '<p class="txt">', bon, [chap6(A + O + D), chap6(B + O + C), chap6(O + B + D)],
        'Deux angles opposés par le sommet ont le même sommet et des côtés dans le prolongement l’un de l’autre.', [{ m: '[' + O + B + ') prolonge [' + O + A + ') et [' + O + D + ') prolonge [' + O + C + ') : ' + bon + ' est opposé par le sommet à ' + chap6(A + O + C) + '.' }], 'Choisis :');
    }
    const asked = { BOD: B + O + D, AOD: A + O + D, BOC: B + O + C }[choix], rep = choix === 'BOD' ? x : 180 - x;
    const zone = { BOD: [dB, dD], AOD: [dD, dA + 360], BOC: [dC, dB] }[choix];
    s += secteur6(V, zone[0], zone[1], 17, 'a6-sect2') + mesure6(V, zone[0], zone[1], 17, '?', 'a6-mes2');
    const lig = choix === 'BOD' ? [{ m: chap6(A + O + C) + ' et ' + chap6(asked) + ' sont opposés par le sommet : ils ont la même mesure.' }, { m: chap6(asked) + ' = ' + x + '°' }]
      : [{ m: (choix === 'AOD' ? C + ', ' + O + ' et ' + D : A + ', ' + O + ' et ' + B) + ' sont alignés : ' + chap6(asked) + ' et ' + chap6(A + O + C) + ' sont supplémentaires.' }, { m: chap6(asked) + ' = 180° − ' + x + '° = ' + rep + '°' }];
    return fnQ(enonce + ' Calcule la mesure de l’angle ' + chap6(asked) + '.</p>' + svgG(320, 190, s + base, 'Deux droites sécantes') + '<p class="txt">', Q(rep),
      'Deux angles opposés par le sommet ont la même mesure. Deux angles qui forment un angle plat sont supplémentaires (180°).', lig, 'a6-opposes', { prefixe: chapT(asked) + ' = ', suffixe: '°' });
  }

  const BOSS_6E_4 = {
    rapporteur: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Grand Rapporteur : un rapporteur géant avec un œil">' +
      '<path d="M8 104 A58 58 0 0 1 124 104 Z" fill="#14866d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="4" y="104" width="124" height="12" rx="3" fill="#0f6b56" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M66 50 v-8 M86.5 54.5 l4 -7 M45.5 54.5 l-4 -7 M101.5 69 l7 -4 M30.5 69 l-7 -4 M106 89 h8 M26 89 h-8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="66" cy="84" r="15" fill="#fff"/><circle cx="69" cy="86" r="7" fill="#22223b"/><circle cx="71" cy="83" r="2" fill="#fff"/>' +
      '<path d="M52 66 l26 -4" stroke="#22223b" stroke-width="4" stroke-linecap="round"/><path d="M66 104 L118 20" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="104" r="5" fill="#ffb703"/>' +
      '<text x="30" y="98" font-size="12" font-weight="900" fill="#ffb703">0</text><text x="100" y="98" font-size="12" font-weight="900" fill="#ffb703">°</text></svg>'
  };
  const A6 = { nommer: angNommer, sommet: angSommet, vocab: angVocab, natMes: angNatMes, natFig: angNatFig, estimer: angEstimer, lire10: angLire10, lire5: angLire5, piege: angPiege, malPlace: angMalPlace, tracer: angTracer,
    suppl: angSuppl, trois: angTrois, droit: angDroit, alignes: angAlignes, opposes: angOpposes };
  THEMES.push({
    id: 'angles-6e', classes: ['6e'], domaine: 'Géométrie', titre: 'Les angles',
    resume: 'Nommer un angle ; aigu, droit, obtus, plat ; lire un rapporteur ; angles supplémentaires et opposés par le sommet.', consigne: 'Les angles',
    niveaux: [
      { nom: 'Nommer et reconnaître', gen: () => pick([A6.nommer, A6.nommer, A6.sommet, A6.vocab, A6.natMes, A6.natFig])() },
      { nom: 'Mesurer avec le rapporteur', gen: () => pick([A6.lire10, A6.lire5, A6.lire5, A6.piege, A6.tracer, A6.estimer, A6.malPlace])() },
      { nom: 'Calculer avec des angles', gen: () => pick([A6.suppl, A6.trois, A6.droit, A6.alignes, A6.opposes])() }
    ]
  });
  THEMES.find((t) => t.id === 'angles-6e').cours = { base: p('Un angle est formé par deux demi-droites de même origine : le <strong>sommet</strong>. Les deux demi-droites sont les <strong>côtés</strong>.') + p('On le nomme avec trois lettres et un chapeau, le sommet au milieu : ' + chap6('ABC') + ' a pour sommet B.') + p(RAPPEL_NAT),
    niv: { 2: p('Rapporteur : 1) le centre sur le sommet ; 2) un « zéro » sur un côté ; 3) on lit dans l’ordre croissant, sur la graduation qui part de ce zéro. On vérifie avec la nature de l’angle.'),
      3: p('Deux angles supplémentaires : leur somme vaut 180°. Si A, B, C sont alignés, ' + chap6('ABC') + ' est plat.') + p('Deux angles opposés par le sommet ont la même mesure.') } };

  /* =====================================================================
     6e · CHAPITRE « ADDITION, SOUSTRACTION, MULTIPLICATION » (île 8) ; « DIVISIONS » (île 9)
     Les décimaux sont des couples [m, d] : m entier, d chiffres après la virgule (calculs exacts).
     ===================================================================== */
  const str8 = (m, d) => { let s = String(Math.abs(m)); if (d > 0) { s = s.padStart(d + 1, '0'); s = s.slice(0, -d) + ',' + s.slice(-d); } return (m < 0 ? M : '') + s; };
  const red8 = ([m, d]) => { while (d > 0 && m % 10 === 0) { m /= 10; d--; } return [m, d]; };
  const dS = (x) => { const [m, d] = red8(x), s = str8(m, d), [e, f] = s.split(','); return e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f != null ? ',' + f : ''); };
  const nb8 = (eMin, eMax, d) => { let m; do { m = rnd(eMin * P10(d), eMax * P10(d) - 1); } while (d > 0 && m % 10 === 0); return [m, d]; };
  const meme8 = (a, b) => { const d = Math.max(a[1], b[1]); return [a[0] * P10(d - a[1]), b[0] * P10(d - b[1]), d]; };
  const add8 = (a, b) => { const [x, y, d] = meme8(a, b); return red8([x + y, d]); };
  const sub8 = (a, b) => { const [x, y, d] = meme8(a, b); return red8([x - y, d]); };
  const mul8 = (a, b) => red8([a[0] * b[0], a[1] + b[1]]);
  const ans8 = (x) => { const [m, d] = red8(x); return Q(m, P10(d)); };
  const nbQ8 = (enonce, x, texte, lignes, cat, opts) => fnQ(enonce, ans8(x), texte, lignes, cat, Object.assign({ clavier: ',', decimal: true }, opts || {}));
  const ent8 = (n) => [n, 0];
  // nombre court (2 ou 3 chiffres) : 12,7 ; 2,4 ; 0,245 ; 1,05…
  const court8 = () => { let m; do { m = Math.random() < 0.5 ? rnd(11, 99) : rnd(101, 999); } while (m % 10 === 0); return [m, rnd(0, 3)]; };
  // opération posée : lignes alignées sur la virgule ; trou = { r, k } (k-ième chiffre de la ligne r) affiché « ? »
  function pose8(lignes, op, trou) {
    const S = lignes.map((x) => str8(x[0], x[1])), E = Math.max(...S.map((s) => s.split(',')[0].length)), D = Math.max(...S.map((s) => (s.split(',')[1] || '').length));
    let h = '<table class="pose8" aria-label="Opération posée">';
    S.forEach((s, r) => {
      const [e, f] = s.split(','), cells = []; let k = 0;
      const cel = (c) => { if (c === '') return '<td></td>'; const t = trou && trou.r === r && trou.k === k ? '<td class="t8">?</td>' : '<td>' + c + '</td>'; k++; return t; };
      for (let i = 0; i < E - e.length; i++) cells.push('<td></td>');
      e.split('').forEach((c) => cells.push(cel(c)));
      if (D) { cells.push('<td class="v8">' + (f != null ? ',' : '') + '</td>'); for (let i = 0; i < D; i++) cells.push(f != null && i < f.length ? cel(f[i]) : '<td></td>'); }
      h += '<tr' + (r === S.length - 1 ? ' class="res8"' : '') + '><td class="o8">' + (r === 1 ? op : r === S.length - 1 ? '=' : '') + '</td>' + cells.join('') + '</tr>';
    });
    return '</p>' + h + '</table><p class="txt">';
  }
  const chiffres8 = (x) => str8(x[0], x[1]).replace(/[,−]/g, '');

  // --- Île 8 · mission 1 : vocabulaire ---
  const VOCAB_O = [
    ['Le résultat d’une <strong>addition</strong> s’appelle…', 'la somme', ['la différence', 'le produit', 'le quotient']],
    ['Le résultat d’une <strong>soustraction</strong> s’appelle…', 'la différence', ['la somme', 'le produit', 'le reste']],
    ['Le résultat d’une <strong>multiplication</strong> s’appelle…', 'le produit', ['la somme', 'la différence', 'le facteur']],
    ['Les nombres que l’on additionne s’appellent…', 'les termes', ['les facteurs', 'les produits', 'les diviseurs']],
    ['Les nombres que l’on multiplie s’appellent…', 'les facteurs', ['les termes', 'les sommes', 'les restes']],
    ['Les nombres que l’on soustrait s’appellent…', 'les termes', ['les facteurs', 'les produits', 'les quotients']],
    ['Pour poser une addition de nombres décimaux, on aligne…', 'les virgules', ['les derniers chiffres à droite', 'les premiers chiffres à gauche', 'rien du tout']],
    ['Pour poser une multiplication de décimaux, …', 'on pose les nombres sans tenir compte des virgules', ['on aligne les virgules', 'on enlève les chiffres après la virgule', 'on arrondit les deux nombres']],
    ['Dans un produit, le nombre de chiffres après la virgule est…', 'le total des chiffres après la virgule des facteurs', ['le plus grand nombre de chiffres après la virgule des facteurs', 'toujours 2', 'celui du premier facteur']],
    ['On commence un calcul posé (addition, soustraction)…', 'par la droite', ['par la gauche', 'par le milieu', 'par le plus grand chiffre']]
  ];
  const o8Vocab = () => { const [e, b, a] = pick(VOCAB_O); return qcmUniq('o8-vocab', e, b, a, 'Addition → somme (des termes). Soustraction → différence (des termes). Multiplication → produit (des facteurs).', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); };
  function o8Phrase() {
    const t = pick(['somme', 'différence', 'produit']), a = nb8(5, 90, 1), b = t === 'produit' ? ent8(rnd(2, 9)) : nb8(1, Math.floor(a[0] / 10), 1);
    const A = dS(a), B = dS(b), sig = { somme: '+', différence: '−', produit: '×' }[t];
    const bon = A + ' ' + sig + ' ' + B, autres = [A + ' + ' + B, A + ' − ' + B, A + ' × ' + B, B + ' − ' + A].filter((x) => x !== bon);
    const quoi = t === 'produit' ? 'Le produit des facteurs ' : 'La ' + t + ' des termes ';
    return qcmUniq('o8-phrase', quoi + A + ' et ' + B + ' s’écrit…', bon, autres.slice(0, 3), 'Somme → +. Différence → −. Produit → ×.', [{ m: (t === 'produit' ? 'Un produit' : t === 'somme' ? 'Une somme' : 'Une différence') + ' se calcule avec ' + sig + ' : ' + bon }], 'Choisis :');
  }
  function o8PhraseCalc() {
    const t = pick(['somme', 'différence', 'produit']);
    let a, b, r;
    if (t === 'produit') { a = nb8(1, 20, 1); b = ent8(rnd(2, 5)); r = mul8(a, b); }
    else if (t === 'somme') { a = nb8(10, 90, 1); b = nb8(1, 30, 1); r = add8(a, b); }
    else { a = nb8(5, 20, 1); do { b = nb8(1, 15, 1); } while (b[0] >= a[0]); r = sub8(a, b); }
    const sig = { somme: '+', différence: '−', produit: '×' }[t];
    return nbQ8('Calcule ' + (t === 'produit' ? 'le produit des facteurs ' : 'la ' + t + ' des termes ') + '<strong>' + dS(a) + '</strong> et <strong>' + dS(b) + '</strong>.', r,
      'On écrit d’abord le calcul en ligne, puis on le fait de tête.', [{ m: dS(a) + ' ' + sig + ' ' + dS(b) + ' = ' + dS(r) }], 'o8-phrasecalc');
  }
  // --- mission 2 : additions et soustractions ---
  function o8Add(dur) {
    const a = dur ? nb8(10, 999, rnd(0, 2)) : nb8(1, 99, rnd(0, 1)); let b; do { b = dur ? nb8(1, 99, rnd(1, 3)) : nb8(1, 50, rnd(1, 2)); } while (b[1] === a[1] && !dur && Math.random() < 0.5);
    const r = add8(a, b);
    return nbQ8('Calcule (pose l’addition sur ton brouillon) : <strong>' + dS(a) + ' + ' + dS(b) + '</strong>', r,
      'On aligne les virgules, on peut compléter avec des 0, on commence par la droite sans oublier les retenues.', [{ m: dS(a) + ' + ' + dS(b) + ' = ' + dS(r) }], 'o8-add');
  }
  function o8Sous(dur) {
    let a, b; do { a = dur ? nb8(20, 999, rnd(0, 2)) : nb8(5, 99, rnd(0, 1)); b = dur ? nb8(1, 99, rnd(1, 3)) : nb8(1, 60, rnd(1, 2)); } while (sub8(a, b)[0] <= 0);
    const r = sub8(a, b);
    return nbQ8('Calcule (pose la soustraction sur ton brouillon) : <strong>' + dS(a) + ' − ' + dS(b) + '</strong>', r,
      'On aligne les virgules et on complète avec des 0 pour avoir autant de chiffres après la virgule (' + dS(a) + ' = ' + str8(...meme8(a, b).slice(0, 1), Math.max(a[1], b[1])) + ').', [{ m: dS(a) + ' − ' + dS(b) + ' = ' + dS(r) }], 'o8-sous');
  }
  const o8AddF = () => o8Add(false), o8AddD = () => o8Add(true), o8SousF = () => o8Sous(false), o8SousD = () => o8Sous(true);
  function o8Trou() {
    const plus = Math.random() < 0.55; let a, b, c;
    do { a = nb8(10, 999, rnd(0, 2)); b = nb8(1, 99, rnd(1, 2)); c = plus ? add8(a, b) : sub8(a, b); } while (c[0] <= 0);
    const L = [red8(a), red8(b), c], r = rnd(0, 2), k = rnd(0, chiffres8(L[r]).length - 1), rep = +chiffres8(L[r])[k];
    return fnQ('Quel chiffre faut-il écrire à la place du <strong>?</strong> pour que l’opération soit juste ?' + pose8(L, plus ? '+' : '−', { r, k }), Q(rep),
      'On regarde la colonne du ? : on refait le calcul de cette colonne en tenant compte des retenues.', [{ m: 'L’opération complète : ' + dS(L[0]) + (plus ? ' + ' : ' − ') + dS(L[1]) + ' = ' + dS(L[2]) }, { m: 'Le chiffre caché est ' + rep + '.' }],
      'o8-trou', { prefixe: '? = ' });
  }
  // somme « sans les retenues » (piège)
  function sansRetenue8(a, b) { const [x, y, d] = meme8(a, b), X = String(x), Y = String(y), n = Math.max(X.length, Y.length); let s = '';
    for (let i = 0; i < n; i++) { const u = +(X[X.length - 1 - i] || 0) + +(Y[Y.length - 1 - i] || 0); s = (u % 10) + s; } return red8([+s, d]); }
  function o8Piege() {
    const a = nb8(10, 99, rnd(0, 1)), b = nb8(10, 99, 2), r = add8(a, b);
    const mal = red8([a[0] + b[0], Math.max(a[1], b[1])]), sr = sansRetenue8(a, b), autres = [dS(mal), dS(sr), dS(add8(r, [1, 1])), dS(add8(r, [10, 0]))].filter((x) => x !== dS(r));
    return qcmUniq('o8-piege', 'Quel est le résultat de <strong>' + dS(a) + ' + ' + dS(b) + '</strong> ?', dS(r), autres.slice(0, 3),
      'Attention : on aligne les virgules (pas les derniers chiffres) et on n’oublie pas les retenues.', [{ m: dS(a) + ' + ' + dS(b) + ' = ' + dS(r) }, { m: dS(mal) + ' : on a aligné les derniers chiffres au lieu des virgules.' }], 'Choisis :');
  }
  // --- mission 3 : multiplier des décimaux ---
  function o8Virgule() {
    let a, b, p; do { a = court8(); b = court8(); p = a[0] * b[0]; } while (p % 10 === 0 || a[1] + b[1] < 1 || a[1] + b[1] > 6);
    const d = a[1] + b[1], bon = dS([p, d]), autres = [d - 1, d + 1, d - 2, d + 2].filter((k) => k >= 0 && k !== d).map((k) => dS([p, k]));
    return qcmUniq('o8-virgule', 'Sans les virgules : ' + dS([a[0], 0]) + ' × ' + dS([b[0], 0]) + ' = ' + dS([p, 0]) + '.<br>Combien vaut <strong>' + dS(a) + ' × ' + dS(b) + '</strong> ?', bon, autres.slice(0, 3),
      'On compte les chiffres après la virgule des deux facteurs, et on en met autant au résultat (en ajoutant des 0 devant si besoin).', [{ m: dS(a) + ' a ' + a[1] + ' chiffre' + (a[1] > 1 ? 's' : '') + ' après la virgule, ' + dS(b) + ' en a ' + b[1] + ' : le résultat en a ' + d + '.' }, { m: dS(a) + ' × ' + dS(b) + ' = ' + bon }], 'Choisis :');
  }
  function o8NbDec() {
    let a, b; do { a = court8(); b = court8(); } while ((a[0] * b[0]) % 10 === 0 || a[1] + b[1] < 1);
    return fnQ('Combien de chiffres après la virgule aura le résultat de <strong>' + dS(a) + ' × ' + dS(b) + '</strong> ?', Q(a[1] + b[1]),
      'On additionne les nombres de chiffres après la virgule des deux facteurs.', [{ m: a[1] + ' + ' + b[1] + ' = ' + (a[1] + b[1]) }, { m: dS(a) + ' × ' + dS(b) + ' = ' + dS(mul8(a, b)) }], 'o8-nbdec', { prefixe: '', suffixe: 'chiffre(s)' });
  }
  function o8Mult(dur) {
    let a, b; if (dur) { a = nb8(1, 30, 2); b = nb8(1, 9, 1); } else { a = nb8(1, 20, 1); b = ent8(rnd(2, 9)); }
    const r = mul8(a, b);
    return nbQ8('Calcule (pose la multiplication sur ton brouillon) : <strong>' + dS(a) + ' × ' + dS(b) + '</strong>', r,
      'On multiplie sans les virgules, puis on place la virgule : autant de chiffres après la virgule que dans les deux facteurs réunis.', [{ m: dS([a[0], 0]) + ' × ' + dS([b[0], 0]) + ' = ' + dS([a[0] * b[0], 0]) }, { m: dS(a) + ' × ' + dS(b) + ' = ' + dS(r) }], 'o8-mult');
  }
  const o8MultF = () => o8Mult(false), o8MultD = () => o8Mult(true);
  // --- mission 4 : problèmes ---
  function o8Operation() {
    const cas = rnd(1, 5); let e, bon, autres, op;
    if (cas === 1) { const n = rnd(3, 12), x = dS(nb8(1, 9, 2)); e = 'Combien pèsent ' + n + ' pains de ' + x + ' kg chacun ?'; bon = n + ' × ' + x; autres = [n + ' + ' + x, x + ' − ' + n, x + ' ÷ ' + n]; op = 'Plusieurs fois la même quantité : on multiplie.'; }
    else if (cas === 2) { const n = rnd(4, 8), s = dS(nb8(40, 110, 1)); e = 'J’ai ' + n + ' notes dont la somme fait ' + s + ' points. Quelle est ma moyenne ?'; bon = s + ' ÷ ' + n; autres = [n + ' + ' + s, n + ' × ' + s, n + ' ÷ ' + s]; op = 'On partage le total en ' + n + ' parts égales : on divise.'; }
    else if (cas === 3) { const k = dS(nb8(1, 6, 1)), p = dS(nb8(1, 9, 2)); e = 'Jérémy achète ' + k + ' kg d’abricots à ' + p + ' € le kilogramme. Combien paie-t-il ?'; bon = k + ' × ' + p; autres = [k + ' + ' + p, p + ' − ' + k, p + ' ÷ ' + k]; op = 'Prix d’un kilogramme × nombre de kilogrammes : on multiplie.'; }
    else if (cas === 4) { const a = nb8(1, 4, 1), b = nb8(5, 15, 1); e = 'Je raccourcis de ' + dS(a) + ' cm un segment qui mesure ' + dS(b) + ' cm. Combien mesure le segment obtenu ?'; bon = dS(b) + ' − ' + dS(a); autres = [dS(a) + ' − ' + dS(b), dS(a) + ' × ' + dS(b), dS(b) + ' + ' + dS(a)]; op = 'Raccourcir, c’est enlever : on soustrait (le plus grand moins le plus petit).'; }
    else { const a = dS(nb8(10, 40, 2)), b = dS(nb8(5, 30, 2)); e = 'J’achète un pantalon à ' + a + ' € et un pull à ' + b + ' €. Combien ai-je payé ?'; bon = a + ' + ' + b; autres = [a + ' × ' + b, a + ' − ' + b, a + ' ÷ ' + b]; op = 'On réunit deux prix : on additionne.'; }
    return qcmUniq('o8-operation', e + '<br><em>Choisis l’opération, sans faire le calcul.</em>', bon, autres, 'On se demande ce que l’on fait : réunir (+), enlever (−), répéter (×) ou partager (÷).', [{ m: op }, { m: 'Calcul : ' + bon }], 'Quelle opération ?');
  }
  function o8Probleme(niv) {
    const cas = niv === 1 ? rnd(1, 3) : niv === 2 ? rnd(3, 6) : rnd(5, 8);
    if (cas === 1) { const a = nb8(10, 40, 2), b = nb8(8, 30, 2), r = add8(a, b);
      return nbQ8('Au centre commercial, j’achète un pantalon à ' + dS(a) + ' € et un pull à ' + dS(b) + ' €. Combien ai-je payé ?', r, 'On additionne les deux prix.', [{ m: dS(a) + ' + ' + dS(b) + ' = ' + dS(r) + ' €' }], 'o8-pb', { suffixe: '€' }); }
    if (cas === 2) { const y = rnd(1500, 1950), a = rnd(40, 99);
      return nbQ8('Une tortue géante est née en ' + y + ' et a vécu ' + a + ' ans. En quelle année est-elle morte ?', ent8(y + a), 'Année de naissance + âge = année de la mort.', [{ m: y + ' + ' + a + ' = ' + (y + a) }], 'o8-pb', { prefixe: 'En ' }); }
    if (cas === 3) { const y = rnd(1700, 2020), a = rnd(60, 200);
      return nbQ8('Un vieux chêne a été abattu en ' + y + ', à l’âge de ' + a + ' ans. En quelle année a-t-il poussé ?', ent8(y - a), 'On remonte le temps : on soustrait l’âge.', [{ m: y + ' − ' + a + ' = ' + (y - a) }], 'o8-pb', { prefixe: 'En ' }); }
    if (cas === 4) { const n = rnd(2, 4), p = nb8(0, 2, 2), g = nb8(1, 5, 2), achats = add8(mul8(ent8(n), p), g), B = [Math.floor(achats[0] / P10(achats[1]) / 5) * 5 + pick([5, 10]), 0], r = sub8(B, achats);
      if (p[0] < 50) return o8Probleme(niv);
      return nbQ8('Slimane achète ' + n + ' baguettes à ' + dS(p) + ' € l’une et un gâteau à ' + dS(g) + ' €. Il paie avec un billet de ' + B[0] + ' €. Combien la boulangère lui rend-elle ?', r,
        'On calcule d’abord le prix total des achats, puis on l’enlève du billet.', [{ m: 'Achats : ' + n + ' × ' + dS(p) + ' + ' + dS(g) + ' = ' + dS(achats) + ' €' }, { m: 'Monnaie : ' + B[0] + ' − ' + dS(achats) + ' = ' + dS(r) + ' €' }], 'o8-pb', { suffixe: '€' }); }
    if (cas === 5) { const n = rnd(90, 165), h = nb8(3, 6, 2), r = mul8(ent8(n), h);
      return nbQ8('Une tour a ' + n + ' étages. Chaque étage mesure ' + dS(h) + ' m de haut. Quelle est la hauteur de la tour ?', r, 'Nombre d’étages × hauteur d’un étage.', [{ m: n + ' × ' + dS(h) + ' = ' + dS(r) + ' m' }], 'o8-pb', { suffixe: 'm' }); }
    if (cas === 6) { const c = nb8(10, 40, 2), k = rnd(2, 4), r = mul8(ent8(4 * k), c);
      return nbQ8('Advija court autour d’un terrain carré de ' + dS(c) + ' m de côté. Elle fait ' + k + ' tours. Quelle distance a-t-elle parcourue ?', r, 'Un tour = le périmètre du carré = 4 × côté.', [{ m: 'Un tour : 4 × ' + dS(c) + ' = ' + dS(mul8(ent8(4), c)) + ' m' }, { m: k + ' tours : ' + k + ' × ' + dS(mul8(ent8(4), c)) + ' = ' + dS(r) + ' m' }], 'o8-pb', { suffixe: 'm' }); }
    if (cas === 7) { const L = rnd(8, 20) * 10, l = rnd(5, L / 10 - 1) * 10, e = nb8(2, 5, 1), per = 2 * (L + l), r = mul8(ent8(2), sub8(ent8(per), e));
      return nbQ8('Un éleveur clôture une prairie rectangulaire de ' + L + ' m de long et ' + l + ' m de large. Il laisse une entrée de ' + dS(e) + ' m sans fil, et il met <strong>deux tours</strong> de fil de fer. Quelle longueur de fil utilise-t-il ?', r,
        'Fais un schéma : périmètre du rectangle, moins l’entrée, puis deux tours.', [{ m: 'Périmètre : 2 × (' + L + ' + ' + l + ') = ' + per + ' m' }, { m: 'Sans l’entrée : ' + per + ' − ' + dS(e) + ' = ' + dS(sub8(ent8(per), e)) + ' m' }, { m: 'Deux tours : 2 × ' + dS(sub8(ent8(per), e)) + ' = ' + dS(r) + ' m' }], 'o8-pb', { suffixe: 'm' }); }
    const n = rnd(3, 12) * 100 + pick([0, 50]), p = nb8(1, 3, 1), v = add8(p, nb8(1, 2, 1)), offerts = Math.floor(n / 100), recette = mul8(ent8(n + offerts), v), cout = mul8(ent8(n), p), r = sub8(recette, cout);
    return nbQ8('L’association sportive commande ' + n + ' badges à ' + dS(p) + ' € l’unité. L’imprimeur en offre en plus un par centaine commandée. Tous les badges sont revendus ' + dS(v) + ' € l’unité. Quel est le bénéfice ?', r,
      'Bénéfice = argent de la vente − prix payé à l’imprimeur.', [{ m: 'Badges offerts : ' + offerts + ', donc ' + (n + offerts) + ' badges vendus.' }, { m: 'Vente : ' + (n + offerts) + ' × ' + dS(v) + ' = ' + dS(recette) + ' € ; achat : ' + n + ' × ' + dS(p) + ' = ' + dS(cout) + ' €' }, { m: 'Bénéfice : ' + dS(recette) + ' − ' + dS(cout) + ' = ' + dS(r) + ' €' }], 'o8-pb', { suffixe: '€' });
  }
  const o8Pb1 = () => o8Probleme(1), o8Pb2 = () => o8Probleme(2), o8Pb3 = () => o8Probleme(3);

  // --- Île 9 : division euclidienne ---
  const div9 = (a, b) => [Math.floor(a / b), a % b];
  const tirage9 = (niv) => { const b = niv === 1 ? rnd(2, 10) : niv === 2 ? rnd(3, 15) : rnd(11, 30), q = niv === 1 ? rnd(2, 12) : niv === 2 ? rnd(12, 99) : rnd(25, 250), r = rnd(niv === 1 ? 0 : 1, b - 1); return [b * q + r, b, q, r]; };
  const egal9 = (a, b, q, r) => dS(ent8(a)) + ' = ' + dS(ent8(b)) + ' × ' + dS(ent8(q)) + ' + ' + r;
  function d9Vocab() {
    if (Math.random() < 0.4) { const [e, b, a] = pick([
      ['Dans une division euclidienne, le reste doit toujours être…', 'plus petit que le diviseur', ['plus grand que le diviseur', 'égal au quotient', 'plus grand que le dividende']],
      ['La division euclidienne s’écrit…', 'Dividende = Quotient × Diviseur + Reste', ['Diviseur = Quotient × Dividende + Reste', 'Quotient = Dividende × Diviseur + Reste', 'Reste = Dividende × Quotient']],
      ['On fait une division euclidienne pour partager…', 'en parts égales une quantité qu’on ne peut pas couper', ['un nombre en deux nombres décimaux', 'une longueur en centimètres', 'un nombre en sa partie entière et sa partie décimale']],
      ['Le nombre que l’on partage s’appelle…', 'le dividende', ['le diviseur', 'le quotient', 'le reste']],
      ['Si le reste est 0, on dit que…', 'la division « tombe juste »', ['la division est fausse', 'le quotient est 0', 'le diviseur est 0']]]);
      return qcmUniq('d9-vocab', e, b, a, 'Dividende = Quotient × Diviseur + Reste, avec un reste plus petit que le diviseur.', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); }
    let a, b, q, r; do { [a, b, q, r] = tirage9(2); } while (new Set([a, b, q, r]).size < 4 || r === 0);
    const role = pick(['dividende', 'diviseur', 'quotient', 'reste']), x = { dividende: a, diviseur: b, quotient: q, reste: r }[role];
    return qcmUniq('d9-role', 'Dans la division euclidienne de ' + dS(ent8(a)) + ' par ' + b + ', on obtient : <strong>' + egal9(a, b, q, r) + '</strong>.<br>Que représente le nombre <strong>' + dS(ent8(x)) + '</strong> ?', 'le ' + role, ['le dividende', 'le diviseur', 'le quotient', 'le reste'].filter((s) => s !== 'le ' + role),
      'Dividende = Quotient × Diviseur + Reste.', [{ m: dS(ent8(a)) + ' est le dividende, ' + b + ' le diviseur, ' + q + ' le quotient et ' + r + ' le reste.' }], 'Choisis :');
  }
  function d9Egalite() {
    let a, b, q, r; do { [a, b, q, r] = tirage9(2); } while (r === 0 || q < 3 || b * r + q === a);
    const bon = egal9(a, b, q, r), autres = [dS(ent8(a)) + ' = ' + b + ' × ' + (q - 1) + ' + ' + (r + b), dS(ent8(b)) + ' = ' + dS(ent8(a)) + ' × ' + q + ' + ' + r, dS(ent8(a)) + ' = ' + b + ' × ' + q + ' − ' + r];
    return qcmUniq('d9-egalite', 'Quelle égalité traduit la <strong>division euclidienne</strong> de ' + dS(ent8(a)) + ' par ' + b + ' ?', bon, autres,
      'Dividende = Quotient × Diviseur + Reste, et le reste doit être plus petit que le diviseur.', [{ m: dS(ent8(a)) + ' ÷ ' + b + ' : quotient ' + q + ', reste ' + r + ' (' + r + ' < ' + b + ').' }, { m: 'Attention : ' + autres[0] + ' est juste, mais le reste ' + (r + b) + ' est plus grand que ' + b + '.' }], 'Choisis :');
  }
  function d9Verif() {
    let a, b, q, r; do { [a, b, q, r] = tirage9(rnd(1, 2)); } while (q < 3);
    const cas = pick(['ok', 'reste', 'faux']), qui = pick(PRENOMS6);
    const ecrit = cas === 'ok' ? [q, r] : cas === 'reste' ? [q - 1, r + b] : [q, r + pick([1, 2, -1].filter((k) => r + k >= 0 && r + k < b && k !== 0))];
    if (ecrit[1] == null || Number.isNaN(ecrit[1])) return d9Verif();
    const bon = { ok: 'Oui, c’est juste', reste: 'Non : le reste est trop grand', faux: 'Non : le calcul est faux' }[cas];
    return qcmUniq('d9-verif', qui + ' écrit : <strong>' + dS(ent8(a)) + ' = ' + b + ' × ' + ecrit[0] + ' + ' + ecrit[1] + '</strong>.<br>Est-ce la division euclidienne de ' + dS(ent8(a)) + ' par ' + b + ' ?', bon, ['Oui, c’est juste', 'Non : le reste est trop grand', 'Non : le calcul est faux'].filter((s) => s !== bon),
      'On vérifie deux choses : le calcul (quotient × diviseur + reste) et le reste plus petit que le diviseur.', [{ m: b + ' × ' + ecrit[0] + ' + ' + ecrit[1] + ' = ' + dS(ent8(b * ecrit[0] + ecrit[1])) + (b * ecrit[0] + ecrit[1] === a ? ' : le calcul est juste.' : ' ≠ ' + dS(ent8(a)) + ' : le calcul est faux.') }, { m: 'La bonne égalité : ' + egal9(a, b, q, r) }], 'Choisis :');
  }
  function d9Calcul(niv) {
    const [a, b, q, r] = tirage9(niv), quoi = Math.random() < 0.55 ? 'quotient' : 'reste';
    return fnQ('On effectue la division euclidienne de <strong>' + dS(ent8(a)) + '</strong> par <strong>' + b + '</strong>. Quel est le <strong>' + quoi + '</strong> ?', Q(quoi === 'quotient' ? q : r),
      'On cherche combien de fois ' + b + ' « va » dans ' + dS(ent8(a)) + ' (le quotient) ; ce qui reste est plus petit que ' + b + '.', [{ m: egal9(a, b, q, r) + ' (et ' + r + ' < ' + b + ')' }, { m: 'Quotient : ' + q + ' ; reste : ' + r + '.' }], 'd9-calcul', { prefixe: quoi === 'quotient' ? 'q = ' : 'r = ' });
  }
  const d9Calc1 = () => d9Calcul(1), d9Calc2 = () => d9Calcul(2), d9Calc3 = () => d9Calcul(3);
  function d9Dividende() {
    const [a, b, q, r] = tirage9(rnd(1, 3));
    if (Math.random() < 0.6) return fnQ('Dans une division euclidienne, le diviseur est ' + b + ', le quotient est ' + q + ' et le reste est ' + r + '. Quel est le <strong>dividende</strong> ?', Q(a),
      'Dividende = Quotient × Diviseur + Reste.', [{ m: q + ' × ' + b + ' + ' + r + ' = ' + dS(ent8(a)) }], 'd9-dividende');
    return fnQ('Complète l’égalité de la division euclidienne de ' + dS(ent8(a)) + ' par ' + b + ' :<br><strong>' + dS(ent8(a)) + ' = ' + b + ' × … + ' + r + '</strong>', Q(q),
      'On enlève le reste, puis on cherche combien de fois ' + b + ' va dans le résultat.', [{ m: dS(ent8(a)) + ' − ' + r + ' = ' + dS(ent8(a - r)) + ' et ' + dS(ent8(a - r)) + ' ÷ ' + b + ' = ' + q }, { m: egal9(a, b, q, r) }], 'd9-trou', { prefixe: '… = ' });
  }
  function d9Probleme(niv) {
    const cas = niv === 1 ? pick(['chaises', 'chaisesR', 'sachets']) : niv === 2 ? pick(['sachetsR', 'cartons', 'oeufs', 'invit']) : pick(['oeufs', 'invit', 'palettes', 'carrelage', 'carreaux']);
    const T = (n, b) => div9(n, b);
    if (cas === 'chaises' || cas === 'chaisesR') { const k = rnd(4, 9), n = k * rnd(8, 15) + rnd(1, k - 1), [q, r] = T(n, k), R = cas === 'chaisesR';
      return fnQ('Il y a ' + n + ' chaises à ranger en ' + k + ' rangées égales. ' + (R ? 'Combien de chaises resteront sans rangée ?' : 'Combien de chaises y aura-t-il dans chaque rangée ?'), Q(R ? r : q),
        'On partage ' + n + ' en ' + k + ' parts égales : division euclidienne de ' + n + ' par ' + k + '.', [{ m: egal9(n, k, q, r) }, { m: R ? r + ' chaises restent sans rangée.' : q + ' chaises par rangée.' }], 'd9-pb'); }
    if (cas === 'sachets' || cas === 'sachetsR') { const s = rnd(6, 15), n = s * rnd(8, 20) + rnd(1, s - 1), [q, r] = T(n, s), R = cas === 'sachetsR';
      return fnQ('Pour une fête, on a ' + n + ' bonbons à mettre dans des sachets de ' + s + ' bonbons. ' + (R ? 'Combien restera-t-il de bonbons une fois les sachets pleins remplis ?' : 'Combien de sachets pleins peut-on faire ?'), Q(R ? r : q),
        'Division euclidienne de ' + n + ' par ' + s + '.', [{ m: egal9(n, s, q, r) }, { m: R ? 'Il reste ' + r + ' bonbons.' : q + ' sachets pleins.' }], 'd9-pb'); }
    if (cas === 'cartons') { const c = rnd(12, 30), n = c * rnd(20, 80) + rnd(1, c - 1), [q, r] = T(n, c);
      return fnQ('Une usine fabrique ' + dS(ent8(n)) + ' boîtes de conserve. On les range dans des cartons de ' + c + ' boîtes. Combien de cartons <strong>complets</strong> peut-on remplir ?', Q(q),
        'Division euclidienne de ' + dS(ent8(n)) + ' par ' + c + ' : le quotient donne les cartons complets.', [{ m: egal9(n, c, q, r) }, { m: q + ' cartons complets (et ' + r + ' boîtes en trop).' }], 'd9-pb'); }
    if (cas === 'oeufs') { const c = pick([6, 10, 12, 30]), n = c * rnd(20, 150) + rnd(1, c - 1), [q, r] = T(n, c);
      return fnQ('Dans une ferme, on a récolté ' + dS(ent8(n)) + ' œufs. On les range dans des boîtes de ' + c + ' œufs. Combien faut-il de boîtes pour ranger <strong>tous</strong> les œufs ?', Q(q + 1),
        'Attention : il faut une boîte de plus pour les œufs qui restent !', [{ m: egal9(n, c, q, r) }, { m: q + ' boîtes pleines + 1 boîte pour les ' + r + ' derniers œufs = ' + (q + 1) + ' boîtes.' }], 'd9-pb'); }
    if (cas === 'invit') { const c = rnd(12, 25), n = c * rnd(50, 150) + rnd(1, c - 1), [q, r] = T(n, c);
      return fnQ('Un collège imprime ' + dS(ent8(n)) + ' invitations. Chaque élève peut en distribuer ' + c + ' au maximum. Combien d’élèves faut-il pour distribuer <strong>toutes</strong> les invitations ?', Q(q + 1),
        'Il faut un élève de plus pour les invitations qui restent.', [{ m: egal9(n, c, q, r) }, { m: q + ' élèves en distribuent ' + c + ', et 1 élève de plus distribue les ' + r + ' dernières : ' + (q + 1) + ' élèves.' }], 'd9-pb'); }
    if (cas === 'palettes') { const c = rnd(20, 30), p = rnd(10, 20), n = c * rnd(150, 600) + rnd(1, c - 1), [q, r] = T(n, c), pal = Math.ceil(q / p);
      if (q % p === 0) return d9Probleme(niv);
      return fnQ('Une usine range ' + dS(ent8(n)) + ' boîtes dans des cartons de ' + c + '. Seuls les cartons <strong>complets</strong> sont expédiés, sur des palettes de ' + p + ' cartons. Combien faut-il de palettes ?', Q(pal),
        'D’abord les cartons complets (division par ' + c + '), puis les palettes (division par ' + p + ', sans oublier la palette incomplète).', [{ m: egal9(n, c, q, r) + ' : ' + q + ' cartons complets.' }, { m: egal9(q, p, Math.floor(q / p), q % p) + ' : ' + Math.floor(q / p) + ' palettes pleines + 1 = ' + pal + ' palettes.' }], 'd9-pb'); }
    const cote = pick([20, 25, 30, 40, 50]), nl = rnd(6, 14), nL = rnd(nl + 1, 18), l = cote * nl, L = cote * nL, total = nl * nL;
    if (cas === 'carreaux') return fnQ('On carrelle une salle rectangulaire de ' + L + ' cm sur ' + l + ' cm avec des carreaux carrés de ' + cote + ' cm de côté. Combien faut-il de carreaux en tout ?', Q(total),
      'Nombre de carreaux sur la longueur × nombre de carreaux sur la largeur.', [{ m: 'Longueur : ' + L + ' ÷ ' + cote + ' = ' + nL + ' carreaux ; largeur : ' + l + ' ÷ ' + cote + ' = ' + nl + ' carreaux.' }, { m: 'En tout : ' + nL + ' × ' + nl + ' = ' + total + ' carreaux.' }], 'd9-pb');
    const pq = pick([10, 12, 20, 25, 30]); if (total % pq === 0) return d9Probleme(niv);
    const [q, r] = div9(total, pq);
    return fnQ('Il faut ' + total + ' carreaux pour une salle de bain. Les carreaux sont vendus par paquets de ' + pq + '. Combien de paquets faut-il acheter ?', Q(q + 1),
      'Division euclidienne, puis un paquet de plus pour les carreaux qui manquent.', [{ m: egal9(total, pq, q, r) }, { m: q + ' paquets ne suffisent pas (il manque ' + r + ' carreaux) : il faut ' + (q + 1) + ' paquets.' }], 'd9-pb');
  }
  const d9Pb1 = () => d9Probleme(1), d9Pb2 = () => d9Probleme(2), d9Pb3 = () => d9Probleme(3);

  const BOSS_6E_5 = {
    golem: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Golem des Retenues : un géant de pierre couvert de chiffres">' +
      '<rect x="30" y="40" width="72" height="66" rx="14" fill="#8338ec" stroke="#fff" stroke-width="3"/><rect x="42" y="14" width="48" height="34" rx="10" fill="#8338ec" stroke="#fff" stroke-width="3"/>' +
      '<rect x="12" y="50" width="20" height="40" rx="8" fill="#6a2bc4" stroke="#fff" stroke-width="2.5"/><rect x="100" y="50" width="20" height="40" rx="8" fill="#6a2bc4" stroke="#fff" stroke-width="2.5"/>' +
      '<rect x="38" y="104" width="20" height="20" rx="5" fill="#6a2bc4" stroke="#fff" stroke-width="2.5"/><rect x="74" y="104" width="20" height="20" rx="5" fill="#6a2bc4" stroke="#fff" stroke-width="2.5"/>' +
      '<circle cx="57" cy="30" r="6" fill="#ffb703"/><circle cx="75" cy="30" r="6" fill="#ffb703"/><path d="M56 41 h20" stroke="#22223b" stroke-width="3" stroke-linecap="round"/>' +
      '<text x="66" y="68" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">+1</text><text x="66" y="94" text-anchor="middle" font-size="14" font-weight="900" fill="#ffb703">× −</text></svg>',
    ogre: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="L’Ogre Partageur : un ogre avec une part de gâteau">' +
      '<ellipse cx="66" cy="74" rx="48" ry="46" fill="#8338ec" stroke="#fff" stroke-width="3"/><path d="M30 40 l-8 -22 l18 12 M102 40 l8 -22 l-18 12" fill="#ffb703" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="60" r="10" fill="#fff"/><circle cx="82" cy="60" r="10" fill="#fff"/><circle cx="52" cy="62" r="4.5" fill="#22223b"/><circle cx="80" cy="62" r="4.5" fill="#22223b"/>' +
      '<path d="M44 88 q22 16 44 0" fill="#22223b" stroke="#fff" stroke-width="2.5"/><path d="M52 90 l3 6 l3 -5 M74 90 l3 6 l3 -5" fill="#fff"/>' +
      '<text x="66" y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#ffb703">÷</text><text x="112" y="120" text-anchor="middle" font-size="13" font-weight="900" fill="#ffb703">r</text></svg>'
  };
  const O8 = { vocab: o8Vocab, phrase: o8Phrase, phraseCalc: o8PhraseCalc, addF: o8AddF, addD: o8AddD, sousF: o8SousF, sousD: o8SousD, trou: o8Trou, piege: o8Piege,
    virgule: o8Virgule, nbDec: o8NbDec, multF: o8MultF, multD: o8MultD, operation: o8Operation, pb1: o8Pb1, pb2: o8Pb2, pb3: o8Pb3 };
  const D9 = { vocab: d9Vocab, egalite: d9Egalite, verif: d9Verif, calc1: d9Calc1, calc2: d9Calc2, calc3: d9Calc3, dividende: d9Dividende, pb1: d9Pb1, pb2: d9Pb2, pb3: d9Pb3 };
  THEMES.push({
    id: 'operations-6e', classes: ['6e'], domaine: 'Opérations', titre: 'Addition, soustraction, multiplication',
    resume: 'Somme, différence, produit ; calculs posés avec des décimaux ; placer la virgule d’un produit ; résoudre des problèmes.', consigne: 'Calculer',
    niveaux: [
      { nom: 'Vocabulaire et additions', gen: () => pick([O8.vocab, O8.phrase, O8.phraseCalc, O8.addF, O8.sousF, O8.trou])() },
      { nom: 'Calculs posés et multiplications', gen: () => pick([O8.addD, O8.sousD, O8.trou, O8.piege, O8.virgule, O8.nbDec, O8.multF, O8.multD])() },
      { nom: 'Résoudre des problèmes', gen: () => pick([O8.operation, O8.pb1, O8.pb2, O8.pb3, O8.pb3, O8.pbAS1, O8.pbAS2])() }
    ]
  });
  THEMES.find((t) => t.id === 'operations-6e').cours = { base: p('Addition → somme (des termes). Soustraction → différence (des termes). Multiplication → produit (des facteurs).') + p('Addition et soustraction posées : on aligne les virgules, on commence par la droite, on n’oublie pas les retenues.'),
    niv: { 2: p('Multiplication : on pose sans les virgules, puis le résultat a autant de chiffres après la virgule que les deux facteurs réunis. Exemple : 127 × 24 = 3 048, donc 12,7 × 2,4 = 30,48.'),
      3: p('Réunir → +. Enlever, écart → −. Répéter la même quantité → ×. Partager en parts égales → ÷.') } };
  THEMES.push({
    id: 'division-6e', classes: ['6e'], domaine: 'Opérations', titre: 'Division euclidienne',
    resume: 'Dividende, diviseur, quotient, reste ; l’égalité de la division euclidienne ; problèmes de partage.', consigne: 'Diviser',
    niveaux: [
      { nom: 'Vocabulaire et égalité', gen: () => pick([D9.vocab, D9.vocab, D9.egalite, D9.verif, D9.calc1])() },
      { nom: 'Quotient et reste', gen: () => pick([D9.calc2, D9.calc2, D9.calc3, D9.dividende, D9.verif])() },
      { nom: 'Problèmes de partage', gen: () => pick([D9.pb1, D9.pb2, D9.pb3, D9.pb3])() }
    ]
  });
  THEMES.find((t) => t.id === 'division-6e').cours = { base: p('Division euclidienne : Dividende = Quotient × Diviseur + Reste, avec le reste <strong>plus petit que le diviseur</strong>.') + p('Exemple : 1 133 = 113 × 10 + 3.'),
    niv: { 3: p('Lis bien la question : « combien de sachets pleins ? » → le quotient. « Combien en faut-il pour tout ranger ? » → le quotient + 1 s’il y a un reste.') } };

  /* =====================================================================
     6e · CHAPITRE « FRACTIONS : ÉGALITÉ, COMPARAISON, QUOTIENT » (île 11)
     + problèmes d'addition et de soustraction (île 8)
     ===================================================================== */
  function o8PbAS(etape) {
    const cas = rnd(1, 5);
    if (cas === 1) { const a = nb8(20, 45, 2), b = nb8(5, 20, 1), r = add8(a, b);
      return nbQ8('Un automobiliste met ' + dS(a) + ' L d’essence dans son réservoir. Il y avait déjà ' + dS(b) + ' L. Combien y a-t-il d’essence dans le réservoir maintenant ?', r, 'On réunit deux quantités : on additionne.', [{ m: dS(a) + ' + ' + dS(b) + ' = ' + dS(r) + ' L' }], 'o8-pbas', { suffixe: 'L' }); }
    if (cas === 2) { const a = nb8(2, 5, 2), b = nb8(1, 3, 2), B = ent8(pick([10, 20])), r = sub8(B, add8(a, b));
      return nbQ8('Maxime a ' + B[0] + ' €. Il achète un cahier à ' + dS(a) + ' € et un stylo à ' + dS(b) + ' €. Combien va-t-il recevoir en monnaie ?', r, 'On calcule le total des achats, puis on l’enlève de la somme donnée.', [{ m: 'Achats : ' + dS(a) + ' + ' + dS(b) + ' = ' + dS(add8(a, b)) + ' €' }, { m: 'Monnaie : ' + B[0] + ' − ' + dS(add8(a, b)) + ' = ' + dS(r) + ' €' }], 'o8-pbas', { suffixe: '€' }); }
    if (cas === 3) { const c = nb8(1, 4, 2), e = nb8(0, 2, 2), s = nb8(3, 6, 2), tot = add8(add8(c, e), mul8(ent8(2), s)), fin = etape === 2 || Math.random() < 0.5, r = fin ? sub8(ent8(20), tot) : tot;
      if (e[0] < 50 || tot[0] / P10(tot[1]) >= 20) return o8PbAS(etape);
      return nbQ8('Pour un pique-nique, Jade achète un paquet de chips à ' + dS(c) + ' €, une bouteille d’eau à ' + dS(e) + ' € et 2 sandwichs à ' + dS(s) + ' € chacun. ' + (fin ? 'Elle paie avec un billet de 20 €. Combien lui reste-t-il ?' : 'Combien dépense-t-elle en tout ?'), r,
        'Attention aux 2 sandwichs ! On additionne tous les achats' + (fin ? ', puis on enlève le total des 20 €.' : '.'), [{ m: 'Dépense : ' + dS(c) + ' + ' + dS(e) + ' + 2 × ' + dS(s) + ' = ' + dS(tot) + ' €' }].concat(fin ? [{ m: 'Reste : 20 − ' + dS(tot) + ' = ' + dS(r) + ' €' }] : []), 'o8-pbas', { suffixe: '€' }); }
    if (cas === 4) { const a = nb8(20, 40, 2), b = nb8(10, 25, 2), p = nb8(8, 15, 2), fin = Math.random() < 0.6, g = add8(a, b), r = fin ? sub8(g, p) : g;
      return nbQ8('Au marché, Léon gagne ' + dS(a) + ' € avec les pommes et ' + dS(b) + ' € avec les bananes. Il paie ensuite ' + dS(p) + ' € pour son emplacement. ' + (fin ? 'Combien lui reste-t-il ?' : 'Combien a-t-il gagné avant de payer l’emplacement ?'), r,
        fin ? 'On additionne les gains, puis on enlève le prix de l’emplacement.' : 'On additionne les deux gains.', [{ m: 'Gains : ' + dS(a) + ' + ' + dS(b) + ' = ' + dS(g) + ' €' }].concat(fin ? [{ m: 'Reste : ' + dS(g) + ' − ' + dS(p) + ' = ' + dS(r) + ' €' }] : []), 'o8-pbas', { suffixe: '€' }); }
    const M3 = shuffle([['le mont Fuji', 3776], ['le mont Elbrouz', 5642], ['le Kilimandjaro', 5895], ['le mont Blanc', 4806], ['l’Aconcagua', 6961], ['le Denali', 6190]]).slice(0, 3), [x, y] = M3[0][1] > M3[1][1] ? [M3[0], M3[1]] : [M3[1], M3[0]];
    const liste = M3.map((m) => m[0][0].toUpperCase() + m[0].slice(1) + ' : ' + dS(ent8(m[1])) + ' m').join(' ; '), tot = Math.random() < 0.4;
    const r = tot ? M3[0][1] + M3[1][1] + M3[2][1] : x[1] - y[1];
    return nbQ8('Hauteurs de sommets : ' + liste + '. ' + (tot ? 'Si on additionne les trois hauteurs, quelle hauteur obtient-on ?' : 'De combien de mètres ' + x[0] + ' dépasse-t-il ' + y[0] + ' ?'), ent8(r),
      tot ? 'On additionne les trois hauteurs.' : 'L’écart entre deux hauteurs : la plus grande moins la plus petite.', [{ m: tot ? M3.map((m) => dS(ent8(m[1]))).join(' + ') + ' = ' + dS(ent8(r)) + ' m' : dS(ent8(x[1])) + ' − ' + dS(ent8(y[1])) + ' = ' + dS(ent8(r)) + ' m' }], 'o8-pbas', { suffixe: 'm' });
  }
  const o8PbAS1 = () => o8PbAS(1), o8PbAS2 = () => o8PbAS(2);

  // --- fractions ---
  const fr11 = (n, d) => F(n, d);
  const pgcd11 = (a, b) => (b ? pgcd11(b, a % b) : a);
  const irr11 = (dMax) => { let n, d; do { d = rnd(2, dMax); n = rnd(1, 2 * d); } while (pgcd11(n, d) !== 1 || n === d); return [n, d]; };
  function f11Egal() {
    const [n, d] = irr11(9), k = rnd(2, 9), cas = rnd(1, 4);
    if (cas <= 2) { const haut = cas === 1, trou = haut ? n * k : d * k;
      return fnQ(fr11(n, d) + ' = ' + (haut ? fr11(TROU, d * k) : fr11(n * k, TROU)), Q(trou), 'On multiplie le numérateur et le dénominateur par le même nombre.',
        [{ m: fr11(n, d) + ' = ' + fr11(n + ' × ' + k, d + ' × ' + k) + ' = ' + fr11(n * k, d * k) }], 'f11-egal', { prefixe: '? = ', clavier: '' }); }
    if (cas === 3) { const haut = Math.random() < 0.5, trou = haut ? n : d;
      return fnQ(fr11(n * k, d * k) + ' = ' + (haut ? fr11(TROU, d) : fr11(n, TROU)), Q(trou), 'On divise le numérateur et le dénominateur par le même nombre.',
        [{ m: fr11(n * k, d * k) + ' = ' + fr11(n * k + ' ÷ ' + k, d * k + ' ÷ ' + k) + ' = ' + fr11(n, d) }], 'f11-egal', { prefixe: '? = ', clavier: '' }); }
    const parDen = Math.random() < 0.5;
    return fnQ('Quelle est la fraction égale à ' + fr11(n, d) + ' qui a pour ' + (parDen ? 'dénominateur ' + d * k : 'numérateur ' + n * k) + ' ?', Q(n * k, d * k),
      (parDen ? d + ' × ' + k + ' = ' + d * k : n + ' × ' + k + ' = ' + n * k) + ' : on multiplie aussi l’autre nombre par ' + k + '.', [{ m: fr11(n, d) + ' = ' + fr11(n + ' × ' + k, d + ' × ' + k) + ' = ' + fr11(n * k, d * k) }], 'f11-egal2', { clavier: '/', prefixe: '' });
  }
  function f11Laquelle() {
    const [n, d] = irr11(9), k = rnd(2, 9), bon = fr11(n * k, d * k), a = rnd(1, 6);
    const autres = [fr11(n + a, d + a), fr11(d * k, n * k), fr11(n * k + 1, d * k), fr11(n * k, d * k + k), fr11(n + k, d * k)];
    return qcmUniq('f11-laquelle', 'Quelle fraction est égale à ' + fr11(n, d) + ' ?', bon, shuffle(autres),
      'Fractions égales : on multiplie (ou divise) le numérateur ET le dénominateur par le même nombre. Ajouter le même nombre ne marche pas !', [{ m: fr11(n, d) + ' = ' + fr11(n + ' × ' + k, d + ' × ' + k) + ' = ' + bon }], 'Choisis :');
  }
  const SIGNES11 = ['<', '>', '='];
  const cmp11 = (a, b, c, d) => (a * d < b * c ? '<' : a * d > b * c ? '>' : '=');
  function f11Un() {
    const d = rnd(2, 40), n = pick([rnd(1, d - 1), rnd(d + 1, 3 * d), d, rnd(Math.max(1, d - 2), d + 2)]), s = cmp11(n, d, 1, 1);
    return qcmUniq('f11-un', 'Complète avec <, > ou = : ' + fr11(n, d) + ' … 1', s, SIGNES11.filter((x) => x !== s),
      'Numérateur plus petit que le dénominateur → plus petit que 1. Plus grand → plus grand que 1. Égaux → égal à 1.', [{ m: n + (s === '<' ? ' < ' : s === '>' ? ' > ' : ' = ') + d + ' donc ' + fr11(n, d) + ' ' + s + ' 1' }], 'Choisis le signe :');
  }
  function f11Comparer(niv) {
    let a, b, c, d, k;
    if (niv === 1) { b = rnd(3, 30); d = b; do { a = rnd(1, 2 * b); c = rnd(1, 2 * b); } while (a === c); }
    else { b = rnd(2, 9); k = rnd(2, niv === 2 ? 5 : 9); d = b * k; do { a = rnd(1, 2 * b); c = rnd(1, 2 * d); } while (pgcd11(a, b) !== 1 || a * k === c && niv === 2); if (Math.random() < 0.5) [a, b, c, d] = [c, d, a, b]; }
    const s = cmp11(a, b, c, d), m = Math.max(b, d), A = a * m / b, C = c * m / d;
    return qcmUniq('f11-comparer', 'Complète avec <, > ou = : ' + fr11(a, b) + ' … ' + fr11(c, d), s, SIGNES11.filter((x) => x !== s),
      b === d ? 'Même dénominateur : la plus grande fraction est celle qui a le plus grand numérateur.' : 'On écrit les deux fractions avec le même dénominateur, puis on compare les numérateurs.',
      (b === d ? [] : [{ m: (b < d ? fr11(a, b) + ' = ' + fr11(A, m) : fr11(c, d) + ' = ' + fr11(C, m)) }]).concat([{ m: fr11(A, m) + ' ' + s + ' ' + fr11(C, m) + ' donc ' + fr11(a, b) + ' ' + s + ' ' + fr11(c, d) }]), 'Choisis le signe :');
  }
  const f11Cmp1 = () => f11Comparer(1), f11Cmp2 = () => f11Comparer(2), f11Cmp3 = () => f11Comparer(3);
  function f11Ranger() {
    const b = rnd(2, 6), m = b * pick([2, 3, 4]), dens = [b, m, m % (2 * b) === 0 ? 2 * b : m];
    const fr = []; let essais = 0;
    while (fr.length < 4 && essais++ < 200) { const de = pick(dens), nu = rnd(1, 2 * de); if (fr.every(([x, y]) => x * de !== nu * y)) fr.push([nu, de]); }
    if (fr.length < 4) return f11Ranger();
    const croissant = Math.random() < 0.6, tri = fr.slice().sort((p, q) => (croissant ? p[0] * q[1] - q[0] * p[1] : q[0] * p[1] - p[0] * q[1]));
    const txt = (L) => L.map(([x, y]) => fr11(x, y)).join(croissant ? ' < ' : ' > ');
    const faux = [tri.slice().reverse(), [tri[1], tri[0], tri[2], tri[3]], [tri[0], tri[2], tri[1], tri[3]], [tri[0], tri[1], tri[3], tri[2]], fr.slice().sort((p, q) => p[0] - q[0])].map(txt);
    return qcmUniq('f11-ranger', 'Range dans l’ordre <strong>' + (croissant ? 'croissant' : 'décroissant') + '</strong> : ' + fr.map(([x, y]) => fr11(x, y)).join(' ; '), txt(tri), faux.filter((t) => t !== txt(tri)),
      'On écrit toutes les fractions avec le même dénominateur (' + m + '), puis on range les numérateurs.', [{ m: fr.map(([x, y]) => fr11(x, y) + ' = ' + fr11(x * m / y, m)).join(' ; ') }, { m: txt(tri) }], 'Choisis :');
  }
  function f11Quotient(niv) {
    const a = rnd(2, 12); let b; do { b = rnd(2, 25); } while (b === a || b % a === 0);
    const cas = niv === 1 ? pick([1, 2]) : niv === 2 ? pick([2, 3, 4]) : pick([3, 4, 5]);
    const prop = 'La fraction ' + fr11('b', 'a') + ' est le nombre qui, multiplié par a, donne b : a × ' + fr11('b', 'a') + ' = b.';
    if (cas === 1) return fnQ(a + ' × ' + fr11(b, a) + ' = …', Q(b), prop, [{ m: a + ' × ' + fr11(b, a) + ' = ' + b }], 'f11-quot', { clavier: '' });
    if (cas === 2) return fnQ(fr11(b, a) + ' × ' + a + ' = …', Q(b), prop, [{ m: fr11(b, a) + ' × ' + a + ' = ' + b }], 'f11-quot', { clavier: '' });
    if (cas === 3) return fnQ('Complète par une fraction : ' + a + ' × … = ' + b, Q(b, a), prop, [{ m: a + ' × ' + fr11(b, a) + ' = ' + b }], 'f11-quotfr', { clavier: '/', prefixe: '… = ' });
    if (cas === 4) return fnQ('Complète par une fraction : … × ' + a + ' = ' + b, Q(b, a), prop, [{ m: fr11(b, a) + ' × ' + a + ' = ' + b }], 'f11-quotfr', { clavier: '/', prefixe: '… = ' });
    const n = rnd(2, 15), d = rnd(n + 2, 160);
    return fnQ('Complète : ' + fr11(n, d) + ' × … = ' + n, Q(d), prop, [{ m: fr11(n, d) + ' × ' + d + ' = ' + n }], 'f11-quot2', { clavier: '', prefixe: '… = ' });
  }
  const f11Q1 = () => f11Quotient(1), f11Q2 = () => f11Quotient(2), f11Q3 = () => f11Quotient(3);
  O8.pbAS1 = o8PbAS1; O8.pbAS2 = o8PbAS2;
  const BOSS_6E_6 = {
    pizza: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Pizza Mangeuse de Parts : une pizza découpée avec des yeux">' +
      '<circle cx="66" cy="68" r="54" fill="#f4a261" stroke="#fff" stroke-width="3"/><circle cx="66" cy="68" r="44" fill="#e9c46a"/>' +
      '<path d="M66 68 L66 14 M66 68 L113 95 M66 68 L19 95" stroke="#9c5a1a" stroke-width="3"/><path d="M66 68 L113 41 L120 68 Z" fill="#fff" fill-opacity=".9"/>' +
      '<circle cx="46" cy="58" r="9" fill="#fff"/><circle cx="82" cy="58" r="9" fill="#fff"/><circle cx="48" cy="60" r="4" fill="#22223b"/><circle cx="80" cy="60" r="4" fill="#22223b"/>' +
      '<path d="M50 84 q16 12 32 0" fill="none" stroke="#22223b" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="96" r="5" fill="#e63946"/><circle cx="90" cy="98" r="5" fill="#e63946"/><circle cx="66" cy="34" r="5" fill="#e63946"/>' +
      '<text x="104" y="24" text-anchor="middle" font-size="16" font-weight="900" fill="#3a5bd9">¾</text></svg>'
  };
  const F11 = { egal: f11Egal, laquelle: f11Laquelle, un: f11Un, cmp1: f11Cmp1, cmp2: f11Cmp2, cmp3: f11Cmp3, ranger: f11Ranger, q1: f11Q1, q2: f11Q2, q3: f11Q3 };
  THEMES.push({
    id: 'fractions-6e', classes: ['6e'], domaine: 'Fractions', titre: 'Fractions : égalité, comparaison, quotient',
    resume: 'Fractions égales ; comparer à 1 ; comparer et ranger des fractions ; a × b/a = b.', consigne: 'Fractions',
    niveaux: [
      { nom: 'Fractions égales', gen: () => pick([F11.egal, F11.egal, F11.laquelle, F11.q1])() },
      { nom: 'Comparer des fractions', gen: () => pick([F11.un, F11.cmp1, F11.cmp2, F11.cmp3])() },
      { nom: 'Ranger, fraction quotient', gen: () => pick([F11.ranger, F11.cmp3, F11.q2, F11.q3])() }
    ]
  });
  THEMES.find((t) => t.id === 'fractions-6e').cours = { base: p('On ne change pas une fraction en multipliant (ou divisant) son numérateur et son dénominateur par un même nombre non nul.'),
    niv: { 2: p('Numérateur < dénominateur : la fraction est inférieure à 1 (et supérieure à 1 si numérateur > dénominateur).') + p('Pour comparer, on met les fractions au même dénominateur, puis on compare les numérateurs.'),
      3: p('Fraction quotient : a × ' + F('b', 'a') + ' = b. Exemple : 4 × ' + F(7, 4) + ' = 7.') } };

  /* =====================================================================
     6e · CHAPITRE 5 « FRACTIONS PARTAGE » (île 5)
     ===================================================================== */
  // figure partagée : n parts, k colorées
  function figPart5(n, k) {
    const grilles = { 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3], 10: [2, 5], 12: [3, 4], 15: [3, 5], 16: [4, 4], 20: [4, 5] };
    const type = grilles[n] && Math.random() < 0.5 ? 'rect' : n <= 12 && Math.random() < 0.7 ? 'disque' : 'barre';
    const on = shuffle([...Array(n).keys()]).slice(0, k), estOn = (i) => (type === 'barre' ? i < k : on.includes(i));
    let s = '';
    if (type === 'rect') { const [r, c] = grilles[n], w = 200 / c, h = 120 / r;
      for (let i = 0; i < n; i++) s += '<rect x="' + r1(60 + (i % c) * w) + '" y="' + r1(10 + Math.floor(i / c) * h) + '" width="' + r1(w) + '" height="' + r1(h) + '" class="' + (estOn(i) ? 'c5-on' : 'c5-off') + '"/>'; }
    else if (type === 'disque') { const O = [160, 72], R = 62;
      for (let i = 0; i < n; i++) { const a = 90 - i * 360 / n, b = a - 360 / n, A = pt6(O, a, R), B = pt6(O, b, R);
        s += n === 1 ? '<circle cx="160" cy="72" r="62" class="c5-on"/>' : '<path d="M160 72 L' + r1(A[0]) + ' ' + r1(A[1]) + ' A62 62 0 ' + (360 / n > 180 ? 1 : 0) + ' 1 ' + r1(B[0]) + ' ' + r1(B[1]) + ' Z" class="' + (estOn(i) ? 'c5-on' : 'c5-off') + '"/>'; } }
    else { const w = 280 / n; for (let i = 0; i < n; i++) s += '<rect x="' + r1(20 + i * w) + '" y="50" width="' + r1(w) + '" height="40" class="' + (estOn(i) ? 'c5-on' : 'c5-off') + '"/>'; }
    return '<svg class="fig geo6" viewBox="0 0 320 145" role="img" aria-label="Une figure partagée en parts égales">' + s + '</svg>';
  }
  // deux unités côte à côte : la première entièrement colorée, la seconde avec k parts sur n
  function figPart5x2(n, k) {
    const type = Math.random() < 0.5 ? 'disque' : 'rect', grilles = { 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3] };
    let s = '';
    [n, k].forEach((kk, u) => {
      const on = shuffle([...Array(n).keys()]).slice(0, kk), dx = u * 155;
      s += '<g class="c5-unite">';
      if (type === 'disque' || !grilles[n]) { const O = [85 + dx, 72], R = 58;
        for (let i = 0; i < n; i++) { const a = 90 - i * 360 / n, b = a - 360 / n, A = pt6(O, a, R), B = pt6(O, b, R);
          s += '<path d="M' + O[0] + ' 72 L' + r1(A[0]) + ' ' + r1(A[1]) + ' A58 58 0 ' + (360 / n > 180 ? 1 : 0) + ' 1 ' + r1(B[0]) + ' ' + r1(B[1]) + ' Z" class="' + (on.includes(i) ? 'c5-on' : 'c5-off') + '"/>'; } }
      else { const [r, c] = grilles[n], w = 120 / c, h = 110 / r;
        for (let i = 0; i < n; i++) s += '<rect x="' + r1(25 + dx + (i % c) * w) + '" y="' + r1(17 + Math.floor(i / c) * h) + '" width="' + r1(w) + '" height="' + r1(h) + '" class="' + (on.includes(i) ? 'c5-on' : 'c5-off') + '"/>'; }
      s += '</g>';
    });
    return '<svg class="fig geo6" viewBox="0 0 320 145" role="img" aria-label="Deux unités partagées en parts égales">' + s + '</svg>';
  }
  function c5Partie(plus) {
    if (plus || Math.random() < 0.3) { const n = pick([2, 3, 4, 4, 5, 6, 6, 8, 9]), k = rnd(1, n - 1);
      return fnQ('Chaque figure représente <strong>une unité</strong>. Quelle fraction d’unité est <strong>colorée</strong> en tout ?</p>' + figPart5x2(n, k) + '<p class="txt">', Q(n + k, n),
        'Chaque unité est partagée en ' + n + ' parts égales : le dénominateur est ' + n + '. On compte toutes les parts colorées, dans les deux unités.',
        [{ m: n + ' parts (la première unité) + ' + k + ' parts = ' + (n + k) + ' parts de ' + F(1, n) + ' : ' + F(n + k, n) + '.' }, { m: F(n + k, n) + ' = 1 + ' + F(k, n) + ' : c’est plus grand que 1.' }], 'c5-partie', { clavier: '/', prefixe: '' }); }
    const n = pick([2, 3, 4, 4, 5, 6, 6, 8, 8, 9, 10, 12, 12, 15, 16, 20]), k = rnd(1, n - 1);
    return fnQ('Quelle fraction de la figure est <strong>colorée</strong> ?</p>' + figPart5(n, k) + '<p class="txt">', Q(k, n), 'Le dénominateur = le nombre de parts égales ; le numérateur = le nombre de parts colorées.',
      [{ m: 'La figure a ' + n + ' parts égales, ' + k + ' sont colorées : ' + F(k, n) + '.' }], 'c5-partie', { clavier: '/', prefixe: '' });
  }
  const c5Partie1 = () => c5Partie(false), c5Partie2 = () => c5Partie(true);
  const VOCAB_5 = [
    ['Dans une fraction, le <strong>dénominateur</strong> (en bas) indique…', 'en combien de parts égales on partage l’unité', ['le nombre de parts que l’on prend', 'la taille d’une part en cm', 'le nombre d’unités']],
    ['Dans une fraction, le <strong>numérateur</strong> (en haut) indique…', 'le nombre de parts que l’on prend', ['en combien de parts on partage l’unité', 'le nombre d’unités', 'la place de la virgule']],
    ['Une fraction traduit…', 'un partage en parts égales', ['un partage en parts différentes', 'une multiplication', 'une soustraction']],
    ['Sur une demi-droite graduée, un point est repéré par…', 'son abscisse', ['son origine', 'son unité', 'son dénominateur']],
    ['Pour savoir si deux fractions sont égales, on peut…', 'multiplier le numérateur et le dénominateur par un même nombre', ['ajouter le même nombre en haut et en bas', 'enlever 1 en haut et en bas', 'échanger le numérateur et le dénominateur']]
  ];
  const c5Vocab = () => { const [e, b, a] = pick(VOCAB_5); return qcmUniq('c5-vocab', e, b, a, 'Numérateur : les parts que l’on prend. Dénominateur : le nombre de parts égales de l’unité.', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); };
  // demi-droite graduée : de a0 à a0 + U, d graduations par unité ; pts = [[nom, index]] ; reps = [[lettre, index]] repères ronds
  function dd5(a0, U, d, pts, reps, depart) {
    const x0 = 20, L = 280, pas = L / (U * d), X = (i) => r1(x0 + i * pas), y = 62;
    let s = '<line x1="10" y1="' + y + '" x2="310" y2="' + y + '" class="g6-noir"/><path d="M310 ' + y + ' l-8 -5 v10 z" class="c5-fl"/>';
    for (let i = 0; i <= U * d; i++) { const ent = i % d === 0; s += '<line x1="' + X(i) + '" y1="' + (y - (ent ? 9 : 5)) + '" x2="' + X(i) + '" y2="' + (y + (ent ? 9 : 5)) + '" class="g6-trait"/>';
      if (ent) s += '<text x="' + X(i) + '" y="' + (y + 26) + '" text-anchor="middle" class="c5-ent">' + (a0 + i / d) + '</text>'; }
    (pts || []).forEach(([n, i]) => { s += croix6(X(i), y) + etiq(X(i), y, n, 0, -12); });
    (reps || []).forEach(([n, i]) => { s += '<circle cx="' + X(i) + '" cy="' + (y - 16) + '" r="4" class="a6-rep c5-rep"/><text x="' + X(i) + '" y="' + (y - 25) + '" text-anchor="middle" class="a6-repn">' + n + '</text>'; });
    return '<svg class="fig geo6 dd6" viewBox="0 0 320 100" role="img" aria-label="Une demi-droite graduée">' + s + '</svg>';
  }
  const cadre5 = (niv) => { const d = niv === 1 ? pick([2, 3, 4, 5]) : pick([3, 4, 5, 6, 7, 8]), U = d >= 7 ? 2 : pick([3, 4].filter((u) => u * d <= 28)), a0 = niv === 3 ? rnd(2, 9) : 0; return [a0, U, d]; };
  function c5Lire(niv) {
    const [a0, U, d] = cadre5(niv); let i; do { i = rnd(1, U * d - 1); } while (i % d === 0);
    const nom = pick(['A', 'B', 'C', 'D', 'E', 'G', 'H', 'J']), num = a0 * d + i;
    return fnQ('Quelle est l’abscisse du point <strong>' + nom + '</strong> ? (écris une fraction)</p>' + dd5(a0, U, d, [[nom, i]]) + '<p class="txt">', Q(num, d),
      'On compte en combien de parts égales est partagée une unité (le dénominateur), puis le nombre de parts depuis 0 (le numérateur).',
      [{ m: 'Une unité est partagée en ' + d + ' parts égales.' }, { m: nom + ' est à ' + num + ' parts de 0' + (a0 ? ' (' + a0 + ' unités = ' + a0 * d + ' parts, plus ' + i + ')' : '') + ' : son abscisse est ' + F(num, d) + '.' }], 'c5-lire', { clavier: '/', prefixe: nom + ' : ' });
  }
  const c5Lire1 = () => c5Lire(1), c5Lire2 = () => c5Lire(2), c5Lire3 = () => c5Lire(3);
  function c5Somme() {
    const [a0, U, d] = cadre5(rnd(2, 3)); let i; do { i = rnd(1, U * d - 1); } while (i % d === 0);
    const num = a0 * d + i, e = Math.floor(num / d), r = num % d, nom = pick(['G', 'H', 'J', 'D', 'E', 'F']);
    const S = (a, b, c) => a + ' + ' + F(b, c), bon = S(e, r, d);
    return qcmUniq('c5-somme', 'Écris l’abscisse de <strong>' + nom + '</strong> comme la somme d’un entier et d’une fraction inférieure à 1.</p>' + dd5(a0, U, d, [[nom, i]]) + '<p class="txt">', bon,
      [S(e + 1, r, d), S(e, d - r, d), S(e, r, d + 1), S(e - 1 >= 0 ? e - 1 : e + 2, r, d)],
      'On compte les unités entières, puis les parts en plus.', [{ m: nom + ' est entre ' + e + ' et ' + (e + 1) + ', ' + r + ' part' + (r > 1 ? 's' : '') + ' après ' + e + ' : ' + bon + ' = ' + F(num, d) }], 'Choisis :');
  }
  function c5Placer(niv) {
    const [a0, U, d] = cadre5(niv);
    let i; do { i = rnd(1, U * d - 1); } while (i % d === 0);
    // fraction affichée : parfois écrite avec un autre dénominateur (égale)
    const num = a0 * d + i, g = pgcd11(num, d), ecr = niv >= 2 && Math.random() < 0.6 && g > 1 ? [num / g, d / g] : niv >= 2 && Math.random() < 0.4 ? [num * 2, d * 2] : [num, d];
    const pos = [i]; shuffle([i - 2, i + 2, i - 3, i + 3, i + d, i - d, 2 * i, i - 1, i + 1]).forEach((p) => { if (pos.length < 4 && p >= 0 && p <= U * d && pos.every((x) => Math.abs(x - p) >= (pos.length < 3 ? 2 : 1))) pos.push(p); });
    const L = shuffle(['A', 'B', 'C', 'D']);
    return qcmUniq('c5-placer', 'Quel repère correspond à l’abscisse <strong>' + F(ecr[0], ecr[1]) + '</strong> ?</p>' + dd5(a0, U, d, [], pos.map((p, j) => [L[j], p])) + '<p class="txt">', L[0], L.slice(1),
      'On écrit la fraction avec le dénominateur de la graduation (' + d + ' parts par unité), puis on compte les parts depuis 0.',
      [{ m: (ecr[1] !== d ? F(ecr[0], ecr[1]) + ' = ' + F(num, d) + ' ; ' : '') + F(num, d) + ' : ' + num + ' parts de ' + F(1, d) + ' depuis 0 → repère ' + L[0] + '.' }], 'Choisis :');
  }
  const c5Placer1 = () => c5Placer(1), c5Placer2 = () => c5Placer(2), c5Placer3 = () => c5Placer(3);
  // alphabet codé : A en 0, Y en 1 (24 parts), Z après
  function c5Code() {
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', x0 = 14, pas = 11.8, X = (i) => r1(x0 + i * pas), y = 50;
    let s = '<line x1="8" y1="' + y + '" x2="314" y2="' + y + '" class="g6-noir"/>';
    for (let i = 0; i < 26; i++) s += '<line x1="' + X(i) + '" y1="' + (y - 6) + '" x2="' + X(i) + '" y2="' + (y + 6) + '" class="g6-trait"/><text x="' + X(i) + '" y="' + (i % 2 ? y + 22 : y - 12) + '" text-anchor="middle" class="c5-lettre">' + ABC[i] + '</text>';
    s += '<text x="' + X(0) + '" y="' + (y + 36) + '" text-anchor="middle" class="c5-ent c5-rouge">0</text><text x="' + X(24) + '" y="' + (y + 36) + '" text-anchor="middle" class="c5-ent c5-rouge">1</text>';
    const i = rnd(1, 23), g = pgcd11(i, 24), m = pick([1, 1, 2]), ecr = g > 1 && Math.random() < 0.7 ? [i / g, 24 / g] : [i * m, 24 * m];
    const autres = [i - 1, i + 1, ecr[0] <= 25 && ecr[0] !== i ? ecr[0] : i + 2, i - 2].filter((k) => k >= 0 && k <= 25 && k !== i).map((k) => ABC[k]);
    return qcmUniq('c5-code', 'Quelle lettre est placée à l’abscisse <strong>' + F(ecr[0], ecr[1]) + '</strong> ?</p><svg class="fig geo6 dd6" viewBox="0 0 320 100" role="img" aria-label="L’alphabet sur une demi-droite graduée">' + s + '</svg><p class="txt">', ABC[i], autres,
      'Entre 0 et 1, il y a 24 parts égales : on écrit la fraction avec le dénominateur 24.', [{ m: F(ecr[0], ecr[1]) + ' = ' + F(i, 24) + ' : ' + i + ' parts après le 0 (lettre A) → ' + ABC[i] + '.' }], 'Choisis :');
  }
  // l'escargot : avancer de fractions de dénominateurs 18, 9, 6, 3, 2
  function c5Escargot() {
    const dens = [18, 9, 6, 3, 2], jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], nJ = rnd(3, 5); let pos = 0; const pas = [];
    for (let j = 0; j < nJ; j++) { let d, n, sgn; let k = 0; do { d = pick(dens); n = rnd(1, Math.max(1, Math.floor(d / 3))); sgn = j > 1 && Math.random() < 0.25 ? -1 : 1; k++; } while ((pos + sgn * n * 18 / d <= 0 || pos + sgn * n * 18 / d > 17) && k < 50);
      if (k >= 50) { sgn = 1; d = 18; n = 1; } pos += sgn * n * 18 / d; pas.push([jours[j], sgn, n, d]); }
    const fin = Math.random() < 0.5, rep = fin ? Q(18 - pos, 18) : Q(pos, 18);
    return fnQ('Joe l’escargot part de 0 sur une demi-droite graduée.<br>' + pas.map(([jo, sg, n, d]) => '• ' + jo + ' : il ' + (sg > 0 ? 'avance' : '<strong>recule</strong>') + ' de ' + F(n, d)).join('<br>') + '<br>' + (fin ? 'De quelle fraction doit-il avancer ensuite pour arriver <strong>à 1</strong> ?' : 'Quelle est son abscisse à la fin ?'), rep,
      'On écrit toutes les fractions avec le dénominateur 18, puis on ajoute (ou on enlève) les parts.', [{ m: pas.map(([, sg, n, d]) => (sg > 0 ? '+ ' : '− ') + F(n * 18 / d, 18)).join(' ') + ' → ' + F(pos, 18) }].concat(fin ? [{ m: '1 = ' + F(18, 18) + ' : il lui manque ' + F(18 - pos, 18) + '.' }] : []), 'c5-escargot', { clavier: '/', prefixe: '' });
  }
  const BOSS_6E_7 = {
    escargot: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Joe l’Escargot Géant">' +
      '<path d="M14 112 Q14 96 36 96 L104 96 Q122 96 122 112 Z" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><circle cx="62" cy="62" r="38" fill="#ffb703" stroke="#fff" stroke-width="3"/>' +
      '<path d="M62 62 m0 -26 a26 26 0 1 1 -26 26 a18 18 0 1 1 18 -18 a10 10 0 1 1 -10 10" fill="none" stroke="#9c5a1a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M106 96 L112 50 M118 96 L124 52" stroke="#3a5bd9" stroke-width="5" stroke-linecap="round"/><circle cx="112" cy="48" r="7" fill="#fff"/><circle cx="124" cy="50" r="7" fill="#fff"/><circle cx="113" cy="49" r="3" fill="#22223b"/><circle cx="125" cy="51" r="3" fill="#22223b"/>' +
      '<path d="M8 124 H124 M30 120 v8 M52 120 v8 M74 120 v8 M96 120 v8" stroke="#22223b" stroke-width="2.5"/></svg>'
  };
  const C5 = { partie: c5Partie1, partie2: c5Partie2, vocab: c5Vocab, lire1: c5Lire1, lire2: c5Lire2, lire3: c5Lire3, somme: c5Somme, placer1: c5Placer1, placer2: c5Placer2, placer3: c5Placer3, code: c5Code, escargot: c5Escargot };
  THEMES.push({
    id: 'fractions-partage-6e', classes: ['6e'], domaine: 'Fractions', titre: 'Fractions partage',
    resume: 'Partie colorée d’une figure ; lire et placer des fractions sur une demi-droite graduée ; fractions égales.', consigne: 'Fractions',
    niveaux: [
      { nom: 'Partager et lire', gen: () => pick([C5.partie, C5.partie, C5.vocab, C5.lire1, C5.placer1])() },
      { nom: 'Demi-droite graduée', gen: () => pick([C5.lire2, C5.lire3, C5.placer2, C5.somme])() },
      { nom: 'Fractions égales et défis', gen: () => pick([C5.placer3, C5.code, C5.escargot, F11.egal])() }
    ]
  });
  THEMES.find((t) => t.id === 'fractions-partage-6e').cours = { base: p('Dans ' + F('a', 'b') + ', le dénominateur b dit en combien de parts égales on partage l’unité ; le numérateur a dit combien de parts on prend.'),
    niv: { 2: p('Sur une demi-droite graduée, on compte les parts d’une unité (le dénominateur), puis le nombre de parts depuis 0 (le numérateur). ' + F(7, 3) + ' = 2 + ' + F(1, 3) + '.'),
      3: p('Pour placer ' + F(3, 4) + ' sur une graduation en douzièmes : ' + F(3, 4) + ' = ' + F(9, 12) + '.') } };

  /* =====================================================================
     6e · CHAPITRE 9 « DISTANCE ET CERCLE » (île 10)
     ===================================================================== */
  const cercle10 = (O, R, cls) => '<circle cx="' + r1(O[0]) + '" cy="' + r1(O[1]) + '" r="' + r1(R) + '" class="' + (cls || 'c10-c') + '"/>';
  // --- vocabulaire du cercle sur une figure ---
  function c10Vocab() {
    const O = [160, 95], R = 74, [Oc, P1, P2, P3, P4, P5] = nomsG(6);
    const a1 = rnd(0, 359), a2 = a1 + rnd(50, 80), a4 = a2 + rnd(100, 140), a5 = a4 + rnd(50, 90);
    const P = { [P1]: pt6(O, a1, R), [P2]: pt6(O, a2, R), [P3]: pt6(O, a2 + 180, R), [P4]: pt6(O, a4, R), [P5]: pt6(O, a5, R) };
    const angs = [a1, a2, a2 + 180, a4, a5]; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const e = ecart6(angs[i], angs[j]); if (Math.min(e, 360 - e) < 28) return c10Vocab(); }
    let s = cercle10(O, R) + ligne6(O, P[P1], 'g6-noir') + ligne6(P[P2], P[P3], 'g6-noir') + ligne6(P[P4], P[P5], 'g6-noir') + point6(O, Oc, a1 + 180);
    [[P1, a1], [P2, a2], [P3, a2 + 180], [P4, a4], [P5, a5]].forEach(([n, a]) => { s += point6(P[n], n, a); });
    const fig = '</p>' + svgG(320, 190, s, 'Un cercle, un rayon, un diamètre et une corde') + '<p class="txt">';
    const cas = pick(['rayon', 'diametre', 'corde', 'centre', 'quel']);
    if (cas === 'centre') return qcmUniq('c10-vocab', 'Quel point est le <strong>centre</strong> du cercle ?' + fig, Oc, [P1, P2, P4],
      'Le centre est le point situé à la même distance de tous les points du cercle.', [{ m: Oc + ' est le centre : ' + Oc + P1 + ' = ' + Oc + P2 + ' = …' }], 'Choisis :');
    if (cas === 'quel') return qcmUniq('c10-vocab', 'Quel segment est un <strong>diamètre</strong> du cercle ?' + fig, '[' + P2 + P3 + ']', ['[' + P4 + P5 + ']', '[' + Oc + P1 + ']', '[' + P1 + P2 + ']'],
      'Un diamètre relie deux points du cercle en passant par le centre.', [{ m: '[' + P2 + P3 + '] passe par le centre ' + Oc + ' : c’est un diamètre.' }], 'Choisis :');
    const seg = { rayon: '[' + Oc + P1 + ']', diametre: '[' + P3 + P2 + ']', corde: '[' + P4 + P5 + ']' }[cas], bon = { rayon: 'un rayon', diametre: 'un diamètre', corde: 'une corde' }[cas];
    const autres = cas === 'diametre' ? ['un rayon', 'un arc de cercle', 'le centre'] : ['un rayon', 'un diamètre', 'une corde', 'un arc de cercle'].filter((x) => x !== bon);
    return qcmUniq('c10-vocab', 'Complète : le segment <strong>' + seg + '</strong> est … du cercle.' + fig, bon, autres,
      'Rayon : du centre à un point du cercle. Diamètre : deux points du cercle, en passant par le centre. Corde : deux points du cercle.', [{ m: seg + ' est ' + bon + '.' }], 'Choisis :');
  }
  const VOCAB_10 = [
    ['Un cercle est l’ensemble des points situés…', 'à la même distance d’un point, le centre', ['sur une même droite', 'à l’intérieur d’un carré', 'à 1 cm les uns des autres']],
    ['Le diamètre d’un cercle est égal à…', '2 × le rayon', ['le rayon + 2', 'la moitié du rayon', '3 × le rayon']],
    ['Le milieu d’un diamètre est…', 'le centre du cercle', ['un point du cercle', 'une corde', 'un arc de cercle']],
    ['Quand on trace un cercle, l’écartement du compas correspond…', 'au rayon', ['au diamètre', 'à une corde', 'au périmètre']],
    ['Une portion de cercle comprise entre deux de ses points s’appelle…', 'un arc de cercle', ['une corde', 'un rayon', 'un diamètre']],
    ['Un segment qui relie deux points du cercle s’appelle…', 'une corde', ['un rayon', 'un arc', 'un centre']],
    ['Le milieu I du segment [AB] est…', 'sur [AB] et à la même distance de A et de B', ['n’importe quel point à égale distance de A et B', 'le point A', 'à 1 cm de A']],
    ['La distance d’un point A à une droite (d) se mesure…', 'sur la perpendiculaire à (d) passant par A', ['sur n’importe quel segment entre A et (d)', 'sur la parallèle à (d) passant par A', 'avec un rapporteur']]
  ];
  const c10Def = () => { const [e, b, a] = pick(VOCAB_10); return qcmUniq('c10-def', e, b, a, 'Revois le tableau du cours : centre, rayon, diamètre, corde, arc.', [{ m: 'Réponse : ' + b + '.' }], 'Choisis :'); };
  // --- rayon et diamètre ---
  function c10RD(niv) {
    const cas = niv === 1 ? rnd(1, 2) : niv === 2 ? rnd(1, 4) : rnd(3, 6);
    if (cas <= 2) { const x = niv === 1 ? ent8(rnd(1, 15)) : nb8(1, 15, 1), deR = cas === 1, r = deR ? mul8(ent8(2), x) : x, D = deR ? r : mul8(ent8(2), x), val = deR ? D : x;
      return nbQ8('Un cercle a pour ' + (deR ? 'rayon ' + dS(x) : 'diamètre ' + dS(D)) + ' cm. Quel est son <strong>' + (deR ? 'diamètre' : 'rayon') + '</strong> ?', val,
        'Diamètre = 2 × rayon (et rayon = diamètre ÷ 2).', [{ m: deR ? '2 × ' + dS(x) + ' = ' + dS(D) + ' cm' : dS(D) + ' ÷ 2 = ' + dS(x) + ' cm' }], 'c10-rd', { suffixe: 'cm' }); }
    if (cas === 3) { const c = nb8(1, 9, 1), C = mul8(ent8(2), c);
      return nbQ8('Une chèvre est attachée à un piquet par une corde de ' + dS(c) + ' m. L’herbe qu’elle peut brouter forme un disque. Quel est le <strong>diamètre</strong> de ce disque ?', C,
        'La corde est le rayon du disque.', [{ m: 'Rayon = ' + dS(c) + ' m, donc diamètre = 2 × ' + dS(c) + ' = ' + dS(C) + ' m' }], 'c10-rd', { suffixe: 'm' }); }
    if (cas === 4) { const c = rnd(2, 9), d = nb8(1, 12, 1), ok = d[0] <= c * 10;
      if (Math.abs(d[0] - c * 10) < 3) return c10RD(niv);
      return qcmUniq('c10-chevre', 'Une chèvre est attachée au point A par une corde de ' + c + ' m. Une touffe d’herbe est à ' + dS(d) + ' m de A. La chèvre peut-elle la manger ?', ok ? 'Oui' : 'Non', [ok ? 'Non' : 'Oui', 'On ne peut pas savoir'],
        'La chèvre peut atteindre tous les points à ' + c + ' m ou moins de A (un disque de rayon ' + c + ' m).', [{ m: dS(d) + (ok ? ' ≤ ' : ' > ') + c + ' : ' + (ok ? 'oui, elle peut la manger.' : 'non, c’est trop loin.') }], 'Choisis :'); }
    if (cas === 5) { const n = rnd(2, 4), r = rnd(1, 3), L = 2 * r * n, O = [160, 92], R = 78, k = R / n;
      let s = cercle10(O, R) + ligne6([O[0] - R, O[1]], [O[0] + R, O[1]], 'g6-noir');
      for (let i = 0; i < n; i++) s += cercle10([O[0] - R + k * (2 * i + 1), O[1]], k);
      s += point6([O[0] - R, O[1]], 'A', 180) + point6([O[0] + R, O[1]], 'B', 0);
      const grand = Math.random() < 0.4;
      return fnQ(n + ' petits cercles identiques sont alignés sur le diamètre [AB] du grand cercle. AB = <strong>' + L + ' cm</strong>. Quel est le rayon ' + (grand ? 'du <strong>grand</strong> cercle' : 'd’un <strong>petit</strong> cercle') + ' ?</p>' + svgG(320, 185, s, 'Des cercles alignés dans un grand cercle') + '<p class="txt">', Q(grand ? L / 2 : r),
        grand ? '[AB] est un diamètre du grand cercle : rayon = AB ÷ 2.' : 'Les ' + n + ' petits diamètres mis bout à bout font AB.', grand ? [{ m: L + ' ÷ 2 = ' + L / 2 + ' cm' }] : [{ m: 'Diamètre d’un petit cercle : ' + L + ' ÷ ' + n + ' = ' + 2 * r + ' cm' }, { m: 'Rayon : ' + 2 * r + ' ÷ 2 = ' + r + ' cm' }], 'c10-alignes', { suffixe: 'cm' }); }
    const L = pick([8, 12, 16, 20, 24, 32]), etape = rnd(2, 3), rep = L / Math.pow(2, etape);
    return fnQ('On trace le cercle de diamètre [AB], avec AB = ' + L + ' cm ; C est son centre. On trace ensuite le cercle de diamètre [CB]' + (etape === 3 ? ' ; D est son centre. Puis on trace le cercle de diamètre [DB]' : '') + '. Quel est le <strong>rayon</strong> du dernier cercle tracé ?', Q(rep),
      'À chaque étape, le nouveau diamètre est la moitié du précédent.', [{ m: 'CB = ' + L + ' ÷ 2 = ' + L / 2 + ' cm' + (etape === 3 ? ' ; DB = ' + L / 4 + ' cm' : '') }, { m: 'Rayon du dernier cercle : ' + L / Math.pow(2, etape - 1) + ' ÷ 2 = ' + rep + ' cm' }], 'c10-etapes', { suffixe: 'cm' });
  }
  const c10RD1 = () => c10RD(1), c10RD2 = () => c10RD(2), c10RD3 = () => c10RD(3);
  // --- milieu et distance à une droite ---
  function c10Milieu() {
    const x = nb8(2, 15, 1), sens = Math.random() < 0.5, L = mul8(ent8(2), x), [A, B, I] = nomsG(3);
    return nbQ8(I + ' est le milieu du segment [' + A + B + '] et ' + (sens ? A + B + ' = ' + dS(L) : A + I + ' = ' + dS(x)) + ' cm. Combien mesure <strong>' + (sens ? A + I : A + B) + '</strong> ?', sens ? x : L,
      'Le milieu est à égale distance des extrémités : ' + A + I + ' = ' + I + B + ' = ' + A + B + ' ÷ 2.', [{ m: sens ? dS(L) + ' ÷ 2 = ' + dS(x) + ' cm' : '2 × ' + dS(x) + ' = ' + dS(L) + ' cm' }], 'c10-milieu', { suffixe: 'cm' });
  }
  function c10Distance() {
    const t = rnd(-10, 10), u = unit6(t), n = unit6(t + 90), Hp = [160 + rnd(-30, 30), 150], h = rnd(24, 44) * 2.5, A = [Hp[0] + h * n[0], Hp[1] + h * n[1]], sc = 25;
    const [Na, Nh, M1, M2, M3] = nomsG(5), offs = shuffle([-rnd(65, 115), rnd(45, 70), rnd(100, 125)]);
    const P = { [Nh]: Hp, [M1]: [Hp[0] + offs[0] * u[0], Hp[1] + offs[0] * u[1]], [M2]: [Hp[0] + offs[1] * u[0], Hp[1] + offs[1] * u[1]], [M3]: [Hp[0] + offs[2] * u[0], Hp[1] + offs[2] * u[1]] };
    const lg = (Q) => Math.round(Math.hypot(Q[0] - A[0], Q[1] - A[1]) / sc * 10) / 10;
    const [E0, E1] = coupe6(Hp, u, 8, 10, 312, 182);
    let s = ligne6(E0, E1, 'g6-noir') + '<text x="' + r1(E0[0] + 4) + '" y="' + r1(E0[1] - 8) + '" class="g6-nomd">(d)</text>' + angleDroit(Hp, u, unit6(t + 90), 10) + ligne6(A, Hp, 'g6-noir') + point6(A, Na, t + 90);
    [M1, M2, M3].forEach((k) => { s += '<line x1="' + r1(A[0]) + '" y1="' + r1(A[1]) + '" x2="' + r1(P[k][0]) + '" y2="' + r1(P[k][1]) + '" class="c10-pt"/>'; });
    Object.keys(P).forEach((k) => { s += point6(P[k], k, t - 90); });
    const fig = '</p>' + svgG(320, 190, s, 'Un point et une droite') + '<p class="txt">';
    if (Math.random() < 0.5) return qcmUniq('c10-dist', 'Quel segment donne la <strong>distance du point ' + Na + ' à la droite (d)</strong> ?' + fig, '[' + Na + Nh + ']', [M1, M2, M3].map((k) => '[' + Na + k + ']'),
      'La distance d’un point à une droite se mesure sur la perpendiculaire : c’est le plus court chemin.', [{ m: '[' + Na + Nh + '] est perpendiculaire à (d) : ' + Nh + ' est le pied de la perpendiculaire.' }], 'Choisis :');
    const mes = [Nh, M1, M2, M3].map((k) => k === Nh ? Na + Nh + ' = ' + dS([Math.round(lg(Hp) * 10), 1]) + ' cm' : Na + k + ' = ' + dS([Math.round(lg(P[k]) * 10), 1]) + ' cm');
    return nbQ8('On a mesuré : ' + shuffle(mes).join(' ; ') + '.<br>Quelle est la <strong>distance du point ' + Na + ' à la droite (d)</strong> ?' + fig, [Math.round(lg(Hp) * 10), 1],
      'La distance de ' + Na + ' à (d) est la longueur du segment perpendiculaire à (d) : c’est la plus petite.', [{ m: '[' + Na + Nh + '] est perpendiculaire à (d) : la distance est ' + Na + Nh + ' = ' + dS([Math.round(lg(Hp) * 10), 1]) + ' cm.' }], 'c10-dist2', { suffixe: 'cm' });
  }
  // --- zones : à moins de / à plus de ---
  function c10Zones() {
    const sc = 14, rA = rnd(3, 5), rB = rnd(rA, 6), A = [118, 98], B = [A[0] + rnd(5, 7) * sc, 98], RA = rA * sc, RB = rB * sc;
    const noms = shuffle(['M', 'N', 'P', 'R', 'S', 'T', 'U', 'V', 'W', 'Z']), pts = [];
    let essais = 0;
    while (pts.length < 8 && essais++ < 3000) { const p = [rnd(15, 305), rnd(15, 182)], dA = Math.hypot(p[0] - A[0], p[1] - A[1]) / sc, dB = Math.hypot(p[0] - B[0], p[1] - B[1]) / sc;
      if (Math.abs(dA - rA) < 0.45 || Math.abs(dB - rB) < 0.45 || dA < 1.9 || dB < 1.9 || Math.hypot(p[0] - A[0], p[1] - A[1]) < 34 || Math.hypot(p[0] - B[0], p[1] - B[1]) < 34 || pts.some((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 40)) continue;
      const cat = (dA < rA ? 'a' : 'A') + (dB < rB ? 'b' : 'B'); if (pts.filter((q) => q.cat === cat).length >= 2) continue; pts.push({ p, cat, n: noms[pts.length] }); }
    const cats = [...new Set(pts.map((q) => q.cat))]; if (cats.length < 4) return c10Zones();
    const cible = pick(cats), bon = pick(pts.filter((q) => q.cat === cible)), autres = shuffle(pts.filter((q) => q.cat !== cible)).slice(0, 3).map((q) => q.n);
    let s = cercle10(A, RA) + cercle10(B, RB, 'c10-c2') + croix6(A[0], A[1]) + etiq(A[0], A[1], 'A', 0, 16) + croix6(B[0], B[1]) + etiq(B[0], B[1], 'B', 0, 16);
    pts.forEach((q) => { s += croix6(r1(q.p[0]), r1(q.p[1])) + etiq(r1(q.p[0]), r1(q.p[1]), q.n, 9, -5); });
    const txt = (c) => 'à ' + (c[0] === 'a' ? 'moins' : 'plus') + ' de ' + rA + ' cm de A et à ' + (c[1] === 'b' ? 'moins' : 'plus') + ' de ' + rB + ' cm de B';
    return qcmUniq('c10-zones', 'Le cercle de centre A a pour rayon ' + rA + ' cm, celui de centre B a pour rayon ' + rB + ' cm.<br>Quel point est situé <strong>' + txt(cible) + '</strong> ?</p>' + svgG(320, 195, s, 'Deux cercles et des points') + '<p class="txt">', bon.n, autres,
      'À moins de ' + rA + ' cm de A : à l’intérieur du cercle de centre A. À plus de ' + rA + ' cm : à l’extérieur.', [{ m: bon.n + ' est ' + (cible[0] === 'a' ? 'à l’intérieur' : 'à l’extérieur') + ' du cercle de centre A et ' + (cible[1] === 'b' ? 'à l’intérieur' : 'à l’extérieur') + ' du cercle de centre B.' }], 'Choisis :');
  }
  const BOSS_6E_8 = {
    compas: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Compas Tournoyant">' +
      '<circle cx="66" cy="70" r="50" fill="none" stroke="#14866d" stroke-width="4" stroke-dasharray="8 6"/><path d="M66 22 L40 112 M66 22 L94 112" stroke="#14866d" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="66" cy="22" r="12" fill="#14866d" stroke="#fff" stroke-width="3"/><path d="M40 112 l-3 12 M94 112 l2 12" stroke="#22223b" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="60" cy="52" r="7" fill="#fff"/><circle cx="74" cy="52" r="7" fill="#fff"/><circle cx="61" cy="53" r="3" fill="#22223b"/><circle cx="73" cy="53" r="3" fill="#22223b"/>' +
      '<path d="M58 66 q8 6 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="112" y="30" text-anchor="middle" font-size="15" font-weight="900" fill="#ffb703">r</text></svg>'
  };
  const C10 = { vocab: c10Vocab, def: c10Def, rd1: c10RD1, rd2: c10RD2, rd3: c10RD3, milieu: c10Milieu, distance: c10Distance, zones: c10Zones };
  THEMES.push({
    id: 'cercle-6e', classes: ['6e'], domaine: 'Géométrie', titre: 'Distance et cercle',
    resume: 'Milieu d’un segment ; distance d’un point à une droite ; centre, rayon, diamètre, corde ; à moins de / à plus de.', consigne: 'Distance et cercle',
    niveaux: [
      { nom: 'Vocabulaire du cercle', gen: () => pick([C10.vocab, C10.vocab, C10.def, C10.rd1])() },
      { nom: 'Milieu, distance, rayon', gen: () => pick([C10.milieu, C10.distance, C10.rd2, C10.rd2])() },
      { nom: 'Zones et figures', gen: () => pick([C10.zones, C10.zones, C10.rd3, C10.distance])() }
    ]
  });
  THEMES.find((t) => t.id === 'cercle-6e').cours = { base: p('Un cercle de centre O : tous ses points sont à la même distance de O. Rayon : du centre à un point du cercle. Diamètre : deux points du cercle en passant par le centre. Corde : deux points du cercle.'),
    niv: { 2: p('Diamètre = 2 × rayon. Le milieu I de [AB] : AI = IB = AB ÷ 2. La distance d’un point à une droite se mesure sur la perpendiculaire.'),
      3: p('À moins de r cm de A : à l’intérieur du cercle de centre A et de rayon r. À plus de r cm : à l’extérieur.') } };

  /* =====================================================================
     6e · CHAPITRE 12 « FRACTIONS (2e partie) : DIVISION DÉCIMALE, ÉCRITURE DÉCIMALE, FRACTION D'UNE QUANTITÉ, POURCENTAGES »
     ===================================================================== */
  const div12 = (a, b) => { // a = [m, d] décimal, b entier ; quotient exact (on le sait fini)
    let m = a[0], d = a[1]; while (m % b !== 0) { m *= 10; d++; if (d > 8) throw new Error('division infinie'); } return red8([m / b, d]); };
  function f12Division(niv) {
    if (niv === 1) { const b = rnd(2, 9), q = nb8(1, 9, rnd(1, 2)), a = mul8(q, ent8(b));
      return nbQ8('Calcule (division décimale) : <strong>' + dS(a) + ' ÷ ' + b + '</strong>', q, 'Quand on abaisse le chiffre des dixièmes, on met la virgule au quotient.', [{ m: dS(a) + ' ÷ ' + b + ' = ' + dS(q) }, { m: 'Vérification : ' + b + ' × ' + dS(q) + ' = ' + dS(a) }], 'f12-div'); }
    if (niv === 2) { const b = pick([2, 4, 5, 8]), n = rnd(1, 30); if (n % b === 0) return f12Division(niv); const q = div12(ent8(n), b);
      return nbQ8('Calcule : <strong>' + n + ' ÷ ' + b + '</strong> (en écriture décimale)', q, 'Le reste n’est pas nul : on continue la division en ajoutant des zéros après la virgule.', [{ m: n + ' = ' + n + ',00 ; ' + n + ' ÷ ' + b + ' = ' + dS(q) }], 'f12-div'); }
    if (Math.random() < 0.5) { const b = rnd(3, 8), q = nb8(0, 3, 2), a = mul8(q, ent8(b)); if (q[0] < 40) return f12Division(niv);
      return nbQ8(b + ' litres de lait coûtent ' + dS(a) + ' €. Quel est le prix d’un litre ?', q, 'On partage le prix en ' + b + ' parts égales : division décimale.', [{ m: dS(a) + ' ÷ ' + b + ' = ' + dS(q) + ' €' }], 'f12-pbdiv', { suffixe: '€' }); }
    const k = pick([2, 4, 5, 8]), B = pick([5, 10, 15, 20, 25, 30]); if (B % k === 0) return f12Division(niv); const q = div12(ent8(B), k);
    return nbQ8('Sabry trouve un billet de ' + B + ' €. Il le partage équitablement entre ' + k + ' personnes (lui compris). Combien reçoit chaque personne ?', q, 'Partage d’une somme d’argent (fractionnable) : division décimale.', [{ m: B + ' ÷ ' + k + ' = ' + dS(q) + ' €' }], 'f12-pbdiv', { suffixe: '€' });
  }
  const f12Div1 = () => f12Division(1), f12Div2 = () => f12Division(2), f12Div3 = () => f12Division(3);
  // écriture décimale d'une fraction
  const decimale12 = (n, d) => { const g = pgcd11(n, d); let x = d / g; while (x % 2 === 0) x /= 2; while (x % 5 === 0) x /= 5; return x === 1; };
  function f12Ecriture(niv) {
    if (niv === 1) { const d = pick([2, 4, 5, 8, 10, 20, 25]), n = rnd(1, 4 * d);
      return nbQ8('Donne l’écriture décimale de ' + F(n, d) + '.', div12(ent8(n), d), 'On divise le numérateur par le dénominateur.', [{ m: F(n, d) + ' = ' + n + ' ÷ ' + d + ' = ' + dS(div12(ent8(n), d)) }], 'f12-ecr'); }
    if (niv === 2) { const d = pick([2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 20]), n = rnd(1, 3 * d), ok = decimale12(n, d);
      return qcmUniq('f12-existe', 'La fraction ' + F(n, d) + ' a-t-elle une écriture décimale ?', ok ? 'Oui' : 'Non', [ok ? 'Non' : 'Oui'],
        'On fait la division ' + n + ' ÷ ' + d + ' : si elle s’arrête, l’écriture décimale existe ; si elle ne se termine jamais, elle n’existe pas.', [{ m: ok ? F(n, d) + ' = ' + dS(div12(ent8(n), d)) : n + ' ÷ ' + d + ' ne se termine jamais : pas d’écriture décimale (mais la fraction existe !).' }], 'Choisis :'); }
    const d = pick([3, 4, 7, 8, 11, 6, 9]), n = rnd(d + 1, 4 * d), ok = decimale12(n, d), egal = ok && Math.random() < 0.6;
    let x; if (egal) x = div12(ent8(n), d); else { const v = n / d, k = pick([2, 3]); x = [Math.trunc(v * P10(k)), k]; x = red8(x); if (ok && Math.abs(x[0] / P10(x[1]) - v) < 1e-12) x = add8(x, [1, k]); }
    const s = egal ? '=' : '≠';
    return qcmUniq('f12-egal', 'Complète avec = ou ≠ : ' + F(n, d) + ' … ' + dS(x), s, [egal ? '≠' : '='], 'On calcule ' + n + ' ÷ ' + d + ' (à la calculatrice) et on compare.',
      [{ m: ok ? F(n, d) + ' = ' + dS(div12(ent8(n), d)) : n + ' ÷ ' + d + ' ≈ ' + (n / d).toFixed(4).replace('.', ',') + '… : la division ne se termine pas.' }, { m: F(n, d) + ' ' + s + ' ' + dS(x) }], 'Choisis :');
  }
  const f12Ecr1 = () => f12Ecriture(1), f12Ecr2 = () => f12Ecriture(2), f12Ecr3 = () => f12Ecriture(3);
  // fraction d'une quantité
  const NOMS_FR = { 2: ['la moitié', 'moitiés'], 3: ['le tiers', 'tiers'], 4: ['le quart', 'quarts'], 5: ['le cinquième', 'cinquièmes'], 10: ['le dixième', 'dixièmes'] };
  const CHIF = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
  const enMots12 = (k, d) => (k === 1 ? NOMS_FR[d][0] : 'les ' + CHIF[k] + ' ' + NOMS_FR[d][1]);
  function f12Quantite(niv) {
    if (niv <= 2) { const d = pick([2, 3, 4, 5, 10]), k = rnd(1, d - 1), Q = niv === 1 ? d * rnd(2, 15) : rnd(10, 99), u = pick(['kg', '€', 'min', 'L', 'm']);
      if (niv === 2 && !decimale12(Q * k, d)) return f12Quantite(niv);
      const r = div12(ent8(k * Q), d), mots = Math.random() < 0.5;
      return nbQ8('Calcule ' + (mots ? enMots12(k, d) : F(k, d)) + ' de ' + Q + ' ' + u + '.', r, 'Prendre une fraction d’une quantité, c’est multiplier : on multiplie par le numérateur, puis on divise par le dénominateur.',
        [{ m: F(k, d) + ' × ' + Q + ' = ' + F(k + ' × ' + Q, d) + ' = ' + F(k * Q, d) + ' = ' + dS(r) + ' ' + u }], 'f12-qte', { suffixe: u }); }
    const cas = rnd(1, 5);
    if (cas === 1) { const d = pick([4, 5, 10]), k = rnd(1, d - 1), M = d * rnd(40, 90) * (d === 10 ? 1 : 2), perte = k * M / d;
      return nbQ8('Lors d’une traversée du désert, un dromadaire perd ' + F(k, d) + ' de sa masse. Il pèse ' + M + ' kg au départ. Combien pèse-t-il à l’arrivée ?', ent8(M - perte),
        'On calcule la perte, puis on l’enlève.', [{ m: 'Perte : ' + F(k, d) + ' × ' + M + ' = ' + perte + ' kg' }, { m: 'Arrivée : ' + M + ' − ' + perte + ' = ' + (M - perte) + ' kg' }], 'f12-pbq', { suffixe: 'kg' }); }
    if (cas === 2) { const N = 45 * rnd(2, 8), b = 2 * N / 5, j = 4 * N / 9, gris = N - b - j, quoi = pick(['bleues', 'jaunes', 'grises']), r = { bleues: b, jaunes: j, grises: gris }[quoi];
      return nbQ8('Un sac contient ' + N + ' billes : ' + F(2, 5) + ' sont bleues, ' + F(4, 9) + ' sont jaunes et les autres sont grises. Combien y a-t-il de billes <strong>' + quoi + '</strong> ?', ent8(r),
        'On calcule chaque fraction de ' + N + '.', [{ m: 'Bleues : ' + F(2, 5) + ' × ' + N + ' = ' + b + ' ; jaunes : ' + F(4, 9) + ' × ' + N + ' = ' + j }].concat(quoi === 'grises' ? [{ m: 'Grises : ' + N + ' − ' + b + ' − ' + j + ' = ' + gris }] : []), 'f12-pbq'); }
    if (cas === 3) { const N = 12 * rnd(2, 3), a = 2 * N / 3, ch = 3 * a / 4, quoi = Math.random() < 0.5;
      return nbQ8('Dans une classe de ' + N + ' élèves, ' + F(2, 3) + ' des élèves ont un animal. Parmi eux, ' + F(3, 4) + ' ont un chien. Combien d’élèves ont ' + (quoi ? 'un animal' : '<strong>un chien</strong>') + ' ?', ent8(quoi ? a : ch),
        'On prend d’abord ' + F(2, 3) + ' de ' + N + (quoi ? '.' : ', puis ' + F(3, 4) + ' du résultat.'), [{ m: 'Animal : ' + F(2, 3) + ' × ' + N + ' = ' + a }].concat(quoi ? [] : [{ m: 'Chien : ' + F(3, 4) + ' × ' + a + ' = ' + ch }]), 'f12-pbq'); }
    if (cas === 4) { const L = pick([400, 800, 1200]), [k, d] = pick([[3, 4], [4, 5], [9, 12], [2, 5], [7, 10], [5, 8]]), r = k * L / d;
      return nbQ8('Malik court autour d’un terrain de ' + L + ' m. Il s’arrête après avoir fait ' + F(k, d) + ' du tour. Quelle distance a-t-il parcourue ?', ent8(r), 'Fraction d’une quantité : on multiplie.', [{ m: F(k, d) + ' × ' + L + ' = ' + r + ' m' }], 'f12-pbq', { suffixe: 'm' }); }
    const S = 6 * rnd(2, 8), [k, d] = pick([[1, 3], [1, 2], [1, 6], [2, 3]]), r = k * S / d;
    return nbQ8('Trois frères se partagent ' + S + ' €. L’aîné prend ' + F(k, d) + ' de la somme. Combien prend-il ?', ent8(r), 'On calcule ' + F(k, d) + ' de ' + S + ' €.', [{ m: F(k, d) + ' × ' + S + ' = ' + r + ' €' }], 'f12-pbq', { suffixe: '€' });
  }
  const f12Q1 = () => f12Quantite(1), f12Q2 = () => f12Quantite(2), f12Q3 = () => f12Quantite(3);
  // pourcentages
  const pct12 = (t, Q) => div12(mul8(ent8(t), Q), 100);
  function f12Pourcent(niv) {
    if (niv === 1) { const t = pick([50, 25, 10, 75]), Q = ent8(pick([4, 10, 20]) * rnd(2, 30)), r = pct12(t, Q);
      if (!Number.isInteger(r[0] / P10(r[1]))) return f12Pourcent(niv);
      return nbQ8('Calcule <strong>' + t + ' %</strong> de ' + dS(Q) + '.', r, { 50: '50 % = la moitié : on divise par 2.', 25: '25 % = le quart : on divise par 4.', 10: '10 % = un dixième : on divise par 10.', 75: '75 % = trois quarts : la moitié plus la moitié de la moitié.' }[t],
        [{ m: t + ' % de ' + dS(Q) + ' = ' + F(t, 100) + ' × ' + dS(Q) + ' = ' + dS(r) }], 'f12-pct'); }
    if (niv === 2) { const t = 5 * rnd(1, 9), u = Math.random() < 0.25 ? 'g' : '', Q = ent8(20 * rnd(2, 40)), r = pct12(t, Q);
      if (!Number.isInteger(r[0] / P10(r[1])) && u === '') return f12Pourcent(niv);
      const enonce = u === 'g' ? 'Un paquet de biscuits de ' + dS(Q) + ' g contient ' + t + ' % de sucre. Quelle masse de sucre contient-il ?' : pick([['Dans une école de ' + dS(Q) + ' élèves, ' + t + ' % sont absents. Combien d’élèves sont absents ?', 'élèves'], ['Un aquarium contient ' + dS(Q) + ' poissons, dont ' + t + ' % de poissons rouges. Combien y a-t-il de poissons rouges ?', 'poissons'], ['Une étagère contient ' + dS(Q) + ' livres, dont ' + t + ' % de romans. Combien y a-t-il de romans ?', 'livres']])[0];
      return nbQ8(enonce, r, 'Calculer t % d’une quantité, c’est la multiplier par ' + F('t', 100) + '.', [{ m: F(t, 100) + ' × ' + dS(Q) + ' = ' + dS(r) + (u ? ' ' + u : '') }], 'f12-pct', u ? { suffixe: u } : {}); }
    const cas = rnd(1, 5);
    if (cas === 1) { const P = ent8(10 * rnd(3, 90)), t = 5 * rnd(1, 12), red = pct12(t, P), r = sub8(P, red);
      return nbQ8('Un article coûte ' + dS(P) + ' €. Il est affiché avec une réduction de ' + t + ' %. Quel est son nouveau prix ?', r, 'On calcule la réduction, puis on l’enlève (ou on calcule ' + (100 - t) + ' % du prix).', [{ m: 'Réduction : ' + t + ' % de ' + dS(P) + ' = ' + dS(red) + ' €' }, { m: 'Nouveau prix : ' + dS(P) + ' − ' + dS(red) + ' = ' + dS(r) + ' €' }], 'f12-pct3', { suffixe: '€' }); }
    if (cas === 2) { const S = ent8(100 * rnd(12, 30)), t = pick([5, 10, 15, 20]), aug = pct12(t, S), r = add8(S, aug);
      return nbQ8('Un salarié gagne ' + dS(S) + ' € par mois. Il reçoit une augmentation de ' + t + ' %. Quel est son nouveau salaire ?', r, 'On calcule l’augmentation, puis on l’ajoute.', [{ m: 'Augmentation : ' + t + ' % de ' + dS(S) + ' = ' + dS(aug) + ' €' }, { m: 'Nouveau salaire : ' + dS(S) + ' + ' + dS(aug) + ' = ' + dS(r) + ' €' }], 'f12-pct3', { suffixe: '€' }); }
    if (cas === 3) { const N = 100 * rnd(2, 9), t = rnd(30, 70), g = N * t / 100;
      return nbQ8('Dans un collège de ' + N + ' élèves, ' + t + ' % sont des garçons. Combien y a-t-il de <strong>filles</strong> ?', ent8(N - g), 'On calcule le nombre de garçons, puis on l’enlève du total (ou on calcule ' + (100 - t) + ' %).', [{ m: 'Garçons : ' + t + ' % de ' + N + ' = ' + g }, { m: 'Filles : ' + N + ' − ' + g + ' = ' + (N - g) }], 'f12-pct3'); }
    if (cas === 4) { const P = ent8(50 * rnd(2, 6)), t1 = pick([10, 20, 30]), t2 = pick([10, 20]), p1 = sub8(P, pct12(t1, P)), r = sub8(p1, pct12(t2, p1));
      return nbQ8('Un magasin fait une réduction de ' + t1 + ' % sur un article à ' + dS(P) + ' €, puis une réduction <strong>supplémentaire</strong> de ' + t2 + ' % pour les membres du club (sur le nouveau prix). Quel prix paie un membre du club ?', r,
        'Deux réductions l’une après l’autre : la deuxième se calcule sur le nouveau prix.', [{ m: 'Après ' + t1 + ' % : ' + dS(P) + ' − ' + dS(pct12(t1, P)) + ' = ' + dS(p1) + ' €' }, { m: 'Après ' + t2 + ' % : ' + dS(p1) + ' − ' + dS(pct12(t2, p1)) + ' = ' + dS(r) + ' €' }], 'f12-pct3', { suffixe: '€' }); }
    const p = ent8(rnd(5, 20)), t = pick([10, 20, 30, 40, 50]), n = rnd(3, 10), pu = sub8(p, pct12(t, p)), r = mul8(pu, ent8(n));
    return nbQ8('Des cahiers coûtant ' + dS(p) + ' € sont vendus avec une réduction de ' + t + ' %. Combien paie-t-on pour ' + n + ' cahiers ?', r, 'On calcule le prix réduit d’un cahier, puis on multiplie par ' + n + '.',
      [{ m: 'Un cahier : ' + dS(p) + ' − ' + dS(pct12(t, p)) + ' = ' + dS(pu) + ' €' }, { m: n + ' cahiers : ' + n + ' × ' + dS(pu) + ' = ' + dS(r) + ' €' }], 'f12-pct3', { suffixe: '€' });
  }
  const f12P1 = () => f12Pourcent(1), f12P2 = () => f12Pourcent(2), f12P3 = () => f12Pourcent(3);
  const BOSS_6E_9 = {
    soldes: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Marchand des Soldes : une étiquette de prix géante">' +
      '<path d="M30 20 H104 L122 66 L104 112 H30 Q18 112 18 100 V32 Q18 20 30 20 Z" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><circle cx="104" cy="66" r="7" fill="#fff"/>' +
      '<circle cx="46" cy="48" r="8" fill="#fff"/><circle cx="72" cy="48" r="8" fill="#fff"/><circle cx="47" cy="49" r="3.5" fill="#22223b"/><circle cx="71" cy="49" r="3.5" fill="#22223b"/>' +
      '<text x="58" y="92" text-anchor="middle" font-size="26" font-weight="900" fill="#ffb703">−%</text><path d="M122 66 l8 -6" stroke="#fff" stroke-width="3"/></svg>'
  };
  const F12 = { div1: f12Div1, div2: f12Div2, div3: f12Div3, ecr1: f12Ecr1, ecr2: f12Ecr2, ecr3: f12Ecr3, q1: f12Q1, q2: f12Q2, q3: f12Q3, p1: f12P1, p2: f12P2, p3: f12P3 };
  THEMES.push({
    id: 'fractions2-6e', classes: ['6e'], domaine: 'Fractions', titre: 'Division décimale, fraction d’une quantité',
    resume: 'Division décimale ; écriture décimale d’une fraction ; prendre une fraction d’une quantité ; problèmes.', consigne: 'Calculer',
    niveaux: [
      { nom: 'Division décimale', gen: () => pick([F12.div1, F12.div1, F12.div2, F12.div3])() },
      { nom: 'Écriture décimale', gen: () => pick([F12.ecr1, F12.ecr2, F12.ecr3])() },
      { nom: 'Fraction d’une quantité', gen: () => pick([F12.q1, F12.q2, F12.q3, F12.q3])() }
    ]
  });
  THEMES.find((t) => t.id === 'fractions2-6e').cours = { base: p('Division décimale : quand on abaisse le chiffre des dixièmes, on met la virgule au quotient. L’écriture décimale de ' + F('a', 'b') + ' : a ÷ b (elle n’existe pas toujours : ' + F(1, 3) + ').'),
    niv: { 3: p('Fraction d’une quantité : ' + F(3, 4) + ' × 80 = ' + F('3 × 80', 4) + ' = 60.') } };

  /* =====================================================================
     6e · PROPORTIONNALITÉ, POURCENTAGES, ÉCHELLES (île 13)
     ===================================================================== */
  const tab13 = (l1, l2, v1, v2) => '</p><table class="tab13"><tr><th>' + l1 + '</th>' + v1.map((x) => '<td>' + x + '</td>').join('') + '</tr><tr><th>' + l2 + '</th>' + v2.map((x) => '<td>' + x + '</td>').join('') + '</tr></table><p class="txt">';
  const CTX13 = [['Nombre de macarons', 'Prix (en €)'], ['Masse de raisin (en kg)', 'Prix (en €)'], ['Nombre de cahiers', 'Prix (en €)'], ['Durée (en h)', 'Distance (en km)'], ['Nombre de sacs', 'Surface (en m²)'], ['Nombre de cookies', 'Farine (en g)']];
  function p13Reconnaitre() {
    const [l1, l2] = pick(CTX13), k = pick([nb8(1, 5, 1), ent8(rnd(2, 12)), nb8(1, 9, 2)]), xs = shuffle([...Array(14).keys()].map((i) => i + 2)).slice(0, 3).sort((a, b) => a - b);
    let ys = xs.map((x) => mul8(ent8(x), k)); const prop = Math.random() < 0.5;
    if (!prop) { const i = rnd(0, 2), e = pick([[1, 0], [-1, 0], [1, k[1]], [2, 0]]); ys[i] = add8(ys[i], e); if (ys[i][0] <= 0) return p13Reconnaitre(); }
    const quot = xs.map((x, i) => dS(ys[i]) + ' ÷ ' + x + ' = ' + (Number.isInteger(ys[i][0] / P10(ys[i][1]) * P10(3) / x) ? dS(div12(ys[i], x)) : '≈ ' + (ys[i][0] / P10(ys[i][1]) / x).toFixed(3).replace('.', ',')));
    return qcmUniq('p13-reco', 'Ce tableau est-il un tableau de <strong>proportionnalité</strong> ?' + tab13(l1, l2, xs.map(String), ys.map(dS)), prop ? 'Oui' : 'Non', [prop ? 'Non' : 'Oui', 'On ne peut pas savoir'],
      'On divise chaque nombre de la 2e ligne par celui de la 1re : si on trouve toujours le même nombre (le coefficient), c’est proportionnel.', [{ m: quot.join(' ; ') }, { m: prop ? 'Toujours ' + dS(k) + ' : c’est proportionnel (coefficient ' + dS(k) + ').' : 'Les quotients ne sont pas tous égaux : ce n’est pas proportionnel.' }], 'Choisis :');
  }
  function p13Coef() {
    const [l1, l2] = pick(CTX13), k = pick([nb8(1, 5, 1), ent8(rnd(2, 12)), nb8(1, 3, 2)]), xs = shuffle([...Array(12).keys()].map((i) => i + 2)).slice(0, 3).sort((a, b) => a - b);
    const ys = xs.map((x) => mul8(ent8(x), k));
    return nbQ8('Ce tableau est un tableau de proportionnalité. Quel est le <strong>coefficient</strong> de proportionnalité (pour passer de la 1re à la 2e ligne) ?' + tab13(l1, l2, xs.map(String), ys.map(dS)), k,
      'On divise un nombre de la 2e ligne par le nombre correspondant de la 1re ligne.', [{ m: dS(ys[0]) + ' ÷ ' + xs[0] + ' = ' + dS(k) }, { m: 'Ce qui veut dire : pour 1 de la 1re ligne, on a ' + dS(k) + '.' }], 'p13-coef', { prefixe: '× ' });
  }
  function p13Completer() {
    const [l1, l2] = pick(CTX13), k = pick([nb8(1, 5, 1), ent8(rnd(2, 12)), nb8(1, 9, 2)]), xs = shuffle([...Array(14).keys()].map((i) => i + 2)).slice(0, 3).sort((a, b) => a - b);
    const ys = xs.map((x) => mul8(ent8(x), k)), i = rnd(1, 2), haut = Math.random() < 0.3;
    const v1 = xs.map(String), v2 = ys.map(dS); if (haut) v1[i] = TROU; else v2[i] = TROU;
    return nbQ8('Complète le tableau de proportionnalité.' + tab13(l1, l2, v1, v2), haut ? ent8(xs[i]) : ys[i],
      'On trouve le coefficient avec la colonne complète, puis on ' + (haut ? 'divise' : 'multiplie') + '.', [{ m: 'Coefficient : ' + dS(ys[0]) + ' ÷ ' + xs[0] + ' = ' + dS(k) }, { m: haut ? dS(ys[i]) + ' ÷ ' + dS(k) + ' = ' + xs[i] : xs[i] + ' × ' + dS(k) + ' = ' + dS(ys[i]) }], 'p13-tab', { prefixe: '? = ' });
  }
  // problèmes de proportionnalité (4e proportionnelle, retour à l'unité)
  function p13Probleme(niv) {
    const cas = niv === 1 ? rnd(1, 3) : niv === 2 ? rnd(2, 5) : rnd(4, 6);
    if (cas === 1) { const n = rnd(2, 6), pu = nb8(1, 4, 2), P = mul8(ent8(n), pu), m = rnd(n + 1, 12), r = mul8(ent8(m), pu);
      return nbQ8(n + ' bouteilles d’huile coûtent ' + dS(P) + ' €. Combien coûtent ' + m + ' bouteilles ?', r, 'On calcule d’abord le prix d’une bouteille (retour à l’unité).', [{ m: '1 bouteille : ' + dS(P) + ' ÷ ' + n + ' = ' + dS(pu) + ' €' }, { m: m + ' bouteilles : ' + m + ' × ' + dS(pu) + ' = ' + dS(r) + ' €' }], 'p13-pb', { suffixe: '€' }); }
    if (cas === 2) { const c = pick([10, 12, 20]), f = pick([150, 200, 250, 300]), k = pick([2, 3, 4, 5]), ask = Math.random() < 0.5;
      return nbQ8('Une recette nécessite ' + f + ' g de farine pour ' + c + ' cookies. ' + (ask ? 'Combien de cookies peut-on faire avec ' + f * k + ' g de farine ?' : 'Quelle quantité de farine faut-il pour ' + c * k + ' cookies ?'), ent8(ask ? c * k : f * k),
        'Les quantités sont multipliées par le même nombre.', [{ m: (ask ? f * k + ' = ' + f + ' × ' + k : c * k + ' = ' + c + ' × ' + k) + ' : on multiplie aussi par ' + k + '.' }, { m: ask ? c + ' × ' + k + ' = ' + c * k + ' cookies' : f + ' × ' + k + ' = ' + f * k + ' g' }], 'p13-pb', ask ? {} : { suffixe: 'g' }); }
    if (cas === 3) { const s = 25 * rnd(3, 8), n1 = 3, n2 = 4, m = rnd(5, 30), r = s * m;
      return nbQ8('Avec ' + n1 + ' sacs de graines, on sème ' + s * n1 + ' m² de gazon ; avec ' + n2 + ' sacs, ' + s * n2 + ' m². Quelle surface peut-on semer avec ' + m + ' sacs ?', ent8(r), 'On cherche la surface pour 1 sac.', [{ m: '1 sac : ' + s * n1 + ' ÷ ' + n1 + ' = ' + s + ' m² (ou ' + (s * n2 - s * n1) + ' m² pour le sac en plus)' }, { m: m + ' sacs : ' + m + ' × ' + s + ' = ' + r + ' m²' }], 'p13-pb', { suffixe: 'm²' }); }
    if (cas === 4) { const kg = 4, P = ent8(kg * rnd(2, 6) + 2), pu = div12(P, kg), m = nb8(1, 6, 1), r = mul8(m, pu);
      return nbQ8('Au marché, ' + kg + ' kg de raisin coûtent ' + dS(P) + ' €. Combien coûtent ' + dS(m) + ' kg de raisin ?', r, 'Prix d’un kilogramme, puis on multiplie.', [{ m: '1 kg : ' + dS(P) + ' ÷ ' + kg + ' = ' + dS(pu) + ' €' }, { m: dS(m) + ' × ' + dS(pu) + ' = ' + dS(r) + ' €' }], 'p13-pb', { suffixe: '€' }); }
    if (cas === 5) { const n = pick([3, 4, 5]), pu = nb8(1, 4, 1), P = mul8(ent8(n), pu), B = ent8(rnd(10, 40)), nb = Math.floor(B[0] * 10 / (pu[0] * P10(1 - pu[1])));
      if (nb * pu[0] * P10(1 - pu[1]) === B[0] * 10) return p13Probleme(niv);
      return nbQ8(n + ' bouteilles coûtent ' + dS(P) + ' €. Avec ' + B[0] + ' €, combien de bouteilles peut-on acheter <strong>au maximum</strong> ?', ent8(nb), 'Prix d’une bouteille, puis combien de fois il « rentre » dans le budget (on garde la partie entière).',
        [{ m: '1 bouteille : ' + dS(P) + ' ÷ ' + n + ' = ' + dS(pu) + ' €' }, { m: B[0] + ' ÷ ' + dS(pu) + ' ≈ ' + (B[0] / (pu[0] / P10(pu[1]))).toFixed(2).replace('.', ',') + ' : ' + nb + ' bouteilles au maximum.' }], 'p13-pb'); }
    const o = rnd(6, 12), g = 5 * rnd(5, 9), m = o * g, n2 = rnd(13, 30);
    return nbQ8('Un sachet de ' + o + ' œufs en chocolat pèse ' + m + ' g. Les œufs sont tous identiques. Combien pèse un sachet de ' + n2 + ' œufs ?', ent8(g * n2), 'Masse d’un œuf, puis on multiplie.', [{ m: '1 œuf : ' + m + ' ÷ ' + o + ' = ' + g + ' g' }, { m: n2 + ' × ' + g + ' = ' + g * n2 + ' g' }], 'p13-pb', { suffixe: 'g' });
  }
  const p13Pb1 = () => p13Probleme(1), p13Pb2 = () => p13Probleme(2), p13Pb3 = () => p13Probleme(3);
  const SITU13 = [['Le prix payé et le nombre de baguettes achetées (même prix pour chaque baguette)', 'Oui'], ['La distance parcourue et la durée, à vitesse constante', 'Oui'], ['Le prix et la masse de pommes (vendues au kilo)', 'Oui'], ['La taille d’un enfant et son âge', 'Non'], ['La température et l’heure de la journée', 'Non'], ['Le périmètre d’un carré et la longueur de son côté', 'Oui'], ['La pointure et l’âge', 'Non'], ['Le prix d’un forfait (abonnement + prix par heure) et le nombre d’heures', 'Non']];
  const p13Situation = () => { const [s, r] = pick(SITU13); return qcmUniq('p13-situ', 'Ces deux grandeurs sont-elles proportionnelles ?<br><strong>' + s + '</strong>', r, [r === 'Oui' ? 'Non' : 'Oui'], 'Deux grandeurs sont proportionnelles si l’on passe de l’une à l’autre en multipliant toujours par le même nombre.', [{ m: r === 'Oui' ? 'Oui : si l’une double, l’autre double aussi.' : 'Non : si l’une double, l’autre ne double pas forcément.' }], 'Choisis :'); };
  // pourcentages : calculer un pourcentage, retrouver le total
  function p13Pct(niv) {
    if (niv === 1) { const T = pick([20, 25, 50, 200, 400, 500]), x = rnd(1, T - 1), r = div12(ent8(x * 100), T);
      return nbQ8('Dans un groupe de ' + T + ' élèves, ' + x + ' ont un téléphone portable. Quel <strong>pourcentage</strong> des élèves ont un téléphone ?', r, 'Pourcentage = quantité observée ÷ quantité totale × 100.', [{ m: x + ' ÷ ' + T + ' × 100 = ' + dS(r) + ' %' }], 'p13-pct', { suffixe: '%' }); }
    const t = pick([10, 20, 25, 40, 50, 60, 70, 75, 80]), T = pick([10, 20, 4, 5]) * rnd(5, 40); const x = T * t / 100; if (!Number.isInteger(x)) return p13Pct(niv);
    return nbQ8('Dans un collège, ' + x + ' élèves de cinquième sont droitiers. Cela représente ' + t + ' % des élèves de cinquième. Combien y a-t-il d’élèves de cinquième ?', ent8(T), 'On complète un tableau de proportionnalité : ' + t + ' % ↔ ' + x + ' élèves, 100 % ↔ ? élèves.', [{ m: x + ' ÷ ' + t + ' × 100 = ' + T + ' élèves' }], 'p13-total');
  }
  const p13Pct1 = () => p13Pct(1), p13Pct2 = () => p13Pct(2);
  // échelles
  function p13Echelle(niv) {
    const cas = niv === 1 ? 1 : niv === 2 ? rnd(1, 2) : rnd(2, 3);
    if (cas === 1) { const e = pick([1000, 2000, 5000, 10000, 25000, 100000]), d = nb8(1, 15, 1), cm = mul8(d, ent8(e)), km = e >= 100000, r = km ? div12(cm, 100000) : div12(cm, 100);
      return nbQ8('Sur un plan à l’échelle ' + F(1, dS(ent8(e))) + ', deux points sont à ' + dS(d) + ' cm. Quelle est la distance réelle (en ' + (km ? 'km' : 'm') + ') ?', r, 'Échelle ' + F(1, dS(ent8(e))) + ' : 1 cm sur le plan représente ' + dS(ent8(e)) + ' cm en vrai.',
        [{ m: dS(d) + ' × ' + dS(ent8(e)) + ' = ' + dS(cm) + ' cm' }, { m: dS(cm) + ' cm = ' + dS(r) + (km ? ' km' : ' m') }], 'p13-ech', { suffixe: km ? 'km' : 'm' }); }
    if (cas === 2) { const e = pick([50, 100, 200, 250, 500]), L = rnd(2, 20), Lm = ent8(L * e / 100 * 100), plan = L; // L cm sur la maquette
      return fnQ('Un bateau de ' + dS(div12(ent8(L * e), 100)) + ' m est représenté par une maquette de ' + plan + ' cm. Quelle est l’échelle ? Écris-la ' + F(1, '…') + '.', Q(1, e),
        'Échelle = distance sur la maquette ÷ distance réelle, dans la même unité.', [{ m: dS(div12(ent8(L * e), 100)) + ' m = ' + L * e + ' cm' }, { m: plan + ' ÷ ' + L * e + ' = ' + F(1, e) }], 'p13-ech2', { clavier: '/', prefixe: '' }); }
    const e = pick([100, 200, 250, 500]), Lr = rnd(2, 30), r = div12(ent8(Lr * 100), e);
    return nbQ8('Une maquette est à l’échelle ' + F(1, e) + '. Un objet mesure ' + Lr + ' m en réalité. Combien mesure-t-il sur la maquette (en cm) ?', r, 'On convertit en cm, puis on divise par ' + e + '.', [{ m: Lr + ' m = ' + Lr * 100 + ' cm' }, { m: Lr * 100 + ' ÷ ' + e + ' = ' + dS(r) + ' cm' }], 'p13-ech', { suffixe: 'cm' });
  }
  const p13Ech1 = () => p13Echelle(1), p13Ech2 = () => p13Echelle(2), p13Ech3 = () => p13Echelle(3);
  const BOSS_6E_10 = {
    diviseur: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Partageur à Virgule">' +
      '<circle cx="66" cy="66" r="52" fill="#3a5bd9" stroke="#fff" stroke-width="3"/><path d="M28 66 H104" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="40" r="9" fill="#ffb703"/><circle cx="66" cy="92" r="9" fill="#ffb703"/>' +
      '<circle cx="50" cy="56" r="0"/><circle cx="44" cy="40" r="6" fill="#fff"/><circle cx="88" cy="40" r="6" fill="#fff"/><circle cx="45" cy="41" r="2.5" fill="#22223b"/><circle cx="87" cy="41" r="2.5" fill="#22223b"/>' +
      '<text x="104" y="112" text-anchor="middle" font-size="22" font-weight="900" fill="#ffb703">,</text></svg>'
  };
  const P13 = { reco: p13Reconnaitre, coef: p13Coef, tab: p13Completer, situ: p13Situation, pb1: p13Pb1, pb2: p13Pb2, pb3: p13Pb3, pct1: p13Pct1, pct2: p13Pct2, ech1: p13Ech1, ech2: p13Ech2, ech3: p13Ech3 };
  THEMES.push({
    id: 'proportionnalite-6e', classes: ['6e'], domaine: 'Proportionnalité', titre: 'Proportionnalité et pourcentages',
    resume: 'Reconnaître la proportionnalité ; compléter un tableau ; problèmes ; pourcentages ; échelles.', consigne: 'Proportionnalité',
    niveaux: [
      { nom: 'Reconnaître et compléter', gen: () => pick([P13.reco, P13.coef, P13.tab, P13.situ, P13.pb1])() },
      { nom: 'Problèmes et pourcentages', gen: () => pick([P13.pb2, P13.pb3, F12.p1, F12.p2, P13.pct1, P13.ech1])() },
      { nom: 'Réductions, échelles, défis', gen: () => pick([F12.p3, F12.p3, P13.pct2, P13.ech2, P13.ech3, P13.pb3])() }
    ]
  });
  THEMES.find((t) => t.id === 'proportionnalite-6e').cours = { base: p('Deux grandeurs sont proportionnelles si l’on obtient l’une en multipliant l’autre par un même nombre : le coefficient de proportionnalité.'),
    niv: { 2: p('Retour à l’unité : 4 kg coûtent 14 € → 1 kg coûte 14 ÷ 4 = 3,50 €. t % de Q = ' + F('t', 100) + ' × Q. Pourcentage = observé ÷ total × 100.'),
      3: p('Réduction : on calcule la réduction puis on l’enlève. Échelle = distance sur le plan ÷ distance réelle (même unité), écrite ' + F(1, '…') + '.') } };

  /* =====================================================================
     6e · CHAPITRE 14 « PÉRIMÈTRES ET AIRES » (île 14)
     ===================================================================== */
  // polyomino sans trou de n carreaux dans une grille W × H
  function poly14(n, W, H) {
    for (let essai = 0; essai < 200; essai++) {
      const S = new Set(), k = (x, y) => x + ',' + y; S.add(k(rnd(1, W - 2), rnd(1, H - 2)));
      while (S.size < n) { const [x, y] = pick([...S]).split(',').map(Number), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) S.add(k(nx, ny)); }
      // pas de trou : toutes les cases vides atteignables depuis le bord
      const vu = new Set(), pile = []; for (let x = -1; x <= W; x++) for (let y = -1; y <= H; y++) if (x < 0 || y < 0 || x >= W || y >= H) { vu.add(k(x, y)); pile.push([x, y]); }
      while (pile.length) { const [x, y] = pile.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx < -1 || ny < -1 || nx > W || ny > H) return; const kk = k(nx, ny); if (!vu.has(kk) && !S.has(kk)) { vu.add(kk); pile.push([nx, ny]); } }); }
      if (vu.size + S.size === (W + 2) * (H + 2)) return [...S].map((s) => s.split(',').map(Number));
    }
    return null;
  }
  const perim14 = (C) => { const S = new Set(C.map(([x, y]) => x + ',' + y)); let p = 0; C.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!S.has((x + dx) + ',' + (y + dy))) p++; })); return p; };
  const COUL14 = ['#74c0fc', '#ffa94d', '#8ce99a', '#f783ac', '#ffd43b', '#b197fc'];
  function grille14(figs, W, H, unite) { // figs : [{C, dx, nom, coul}]
    const c = 22, X0 = 8, Y0 = 8; let s = '';
    for (let x = 0; x <= W; x++) s += '<line x1="' + (X0 + x * c) + '" y1="' + Y0 + '" x2="' + (X0 + x * c) + '" y2="' + (Y0 + H * c) + '" class="c14-g"/>';
    for (let y = 0; y <= H; y++) s += '<line x1="' + X0 + '" y1="' + (Y0 + y * c) + '" x2="' + (X0 + W * c) + '" y2="' + (Y0 + y * c) + '" class="c14-g"/>';
    figs.forEach((f) => { f.C.forEach(([x, y]) => { s += '<rect x="' + (X0 + (x + f.dx) * c) + '" y="' + (Y0 + y * c) + '" width="' + c + '" height="' + c + '" class="c14-on" data-f="' + f.nom + '" style="fill:' + f.coul + '"/>'; });
      if (f.nom !== '-') { const [x, y] = f.C.reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a)); s += '<text x="' + (X0 + (x + f.dx) * c + c / 2) + '" y="' + (Y0 + y * c + 15) + '" text-anchor="middle" class="c14-nom">' + f.nom + '</text>'; } });
    if (unite) s += '<line x1="' + (X0 + (W - 3) * c) + '" y1="' + (Y0 + H * c + 12) + '" x2="' + (X0 + (W - 2) * c) + '" y2="' + (Y0 + H * c + 12) + '" class="c14-u"/><text x="' + (X0 + (W - 1.7) * c) + '" y="' + (Y0 + H * c + 16) + '" class="c14-ut">1 u.l.</text>' +
      '<rect x="' + (X0 + 0 * c) + '" y="' + (Y0 + H * c + 4) + '" width="' + c + '" height="' + c + '" class="c14-ua"/><text x="' + (X0 + c + 5) + '" y="' + (Y0 + H * c + 20) + '" class="c14-ut">1 u.a.</text>';
    return '<svg class="fig geo6 c14" viewBox="0 0 ' + (W * c + 16) + ' ' + (H * c + 16 + (unite ? 26 : 0)) + '" role="img" aria-label="Figures sur un quadrillage">' + s + '</svg>';
  }
  function a14Comptage(quoi, niv) {
    const n = niv === 1 ? rnd(4, 8) : rnd(7, 13), C = poly14(n, 8, 6); if (!C) return a14Comptage(quoi, niv);
    const v = quoi === 'aire' ? C.length : perim14(C);
    return fnQ('Quel est ' + (quoi === 'aire' ? 'l’<strong>aire</strong> de la figure (en unités d’aire, u.a.)' : 'le <strong>périmètre</strong> de la figure (en unités de longueur, u.l.)') + ' ?</p>' + grille14([{ C, dx: 0, nom: '-', coul: pick(COUL14) }], 8, 6, true) + '<p class="txt">', Q(v),
      quoi === 'aire' ? 'L’aire : on compte les carreaux à l’intérieur de la figure.' : 'Le périmètre : on fait le tour de la figure et on compte les côtés de carreaux sur le bord.',
      [{ m: quoi === 'aire' ? 'La figure contient ' + v + ' carreaux : aire = ' + v + ' u.a.' : 'En faisant le tour, on compte ' + v + ' côtés de carreau : P = ' + v + ' u.l.' }], 'a14-' + quoi, { prefixe: quoi === 'aire' ? 'A = ' : 'P = ', suffixe: quoi === 'aire' ? 'u.a.' : 'u.l.' });
  }
  const a14Aire1 = () => a14Comptage('aire', 1), a14Aire2 = () => a14Comptage('aire', 2), a14Per1 = () => a14Comptage('perim', 1), a14Per2 = () => a14Comptage('perim', 2);
  function a14Comparer() {
    let C1, C2, essais = 0; const cible = pick(['aire', 'perim', 'les2', 'aucun']);
    do { C1 = poly14(rnd(5, 9), 6, 5); C2 = poly14(rnd(5, 9), 6, 5); essais++;
      if (!C1 || !C2) continue; const a = C1.length === C2.length, p = perim14(C1) === perim14(C2), cat = a && p ? 'les2' : a ? 'aire' : p ? 'perim' : 'aucun';
      if (cat === cible && JSON.stringify(C1.slice().sort()) !== JSON.stringify(C2.slice().sort())) break; } while (essais < 3000);
    const a = C1.length === C2.length, p = perim14(C1) === perim14(C2), cat = a && p ? 'les2' : a ? 'aire' : p ? 'perim' : 'aucun';
    const T = { les2: 'La même aire et le même périmètre', aire: 'La même aire seulement', perim: 'Le même périmètre seulement', aucun: 'Ni la même aire, ni le même périmètre' };
    return qcmUniq('a14-comparer', 'Compare les figures A et B.</p>' + grille14([{ C: C1, dx: 0, nom: 'A', coul: COUL14[0] }, { C: C2, dx: 7, nom: 'B', coul: COUL14[1] }], 13, 5, false) + '<p class="txt">', T[cat], Object.keys(T).filter((x) => x !== cat).map((x) => T[x]),
      'On compte les carreaux (aire) et les côtés du bord (périmètre) de chaque figure.', [{ m: 'A : aire ' + C1.length + ' u.a., périmètre ' + perim14(C1) + ' u.l.' }, { m: 'B : aire ' + C2.length + ' u.a., périmètre ' + perim14(C2) + ' u.l.' }], 'Choisis :');
  }
  // --- formules : périmètres ---
  const arr2 = (x) => Math.round(x * 100), pi14 = (x) => [arr2(x), 2];
  function a14PerForm(niv) {
    const cas = niv === 1 ? rnd(1, 3) : niv === 2 ? rnd(2, 5) : rnd(4, 7);
    if (cas === 1) { const c = nb8(1, 12, rnd(0, 1)), r = mul8(ent8(4), c);
      return nbQ8('Quel est le périmètre d’un <strong>carré</strong> de côté ' + dS(c) + ' cm ?', r, 'Carré : P = 4 × côté.', [{ m: 'P = 4 × ' + dS(c) + ' = ' + dS(r) + ' cm' }], 'a14-pf', { prefixe: 'P = ', suffixe: 'cm' }); }
    if (cas === 2) { const L = nb8(2, 15, rnd(0, 1)), l = nb8(1, 8, rnd(0, 1)); if (l[0] / P10(l[1]) >= L[0] / P10(L[1])) return a14PerForm(niv); const r = mul8(ent8(2), add8(L, l));
      return nbQ8('Quel est le périmètre d’un <strong>rectangle</strong> de longueur ' + dS(L) + ' cm et de largeur ' + dS(l) + ' cm ?', r, 'Rectangle : P = 2 × (L + l).', [{ m: 'P = 2 × (' + dS(L) + ' + ' + dS(l) + ') = ' + dS(r) + ' cm' }], 'a14-pf', { prefixe: 'P = ', suffixe: 'cm' }); }
    if (cas === 3) { const k = rnd(3, 5), cs = Array.from({ length: k }, () => nb8(1, 6, rnd(0, 1))), r = cs.reduce(add8);
      return nbQ8('Les côtés d’un polygone mesurent ' + cs.map(dS).join(' cm, ') + ' cm. Quel est son périmètre ?', r, 'Le périmètre est la longueur du tour : on additionne tous les côtés.', [{ m: 'P = ' + cs.map(dS).join(' + ') + ' = ' + dS(r) + ' cm' }], 'a14-pf', { prefixe: 'P = ', suffixe: 'cm' }); }
    if (cas === 4 || cas === 5) { const rayon = cas === 4, v = nb8(1, 9, rnd(0, 1)), d = rayon ? mul8(ent8(2), v) : v, P = pi14(Math.PI * d[0] / P10(d[1]));
      return nbQ8('Un cercle a pour ' + (rayon ? 'rayon ' : 'diamètre ') + dS(v) + ' cm. Donne son périmètre <strong>arrondi au centième</strong> (utilise la touche π de la calculatrice).', P,
        'Périmètre d’un cercle : P = π × diamètre = π × 2 × rayon.', [{ m: 'P = π × ' + (rayon ? '2 × ' + dS(v) : dS(v)) + ' = ' + dS(d) + 'π ≈ ' + dS(P) + ' cm' }], 'a14-pcercle', { prefixe: 'P ≈ ', suffixe: 'cm' }); }
    if (cas === 6) { const rr = rnd(2, 9), D = 2 * rr; const bon = D + 'π cm', autres = [rr + 'π cm', (rr * rr) + 'π cm', (D + 3.14).toFixed(2).replace('.', ',') + ' cm'];
      return qcmUniq('a14-exact', 'Quelle est la <strong>valeur exacte</strong> du périmètre d’un cercle de rayon ' + rr + ' cm ?', bon, autres, 'P = π × 2 × rayon : la valeur exacte s’écrit avec π.', [{ m: 'P = π × 2 × ' + rr + ' = ' + D + 'π cm (≈ ' + dS(pi14(Math.PI * D)) + ' cm)' }], 'Choisis :'); }
    const L = ent8(rnd(3, 9)), lmm = rnd(15, 29); const r = mul8(ent8(2), add8(L, [lmm, 1]));
    return nbQ8('Un rectangle a pour longueur ' + dS(L) + ' cm et pour largeur ' + lmm + ' mm. Quel est son périmètre <strong>en cm</strong> ?', r, 'On met d’abord les longueurs dans la même unité.', [{ m: lmm + ' mm = ' + dS([lmm, 1]) + ' cm' }, { m: 'P = 2 × (' + dS(L) + ' + ' + dS([lmm, 1]) + ') = ' + dS(r) + ' cm' }], 'a14-pf', { prefixe: 'P = ', suffixe: 'cm' });
  }
  const a14PF1 = () => a14PerForm(1), a14PF2 = () => a14PerForm(2), a14PF3 = () => a14PerForm(3);
  function a14Corde() {
    const [obj, D, u] = pick([['un ballon de basket', [248, 1], 'cm'], ['la tour Crayon de la Part-Dieu', [44, 0], 'm'], ['la Terre', [12472, 0], 'km']]);
    return nbQ8('On enroule une corde autour de ' + obj + ' (diamètre ' + dS(D) + ' ' + u + '). Puis on veut une corde suspendue <strong>1 m au-dessus</strong>, tout autour. De combien de mètres faut-il allonger la corde (arrondi au centième) ?', [arr2(2 * Math.PI), 2],
      'Le diamètre augmente de 2 m (1 m de chaque côté) : la corde augmente de π × 2 m… quelle que soit la taille de l’objet !', [{ m: 'Nouveau diamètre = D + 2 m, donc nouvelle corde = π × (D + 2) = π × D + 2π.' }, { m: 'On allonge de 2π ≈ 6,28 m (même pour la Terre !).' }], 'a14-corde', { suffixe: 'm' });
  }
  // --- formules : aires ---
  function a14AireForm(niv) {
    const cas = niv === 1 ? rnd(1, 2) : niv === 2 ? rnd(2, 4) : rnd(3, 6);
    if (cas === 1) { const c = nb8(1, 12, rnd(0, 1)), r = mul8(c, c);
      return nbQ8('Quelle est l’aire d’un <strong>carré</strong> de côté ' + dS(c) + ' cm ?', r, 'Carré : A = côté × côté.', [{ m: 'A = ' + dS(c) + ' × ' + dS(c) + ' = ' + dS(r) + ' cm²' }], 'a14-af', { prefixe: 'A = ', suffixe: 'cm²' }); }
    if (cas === 2) { const L = nb8(2, 15, rnd(0, 1)), l = nb8(1, 8, rnd(0, 1)), r = mul8(L, l);
      return nbQ8('Quelle est l’aire d’un <strong>rectangle</strong> de longueur ' + dS(L) + ' cm et de largeur ' + dS(l) + ' cm ?', r, 'Rectangle : A = L × l.', [{ m: 'A = ' + dS(L) + ' × ' + dS(l) + ' = ' + dS(r) + ' cm²' }], 'a14-af', { prefixe: 'A = ', suffixe: 'cm²' }); }
    if (cas === 3) { const a = ent8(rnd(2, 12)), b = ent8(rnd(2, 12)), r = div12(mul8(a, b), 2);
      return nbQ8('Un <strong>triangle rectangle</strong> a ses côtés de l’angle droit qui mesurent ' + dS(a) + ' cm et ' + dS(b) + ' cm. Quelle est son aire ?', r, 'Triangle rectangle : A = (a × b) : 2 (c’est la moitié d’un rectangle).', [{ m: 'A = (' + dS(a) + ' × ' + dS(b) + ') : 2 = ' + dS(r) + ' cm²' }], 'a14-af', { prefixe: 'A = ', suffixe: 'cm²' }); }
    if (cas === 4) { const c = nb8(2, 12, rnd(0, 1)), h = ent8(rnd(2, 10)), r = div12(mul8(c, h), 2);
      return nbQ8('Un <strong>triangle</strong> a un côté de ' + dS(c) + ' cm et la hauteur relative à ce côté mesure ' + dS(h) + ' cm. Quelle est son aire ?', r, 'Triangle : A = (côté × hauteur) : 2.', [{ m: 'A = (' + dS(c) + ' × ' + dS(h) + ') : 2 = ' + dS(r) + ' cm²' }], 'a14-af', { prefixe: 'A = ', suffixe: 'cm²' }); }
    if (cas === 5) { const R = nb8(1, 9, rnd(0, 1)), A = pi14(Math.PI * Math.pow(R[0] / P10(R[1]), 2));
      return nbQ8('Quelle est l’aire d’un <strong>disque</strong> de rayon ' + dS(R) + ' cm, <strong>arrondie au centième</strong> ?', A, 'Disque : A = π × R × R.', [{ m: 'A = π × ' + dS(R) + ' × ' + dS(R) + ' ≈ ' + dS(A) + ' cm²' }], 'a14-disque', { prefixe: 'A ≈ ', suffixe: 'cm²' }); }
    const L = ent8(rnd(4, 12)), l = ent8(rnd(2, 8)), c = ent8(rnd(1, Math.min(L[0], l[0]) - 1 || 1)), r = sub8(mul8(L, l), mul8(c, c));
    if (c[0] < 1 || c[0] >= l[0]) return a14AireForm(niv);
    return nbQ8('Dans un rectangle de ' + dS(L) + ' cm sur ' + dS(l) + ' cm, on découpe un carré de ' + dS(c) + ' cm de côté dans un coin. Quelle est l’aire de la figure restante ?', r, 'On calcule l’aire du rectangle, puis on enlève l’aire du carré.', [{ m: dS(L) + ' × ' + dS(l) + ' − ' + dS(c) + ' × ' + dS(c) + ' = ' + dS(r) + ' cm²' }], 'a14-af', { prefixe: 'A = ', suffixe: 'cm²' });
  }
  const a14AF1 = () => a14AireForm(1), a14AF2 = () => a14AireForm(2), a14AF3 = () => a14AireForm(3);
  const BOSS_6E_11 = {
    arpenteur: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Géant du Quadrillage">' +
      '<rect x="22" y="22" width="88" height="88" rx="10" fill="#d6336c" stroke="#fff" stroke-width="3"/><path d="M44 22 V110 M66 22 V110 M88 22 V110 M22 44 H110 M22 66 H110 M22 88 H110" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' +
      '<circle cx="50" cy="56" r="9" fill="#fff"/><circle cx="82" cy="56" r="9" fill="#fff"/><circle cx="51" cy="57" r="4" fill="#22223b"/><circle cx="81" cy="57" r="4" fill="#22223b"/>' +
      '<path d="M48 84 q18 12 36 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="116" y="20" text-anchor="middle" font-size="16" font-weight="900" fill="#ffb703">π</text><text x="14" y="126" font-size="12" font-weight="900" fill="#ffb703">cm²</text></svg>'
  };
  const A14 = { aire1: a14Aire1, aire2: a14Aire2, per1: a14Per1, per2: a14Per2, comparer: a14Comparer, pf1: a14PF1, pf2: a14PF2, pf3: a14PF3, corde: a14Corde, af1: a14AF1, af2: a14AF2, af3: a14AF3 };
  THEMES.push({
    id: 'perimetres-aires-6e', classes: ['6e'], domaine: 'Grandeurs et mesures', titre: 'Périmètres et aires',
    resume: 'Périmètre et aire par comptage sur quadrillage ; formules du carré, du rectangle, du triangle, du cercle et du disque.', consigne: 'Périmètres et aires',
    niveaux: [
      { nom: 'Par comptage', gen: () => pick([A14.aire1, A14.aire2, A14.per1, A14.per2, A14.comparer])() },
      { nom: 'Formules des périmètres', gen: () => pick([A14.pf1, A14.pf2, A14.pf2, A14.pf3])() },
      { nom: 'Formules des aires', gen: () => pick([A14.af1, A14.af2, A14.af3, A14.af3, A14.corde])() }
    ]
  });
  THEMES.find((t) => t.id === 'perimetres-aires-6e').cours = { base: p('Périmètre : la longueur du tour de la figure. Aire : la mesure de la surface intérieure (on compte les carreaux).'),
    niv: { 2: p('Carré : P = 4 × c. Rectangle : P = 2 × (L + l). Cercle : P = π × diamètre = π × 2 × rayon.'), 3: p('Carré : A = c × c. Rectangle : A = L × l. Triangle : A = (côté × hauteur) : 2. Disque : A = π × R × R.') } };

  /* =====================================================================
     6e · SCRATCH (île 15)
     ===================================================================== */
  const avancer = (n) => sB('mv', 'avancer de ' + sIn(n) + ' pas');
  const tourner = (sens, a) => sB('mv', 'tourner ' + (sens > 0 ? '↻' : '↺') + ' de ' + sIn(a) + ' degrés');
  const orienter = (a) => sB('mv', 's’orienter à ' + sIn(a));
  const stylo = () => sB('pen', 'stylo en position d’écriture');
  const repeter = (n, corps) => sC('ctl', 'répéter ' + n + ' fois', corps);
  // simulation d'une liste d'instructions [['av', n] | ['tr', ±a] | ['rep', n, [...]]]
  function simule15(prog, x, y, dir) {
    const pts = [[x, y]];
    const run = (L) => L.forEach((ins) => { if (ins[0] === 'av') { x += ins[1] * Math.sin(dir * Math.PI / 180); y -= ins[1] * Math.cos(dir * Math.PI / 180); x = Math.round(x * 1000) / 1000; y = Math.round(y * 1000) / 1000; pts.push([x, y]); }
      else if (ins[0] === 'tr') dir = ((dir + ins[1]) % 360 + 360) % 360; else for (let k = 0; k < ins[1]; k++) run(ins[2]); });
    run(prog); return { x, y, dir, pts };
  }
  const rendu15 = (L) => L.map((ins) => (ins[0] === 'av' ? avancer(ins[1]) : ins[0] === 'tr' ? tourner(ins[1] > 0 ? 1 : -1, Math.abs(ins[1])) : repeter(ins[1], rendu15(ins[2]))));
  const enonce15 = (txt, blocs, fig) => txt + '</p><div class="sb-zone">' + script(blocs) + (fig || '') + '</div><p class="txt">';
  // --- mission 1 : se déplacer sur un quadrillage (1 carreau = 50 pas) ---
  const COLS15 = 'ABCDEFG';
  function grille15(cx, cy, dir) {
    const c = 34, X0 = 24, Y0 = 8; let s = '';
    for (let i = 0; i <= 7; i++) s += '<line x1="' + (X0 + i * c) + '" y1="' + Y0 + '" x2="' + (X0 + i * c) + '" y2="' + (Y0 + 5 * c) + '" class="c14-g"/>';
    for (let j = 0; j <= 5; j++) s += '<line x1="' + X0 + '" y1="' + (Y0 + j * c) + '" x2="' + (X0 + 7 * c) + '" y2="' + (Y0 + j * c) + '" class="c14-g"/>';
    for (let i = 0; i < 7; i++) s += '<text x="' + (X0 + i * c + c / 2) + '" y="' + (Y0 + 5 * c + 20) + '" text-anchor="middle" class="c15-lab">' + COLS15[i] + '</text>';
    for (let j = 0; j < 5; j++) s += '<text x="' + (X0 - 9) + '" y="' + (Y0 + j * c + c / 2 + 6) + '" text-anchor="middle" class="c15-lab">' + (5 - j) + '</text>';
    s += '<g class="lutin15" transform="translate(' + (X0 + cx * c + c / 2) + ' ' + (Y0 + cy * c + c / 2) + ') rotate(' + dir + ')"><circle r="11" class="c15-corps"/><path d="M0 -15 L6 -6 L-6 -6 Z" class="c15-nez"/><circle cx="-4" cy="-2" r="2" class="c15-oeil"/><circle cx="4" cy="-2" r="2" class="c15-oeil"/></g>';
    return '<svg class="fig geo6 c15" viewBox="0 0 270 210" role="img" aria-label="Le lutin sur un quadrillage">' + s + '</svg>';
  }
  const case15 = (cx, cy) => COLS15[cx] + (5 - cy);
  function s15Deplacer(niv) {
    for (let essai = 0; essai < 500; essai++) {
      const cx = rnd(0, 6), cy = rnd(0, 4), dir = pick([0, 90, 180, 270]), n = niv === 1 ? rnd(2, 3) : rnd(3, 5), prog = [];
      for (let k = 0; k < n; k++) { if (k % 2) prog.push(['tr', pick([90, -90])]); else prog.push(['av', 50 * rnd(1, niv === 1 ? 2 : 3)]); }
      if (prog[prog.length - 1][0] === 'tr') prog.push(['av', 50 * rnd(1, 2)]);
      const pos = (P, d) => { const r = simule15(P, cx * 50, cy * 50, d); return [Math.round(r.x / 50), Math.round(r.y / 50)]; };
      const ok = (p) => p[0] >= 0 && p[0] < 7 && p[1] >= 0 && p[1] < 5;
      let dedans = true; { let x = cx * 50, y = cy * 50, d = dir; prog.forEach((ins) => { const r = simule15([ins], x, y, d); x = r.x; y = r.y; d = r.dir; if (!ok([Math.round(x / 50), Math.round(y / 50)])) dedans = false; }); }
      const fin = pos(prog, dir); if (!dedans) continue;
      const fauxSens = pos(prog.map((i) => (i[0] === 'tr' ? ['tr', -i[1]] : i)), dir), sansDernier = pos(prog.slice(0, -1), dir);
      const autres = [fauxSens, sansDernier, [fin[0] + 1, fin[1]], [fin[0], fin[1] - 1], [fin[0] - 1, fin[1]]].filter(ok).map((p) => case15(p[0], p[1])).filter((c) => c !== case15(fin[0], fin[1]));
      if (new Set(autres).size < 2) continue;
      return qcmUniq('s15-depl', 'Sur le quadrillage, <strong>1 carreau = 50 pas</strong>. Le lutin exécute le script. Sur quelle case arrive-t-il ?' + enonce15('', [sHat()].concat(rendu15(prog)), grille15(cx, cy, dir)), case15(fin[0], fin[1]), [...new Set(autres)],
        'On suit le script bloc par bloc : la flèche du lutin montre où il regarde. ↻ = vers la droite (sens des aiguilles d’une montre), ↺ = vers la gauche.', [{ m: 'Départ en ' + case15(cx, cy) + ', arrivée en ' + case15(fin[0], fin[1]) + '.' }], 'Choisis :');
    }
    return s15Deplacer(niv);
  }
  const s15Depl1 = () => s15Deplacer(1), s15Depl2 = () => s15Deplacer(2);
  // --- mission 2 : tracer des figures ---
  const FORMES15 = {
    carré: (c) => [['rep', 4, [['av', c], ['tr', 90]]]],
    rectangle: (c) => [['rep', 2, [['av', c * 2], ['tr', 90], ['av', c], ['tr', 90]]]],
    triangle: (c) => [['rep', 3, [['av', c], ['tr', 120]]]],
    hexagone: (c) => [['rep', 6, [['av', c * 0.6], ['tr', 60]]]],
    escalier: (c) => [['rep', 3, [['av', c * 0.6], ['tr', -90], ['av', c * 0.6], ['tr', 90]]]],
    créneaux: (c) => [['rep', 3, [['av', c * 0.4], ['tr', -90], ['av', c * 0.4], ['tr', 90], ['av', c * 0.4], ['tr', 90], ['av', c * 0.4], ['tr', -90]]]]
  };
  function dessin15(prog) {
    const { pts } = simule15(prog, 0, 0, 90), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1, k = 60 / Math.max(w, h);
    return '<svg class="c15-mini" viewBox="0 0 76 76" role="img" aria-label="un dessin"><polyline points="' + pts.map(([x, y]) => (8 + (x - x0) * k).toFixed(1) + ',' + (8 + (y - y0) * k + (60 - h * k) / 2).toFixed(1)).join(' ') + '" class="c15-trait"/></svg>';
  }
  function s15Tracer() {
    const noms = Object.keys(FORMES15), f = pick(noms), c = pick([60, 80, 100]), prog = FORMES15[f](c);
    const autres = shuffle(noms.filter((x) => x !== f)).slice(0, 3).map((x) => dessin15(FORMES15[x](c)));
    return qcmUniq('s15-tracer', 'Le lutin part en regardant vers la droite. Quel dessin obtient-on ?' + enonce15('', [sHat(), orienter(90), stylo()].concat(rendu15(prog))), dessin15(prog), autres,
      'On suit le script : chaque « avancer » trace un trait, chaque « tourner » change la direction.', [{ m: 'Ce script trace ' + ({ carré: 'un carré', rectangle: 'un rectangle', triangle: 'un triangle équilatéral', hexagone: 'un hexagone', escalier: 'un escalier', créneaux: 'des créneaux' })[f] + '.' }], 'Choisis le dessin :');
  }
  // --- mission 3 : les boucles ---
  function s15Boucle(niv) {
    const n = pick(niv === 1 ? [3, 4, 6] : [3, 4, 5, 6, 8]), a = 360 / n, c = pick([50, 60, 80, 100]), cas = niv === 1 ? pick(['n', 'long']) : pick(['n', 'angle', 'long']);
    if (cas === 'n') return fnQ('Combien de fois faut-il répéter pour tracer ' + POLY[n][1] + ' ?' + enonce15('', [sHat(), stylo(), sC('ctl', 'répéter ' + sTrou + ' fois', [avancer(c), tourner(1, a)])], figurePoly(n, '', POLY[n][1])), Q(n),
      'Un polygone régulier à ' + n + ' côtés : on répète ' + n + ' fois « avancer, tourner ».', [{ m: n + ' côtés → répéter ' + n + ' fois (et ' + n + ' × ' + a + '° = 360°).' }], 's15-n', { prefixe: '… = ' });
    if (cas === 'angle') return fnQ('De combien de degrés faut-il tourner pour tracer ' + POLY[n][1] + ' ?' + enonce15('', [sHat(), stylo(), repeter(n, [avancer(c), sB('mv', 'tourner ↻ de ' + sTrou + ' degrés')])], figurePoly(n, '', POLY[n][1])), Q(a),
      'Le lutin fait un tour complet (360°) en ' + n + ' fois : il tourne de 360 ÷ ' + n + ' à chaque fois.', [{ m: '360 ÷ ' + n + ' = ' + a + '°' }], 's15-angle', { prefixe: '… = ' });
    return fnQ('Quelle est la longueur totale (en pas) du trait tracé par ce script ?' + enonce15('', [sHat(), stylo(), repeter(n, [avancer(c), tourner(1, a)])]), Q(n * c),
      'Le bloc « avancer de ' + c + ' » est répété ' + n + ' fois.', [{ m: n + ' × ' + c + ' = ' + n * c + ' pas' }], 's15-long', { prefixe: '', suffixe: 'pas' });
  }
  const s15B1 = () => s15Boucle(1), s15B2 = () => s15Boucle(2);
  // --- mission 4 : variables et programmes de calcul ---
  function s15Variable(niv) {
    const cas = niv === 1 ? pick(['score', 'prog']) : pick(['score', 'prog', 'double', 'si']);
    if (cas === 'score') { const a = rnd(0, 20), n = rnd(3, 9), b = rnd(2, 15);
      return fnQ('Que dit le lutin à la fin du script ?' + enonce15('', [sHat(), mettre('score', sIn(a)), repeter(n, [ajouter(sIn(b), 'score')]), dire(sVar('score'))]), Q(a + n * b),
        'La variable « score » commence à ' + a + ', puis on lui ajoute ' + b + ', ' + n + ' fois.', [{ m: a + ' + ' + n + ' × ' + b + ' = ' + (a + n * b) }], 's15-score', { prefixe: 'Il dit : ' }); }
    if (cas === 'prog') { const k = rnd(2, 9), m = rnd(1, 20), r = rnd(2, 12);
      return fnQ('On tape <strong>' + r + '</strong> quand le lutin demande un nombre. Que dit-il à la fin ?' + enonce15('', [sHat(), demander(), mettre('x', reponse()), mettre('x', sOp(sVar('x'), '*', sIn(k))), ajouter(sIn(m), 'x'), dire(sVar('x'))]), Q(r * k + m),
        'On suit les blocs : x prend la valeur tapée, puis est multiplié par ' + k + ', puis on ajoute ' + m + '.', [{ m: 'x = ' + r + ' ; x = ' + r + ' × ' + k + ' = ' + r * k + ' ; x = ' + r * k + ' + ' + m + ' = ' + (r * k + m) }], 's15-prog', { prefixe: 'Il dit : ' }); }
    if (cas === 'double') { const a = rnd(1, 5), n = rnd(2, 5);
      return fnQ('Que dit le lutin à la fin du script ?' + enonce15('', [sHat(), mettre('a', sIn(a)), repeter(n, [mettre('a', sOp(sVar('a'), '*', sIn(2)))]), dire(sVar('a'))]), Q(a * Math.pow(2, n)),
        'À chaque tour de boucle, a est multiplié par 2.', [{ m: a + ' → ' + Array.from({ length: n }, (_, i) => a * Math.pow(2, i + 1)).join(' → ') }], 's15-score', { prefixe: 'Il dit : ' }); }
    const s = rnd(5, 20), r = rnd(1, 30); if (r === s) return s15Variable(niv);
    return qcmUniq('s15-si', 'On tape <strong>' + r + '</strong>. Que dit le lutin ?' + enonce15('', [sHat(), demander(), sSi(sBool(reponse(), '>', sIn(s)), [dire(sIn('Gagné !'))], [dire(sIn('Perdu !'))])]), r > s ? 'Gagné !' : 'Perdu !', [r > s ? 'Perdu !' : 'Gagné !', 'Rien'],
      'On teste la condition : ' + r + ' > ' + s + ' ?', [{ m: r + (r > s ? ' > ' : ' n’est pas > ') + s + ' : le lutin dit « ' + (r > s ? 'Gagné !' : 'Perdu !') + ' ».' }], 'Choisis :');
  }
  const s15V1 = () => s15Variable(1), s15V2 = () => s15Variable(2);
  const S15 = { depl1: s15Depl1, depl2: s15Depl2, tracer: s15Tracer, b1: s15B1, b2: s15B2, v1: s15V1, v2: s15V2 };

  /* =====================================================================
     6e · PROBLÈMES ET ÉNIGMES (île 16) — au moins deux opérations différentes
     ===================================================================== */
  const PR16 = ['Lina', 'Sami', 'Inès', 'Noah', 'Jade', 'Adam', 'Maya', 'Yanis'], FILLES16 = ['Lina', 'Inès', 'Jade', 'Maya'], il16 = (q) => (FILLES16.includes(q) ? 'elle' : 'il');
  function p16Etapes(niv) {
    const cas = rnd(1, niv === 1 ? 5 : 10), qui = pick(PR16);
    if (cas === 1) { const n = rnd(2, 5), p = nb8(1, 4, 2), q = nb8(1, 3, 2), B = ent8(pick([10, 20])), tot = add8(mul8(ent8(n), p), q), r = sub8(B, tot); if (r[0] <= 0) return p16Etapes(niv);
      return nbQ8(qui + ' achète ' + n + ' cahiers à ' + dS(p) + ' € et un stylo à ' + dS(q) + ' €. ' + (il16(qui) === 'elle' ? 'Elle' : 'Il') + ' paie avec un billet de ' + B[0] + ' €. Combien lui rend-on ?', r,
        '1) le prix des cahiers (×) ; 2) le total (+) ; 3) la monnaie (−).', [{ m: n + ' × ' + dS(p) + ' = ' + dS(mul8(ent8(n), p)) + ' €' }, { m: dS(mul8(ent8(n), p)) + ' + ' + dS(q) + ' = ' + dS(tot) + ' €' }, { m: B[0] + ' − ' + dS(tot) + ' = ' + dS(r) + ' €' }], 'p16-etapes', { suffixe: '€' }); }
    if (cas === 2) { const a = rnd(8, 14), e = rnd(4, a - 2), na = rnd(1, 3), ne = rnd(2, 5), r = na * a + ne * e;
      return nbQ8('Au cinéma, une place adulte coûte ' + a + ' € et une place enfant ' + e + ' €. Une famille de ' + na + ' adulte' + (na > 1 ? 's' : '') + ' et ' + ne + ' enfants va au cinéma. Combien paie-t-elle ?', ent8(r),
        'On calcule le prix des places adultes et des places enfants, puis on additionne.', [{ m: na + ' × ' + a + ' + ' + ne + ' × ' + e + ' = ' + na * a + ' + ' + ne * e + ' = ' + r + ' €' }], 'p16-etapes', { suffixe: '€' }); }
    if (cas === 3) { const pq = rnd(2, 6), n = rnd(10, 30), k = rnd(2, 6), tot = pq * n; if (tot % k) return p16Etapes(niv);
      return nbQ8('On achète ' + pq + ' paquets de ' + n + ' bonbons. On les partage équitablement entre ' + k + ' enfants. Combien de bonbons reçoit chaque enfant ?', ent8(tot / k),
        '1) le nombre total de bonbons (×) ; 2) le partage (÷).', [{ m: pq + ' × ' + n + ' = ' + tot + ' bonbons' }, { m: tot + ' ÷ ' + k + ' = ' + tot / k + ' bonbons' }], 'p16-etapes'); }
    if (cas === 4) { const r = rnd(8, 16), c = rnd(10, 20), pres = rnd(Math.floor(r * c / 2), r * c - 1);
      return nbQ8('Une salle contient ' + r + ' rangées de ' + c + ' chaises. ' + pres + ' personnes sont assises. Combien reste-t-il de places libres ?', ent8(r * c - pres),
        '1) le nombre de chaises (×) ; 2) les places libres (−).', [{ m: r + ' × ' + c + ' = ' + r * c + ' chaises' }, { m: r * c + ' − ' + pres + ' = ' + (r * c - pres) + ' places libres' }], 'p16-etapes'); }
    if (cas === 5) { const b = 24, k = rnd(3, 7), m = rnd(2, 3), boites = rnd(1, 2), tot = b * boites; if (k * m >= tot) return p16Etapes(niv);
      return nbQ8('Il y a ' + boites + ' boîte' + (boites > 1 ? 's' : '') + ' de ' + b + ' chocolats. ' + k + ' enfants en prennent chacun ' + m + '. Combien en reste-t-il ?', ent8(tot - k * m),
        '1) le nombre de chocolats (×) ; 2) ceux qui sont pris (×) ; 3) le reste (−).', [{ m: boites + ' × ' + b + ' = ' + tot + ' ; ' + k + ' × ' + m + ' = ' + k * m }, { m: tot + ' − ' + k * m + ' = ' + (tot - k * m) + ' chocolats' }], 'p16-etapes'); }
    if (cas === 6) { const cl = rnd(3, 6), e = rnd(22, 29), acc = rnd(4, 10), places = pick([50, 55, 60]), tot = cl * e + acc, bus = Math.ceil(tot / places); if (tot % places === 0) return p16Etapes(niv);
      return nbQ8(cl + ' classes de ' + e + ' élèves partent en sortie avec ' + acc + ' accompagnateurs. Un bus a ' + places + ' places. Combien faut-il de bus ?', ent8(bus),
        '1) le nombre de personnes (× puis +) ; 2) le nombre de bus (÷), sans oublier le bus pour les personnes en plus.', [{ m: cl + ' × ' + e + ' + ' + acc + ' = ' + tot + ' personnes' }, { m: tot + ' ÷ ' + places + ' ≈ ' + (tot / places).toFixed(2).replace('.', ',') + ' → ' + bus + ' bus' }], 'p16-etapes'); }
    if (cas === 7) { const n0 = pick([2, 4, 5]), q0 = n0 * rnd(40, 80), n1 = rnd(6, 12), r = q0 / n0 * n1;
      return nbQ8('Pour ' + n0 + ' personnes, une recette demande ' + q0 + ' g de farine. Quelle quantité de farine faut-il pour ' + n1 + ' personnes ?', ent8(r),
        '1) la farine pour 1 personne (÷) ; 2) pour ' + n1 + ' personnes (×).', [{ m: q0 + ' ÷ ' + n0 + ' = ' + q0 / n0 + ' g pour 1 personne' }, { m: q0 / n0 + ' × ' + n1 + ' = ' + r + ' g' }], 'p16-etapes', { suffixe: 'g' }); }
    if (cas === 8) { const a = rnd(20, 60), g = rnd(5, 12), s = rnd(3, 8), but = a + g * s;
      return nbQ8(qui + ' a ' + a + ' € dans sa tirelire. Chaque semaine, on lui donne ' + g + ' € qu’' + il16(qui) + ' garde. Au bout de combien de semaines aura-t-' + il16(qui) + ' ' + but + ' € ?', ent8(s),
        '1) ce qui manque (−) ; 2) le nombre de semaines (÷).', [{ m: but + ' − ' + a + ' = ' + (but - a) + ' €' }, { m: (but - a) + ' ÷ ' + g + ' = ' + s + ' semaines' }], 'p16-etapes'); }
    if (cas === 9) { const n = rnd(3, 5), p = nb8(1, 3, 2), st = nb8(1, 4, 2), B = ent8(pick([10, 20])), tot = add8(mul8(ent8(n), p), st), r = sub8(B, tot); if (r[0] <= 0) return p16Etapes(niv);
      return nbQ8(qui + ' achète ' + n + ' cahiers à ' + dS(p) + ' € et un stylo. ' + (il16(qui) === 'elle' ? 'Elle' : 'Il') + ' paie avec ' + B[0] + ' € et on lui rend ' + dS(r) + ' €. Quel est le prix du stylo ?', st,
        '1) ce qui a été dépensé (−) ; 2) le prix des cahiers (×) ; 3) le prix du stylo (−).', [{ m: 'Dépensé : ' + B[0] + ' − ' + dS(r) + ' = ' + dS(tot) + ' €' }, { m: 'Cahiers : ' + n + ' × ' + dS(p) + ' = ' + dS(mul8(ent8(n), p)) + ' €' }, { m: 'Stylo : ' + dS(tot) + ' − ' + dS(mul8(ent8(n), p)) + ' = ' + dS(st) + ' €' }], 'p16-etapes', { suffixe: '€' }); }
    const km = 100 * rnd(2, 8), c = rnd(5, 8), pl = nb8(1, 2, 2), L = km / 100 * c, r = mul8(ent8(L), pl);
    return nbQ8('Une voiture consomme ' + c + ' L d’essence pour 100 km. Le litre coûte ' + dS(pl) + ' €. Combien coûte l’essence pour un trajet de ' + km + ' km ?', r,
      '1) les litres utilisés (÷ puis ×) ; 2) le prix (×).', [{ m: km + ' ÷ 100 × ' + c + ' = ' + L + ' L' }, { m: L + ' × ' + dS(pl) + ' = ' + dS(r) + ' €' }], 'p16-etapes', { suffixe: '€' });
  }
  const p16E1 = () => p16Etapes(1), p16E2 = () => p16Etapes(2);
  // choisir le calcul en une ligne
  const val16 = (e) => Function('return ' + e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))();
  function p16Calcul() {
    const q = p16Calcul0(), o = q.etapes[0].options, v = val16(o[q.etapes[0].reponse]);
    return o.filter((x) => Math.abs(val16(x) - v) < 1e-9).length === 1 ? q : p16Calcul();
  }
  function p16Calcul0() {
    const cas = rnd(1, 4);
    if (cas === 1) { const na = rnd(2, 3), a = rnd(8, 12), ne = rnd(2, 4), e = rnd(4, 7);
      return qcmUniq('p16-calcul', 'Places de cinéma : ' + na + ' adultes à ' + a + ' € et ' + ne + ' enfants à ' + e + ' €. Quel calcul donne le prix total ?', na + ' × ' + a + ' + ' + ne + ' × ' + e, ['(' + na + ' + ' + ne + ') × (' + a + ' + ' + e + ')', na + ' + ' + a + ' × ' + ne + ' + ' + e, na + ' × ' + a + ' × ' + ne + ' × ' + e],
        'Les multiplications sont prioritaires : on calcule chaque prix, puis on additionne.', [{ m: na + ' × ' + a + ' + ' + ne + ' × ' + e + ' = ' + (na * a + ne * e) + ' €' }], 'Choisis :'); }
    if (cas === 2) { const n = rnd(2, 5), p = rnd(2, 6), B = 20;
      return qcmUniq('p16-calcul', 'On achète ' + n + ' livres à ' + p + ' € et on paie avec ' + B + ' €. Quel calcul donne la monnaie rendue ?', B + ' − ' + n + ' × ' + p, ['(' + B + ' − ' + n + ') × ' + p, B + ' − ' + n + ' + ' + p, n + ' × ' + p + ' − ' + B],
        'La multiplication est prioritaire : 20 − n × p, c’est 20 moins le prix des livres.', [{ m: B + ' − ' + n + ' × ' + p + ' = ' + B + ' − ' + n * p + ' = ' + (B - n * p) + ' €' }], 'Choisis :'); }
    if (cas === 3) { const pq = rnd(2, 5), n = rnd(10, 20), k = rnd(2, 5);
      return qcmUniq('p16-calcul', pq + ' paquets de ' + n + ' gâteaux sont partagés entre ' + k + ' enfants. Quel calcul donne la part de chaque enfant ?', '(' + pq + ' × ' + n + ') ÷ ' + k, [pq + ' + ' + n + ' ÷ ' + k, pq + ' × (' + n + ' + ' + k + ')', '(' + pq + ' + ' + n + ') × ' + k],
        'D’abord le total (×), puis le partage (÷).', [{ m: '(' + pq + ' × ' + n + ') ÷ ' + k + ' = ' + pq * n + ' ÷ ' + k }], 'Choisis :'); }
    const a = rnd(20, 50), g = rnd(4, 9), but = a + g * rnd(3, 8);
    return qcmUniq('p16-calcul', 'J’ai ' + a + ' €, je gagne ' + g + ' € par semaine. Je veux ' + but + ' €. Quel calcul donne le nombre de semaines ?', '(' + but + ' − ' + a + ') ÷ ' + g, [but + ' − ' + a + ' ÷ ' + g, '(' + but + ' + ' + a + ') ÷ ' + g, but + ' ÷ ' + g + ' − ' + a],
      'D’abord ce qui manque (−), entre parenthèses, puis on divise par ce que je gagne chaque semaine.', [{ m: '(' + but + ' − ' + a + ') ÷ ' + g + ' = ' + (but - a) + ' ÷ ' + g + ' = ' + (but - a) / g + ' semaines' }], 'Choisis :');
  }
  // énigmes de nombres
  function p16Nombre() {
    const cas = rnd(1, 3);
    if (cas === 1) { const k = rnd(2, 9), m = rnd(1, 30), x = rnd(2, 20), sens = Math.random() < 0.5, r = sens ? x * k + m : x * k - m; if (r <= 0) return p16Nombre();
      return fnQ('Je pense à un nombre. Je le multiplie par ' + k + ', puis ' + (sens ? 'j’ajoute ' : 'j’enlève ') + m + '. Je trouve <strong>' + r + '</strong>. Quel est mon nombre ?', Q(x),
        'On « remonte » le programme avec les opérations inverses, en partant de la fin.', [{ m: r + (sens ? ' − ' : ' + ') + m + ' = ' + x * k }, { m: x * k + ' ÷ ' + k + ' = ' + x }], 'p16-pense', { prefixe: 'Mon nombre : ' }); }
    if (cas === 2) { // carré magique 3 × 3 (Lo Shu transformé)
      const B = [[2, 7, 6], [9, 5, 1], [4, 3, 8]], a = rnd(1, 3), b = rnd(0, 10), T = (v) => a * v + b; let M = B.map((l) => l.map(T)); if (Math.random() < 0.5) M = M.map((l) => l.slice().reverse()); if (Math.random() < 0.5) M = M.slice().reverse();
      const i = rnd(0, 2), j = rnd(0, 2), S = M[0].reduce((x, y) => x + y, 0);
      const t = '</p><table class="tab13 magique">' + M.map((l, r) => '<tr>' + l.map((v, c) => '<td>' + (r === i && c === j ? TROU : v) + '</td>').join('') + '</tr>').join('') + '</table><p class="txt">';
      return fnQ('Dans ce <strong>carré magique</strong>, les sommes de chaque ligne, de chaque colonne et des deux diagonales sont égales. Quel nombre manque ?' + t, Q(M[i][j]),
        'On trouve la somme magique avec une ligne complète, puis on calcule le nombre manquant.', [{ m: 'Somme magique : ' + S }, { m: 'Nombre manquant : ' + S + ' − ' + M[i].filter((_, c) => c !== j).join(' − ') + ' = ' + M[i][j] }], 'p16-magique', { prefixe: '? = ' }); }
    // qui suis-je : indices jusqu'à une seule solution
    for (let essai = 0; essai < 200; essai++) {
      const x = rnd(10, 99), ind = shuffle([
        ['Je suis un multiple de ' + pick([3, 4, 6, 7].filter((d) => x % d === 0).concat([2].filter((d) => x % d === 0)).concat([1]).filter((d) => d > 1)[0] || 0), (n) => true],
        ['La somme de mes chiffres est ' + (Math.floor(x / 10) + x % 10) + '.', (n) => Math.floor(n / 10) + n % 10 === Math.floor(x / 10) + x % 10],
        ['Je suis ' + (x % 2 ? 'impair' : 'pair') + '.', (n) => n % 2 === x % 2],
        ['Je suis ' + (x > 50 ? 'plus grand' : 'plus petit') + ' que 50.', (n) => (x > 50 ? n > 50 : n < 50)],
        ['Mon chiffre des dizaines est ' + (Math.floor(x / 10) > x % 10 ? 'plus grand que' : Math.floor(x / 10) < x % 10 ? 'plus petit que' : 'égal à') + ' celui des unités.', (n) => Math.sign(Math.floor(n / 10) - n % 10) === Math.sign(Math.floor(x / 10) - x % 10)]
      ]);
      const mult = [7, 6, 4, 3].find((d) => x % d === 0); if (!mult) continue;
      ind[ind.findIndex((k) => /multiple/.test(k[0]))] = ['Je suis un multiple de ' + mult + '.', (n) => n % mult === 0];
      const choisis = []; let cand = [...Array(90).keys()].map((k) => k + 10);
      for (const k of ind) { if (cand.length === 1) break; const nv2 = cand.filter(k[1]); if (nv2.length < cand.length) { choisis.push(k[0]); cand = nv2; } }
      if (cand.length !== 1 || choisis.length < 3) continue;
      return fnQ('<strong>Qui suis-je ?</strong> Je suis un nombre entier à deux chiffres.<br>• ' + choisis.join('<br>• '), Q(x),
        'On liste les nombres qui vérifient le premier indice, puis on élimine avec les suivants.', [{ m: 'Seul ' + x + ' vérifie tous les indices.' }], 'p16-quisuisje', { prefixe: 'Je suis ' });
    }
    return p16Nombre();
  }
  // énigmes de logique
  function p16Logique() {
    const cas = rnd(1, 4);
    if (cas === 1) { const p = rnd(3, 15), l = rnd(2, 12), tetes = p + l, pattes = 2 * p + 4 * l, quoi = Math.random() < 0.5;
      return fnQ('Dans une ferme, il y a des poules et des lapins. On compte <strong>' + tetes + ' têtes</strong> et <strong>' + pattes + ' pattes</strong>. Combien y a-t-il de ' + (quoi ? 'poules' : 'lapins') + ' ?', Q(quoi ? p : l),
        'Si tous étaient des poules, il y aurait ' + 2 * tetes + ' pattes. Chaque lapin ajoute 2 pattes.', [{ m: 'Pattes en trop : ' + pattes + ' − ' + 2 * tetes + ' = ' + (pattes - 2 * tetes) + ' → ' + (pattes - 2 * tetes) + ' ÷ 2 = ' + l + ' lapins' }, { m: 'Poules : ' + tetes + ' − ' + l + ' = ' + p }], 'p16-pattes'); }
    if (cas === 2) { const b = rnd(5, 20), d = rnd(1, 9), a = b + d, ask = pick(['grand', 'petit']), [A, B] = shuffle(PR16.slice()).slice(0, 2);
      return fnQ(A + ' a ' + d + (d > 1 ? ' ans' : ' an') + ' de plus que ' + B + '. ' + (FILLES16.includes(A) && FILLES16.includes(B) ? 'À elles deux, elles ont' : 'À eux deux, ils ont') + ' <strong>' + (a + b) + ' ans</strong>. Quel âge a ' + (ask === 'grand' ? A : B) + ' ?', Q(ask === 'grand' ? a : b),
        'Si on enlève les ' + d + ' ans d’écart, il reste deux âges égaux.', [{ m: (a + b) + ' − ' + d + ' = ' + 2 * b + ' ; ' + 2 * b + ' ÷ 2 = ' + b + ' ans pour ' + B }, { m: b + ' + ' + d + ' = ' + a + ' ans pour ' + A }], 'p16-ages', { suffixe: 'ans' }); }
    if (cas === 3) { const pm = rnd(100, 300), me = pm * rnd(3, 6), np = rnd(2, 4);
      return fnQ('Sur une balance : <strong>1 melon pèse autant que ' + me / pm + ' pommes</strong>. Une pomme pèse ' + pm + ' g. Combien pèsent ' + np + ' melons ?', Q(np * me),
        'Masse d’un melon (×), puis de ' + np + ' melons (×).', [{ m: '1 melon : ' + me / pm + ' × ' + pm + ' = ' + me + ' g' }, { m: np + ' melons : ' + np + ' × ' + me + ' = ' + np * me + ' g' }], 'p16-balance', { suffixe: 'g' }); }
    const x = rnd(2, 15), y = rnd(x + 1, 20), s = x + y, d = y - x;
    return fnQ('Je pense à deux nombres. Leur <strong>somme</strong> est ' + s + ' et leur <strong>différence</strong> est ' + d + '. Quel est le plus grand ?', Q(y),
      'Le plus grand = (somme + différence) ÷ 2.', [{ m: '(' + s + ' + ' + d + ') ÷ 2 = ' + y }, { m: 'Vérification : ' + y + ' + ' + x + ' = ' + s + ' et ' + y + ' − ' + x + ' = ' + d }], 'p16-somdif');
  }
  /* =====================================================================
     6e : LES TABLES DE MULTIPLICATION (« Le Mur des Tables »)
     Trois sortes de questions : directes (7 × 8), à trous (7 × ? = 56) et « à réfléchir ».
     Chaque question note la multiplication travaillée (q.fait = [a, b]) : le mur de l'élève se colore quand elle est maîtrisée.
     ===================================================================== */
  const TR = (a, b) => '<span class="tab-calc">' + a + ' × ' + b + '</span>';
  const TRU = '<span class="trou">?</span>';
  const tabQ = (enonce, rep, texte, lignes, cat, fait, T, opts) => Object.assign({ type: 'nombre', enonce: '<p class="txt">' + enonce + '</p>', reponse: Q(rep), prefixe: '= ', clavier: '', cat, fait, consigne: 'Table de ' + T,
    correction: { texte, lignes } }, opts || {});
  const tabQcm = (enonce, options, bonne, texte, lignes, cat, fait, T) => { const q = qcmQ(enonce, options, bonne, texte, lignes, 'Choisis :'); return Object.assign(q, { cat, fait, consigne: 'Table de ' + T }); };
  const TAB_DIRECT = (T) => { const k = rnd(1, 12), a = Math.random() < 0.5 ? [T, k] : [k, T];
    return tabQ(TR(a[0], a[1]), T * k, 'On connaît la table de ' + T + ' : ' + T + ' × ' + k + '.', [{ m: T + ' × ' + k + ' = ' + T * k }], 't6-direct', [T, k], T); };
  const TAB_TROUS = (T) => { const k = rnd(1, 12), p = T * k, f = rnd(0, 2);
    const e = f === 0 ? T + ' × ' + TRU + ' = ' + p : f === 1 ? TRU + ' × ' + T + ' = ' + p : p + ' = ' + T + ' × ' + TRU;
    return tabQ(e, k, 'On cherche le nombre qui, multiplié par ' + T + ', donne ' + p + '.', [{ m: T + ' × ' + k + ' = ' + p }, { m: '? = ' + k }], 't6-trous', [T, k], T, { prefixe: '? = ' }); };
  const TAB_REFL = [
    (T) => { const k = rnd(2, 12), p = T * k;
      return tabQ('Combien de fois <strong>' + T + '</strong> dans <strong>' + p + '</strong> ?', k, 'On cherche k tel que ' + T + ' × k = ' + p + '.', [{ m: T + ' × ' + k + ' = ' + p }, { m: 'Il y a ' + k + ' fois ' + T + ' dans ' + p + '.' }], 't6-fois', [T, k], T, { prefixe: '' }); },
    (T) => { if (T < 2) return TAB_REFL[0](T);
      const k = rnd(3, 12), p = T * k, mauvais = shuffle([...new Set([p + 1, p - 1, p + 2, p - 2, p + T + 1, p - T + 1, p + 3])].filter((x) => x > 0 && x % T !== 0 && x <= 150)).slice(0, 3);
      if (mauvais.length < 3) return TAB_REFL[0](T);
      const o = shuffle([p].concat(mauvais));
      return tabQcm('Lequel de ces nombres est dans la <strong>table de ' + T + '</strong> ? &nbsp;' + o.join(' &nbsp;;&nbsp; '), o.map(String), o.indexOf(p), 'Un nombre est dans la table de ' + T + ' si c’est ' + T + ' × un nombre entier.', [{ m: p + ' = ' + T + ' × ' + k }], 't6-dans-la-table', [T, k], T); },
    (T) => { const [k, sens] = pick([[9, '10 −'], [11, '10 +'], [6, '5 +'], [4, '5 −'], [8, '10 −'], [12, '10 +']]); const ref = sens.startsWith('10') ? 10 : 5, plus = sens.endsWith('+'), d = Math.abs(k - ref);
      return tabQ(T + ' × ' + k + ' = ' + T + ' × ' + ref + (plus ? ' + ' : ' − ') + TRU + '<br><small>Combien faut-il ' + (plus ? 'ajouter' : 'enlever') + ' ?</small>', T * d, T + ' × ' + k + ' = ' + T + ' × ' + ref + (plus ? ' + ' : ' − ') + T + ' × ' + d + '.', [{ m: T + ' × ' + d + ' = ' + T * d }], 't6-astuce', [T, k], T, { prefixe: '? = ' }); },
    (T) => { const k = rnd(2, 9), dbl = Math.random() < 0.55;
      if (dbl) return tabQ('Le <strong>double</strong> de ' + TR(T, k), 2 * T * k, 'On calcule ' + T + ' × ' + k + ' = ' + T * k + ', puis on double.', [{ m: T + ' × ' + k + ' = ' + T * k }, { m: '2 × ' + T * k + ' = ' + 2 * T * k }], 't6-double', [T, k], T, { prefixe: '' });
      const kk = k % 2 ? k + 1 : k; return tabQ('La <strong>moitié</strong> de ' + TR(T, kk), T * kk / 2, 'On calcule ' + T + ' × ' + kk + ' = ' + T * kk + ', puis on prend la moitié.', [{ m: T + ' × ' + kk + ' = ' + T * kk }, { m: T * kk + ' ÷ 2 = ' + T * kk / 2 }], 't6-moitie', [T, kk], T, { prefixe: '' }); },
    (T) => { const k = rnd(2, 10), [objet, lieu] = pick([['crayons', 'boîtes'], ['billes', 'sacs'], ['biscuits', 'paquets'], ['stickers', 'planches'], ['œufs', 'boîtes']]);
      return tabQ('Il y a <strong>' + k + ' ' + lieu + '</strong> de <strong>' + T + ' ' + objet + '</strong>. Combien d’' + (objet[0] === 'œ' ? '' : '') + objet + ' y a-t-il en tout ?', T * k, 'On multiplie : ' + k + ' × ' + T + '.', [{ m: k + ' × ' + T + ' = ' + T * k + ' ' + objet }], 't6-probleme', [T, k], T, { prefixe: '', suffixe: objet }); },
    (T) => { const k = rnd(3, 12), [objet, lieu] = pick([['billes', 'sacs'], ['bonbons', 'sachets'], ['cartes', 'paquets'], ['livres', 'étagères']]);
      return tabQ('Léa a <strong>' + T * k + ' ' + objet + '</strong> et les range par ' + lieu + ' de <strong>' + T + '</strong>. Combien de ' + lieu + ' remplit-elle ?', k, 'On cherche combien de fois ' + T + ' dans ' + T * k + '.', [{ m: T + ' × ' + k + ' = ' + T * k }, { m: k + ' ' + lieu }], 't6-partage', [T, k], T, { prefixe: '', suffixe: lieu }); },
    (T) => { const k = rnd(2, 12), p = T * k, vrai = Math.random() < 0.5, aff = vrai ? p : p + pick([-2, -1, 1, 2, T, -T]);
      if (aff <= 0) return TAB_REFL[0](T);
      const ok = aff === p; return tabQcm('Vrai ou faux ? <strong>' + TR(T, k) + ' = ' + aff + '</strong>', ['Vrai', 'Faux'], ok ? 0 : 1, ok ? T + ' × ' + k + ' = ' + p + ' : c’est vrai.' : T + ' × ' + k + ' = ' + p + ', pas ' + aff + '.', [{ m: T + ' × ' + k + ' = ' + p }], 't6-vf', [T, k], T); },
    (T) => { const k = rnd(2, 12);
      return tabQ('Sachant que ' + TR(T, k) + ' = ' + T * k + ', combien font ' + TR(k, T) + ' ?', T * k, 'On peut échanger les deux nombres : ' + k + ' × ' + T + ' = ' + T + ' × ' + k + '.', [{ m: k + ' × ' + T + ' = ' + T * k }], 't6-commute', [T, k], T, { prefixe: '' }); }
  ];
  // cfg : { tables: [..], types: ['direct', 'trous', 'reflechir'] } ; une table au hasard parmi celles choisies
  function genTables(cfg) {
    const tables = (cfg && cfg.tables && cfg.tables.length ? cfg.tables : [2, 3, 4, 5]), types = (cfg && cfg.types && cfg.types.length ? cfg.types : ['direct']);
    const T = pick(tables), ty = pick(types);
    return ty === 'direct' ? TAB_DIRECT(T) : ty === 'trous' ? TAB_TROUS(T) : pick(TAB_REFL)(T);
  }
  g.TABLES6 = { gen: genTables, TAB_REFL };
  g.TABLES_CFG = g.TABLES_CFG || { tables: [7], types: ['direct', 'trous'] };
  const T6 = (tables, types) => () => genTables({ tables, types });
  const TAB_F = [2, 3, 4, 5, 10], TAB_D = [6, 7, 8, 9], TAB_T = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  THEMES.push({
    id: 'tables-6e', classes: ['6e'], domaine: 'Opérations', titre: 'Les tables de multiplication',
    resume: 'Les tables, en questions directes, à trous ou à réfléchir. Pour choisir ta table, va sur « Le Mur des Tables ».', consigne: 'Tables de multiplication', clavier: '',
    niveaux: [
      { nom: 'Tables faciles : 2, 3, 4, 5, 10', gen: T6(TAB_F, ['direct', 'direct', 'trous']) },
      { nom: 'Toutes les tables', gen: T6(TAB_T, ['direct', 'trous']) },
      { nom: 'À réfléchir', gen: T6(TAB_T, ['trous', 'reflechir', 'reflechir']) }
    ]
  });
  THEMES.push({ id: 'tables-libre', classes: [], domaine: 'Opérations', titre: 'Le Mur des Tables · Ma table', resume: 'La ou les tables que tu choisis.', consigne: 'Ma table', clavier: '', niveaux: [{ nom: 'Ma table', court: 'Ma table', gen: () => genTables(g.TABLES_CFG) }] });
  THEMES.push({ id: 'tables-melange', classes: [], domaine: 'Opérations', titre: 'Le Mur des Tables · Toutes les tables', resume: 'Toutes les tables, mélangées.', consigne: 'Toutes les tables', clavier: '', niveaux: [{ nom: 'Toutes les tables', court: 'Mélange', gen: T6(TAB_T, ['direct', 'direct', 'trous', 'reflechir']) }] });
  THEMES.find((t) => t.id === 'tables-6e').cours = { base: p('Une <b>multiplication</b>, c’est une addition répétée : 7 × 8 = 8 + 8 + 8 + 8 + 8 + 8 + 8. On peut échanger les deux nombres : 7 × 8 = 8 × 7.') + p('Astuces : × 10, on ajoute un zéro. × 9 : × 10 puis on enlève une fois le nombre. × 5 : la moitié de × 10. × 11 : × 10 puis on ajoute une fois le nombre.'),
    niv: { 2: p('Un <b>trou</b> : 7 × ? = 56 se lit « combien de fois 7 dans 56 ? ». On cherche dans la table de 7.'), 3: p('Pour savoir si un nombre est dans la table de 7 : on cherche un nombre entier qui, multiplié par 7, donne ce nombre.') } };
  // Questions de la table (aussi pour « À faire » : les trois formes)
  THEMES.find((t) => t.id === 'tables-libre').cours = THEMES.find((t) => t.id === 'tables-6e').cours;
  THEMES.find((t) => t.id === 'tables-melange').cours = THEMES.find((t) => t.id === 'tables-6e').cours;

  const BOSS_6E_12 = {
    chat: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Chat Codeur">' +
      '<path d="M30 46 L38 14 L56 36 H76 L94 14 L102 46 Q116 66 104 92 Q90 118 66 118 Q42 118 28 92 Q16 66 30 46 Z" fill="#ffab19" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="52" cy="66" r="10" fill="#fff"/><circle cx="80" cy="66" r="10" fill="#fff"/><circle cx="53" cy="68" r="4.5" fill="#22223b"/><circle cx="79" cy="68" r="4.5" fill="#22223b"/>' +
      '<path d="M62 84 h8 l-4 5 z" fill="#22223b"/><path d="M56 94 q10 8 20 0" fill="none" stroke="#22223b" stroke-width="3" stroke-linecap="round"/><text x="66" y="112" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">⚑</text></svg>',
    sphinx: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="Le Sphinx des Énigmes">' +
      '<path d="M24 120 V70 Q24 30 66 22 Q108 30 108 70 V120 Z" fill="#c98a00" stroke="#fff" stroke-width="3"/><path d="M36 52 Q66 38 96 52 V92 Q66 106 36 92 Z" fill="#f4d58d"/>' +
      '<path d="M24 70 h10 M98 70 h10 M24 84 h10 M98 84 h10" stroke="#3a5bd9" stroke-width="5"/><circle cx="54" cy="66" r="5" fill="#22223b"/><circle cx="78" cy="66" r="5" fill="#22223b"/>' +
      '<path d="M56 84 q10 6 20 0" fill="none" stroke="#22223b" stroke-width="3" stroke-linecap="round"/><text x="66" y="17" text-anchor="middle" font-size="16" font-weight="900" fill="#ffb703">?</text></svg>'
  };
  const P16 = { e1: p16E1, e2: p16E2, calcul: p16Calcul, nombre: p16Nombre, logique: p16Logique };
  THEMES.push({
    id: 'scratch-6e', classes: ['6e'], domaine: 'Scratch', titre: 'Scratch : lire des scripts',
    resume: 'Déplacer le lutin sur un quadrillage ; tracer des figures ; les boucles « répéter » ; variables et programmes de calcul.', consigne: 'Scratch',
    niveaux: [
      { nom: 'Se déplacer et tracer', gen: () => pick([S15.depl1, S15.depl2, S15.tracer])() },
      { nom: 'Les boucles', gen: () => pick([S15.b1, S15.b2, S15.tracer])() },
      { nom: 'Variables et conditions', gen: () => pick([S15.v1, S15.v2, S15.v2])() }
    ]
  });
  THEMES.find((t) => t.id === 'scratch-6e').cours = { base: p('On lit un script de haut en bas. « avancer » déplace le lutin dans la direction où il regarde ; ↻ tourne vers la droite, ↺ vers la gauche.'),
    niv: { 2: p('Polygone régulier à n côtés : répéter n fois « avancer, tourner de 360 ÷ n degrés ».'), 3: p('Une variable est une boîte qui contient un nombre : « mettre … à » change son contenu, « ajouter … à » l’augmente.') } };
  THEMES.push({
    id: 'problemes-6e', classes: ['6e'], domaine: 'Opérations', titre: 'Problèmes et énigmes',
    resume: 'Problèmes à plusieurs étapes (+, −, ×, ÷) ; choisir le bon calcul ; énigmes de nombres et de logique.', consigne: 'Résoudre',
    niveaux: [
      { nom: 'Problèmes à étapes', gen: () => pick([P16.e1, P16.e1, P16.calcul])() },
      { nom: 'Problèmes plus longs', gen: () => pick([P16.e2, P16.e2, P16.calcul])() },
      { nom: 'Énigmes', gen: () => pick([P16.nombre, P16.logique])() }
    ]
  });
  THEMES.find((t) => t.id === 'problemes-6e').cours = { base: p('Pour un problème à étapes : je lis, je repère ce que je cherche, je trouve les calculs intermédiaires, puis je fais une phrase réponse.'),
    niv: { 3: p('Énigme : on peut faire des essais, ou « remonter » un programme avec les opérations inverses.') } };

  /* =====================================================================
     AIDE : le rappel de cours qui correspond précisément à chaque sorte de question (q.cat)
     Valeur : 'theme:niveau' (on affiche le rappel de ce chapitre, à ce niveau) ou un texte de rappel.
     ===================================================================== */
  const AIDE_AUTO = {
    // automatismes de 3e et du brevet blanc
    decomposition: 'arithmetique:2', premier: 'arithmetique:2', divisibilite: 'arithmetique:1', diviseur: 'arithmetique:1',
    'frac-somme': 'addition-fractions:1', 'frac-simplifier': 'simplifier-fractions:1',
    'frac-produit': { t: p('Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux : ' + F('a', 'b') + ' × ' + F('c', 'd') + ' = ' + F('a × c', 'b × d') + '.') + p('On simplifie si possible (avant ou après le calcul). Un nombre négatif dans le produit : on applique la règle des signes.') },
    'frac-quotient': { t: p('Diviser par une fraction, c’est multiplier par son <strong>inverse</strong> : ' + F('a', 'b') + ' ÷ ' + F('c', 'd') + ' = ' + F('a', 'b') + ' × ' + F('d', 'c') + '.') + p('Puis on multiplie les numérateurs entre eux et les dénominateurs entre eux, et on simplifie.') },
    pourcent: { t: p('Prendre t % d’une quantité, c’est la multiplier par ' + F('t', '100') + '.') + p('À connaître : 50 % = la moitié ; 25 % = le quart ; 10 % = on divise par 10 ; 75 % = les trois quarts.') + p('Augmenter de t % : on ajoute t % ; diminuer de t % : on enlève t %.') },
    priorites: { t: p('Ordre des calculs : 1) les parenthèses ; 2) les puissances ; 3) les multiplications et divisions (de gauche à droite) ; 4) les additions et soustractions (de gauche à droite).') },
    comparer: { t: p('Pour comparer des décimaux : on compare les parties entières, puis chiffre par chiffre après la virgule (on peut ajouter des 0).') + p('Entre deux nombres négatifs, le plus petit est celui qui a la plus grande distance à zéro. Pour comparer des fractions : même dénominateur, puis on compare les numérateurs.') },
    relatifs: { t: p('Addition : même signe → on ajoute les distances à zéro et on garde le signe ; signes contraires → on soustrait et on prend le signe du plus éloigné de zéro.') + p('Soustraire un nombre, c’est ajouter son opposé. Produit ou quotient : deux signes identiques → positif ; deux signes contraires → négatif.') },
    proportionnalite: 'proportionnalite:2',
    programme: 'fonctions:3', equation: 'equations:2', factoriser: 'factorisation:1', 'produit-nul': 'produit-nul:1', reduire: 'reduire:1', developper: 'distributivite:1',
    valeur: { t: p('Pour calculer la valeur d’une expression, on remplace la lettre par le nombre (entre parenthèses s’il est négatif), puis on respecte les priorités : ' + 'x² = x × x, et 3x = 3 × x.') },
    diagramme: 'statistiques-3e:1', 'st-auto-moy': 'statistiques-3e:1', moyenne: 'statistiques-3e:1', mediane: 'statistiques-3e:2', 'st-auto-med': 'statistiques-3e:2', etendue: 'statistiques-3e:1', 'st-auto-freq': 'statistiques-4e:1',
    probabilite: 'probabilites:2', 'p-auto-nombres': 'probabilites:2', 'p-auto-contraire': 'probabilites:3', 'p-auto-cartes': 'probabilites:2', 'p-auto-tableau': 'probabilites:3',
    image: 'fonctions:2', 'lecture-graphique': 'fonctions:1', 'bb-voc': 'fonctions:1',
    reciproque: 'reciproque-pythagore:1', 'pythagore-egalite': 'pythagore:1', 'pythagore-calcul': 'pythagore:3', thales: 'thales:1', trigo: 'trigonometrie:1',
    formules: { t: p('Volumes : pavé droit V = L × l × h ; cube V = c × c × c ; prisme droit et cylindre V = aire de la base × hauteur ; pyramide et cône V = (aire de la base × hauteur) ÷ 3 .') },
    'aire-perimetre': { t: p('Carré de côté c : P = 4 × c et A = c × c. Rectangle : P = 2 × (L + l) et A = L × l.') + p('Si on connaît l’aire d’un carré, son côté est le nombre qui, multiplié par lui-même, donne l’aire.') },
    angles: { t: p('La somme des angles d’un triangle vaut 180°. Deux angles adjacents qui forment un angle plat ont pour somme 180°. Deux angles opposés par le sommet ont la même mesure.') + p('Dans un triangle isocèle, les deux angles à la base ont la même mesure ; dans un triangle équilatéral, chaque angle mesure 60°.') },
    'bb-coord': { t: p('Les coordonnées d’un point s’écrivent A(abscisse ; ordonnée) : d’abord l’<strong>abscisse</strong>, lue sur l’axe horizontal, puis l’<strong>ordonnée</strong>, lue sur l’axe vertical.') + p('À droite de l’origine, l’abscisse est positive ; à gauche, négative. En haut, l’ordonnée est positive ; en bas, négative.') },
    'div-2': 'arithmetique:1', 'div-3': 'arithmetique:1', 'div-5': 'arithmetique:1', 'div-9': 'arithmetique:1', 'div-10': 'arithmetique:1', 'div-double': 'arithmetique:1',
    'div-lequel-3': 'arithmetique:1', 'div-lequel-5': 'arithmetique:1', 'div-lequel-9': 'arithmetique:1', 'div-lequel-10': 'arithmetique:1', 'div-premier': 'arithmetique:2', 'div-frac': 'simplifier-fractions:1',
    'dep-lettres': { t: p('On écrit les nombres par tranches de trois chiffres, en partant de la droite. On met des traits d’union entre tous les mots (vingt-et-un, deux-cent-trois).') + p('« mille » ne prend jamais de « s ». « cent » et « vingt » prennent un « s » quand ils sont multipliés et terminent le nombre (deux-cents, quatre-vingts), mais pas s’ils sont suivis d’un autre nombre (deux-cent-trois).') },
    'dep-comparer': { t: p('Pour comparer deux nombres entiers : celui qui a le plus de chiffres est le plus grand. S’ils ont autant de chiffres, on compare chiffre par chiffre en partant de la gauche.') + p('< se lit « est plus petit que », > se lit « est plus grand que » : la pointe montre le plus petit nombre.') },
    'dep-suite': { t: p('Dans une suite de nombres, on cherche ce qui change d’un nombre au suivant : on ajoute (ou on enlève) toujours le même nombre, ou on multiplie toujours par le même nombre.') + p('On vérifie la règle sur tous les nombres donnés, puis on l’applique pour trouver le nombre manquant.') },
    'pyth-hyp': 'pythagore:1', 'pyth-egalite': 'pythagore:1', 'pyth-cote': 'pythagore:2',
    'bb-double': 'double-distributivite:1', 'bb-simple': 'distributivite:1',
    'bb-solide': { t: p('Pavé droit : 6 faces rectangulaires. Cube : 6 faces carrées. Prisme droit : 2 bases polygonales identiques (souvent des triangles) et des faces rectangulaires. Cylindre : 2 disques et une face courbe.') + p('Pyramide : une base polygonale et des faces triangulaires qui se rejoignent au sommet. Cône : une base en disque et un sommet. Boule : toute ronde.') },
    // automatismes de 4e
    'a4-grandeur': { t: p('Ordre de grandeur : on arrondit chaque nombre à un nombre simple (dizaine, centaine…), puis on calcule de tête pour estimer le résultat.') },
    'a4-astucieux': { t: p('Calcul astucieux : on regroupe les nombres qui vont bien ensemble (25 × 4 = 100, 2 × 5 = 10…) ; on peut changer l’ordre des termes d’une somme ou des facteurs d’un produit.') },
    'a4-priorites': { t: p('Ordre des calculs : 1) les parenthèses ; 2) les puissances ; 3) les multiplications et divisions ; 4) les additions et soustractions (de gauche à droite).') },
    'a4-moitie': { t: p('La moitié : on divise par 2. Le double : on multiplie par 2. Le quart : on divise par 4 (la moitié de la moitié). Le triple : on multiplie par 3.') },
    'a4-puissances10': { t: p('10ⁿ = 1 suivi de n zéros (10³ = 1 000). 10⁻ⁿ = 0,0…01 avec n chiffres après la virgule (10⁻² = 0,01).') + p('Multiplier par 10ⁿ : la virgule se déplace de n rangs vers la droite ; par 10⁻ⁿ : de n rangs vers la gauche.') },
    'a4-rel-comparer': { t: p('Entre deux nombres négatifs, le plus petit est celui qui a la plus grande distance à zéro (−7 < −3). Un nombre négatif est toujours plus petit qu’un nombre positif.') },
    'a4-rel-add1': 'additionner-relatifs:1', 'a4-rel-add2': 'additionner-relatifs:2', 'a4-rel-mult': 'multiplier-relatifs:1',
    'a4-frac-comparer': { t: p('Pour comparer deux fractions, on les écrit avec le même dénominateur, puis on compare les numérateurs. Une fraction est plus grande que 1 si son numérateur est plus grand que son dénominateur.') },
    'a4-frac-decimale': { t: p('L’écriture décimale de ' + F('a', 'b') + ' s’obtient en divisant a par b. À connaître : ' + F(1, 2) + ' = 0,5 ; ' + F(1, 4) + ' = 0,25 ; ' + F(3, 4) + ' = 0,75 ; ' + F(1, 5) + ' = 0,2 ; ' + F(1, 10) + ' = 0,1.') },
    'a4-frac-simplifier': 'simplifier-fractions:1', 'a4-frac-egale': 'fractions-egales:1',
    'a4-frac-quantite': { t: p('Prendre une fraction d’une quantité, c’est multiplier : ' + F(3, 4) + ' de 80 = ' + F('3 × 80', 4) + ' = 60 (ou 80 ÷ 4 × 3).') },
    'a4-prop-4e': 'proportionnalite:2', 'a4-prix-unitaire': 'proportionnalite:2', 'a4-echelle': 'proportionnalite:2', 'a4-pourcent': 'proportionnalite:3',
    'a4-conversion': { t: p('Longueurs : km, hm, dam, m, dm, cm, mm (×10 à chaque rang). Aires : ×100 à chaque rang (m², dm², cm²…). Volumes : ×1 000 à chaque rang ; 1 L = 1 dm³.') },
    'a4-rectangle': { t: p('Rectangle : périmètre P = 2 × (L + l) ; aire A = L × l. Carré : P = 4 × c ; A = c × c.') },
    'a4-disque': { t: p('Cercle de rayon r : périmètre P = 2 × π × r (= π × diamètre). Disque : aire A = π × r × r.') },
    'a4-triangle-aire': { t: p('Aire d’un triangle = (base × hauteur) ÷ 2, la hauteur étant perpendiculaire à la base.') },
    'a4-duree-dec': { t: p('1 h = 60 min. 0,5 h = 30 min ; 0,25 h = 15 min ; 0,75 h = 45 min ; 0,1 h = 6 min. Pour convertir des heures décimales en minutes, on multiplie la partie décimale par 60.') },
    'a4-duree': { t: p('1 h = 60 min et 1 min = 60 s. Pour calculer une durée, on peut compter jusqu’à l’heure pile, puis ajouter.') },
    'a4-opposes': { t: p('Deux angles opposés par le sommet ont la même mesure.') },
    'a4-angle-plat': { t: p('Un angle plat mesure 180° : deux angles qui forment ensemble un angle plat ont pour somme 180°.') },
    'a4-isocele': { t: p('Dans un triangle isocèle, les deux angles à la base ont la même mesure. La somme des trois angles vaut 180°.') },
    'a4-isocele-sommet': { t: p('Triangle isocèle : angle au sommet = 180° − 2 × (angle à la base) ; angle à la base = (180° − angle au sommet) ÷ 2.') },
    'a4-angle-triangle': { t: p('La somme des angles d’un triangle vaut 180° : le troisième angle = 180° − (somme des deux autres).') },
    'a4-nature': { t: p('Triangle rectangle : un angle de 90°. Triangle isocèle : deux angles égaux. Triangle équilatéral : trois angles de 60°.') }
  };
  const AIDE_NIV = {"scratch":{"sc-alea":1,"sc-calcul":1,"sc-double":2,"sc-compteur":2,"sc-imbrique":2,"sc-repet":2,"sc-si":2,"sc-poly-repeter":3,"sc-poly-cote":3,"sc-poly-angle":3,"sc-rect-repeter":3,"sc-rect-angle":3,"sc-rect-l":3},"statistiques-4e":{"st-freq":1,"st4-barres-pct":1,"st-diagramme":1,"st-effectif":1,"st-total":1,"st4-barres-moins":1,"st-freq-pct":1,"st4-freq-tab":1,"st4-moy-fs":2,"st4-moy-tableur":2,"st-moy-dec":2,"st4-moy-barres":2,"st-moy":2,"st4-moy-perf":2,"st-moy-pond":2,"st4-med-perf":3,"st4-med-tab":3,"st4-med-impair":3,"st-etendue":3,"st4-med-phrase":3,"st4-med-pair":3,"st4-etendue-tab":3,"st4-tab-somme":4,"st4-cam-pct":4,"st4-angle":4,"st4-cam-eff":4,"st4-angle-pct":4,"st4-tab-sommeprod":4,"st4-tab-cellule":4,"st4-bonus":5,"st4-moitie":5,"st4-comparer":5,"st4-sur5":5,"st4-manquante":5,"st4-qualite":5,"st4-extreme-med":5,"st4-eva":5,"st4-extreme-moy":5,"st-classe-freq":6,"st-classe-moy":6,"st4-centre":6,"st4-amplitude":6,"st-classe-eff":6},"statistiques-3e":{"st-moy":1,"st3-freq":1,"st-etendue":1,"st3-med-impair":2,"st3-med-pair":2,"st3-med-tableau":2,"st3-3-4":3,"st3-3-5":3,"st3-3-3":3,"st3-3-0":3,"st3-etendue-inv":3,"st3-3-1":3},"equations":{"eq-plus":1,"eq-fois":1,"eq-2etapes":2,"eq-deux-cotes":2,"eq-croissants":3,"eq-parentheses":3,"eq-tester":3,"eq-cinema":3},"produit-nul":{"pn-deux":1,"pn-x":1,"pn-inverse":1},"thales":{"th-egalite":1,"th-bc":2,"th-mn-pap":2,"th-an":2,"th-ab-pap":2,"th-mn":2,"th-am-pap":2,"th-am":2,"th-ab":2,"th-an-pap":2,"th-bc-pap":2,"th-ombre":3,"th3-0":3,"th-riviere":3,"th-reconstituer":3},"trigonometrie":{"tr-rapport-tan":1,"tr-rapport-sin":1,"tr-voca":1,"tr-rapport-cos":1,"tr-long-sin-mult":2,"tr-long-sin-div":2,"tr-long-tan-div":2,"tr-long-cos-mult":2,"tr-long-cos-div":2,"tr-long-tan-mult":2,"tr-tyrolienne":3,"tr-angle-sin":3,"tr-angle-cos":3,"tr-angle-tan":3},"arithmetique":{"ar-diviseurs":1,"ar-multiples":1,"ar-critere-5":1,"ar-critere-2":1,"ar-nb-diviseurs":1,"ar-divisible":1,"ar-euclide-quotient":1,"ar-euclide-reste":1,"ar-critere-9":1,"ar-critere-3":1,"ar-decomposition":2,"ar-proportion":2,"ar-premier":2,"ar-lequel-premier":2,"ar-fraction":2,"ar-ppcm":3,"ar-pgcd-compo":3,"ar-pgcd-max":3,"ar-pgcd-peut":3},"fonctions":{"f-voc-egalite":1,"f-ctx-max":1,"f-ctx-interpreter":1,"f-gr-nombre":1,"f-voc-phrase":1,"f-ctx-image":1,"f-gr-antecedents":1,"f-gr-image":1,"f-ctx-antecedents":1,"f-ctx-formule":2,"f-tab-image":2,"f-formule-image":2,"f-tab-formule":2,"f-formule-antecedent":2,"f-formule-frac":2,"f-tab-erreur":2,"f-tab-antecedents":2,"f-proportionnalite":2,"f-formule-vf":2,"f-ctx-formule-ant":2,"f-scratch-expression":3,"f-prog-calcul":3,"f-scratch-trou":3,"f-prog-depart":3,"f-prog-expression":3,"f-prog-zero2":3,"f-prog-verifier":3},"proportionnalite":{"pr-graphe":1,"pr-completer":1,"pr-valeur":1,"pr-ouinon":1,"pr-coef":1,"pr-probleme":2,"pr-croix":2,"pr-partage":2,"pr-melange":2,"pc-evolution":3,"pc-quantite":3,"pc-final":3,"pc-determiner":3,"pc-deux":3,"pc-total":3,"pc-deux-vf":3},"probabilites":{"p-voca4":1,"p-voca0":1,"p-issues":1,"p-voca3":1,"p-voca2":1,"p-nombres":2,"p-manquante":2,"p-urne-une":2,"p-cartes":2,"p-contraire-dec":2,"p-contraire-frac":2,"p-urne-ou":2,"p-urne-pas":2,"p-tableau-ligne":3,"p-raison1":3,"p-raison3":3,"p-numeros":3,"p-retire":3,"p-tableau-case":3,"p-couleurs":3,"p-tableau-colonne":3},"simplifier-expr":{},"reduire":{},"distributivite":{},"double-distributivite":{},"distributivite-4e":{},"identite-remarquable":{},"factorisation":{},"pythagore":{},"reciproque-pythagore":{},"vitesses":{},"fractions-egales":{},"simplifier-fractions":{},"addition-fractions":{},"additionner-relatifs":{"add":1,"add-dec":1,"sous":1,"moinsmoins":2,"trou-moins":2,"moinsmoins-dec":2,"trou-plus":2,"suite-dec":3,"suite":3},"multiplier-relatifs":{"decimal":1,"produit":1,"quotient":1,"prod4":2,"mul-trou":2,"prod3":2,"div-trou":2,"carre-par":3,"somme-prod":3,"carre-sans":3,"deux-prod":3,"parentheses":3},"nombres-6e":{"s6-chiffre":1,"s6-decomp":1,"s6-dd1":1,"s6-nombre":1,"s6-trou":1,"s6-quantites":2,"s6-frac-dec":2,"s6-decomp-dec":2,"s6-dd2":2,"s6-dec-frac":2,"s6-dd3":3,"s6-qui":3,"s6-dixiemes":3,"s6-qui-dec":3,"s6-decomp-frac":3,"s6-somme-frac":3},"geometrie-6e":{"g6-nommer":1,"g6-vocab":1,"g6-intersection":1,"g6-alignes":1,"g6-appartient2":2,"g6-appartient":2,"p6-notation":2,"p6-nature":2,"p6-quelle-prop":3,"p6-propriete":3,"p6-construction":3},"decimaux-6e":{"d3-rang":1,"d3-ajouter":1,"d3-parties":1,"d3-definitions":1,"s6-frac-dec":1,"s6-dec-frac":1,"d7-comparer":2,"d7-vraifaux":2,"d7-extreme":2,"d3-mystere6":2,"d3-mystere4":2,"d7-ranger":2,"d7-encadrement":3,"d7-entier":3,"d7-intercaler":3,"d7-consecutifs":3,"d7-defi":3},"angles-6e":{"a6-cotes":1,"a6-nommer":1,"a6-natfig":1,"a6-vocab":1,"a6-sommet":1,"a6-natmes":1,"a6-lire":2,"a6-tracer":2,"a6-piege":2,"a6-estimer":2,"a6-erreur":2,"a6-malplace":2,"a6-droit":3,"a6-alignes":3,"a6-opposes":3,"a6-suppl":3,"a6-trois":3,"a6-oppnom":3},"operations-6e":{"o8-vocab":1,"o8-add":1,"o8-sous":1,"o8-trou":1,"o8-phrase":1,"o8-phrasecalc":1,"o8-virgule":2,"o8-mult":2,"o8-nbdec":2,"o8-piege":2,"o8-pb":3,"o8-pbas":3,"o8-operation":3},"division-6e":{"d9-verif":1,"d9-vocab":1,"d9-role":1,"d9-calcul":1,"d9-egalite":1,"d9-dividende":2,"d9-trou":2,"d9-pb":3},"fractions-6e":{"f11-laquelle":1,"f11-quot":1,"f11-egal":1,"f11-egal2":1,"f11-comparer":2,"f11-un":2,"f11-quotfr":3,"f11-quot2":3,"f11-ranger":3},"fractions-partage-6e":{"c5-partie":1,"c5-vocab":1,"c5-lire":1,"c5-placer":1,"c5-somme":2,"c5-code":3,"f11-egal":3,"f11-egal2":3,"c5-escargot":3},"cercle-6e":{"c10-vocab":1,"c10-rd":1,"c10-def":1,"c10-chevre":2,"c10-dist2":2,"c10-milieu":2,"c10-dist":2,"c10-etapes":3,"c10-zones":3,"c10-alignes":3},"fractions2-6e":{"f12-div":1,"f12-pbdiv":1,"f12-ecr":2,"f12-existe":2,"f12-egal":2,"f12-qte":3,"f12-pbq":3},"proportionnalite-6e":{"p13-tab":1,"p13-situ":1,"p13-reco":1,"p13-pb":1,"p13-coef":1,"p13-pct":2,"f12-pct":2,"p13-ech":2,"f12-pct3":3,"p13-ech2":3,"p13-total":3},"perimetres-aires-6e":{"a14-comparer":1,"a14-perim":1,"a14-aire":1,"a14-pcercle":2,"a14-pf":2,"a14-exact":2,"a14-af":3,"a14-corde":3,"a14-disque":3},"scratch-6e":{"s15-tracer":1,"s15-depl":1,"s15-n":2,"s15-long":2,"s15-angle":2,"s15-score":3,"s15-prog":3,"s15-si":3},"problemes-6e":{"p16-etapes":1,"p16-calcul":1,"p16-quisuisje":3,"p16-balance":3,"p16-somdif":3,"p16-pense":3,"p16-pattes":3,"p16-magique":3,"p16-ages":3},"racines-4e":{"r1-carre-dec":1,"r1-carre":1,"r1-carre-neg":1,"r1-parfait":1,"r1-voca":1,"r1-ecart":1,"r1-carre-frac":1,"r2-trou":2,"r2-cote":2,"r2-carre-rac":2,"r2-dec":2,"r2-vf":2,"r2-exacte":2,"r3-comparer":3,"r3-encadrer":3,"r3-devinette":3,"r3-ranger":3,"r3-entier":3,"r3-parfait-proche":3,"r3-multiple":3,"r1-aire-dec":1,"r1-puiss10":1,"r2-cote-dec":2,"r2-puiss10":2},"racines-calc-4e":{"r4-exact":1,"r4-arrondi":1,"r4-cote":1,"r4-perimetre":2,"r4-perim-exact":2,"r4-rouleaux":3,"r4-cout":3},"relatifs-prod-4e":{"r9-signe-quot":1,"r9-prod-dec":1,"r9-signe-prod":1,"r9-quot-frac":1,"r9-quot-dec":1,"r9-malin":2,"r9-trou-mul":2,"r9-carre":2,"r9-trou-div":2,"r9-moins1":2,"r9-quot-prod":3,"r9-prio":3,"r9-prio-frac":3,"r9-erreur":3},"relatifs-pb-4e":{"p9-score":1,"p9-temps":1,"p9-alt":1,"p9-temp":1,"p9-moyenne":2,"p9-prog-inv":2,"p9-prog":2,"p9-mot":2,"p9-pyr":3,"p9-extreme":3,"p9-zero":3},"fractions-mult-4e":{"f10-signes":1,"f10-prod":1,"f10-simplif":1,"f10-erreur":1,"f10-qte":1,"f10-carre":1,"f10-entier":1,"f10-div":2,"f10-trou-inv":2,"f10-vf":2,"f10-inv-opp":2,"f10-inverse":2,"f10-div-simplif":2,"f10-combien":2,"f10-prog-inv":3,"f10-traduire":3,"f10-prio":3,"f10-prog":3},"fractions-pb-4e":{"p10-reste":1,"p10-verres":1,"p10-qte":1,"p10-vitesse":2,"p10-recette":2,"p10-danse":2,"p10-cantine-fr":2,"p10-recette-verres":2,"p10-cantine-nb":2,"p10-danseuses":3,"p10-argent-fr":3,"p10-gateau":3,"p10-argent":3},"equations-methode":{"eq11-tester":1,"eq11-vf":1,"eq11-etape":1,"eq11-membres":2,"eq11-erreur":2,"eq11-essais":2,"eq11-2etapes":2,"eq11-traduire":3,"eq11-parentheses":3,"eq11-phrase":3},"equations-pb":{"eq11p-salle":1,"eq11p-achat":1,"eq11p-partage":1,"eq11p-programmes":2,"eq11p-piscine":2,"eq11p-rectangle":2,"eq11p-trottinette":2,"eq11p-perimetres":2,"eq11p-ages":3,"eq11p-zero":3,"eq11p-triple":3,"eq11p-consecutifs":3,"eq11p-toujours":3},"relatifs-somme-4e":{"r1x-add":1,"r1x-distance":1,"r1x-comparer":1,"r1x-oppose":1,"r1x-sans-par":1,"r1x-ecriture":1,"r1x-trou":2,"r1x-sous":2,"r1x-diff":2,"r1x-somme-0":3,"r1x-somme-dec":3,"r1x-somme-ent":3,"r1x-prog":3,"r1x-somme-trou":3},"relatifs-pb1-4e":{"p1x-temp":1,"p1x-plongeur":1,"p1x-compte":1,"p1x-dette":2,"p1x-plongeur3":2,"p1x-temp3":2,"p1x-gauss":3,"p1x-denivele":3,"p1x-solde":3},"fractions-comp-4e":{"r3c-multiple":1,"r3c-un":1,"r3c-propriete":1,"r3c-meme-num":1,"r3c-meme-den":1,"r3c-simplifier":2,"r3c-egales":2,"r3c-plusgrand":2,"r3c-diff":2,"r3c-ranger":2,"r3c-scolarises":3,"r3c-cocktail":3,"r3c-heure":3,"r3c-vases":3,"r3c-parking":3},"fractions-pb-add-4e":{"p3-reste2":1,"p3-somme3":1,"p3-somme2":1,"p3-bonbons":2,"p3-rando":2,"p3-pelouse":2,"p3-indecis":2,"p3-rando-reste":2,"p3-pirates":3,"p3-total":3,"p3-terrain":3,"p3-fortune":3},"conversions-4e":{"v8-erreur":1,"v8-sec-h":1,"v8-hdec":1,"v8-longueur":1,"v8-decimal":1,"v8-kmh-ms":2,"v8-comparer":2,"v8-ms-kmh":2,"v8-autre":2,"v8-graph-lire":3,"v8-graph-vmoy":3,"v8-debit":3,"v8-graph-temps":3,"v8-graph-rapide":3,"v8-debit-t":3,"v8-debit-conv":3,"v8-debit-conv2":3},"vitesses-pb-4e":{"p8-distance":1,"p8-train":1,"p8-canoe":1,"p8-orage-t":2,"p8-athlete":2,"p8-radar":2,"p8-orage-d":2,"p8-satellite":3,"p8-triathlon":3,"p8-aller-retour":3},"espace-4e":{"e2-compter":1,"e2-base":1,"e2-def":1,"e2-formule":1,"e2-nom":1,"e2-pyramide":2,"e2-cone":2,"e2-prisme":2,"e2-pave":2,"e2-litres":2,"e2-cylindre":2,"e2-aire-base":2,"e2-aquarium":3,"e2-piscine":3,"e2-neige-reste":3,"e2-sablier":3,"e2-chocolat":3,"e2-neige":3,"e2-conserve":3,"e2-sablier-t":3,"e2-tours":3,"e2-neige-t":3,"e2-cornet":3,"e2-neige-eau":3,"e2-aquarium-t":3},"tables-6e":{"t6-direct":1,"t6-trous":2,"t6-fois":3,"t6-dans-la-table":3,"t6-astuce":3,"t6-double":3,"t6-moitie":3,"t6-probleme":3,"t6-partage":3,"t6-vf":3,"t6-commute":3}};
  const AIDE_GLOB = {"sc-alea":"scratch:1","sc-calcul":"scratch:1","sc-double":"scratch:2","sc-compteur":"scratch:2","sc-imbrique":"scratch:2","sc-repet":"scratch:2","sc-si":"scratch:2","sc-poly-repeter":"scratch:3","sc-poly-cote":"scratch:3","sc-poly-angle":"scratch:3","sc-rect-repeter":"scratch:3","sc-rect-angle":"scratch:3","sc-rect-l":"scratch:3","st-etendue":"statistiques-4e:3","st-freq":"statistiques-4e:1","st-freq-pct":"statistiques-4e:1","st-effectif":"statistiques-4e:1","st-total":"statistiques-4e:1","st-moy-pond":"statistiques-4e:2","st-moy":"statistiques-4e:2","st-moy-dec":"statistiques-4e:2","st-classe-eff":"statistiques-4e:6","st4-3-4":"statistiques-4e:3","st-diagramme":"statistiques-4e:1","st-classe-moy":"statistiques-4e:6","st-classe-freq":"statistiques-4e:6","st3-freq":"statistiques-3e:1","st3-med-impair":"statistiques-3e:2","st3-med-pair":"statistiques-3e:2","st3-med-tableau":"statistiques-3e:2","st3-3-4":"statistiques-3e:3","st3-3-5":"statistiques-3e:3","st3-3-3":"statistiques-3e:3","st3-3-0":"statistiques-3e:3","st3-etendue-inv":"statistiques-3e:3","st3-3-1":"statistiques-3e:3","eq-plus":"equations:1","eq-fois":"equations:1","eq-2etapes":"equations:2","eq-deux-cotes":"equations:2","eq-croissants":"equations:3","eq-parentheses":"equations:3","eq-tester":"equations:3","eq-cinema":"equations:3","pn-deux":"produit-nul:1","pn-x":"produit-nul:1","pn-inverse":"produit-nul:1","th-egalite":"thales:1","th-bc":"thales:2","th-mn-pap":"thales:2","th-an":"thales:2","th-ab-pap":"thales:2","th-mn":"thales:2","th-am-pap":"thales:2","th-am":"thales:2","th-ab":"thales:2","th-an-pap":"thales:2","th-bc-pap":"thales:2","th-ombre":"thales:3","th3-0":"thales:3","th-riviere":"thales:3","th-reconstituer":"thales:3","tr-rapport-tan":"trigonometrie:1","tr-rapport-sin":"trigonometrie:1","tr-voca":"trigonometrie:1","tr-rapport-cos":"trigonometrie:1","tr-long-sin-mult":"trigonometrie:2","tr-long-sin-div":"trigonometrie:2","tr-long-tan-div":"trigonometrie:2","tr-long-cos-mult":"trigonometrie:2","tr-long-cos-div":"trigonometrie:2","tr-long-tan-mult":"trigonometrie:2","tr-tyrolienne":"trigonometrie:3","tr-angle-sin":"trigonometrie:3","tr-angle-cos":"trigonometrie:3","tr-angle-tan":"trigonometrie:3","ar-diviseurs":"arithmetique:1","ar-multiples":"arithmetique:1","ar-critere-5":"arithmetique:1","ar-critere-2":"arithmetique:1","ar-nb-diviseurs":"arithmetique:1","ar-divisible":"arithmetique:1","ar-euclide-quotient":"arithmetique:1","ar-euclide-reste":"arithmetique:1","ar-critere-9":"arithmetique:1","ar-critere-3":"arithmetique:1","ar-decomposition":"arithmetique:2","ar-proportion":"arithmetique:2","ar-premier":"arithmetique:2","ar-lequel-premier":"arithmetique:2","ar-fraction":"arithmetique:2","ar-ppcm":"arithmetique:3","ar-pgcd-compo":"arithmetique:3","ar-pgcd-max":"arithmetique:3","ar-pgcd-peut":"arithmetique:3","f-voc-egalite":"fonctions:1","f-ctx-max":"fonctions:1","f-ctx-interpreter":"fonctions:1","f-gr-nombre":"fonctions:1","f-voc-phrase":"fonctions:1","f-ctx-image":"fonctions:1","f-gr-antecedents":"fonctions:1","f-gr-image":"fonctions:1","f-ctx-antecedents":"fonctions:1","f-ctx-formule":"fonctions:2","f-tab-image":"fonctions:2","f-formule-image":"fonctions:2","f-tab-formule":"fonctions:2","f-formule-antecedent":"fonctions:2","f-formule-frac":"fonctions:2","f-tab-erreur":"fonctions:2","f-tab-antecedents":"fonctions:2","f-proportionnalite":"fonctions:2","f-formule-vf":"fonctions:2","f-ctx-formule-ant":"fonctions:2","f-scratch-expression":"fonctions:3","f-prog-calcul":"fonctions:3","f-scratch-trou":"fonctions:3","f-prog-depart":"fonctions:3","f-prog-expression":"fonctions:3","f-prog-zero2":"fonctions:3","f-prog-verifier":"fonctions:3","pr-graphe":"proportionnalite:1","pr-completer":"proportionnalite:1","pr-valeur":"proportionnalite:1","pr-ouinon":"proportionnalite:1","pr-coef":"proportionnalite:1","pr-probleme":"proportionnalite:2","pr-croix":"proportionnalite:2","pr-partage":"proportionnalite:2","pr-melange":"proportionnalite:2","pc-evolution":"proportionnalite:3","pc-quantite":"proportionnalite:3","pc-final":"proportionnalite:3","pc-determiner":"proportionnalite:3","pc-deux":"proportionnalite:3","pc-total":"proportionnalite:3","pc-deux-vf":"proportionnalite:3","p-voca4":"probabilites:1","p-voca0":"probabilites:1","p-issues":"probabilites:1","p-voca3":"probabilites:1","p-voca2":"probabilites:1","p-nombres":"probabilites:2","p-manquante":"probabilites:2","p-urne-une":"probabilites:2","p-cartes":"probabilites:2","p-contraire-dec":"probabilites:2","p-contraire-frac":"probabilites:2","p-urne-ou":"probabilites:2","p-urne-pas":"probabilites:2","p-tableau-ligne":"probabilites:3","p-raison1":"probabilites:3","p-raison3":"probabilites:3","p-numeros":"probabilites:3","p-retire":"probabilites:3","p-tableau-case":"probabilites:3","p-couleurs":"probabilites:3","p-tableau-colonne":"probabilites:3","add":"additionner-relatifs:1","add-dec":"additionner-relatifs:1","sous":"additionner-relatifs:1","moinsmoins":"additionner-relatifs:2","trou-moins":"additionner-relatifs:2","moinsmoins-dec":"additionner-relatifs:2","trou-plus":"additionner-relatifs:2","suite-dec":"additionner-relatifs:3","suite":"additionner-relatifs:3","decimal":"multiplier-relatifs:1","produit":"multiplier-relatifs:1","quotient":"multiplier-relatifs:1","prod4":"multiplier-relatifs:2","mul-trou":"multiplier-relatifs:2","prod3":"multiplier-relatifs:2","div-trou":"multiplier-relatifs:2","carre-par":"multiplier-relatifs:3","somme-prod":"multiplier-relatifs:3","carre-sans":"multiplier-relatifs:3","deux-prod":"multiplier-relatifs:3","parentheses":"multiplier-relatifs:3","s6-chiffre":"nombres-6e:1","s6-decomp":"nombres-6e:1","s6-dd1":"nombres-6e:1","s6-nombre":"nombres-6e:1","s6-trou":"nombres-6e:1","s6-quantites":"nombres-6e:2","s6-frac-dec":"nombres-6e:2","s6-decomp-dec":"nombres-6e:2","s6-dd2":"nombres-6e:2","s6-dec-frac":"nombres-6e:2","s6-dd3":"nombres-6e:3","s6-qui":"nombres-6e:3","s6-dixiemes":"nombres-6e:3","s6-qui-dec":"nombres-6e:3","s6-decomp-frac":"nombres-6e:3","s6-somme-frac":"nombres-6e:3","g6-nommer":"geometrie-6e:1","g6-vocab":"geometrie-6e:1","g6-intersection":"geometrie-6e:1","g6-alignes":"geometrie-6e:1","g6-appartient2":"geometrie-6e:2","g6-appartient":"geometrie-6e:2","p6-notation":"geometrie-6e:2","p6-nature":"geometrie-6e:2","p6-quelle-prop":"geometrie-6e:3","p6-propriete":"geometrie-6e:3","p6-construction":"geometrie-6e:3","d3-rang":"decimaux-6e:1","d3-ajouter":"decimaux-6e:1","d3-parties":"decimaux-6e:1","d3-definitions":"decimaux-6e:1","d7-comparer":"decimaux-6e:2","d7-vraifaux":"decimaux-6e:2","d7-extreme":"decimaux-6e:2","d3-mystere6":"decimaux-6e:2","d3-mystere4":"decimaux-6e:2","d7-ranger":"decimaux-6e:2","d7-encadrement":"decimaux-6e:3","d7-entier":"decimaux-6e:3","d7-intercaler":"decimaux-6e:3","d7-consecutifs":"decimaux-6e:3","d7-defi":"decimaux-6e:3","a6-cotes":"angles-6e:1","a6-nommer":"angles-6e:1","a6-natfig":"angles-6e:1","a6-vocab":"angles-6e:1","a6-sommet":"angles-6e:1","a6-natmes":"angles-6e:1","a6-lire":"angles-6e:2","a6-tracer":"angles-6e:2","a6-piege":"angles-6e:2","a6-estimer":"angles-6e:2","a6-erreur":"angles-6e:2","a6-malplace":"angles-6e:2","a6-droit":"angles-6e:3","a6-alignes":"angles-6e:3","a6-opposes":"angles-6e:3","a6-suppl":"angles-6e:3","a6-trois":"angles-6e:3","a6-oppnom":"angles-6e:3","o8-vocab":"operations-6e:1","o8-add":"operations-6e:1","o8-sous":"operations-6e:1","o8-trou":"operations-6e:1","o8-phrase":"operations-6e:1","o8-phrasecalc":"operations-6e:1","o8-virgule":"operations-6e:2","o8-mult":"operations-6e:2","o8-nbdec":"operations-6e:2","o8-piege":"operations-6e:2","o8-pb":"operations-6e:3","o8-pbas":"operations-6e:3","o8-operation":"operations-6e:3","d9-verif":"division-6e:1","d9-vocab":"division-6e:1","d9-role":"division-6e:1","d9-calcul":"division-6e:1","d9-egalite":"division-6e:1","d9-dividende":"division-6e:2","d9-trou":"division-6e:2","d9-pb":"division-6e:3","f11-laquelle":"fractions-6e:1","f11-quot":"fractions-6e:1","f11-egal":"fractions-6e:1","f11-egal2":"fractions-6e:1","f11-comparer":"fractions-6e:2","f11-un":"fractions-6e:2","f11-quotfr":"fractions-6e:3","f11-quot2":"fractions-6e:3","f11-ranger":"fractions-6e:3","c5-partie":"fractions-partage-6e:1","c5-vocab":"fractions-partage-6e:1","c5-lire":"fractions-partage-6e:1","c5-placer":"fractions-partage-6e:1","c5-somme":"fractions-partage-6e:2","c5-code":"fractions-partage-6e:3","c5-escargot":"fractions-partage-6e:3","c10-vocab":"cercle-6e:1","c10-rd":"cercle-6e:1","c10-def":"cercle-6e:1","c10-chevre":"cercle-6e:2","c10-dist2":"cercle-6e:2","c10-milieu":"cercle-6e:2","c10-dist":"cercle-6e:2","c10-etapes":"cercle-6e:3","c10-zones":"cercle-6e:3","c10-alignes":"cercle-6e:3","f12-div":"fractions2-6e:1","f12-pbdiv":"fractions2-6e:1","f12-ecr":"fractions2-6e:2","f12-existe":"fractions2-6e:2","f12-egal":"fractions2-6e:2","f12-qte":"fractions2-6e:3","f12-pbq":"fractions2-6e:3","p13-tab":"proportionnalite-6e:1","p13-situ":"proportionnalite-6e:1","p13-reco":"proportionnalite-6e:1","p13-pb":"proportionnalite-6e:1","p13-coef":"proportionnalite-6e:1","p13-pct":"proportionnalite-6e:2","f12-pct":"proportionnalite-6e:2","p13-ech":"proportionnalite-6e:2","f12-pct3":"proportionnalite-6e:3","p13-ech2":"proportionnalite-6e:3","p13-total":"proportionnalite-6e:3","a14-comparer":"perimetres-aires-6e:1","a14-perim":"perimetres-aires-6e:1","a14-aire":"perimetres-aires-6e:1","a14-pcercle":"perimetres-aires-6e:2","a14-pf":"perimetres-aires-6e:2","a14-exact":"perimetres-aires-6e:2","a14-af":"perimetres-aires-6e:3","a14-corde":"perimetres-aires-6e:3","a14-disque":"perimetres-aires-6e:3","s15-tracer":"scratch-6e:1","s15-depl":"scratch-6e:1","s15-n":"scratch-6e:2","s15-long":"scratch-6e:2","s15-angle":"scratch-6e:2","s15-score":"scratch-6e:3","s15-prog":"scratch-6e:3","s15-si":"scratch-6e:3","p16-etapes":"problemes-6e:1","p16-calcul":"problemes-6e:1","p16-quisuisje":"problemes-6e:3","p16-balance":"problemes-6e:3","p16-somdif":"problemes-6e:3","p16-pense":"problemes-6e:3","p16-pattes":"problemes-6e:3","p16-magique":"problemes-6e:3","p16-ages":"problemes-6e:3","st4-barres-pct":"statistiques-4e:1","st4-barres-moins":"statistiques-4e:1","st4-freq-tab":"statistiques-4e:1","st4-moy-fs":"statistiques-4e:2","st4-moy-tableur":"statistiques-4e:2","st4-moy-barres":"statistiques-4e:2","st4-moy-perf":"statistiques-4e:2","st4-med-perf":"statistiques-4e:3","st4-med-tab":"statistiques-4e:3","st4-med-impair":"statistiques-4e:3","st4-med-phrase":"statistiques-4e:3","st4-med-pair":"statistiques-4e:3","st4-etendue-tab":"statistiques-4e:3","st4-tab-somme":"statistiques-4e:4","st4-cam-pct":"statistiques-4e:4","st4-angle":"statistiques-4e:4","st4-cam-eff":"statistiques-4e:4","st4-angle-pct":"statistiques-4e:4","st4-tab-sommeprod":"statistiques-4e:4","st4-tab-cellule":"statistiques-4e:4","st4-bonus":"statistiques-4e:5","st4-moitie":"statistiques-4e:5","st4-comparer":"statistiques-4e:5","st4-sur5":"statistiques-4e:5","st4-manquante":"statistiques-4e:5","st4-qualite":"statistiques-4e:5","st4-extreme-med":"statistiques-4e:5","st4-eva":"statistiques-4e:5","st4-extreme-moy":"statistiques-4e:5","st4-centre":"statistiques-4e:6","st4-amplitude":"statistiques-4e:6","r1-carre-dec":"racines-4e:1","r1-carre":"racines-4e:1","r1-carre-neg":"racines-4e:1","r1-parfait":"racines-4e:1","r1-voca":"racines-4e:1","r1-ecart":"racines-4e:1","r1-carre-frac":"racines-4e:1","r2-trou":"racines-4e:2","r2-cote":"racines-4e:2","r2-carre-rac":"racines-4e:2","r2-dec":"racines-4e:2","r2-vf":"racines-4e:2","r2-exacte":"racines-4e:2","r3-comparer":"racines-4e:3","r3-encadrer":"racines-4e:3","r3-devinette":"racines-4e:3","r3-ranger":"racines-4e:3","r3-entier":"racines-4e:3","r3-parfait-proche":"racines-4e:3","r3-multiple":"racines-4e:3","r4-exact":"racines-calc-4e:1","r4-arrondi":"racines-calc-4e:1","r4-cote":"racines-calc-4e:1","r4-perimetre":"racines-calc-4e:2","r4-perim-exact":"racines-calc-4e:2","r4-rouleaux":"racines-calc-4e:3","r4-cout":"racines-calc-4e:3","r9-signe-quot":"relatifs-prod-4e:1","r9-prod-dec":"relatifs-prod-4e:1","r9-signe-prod":"relatifs-prod-4e:1","r9-quot-frac":"relatifs-prod-4e:1","r9-quot-dec":"relatifs-prod-4e:1","r9-malin":"relatifs-prod-4e:2","r9-trou-mul":"relatifs-prod-4e:2","r9-carre":"relatifs-prod-4e:2","r9-trou-div":"relatifs-prod-4e:2","r9-moins1":"relatifs-prod-4e:2","r9-quot-prod":"relatifs-prod-4e:3","r9-prio":"relatifs-prod-4e:3","r9-prio-frac":"relatifs-prod-4e:3","r9-erreur":"relatifs-prod-4e:3","p9-score":"relatifs-pb-4e:1","p9-temps":"relatifs-pb-4e:1","p9-alt":"relatifs-pb-4e:1","p9-temp":"relatifs-pb-4e:1","p9-moyenne":"relatifs-pb-4e:2","p9-prog-inv":"relatifs-pb-4e:2","p9-prog":"relatifs-pb-4e:2","p9-mot":"relatifs-pb-4e:2","p9-pyr":"relatifs-pb-4e:3","p9-extreme":"relatifs-pb-4e:3","p9-zero":"relatifs-pb-4e:3","f10-signes":"fractions-mult-4e:1","f10-prod":"fractions-mult-4e:1","f10-simplif":"fractions-mult-4e:1","f10-erreur":"fractions-mult-4e:1","f10-qte":"fractions-mult-4e:1","f10-carre":"fractions-mult-4e:1","f10-entier":"fractions-mult-4e:1","f10-div":"fractions-mult-4e:2","f10-trou-inv":"fractions-mult-4e:2","f10-vf":"fractions-mult-4e:2","f10-inv-opp":"fractions-mult-4e:2","f10-inverse":"fractions-mult-4e:2","f10-div-simplif":"fractions-mult-4e:2","f10-combien":"fractions-mult-4e:2","f10-prog-inv":"fractions-mult-4e:3","f10-traduire":"fractions-mult-4e:3","f10-prio":"fractions-mult-4e:3","f10-prog":"fractions-mult-4e:3","p10-reste":"fractions-pb-4e:1","p10-verres":"fractions-pb-4e:1","p10-qte":"fractions-pb-4e:1","p10-vitesse":"fractions-pb-4e:2","p10-recette":"fractions-pb-4e:2","p10-danse":"fractions-pb-4e:2","p10-cantine-fr":"fractions-pb-4e:2","p10-recette-verres":"fractions-pb-4e:2","p10-cantine-nb":"fractions-pb-4e:2","p10-danseuses":"fractions-pb-4e:3","p10-argent-fr":"fractions-pb-4e:3","p10-gateau":"fractions-pb-4e:3","p10-argent":"fractions-pb-4e:3","eq11-tester":"equations-methode:1","eq11-vf":"equations-methode:1","eq11-etape":"equations-methode:1","eq11-membres":"equations-methode:2","eq11-erreur":"equations-methode:2","eq11-essais":"equations-methode:2","eq11-2etapes":"equations-methode:2","eq11-traduire":"equations-methode:3","eq11-parentheses":"equations-methode:3","eq11-phrase":"equations-methode:3","eq11p-salle":"equations-pb:1","eq11p-achat":"equations-pb:1","eq11p-partage":"equations-pb:1","eq11p-programmes":"equations-pb:2","eq11p-piscine":"equations-pb:2","eq11p-rectangle":"equations-pb:2","eq11p-trottinette":"equations-pb:2","eq11p-perimetres":"equations-pb:2","eq11p-ages":"equations-pb:3","eq11p-zero":"equations-pb:3","eq11p-triple":"equations-pb:3","eq11p-consecutifs":"equations-pb:3","eq11p-toujours":"equations-pb:3","r1x-add":"relatifs-somme-4e:1","r1x-distance":"relatifs-somme-4e:1","r1x-comparer":"relatifs-somme-4e:1","r1x-oppose":"relatifs-somme-4e:1","r1x-sans-par":"relatifs-somme-4e:1","r1x-ecriture":"relatifs-somme-4e:1","r1x-trou":"relatifs-somme-4e:2","r1x-sous":"relatifs-somme-4e:2","r1x-diff":"relatifs-somme-4e:2","r1x-somme-0":"relatifs-somme-4e:3","r1x-somme-dec":"relatifs-somme-4e:3","r1x-somme-ent":"relatifs-somme-4e:3","r1x-prog":"relatifs-somme-4e:3","r1x-somme-trou":"relatifs-somme-4e:3","p1x-temp":"relatifs-pb1-4e:1","p1x-plongeur":"relatifs-pb1-4e:1","p1x-compte":"relatifs-pb1-4e:1","p1x-dette":"relatifs-pb1-4e:2","p1x-plongeur3":"relatifs-pb1-4e:2","p1x-temp3":"relatifs-pb1-4e:2","p1x-gauss":"relatifs-pb1-4e:3","p1x-denivele":"relatifs-pb1-4e:3","p1x-solde":"relatifs-pb1-4e:3","r3c-multiple":"fractions-comp-4e:1","r3c-un":"fractions-comp-4e:1","r3c-propriete":"fractions-comp-4e:1","r3c-meme-num":"fractions-comp-4e:1","r3c-meme-den":"fractions-comp-4e:1","r3c-simplifier":"fractions-comp-4e:2","r3c-egales":"fractions-comp-4e:2","r3c-plusgrand":"fractions-comp-4e:2","r3c-diff":"fractions-comp-4e:2","r3c-ranger":"fractions-comp-4e:2","r3c-scolarises":"fractions-comp-4e:3","r3c-cocktail":"fractions-comp-4e:3","r3c-heure":"fractions-comp-4e:3","r3c-vases":"fractions-comp-4e:3","r3c-parking":"fractions-comp-4e:3","p3-reste2":"fractions-pb-add-4e:1","p3-somme3":"fractions-pb-add-4e:1","p3-somme2":"fractions-pb-add-4e:1","p3-bonbons":"fractions-pb-add-4e:2","p3-rando":"fractions-pb-add-4e:2","p3-pelouse":"fractions-pb-add-4e:2","p3-indecis":"fractions-pb-add-4e:2","p3-rando-reste":"fractions-pb-add-4e:2","p3-pirates":"fractions-pb-add-4e:3","p3-total":"fractions-pb-add-4e:3","p3-terrain":"fractions-pb-add-4e:3","p3-fortune":"fractions-pb-add-4e:3","r1-aire-dec":"racines-4e:1","r1-puiss10":"racines-4e:1","r2-cote-dec":"racines-4e:2","r2-puiss10":"racines-4e:2","v8-erreur":"conversions-4e:1","v8-sec-h":"conversions-4e:1","v8-hdec":"conversions-4e:1","v8-longueur":"conversions-4e:1","v8-decimal":"conversions-4e:1","v8-kmh-ms":"conversions-4e:2","v8-comparer":"conversions-4e:2","v8-ms-kmh":"conversions-4e:2","v8-autre":"conversions-4e:2","v8-graph-lire":"conversions-4e:3","v8-graph-vmoy":"conversions-4e:3","v8-debit":"conversions-4e:3","v8-graph-temps":"conversions-4e:3","v8-graph-rapide":"conversions-4e:3","v8-debit-t":"conversions-4e:3","v8-debit-conv":"conversions-4e:3","v8-debit-conv2":"conversions-4e:3","p8-distance":"vitesses-pb-4e:1","p8-train":"vitesses-pb-4e:1","p8-canoe":"vitesses-pb-4e:1","p8-orage-t":"vitesses-pb-4e:2","p8-athlete":"vitesses-pb-4e:2","p8-radar":"vitesses-pb-4e:2","p8-orage-d":"vitesses-pb-4e:2","p8-satellite":"vitesses-pb-4e:3","p8-triathlon":"vitesses-pb-4e:3","p8-aller-retour":"vitesses-pb-4e:3","e2-compter":"espace-4e:1","e2-base":"espace-4e:1","e2-def":"espace-4e:1","e2-formule":"espace-4e:1","e2-nom":"espace-4e:1","e2-pyramide":"espace-4e:2","e2-cone":"espace-4e:2","e2-prisme":"espace-4e:2","e2-pave":"espace-4e:2","e2-litres":"espace-4e:2","e2-cylindre":"espace-4e:2","e2-aire-base":"espace-4e:2","e2-aquarium":"espace-4e:3","e2-piscine":"espace-4e:3","e2-neige-reste":"espace-4e:3","e2-sablier":"espace-4e:3","e2-chocolat":"espace-4e:3","e2-neige":"espace-4e:3","e2-conserve":"espace-4e:3","e2-sablier-t":"espace-4e:3","e2-tours":"espace-4e:3","e2-neige-t":"espace-4e:3","e2-cornet":"espace-4e:3","e2-neige-eau":"espace-4e:3","e2-aquarium-t":"espace-4e:3","t6-direct":"tables-6e:1","t6-trous":"tables-6e:2","t6-fois":"tables-6e:3","t6-dans-la-table":"tables-6e:3","t6-astuce":"tables-6e:3","t6-double":"tables-6e:3","t6-moitie":"tables-6e:3","t6-probleme":"tables-6e:3","t6-partage":"tables-6e:3","t6-vf":"tables-6e:3","t6-commute":"tables-6e:3"};
  function htmlAide(t, lvl) {
    const c = t.cours, n = (c.niv || {})[lvl] || '';
    return '<div class="cours-txt">' + (n ? '<div class="cours-niv">' + n + '</div>' : '') + c.base + '</div>';
  }
  const themeAide = (id) => THEMES.find((x) => x.id === id);
  const rendAide = (v) => { if (!v) return null; if (typeof v === 'object') return '<div class="cours-txt">' + v.t + '</div>'; const [id, l] = v.split(':'), t = themeAide(id); return t && t.cours ? htmlAide(t, +l) : null; };
  // le rappel de cours d'une question : d'après sa sorte (q.cat), le chapitre d'où elle vient, ou à défaut l'exerciseur en cours
  g.AIDE_DE = (q, t, lvl) => {
    if (!q) return null;
    if (q.aide) return '<div class="cours-txt">' + q.aide + '</div>';
    let cat = q.cat || '', srcId = null, srcL = null; const m = cat.match(/^([a-z0-9-]+):(\d+):(.*)$/);
    if (m) { srcId = m[1]; srcL = +m[2]; cat = m[3]; }
    else if (q.aideSrc) { const k = q.aideSrc.split(':'); srcId = k[0]; srcL = +k[1]; }
    if (cat && AIDE_AUTO[cat]) return rendAide(AIDE_AUTO[cat]);
    const ctx = srcId ? themeAide(srcId) : t, ctxL = srcId ? srcL : lvl;
    if (ctx && ctx.cours) return htmlAide(ctx, (AIDE_NIV[ctx.id] || {})[cat] || ctxL || 1);
    if (cat && AIDE_GLOB[cat]) return rendAide(AIDE_GLOB[cat]);
    return null;
  };

  const BOSS_6E_13 = {
    pieuvre: '<svg viewBox="0 0 132 132" class="exp-boss-svg" role="img" aria-label="La Pieuvre des Tables">' +
      '<ellipse cx="66" cy="46" rx="42" ry="34" fill="#c15cf0" stroke="#fff" stroke-width="3"/><circle cx="50" cy="42" r="9" fill="#fff"/><circle cx="82" cy="42" r="9" fill="#fff"/><circle cx="52" cy="44" r="4" fill="#22223b"/><circle cx="80" cy="44" r="4" fill="#22223b"/>' +
      '<path d="M52 62 q14 10 28 0" fill="none" stroke="#22223b" stroke-width="3" stroke-linecap="round"/>' +
      '<g stroke="#c15cf0" stroke-width="9" stroke-linecap="round" fill="none"><path d="M34 70 q-18 16 -8 36"/><path d="M50 78 q-8 16 0 34"/><path d="M66 80 v34"/><path d="M82 78 q8 16 0 34"/><path d="M98 70 q18 16 8 36"/></g>' +
      '<g font-weight="900" font-size="11" fill="#fff" text-anchor="middle" stroke="#22223b" stroke-width=".4"><text x="24" y="116">6</text><text x="48" y="124">7</text><text x="66" y="126">8</text><text x="84" y="124">9</text><text x="108" y="116">×</text></g></svg>'
  };
  const EXP_NIV = {
    '4e': {
      nombres: { sous: 'Relatifs · fractions · racines', missions: [
        { nom: 'Additionner des relatifs', tiers: [[['additionner-relatifs', 1], ['relatifs-somme-4e', 1]], [['additionner-relatifs', 2], ['relatifs-somme-4e', 2], ['relatifs-pb1-4e', 1]], [['additionner-relatifs', 3], ['relatifs-somme-4e', 3], ['relatifs-pb1-4e', 2]]] },
        { nom: 'Multiplier des relatifs', tiers: [[['multiplier-relatifs', 1], ['relatifs-prod-4e', 1]], [['multiplier-relatifs', 2], ['relatifs-prod-4e', 2]], [['relatifs-prod-4e', 3], ['relatifs-pb-4e', 1], ['relatifs-pb-4e', 2]]] },
        { nom: 'Fractions égales', tiers: [[['fractions-egales', 1], ['simplifier-fractions', 1]], [['fractions-egales', 2], ['simplifier-fractions', 2]], [['fractions-egales', 3], ['simplifier-fractions', 3]]] },
        { nom: 'Additionner des fractions', tiers: T3('addition-fractions') },
        { nom: 'Critères de divisibilité', tiers: [[DIV_TIERS[1]], [DIV_TIERS[2]], [DIV_TIERS[3]]] },
        { nom: 'Comparer des fractions', tiers: T3('fractions-comp-4e') },
        { nom: 'Fractions et problèmes', tiers: T3('fractions-pb-add-4e') },
        { nom: 'Multiplier et diviser des fractions', tiers: [[['fractions-mult-4e', 1], ['fractions-pb-4e', 1]], [['fractions-mult-4e', 2], ['fractions-pb-4e', 2]], [['fractions-mult-4e', 3], ['fractions-pb-4e', 3]]] },
        { nom: 'Carrés et racines carrées', tiers: [[['racines-4e', 1], ['racines-4e', 2]], [['racines-4e', 2], ['racines-4e', 3]], [['racines-4e', 3], ['racines-calc-4e', 1], ['racines-calc-4e', 3]]] }],
        boss: { nom: 'Le Dénominateur Fou', svg: 'denominateur', replique: '« Mes fractions sont imprenables, et mes nombres négatifs encore plus ! »' } },
      geometrie: { sous: 'Pythagore · vitesses · solides', missions: [
        { nom: 'L’égalité de Pythagore', tiers: [[['pythagore', 1]], [['pythagore', 1], ['pythagore', 2]], [['pythagore', 2]]] },
        { nom: 'Calculer une longueur', tiers: [[['pythagore', 1]], [['pythagore', 2]], [['pythagore', 3]]] },
        { nom: 'La réciproque', tiers: [[['reciproque-pythagore', 1]], [['reciproque-pythagore', 1]], [['reciproque-pythagore', 1], ['pythagore', 3]]] },
        { nom: 'Angles et figures', tiers: [[['automatismes-4e', 6]], [['automatismes-4e', 6]], [['automatismes-4e', 6], ['automatismes-4e', 5]]] },
        { nom: 'Solides et volumes', tiers: T3('espace-4e') },
        { nom: 'Vitesses et durées', tiers: [[['vitesses', 1], ['conversions-4e', 1]], [['vitesses', 2], ['conversions-4e', 2], ['vitesses-pb-4e', 1]], [['vitesses', 3], ['conversions-4e', 3], ['vitesses-pb-4e', 2], ['vitesses-pb-4e', 3]]] }],
        boss: { nom: 'La Sentinelle des Angles', svg: 'sentinelle', replique: '« Personne ne traverse mes ruines sans connaître ses triangles ! »' } },
      calcul: { sous: 'Littéral · équations', missions: [
        { nom: 'Simplifier une expression', tiers: T3('simplifier-expr') },
        { nom: 'Réduire une expression', tiers: T3('reduire') },
        { nom: 'Distributivité simple', tiers: [[['distributivite-4e', 1]], [['distributivite-4e', 1], ['distributivite-4e', 2]], [['distributivite-4e', 2]]] },
        { nom: 'Double distributivité', tiers: [[['distributivite-4e', 3]], [['distributivite-4e', 3]], [['distributivite-4e', 3]]] },
        { nom: 'Résoudre une équation', tiers: [[['equations', 1], ['equations-methode', 1]], [['equations', 2], ['equations-methode', 2]], [['equations-methode', 3], ['equations-pb', 1], ['equations-pb', 2]]] }],
        boss: { nom: 'Le Crapaud Littéral', svg: 'crapaud', replique: '« Dans mon marais, les x se cachent partout. Sauras-tu les retrouver ? »' } },
      donnees: { sous: 'Proportions · stats · Scratch', missions: [
        { nom: 'Tableaux de proportionnalité', tiers: [[['proportionnalite', 1]], [['proportionnalite', 1]], [['proportionnalite', 1], ['proportionnalite', 2]]] },
        { nom: 'Produit en croix et ratios', tiers: [[['proportionnalite', 1]], [['proportionnalite', 2]], [['proportionnalite', 2]]] },
        { nom: 'Pourcentages', tiers: [[['automatismes-4e', 4]], [['proportionnalite', 3]], [['proportionnalite', 3]]] },
        { nom: 'Statistiques', tiers: [[['statistiques-4e', 1], ['statistiques-4e', 2]], [['statistiques-4e', 3], ['statistiques-4e', 4]], [['statistiques-4e', 5]]] },
        { nom: 'Programmes Scratch', tiers: [[['scratch', 1]], [['scratch', 1], ['scratch', 2]], [['scratch', 2]]] }],
        boss: { nom: 'Le Cyclope des Données', svg: 'cyclope', replique: '« Mon œil voit tous les tableaux… mais toi, sais-tu les lire ? »' } },
      final: { nom: 'Le Gardien du Grand Carreau', svg: 'gardien', replique: '« Tu as vaincu mes quatre gardiens. Il reste moi : tout le programme de 4e ! »' }
    },
    '3e': {
      nombres: { sous: 'Relatifs · fractions · arithmétique', missions: [
        { nom: 'Relatifs et priorités', tiers: [[['additionner-relatifs', 2], ['multiplier-relatifs', 1]], [['multiplier-relatifs', 2], ['additionner-relatifs', 3]], [['multiplier-relatifs', 3]]] },
        { nom: 'Fractions', tiers: [[['addition-fractions', 1], ['simplifier-fractions', 2]], [['addition-fractions', 2]], [['addition-fractions', 3]]] },
        { nom: 'Critères de divisibilité', lien: 'arithmetique', tiers: [[DIV3_TIERS[1]], [DIV3_TIERS[2]], [DIV3_TIERS[3]]] },
        { nom: 'Multiples, diviseurs, nombres premiers', tiers: [[['arithmetique', 1]], [['arithmetique', 1], ['arithmetique', 2]], [['arithmetique', 2]]] },
        { nom: 'PGCD et PPCM', tiers: [[['arithmetique', 2]], [['arithmetique', 3]], [['arithmetique', 3]]] }],
        boss: { nom: 'Le Grand Diviseur', svg: 'diviseur', replique: '« Aucun nombre ne me résiste : je les découpe tous en facteurs premiers ! »' } },
      geometrie: { sous: 'Pythagore · Thalès · trigo', missions: [
        { nom: 'Pythagore et sa réciproque', tiers: [[['pythagore', 1]], [['pythagore', 2], ['reciproque-pythagore', 1]], [['pythagore', 3], ['reciproque-pythagore', 1]]] },
        { nom: 'Thalès : l’égalité', tiers: [[['thales', 1]], [['thales', 1]], [['thales', 1], ['thales', 2]]] },
        { nom: 'Thalès : longueurs et réciproque', tiers: [[['thales', 2]], [['thales', 2], ['thales', 3]], [['thales', 3]]] },
        { nom: 'Trigonométrie : les formules', tiers: [[['trigonometrie', 1]], [['trigonometrie', 1]], [['trigonometrie', 1], ['trigonometrie', 2]]] },
        { nom: 'Trigonométrie : longueurs et angles', tiers: [[['trigonometrie', 2]], [['trigonometrie', 2], ['trigonometrie', 3]], [['trigonometrie', 3]]] }],
        boss: { nom: 'Le Colosse de Thalès', svg: 'colosse', replique: '« Mes parallèles ne se croisent jamais, et mes triangles ne mentent pas ! »' } },
      calcul: { sous: 'Littéral · équations', missions: [
        { nom: 'Distributivité simple', tiers: T3('distributivite') },
        { nom: 'Double distributivité', tiers: T3('double-distributivite') },
        { nom: 'Identité remarquable et factorisation', tiers: [[['identite-remarquable', 1], ['factorisation', 1]], [['identite-remarquable', 2], ['factorisation', 2]], [['identite-remarquable', 3], ['factorisation', 3]]] },
        { nom: 'Résoudre une équation', tiers: T3('equations') },
        { nom: 'Équation produit nul', tiers: [[['produit-nul', 1]], [['produit-nul', 1]], [['produit-nul', 1], ['equations', 3]]] }],
        boss: { nom: 'La Grande Inconnue', svg: 'inconnue', replique: '« Je suis x, et personne ne connaît ma valeur… à moins de résoudre l’équation ! »' } },
      donnees: { sous: 'Fonctions · probas · stats', missions: [
        { nom: 'Fonctions : lecture graphique', tiers: [[['fonctions', 1]], [['fonctions', 1]], [['fonctions', 1], ['fonctions', 2]]] },
        { nom: 'Fonctions : tableaux et formules', tiers: [[['fonctions', 2]], [['fonctions', 2], ['fonctions', 3]], [['fonctions', 3]]] },
        { nom: 'Probabilités', tiers: T3('probabilites') },
        { nom: 'Statistiques', tiers: T3('statistiques-3e') },
        { nom: 'Programmes Scratch', tiers: [[['scratch', 1]], [['scratch', 1], ['scratch', 2]], [['scratch', 2]]] }],
        boss: { nom: 'La Courbe Folle', svg: 'courbe', replique: '« Je monte, je descends… Lis bien mes images et mes antécédents ! »' } },
      final: { nom: 'Le Gardien du Grand Carreau', svg: 'gardien', replique: '« Tu as vaincu mes quatre gardiens. Il reste moi : tout le programme de 3e ! »' }
    }
  };
  // 6e : un chemin d'îles, une île par chapitre de la progression (les îles sans missions affichent « Bientôt »)
  const DOM6 = { depart: ['#c98a00', '#fdf1d6'], nombres: ['#3a5bd9', '#e8eefb'], geometrie: ['#14866d', '#e2f3e9'], calcul: ['#8338ec', '#f1e8fd'], donnees: ['#d6336c', '#fbe8ef'], algo: ['#e8590c', '#fdebdf'] };
  EXP_NIV['6e'] = { carte: 'chemin', iles: [
    { id: 'dep', dom: 'depart', nom: 'Île du Départ', sous: 'Pour bien commencer', missions: [
      { nom: 'Lire un grand nombre', intro: 'Bienvenue sur l’île du Départ ! Tu as 4 cœurs : une erreur, et tu perds un cœur. Réponds aux 5 questions pour gagner des étoiles.', tiers: [[depLettres], [depLettres], [depLettres]] },
      { nom: 'Comparer deux nombres', intro: 'Chaque mission réussie te donne une clé. Avec les clés, tu ouvres la porte du boss de chaque île !', tiers: [[depComparer], [depComparer], [depComparer]] },
      { nom: 'Compléter une suite', intro: 'Un indice ? Touche « Coup de pouce » en haut : il te rappelle la règle, une fois par mission.', tiers: [[depSuite], [depSuite], [depSuite]] }] },
    { id: 'c01', num: 1, dom: 'nombres', nom: 'Entiers et décimaux', sous: 'Rang, décomposition, demi-droite', lien: 'nombres-6e', missions: [
      { nom: 'Chiffre ou nombre de… ?', tiers: [[S6.rangE], [S6.rangE, S6.rangD], [S6.rangD]] },
      { nom: 'Décomposer un nombre', tiers: [[S6.decompE, S6.quant], [S6.decompD, S6.trouE, S6.quant], [S6.decompF, S6.trouD, S6.qui]] },
      { nom: 'Fractions décimales', tiers: [[S6.fracDec], [S6.fracDec, S6.decFrac], [S6.decFrac, S6.somme]] },
      { nom: 'La demi-droite graduée', tiers: [[S6.dd1], [S6.dd1, S6.dd2], [S6.dd2, S6.dd3]] }],
      boss: { nom: 'Le Gobe-Chiffres', svg: 'gobe', replique: '« Miam, des chiffres ! Je les mélange tous… Sauras-tu les remettre à leur rang ? »' } },
    { id: 'c02', num: 2, dom: 'geometrie', nom: 'Objets géométriques', sous: 'Droites, segments, alignement', lien: 'geometrie-6e', missions: [
      { nom: 'Le vocabulaire', tiers: [[G6.vocab], [G6.vocab], [G6.vocab, G6.nommer]] },
      { nom: 'Droite, segment ou demi-droite ?', tiers: [[G6.nommer], [G6.nommer], [G6.nommer]] },
      { nom: 'Appartient ou pas ?', tiers: [[G6.appartient], [G6.appartient], [G6.appartient]] },
      { nom: 'Alignés et intersections', tiers: [[G6.inter], [G6.inter], [G6.inter, G6.appartient]] }],
      boss: { nom: 'La Pieuvre des Droites', svg: 'pieuvre', replique: '« Mes bras sont des segments, des demi-droites… Sauras-tu les nommer sans te tromper ? »' } },
    { id: 'c03', num: 3, dom: 'nombres', nom: 'Nombres décimaux 1', sous: 'Écritures, rang, nombres mystères', lien: 'decimaux-6e', missions: [
      { nom: 'Le rang des chiffres', tiers: [[D6.rang, D6.parties], [D6.rang, S6.rangD], [D6.rang, S6.rangD, D6.parties]] },
      { nom: 'Ajouter ou enlever un rang', tiers: [[D6.ajouter], [D6.ajouter], [D6.ajouter, D6.defs]] },
      { nom: 'Les différentes écritures', tiers: [[S6.fracDec, D6.defs], [S6.decFrac, S6.decompD, D6.defs], [S6.somme, S6.decompF, S6.decFrac]] },
      { nom: 'Nombres mystères', tiers: [[D6.mystere], [D6.mystere, S6.qui], [D6.mystere, D6.defs]] }],
      boss: { nom: 'La Virgule Vagabonde', svg: 'virgule', replique: '« Je saute d’un chiffre à l’autre… Sans moi, plus personne ne sait où sont les unités ! »' } },
    { id: 'c04', num: 4, dom: 'geometrie', nom: 'Perpendiculaires et parallèles', sous: 'Symboles, tracés, propriétés', lien: 'geometrie-6e', missions: [
      { nom: 'Sécantes, parallèles, perpendiculaires', tiers: [[G6.nature], [G6.nature], [G6.nature, G6.notation]] },
      { nom: 'Les symboles // et ⊥', tiers: [[G6.notation], [G6.notation], [G6.notation]] },
      { nom: 'La bonne construction', tiers: [[G6.constr], [G6.constr], [G6.constr]] },
      { nom: 'Utiliser les propriétés', tiers: [[G6.props], [G6.props], [G6.props]] }],
      boss: { nom: 'L’Équerre Géante', svg: 'equerre', replique: '« Angle droit ou pas ? Parallèles ou sécantes ? Je ne pardonne aucune erreur de codage ! »' } },
    { id: 'c05', num: 5, dom: 'nombres', nom: 'Fractions partage', sous: 'Écriture, repérage, égalité', lien: 'fractions-partage-6e', missions: [
      { nom: 'La partie colorée', intro: 'En bas, le nombre de parts égales ; en haut, le nombre de parts colorées !', tiers: [[C5.partie, C5.vocab], [C5.partie, C5.partie2], [C5.partie2, C5.partie]] },
      { nom: 'Lire une abscisse', tiers: [[C5.lire1], [C5.lire2, C5.somme], [C5.lire3, C5.somme]] },
      { nom: 'Placer un point', tiers: [[C5.placer1], [C5.placer2], [C5.placer3, C5.placer2]] },
      { nom: 'Fractions égales et défis', intro: 'Pour lire le message codé, écris chaque fraction avec le dénominateur 24.', tiers: [[F11.egal], [F11.egal, C5.code], [C5.code, C5.escargot]] }],
      boss: { nom: 'Joe l’Escargot Géant', svg: 'escargot', replique: '« J’avance d’un dix-huitième, je recule de deux neuvièmes… Sauras-tu me suivre sur ma demi-droite ? »' } },
    { id: 'c06', num: 6, dom: 'geometrie', nom: 'Les angles', sous: 'Nature, mesure, calculs', lien: 'angles-6e', missions: [
      { nom: 'Nommer un angle', intro: 'Un angle se nomme avec trois lettres et un chapeau : le sommet est toujours au milieu !', tiers: [[A6.vocab, A6.sommet], [A6.nommer, A6.sommet], [A6.nommer]] },
      { nom: 'Aigu, droit, obtus ou plat ?', tiers: [[A6.natFig], [A6.natMes, A6.natFig], [A6.natMes, A6.estimer]] },
      { nom: 'Le rapporteur', intro: 'Pars toujours du zéro posé sur un côté de l’angle, et vérifie avec la nature de l’angle.', tiers: [[A6.lire10], [A6.lire5, A6.tracer], [A6.piege, A6.tracer, A6.malPlace]] },
      { nom: 'Calculer des angles', tiers: [[A6.suppl], [A6.suppl, A6.trois, A6.opposes], [A6.droit, A6.alignes, A6.opposes]] }],
      boss: { nom: 'Le Grand Rapporteur', svg: 'rapporteur', replique: '« Je mesure tout au degré près ! Mais toi, sauras-tu lire la bonne graduation ? »' } },
    { id: 'c07', num: 7, dom: 'nombres', nom: 'Nombres décimaux 2', sous: 'Comparer, ranger, encadrer', lien: 'decimaux-6e', missions: [
      { nom: 'Comparer deux décimaux', tiers: [[D6.comparer], [D6.comparer], [D6.comparer, D6.vf]] },
      { nom: 'Ranger des nombres', tiers: [[D6.ranger], [D6.ranger], [D6.ranger, D6.vf]] },
      { nom: 'Encadrer', tiers: [[D6.encadrer], [D6.encadrer], [D6.encadrer, D6.vf]] },
      { nom: 'Intercaler et défis', tiers: [[D6.intercaler], [D6.intercaler, D6.vf], [D6.intercaler, D6.vf]] }],
      boss: { nom: 'Le Dragon Rangeur', svg: 'dragon', replique: '« Sur mon dos, les nombres sont toujours bien rangés. Range-les aussi vite que moi ! »' } },
    { id: 'c08', num: 8, dom: 'calcul', nom: 'Addition, soustraction, multiplication', sous: 'Techniques et problèmes', lien: 'operations-6e', missions: [
      { nom: 'Somme, différence, produit', intro: 'Somme → addition, différence → soustraction, produit → multiplication. Les nombres s’appellent des termes… ou des facteurs !', tiers: [[O8.vocab, O8.phrase], [O8.phrase, O8.phraseCalc], [O8.phraseCalc, O8.vocab]] },
      { nom: 'Additions et soustractions', intro: 'Aligne les virgules, commence par la droite, et n’oublie pas les retenues !', tiers: [[O8.addF, O8.sousF], [O8.addD, O8.sousD, O8.trou], [O8.trou, O8.piege, O8.sousD]] },
      { nom: 'Multiplier des décimaux', tiers: [[O8.multF, O8.nbDec], [O8.virgule, O8.multF], [O8.virgule, O8.multD]] },
      { nom: 'Résoudre des problèmes', tiers: [[O8.operation, O8.pb1, O8.pbAS1], [O8.operation, O8.pb2, O8.pbAS1, O8.pbAS2], [O8.pb2, O8.pb3, O8.pbAS2]] }],
      boss: { nom: 'Le Golem des Retenues', svg: 'golem', replique: '« Chaque retenue oubliée me rend plus fort… Aligne bien tes virgules, petit calculateur ! »' } },
    { id: 'c09', num: 9, dom: 'calcul', nom: 'Divisions', sous: 'Division euclidienne, partages', lien: 'division-6e', missions: [
      { nom: 'Dividende, diviseur, quotient, reste', intro: 'Dividende = Quotient × Diviseur + Reste… et le reste est toujours plus petit que le diviseur !', tiers: [[D9.vocab], [D9.vocab, D9.egalite], [D9.egalite, D9.verif]] },
      { nom: 'Quotient et reste', tiers: [[D9.calc1], [D9.calc2], [D9.calc2, D9.calc3]] },
      { nom: 'L’égalité de la division', tiers: [[D9.verif, D9.calc1], [D9.dividende, D9.verif], [D9.dividende, D9.egalite]] },
      { nom: 'Problèmes de partage', intro: 'Lis bien la question : faut-il le quotient, le reste… ou une boîte de plus ?', tiers: [[D9.pb1], [D9.pb1, D9.pb2], [D9.pb2, D9.pb3]] }],
      boss: { nom: 'L’Ogre Partageur', svg: 'ogre', replique: '« Je partage tout en parts égales… et je garde le reste pour moi ! »' } },
    { id: 'c10', num: 10, dom: 'geometrie', nom: 'Distance et cercle', sous: 'Milieu, distance, cercle', lien: 'cercle-6e', missions: [
      { nom: 'Le vocabulaire du cercle', intro: 'Rayon, diamètre, corde, arc… et le centre au milieu de tout ça !', tiers: [[C10.def, C10.vocab], [C10.vocab], [C10.vocab, C10.def]] },
      { nom: 'Rayon et diamètre', tiers: [[C10.rd1], [C10.rd2], [C10.rd3, C10.rd2]] },
      { nom: 'Milieu et distance à une droite', tiers: [[C10.milieu], [C10.milieu, C10.distance], [C10.distance]] },
      { nom: 'À moins de… à plus de…', intro: 'À moins de 4 cm de A : à l’intérieur du cercle de centre A et de rayon 4 cm.', tiers: [[C10.zones], [C10.zones, C10.rd3], [C10.zones]] }],
      boss: { nom: 'Le Compas Tournoyant', svg: 'compas', replique: '« Je trace des cercles partout ! Sauras-tu retrouver mon centre, mon rayon et mon diamètre ? »' } },
    { id: 'c11', num: 11, dom: 'nombres', nom: 'Fractions', sous: 'Égalité, comparaison, quotient', lien: 'fractions-6e', missions: [
      { nom: 'Fractions égales', intro: 'On multiplie (ou on divise) le numérateur ET le dénominateur par le même nombre !', tiers: [[F11.egal], [F11.egal, F11.laquelle], [F11.laquelle, F11.egal]] },
      { nom: 'Plus petit ou plus grand que 1 ?', tiers: [[F11.un], [F11.un, F11.cmp1], [F11.cmp1, F11.un]] },
      { nom: 'Comparer et ranger', tiers: [[F11.cmp1, F11.cmp2], [F11.cmp2, F11.cmp3], [F11.cmp3, F11.ranger]] },
      { nom: 'La fraction quotient', intro: '4 × 7/4 = 7 : la fraction 7/4 est le nombre qui, multiplié par 4, donne 7.', tiers: [[F11.q1], [F11.q1, F11.q2], [F11.q2, F11.q3]] }],
      boss: { nom: 'La Pizza Mangeuse de Parts', svg: 'pizza', replique: '« Une part, deux parts, trois quarts… Je mange toujours la plus grosse ! Sauras-tu la trouver ? »' } },
    { id: 'c14', num: 12, dom: 'nombres', nom: 'Fractions (2e partie)', sous: 'Division décimale, fraction d’une quantité', lien: 'fractions2-6e', missions: [
      { nom: 'La division décimale', intro: 'Quand tu abaisses le chiffre des dixièmes, place la virgule au quotient !', tiers: [[F12.div1], [F12.div1, F12.div2], [F12.div2, F12.div3]] },
      { nom: 'Écriture décimale d’une fraction', tiers: [[F12.ecr1], [F12.ecr1, F12.ecr2], [F12.ecr2, F12.ecr3]] },
      { nom: 'Fraction d’une quantité', intro: 'Les trois quarts de 80 : 3/4 × 80 = (3 × 80) ÷ 4 = 60.', tiers: [[F12.q1], [F12.q1, F12.q2], [F12.q2]] },
      { nom: 'Problèmes de fractions', tiers: [[F12.q2, F12.div3], [F12.q3, F12.div3], [F12.q3]] }],
      boss: { nom: 'Le Partageur à Virgule', svg: 'diviseur', replique: '« Je coupe tout en parts égales… même les centimes ! Sauras-tu trouver ta part ? »' } },
    { id: 'c12', num: 13, dom: 'donnees', nom: 'Proportionnalité', sous: 'Tableaux, pourcentages, échelles', lien: 'proportionnalite-6e', missions: [
      { nom: 'Reconnaître la proportionnalité', intro: 'Proportionnel : on passe d’une ligne à l’autre en multipliant toujours par le même nombre.', tiers: [[P13.situ, P13.reco], [P13.reco, P13.coef], [P13.coef, P13.tab]] },
      { nom: 'Résoudre des problèmes', intro: 'Une astuce : cherche ce que vaut 1 (retour à l’unité).', tiers: [[P13.tab, P13.pb1], [P13.pb1, P13.pb2], [P13.pb2, P13.pb3]] },
      { nom: 'Les pourcentages', tiers: [[F12.p1], [F12.p2, P13.pct1], [F12.p3, P13.pct2]] },
      { nom: 'Les échelles', tiers: [[P13.ech1], [P13.ech1, P13.ech3], [P13.ech2, P13.ech3]] }],
      boss: { nom: 'Le Marchand des Soldes', svg: 'soldes', replique: '« −20 %, puis −10 %… Mes prix fondent ! Sauras-tu calculer ce que tu paies vraiment ? »' } },
    { id: 'c13', num: 14, dom: 'donnees', nom: 'Périmètres et aires', sous: 'Quadrillage, formules, π', lien: 'perimetres-aires-6e', missions: [
      { nom: 'Compter sur le quadrillage', intro: 'Le périmètre, c’est le tour de la figure ; l’aire, c’est la surface à l’intérieur.', tiers: [[A14.aire1, A14.per1], [A14.aire2, A14.per2], [A14.per2, A14.comparer]] },
      { nom: 'Même aire ? Même périmètre ?', tiers: [[A14.aire1, A14.per1], [A14.comparer, A14.per2], [A14.comparer]] },
      { nom: 'Formules des périmètres', intro: 'Pour le cercle : P = π × diamètre. Utilise la touche π de la calculatrice.', tiers: [[A14.pf1], [A14.pf1, A14.pf2], [A14.pf2, A14.pf3, A14.corde]] },
      { nom: 'Formules des aires', tiers: [[A14.af1], [A14.af1, A14.af2], [A14.af2, A14.af3]] }],
      boss: { nom: 'Le Géant du Quadrillage', svg: 'arpenteur', replique: '« Je mesure tout : mon tour, ma surface… et même π ! Sauras-tu me mesurer ? »' } },
    { id: 'c15', num: 15, dom: 'algo', nom: 'Scratch', sous: 'Lutin, boucles, variables', lien: 'scratch-6e', missions: [
      { nom: 'Se déplacer sur le quadrillage', intro: 'Regarde bien où pointe le nez du lutin : c’est là qu’il avance !', tiers: [[S15.depl1], [S15.depl1, S15.depl2], [S15.depl2]] },
      { nom: 'Tracer des figures', tiers: [[S15.tracer], [S15.tracer], [S15.tracer, S15.b1]] },
      { nom: 'Les boucles « répéter »', intro: 'Pour un polygone régulier à n côtés : répéter n fois, et tourner de 360 ÷ n degrés.', tiers: [[S15.b1], [S15.b1, S15.b2], [S15.b2]] },
      { nom: 'Variables et calculs', tiers: [[S15.v1], [S15.v1, S15.v2], [S15.v2]] }],
      boss: { nom: 'Le Chat Codeur', svg: 'chat', replique: '« Miaou ! Mes scripts tournent en boucle… Sauras-tu prévoir ce que fait mon lutin ? »' } },
    { id: 'c16', num: 16, dom: 'calcul', nom: 'Problèmes et énigmes', sous: 'Plusieurs étapes, logique', lien: 'problemes-6e', missions: [
      { nom: 'Problèmes à étapes', intro: 'Cherche d’abord ce qu’il faut calculer en premier : c’est une étape intermédiaire !', tiers: [[P16.e1], [P16.e1, P16.e2], [P16.e2]] },
      { nom: 'Le bon calcul', tiers: [[P16.calcul], [P16.calcul, P16.e1], [P16.calcul, P16.e2]] },
      { nom: 'Énigmes de nombres', tiers: [[P16.nombre], [P16.nombre], [P16.nombre, P16.logique]] },
      { nom: 'Énigmes de logique', intro: 'Tu peux faire des essais : ce n’est pas interdit en maths !', tiers: [[P16.logique], [P16.logique], [P16.logique, P16.e2]] }],
      boss: { nom: 'Le Sphinx des Énigmes', svg: 'sphinx', replique: '« Nul ne passe sans résoudre mes énigmes… Es-tu prêt à réfléchir ? »' } },
    { id: 'c17', num: 17, dom: 'calcul', nom: 'L’île des Tables', sous: 'Les tables de multiplication', lien: 'tables-6e', missions: [
      { nom: 'Les tables faciles', intro: 'Les tables de 2, 3, 4, 5 et 10 : le plus sûr, c’est de les connaître par cœur !', tiers: [[T6(TAB_F, ['direct'])], [T6(TAB_F, ['direct', 'trous'])], [T6(TAB_F, ['direct', 'trous', 'reflechir'])]] },
      { nom: 'Les tables de 6, 7, 8 et 9', intro: 'Astuce : × 9, c’est × 10 puis on enlève une fois le nombre.', tiers: [[T6(TAB_D, ['direct'])], [T6(TAB_D, ['direct', 'trous'])], [T6(TAB_D, ['direct', 'trous', 'reflechir'])]] },
      { nom: 'Les tables de 11 et 12', tiers: [[T6([11, 12], ['direct'])], [T6([11, 12], ['direct', 'trous'])], [T6([11, 12], ['direct', 'trous', 'reflechir'])]] },
      { nom: 'Toutes les tables, mélangées', intro: 'Directes, à trous, à réfléchir : tout est mélangé !', tiers: [[T6(TAB_T, ['direct', 'trous'])], [T6(TAB_T, ['direct', 'trous', 'reflechir'])], [T6(TAB_T, ['trous', 'reflechir', 'reflechir'])]] }],
      boss: { nom: 'La Pieuvre des Tables', svg: 'pieuvre', replique: '« 12 tentacules, 12 tables : sauras-tu les attraper toutes ? »' } }] };
  // Règles de chaque niveau : plus douces en 6e (et 5e) pour entrer dans le jeu
  const REGLES_DOUCES = { n: 5, coeurs: 4, pv: 6, nBoss: 12, pouce: true, refus: false, cles: 3, etoiles: (e) => (e <= 1 ? 3 : e === 2 ? 2 : 1), acc: [1, 3, 6, 9] };
  const REGLES_STD = { n: 6, coeurs: 3, pv: 10, nBoss: 14, pouce: false, refus: true, cles: 4, etoiles: (e) => 3 - e, acc: [1, 2, 3, 4] };
  // Construit les « thèmes » des missions et des boss (le moteur des séries les fait jouer)
  const EXP = { niveaux: {}, cartes: {}, finals: {}, themes: [], bossSvg: Object.assign({}, BOSS_SVG, BOSS_6E, BOSS_6E_2, BOSS_6E_3, BOSS_6E_4, BOSS_6E_5, BOSS_6E_6, BOSS_6E_7, BOSS_6E_8, BOSS_6E_9, BOSS_6E_10, BOSS_6E_11, BOSS_6E_12, BOSS_6E_13), regles: { '6e': REGLES_DOUCES, '5e': REGLES_DOUCES, '4e': REGLES_STD, '3e': REGLES_STD } };
  const themeBoss = (niv, region, code, b, sources, pv, n) => ({ id: 'exp-' + niv + '-' + code + '-boss', titre: 'Expédition · ' + b.nom, nomCourt: b.nom, classes: [niv], domaine: 'Expédition', parties: true, sansPause: true, n,
    exp: { type: 'boss', niv, region, pv, svg: b.svg, replique: b.replique }, consigne: 'Combat',
    niveaux: ['Défaite', 'Combat', 'Victoire'].map((nom) => ({ nom, court: nom, gen: () => { const [src, nm] = pick(sources); return questionDe(src, nm); } })) });
  Object.keys(EXP_NIV).forEach((niv) => {
    const toutes = [], R0 = EXP.regles[niv], def = EXP_NIV[niv];
    EXP.cartes[niv] = def.carte || 'iles';
    const lieux = def.iles ? def.iles.map((I) => Object.assign({ code: I.id, c: DOM6[I.dom][0], fond: DOM6[I.dom][1] }, I))
      : REGIONS_CARTE.map((R) => Object.assign({ code: R.id.slice(0, 3) }, R, def[R.id]));
    EXP.niveaux[niv] = lieux.map((L) => {
      const reg = Object.assign({}, L, { niv, missions: [], boss: null });
      (L.missions || []).forEach((m, i) => {
        const t = { id: 'exp-' + niv + '-' + L.code + '-' + (i + 1), titre: 'Expédition · ' + m.nom, nomCourt: m.nom, classes: [niv], domaine: 'Expédition', parties: true, sansPause: true, n: R0.n,
          exp: { type: 'mission', niv, region: L.id, i, intro: m.intro || null }, consigne: m.nom,
          niveaux: ['Porte calme', 'Mission', 'Porte risquée'].map((nom, k) => ({ nom, court: ['Calme', 'Normale', 'Risquée'][k], gen: () => questionDe(pick(m.tiers[k]), m.nom) })),
          lien: m.lien || L.lien || (m.tiers[1].find((s) => typeof s !== 'function') || [])[0] || null };
        reg.missions.push(t); EXP.themes.push(t);
      });
      if (L.boss) {
        const sources = L.missions.flatMap((m) => m.tiers[1].concat(m.tiers[2]).map((src) => [src, m.nom]));
        toutes.push(...sources);
        reg.boss = themeBoss(niv, L.id, L.code, L.boss, sources, R0.pv, R0.nBoss);
        EXP.themes.push(reg.boss);
      }
      return reg;
    });
    // Tour du Gardien : le boss final, ouvert quand tous les boss sont battus (questions de toutes les régions)
    if (def.final) { EXP.finals[niv] = themeBoss(niv, 'tour', 'tour', def.final, toutes, Math.round(R0.pv * 1.5), R0.nBoss + 10); EXP.themes.push(EXP.finals[niv]); }
  });
  g.EXPEDITION = EXP;


  /* =====================================================================
     RITUEL DE DÉBUT DE COURS (espace professeur) : questions courtes à dicter, avec corrigé.
     Thèmes qui tombent au brevet (automatismes) ; chaque générateur renvoie { th, q, a } (HTML).
     ===================================================================== */
  const rFr = (n, d) => { const f = Q(n, d); return f.d === 1 ? String(num(f.n)) : (f.n < 0 ? M : '') + F(Math.abs(f.n), f.d); };
  const rFrT = (n, d) => { const f = Q(n, d); return f.d === 1 ? String(num(f.n)) : (f.n < 0 ? M : '') + F(Math.abs(f.n), f.d); };
  const rTerme = (c, v) => (c === 0 ? '' : (c === 1 ? v : c === -1 ? M + v : num(c) + v));
  const rAff = (a, b, v) => { // ax + b
    const ta = rTerme(a, v); if (!b) return ta || '0'; return ta ? ta + (b > 0 ? ' + ' + b : ' ' + M + ' ' + (-b)) : num(b); };
  const RIT = {
    fracMul: () => { let a, b, c, d; do { a = rnd(1, 5); b = rnd(2, 7); c = rnd(1, 5); d = rnd(2, 7); } while (a >= b || c >= d); return { th: 'Fractions', q: 'Calcule et simplifie : ' + F(a, b) + ' × ' + F(c, d), a: rFr(a * c, b * d) }; },
    fracDiv: () => { let a, b, c, d; do { a = rnd(1, 6); b = rnd(2, 7); c = rnd(1, 6); d = rnd(2, 7); } while ((a === c && b === d) || a >= b || c >= d); return { th: 'Fractions', q: 'Calcule et simplifie : ' + F(a, b) + ' ÷ ' + F(c, d), a: rFr(a * d, b * c) }; },
    fracAdd: () => { const d = pick([3, 4, 5, 6, 8, 10]), k = pick([2, 3]), a = rnd(1, d - 1), b = rnd(1, k * d - 1); return { th: 'Fractions', q: 'Calcule : ' + F(a, d) + ' + ' + F(b, k * d), a: rFr(a * k + b, k * d) }; },
    soldes: () => { const p = pick([20, 40, 50, 60, 80, 100, 120, 200]), x = pick([10, 20, 25, 30, 50]); return { th: 'Pourcentages', q: 'Un article coûte ' + p + ' €. Il est soldé de ' + x + ' %. Quel est le nouveau prix ?', a: dfmt(p * (100 - x) / 100) + ' €' }; },
    pctDe: () => { const p = pick([20, 40, 60, 80, 120, 200, 300]), x = pick([10, 20, 25, 50, 5]); return { th: 'Pourcentages', q: 'Calcule ' + x + ' % de ' + p + '.', a: dfmt(p * x / 100) }; },
    coef: () => { const aug = Math.random() < 0.5, x = pick([5, 10, 15, 20, 25, 30, 40, 50]); return { th: 'Pourcentages', q: 'Quel est le coefficient multiplicateur associé à ' + (aug ? 'une augmentation' : 'une baisse') + ' de ' + x + ' % ?', a: dfmt(aug ? 1 + x / 100 : 1 - x / 100) }; },
    pctTaux: () => { const t = pick([20, 40, 50, 80, 100, 200]), k = pick([10, 20, 25, 50]), p = t * k / 100; return { th: 'Pourcentages', q: 'Sur ' + t + ' élèves, ' + p + ' sont absents. Quel pourcentage cela représente-t-il ?', a: k + ' %' }; },
    prio: () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return Math.random() < 0.5 ? { th: 'Priorités', q: 'Calcule : ' + a + ' + ' + b + ' × ' + c, a: String(a + b * c) } : { th: 'Priorités', q: 'Calcule : (' + a + ' + ' + b + ') × ' + c, a: String((a + b) * c) }; },
    prioRel: () => { const a = rndNZ(-6, 6), b = rndNZ(-6, 6), c = rndNZ(-5, 5); return { th: 'Relatifs', q: 'Calcule : ' + num(a) + ' + (' + num(b) + ') × (' + num(c) + ')', a: num(a + b * c) }; },
    relatifs: () => { const a = rndNZ(-9, 9), b = rndNZ(-9, 9), t = pick(['+', '−', '×']); const v = t === '+' ? a + b : t === '−' ? a - b : a * b; return { th: 'Relatifs', q: 'Calcule : (' + num(a) + ') ' + t + ' (' + num(b) + ')', a: num(v) }; },
    devSimple: () => { const k = pick([2, 3, 4, 5, -2, -3]), a = rndNZ(-6, 6), b = rndNZ(-8, 8); return { th: 'Calcul littéral', q: 'Développe : ' + num(k) + '(' + rAff(a, b, 'x') + ')', a: rAff(k * a, k * b, 'x') }; },
    devDouble: () => { const a = rndNZ(-6, 6), b = rndNZ(-6, 6); return { th: 'Calcul littéral', q: 'Développe et réduis : (x ' + (a > 0 ? '+ ' + a : M + ' ' + (-a)) + ')(x ' + (b > 0 ? '+ ' + b : M + ' ' + (-b)) + ')', a: 'x² ' + ((a + b) === 0 ? '' : (a + b > 0 ? '+ ' : M + ' ') + (Math.abs(a + b) === 1 ? '' : Math.abs(a + b)) + 'x ') + (a * b > 0 ? '+ ' + a * b : M + ' ' + (-a * b)) }; },
    reduire: () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(1, a + b - 1); return { th: 'Calcul littéral', q: 'Réduis : ' + a + 'x + ' + b + 'x ' + M + ' ' + c + 'x', a: rTerme(a + b - c, 'x') }; },
    equation: () => { const x = rndNZ(-8, 8), a = pick([2, 3, 4, 5, 6]), b = rndNZ(-9, 9); return { th: 'Équations', q: 'Résous : ' + a + 'x ' + (b > 0 ? '+ ' + b : M + ' ' + (-b)) + ' = ' + num(a * x + b), a: 'x = ' + num(x) }; },
    equation2: () => { const x = rndNZ(-6, 6), a = rnd(3, 7), c = rnd(1, a - 1), b = rndNZ(-8, 8), d = (a - c) * x + b; return { th: 'Équations', q: 'Résous : ' + a + 'x ' + (b > 0 ? '+ ' + b : M + ' ' + (-b)) + ' = ' + c + 'x ' + (d === 0 ? '' : d > 0 ? '+ ' + d : M + ' ' + (-d)), a: 'x = ' + num(x) }; },
    image: () => { const a = rndNZ(-5, 5), b = rndNZ(-9, 9), x = rnd(-4, 5); return { th: 'Fonctions', q: 'f(x) = ' + rAff(a, b, 'x') + '. Calcule f(' + num(x) + ').', a: num(a * x + b) }; },
    antecedent: () => { const a = pick([2, 3, 4, 5]), b = rndNZ(-6, 6), x = rnd(-3, 6); return { th: 'Fonctions', q: 'f(x) = ' + rAff(a, b, 'x') + '. Quel est l’antécédent de ' + num(a * x + b) + ' ?', a: num(x) }; },
    vocFct: () => { const x = rnd(-5, 8), y = rnd(-9, 15); return { th: 'Fonctions', q: 'On sait que f(' + num(x) + ') = ' + num(y) + '. Quelle est l’image de ' + num(x) + ' ? Quel est un antécédent de ' + num(y) + ' ?', a: 'Image de ' + num(x) + ' : ' + num(y) + ' · Antécédent de ' + num(y) + ' : ' + num(x) }; },
    puiss10: () => { const t = pick([0, 1, 2]), n = pick([2, 3, 4, 5, 6]); if (t === 0) { const m = pick([3.2, 4.5, 6.1, 7.8, 2.5]); return { th: 'Puissances', q: 'Écris en notation décimale : ' + dfmt(m) + ' × 10' + ['', '', '²', '³', '⁴', '⁵', '⁶'][n], a: dfmt(m * Math.pow(10, n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') }; }
      if (t === 1) { const a = rnd(2, 8), b = rnd(2, 8); return { th: 'Puissances', q: 'Écris sous la forme 10ⁿ : 10' + ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][a] + ' × 10' + ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][b], a: '10' + String(a + b).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('') }; }
      const k = rnd(1, 4); return { th: 'Puissances', q: 'Écris en notation décimale : 10' + M + ['', '¹', '²', '³', '⁴'][k], a: '0,' + '0'.repeat(k - 1) + '1' }; },
    puiss: () => { const a = pick([2, 3, 4, 5, 10]), n = pick([2, 3, 4]); const v = Math.pow(a, n); return { th: 'Puissances', q: 'Calcule ' + a + '<sup>' + n + '</sup>.', a: String(v) }; },
    racine: () => { const t = rnd(0, 2); if (t === 0) { const k = rnd(2, 13); return { th: 'Racines carrées', q: 'Donne la valeur de √' + k * k + '.', a: String(k) }; }
      if (t === 1) { const k = rnd(2, 10); return { th: 'Racines carrées', q: 'Calcule (√' + k + ')².', a: String(k) }; }
      const n = pick([2, 3, 5, 6, 7, 10, 11, 12, 13, 14, 15]), e = Math.floor(Math.sqrt(n)); return { th: 'Racines carrées', q: 'Encadre √' + n + ' entre deux entiers consécutifs.', a: e + ' < √' + n + ' < ' + (e + 1) }; },
    pyth: () => { const T = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29], [12, 16, 20]]); if (Math.random() < 0.55) return { th: 'Pythagore', q: 'ABC est rectangle en A, AB = ' + T[0] + ' cm et AC = ' + T[1] + ' cm. Calcule BC.', a: T[2] + ' cm' }; return { th: 'Pythagore', q: 'ABC est rectangle en A, BC = ' + T[2] + ' cm et AB = ' + T[0] + ' cm. Calcule AC.', a: T[1] + ' cm' }; },
    pythRec: () => { const T = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), ok = Math.random() < 0.5, c = ok ? T[2] : T[2] + pick([-1, 1]); return { th: 'Pythagore', q: 'Un triangle a pour côtés ' + T[0] + ' cm, ' + T[1] + ' cm et ' + c + ' cm. Est-il rectangle ? Justifie.', a: (ok ? 'Oui' : 'Non') + ' : ' + T[0] + '² + ' + T[1] + '² = ' + (T[0] * T[0] + T[1] * T[1]) + ' et ' + c + '² = ' + c * c + (ok ? ' (égalité : réciproque de Pythagore).' : ' (pas d’égalité : il n’est pas rectangle).') }; },
    thales: () => { const k = pick([2, 3, 4]), a = rnd(2, 6), b = rnd(2, 6); return { th: 'Thalès', q: 'Dans le triangle ABC, M est sur [AB], N sur [AC] et (MN) // (BC). AM = ' + a + ' cm, AB = ' + a * k + ' cm, AN = ' + b + ' cm. Calcule AC.', a: b * k + ' cm' }; },
    agrand: () => { const k = pick([2, 3, 4, 5]), l = rnd(2, 9); return { th: 'Agrandissement', q: 'Un triangle est agrandi avec un rapport ' + k + '. Un côté mesure ' + l + ' cm. Que devient son aire ? Et son périmètre ?', a: 'Longueur : ' + l * k + ' cm · périmètre × ' + k + ' · aire × ' + k * k }; },
    trigo: () => { const t = pick([['sinus', 'côté opposé', 'hypoténuse'], ['cosinus', 'côté adjacent', 'hypoténuse'], ['tangente', 'côté opposé', 'côté adjacent']]); return { th: 'Trigonométrie', q: 'Dans un triangle rectangle, la ' + t[0] + ' d’un angle aigu est le rapport de quels deux côtés ?', a: t[1] + ' sur ' + t[2] }; },
    trigoCalc: () => { const T = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), f = pick([['sinus', 0], ['cosinus', 1], ['tangente', 2]]); return { th: 'Trigonométrie', q: 'ABC est rectangle en A, AB = ' + T[0] + ', AC = ' + T[1] + ', BC = ' + T[2] + '. Donne la valeur exacte de la ' + f[0] + ' de l’angle ABC.', a: f[1] === 0 ? rFr(T[1], T[2]) : f[1] === 1 ? rFr(T[0], T[2]) : rFr(T[1], T[0]) }; },
    proba: () => { const r = rnd(1, 6), v = rnd(1, 6), b = rnd(1, 6), n = r + v + b, c = pick([['rouge', r], ['verte', v], ['bleue', b]]); return { th: 'Probabilités', q: 'Un sac contient ' + r + ' boules rouges, ' + v + ' vertes et ' + b + ' bleues. On tire une boule au hasard. Probabilité qu’elle soit ' + c[0] + ' ?', a: rFr(c[1], n) }; },
    moyenne: () => { const m = rnd(8, 16), s = [m - rnd(1, 3), m + rnd(1, 3), m - rnd(0, 2), m + rnd(0, 2)]; s.push(5 * m - s.reduce((x, y) => x + y, 0)); const L = shuffle(s.slice()); return { th: 'Statistiques', q: 'Calcule la moyenne de cette série : ' + L.join(' ; ') + '.', a: String(m) }; },
    mediane: () => { const L = shuffle([rnd(1, 20), rnd(1, 20), rnd(1, 20), rnd(1, 20), rnd(1, 20)]), t = L.slice().sort((a, b) => a - b); return { th: 'Statistiques', q: 'Donne la médiane de cette série : ' + L.join(' ; ') + '.', a: String(t[2]) + ' (série rangée : ' + t.join(' ; ') + ')' }; },
    vitesse: () => { const v = pick([40, 45, 60, 80, 90, 100, 120]), t = pick([0.5, 1.5, 2, 2.5, 3]); const d = v * t; if (Math.random() < 0.5) return { th: 'Vitesse', q: 'Un véhicule parcourt ' + dfmt(d) + ' km en ' + (t === 0.5 ? '30 min' : t === 1.5 ? '1 h 30' : t === 2.5 ? '2 h 30' : t + ' h') + '. Quelle est sa vitesse moyenne ?', a: v + ' km/h' }; return { th: 'Vitesse', q: 'Un véhicule roule à ' + v + ' km/h pendant ' + (t === 0.5 ? '30 min' : t === 1.5 ? '1 h 30' : t === 2.5 ? '2 h 30' : t + ' h') + '. Quelle distance parcourt-il ?', a: dfmt(d) + ' km' }; },
    convers: () => { const t = rnd(0, 3); if (t === 0) { const v = pick([10, 15, 20, 25, 30]); return { th: 'Conversions', q: 'Convertis ' + v + ' m/s en km/h.', a: dfmt(v * 3.6) + ' km/h' }; }
      if (t === 1) { const v = pick([1.5, 2.5, 3, 4.2, 0.8]); return { th: 'Conversions', q: 'Convertis ' + dfmt(v) + ' L en cm³.', a: dfmt(v * 1000) + ' cm³' }; }
      if (t === 2) { const v = pick([2.5, 3, 0.4, 1.2]); return { th: 'Conversions', q: 'Convertis ' + dfmt(v) + ' m³ en litres.', a: dfmt(v * 1000) + ' L' }; }
      const h = rnd(1, 3), m = pick([15, 30, 45]); return { th: 'Conversions', q: 'Convertis ' + h + ' h ' + m + ' min en minutes.', a: (h * 60 + m) + ' min' }; },
    volume: () => { const t = rnd(0, 2); if (t === 0) { const a = rnd(2, 9); return { th: 'Volumes', q: 'Calcule le volume d’un cube d’arête ' + a + ' cm.', a: a * a * a + ' cm³' }; }
      if (t === 1) { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return { th: 'Volumes', q: 'Calcule le volume d’un pavé droit de dimensions ' + a + ' cm, ' + b + ' cm et ' + c + ' cm.', a: a * b * c + ' cm³' }; }
      const a = pick([6, 9, 12, 15]), h = rnd(2, 8); return { th: 'Volumes', q: 'Calcule le volume d’une pyramide de base carrée de côté ' + a + ' cm et de hauteur ' + h + ' cm.', a: dfmt(a * a * h / 3) + ' cm³' }; },
    aire: () => { const t = rnd(0, 2); if (t === 0) { const b = rnd(3, 12), h = rnd(2, 10); return { th: 'Aires', q: 'Calcule l’aire d’un triangle de base ' + b + ' cm et de hauteur ' + h + ' cm.', a: dfmt(b * h / 2) + ' cm²' }; }
      if (t === 1) { const r = rnd(2, 10); return { th: 'Aires', q: 'Donne l’aire d’un disque de rayon ' + r + ' cm (valeur exacte).', a: r * r + 'π cm²' }; }
      const a = rnd(3, 12), b = rnd(3, 12); return { th: 'Aires', q: 'Calcule l’aire d’un rectangle de ' + a + ' cm sur ' + b + ' cm.', a: a * b + ' cm²' }; },
    angle: () => { const a = rnd(25, 80), b = rnd(25, 80); return { th: 'Angles', q: 'Dans un triangle, deux angles mesurent ' + a + '° et ' + b + '°. Combien mesure le troisième ?', a: (180 - a - b) + '°' }; },
    propor: () => { const a = rnd(2, 6), p = pick([1.5, 2, 2.5, 3, 4, 6]), k = rnd(2, 5); return { th: 'Proportionnalité', q: a + ' stylos coûtent ' + dfmt(a * p) + ' €. Combien coûtent ' + a * k + ' stylos ?', a: dfmt(a * p * k) + ' €' }; },
    pgcd: () => { const g = pick([2, 3, 4, 5, 6, 7]), a = g * pick([2, 3, 4, 5]), b = g * pick([3, 5, 7, 4]); const r = gcd(a, b); return { th: 'Arithmétique', q: 'Donne le PGCD de ' + a + ' et ' + b + '.', a: String(r) }; },
    premier: () => { const L = [27, 29, 31, 33, 39, 41, 49, 51, 53, 57, 59, 63, 67, 91, 97], n = pick(L), p = [2, 3, 5, 7, 11].find((d) => n % d === 0 && d < n); return { th: 'Arithmétique', q: 'Le nombre ' + n + ' est-il premier ?', a: p ? 'Non : divisible par ' + p : 'Oui' }; },
    decompo: () => { const n = pick([12, 18, 20, 24, 30, 36, 45, 60]); const f = []; let m = n; for (let d = 2; d <= m; d++) while (m % d === 0) { f.push(d); m /= d; } const c = {}; f.forEach((x) => { c[x] = (c[x] || 0) + 1; }); return { th: 'Arithmétique', q: 'Décompose ' + n + ' en produit de facteurs premiers.', a: Object.keys(c).map((k) => k + (c[k] > 1 ? '<sup>' + c[k] + '</sup>' : '')).join(' × ') }; },
    facteur: () => { const k = pick([2, 3, 4, 5, 6]), a = rnd(2, 7), b = rnd(2, 9); return { th: 'Calcul littéral', q: 'Factorise : ' + k * a + 'x + ' + k * b, a: k + '(' + rAff(a, b, 'x') + ')' }; },
    testEgal: () => { const x = rnd(-4, 5), a = rnd(2, 5), b = rndNZ(-6, 6), ok = Math.random() < 0.5; return { th: 'Équations', q: 'Le nombre ' + num(x) + ' est-il solution de ' + a + 'x ' + (b > 0 ? '+ ' + b : M + ' ' + (-b)) + ' = ' + num(a * x + b + (ok ? 0 : pick([-1, 1, 2]))) + ' ?', a: ok ? 'Oui' : 'Non' }; },
    ordre: () => { const L = shuffle([rnd(-9, -1), rnd(-5, 0), rnd(1, 9), rnd(-3, 6)]); const u = [...new Set(L)]; if (u.length < 4) return RIT.ordre(); return { th: 'Relatifs', q: 'Range dans l’ordre croissant : ' + u.map(num).join(' ; '), a: u.slice().sort((a, b) => a - b).map(num).join(' < ') }; },
    scientif: () => { const m = pick([3.5, 2.4, 6.2, 1.8, 7.5]), n = pick([3, 4, 5, 6]); return { th: 'Puissances', q: 'Écris en notation scientifique : ' + (m * Math.pow(10, n)).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' '), a: dfmt(m) + ' × 10<sup>' + n + '</sup>' }; }
  };
  const RIT_NIV = {
    '3e': ['fracMul', 'fracDiv', 'fracAdd', 'soldes', 'coef', 'pctTaux', 'prio', 'prioRel', 'devSimple', 'devDouble', 'facteur', 'equation', 'equation2', 'image', 'antecedent', 'vocFct', 'puiss10', 'scientif', 'racine', 'pyth', 'pythRec', 'thales', 'agrand', 'trigo', 'trigoCalc', 'proba', 'moyenne', 'mediane', 'vitesse', 'convers', 'volume', 'pgcd', 'premier', 'decompo', 'propor'],
    '4e': ['relatifs', 'prioRel', 'ordre', 'fracAdd', 'fracMul', 'pctDe', 'soldes', 'prio', 'reduire', 'devSimple', 'equation', 'testEgal', 'puiss', 'puiss10', 'racine', 'pyth', 'pythRec', 'moyenne', 'mediane', 'vitesse', 'convers', 'volume', 'aire', 'angle', 'propor', 'proba']
  };
  const RITUEL = {
    niveaux: Object.keys(RIT_NIV),
    // un tirage de n questions de thèmes différents (autant que possible)
    tirage: (niv, n) => { const ids = shuffle(RIT_NIV[niv].slice()), out = [], vus = new Set();
      for (const id of ids) { if (out.length >= n) break; const q = RIT[id](); if (vus.has(q.th)) continue; vus.add(q.th); out.push(Object.assign(q, { id })); }
      for (const id of ids) { if (out.length >= n) break; if (!out.some((x) => x.id === id)) out.push(Object.assign(RIT[id](), { id })); }
      return out; },
    une: (niv, evite) => { const ids = RIT_NIV[niv].filter((id) => !(evite || []).includes(id)); const id = pick(ids.length ? ids : RIT_NIV[niv]); return Object.assign(RIT[id](), { id }); }
  };
  g.RITUEL = RITUEL;

  g.THEMES = THEMES;
  g.MATHS = { Q, gcd, fracQ, num, M, cle, lettresHTML };
})(typeof window !== 'undefined' ? window : globalThis);
