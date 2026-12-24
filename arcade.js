/* © 2026 Maths DR (Grands Carreaux), collège Louis-Aragon. Tous droits réservés : copie, modification et rediffusion interdites sans autorisation écrite. */
/* =====================================================================
   SALLE D'ARCADE : 4 mini-jeux de calcul mental (Pluie de nombres, Course des Carreaux, Tir sur cible, Grand Saut)
   Les questions dépendent du niveau de l'élève. 1 partie = 1 jeton (les jetons sont gérés par app.js).
   ===================================================================== */
(function () {
  'use strict';
  const M = '−';
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (L) => L[Math.floor(Math.random() * L.length)];
  const shuffle = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const nb = (x) => { const s = String(Math.round(x * 1000) / 1000).replace('.', ','); return x < 0 ? M + s.slice(1) : s; };
  const P = (x) => (x < 0 ? '(' + nb(x) + ')' : nb(x));
  const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
  const fr = (n, d) => { const g = pgcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? nb(n) : (n < 0 ? M : '') + Math.abs(n) + '/' + d; };
  // une question : { q, r, f: [3 mauvaises réponses] } ; les mauvaises réponses sont proches de la bonne
  const proches = (r, autres) => { const S = new Set([nb(r)]), f = []; shuffle(autres.slice()).forEach((x) => { const s = typeof x === 'string' ? x : nb(x); if (!S.has(s) && f.length < 3) { S.add(s); f.push(s); } });
    let k = 1; while (f.length < 3) { const s = nb(r + (k % 2 ? k : -k)); if (!S.has(s)) { S.add(s); f.push(s); } k++; } return f; };
  const Qn = (q, r, autres) => ({ q, r: nb(r), f: proches(r, autres) });
  const GEN = {
    tables: () => { const a = rnd(2, 10), b = rnd(2, 10); return Qn(a + ' × ' + b, a * b, [a * b + a, a * b - b, (a + 1) * b, a * (b - 1), a + b]); },
    addition: () => { const a = rnd(12, 89), b = rnd(11, 59); return Qn(a + ' + ' + b, a + b, [a + b + 10, a + b - 10, a + b + 1, a + b - 1]); },
    soustraction: () => { const a = rnd(40, 99), b = rnd(11, a - 5); return Qn(a + ' ' + M + ' ' + b, a - b, [a - b + 10, a - b - 10, a - b + 2, a + b]); },
    dix: () => { const x = rnd(11, 99) / 10, k = pick([10, 100]); return Qn(nb(x) + ' × ' + k, x * k, [x * k / 10, x * k * 10, x + k]); },
    complement: () => { const a = rnd(11, 89); return Qn(a + ' + … = 100', 100 - a, [110 - a, 90 - a, 100 - a + 1]); },
    moitie: () => { const a = 2 * rnd(6, 49); return Qn('La moitié de ' + a, a / 2, [a / 2 + 1, a / 2 - 1, a * 2, a / 4]); },
    fracQte: () => { const d = pick([2, 3, 4, 5, 10]), n = rnd(1, d - 1), q = d * rnd(2, 10); return Qn(fr(n, d) + ' de ' + q, n * q / d, [q / d, n * q, (n + 1) * q / d, q - n]); },
    relAdd: () => { const a = rnd(-12, 12), b = rnd(-12, 12); return Qn(nb(a) + ' + ' + P(b), a + b, [a - b, -(a + b), a + b + 2, Math.abs(a) + Math.abs(b)]); },
    priorites: () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return Qn(a + ' + ' + b + ' × ' + c, a + b * c, [(a + b) * c, a * b + c, a + b + c]); },
    pourcent: () => { const t = pick([10, 25, 50, 20, 75]), q = pick([20, 40, 60, 80, 120, 200]); return Qn(t + ' % de ' + q, t * q / 100, [q / t, t * q / 10, q - t * q / 100, t].filter((x) => x > 0)); },
    relMul: () => { const a = rnd(-9, 9) || 2, b = rnd(-9, 9) || -3; return Qn(P(a) + ' × ' + P(b), a * b, [-a * b, a + b, a * b + a, -(a + b)]); },
    puissance: () => { const b = pick([2, 3, 10]), e = b === 10 ? rnd(2, 5) : b === 2 ? rnd(2, 6) : rnd(2, 4); return Qn(b + (e === 2 ? '²' : e === 3 ? '³' : '^' + e), Math.pow(b, e), [b * e, Math.pow(b, e - 1), Math.pow(b, e + 1), b + e]); },
    equation: () => { const a = rnd(2, 9), x = rnd(-6, 9), b = rnd(-9, 9); return { q: a + 'x ' + (b < 0 ? M + ' ' + -b : '+ ' + b) + ' = ' + nb(a * x + b) + '\nx = ?', libre: true, r: nb(x), f: proches(x, [x + 1, -x, x - 1, (a * x + b) / a, a * x]) }; },
    equationF: () => { const a = rnd(2, 5), x = rnd(-3, 8), b = rnd(-6, 8), c = a * x + b; return { q: a + 'x ' + (b < 0 ? M + ' ' + -b : '+ ' + b) + ' = ' + nb(c) + '\nx = ?', libre: true, r: nb(x), f: proches(x, [x + 1, x - 1, -x, x + 2]) }; },
    fracAdd: () => { const d = pick([3, 4, 5, 6, 7, 8]), a = rnd(1, d - 1), b = rnd(1, d - 1); return { q: a + '/' + d + ' + ' + b + '/' + d, r: fr(a + b, d), f: shuffle([fr(a + b, 2 * d), fr(a * b, d), fr(a + b + 1, d), (a + b) + '/' + (d + d)]).filter((x, i, L) => x !== fr(a + b, d) && L.indexOf(x) === i).slice(0, 3) }; },
    racine: () => { const a = rnd(2, 12); return Qn('√' + a * a, a, [a * a / 2, a + 1, a - 1, 2 * a]); },
    image: () => { const a = rnd(2, 5), b = rnd(-6, 6), x = rnd(-4, 5), r = a * x + b; return { q: 'f(x) = ' + a + 'x ' + (b < 0 ? M + ' ' + -b : '+ ' + b) + '\nf(' + nb(x) + ') = ?', libre: true, r: nb(r), f: proches(r, [a * x - b, a + x + b, a * (x + b), -r]) }; },
    imageF: () => { const a = rnd(2, 4), b = rnd(-4, 5), x = rnd(-3, 4), r = a * x + b; return { q: 'f(x) = ' + a + 'x ' + (b < 0 ? M + ' ' + -b : '+ ' + b) + '\nf(' + nb(x) + ') = ?', libre: true, r: nb(r), f: proches(r, [a * x - b, r + 1, r - 1, -r, a + x + b]) }; },
    carre: () => { const a = rnd(-10, 12); return Qn(P(a) + '²', a * a, [2 * a, -a * a, a * a + 1, a + 2]); }
  };
  const PAR_NIVEAU = {
    '6e': ['tables', 'tables', 'addition', 'soustraction', 'dix', 'complement', 'moitie', 'fracQte'],
    '5e': ['tables', 'addition', 'soustraction', 'relAdd', 'relAdd', 'priorites', 'pourcent', 'fracQte'],
    '4e': ['tables', 'relAdd', 'relMul', 'relMul', 'puissance', 'priorites', 'pourcent', 'fracAdd', 'equationF'],
    '3e': ['relAdd', 'relMul', 'relMul', 'carre', 'racine', 'puissance', 'pourcent', 'priorites', 'fracQte', 'fracAdd', 'equationF', 'imageF']
  };
  const texteQ = (q) => (q.libre ? q.q : q.q + ' = ?');
  function question(niv) {
    for (let k = 0; k < 20; k++) { const q = GEN[pick(PAR_NIVEAU[niv] || PAR_NIVEAU['6e'])](); if (q.f.length === 3 && !q.f.includes(q.r)) return q; }
    return GEN.tables();
  }

  // --- sons courts (désactivables) ---
  let AC = null;
  function son(type, ctx) {
    if (!ctx.sons()) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      const F = { ok: [660, 990], ko: [220, 140], fin: [520, 260], saut: [440, 880] }[type] || [440, 440];
      o.type = type === 'ko' ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(F[0], t); o.frequency.exponentialRampToValueAtTime(F[1], t + 0.15);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.25); } catch (e) { /* pas de son */ }
  }

  const JEUX = [
    { id: 'pluie', nom: 'Pluie de nombres', c: '#4cc9f0', txt: 'Attrape les bons résultats qui tombent !', ico: '<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="14" cy="10" r="7" fill="none" stroke="#4cc9f0" stroke-width="3"/><circle cx="30" cy="20" r="7" fill="none" stroke="#f72585" stroke-width="3"/><path d="M8 36h28l-4 6H12z" fill="#b5e48c"/></svg>', rec: (r) => '🏆 Ton record : ' + r + ' points', mieux: (a, b) => a > b },
    { id: 'course', nom: 'La Course des Carreaux', c: '#f72585', txt: 'Réponds vite pour battre ton fantôme.', ico: '<span style="font-size:30px">🏎️</span>', rec: (r) => '🏆 Meilleur temps : ' + nb(r) + ' s', mieux: (a, b) => a < b },
    { id: 'tir', nom: 'Tir sur cible', c: '#b5e48c', txt: 'Touche la cible qui porte le bon résultat.', ico: '<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="#b5e48c" stroke-width="3"/><circle cx="22" cy="22" r="10" fill="none" stroke="#f72585" stroke-width="3"/><circle cx="22" cy="22" r="3" fill="#ffd60a"/></svg>', rec: (r) => '🎯 Ton record : ' + r + ' points', mieux: (a, b) => a > b },
    { id: 'saut', nom: 'Le Grand Saut', c: '#ffd60a', txt: 'Saute sur la bonne plateforme pour grimper.', ico: '<span style="font-size:30px">🧗</span>', rec: (r) => '⬆️ Record : étage ' + r, mieux: (a, b) => a > b }
  ];

  /* ---------- la salle ---------- */
  function vueSalle(app, ctx) {
    const j = ctx.jetons();
    app.innerHTML = '<div class="arcade-page"><div class="arc-haut"><a class="arc-retour" href="#">← Accueil</a><button class="arc-son" id="arc-son" type="button">' + (ctx.sons() ? '🔊' : '🔇') + '</button></div>' +
      '<h1 class="titre-neon">SALLE D’ARCADE</h1><p class="sous-neon">🪙 <b>' + j + '</b> jeton' + (j > 1 ? 's' : '') + ' · 1 partie = 1 jeton</p>' +
      '<p class="arc-aide">Tu gagnes 2 jetons par jour de connexion et 1 jeton par série tentée (exercices ou mission de l’Expédition).</p>' +
      JEUX.map((g) => { const r = ctx.record(g.id); return '<button class="borne" style="--c:' + g.c + '" data-jeu="' + g.id + '"><span class="ico">' + g.ico + '</span><span class="borne-txt"><b>' + g.nom + '</b><small>' + g.txt + '</small><span class="rec">' + (r != null ? g.rec(r) : 'Pas encore de record') + '</span></span></button>'; }).join('') +
      '<p class="arc-niv">Questions de calcul mental de <b>' + ctx.niveau + '</b></p></div>';
    app.querySelector('#arc-son').onclick = () => { ctx.setSons(!ctx.sons()); vueSalle(app, ctx); };
    app.querySelectorAll('[data-jeu]').forEach((b) => b.onclick = () => { location.hash = 'arcade-' + b.dataset.jeu; });
  }

  /* ---------- cadre commun d'un jeu ---------- */
  let stop = null;
  function lancer(app, id, ctx) {
    const g = JEUX.find((x) => x.id === id); if (!g) { location.hash = 'arcade'; return; }
    if (stop) stop();
    app.innerHTML = '<div class="arcade-page arc-jeu-page"><div class="arc-haut"><a class="arc-retour" href="#arcade">← Salle d’arcade</a><span class="arc-titre-jeu" style="color:' + g.c + '">' + g.nom + '</span></div>' +
      '<div class="arc-ecran" id="arc-ecran"><div class="arc-intro"><div class="arc-intro-ico">' + g.ico + '</div><h2 style="color:' + g.c + '">' + g.nom + '</h2><p>' + REGLES[id] + '</p>' +
      (ctx.record(id) != null ? '<p class="rec">' + g.rec(ctx.record(id)) + '</p>' : '') +
      (ctx.jetons() > 0 ? '<button class="arc-go" id="arc-go" style="--c:' + g.c + '">Press start · 🪙 1</button>' : '<p class="arc-pas">Tu n’as plus de jeton. Fais une mission de l’Expédition ou une série d’exercices pour en gagner un !</p><a class="arc-go" href="#exp" style="--c:' + g.c + '">Aller à l’Expédition</a><a class="arc-lien" href="#">ou aux exercices</a>') +
      '<p class="arc-solde">Il te reste 🪙 ' + ctx.jetons() + ' jeton' + (ctx.jetons() > 1 ? 's' : '') + '</p></div></div></div>';
    const go = app.querySelector('#arc-go');
    if (go) go.onclick = () => { if (!ctx.payer(id)) return lancer(app, id, ctx); const E = app.querySelector('#arc-ecran'); E.innerHTML = ''; stop = MOTEURS[id](E, ctx, (score) => fin(app, g, ctx, score)); };
  }
  const REGLES = {
    pluie: 'Un calcul s’affiche en haut. Déplace le panier (doigt, souris ou flèches ← →) pour attraper la bulle qui porte le bon résultat. Attention aux mauvaises bulles : tu as 3 vies.',
    course: 'Réponds à 12 calculs le plus vite possible. Chaque bonne réponse fait avancer ta voiture ; une erreur coûte 3 secondes. Bats le fantôme de ton record !',
    tir: 'Tu as 45 secondes. Touche la cible qui porte le bon résultat. +10 points par bonne cible, −5 par erreur.',
    saut: 'Saute sur la plateforme qui porte le bon résultat pour monter d’un étage. Le temps est compté, et il raccourcit à chaque étage !'
  };
  function fin(app, g, ctx, score) {
    stop = null; son('fin', ctx);
    const avant = ctx.record(g.id), nouveau = avant == null || g.mieux(score, avant);
    if (nouveau) ctx.setRecord(g.id, score);
    const E = app.querySelector('#arc-ecran'); if (!E) return;
    E.insertAdjacentHTML('beforeend', '<div class="arc-fin"><h2>' + (nouveau ? '🏆 New record !' : 'Game over') + '</h2><span class="arc-score-l">Score</span><p class="arc-score">' + (g.id === 'course' ? nb(score) + ' s' : g.id === 'saut' ? 'Étage ' + score : score + ' points') + '</p>' +
      (avant != null && !nouveau ? '<p>' + g.rec(avant) + '</p>' : '') +
      (ctx.jetons() > 0 ? '<button class="arc-go" id="arc-encore" style="--c:' + g.c + '">Continuer ? · 🪙 1</button>' : '<p class="arc-pas">Plus de jeton : fais une mission de l’Expédition ou une série d’exercices pour en gagner un !</p><a class="arc-go" href="#exp" style="--c:' + g.c + '">Aller à l’Expédition</a>') +
      '<a class="arc-lien" href="#arcade">Retour à la salle</a></div>');
    const enc = E.querySelector('#arc-encore'); if (enc) enc.onclick = () => { if (!ctx.payer(g.id)) return; E.innerHTML = ''; stop = MOTEURS[g.id](E, ctx, (s) => fin(app, g, ctx, s)); };
  }
  const hud = (E, html) => { let h = E.querySelector('.hud'); if (!h) { h = document.createElement('div'); h.className = 'hud'; E.appendChild(h); } h.innerHTML = html; };
  const boucle = (f) => { let on = true, t0 = performance.now(); const tick = (t) => { if (!on) return; const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; f(dt); if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); return () => { on = false; }; };

  /* ---------- 1. Pluie de nombres ---------- */
  function pluie(E, ctx, finir) {
    let vies = 3, score = 0, combo = 1, v = 70, Qc, bulles = [], fini = false;
    E.insertAdjacentHTML('beforeend', '<div class="calcul" id="calc"></div><div class="zone-pluie" id="zp"><div class="panier" id="panier"></div></div><div class="arc-commandes"><button data-d="-1">◀</button><span>glisse le doigt</span><button data-d="1">▶</button></div>');
    const zp = E.querySelector('#zp'), pan = E.querySelector('#panier'), W = () => zp.clientWidth, H = () => zp.clientHeight;
    let px = W() / 2, dir = 0;
    const majHud = () => hud(E, '<span>' + '❤️'.repeat(vies) + '<span class="off">' + '🖤'.repeat(3 - vies) + '</span></span><span class="combo">' + (combo > 1 ? 'COMBO ×' + combo : '') + '</span><span class="sc">' + score + '</span>');
    const nouvelle = () => { bulles.forEach((b) => b.el.remove()); bulles = []; Qc = question(ctx.niveau); E.querySelector('#calc').textContent = texteQ(Qc);
      const vals = shuffle([Qc.r].concat(Qc.f)), cols = ['#4cc9f0', '#f72585', '#ffd60a', '#9d4edd'], w = W();
      vals.forEach((val, i) => { const el = document.createElement('div'); el.className = 'bulle'; el.style.setProperty('--c', cols[i]); el.textContent = val; zp.appendChild(el);
        bulles.push({ el, val, x: 34 + (w - 68) * (i + 0.5) / 4 + rnd(-12, 12), y: -40 - rnd(0, 140) - i * 30 }); }); };
    const pointer = (e) => { const r = zp.getBoundingClientRect(); px = Math.max(40, Math.min(W() - 40, (e.touches ? e.touches[0].clientX : e.clientX) - r.left)); };
    zp.addEventListener('pointermove', pointer); zp.addEventListener('pointerdown', pointer); zp.addEventListener('touchmove', (e) => { e.preventDefault(); pointer(e); }, { passive: false });
    E.querySelectorAll('[data-d]').forEach((b) => { b.onpointerdown = () => { dir = +b.dataset.d; }; b.onpointerup = b.onpointerleave = () => { dir = 0; }; });
    const kd = (e) => { if (e.key === 'ArrowLeft') dir = -1; if (e.key === 'ArrowRight') dir = 1; }, ku = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir = 0; };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    const flotte = (txt, x, y, c) => { const el = document.createElement('div'); el.className = 'plus'; el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;color:' + c; el.textContent = txt; zp.appendChild(el); setTimeout(() => el.remove(), 700); };
    majHud(); nouvelle();
    const arret = boucle((dt) => {
      if (fini) return;
      px = Math.max(40, Math.min(W() - 40, px + dir * 320 * dt)); pan.style.left = (px - 48) + 'px';
      const yPan = H() - 40;
      for (const b of bulles.slice()) {
        b.y += v * dt; b.el.style.transform = 'translate(' + (b.x - 31) + 'px,' + (b.y - 31) + 'px)';
        if (b.y > yPan - 20 && b.y < yPan + 10 && Math.abs(b.x - px) < 58) {
          if (b.val === Qc.r) { score += 10 * combo; flotte('+' + 10 * combo, b.x - 20, yPan - 60, '#b5e48c'); combo = Math.min(combo + 1, 5); v += 6; son('ok', ctx); majHud(); nouvelle(); return; }
          vies--; combo = 1; son('ko', ctx); flotte('✗', b.x - 8, yPan - 60, '#f72585'); b.el.remove(); bulles.splice(bulles.indexOf(b), 1); majHud();
          if (vies <= 0) { fini = true; return finir(score); }
        } else if (b.y > H() + 30) {
          if (b.val === Qc.r) { vies--; combo = 1; son('ko', ctx); flotte('Raté ! ' + Qc.r, 20, yPan - 80, '#f72585'); majHud(); if (vies <= 0) { fini = true; return finir(score); } nouvelle(); return; }
          b.el.remove(); bulles.splice(bulles.indexOf(b), 1);
        }
      }
    });
    return () => { arret(); fini = true; document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  }

  /* ---------- 2. La Course des Carreaux ---------- */
  function course(E, ctx, finir) {
    const N = 12, best = ctx.record('course');
    let bons = 0, t = 0, penal = 0, bloque = 0, Qc, fini = false;
    E.insertAdjacentHTML('beforeend', '<div class="piste" id="piste"><div class="voie" style="top:33%"></div><div class="voie" style="top:66%"></div><div class="arrivee"></div>' +
      (best ? '<div class="vehicule fantome" id="fant" style="top:8%">🏎️</div><div class="nom-v" style="top:2%">Ton record</div>' : '') +
      '<div class="vehicule" id="moi" style="top:41%">🏎️</div><div class="nom-v moi" style="top:36%">Toi</div></div><div class="qcourse"><div class="q" id="qc"></div><div class="choix" id="ch"></div></div>');
    const piste = E.querySelector('#piste'), moi = E.querySelector('#moi'), fant = E.querySelector('#fant'), L = () => piste.clientWidth - 70;
    const majHud = () => hud(E, '<span>⏱ ' + nb(Math.floor((t + penal) * 10) / 10) + ' s</span><span class="combo">' + bons + ' / ' + N + '</span><span class="sc">' + (penal ? '+' + penal + ' s' : '') + '</span>');
    const cols = ['#4cc9f0', '#f72585', '#ffd60a', '#b5e48c'];
    const nouvelle = () => { Qc = question(ctx.niveau); E.querySelector('#qc').textContent = texteQ(Qc);
      E.querySelector('#ch').innerHTML = shuffle([Qc.r].concat(Qc.f)).map((x, i) => '<button style="--c:' + cols[i] + '" data-v="' + x + '">' + x + '</button>').join(''); };
    E.querySelector('#ch').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b || fini || bloque > 0) return;
      if (b.dataset.v === Qc.r) { bons++; son('ok', ctx); if (bons >= N) { fini = true; majHud(); moi.style.left = L() + 'px'; return setTimeout(() => finir(Math.round((t + penal) * 10) / 10), 400); } nouvelle(); }
      else { penal += 3; bloque = 0.6; son('ko', ctx); b.classList.add('faux'); moi.classList.add('secoue'); setTimeout(() => moi.classList.remove('secoue'), 400); } majHud(); });
    nouvelle(); majHud();
    const arret = boucle((dt) => { if (fini) return; t += dt; bloque = Math.max(0, bloque - dt); moi.style.left = (bons / N * L()) + 'px'; if (fant) fant.style.left = Math.min(1, (t + penal) / best) * L() + 'px'; if (Math.floor(t * 10) % 3 === 0) majHud(); });
    return () => { arret(); fini = true; };
  }

  /* ---------- 3. Tir sur cible ---------- */
  function tir(E, ctx, finir) {
    let temps = 45, score = 0, tirs = 0, touches = 0, Qc, cibles = [], fini = false;
    E.insertAdjacentHTML('beforeend', '<div class="calcul" id="calc"></div><div class="zone-tir" id="zt"></div>');
    const zt = E.querySelector('#zt'), W = () => zt.clientWidth, cols = ['#4cc9f0', '#f72585', '#ffd60a', '#b5e48c'];
    const majHud = () => hud(E, '<span>⏱ ' + Math.ceil(temps) + ' s</span><span class="combo">🎯 ' + (tirs ? Math.round(touches / tirs * 100) : 100) + ' %</span><span class="sc">' + score + '</span>');
    const nouvelle = () => { cibles.forEach((c) => c.el.remove()); cibles = []; Qc = question(ctx.niveau); E.querySelector('#calc').textContent = texteQ(Qc);
      shuffle([Qc.r].concat(Qc.f)).forEach((val, i) => { const el = document.createElement('button'); el.className = 'cible'; el.style.setProperty('--c', cols[i]); el.innerHTML = '<span>' + val + '</span>'; zt.appendChild(el);
        const c = { el, val, x: rnd(40, Math.max(60, W() - 40)), y: 40 + i * 76, vx: (Math.random() < 0.5 ? -1 : 1) * rnd(50, 90 + score / 3) }; cibles.push(c);
        el.onclick = () => { if (fini) return; tirs++; if (val === Qc.r) { touches++; score += 10; son('ok', ctx); el.classList.add('touche'); setTimeout(nouvelle, 180); } else { score = Math.max(0, score - 5); son('ko', ctx); el.classList.add('rate'); setTimeout(() => el.classList.remove('rate'), 300); } majHud(); }; }); };
    nouvelle(); majHud();
    const arret = boucle((dt) => { if (fini) return; temps -= dt; if (temps <= 0) { fini = true; majHud(); return finir(score); }
      cibles.forEach((c) => { c.x += c.vx * dt; if (c.x < 38 || c.x > W() - 38) { c.vx = -c.vx; c.x = Math.max(38, Math.min(W() - 38, c.x)); } c.el.style.transform = 'translate(' + (c.x - 34) + 'px,' + c.y + 'px)'; });
      if (Math.floor(temps * 10) % 5 === 0) majHud(); });
    return () => { arret(); fini = true; };
  }

  /* ---------- 4. Le Grand Saut ---------- */
  function saut(E, ctx, finir) {
    let etage = 0, limite = 9, reste = 9, Qc, fini = false;
    E.insertAdjacentHTML('beforeend', '<div class="calcul" id="calc"></div><div class="tour" id="tour"><div class="plateformes" id="pl"></div><div class="grimpeur" id="gr">🧗</div><div class="sol-tour"></div></div><div class="jauge"><i id="jauge"></i></div>');
    const pl = E.querySelector('#pl'), gr = E.querySelector('#gr'), jauge = E.querySelector('#jauge'), cols = ['#4cc9f0', '#f72585', '#ffd60a'];
    const majHud = () => hud(E, '<span>⬆️ Étage ' + etage + '</span><span class="combo"></span><span class="sc">⏱ ' + Math.ceil(reste) + ' s</span>');
    const nouvelle = () => { Qc = question(ctx.niveau); E.querySelector('#calc').textContent = texteQ(Qc);
      const vals = shuffle([Qc.r].concat(Qc.f.slice(0, 2)));
      pl.innerHTML = vals.map((x, i) => '<button class="plateforme" style="--c:' + cols[i] + '" data-v="' + x + '">' + x + '</button>').join(''); reste = limite; };
    pl.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b || fini) return;
      if (b.dataset.v === Qc.r) { etage++; limite = Math.max(3, limite - 0.35); son('saut', ctx); gr.classList.remove('saute'); void gr.offsetWidth; gr.classList.add('saute'); nouvelle(); majHud(); }
      else { fini = true; son('ko', ctx); b.classList.add('faux'); gr.classList.add('tombe'); setTimeout(() => finir(etage), 700); } });
    nouvelle(); majHud();
    const arret = boucle((dt) => { if (fini) return; reste -= dt; jauge.style.width = Math.max(0, reste / limite * 100) + '%'; if (reste <= 0) { fini = true; gr.classList.add('tombe'); son('ko', ctx); setTimeout(() => finir(etage), 700); return; } if (Math.floor(reste * 10) % 5 === 0) majHud(); });
    return () => { arret(); fini = true; };
  }

  const MOTEURS = { pluie, course, tir, saut };
  window.ARCADE = { JEUX, vueSalle, lancer, question, arreter: () => { if (stop) { stop(); stop = null; } } };
})();
