/* © 2026 Maths DR (Grands Carreaux), collège Louis-Aragon. Tous droits réservés : copie, modification et rediffusion interdites sans autorisation écrite. */
/* Grands Carreaux — moteur du site (portail, séries d'exercices, espace professeur). */
(function () {
  'use strict';

  const C = Object.assign({ nomSite: 'Grands Carreaux', urlScript: '', classes: [], nbQuestions: 10 }, window.CONFIG || {});
  const THEMES = window.THEMES;
  const { Q, gcd, fracQ, M, cle } = window.MATHS;
  const NIVEAUX = ['6e', '5e', '4e', '3e'];
  /* Les grands domaines du programme. « sous » : les chapitres (champ domaine des exerciseurs dans themes.js) rangés dans ce domaine.
     « niveaux » : si présent, le domaine n'apparaît que pour ces niveaux. */
  const ICO = {
    nombres: '<path d="M3 8h9M7.5 3.5v9M15 16l6 6M21 16l-6 6"/>',
    geometrie: '<path d="M4 21V4l17 17z"/><path d="M4 16h5v5"/>',
    grandeurs: '<circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M10 2h4"/>',
    donnees: '<path d="M3 21h18"/><path d="M5 21v-6h3.5v6M10.5 21V9H14v12M16 21V4h3.5v17"/>',
    algo: '<path d="M4 7h6l1.5 2H20v4H11.5L10 15H4z"/><path d="M4 18h9"/>',
    automatismes: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
    automatismes4: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>'
  };
  const DOMAINES = [
    { id: 'nombres', nom: 'Nombres et calculs', c: '#3a5bd9', forme: '50%', sous: ['Nombres entiers et décimaux', 'Opérations', 'Nombres relatifs', 'Fractions', 'Carrés et racines carrées', 'Calcul littéral', 'Arithmétique'] },
    { id: 'geometrie', nom: 'Espace et géométrie', c: '#14866d', forme: '0', sous: ['Géométrie'] },
    { id: 'grandeurs', nom: 'Grandeurs et mesures', c: '#e8590c', forme: '30%', sous: [] },
    { id: 'donnees', nom: 'Données et fonctions', c: '#8338ec', forme: '12%', sous: ['Proportionnalité', 'Fonctions', 'Statistiques', 'Probabilités'] },
    { id: 'algo', nom: 'Algorithmique', c: '#d6336c', forme: '40% 0', sous: ['Scratch'] },
    { id: 'automatismes', nom: 'Automatismes du brevet', c: '#c98a00', forme: '50% 0', sous: ['Automatismes'], niveaux: ['3e'] },
    { id: 'automatismes4', nom: 'Automatismes de 4e', c: '#c98a00', forme: '50% 0', sous: ['Automatismes de 4e'], niveaux: ['4e'] }
  ];
  /* ---------- Brevet blanc (3e) : épreuves, planning et bonus, définis dans themes.js ---------- */
  const BB = window.BREVET_BLANC || null;
  const themeParId = (id) => THEMES.find((t) => t.id === id) || (BB && BB.themes.concat(BB.revisions).find((t) => t.id === id)) || (window.EXPEDITION && window.EXPEDITION.themes.find((t) => t.id === id)) || null;
  const nomTheme = (id) => (id === 'chrono' ? '5 minutes chrono' : BB && id === BB.bonus.id ? BB.bonus.titre : /^bonus-exp-/.test(id) ? 'Bonus expédition' : (themeParId(id) || {}).titre || id);
  const domaineDe = (t) => DOMAINES.find((d) => d.nom === t.domaine || d.sous.includes(t.domaine)) || DOMAINES[0];
  const icone = (id) => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICO[id] + '</svg>';
  const styleDom = (d) => 'style="--c:' + d.c + ';--forme:' + d.forme + '"';
  /* ---------- XP : chaque niveau porte le nom d'un ou d'une mathématicienne ---------- */
  const RANGS = [
    { xp: 0, nom: 'Apprenti calculateur', txt: 'Tous les grands mathématiciens ont commencé ici : par des calculs, des erreurs et de l’entraînement.' },
    { xp: 150, nom: 'Hypatie', txt: 'Hypatie (vers 400, Alexandrie) est l’une des premières femmes mathématiciennes connues. Elle enseignait la géométrie et l’astronomie.' },
    { xp: 400, nom: 'Al-Khwârizmî', txt: 'Al-Khwârizmî (IXe siècle, Bagdad) : son nom a donné le mot « algorithme », et le titre de son livre le mot « algèbre ».' },
    { xp: 800, nom: 'Euclide', txt: 'Euclide (vers 300 av. J.-C.) a écrit Les Éléments, un livre de géométrie utilisé pendant plus de 2 000 ans.' },
    { xp: 1400, nom: 'Fibonacci', txt: 'Fibonacci (1202, Pise) a fait connaître en Europe les chiffres que nous utilisons, et le zéro.' },
    { xp: 2200, nom: 'Descartes', txt: 'René Descartes (1596-1650) a eu l’idée de repérer les points par des coordonnées : on parle de repère « cartésien ».' },
    { xp: 3200, nom: 'Sophie Germain', txt: 'Sophie Germain (1776-1831) étudiait en cachette et envoyait ses travaux sous un nom d’homme, « Monsieur Le Blanc ».' },
    { xp: 4500, nom: 'Euler', txt: 'Leonhard Euler (1707-1783) a inventé la notation f(x). Devenu aveugle, il continuait à faire d’énormes calculs de tête.' },
    { xp: 6000, nom: 'Emmy Noether', txt: 'Emmy Noether (1882-1935) a fondé l’algèbre moderne. Einstein la considérait comme un génie.' },
    { xp: 8000, nom: 'Ramanujan', txt: 'Srinivasa Ramanujan (1887-1920), autodidacte indien, voyait des propriétés dans tous les nombres : 1729 est devenu « le nombre de Ramanujan ».' }
  ];
  const COUL_RANG = ['#fb5607', '#3a5bd9', '#14866d', '#8338ec', '#d6336c', '#c98a00', '#0b7285', '#e8590c', '#5f3dc4', '#e63946'];
  const xpSerie = (score, total) => 10 * score + (score >= Math.ceil(0.8 * total) ? 20 : 0); // même calcul que le script Google
  const rangDe = (xp) => { let i = 0; while (i + 1 < RANGS.length && xp >= RANGS[i + 1].xp) i++; return i; };
  const cleMoi = (m) => (m.classe + '|' + m.prenom).toLowerCase();
  const jourLocal = (d) => { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  // XP des séries terminées mais pas encore envoyées (hors connexion) ; les scores du jeu ne comptent pas
  const xpEnAttente = (file, m) => file.filter((x) => x.themeId && cleMoi(x) === cleMoi(m)).reduce((a, x) => a + xpSerie(x.score, x.total), 0);
  const getProfil = (m) => store.get('xp:' + cleMoi(m), { xp: 0, jours: 0 });
  // Meilleurs scores : rangés par élève (une tablette peut servir à plusieurs élèves)
  const cleBest = (id, l) => 'best:' + idEleve() + ':' + id + ':' + l;
  const getBest = (id, l) => store.get(cleBest(id, l), null);
  const setBest = (id, l, v) => store.set(cleBest(id, l), v);

  /* ---------- Semaines validées : 3 séries dans la semaine (du lundi au dimanche) ---------- */
  // Lundis des semaines de vacances (zone A, 2026-2027) : elles ne cassent pas les semaines d'affilée. (Même liste dans le script Google.)
  const LUNDIS_VACANCES = ['2026-10-19', '2026-10-26', '2026-12-21', '2026-12-28', '2027-02-15', '2027-02-22', '2027-04-12', '2027-04-19',
    '2027-07-05', '2027-07-12', '2027-07-19', '2027-07-26', '2027-08-02', '2027-08-09', '2027-08-16', '2027-08-23', '2027-08-30'];
  const SERIES_SEMAINE = 3;
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const lundiDe = (d) => { d = new Date(d || Date.now()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
  const lundiAvant = (l) => { const d = new Date(l + 'T12:00:00'); do { d.setDate(d.getDate() - 7); } while (LUNDIS_VACANCES.includes(ymd(d))); return ymd(d); };
  function compterSemaine(sem, date) {
    const k = lundiDe(date);
    if (sem.k !== k) { sem.k = k; sem.n = 0; }
    sem.n++;
    if (sem.n === SERIES_SEMAINE) { sem.suite = sem.derV === lundiAvant(k) ? (sem.suite || 0) + 1 : 1; sem.derV = k; return true; }
    return false;
  }
  const semaineAffichee = (sem) => {
    const k = lundiDe(); sem = sem || {};
    return { n: sem.k === k ? sem.n || 0 : 0, suite: sem.derV === k || sem.derV === lundiAvant(k) ? sem.suite || 0 : 0 };
  };

  /* ---------- Récompenses : couleurs et motifs de l'avatar ---------- */
  const MOTIFS = [{ nom: 'Uni', niv: 1 }, { nom: 'Rayures', niv: 2 }, { nom: 'Pois', niv: 4 }, { nom: 'Étoiles', niv: 6 }, { nom: 'Damier', niv: 8 }, { nom: 'Cible', niv: 10 }];
  const getPrefs = (m) => (m ? store.get('prefs:' + cleMoi(m), {}) : {});
  // Choix valables (débloqués) pour un nombre d'XP donné
  function choixAvatar(xp, pr) {
    const r = rangDe(xp);
    const c = pr && pr.c != null && pr.c <= r ? pr.c : r;
    const m = pr && pr.m != null && MOTIFS[pr.m] && MOTIFS[pr.m].niv <= r + 1 ? pr.m : 0;
    return { r, c, m };
  }
  let numSvg = 0;
  function formeAvatar(n, cercle) {
    if (cercle) return { tag: 'circle', att: 'cx="24" cy="24" r="21"' };
    const pts = [];
    for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k + (n === 4 ? 0.5 : 0)) * 2 * Math.PI / n; pts.push((24 + 22 * Math.cos(a)).toFixed(1) + ',' + ((n === 3 ? 28 : 24) + 22 * Math.sin(a)).toFixed(1)); }
    return { tag: 'polygon', att: 'points="' + pts.join(' ') + '"' };
  }
  const MOTIF_SVG = [
    '',
    '<pattern id="P" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="8" fill="#fff"/></pattern>',
    '<pattern id="P" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="#fff"/></pattern>',
    '<pattern id="P" width="12" height="12" patternUnits="userSpaceOnUse"><polygon points="6,1.5 7.3,4.6 10.6,4.8 8,6.9 8.9,10.2 6,8.3 3.1,10.2 4,6.9 1.4,4.8 4.7,4.6" fill="#fff"/></pattern>',
    '<pattern id="P" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><rect x="5" y="5" width="5" height="5" fill="#fff"/></pattern>',
    ''
  ];
  // L'avatar gagne un côté à chaque niveau : triangle, carré, pentagone… jusqu'au cercle au dernier niveau. Couleur et motif au choix.
  function avatar(xp, prenom, pr, classe) {
    const { r, c, m } = choixAvatar(xp, pr), id = 'av' + (++numSvg), f = formeAvatar(r + 3, r === RANGS.length - 1);
    const forme = '<' + f.tag + ' ' + f.att + ' fill="' + COUL_RANG[c] + '"/>';
    let deco = '';
    if (m === 5) deco = '<g clip-path="url(#' + id + 'c)" fill="none" stroke="#fff" stroke-width="2.5" opacity=".4"><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="20"/></g>';
    else if (m) deco = '<g clip-path="url(#' + id + 'c)" opacity=".35"><rect width="48" height="48" fill="url(#' + id + 'p)"/></g>';
    const defs = m ? '<defs><clipPath id="' + id + 'c"><' + f.tag + ' ' + f.att + '/></clipPath>' + MOTIF_SVG[m].replace('id="P"', 'id="' + id + 'p"') + '</defs>' : '';
    return '<svg class="avatar' + (classe ? ' ' + classe : '') + '" viewBox="0 0 48 48" aria-hidden="true">' + defs + forme + deco +
      '<text x="24" y="' + (r ? 31 : 36) + '" text-anchor="middle">' + esc((prenom || '?').charAt(0).toUpperCase()) + '</text></svg>';
  }
  // Une demande à envoyer au tableur, dans la même file d'attente que les résultats (hors connexion : envoyée plus tard)
  function envoyerEtat(obj) {
    const moi = getMoi(); if (!C.urlScript || !moi) return;
    const file = store.get('file', []);
    file.push(Object.assign({ action: 'etat', id: uid(), prenom: moi.prenom, classe: moi.classe }, obj));
    store.set('file', file); envoyer();
  }
  // Progression reçue du tableur : on la fusionne avec ce que l'appareil sait déjà (séries pas encore envoyées comprises)
  function appliquerProfil(m, srv, file) {
    const k = 'xp:' + cleMoi(m), loc = store.get(k, {}), auj = jourLocal();
    const attente = file.filter((x) => x.themeId && cleMoi(x) === cleMoi(m));
    const sem = { k: lundiDe(), n: (srv.sem ? srv.sem.n : 0), suite: srv.sem ? srv.sem.suite : 0 };
    sem.derV = sem.suite ? (sem.n >= SERIES_SEMAINE ? sem.k : lundiAvant(sem.k)) : '';
    attente.forEach((x) => { if (lundiDe(x.date) === sem.k) compterSemaine(sem, x.date); });
    store.set(k, { xp: srv.xp + xpEnAttente(file, m), jours: Math.max(srv.jours || 0, loc.d === auj ? loc.jours || 0 : 0), d: loc.d, sem });
    if (cleMoi(m) !== idEleve()) return; // le reste ne concerne que l'élève connecté sur cet appareil
    Object.keys(srv.best || {}).forEach((b) => {
      const i = b.lastIndexOf(':'), id = b.slice(0, i), l = +b.slice(i + 1), v = srv.best[b], cur = getBest(id, l);
      if (!cur || v[0] / v[1] > cur.s / cur.t) setBest(id, l, { s: v[0], t: v[1] });
    });
    if (srv.av || srv.comp) {
      const pr = getPrefs(m);
      if (srv.av) { pr.c = srv.av.c; pr.m = srv.av.m; }
      if (srv.comp) pr.comp = srv.comp;
      store.set('prefs:' + cleMoi(m), pr);
    }
    const ck = cleMoi(m);
    if (srv.tb) { const loc = store.get('tb:' + ck, {}), sale = store.get('tbSale:' + ck, {}); Object.keys(srv.tb).forEach((k) => { if (!sale[k]) loc[k] = srv.tb[k]; }); store.set('tb:' + ck, loc); }
    if (srv.jd) { const loc = store.get('jd:' + ck, {}); Object.keys(srv.jd).forEach((k) => { const d = srv.jd[k] && srv.jd[k].d; if (d && (!loc[k] || loc[k].d < d)) loc[k] = { d }; }); store.set('jd:' + ck, loc); }
    if (Array.isArray(srv.st)) { const loc = store.get('st:' + ck, []); srv.st.forEach((x) => { if (!loc.includes(x)) loc.push(x); }); store.set('st:' + ck, loc); }
    if (srv.cf && srv.cf > store.get('cf:' + ck, '')) store.set('cf:' + ck, srv.cf);
    if (srv.dv) { const loc = store.get('dv:' + ck, {}); Object.keys(srv.dv).forEach((id) => { const v = srv.dv[id]; if (!loc[id] || v[0] / v[1] > loc[id][0] / loc[id][1]) loc[id] = v; }); store.set('dv:' + ck, loc); }
    if (srv.jt) { store.set('jtSrv:' + ck, srv.jt); if (srv.jt.der !== jourISO()) setTimeout(jetonConnexion, 0); }
    if (srv.qj && srv.qj.der) { const loc = store.get('serieJ:' + ck, null); if (!loc || !loc.der || srv.qj.der >= loc.der) store.set('serieJ:' + ck, Object.assign({ n: 0, der: '', jours: [], record: 0 }, srv.qj, { record: Math.max(srv.qj.record || 0, (loc && loc.record) || 0) })); }
    if (Array.isArray(srv.er) && srv.er.length) { const L = store.get('erreurs:' + ck, []); let ajout = false;
      srv.er.forEach((e) => { if (e && e.q && e.q.enonce && !L.some((x) => x.id === e.id || x.q.enonce === e.q.enonce)) { L.push(e); ajout = true; } });
      if (ajout) { while (L.length > 30) L.shift(); store.set('erreurs:' + ck, L); } }
    if (srv.ar) Object.keys(srv.ar).forEach((id) => { const k = 'arcade:' + ck + ':' + id, v = srv.ar[id], cur = store.get(k, null); if (cur == null || (id === 'course' ? v < cur : v > cur)) store.set(k, v); });
  }
  function htmlXP(p) {
    const r = rangDe(p.xp), suiv = RANGS[r + 1];
    const pct = suiv ? Math.round(100 * (p.xp - RANGS[r].xp) / (suiv.xp - RANGS[r].xp)) : 100;
    return '<div class="xp"><button class="rang" aria-expanded="false">Niveau ' + (r + 1) + ' · <b>' + esc(RANGS[r].nom) + '</b> <span aria-hidden="true">ⓘ</span></button>' +
      (p.jours >= 1 ? '<span class="flamme" title="Jours d’affilée avec au moins une série">🔥 ' + p.jours + ' jour' + (p.jours > 1 ? 's' : '') + '</span>' : '') +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
      ((sa) => '<div class="semaine" title="3 séries dans la semaine valident la semaine"><span>Cette semaine</span><span class="pastilles-sem">' +
        Array.from({ length: SERIES_SEMAINE }, (_, i) => '<i class="' + (i < sa.n ? 'on' : '') + '"></i>').join('') + '</span><b>' +
        (sa.n >= SERIES_SEMAINE ? 'validée ✓' : Math.min(sa.n, SERIES_SEMAINE) + '/' + SERIES_SEMAINE) + '</b>' +
        (sa.suite ? '<span class="sem-suite">📅 ' + sa.suite + ' semaine' + (sa.suite > 1 ? 's' : '') + ' d’affilée</span>' : '') + '</div>')(semaineAffichee(p.sem)) +
      '<small>' + p.xp + ' XP' + (suiv ? ' · prochain niveau à ' + suiv.xp + ' XP : ' + esc(suiv.nom) : ' · niveau maximum !') + '</small>' +
      '<p class="anecdote" hidden>' + esc(RANGS[r].txt) + '</p></div>';
  }
  function brancherXP(root) {
    const b = root.querySelector('.rang'); if (!b) return;
    b.onclick = () => { const a = root.querySelector('.anecdote'); a.hidden = !a.hidden; b.setAttribute('aria-expanded', String(!a.hidden)); };
  }
  function majProfilAffiche() {
    const moi = getMoi(), pr = app.querySelector('.profil');
    if (!moi || !pr) return;
    const p = getProfil(moi);
    pr.querySelector('.av-lien').innerHTML = avatar(p.xp, moi.prenom, getPrefs(moi));
    pr.querySelector('.xp').outerHTML = htmlXP(p); brancherXP(pr);
  }
  // Conseils du prof (ordre conseillé) et profil à jour, demandés au tableur à l'ouverture de l'accueil
  let dernierAccueil = 0, eleveAccueil = null; // on redemande tout de suite si l'élève a changé (connexion sur un nouvel appareil)
  function chargerAccueil(apres) {
    const moi = getMoi(), qui = moi ? cleMoi(moi) : '';
    if (!C.urlScript || (qui === eleveAccueil && Date.now() - dernierAccueil < 30000)) return;
    dernierAccueil = Date.now(); eleveAccueil = qui;
    fetch(C.urlScript + '?action=accueil' + (moi ? '&prenom=' + encodeURIComponent(moi.prenom) + '&classe=' + encodeURIComponent(moi.classe) : ''))
      .then((r) => r.json()).then((j) => {
        if (!j || !j.ok) return;
        if (j.conseils) store.set('conseils', j.conseils);
        if (j.classes) store.set('statsClasses', { semaine: lundiDe(), c: j.classes });
        if (moi) store.set('devoirs', { classe: moi.classe, l: Array.isArray(j.devoirs) ? j.devoirs : [] });
        if (moi && j.expedition) store.set('expClasse', Object.assign({ classe: moi.classe }, j.expedition));
        if (moi && j.profil) appliquerProfil(moi, j.profil, store.get('file', []));
        apres();
      }).catch(() => { /* hors connexion : on garde ce qu'on a */ });
  }
  /* ---------- « À faire » : les séries demandées à ma classe pour une date ---------- */
  const devoirFait = (d, dv) => !!dv && dv[0] >= Math.ceil(0.6 * dv[1]);
  function mesDevoirs() {
    const moi = getMoi(), st = store.get('devoirs', null);
    if (!moi || !st || String(st.classe).toLowerCase() !== String(moi.classe).toLowerCase()) return [];
    return (st.l || []).filter((d) => themeParId(d.themeId) && themeParId(d.themeId).niveaux[d.niveau - 1]);
  }
  function noterDevoirs(themeId, lvl, score, n) {
    const moi = getMoi(); if (!moi) return;
    mesDevoirs().filter((d) => d.themeId === themeId && +d.niveau === lvl).forEach((d) => {
      const k = 'dv:' + cleMoi(moi), loc = store.get(k, {}), a = loc[d.id];
      if (!a || score / n > a[0] / a[1]) { loc[d.id] = [score, n]; store.set(k, loc); }
      envoyerEtat({ dv: { id: d.id, s: score, t: n } });
    });
  }
  const dateCourte = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'numeric' });
  function htmlDevoirs() {
    const moi = getMoi(), L = mesDevoirs(); if (!moi || !L.length) return '';
    const dv = store.get('dv:' + cleMoi(moi), {}), auj = jourISO();
    const F = L.map((d) => ({ d, t: themeParId(d.themeId), f: devoirFait(d, dv[d.id]), v: dv[d.id], retard: d.lim < auj }));
    F.sort((a, b) => (a.f - b.f) || a.d.lim.localeCompare(b.d.lim));
    const reste = F.filter((x) => !x.f).length;
    return '<section class="card devoirs"><h2>À faire <small>pour ta classe</small></h2>' + (reste ? '' : '<p class="dv-ok">Tout est fait : bravo ! ✓</p>') + '<ul>' + F.map((x) => {
      const niv = x.t.parties ? (x.t.niveaux[x.d.niveau - 1].court || x.t.niveaux[x.d.niveau - 1].nom) : '★'.repeat(x.d.niveau);
      return '<li class="' + (x.f ? 'fait' : x.retard ? 'retard' : '') + '"><a href="#ex-' + esc(x.d.themeId) + '"><b>' + esc(x.t.titre) + '</b> <span class="cons-niv">' + esc(niv) + '</span></a>' +
        '<span class="dv-quand">' + (x.f ? '✓ fait · ' + x.v[0] + '/' + x.v[1] : x.v ? 'à refaire (' + x.v[0] + '/' + x.v[1] + ' : il faut au moins 6/10) · ' + (x.retard ? 'en retard' : 'pour le ' + esc(dateCourte(x.d.lim))) : x.retard ? 'en retard · c’était pour le ' + esc(dateCourte(x.d.lim)) : 'pour le ' + esc(dateCourte(x.d.lim))) + '</span></li>';
    }).join('') + '</ul></section>';
  }
  // « Le défi des classes » : élèves actifs cette semaine dans les classes du niveau (seulement celles qui ont travaillé, et la sienne)
  const INVITE = '<p class="stats-invite">📣 Invite tes camarades, de ta classe ou d’une autre, à s’entraîner : chaque élève qui fait une série fait grimper ta classe !</p>';
  function htmlStatsClasses(niveau) {
    const st = store.get('statsClasses', null), moi = getMoi();
    if (!st || st.semaine !== lundiDe() || !moi) return '';
    const mienne = moi.classe, EF = C.effectifs || {};
    if (EF[mienne] > 0) { // effectifs connus : on classe les classes selon la part d’élèves actifs, pour que les grandes classes ne gagnent pas d’office
      const L2 = Object.keys(st.c).filter((c) => c.startsWith(niveau) && EF[c] > 0).map((c) => ({ c, a: st.c[c][0], s: st.c[c][1], e: EF[c], p: Math.min(100, Math.round(st.c[c][0] / EF[c] * 100)) }));
      if (!L2.some((x) => x.c === mienne)) L2.push({ c: mienne, a: 0, s: 0, e: EF[mienne], p: 0 });
      // les autres classes à 0 % restent cachées (on ne montre que celles qui travaillent, et la sienne, même à 0 %)
      L2.sort((x, y) => y.p - x.p || y.a - x.a || x.c.localeCompare(y.c, 'fr', { numeric: true }));
      const mo = L2.find((x) => x.c === mienne), rg = L2.indexOf(mo) + 1, dev = rg > 1 ? L2[rg - 2] : null, totS = L2.reduce((t, x) => t + x.s, 0);
      const manque = dev ? Math.max(1, Math.floor(dev.p / 100 * mo.e) + 1 - mo.a) : 0, serre = rg === 1 && L2.length > 1 && mo.p - L2[1].p <= 10;
      const msg2 = mo.a === 0 ? (L2.some((x) => x.a > 0) ? 'Personne de ta classe n’a encore travaillé cette semaine, alors que d’autres classes sont déjà en route : lance-toi !' : 'Personne n’a encore travaillé cette semaine : sois le premier de ta classe !') : mo.p >= 100 ? 'Toute ta classe a travaillé cette semaine : bravo !'
        : rg === 1 && L2.length === 1 ? 'Ta classe est la seule à s’entraîner cette semaine ! Encore ' + (mo.e - mo.a) + ' élève' + (mo.e - mo.a > 1 ? 's' : '') + ' pour que ce soit toute la classe.'
        : rg === 1 ? 'Ta classe est en tête' + (serre ? ', mais c’est serré' : '') + ' ! Encore ' + (mo.e - mo.a) + ' élève' + (mo.e - mo.a > 1 ? 's' : '') + ' pour que ce soit toute la classe.'
        : 'Ta classe est ' + rg + 'e sur ' + L2.length + '. Encore ' + manque + ' élève' + (manque > 1 ? 's' : '') + ' actif' + (manque > 1 ? 's' : '') + ' pour passer devant la ' + esc(dev.c) + ' !';
      return '<section class="card stats-cl"><h2>Le défi des classes</h2><p class="stats-tot">Quelle classe a le plus d’élèves qui s’entraînent cette semaine ? <b>' + totS + '</b> série' + (totS > 1 ? 's' : '') + ' en tout.</p>' +
        '<div class="sc-barres">' + L2.map((x) => '<div class="sc-ligne' + (x.c === mienne ? ' moi' : '') + '"><span class="sc-nom">' + esc(x.c) + '</span><span class="sc-barre"><i style="width:' + (x.p ? Math.max(6, x.p) : 0) + '%"></i></span><span class="sc-val"><b>' + x.p + ' %</b> <small>' + x.a + '/' + x.e + '</small></span></div>').join('') + '</div>' +
        '<p class="stats-msg">' + msg2 + '</p>' + (mo.p >= 100 ? '<p class="stats-invite">📣 Invite les élèves des autres classes à relever le défi, eux aussi !</p>' : INVITE) + '<p class="stats-note">Part des élèves de la classe qui ont fait au moins une série cette semaine. Remise à zéro chaque lundi.</p></section>';
    }
    const L = Object.keys(st.c).filter((c) => c.startsWith(niveau) && (st.c[c][0] > 0 || c === mienne)).map((c) => ({ c, a: st.c[c][0], s: st.c[c][1] }));
    if (mienne.startsWith(niveau) && !L.some((x) => x.c === mienne)) L.push({ c: mienne, a: 0, s: 0 });
    if (!L.some((x) => x.a > 0)) return '';
    L.sort((x, y) => y.a - x.a || y.s - x.s || x.c.localeCompare(y.c, 'fr', { numeric: true }));
    const max = Math.max(...L.map((x) => x.a)), totA = L.reduce((t, x) => t + x.a, 0), totS = L.reduce((t, x) => t + x.s, 0);
    const moiL = L.find((x) => x.c === mienne), rang = moiL ? L.indexOf(moiL) + 1 : 0, devant = rang > 1 ? L[rang - 2] : null;
    const msg = !moiL ? '' : moiL.a === 0 ? 'Ta classe n’a encore personne cette semaine : sois le premier !'
      : rang === 1 ? (L.length > 1 ? 'Ta classe est en tête ! Ne lâchez rien.' : 'Ta classe est la seule à s’entraîner cette semaine : bravo !')
      : 'Ta classe est ' + rang + 'e sur ' + L.length + '. Encore ' + (devant.a - moiL.a + 1) + ' élève' + (devant.a - moiL.a + 1 > 1 ? 's' : '') + ' actif' + (devant.a - moiL.a + 1 > 1 ? 's' : '') + ' pour passer devant la ' + esc(devant.c) + ' !';
    return '<section class="card stats-cl"><h2>Le défi des classes</h2><p class="stats-tot"><b>' + totA + '</b> élève' + (totA > 1 ? 's' : '') + ' de ' + niveau + ' ' + (totA > 1 ? 'ont' : 'a') + ' fait <b>' + totS + '</b> série' + (totS > 1 ? 's' : '') + ' cette semaine</p>' +
      '<div class="sc-barres">' + L.map((x) => '<div class="sc-ligne' + (x.c === mienne ? ' moi' : '') + '"><span class="sc-nom">' + esc(x.c) + '</span><span class="sc-barre"><i style="width:' + (x.a ? Math.max(6, x.a / max * 100) : 0) + '%"></i></span><span class="sc-val"><b>' + x.a + '</b> <small>' + x.s + ' série' + (x.s > 1 ? 's' : '') + '</small></span></div>').join('') + '</div>' +
      (msg ? '<p class="stats-msg">' + msg + '</p>' : '') + INVITE + '<p class="stats-note">Élèves actifs : au moins une série cette semaine. Remise à zéro chaque lundi.</p></section>';
  }
  function htmlConseils(niveau) {
    const liste = (store.get('conseils', {})[niveau] || []).map((c) => ({ t: consTheme(c.id, niveau), l: c.l })).filter((c) => c.t && c.t.niveaux[c.l - 1] && !(c.t.fin && Date.now() > c.t.fin));
    if (!liste.length) return '';
    return '<section class="conseils"><h2>Conseils du prof</h2><p>À faire, dans l’ordre :</p><ol>' + liste.map((c) => {
      if (c.t.lien) { const ok = c.t.fait(niveau, c.l); // l'Expédition ou les révisions du brevet blanc
        return '<li class="' + (ok ? 'fait' : '') + '"><a href="' + c.t.lien(c.l) + '" style="--c:' + c.t.c + '">' + esc(c.t.titre) + '</a> <span class="cons-niv">' + esc(c.t.niveaux[c.l - 1].court) + '</span>' + (ok ? ' <span class="cons-ok">' + c.t.txtFait(c.l) + '</span>' : '') + '</li>'; }
      const b = getBest(c.t.id, c.l), ok = b && b.s >= 0.8 * b.t;
      return '<li class="' + (ok ? 'fait' : '') + '"><a href="#ex-' + c.t.id + '" ' + styleDom(domaineDe(c.t)) + '>' + esc(c.t.titre) + '</a> <span class="cons-niv">' + (c.t.parties ? esc(c.t.niveaux[c.l - 1].court || c.t.niveaux[c.l - 1].nom) : '★'.repeat(c.l)) + '</span>' + (ok ? ' <span class="cons-ok">✓ réussi</span>' : '') + '</li>';
    }).join('') + '</ol></section>';
  }
  const reussi = (t) => t.niveaux.some((lv, i) => { const b = getBest(t.id, i + 1); return b && b.s >= 0.8 * b.t; });
  const AUTRE = 'Autre';
  const app = document.getElementById('app');
  document.title = C.nomSite;

  /* ---------- Utilitaires ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mem = {}; // secours si le navigateur refuse la mémoire (navigation privée, navigateur de l'ENT…)
  const store = {
    get(k, def) { try { const v = localStorage.getItem('gc:' + k); if (v != null) return JSON.parse(v); } catch (e) { /* */ } return k in mem ? mem[k] : def; },
    set(k, v) { mem[k] = v; try { localStorage.setItem('gc:' + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } },
    del(k) { delete mem[k]; try { localStorage.removeItem('gc:' + k); } catch (e) { /* */ } }
  };
  // Un exerciseur organisé en « parties » (ex. automatismes) n'affiche pas d'étoiles de difficulté.
  const avecEtoiles = (t) => t.niveaux.length > 1 && !t.parties;
  const stars = (n) => '★'.repeat(n) + '<span class="off">' + '★'.repeat(3 - n) + '</span>';
  const tone = (s, t) => { const p = s / t; return p >= 0.8 ? 'ok' : p >= 0.5 ? 'mid' : 'ko'; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const fmtDuree = (s) => { s = Math.round(s); const m = Math.floor(s / 60); return m ? m + ' min ' + String(s % 60).padStart(2, '0') : s + ' s'; };
  const nomPropre = (s) => s.trim().replace(/\s+/g, ' ').replace(/(^|[\s-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase());

  /* ---------- Identité de l'élève (gardée sur l'appareil) ---------- */
  const getMoi = () => store.get('moi', null);
  // « 4e 3 » → « 4e » ; « Autre : … » → null
  const niveauDeClasse = (c) => NIVEAUX.find((n) => String(c || '').startsWith(n)) || null;
  // Décor de la carte « Qui es-tu ? » : formes de couleur et symboles de maths (purement décoratif)
  const DECOR_IDENT = '<div class="id-decor" aria-hidden="true">' + [
    ['rond', '#ffb703', 'right:-46px;top:-46px;width:150px;height:150px', ''],
    ['rond', '#3a5bd9', 'right:120px;top:14px;width:42px;height:42px', 'π'],
    ['carre', '#14866d', 'right:30px;top:108px;width:38px;height:38px;transform:rotate(-10deg)', '√'],
    ['carre', '#d6336c', 'right:178px;top:-12px;width:34px;height:34px;transform:rotate(14deg)', '÷'],
    ['goutte', '#8338ec', 'right:84px;top:76px;width:36px;height:36px', '∞'],
    ['rond', '#e8590c', 'right:226px;top:30px;width:30px;height:30px', '%'],
    ['carre', '#0b7285', 'right:12px;bottom:58px;width:34px;height:34px;transform:rotate(8deg)', 'x²'],
    ['rond', '#c98a00', 'right:70px;bottom:-14px;width:46px;height:46px', '½'],
    ['triangle', '#e8590c', 'right:136px;bottom:-10px;width:48px;height:44px', '∠'],
    ['carre', '#3a5bd9', 'right:200px;bottom:12px;width:32px;height:32px;transform:rotate(-12deg)', 'Σ'],
    ['rond', '#14866d', 'right:258px;bottom:-12px;width:30px;height:30px', '≈'],
    ['carre', '#fff', 'right:150px;top:62px;width:30px;height:30px;transform:rotate(18deg);color:#22223b', '⚄'],
    ['svg', '', 'right:236px;top:68px;width:38px;height:38px', '<svg viewBox="0 0 40 40"><path d="M4 36V4l32 32z" fill="none" stroke="#9be38f" stroke-width="3" stroke-linejoin="round"/><path d="M4 28h8v8" fill="none" stroke="#9be38f" stroke-width="2"/></svg>'],
    ['svg', '', 'right:300px;top:12px;width:30px;height:42px', '<svg viewBox="0 0 30 42"><circle cx="15" cy="5" r="3.5" fill="none" stroke="#c9a7ff" stroke-width="2"/><path d="M13 8 3 39M17 8l10 28" stroke="#c9a7ff" stroke-width="2.6" stroke-linecap="round"/></svg>']
  ].map(([f, c, st, txt]) => '<span class="id-f id-' + f + '" style="' + (c ? 'background:' + c + ';' : '') + st + '">' + txt + '</span>').join('') + '</div>';
  function formIdent(onDone) {
    const moi = getMoi() || { prenom: '', classe: '' };
    const estAutre = moi.classe && !C.classes.includes(moi.classe);
    const precision = estAutre ? moi.classe.replace(/^Autre\s*:\s*/, '') : '';
    const classeField = C.classes.length
      ? '<select id="id-classe"><option value="">Choisis…</option>' + C.classes.map((c) => '<option' + (c === moi.classe ? ' selected' : '') + '>' + esc(c) + '</option>').join('') +
        '<option value="' + AUTRE + '"' + (estAutre ? ' selected' : '') + '>Autre</option></select>'
      : '<input id="id-classe" autocomplete="off" placeholder="ex. 4e 3" value="' + esc(moi.classe) + '">';
    const el = document.createElement('form');
    el.className = 'card ident';
    el.innerHTML = DECOR_IDENT +
      '<h2>Qui es-tu ?</h2><p>Ton prénom et ta classe permettent à ton professeur de voir tes résultats.</p>' +
      '<div class="fields"><label class="field">Prénom<input id="id-prenom" autocomplete="given-name" maxlength="30" placeholder="ex. Léa" value="' + esc(moi.prenom) + '">' +
      '<span class="aide">Si un autre élève de ta classe a le même prénom, ajoute l’initiale de ton nom.</span></label>' +
      '<label class="field">Classe' + classeField + '</label>' +
      '<label class="field" id="autre-zone"' + (estAutre ? '' : ' hidden') + '>Précise<input id="id-autre" maxlength="20" placeholder="ex. 5e 2, Prof…" value="' + esc(precision) + '"></label></div>' +
      '<p class="msg-err" id="id-err" hidden></p>' +
      '<div class="btn-row"><button class="btn btn-primary" type="submit">C’est parti</button></div>';
    // La phrase d'aide apparaît au premier clic dans le champ Prénom, puis reste affichée (pas de saut de mise en page au moment de valider).
    const inPrenom = el.querySelector('#id-prenom');
    inPrenom.addEventListener('focus', () => inPrenom.closest('.field').classList.add('aide-vue'));
    const sel = el.querySelector('select#id-classe');
    if (sel) sel.onchange = () => { el.querySelector('#autre-zone').hidden = sel.value !== AUTRE; if (sel.value === AUTRE) el.querySelector('#id-autre').focus(); };
    el.addEventListener('submit', (e) => {
      e.preventDefault();
      const prenom = nomPropre(el.querySelector('#id-prenom').value).slice(0, 30);
      let classe = el.querySelector('#id-classe').value.trim().slice(0, 20);
      const err = el.querySelector('#id-err');
      if (!prenom) { err.textContent = 'Écris ton prénom.'; err.hidden = false; return; }
      if (!classe) { err.textContent = 'Indique ta classe.'; err.hidden = false; return; }
      if (sel && classe === AUTRE) {
        const pr = el.querySelector('#id-autre').value.trim().replace(/\s+/g, ' ').slice(0, 20);
        if (!pr) { err.textContent = 'Précise qui tu es (ta classe, ou « Prof »).'; err.hidden = false; return; }
        classe = AUTRE + ' : ' + pr;
      }
      const ancien = getMoi();
      store.set('moi', { prenom, classe });
      if (!ancien || ancien.classe !== classe) { const n = niveauDeClasse(classe); if (n) store.set('niveau', n); }
      onDone();
    });
    return el;
  }

  /* ---------- Routage ---------- */
  function route() {
    stopKeys(); arreterMinuteur();
    if (window.__jeuStop) window.__jeuStop();
    if (window.ARCADE) window.ARCADE.arreter();
    document.body.classList.remove('arcade-on', 'cd-ouvert');
    if (getMoi()) jetonConnexion(); // 2 jetons par jour, quelle que soit la page d'arrivée
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'prof') vueProf();
    else if (h === 'jeu') { location.hash = 'exp'; } // ancien jeu « Au tableau ! » : remplacé par l'expédition
    else if (h === 'exp') vueCarteExp();
    else if (h.startsWith('exp-')) vueRegionExp(h.slice(4));
    else if (h === 'ciel') vueCiel();
    else if (h === 'profil') vueProfil();
    else if (h === 'chrono') lancerChrono();
    else if (h === 'brevet-blanc') vueBrevetBlanc();
    else if (h === 'jardin') vueJardin();
    else if (h === 'tables') vueTables();
    else if (h.startsWith('tables-')) vueTables(h.slice(7));
    else if (h === 'arcade') vueArcade();
    else if (h.startsWith('arcade-')) vueArcade(h.slice(7));
    else if (h === 'erreurs') lancerErreurs();
    else if (h.startsWith('dom-')) vueDomaine(h.slice(4));
    else if (h.startsWith('ex-')) { const t = THEMES.find((x) => 'ex-' + x.id === h); t ? vueTheme(t) : vuePortail(); }
    else vuePortail();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => { document.querySelectorAll('.cours-pop').forEach((z) => z.remove()); route(); });

  /* =====================================================================
     PORTAIL
     ===================================================================== */
  // Le site d'histoire-géographie du collège : une carte discrète en bas de l'accueil, aux couleurs de Clio (autre site, nouvel onglet)
  const URL_CLIO = 'https://revisions-hgemc.pages.dev/';
  const CARTE_CLIO = '<a class="card clio-carte" href="' + URL_CLIO + '" target="_blank" rel="noopener"><span class="clio-pastille" aria-hidden="true">HG</span>' +
    '<span class="jeu-txt"><strong>Révise aussi avec Clio</strong><span>Histoire-géographie et EMC, le site de ton professeur d’HG</span></span><span class="clio-fleche" aria-hidden="true">↗</span></a>';
  /* =====================================================================
     JETONS, QUESTION DU JOUR, MES ERREURS À REVOIR, SALLE D'ARCADE
     (gardés sur l'appareil de l'élève ; la bonne réponse du jour envoie une ligne « bonus » de 10 XP au tableur)
     ===================================================================== */
  const cleJ = () => { const m = getMoi(); return m ? cleMoi(m) : 'anonyme'; };
  const jourISO = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // Jetons : le tableur tient le compte (jours de connexion + séries tentées − parties jouées) ; on ajoute ce qui n'est pas encore envoyé.
  // Sans tableur (mode démonstration), un compteur sur l'appareil.
  const getJetonsLocal = () => store.get('jetons:' + cleJ(), { n: 0, d: '' });
  function soldeJetons() {
    const m = getMoi(); if (!m) return 0;
    const srv = store.get('jtSrv:' + cleMoi(m), null);
    if (!C.urlScript || !srv) return getJetonsLocal().n || 0; // pas de tableur, ou script pas encore à jour : compteur de l'appareil
    let n = srv.n || 0, cx = false;
    store.get('file', []).filter((x) => cleMoi(x) === cleMoi(m)).forEach((x) => {
      if (x.action === 'etat') { if (x.cx && x.cxJour !== srv.der && !cx) { n += 2; cx = true; } if (x.dep) n -= x.dep; }
      else if (x.themeId && !/^bonus-/.test(x.themeId)) n++;
    });
    return Math.max(0, n);
  }
  const getJetons = () => ({ n: soldeJetons() });
  function gagnerJeton(k) { if (!getMoi()) return; const j = getJetonsLocal(); j.n = Math.min(99, (j.n || 0) + k); store.set('jetons:' + cleJ(), j); }
  function jetonConnexion() {
    const auj = jourISO();
    const j = getJetonsLocal(); if (j.d !== auj) { j.d = auj; j.n = Math.min(99, (j.n || 0) + 2); store.set('jetons:' + cleJ(), j); } // 2 jetons par jour
    if (!C.urlScript) return;
    const srv = store.get('jtSrv:' + cleJ(), null), attente = store.get('file', []).some((x) => x.action === 'etat' && x.cx && x.cxJour === auj && cleMoi(x) === cleJ());
    if (!attente && (!srv || srv.der !== auj) && cxEnvoye !== cleJ() + auj) { cxEnvoye = cleJ() + auj; envoyerEtat({ cx: true, cxJour: auj }); }
  }
  let cxEnvoye = '';
  function depenserJeton(jeu) {
    if (soldeJetons() < 1) return false;
    const j = getJetonsLocal(); j.n = Math.max(0, (j.n || 0) - 1); store.set('jetons:' + cleJ(), j);
    if (C.urlScript) envoyerEtat({ dep: 1, jeu: jeu || '' });
    return true;
  }
  // fin d'une série : jeton (mode démonstration) et envoi des 2 dernières erreurs au tableur si la liste a changé
  function finSerieSync() { gagnerJeton(1); envoyerTb(); if (store.get('erSale:' + cleJ(), false)) { store.set('erSale:' + cleJ(), false); envoyerEtat({ er: store.get('erreurs:' + cleJ(), []).slice(-2) }); } }
  const dateDe = (s) => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12); };
  // la série ne se casse pas le week-end : on compte les jours d'école (lundi → vendredi) manqués entre deux réponses
  const joursEcoleManques = (der, auj) => { let d = dateDe(der), n = 0; d.setDate(d.getDate() + 1); const fin = dateDe(auj); while (d < fin) { const w = d.getDay(); if (w !== 0 && w !== 6) n++; d.setDate(d.getDate() + 1); } return n; };
  const getSerieJ = () => store.get('serieJ:' + cleJ(), { n: 0, der: '', jours: [], record: 0 });
  const serieVivante = (S0) => (S0.der && (S0.der === jourISO() || joursEcoleManques(S0.der, jourISO()) === 0) ? S0.n : 0);
  function questionDuJour(niveau) {
    const k = 'qdj:' + cleJ(), st = store.get(k, null), auj = jourISO();
    if (st && st.jour === auj && st.niv === niveau && st.q) return st;
    const pool = THEMES.filter((t) => t.classes.includes(niveau) && !/^exp-/.test(t.id));
    let q = null;
    for (let i = 0; i < 400 && !q && pool.length; i++) {
      const t = pool[Math.floor(Math.random() * pool.length)], l = 1 + Math.floor(Math.random() * Math.min(2, t.niveaux.length)); let c;
      try { c = t.niveaux[l - 1].gen(); } catch (e) { continue; }
      if (c && c.type === 'choix' && c.etapes && c.etapes.length === 1 && c.etapes[0].options.length >= 2 && c.etapes[0].options.length <= 4 && !/<svg|<table|sb-script|sb-zone/.test(c.enonce) && c.enonce.length < 600) {
        c.titreSrc = t.titre; if (!c.aideSrc && !/^[a-z0-9-]+:\d+:/.test(c.cat || '')) c.aideSrc = t.id + ':' + l; q = c; }
    }
    if (!q && window.ARCADE) { // pas assez d'exerciseurs pour ce niveau : une question de calcul mental
      const a = window.ARCADE.question(niveau), opts = [a.r].concat(a.f).sort(() => Math.random() - 0.5);
      q = { type: 'choix', cat: 'qdj-calcul', enonce: '<p class="txt">Calcule : <strong>' + esc(a.q.replace('   x = ?', '').replace(/   f\(/, ' ; f(')) + (/x = \?/.test(a.q) ? '</strong>. Que vaut x ?' : /f\(/.test(a.q) ? '</strong>' : ' = ?</strong>') + '</p>',
        etapes: [{ texte: 'Choisis :', options: opts, reponse: opts.indexOf(a.r) }], correction: { texte: '' }, aide: '<p>Calcule tranquillement sur ton brouillon, puis vérifie ta réponse.</p>' };
    }
    const nv = { jour: auj, niv: niveau, q, rep: null };
    store.set(k, nv); return nv;
  }
  function carteQdj(niveau) {
    const st = questionDuJour(niveau); if (!st.q) return '';
    const q = st.q, E = q.etapes[0], S0 = getSerieJ(), ailleurs = st.rep == null && S0.rep && S0.rep.jour === jourISO(), fait = st.rep != null || ailleurs, juste = st.rep != null ? st.rep === E.reponse : !!(ailleurs && S0.rep.juste), n = serieVivante(S0);
    const lundi = dateDe(jourISO()); lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
    const jours = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((nom, i) => { const d = new Date(lundi); d.setDate(d.getDate() + i); const k = jourISO(d), auj = k === jourISO();
      return '<span class="qj-jour' + (S0.jours.includes(k) ? ' ok' : '') + (auj ? ' auj' : '') + '"><i>' + (S0.jours.includes(k) ? (auj ? '🔥' : '✓') : auj ? '?' : '') + '</i>' + nom + '</span>'; }).join('');
    return '<section class="card qdj"><div class="qdj-tete"><h2>☀️ Question du jour</h2><span class="flamme' + (fait ? ' allumee' : '') + '">🔥 ' + n + ' jour' + (n > 1 ? 's' : '') + '</span></div>' +
      (ailleurs ? '<p class="qdj-retour ' + (juste ? 'ok' : 'ko') + '">Tu as déjà répondu aujourd’hui sur un autre appareil' + (juste ? ' : bonne réponse, +10 XP ✓' : '.') + '</p>' : '<div class="qdj-enonce">' + q.enonce + '</div><div class="qdj-opts">' + E.options.map((o, i) => '<button class="qdj-opt' + (fait ? (i === E.reponse ? ' bon' : i === st.rep ? ' faux' : '') : '') + '" data-qdj="' + i + '"' + (fait ? ' disabled' : '') + '>' + o + '</button>').join('') + '</div>') +
      (st.rep != null ? '<p class="qdj-retour ' + (juste ? 'ok' : 'ko') + '">' + (juste ? 'Bravo ! +10 XP' : 'Raté, la bonne réponse est en vert.') + (q.correction && q.correction.texte ? ' <span>' + q.correction.texte + '</span>' : '') + '</p>' : '') +
      '<div class="qj-semaine">' + jours + '</div>' +
      '<p class="qdj-info">' + (fait ? 'Reviens demain pour allumer la flamme ! ' : 'Réponds chaque jour d’école pour faire grandir ta série (le week-end ne la casse pas). ') + (S0.record > 1 ? 'Ton record : ' + S0.record + ' jours.' : '') + '</p></section>';
  }
  function repondreQdj(i, niveau) {
    const k = 'qdj:' + cleJ(), st = questionDuJour(niveau); if (st.rep != null) return;
    st.rep = i; store.set(k, st);
    const auj = jourISO(), S0 = getSerieJ();
    if (S0.rep && S0.rep.jour === auj) return; // déjà répondu aujourd'hui sur un autre appareil
    if (S0.der !== auj) { S0.n = S0.der && joursEcoleManques(S0.der, auj) === 0 ? S0.n + 1 : 1; S0.der = auj; S0.jours = S0.jours.concat([auj]).slice(-14); S0.record = Math.max(S0.record || 0, S0.n); }
    S0.rep = { jour: auj, juste: i === st.q.etapes[0].reponse }; store.set('serieJ:' + cleJ(), S0); envoyerEtat({ qj: S0 });
    if (i === st.q.etapes[0].reponse) {
      const moi = getMoi(), p = getProfil(moi); p.xp = (p.xp || 0) + 10; store.set('xp:' + cleMoi(moi), p);
      if (C.urlScript) { const file = store.get('file', []); file.push({ id: 'bonusqdj-' + uid(), date: new Date().toISOString(), prenom: moi.prenom, classe: moi.classe, themeId: 'bonus-qdj', theme: 'Question du jour', niveau: 1, niveauNom: '+10 XP', score: 1, total: 2, duree: 0, detail: 'question du jour' }); store.set('file', file); envoyer(); }
    }
  }
  // Mes erreurs à revoir : une question ratée est gardée ; elle sort de la liste quand elle est réussie deux jours différents
  const cleE = () => 'erreurs:' + cleJ();
  function noterErreur(q, t, lvl, juste) {
    if (!getMoi() || (t.bb && t.sujet)) return;
    const L = store.get(cleE(), []), auj = jourLocal();
    if (t.id === 'erreurs') { const i = L.findIndex((e) => e.id === q._errId); if (i < 0) return; const e = L[i];
      if (juste) { if (!e.ok.includes(auj)) e.ok.push(auj); if (e.ok.length >= 2) L.splice(i, 1); } else e.ok = [];
      store.set(cleE(), L); store.set('erSale:' + cleJ(), true); return; }
    if (juste) return;
    let c; try { c = JSON.parse(JSON.stringify(q)); } catch (e) { return; }
    if (L.some((e) => e.q.enonce === c.enonce)) return;
    if (!c.aideSrc && !/^[a-z0-9-]+:\d+:/.test(c.cat || '') && t.cours) c.aideSrc = t.id + ':' + lvl;
    const titre = String(t.nomCourt || t.titre || '').replace(/^(Expédition|Brevet blanc|Révision brevet blanc) · /, '');
    L.push({ id: uid(), q: c, titre, d: auj, ok: [] });
    while (L.length > 30) L.shift();
    store.set(cleE(), L); store.set('erSale:' + cleJ(), true);
  }
  function themeErreurs() {
    const L = store.get(cleE(), []);
    return { id: 'erreurs', titre: 'Mes erreurs à revoir', classes: NIVEAUX, domaine: 'Nombres et calculs', consigne: 'À revoir', sansPause: true, parties: true, n: Math.min(10, L.length),
      resume: 'Les questions que tu as ratées.', niveaux: [{ nom: 'Mes erreurs', gen: () => null }],
      sujet: () => L.slice(0, 10).map((e) => Object.assign(JSON.parse(JSON.stringify(e.q)), { _errId: e.id, consigne: 'À revoir · ' + e.titre })) };
  }
  function lancerErreurs() { if (!getMoi() || !store.get(cleE(), []).length) { location.hash = ''; return; } demarrer(themeErreurs(), 1); }
  function carteErreurs() {
    const L = store.get(cleE(), []), parCh = {}; L.forEach((e) => { parCh[e.titre] = (parCh[e.titre] || 0) + 1; });
    return '<section class="card err-carte' + (L.length ? '' : ' vide') + '"><span class="err-pile">' + (L.length || '✓') + '</span><span class="err-txt"><b>Mes erreurs à revoir</b><small>' +
      (L.length ? (L.length > 1 ? L.length + ' questions ratées t’attendent' : '1 question ratée t’attend') + '. Une erreur réussie deux jours différents sort de la liste.' : 'Aucune erreur à revoir pour l’instant. Bravo !') + '</small>' +
      (L.length ? '<span class="err-chips">' + Object.keys(parCh).slice(0, 4).map((k) => '<span>' + esc(k) + ' · ' + parCh[k] + '</span>').join('') + '</span>' : '') + '</span>' +
      (L.length ? '<button class="btn btn-primary" id="go-err">Revoir</button>' : '') + '</section>';
  }
  const bandeauArcade = () => { const n = getJetons().n || 0; return '<a class="arc-bandeau" href="#arcade"><span class="arc-jetons">🪙 ' + n + ' jeton' + (n > 1 ? 's' : '') + '</span><b>🕹️ Salle d’arcade</b><small>2 jetons par jour de connexion + 1 jeton par série tentée. Viens battre ton record !</small></a>'; };
  function afficherQuotidien(z, niveau) {
    if (!z) return;
    z.innerHTML = carteQdj(niveau) + carteErreurs();
    z.querySelectorAll('[data-qdj]').forEach((b) => b.onclick = () => { repondreQdj(+b.dataset.qdj, niveau); afficherQuotidien(z, niveau); });
    const ge = z.querySelector('#go-err'); if (ge) ge.onclick = lancerErreurs;
  }
  function vueArcade(jeu) {
    if (!getMoi() || !window.ARCADE) { location.hash = ''; return; }
    document.body.classList.add('arcade-on');
    let niveau = store.get('niveau', null); if (!NIVEAUX.includes(niveau)) niveau = niveauDeClasse(getMoi().classe) || '6e';
    const ctx = { niveau, jetons: () => getJetons().n || 0, payer: depenserJeton,
      record: (id) => store.get('arcade:' + cleJ() + ':' + id, null), setRecord: (id, v) => { store.set('arcade:' + cleJ() + ':' + id, v); envoyerEtat({ ar: { [id]: v } }); },
      sons: () => store.get('arcade-son', true), setSons: (v) => store.set('arcade-son', v) };
    if (jeu) window.ARCADE.lancer(app, jeu, ctx); else window.ARCADE.vueSalle(app, ctx);
    window.scrollTo(0, 0);
  }
  // Vitrine de l'accueil : l'Expédition et la Salle d'arcade, en grand, visibles même avant de s'identifier
  // les 4e et les 3e font rarement l'Expédition : elle passe sous le reste ; elle reste en haut pour les 6e et les 5e
  const expEnBas = (niveau) => niveau === '4e' || niveau === '3e';
  function vitrineJeux(niveau, part) {
    part = part || 'tout';
    const moi = getMoi(), niv = niveau || (moi && niveauDeClasse(moi.classe)) || null;
    let prog = '';
    if (moi && niv && regionsExp(niv)) { const tot = totauxExp(niv), Rg = regionsExp(niv), nbM = Rg.reduce((a, r) => a + r.missions.length, 0);
      prog = '<span class="vit-prog"><span class="bb-prog"><i style="width:' + Math.round(tot.cles / Math.max(1, nbM) * 100) + '%"></i></span><small>★ ' + tot.etoiles + ' · ' + tot.cles + '/' + nbM + ' missions · ' + tot.boss + ' boss</small></span>'; }
    const iles = '<svg class="vit-deco" viewBox="0 0 220 120" aria-hidden="true"><path d="M20 100 C60 60 90 110 120 70 S180 40 205 18" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".8"/>' +
      '<ellipse cx="22" cy="102" rx="16" ry="8" fill="#ffd166"/><ellipse cx="22" cy="99" rx="11" ry="6" fill="#06d6a0"/><ellipse cx="120" cy="72" rx="18" ry="9" fill="#ffd166"/><ellipse cx="120" cy="68" rx="13" ry="7" fill="#06d6a0"/>' +
      '<ellipse cx="205" cy="20" rx="14" ry="7" fill="#ffd166"/><ellipse cx="205" cy="17" rx="9" ry="5" fill="#06d6a0"/><path d="M200 16 v-14 l10 5 -10 5" fill="#ef476f" stroke="#fff" stroke-width="1.5"/></svg>';
    // images qui défilent : l'Expédition (carte, boss du niveau, portes) et l'arcade (les 4 jeux)
    const Rg2 = (niv && regionsExp(niv)) || regionsExp('6e') || [], jourN = Math.floor(Date.now() / 864e5);
    const bosses = Rg2.filter((r) => r.boss && r.boss.exp && EXPE && EXPE.bossSvg[r.boss.exp.svg]);
    const bossSl = (k, bulleDef, leg) => { if (!bosses.length) return ''; const r = bosses[(jourN + k * 7) % bosses.length], b = r.boss, rep = String(b.exp.replique || '').replace(/[«»]/g, '').trim();
      return '<div class="vc-sl vc-boss-sl"><span class="vc-bulle">' + esc(rep && rep.length <= 60 ? rep : bulleDef) + '</span><span class="vc-boss">' + EXPE.bossSvg[b.exp.svg] + '</span><span class="vc-hp">' + esc(b.nomCourt) + '<i><u></u></i></span><span class="vc-leg">⚔ BOSS FIGHT</span></div>'; };
    const slExp = [
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="vc-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1340"/><stop offset=".6" stop-color="#2b1a66"/><stop offset="1" stop-color="#ff6b35"/></linearGradient></defs><rect width="300" height="150" fill="url(#vc-mer)"/>' +
        '<path d="M10 126C60 70 90 134 140 86S230 52 280 22" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".85"/><ellipse cx="30" cy="124" rx="24" ry="11" fill="#ffd166"/><ellipse cx="30" cy="120" rx="17" ry="9" fill="#06d6a0"/><ellipse cx="142" cy="88" rx="26" ry="12" fill="#ffd166"/><ellipse cx="142" cy="83" rx="19" ry="9" fill="#06d6a0"/><ellipse cx="250" cy="60" rx="22" ry="10" fill="#ffd166"/><ellipse cx="250" cy="56" rx="15" ry="8" fill="#06d6a0"/><ellipse cx="270" cy="22" rx="18" ry="9" fill="#ffd166"/><ellipse cx="270" cy="19" rx="12" ry="7" fill="#06d6a0"/><path d="M265 18v-16l12 6-12 6" fill="#ef476f" stroke="#fff" stroke-width="1.5"/><text x="52" y="46" font-size="22" class="vc-pulse">⛵</text></svg><span class="vc-leg">🗺 ' + (Rg2.length || 18) + ' ÎLES À EXPLORER</span></div>',
      bossSl(0, 'Un boss à battre !', 'Des boss à battre'), bossSl(1, 'Sauras-tu me vaincre ?'),
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#2b2d42"/><rect y="118" width="300" height="32" fill="#1d1e30"/><g class="vc-pulse"><rect x="30" y="34" width="62" height="88" rx="30" fill="#ef476f" stroke="#fff" stroke-width="3"/><circle cx="78" cy="80" r="4" fill="#ffd166"/><text x="61" y="72" font-size="24" fill="#fff" text-anchor="middle" font-weight="900">?</text></g>' +
        '<rect x="120" y="34" width="62" height="88" rx="30" fill="#06d6a0" stroke="#fff" stroke-width="3"/><circle cx="168" cy="80" r="4" fill="#ffd166"/><text x="151" y="72" font-size="24" fill="#fff" text-anchor="middle" font-weight="900">?</text><rect x="210" y="34" width="62" height="88" rx="30" fill="#ffd166" stroke="#fff" stroke-width="3"/><circle cx="258" cy="80" r="4" fill="#ef476f"/><text x="241" y="72" font-size="24" fill="#22223b" text-anchor="middle" font-weight="900">?</text></svg><span class="vc-leg">🚪 CHOISIS TA PORTE</span></div>'
    ].filter(Boolean);
    const slArc = [
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#10153a"/><g font-family="Trebuchet MS,sans-serif" font-weight="900" font-size="20" text-anchor="middle"><g class="vc-chute" style="animation-delay:-.2s"><rect x="28" y="0" width="62" height="30" rx="9" fill="#4cc9f0"/><text x="59" y="22" fill="#10153a">7×8</text></g><g class="vc-chute" style="animation-delay:-1.4s"><rect x="112" y="0" width="62" height="30" rx="9" fill="#f72585"/><text x="143" y="22" fill="#fff">12+9</text></g><g class="vc-chute" style="animation-delay:-2.4s"><rect x="196" y="0" width="62" height="30" rx="9" fill="#ffd60a"/><text x="227" y="22" fill="#10153a">' + M + '3+8</text></g></g><rect x="80" y="128" width="140" height="18" rx="9" fill="#fff" opacity=".12"/></svg><span class="vc-leg">🌧 PLUIE DE NOMBRES</span></div>',
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#2a0a3d"/><rect y="100" width="300" height="50" fill="#f72585" opacity=".25"/><g class="vc-defile" stroke="#fff" stroke-opacity=".5" stroke-width="3"><path d="M0 125h40M70 125h40M140 125h40M210 125h40M280 125h40M350 125h40M420 125h40"/></g><g class="vc-defile"><rect x="320" y="74" width="40" height="40" rx="6" fill="#ffd60a"/><text x="340" y="101" text-anchor="middle" font-size="18" font-weight="900" fill="#2a0a3d">×6</text></g><g class="vc-pulse"><rect x="52" y="74" width="40" height="40" rx="8" fill="#4cc9f0" stroke="#fff" stroke-width="3"/><circle cx="64" cy="90" r="4" fill="#fff"/><circle cx="80" cy="90" r="4" fill="#fff"/><path d="M62 102q10 8 20 0" fill="none" stroke="#fff" stroke-width="3"/></g></svg><span class="vc-leg">🏃 COURSE DES CARREAUX</span></div>',
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#0f2a1e"/><g class="vc-pulse"><circle cx="235" cy="70" r="46" fill="#fff"/><circle cx="235" cy="70" r="36" fill="#f72585"/><circle cx="235" cy="70" r="26" fill="#fff"/><circle cx="235" cy="70" r="16" fill="#4cc9f0"/><circle cx="235" cy="70" r="6" fill="#ffd60a"/></g><g class="vc-vole"><rect x="10" y="64" width="42" height="22" rx="11" fill="#b5e48c"/><text x="31" y="80" text-anchor="middle" font-size="14" font-weight="900" fill="#0f2a1e">42</text></g><path d="M30 128l20-24 20 24" fill="none" stroke="#b5e48c" stroke-width="4" stroke-linecap="round"/></svg><span class="vc-leg">🎯 TIR SUR CIBLE</span></div>',
      '<div class="vc-sl"><svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="#1b1f4b"/><g fill="#ffd60a"><rect x="14" y="108" width="70" height="10" rx="5"/><rect x="118" y="86" width="70" height="10" rx="5"/><rect x="220" y="64" width="70" height="10" rx="5"/></g><g font-size="12" font-weight="900" fill="#1b1f4b" text-anchor="middle"><text x="49" y="117">9×4</text><text x="153" y="95">8+7</text><text x="255" y="73">6²</text></g><g class="vc-saute"><rect x="30" y="80" width="26" height="26" rx="6" fill="#f72585" stroke="#fff" stroke-width="2.5"/><circle cx="38" cy="90" r="2.5" fill="#fff"/><circle cx="48" cy="90" r="2.5" fill="#fff"/></g></svg><span class="vc-leg">🦘 LE GRAND SAUT</span></div>'
    ];
    const hud = moi && niv && regionsExp(niv) ? (() => { const t = totauxExp(niv), nbM = regionsExp(niv).reduce((a, r) => a + r.missions.length, 0); return t.cles + '/' + nbM + ' ★'; })() : '';
    const fen = (id, sl, barre) => '<div class="vc-fen" data-carrousel="' + id + '"><div class="vc-piste">' + sl.join('') + '</div><div class="vg-bar">' + barre + '</div><div class="vg-scan"></div><div class="vc-pts">' + sl.map((x, k) => '<i data-k="' + k + '"></i>').join('') + '</div></div>';
    return '<section class="vitrine' + (part === 'tout' ? '' : ' solo') + '" data-part="' + part + '">' + (part === 'arc' ? '' :
      '<a class="vit vit-exp vit-anime vg" href="#exp" data-vit="exp"><div class="vg-in">' + fen('exp', slExp, '<span class="vg-tag"><span>Aventure</span></span><span class="vg-chip">🗺 ' + (Rg2.length || 18) + ' îles</span>') + '<div class="vc-bas"><span class="vg-sub">' + (niv ? 'Saison 1 · ' + niv : 'Saison 1') + '</span><strong class="vg-ti">L’Expédition</strong>' +
        '<span class="vg-hud"><span class="vg-c"><b>' + (Rg2.length || 18) + '</b> îles</span><span class="vg-c"><b>' + bosses.length + '</b> boss</span>' + (hud ? '<span class="vg-c"><b>' + hud + '</b></span>' : '') + '</span>' +
        '<span class="vg-btn">' + (moi ? 'Jouer' : 'Découvrir') + '</span></div></div></a>') + (part === 'exp' ? '' :
      '<a class="vit vit-arc vit-anime vg" href="#arcade" data-vit="arcade"><div class="vg-in">' + fen('arc', slArc, '<span class="vg-tag"><span>Arcade</span></span><span class="vg-chip' + (moi ? ' arc-jetons' : '') + '">' + (moi ? '🪙 ' + soldeJetons() + ' jeton' + (soldeJetons() > 1 ? 's' : '') : '4 jeux') + '</span>') + '<div class="vc-bas"><span class="vg-sub">4 jeux · bats ton record</span><strong class="vg-ti">Salle d’arcade</strong>' +
        '<span class="vg-hud"><span class="vg-c">🌧 <b>Pluie</b></span><span class="vg-c">🏃 <b>Course</b></span><span class="vg-c">🎯 <b>Tir</b></span><span class="vg-c">🦘 <b>Saut</b></span></span>' +
        '<span class="vg-btn">Press start</span></div></div></a>') +
      (part === 'tout' && niv === '6e' ? '<a class="vit vit-tab" href="#tables" data-vit="tables"><span class="vit-brik" aria-hidden="true">' + COUL_T.slice(0, 8).map((c) => '<i style="--c:' + c + '"></i>').join('') + '</span><span class="vit-eyebrow">Pour les 6<sup>e</sup></span><strong>Le Mur des Tables</strong>' +
        '<span class="vit-txt">Construis ton mur, une brique par multiplication : choisis ta table, mélange tout, ou relève le défi des 60 secondes.</span><span class="vit-go">Je construis <span aria-hidden="true">→</span></span></a>' : '') + '</section>';
  }
  // sans identification, un clic sur la vitrine demande d'abord le prénom et la classe
  const carrousels = [];
  function lancerCarrousels(racine) {
    carrousels.splice(0).forEach((t) => clearInterval(t));
    racine.querySelectorAll('[data-carrousel]').forEach((f, idx) => {
      const piste = f.querySelector('.vc-piste'), pts = [...f.querySelectorAll('.vc-pts i')], n = pts.length; let i = 0, pause = false;
      const aller = () => { piste.style.transform = 'translateX(-' + i * 100 + '%)'; pts.forEach((b, k) => b.classList.toggle('on', k === i)); };
      f.querySelector('.vc-pts').onclick = (e) => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; aller(); } };
      f.addEventListener('pointerenter', () => { pause = true; }); f.addEventListener('pointerleave', () => { pause = false; });
      f.addEventListener('touchstart', () => { pause = true; setTimeout(() => { pause = false; }, 6000); }, { passive: true });
      aller(); if (n < 2) return;
      let calme = false; try { calme = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* */ }
      setTimeout(() => { const t = setInterval(() => {
        if (!document.body.contains(f)) { clearInterval(t); return; }
        if (pause || document.hidden || calme || document.documentElement.classList.contains('a11y-calme')) return;
        i = (i + 1) % n; aller(); }, 3200); carrousels.push(t); }, idx * 1600);
    });
  }
  function brancherVitrine(racine) {
    lancerCarrousels(racine);
    racine.querySelectorAll('[data-vit]').forEach((a) => a.onclick = (e) => { if (getMoi()) return; e.preventDefault(); const cible = a.dataset.vit; demanderMoi(() => { location.hash = cible; }); });
  }
  /* =====================================================================
     LE MUR DES TABLES (6e) : un mur de 12 × 12 briques ; une brique se pose quand une multiplication est maîtrisée
     (réussie le jour même, puis un autre jour). Trois modes : Ma table, Toutes les tables, Défi 60 secondes.
     ===================================================================== */
  const COUL_T = ['#ff6b6b', '#ff9f43', '#ffcf33', '#9bd24b', '#3ec97b', '#2cc5b8', '#38a8ff', '#5c7cff', '#8f6bff', '#c15cf0', '#ee5fb3', '#9a8a7e'];
  const tbKey = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
  const getTb = () => { const m = getMoi(); return m ? store.get('tb:' + cleMoi(m), {}) : {}; };
  const tbMaitrise = (f) => !!f && Array.isArray(f.j) && f.j.length >= 2;
  function noterTable(q, juste) {
    const m = getMoi(); if (!q || !Array.isArray(q.fait) || !m) return;
    const ck = cleMoi(m), tb = store.get('tb:' + ck, {}), k = tbKey(q.fait[0], q.fait[1]), f = tb[k] || { j: [], e: 0 }, auj = jourISO();
    if (juste) { if (!f.j.includes(auj)) f.j.push(auj); f.j = f.j.slice(-2); f.e = Math.max(0, f.e - 1); } else { f.e = Math.min(9, f.e + 1); f.j = f.j.slice(0, -1); }
    tb[k] = f; store.set('tb:' + ck, tb);
    const sale = store.get('tbSale:' + ck, {}); sale[k] = true; store.set('tbSale:' + ck, sale);
  }
  // envoie au tableur les multiplications modifiées depuis le dernier envoi
  function envoyerTb() {
    const m = getMoi(); if (!m) return; const ck = cleMoi(m), sale = store.get('tbSale:' + ck, {}), tb = store.get('tb:' + ck, {}), out = {};
    Object.keys(sale).forEach((k) => { if (tb[k]) out[k] = tb[k]; });
    if (!Object.keys(out).length) return;
    store.set('tbSale:' + ck, {}); envoyerEtat({ tb: out });
  }
  const nbMaitrisees = (tb) => { let n = 0; for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) if (tbMaitrise(tb[a + 'x' + b])) n++; return n; };
  function htmlMurTables(grand) {
    const tb = getTb(); let h = '<div class="mur' + (grand ? ' grand' : '') + '"' + (grand ? ' role="grid"' : ' aria-hidden="true"') + '>';
    if (grand) { h += '<i class="coin"></i>'; for (let c = 1; c <= 12; c++) h += '<b class="ent" style="--c:' + COUL_T[c - 1] + '">' + c + '</b>'; }
    for (let l = 1; l <= 12; l++) { if (grand) h += '<b class="ent lig">' + l + '</b>';
      for (let c = 1; c <= 12; c++) { const f = tb[tbKey(l, c)], ok = tbMaitrise(f);
        h += grand ? '<button class="brique' + (ok ? ' f' : f && f.e ? ' e' : '') + '" data-t="' + c + '" style="--c:' + COUL_T[c - 1] + '" aria-label="' + l + ' fois ' + c + (ok ? ' : maîtrisé' : '') + '">' + (ok ? '' : '') + '</button>'
          : '<i class="' + (ok ? 'f' : '') + '" style="--c:' + COUL_T[c - 1] + '"></i>'; } }
    return h + '</div>';
  }
  function lancerTables(cfg, id) {
    window.TABLES_CFG = cfg; const t = THEMES.find((x) => x.id === (id || 'tables-libre'));
    if (t) demarrer(t, 1);
  }
  function vueTables(mode) {
    if (S) { arreterMinuteur(); stopKeys(); S = null; }
    const moi = getMoi(), tb = getTb(), nb = nbMaitrisees(tb);
    const retour = '<a class="btn btn-ghost back" href="#tables">← Le Mur des Tables</a>';
    if (mode === 'defi') { if (!moi) return demanderMoi(() => vueTables('defi')); return defiTables(); }
    if (mode === 'mur') {
      const renf = Object.keys(tb).filter((k) => !tbMaitrise(tb[k]) && tb[k].e > 0).sort((a, b) => tb[b].e - tb[a].e).slice(0, 5);
      app.innerHTML = '<div class="wrap page-tables"><a class="btn btn-ghost back" href="#tables">← Retour</a><h1>Mon mur</h1><p class="lead"><b>' + nb + '</b> multiplication' + (nb > 1 ? 's' : '') + ' maîtrisée' + (nb > 1 ? 's' : '') + ' sur 78. Une case colorée : tu l’as réussie sur deux jours différents.</p>' +
        '<section class="card mur-carte">' + htmlMurTables(true) + '<div class="legende">' + COUL_T.map((c, i) => '<span style="--c:' + c + '">' + (i + 1) + '</span>').join('') + '</div></section>' +
        (renf.length ? '<section class="card panel"><h2>À renforcer</h2><p class="dv-noms">' + renf.map((k) => '<b>' + k.replace('x', ' × ') + '</b>').join(' · ') + '</p></section>' : '') +
        '<p class="stats-note">Touche une case pour travailler la table de sa colonne.</p></div>';
      app.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => lancerTables({ tables: [+b.dataset.t], types: ['direct', 'trous'] }));
      return;
    }
    if (mode === 'ma') {
      const cfg = store.get('tablesCfg', { tables: [], types: ['direct', 'trous'] });
      const TYPES = [['direct', '7 × 8 = ?', 'Directes', 'Je donne le produit'], ['trous', '7 × ? = 56', 'À trous', 'Je cherche le facteur manquant'], ['reflechir', 'Combien de fois 7 dans 56 ?', 'À réfléchir', 'Astuces, doubles, petits problèmes']];
      const dessiner = () => {
        app.innerHTML = '<div class="wrap page-tables">' + retour + '<h1>Ma table</h1><p class="lead">Choisis la ou les tables à travailler, puis le type de questions.</p>' +
          '<div class="tuiles">' + COUL_T.map((c, i) => '<button class="tuile' + (cfg.tables.includes(i + 1) ? ' sel' : '') + '" data-tb="' + (i + 1) + '" style="--c:' + c + '" aria-pressed="' + cfg.tables.includes(i + 1) + '">' + (i + 1) + '</button>').join('') + '</div>' +
          '<div class="types">' + TYPES.map(([id, ex, nom, sous]) => '<button class="type' + (cfg.types.includes(id) ? ' sel' : '') + '" data-ty="' + id + '" aria-pressed="' + cfg.types.includes(id) + '"><span class="ex">' + esc(ex) + '</span><span><b>' + nom + '</b><small>' + sous + '</small></span></button>').join('') + '</div>' +
          '<button class="btn btn-primary go-tables" id="tb-go"' + (cfg.tables.length && cfg.types.length ? '' : ' disabled') + '>C’est parti ! · 10 questions</button>' +
          (cfg.tables.length ? '' : '<p class="stats-note">Touche au moins une table.</p>') + '</div>';
        app.querySelectorAll('[data-tb]').forEach((b) => b.onclick = () => { const n = +b.dataset.tb; cfg.tables = cfg.tables.includes(n) ? cfg.tables.filter((x) => x !== n) : cfg.tables.concat(n).sort((a, b2) => a - b2); store.set('tablesCfg', cfg); dessiner(); });
        app.querySelectorAll('[data-ty]').forEach((b) => b.onclick = () => { const t = b.dataset.ty; cfg.types = cfg.types.includes(t) ? cfg.types.filter((x) => x !== t) : cfg.types.concat(t); store.set('tablesCfg', cfg); dessiner(); });
        const go = app.querySelector('#tb-go'); if (go) go.onclick = () => lancerTables({ tables: cfg.tables.slice(), types: cfg.types.slice() });
      };
      return dessiner();
    }
    app.innerHTML = '<div class="wrap page-tables"><a class="btn btn-ghost back" href="#">← Accueil</a><h1>🧱 Le Mur des Tables</h1>' +
      '<section class="card mur-carte"><p class="lead"><b>' + nb + '</b> multiplication' + (nb > 1 ? 's' : '') + ' maîtrisée' + (nb > 1 ? 's' : '') + ' sur 78' + (moi ? '' : ' · identifie-toi pour construire ton mur') + '</p>' + htmlMurTables(false) +
      '<a class="btn btn-ghost" href="#tables-mur">Voir mon mur en grand</a></section>' +
      '<a class="mode-tab" href="#tables-ma" style="--c:#38a8ff"><span class="ico">7</span><span><b>Ma table</b><small>Je choisis les tables à travailler et le type de questions.</small></span></a>' +
      '<button class="mode-tab" id="tb-melange" style="--c:#ff9f43"><span class="ico">×</span><span><b>Toutes les tables</b><small>Un mélange de tout : directes, à trous, à réfléchir.</small></span></button>' +
      '<a class="mode-tab" href="#tables-defi" style="--c:#22223b"><span class="ico">⏱</span><span><b>Défi 60 secondes</b><small>Combien de briques en une minute ? Bats ton record' + (moi ? ' (' + (store.get('arcade:' + cleMoi(moi) + ':tables', 0) || 0) + ')' : '') + '.</small></span></a></div>';
    const bm = app.querySelector('#tb-melange'); if (bm) bm.onclick = () => demarrer(THEMES.find((x) => x.id === 'tables-melange'), 1);
  }
  const tbPick = (a) => a[Math.floor(Math.random() * a.length)], tbRnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  // Défi 60 secondes : on enchaîne, la réponse part toute seule dès qu’on a tapé tous les chiffres
  function defiTables() {
    const moi = getMoi(), ck = cleMoi(moi), cleRec = 'arcade:' + ck + ':tables', rec0 = store.get(cleRec, 0) || 0;
    const E = { fin: 0, bonnes: 0, total: 0, serie: 0, meilleure: 0, saisie: '', q: null, bloque: false, fini: false };
    app.innerHTML = '<div class="wrap page-tables defi"><div class="defi-haut"><a class="iconbtn" href="#tables" aria-label="Quitter">✕</a><div class="anneau" id="d-ring"><b id="d-sec">60</b></div><span class="defi-rec">Record : <b>' + rec0 + '</b></span></div>' +
      '<section class="feuille-defi"><span class="pastille" id="d-pas"></span><div class="tab-calc grand" id="d-q"></div></section>' +
      '<div class="defi-stats"><div><b id="d-bonnes">0</b><small>briques</small></div><div><b id="d-serie">0</b><small>🔥 d’affilée</small></div></div>' +
      '<div class="pad" id="d-pad">' + ['7', '8', '9', 'del', '4', '5', '6', '', '1', '2', '3', '', '0'].map((v) => (v === '' ? '<span></span>' : '<button class="key' + (v === 'del' ? ' op' : '') + '" data-k="' + v + '">' + (v === 'del' ? '⌫' : v) + '</button>')).join('') + '<span></span><span></span></div></div>';
    const nouvelle = () => { const T = tbPick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), k = tbRnd(2, 12), trou = Math.random() < 0.3, a = Math.random() < 0.5 ? [T, k] : [k, T];
      E.q = trou ? { txt: T + ' × <span class="trou" id="d-rep"></span> = ' + T * k, rep: String(k), fait: [T, k], T } : { txt: a[0] + ' × ' + a[1] + ' = <span class="trou" id="d-rep"></span>', rep: String(T * k), fait: [T, k], T };
      E.saisie = ''; app.querySelector('#d-q').innerHTML = E.q.txt; app.querySelector('#d-pas').textContent = 'table de ' + T; app.querySelector('#d-pas').style.setProperty('--c', COUL_T[T - 1]); };
    const maj = () => { const r = app.querySelector('#d-rep'); if (r) r.textContent = E.saisie; };
    const repondre = () => { if (E.bloque || E.fini) return; E.bloque = true; const juste = E.saisie === E.q.rep; E.total++;
      noterTable({ fait: E.q.fait }, juste);
      if (juste) { E.bonnes++; E.serie++; E.meilleure = Math.max(E.meilleure, E.serie); } else E.serie = 0;
      app.querySelector('#d-bonnes').textContent = E.bonnes; app.querySelector('#d-serie').textContent = E.serie;
      const f = app.querySelector('.feuille-defi'); f.classList.add(juste ? 'ok' : 'ko'); if (!juste) app.querySelector('#d-rep').textContent = E.q.rep;
      setTimeout(() => { f.classList.remove('ok', 'ko'); E.bloque = false; if (!E.fini) nouvelle(); }, juste ? 180 : 700); };
    const touche = (v) => { if (E.bloque || E.fini) return; if (v === 'del') E.saisie = E.saisie.slice(0, -1); else if (/^\d$/.test(v) && E.saisie.length < E.q.rep.length) E.saisie += v; maj(); if (E.saisie.length === E.q.rep.length) repondre(); };
    app.querySelector('#d-pad').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) touche(b.dataset.k); };
    const clavier = (e) => { if (!document.body.contains(app.querySelector('.defi'))) { document.removeEventListener('keydown', clavier); return; } if (e.key === 'Backspace') touche('del'); else if (/^\d$/.test(e.key)) touche(e.key); };
    document.addEventListener('keydown', clavier);
    const fin = () => { E.fini = true; document.removeEventListener('keydown', clavier);
      const nouveau = E.bonnes > rec0; if (nouveau) { store.set(cleRec, E.bonnes); envoyerEtat({ ar: { tables: E.bonnes } }); }
      envoyerTb();
      app.innerHTML = '<div class="wrap page-tables"><div class="end"><span class="eyebrow">Défi 60 secondes</span><div class="big">' + E.bonnes + '<small> briques</small></div><h1>' + (nouveau ? 'Nouveau record !' : E.bonnes >= rec0 ? 'Record égalé !' : 'Bien joué !') + '</h1>' +
        '<div class="stats"><div class="card stat"><b>' + E.total + '</b><span>questions</span></div><div class="card stat"><b>' + E.meilleure + '</b><span>meilleure série</span></div><div class="card stat"><b>' + Math.max(rec0, E.bonnes) + '</b><span>record</span></div></div>' +
        '<div class="btn-row"><button class="btn btn-primary" id="d-again">Rejouer</button><a class="btn" href="#tables-mur">Voir mon mur</a><a class="btn btn-ghost" href="#tables">Retour</a></div></div></div>';
      app.querySelector('#d-again').onclick = () => defiTables(); if (nouveau) pluie(); };
    nouvelle(); E.fin = Date.now() + 60000;
    const tic = () => { if (!document.body.contains(app.querySelector('.defi')) || E.fini) return; const r = Math.max(0, E.fin - Date.now());
      app.querySelector('#d-sec').textContent = Math.ceil(r / 1000); app.querySelector('#d-ring').style.setProperty('--p', Math.round(r / 600) + '%'); if (r <= 0) return fin(); setTimeout(tic, 100); };
    tic();
  }
  /* =====================================================================
     ACCESSIBILITÉ : police facile à lire (dys), taille du texte, contraste, mode calme, règle de lecture, lecture à voix haute.
     Les réglages sont gardés sur l'appareil (store 'a11y') et valables sur toutes les pages.
     ===================================================================== */
  const A11Y_DEF = { dys: 0, taille: 0, contraste: 0, calme: 0, regle: 0, voix: 0 };
  const lireA11y = () => Object.assign({}, A11Y_DEF, store.get('a11y', {}));
  function appliquerA11y() {
    const A = lireA11y(), R = document.documentElement.classList;
    R.toggle('a11y-dys', !!A.dys); R.toggle('a11y-t1', A.taille === 1); R.toggle('a11y-t2', A.taille === 2);
    R.toggle('a11y-contraste', !!A.contraste); R.toggle('a11y-calme', !!A.calme);
    let reg = document.getElementById('a11y-regle');
    if (A.regle && !reg) { reg = document.createElement('div'); reg.id = 'a11y-regle'; reg.setAttribute('aria-hidden', 'true'); document.body.appendChild(reg);
      const suit = (y) => { reg.style.top = (y - 22) + 'px'; };
      document.addEventListener('pointermove', (e) => { if (document.getElementById('a11y-regle')) suit(e.clientY); }, { passive: true });
      document.addEventListener('touchmove', (e) => { if (e.touches[0] && document.getElementById('a11y-regle')) suit(e.touches[0].clientY); }, { passive: true }); }
    if (!A.regle && reg) reg.remove();
    let v = document.getElementById('a11y-voix');
    const peutParler = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
    if (A.voix && peutParler && !v) { v = document.createElement('button'); v.id = 'a11y-voix'; v.type = 'button'; v.textContent = '🔊'; v.setAttribute('aria-label', 'Lire la question à voix haute');
      v.onclick = () => { try { speechSynthesis.cancel(); } catch (e) { /* */ }
        const sel = String(window.getSelection ? window.getSelection() : '').trim(), zone = document.querySelector('.enonce') || document.querySelector('main') || document.body;
        const clone = zone.cloneNode(true); clone.querySelectorAll('.trou').forEach((t) => { t.textContent = ' blanc '; }); clone.querySelectorAll('svg,script,style').forEach((n) => n.remove());
        const txt = (sel || clone.textContent).replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ').replace(/−|–/g, ' moins ').replace(/\s+/g, ' ').trim();
        const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 0.9; speechSynthesis.speak(u); };
      document.body.appendChild(v); }
    if ((!A.voix || !peutParler) && v) { v.remove(); try { speechSynthesis.cancel(); } catch (e) { /* */ } }
  }
  function panneauA11y() {
    let b = document.getElementById('a11y-bt'); if (b) return;
    b = document.createElement('button'); b.id = 'a11y-bt'; b.type = 'button'; b.setAttribute('aria-label', 'Accessibilité : réglages de lecture'); b.setAttribute('aria-expanded', 'false'); b.textContent = 'Aa';
    document.body.appendChild(b);
    const peutParler = typeof speechSynthesis !== 'undefined';
    b.onclick = () => {
      const ex = document.getElementById('a11y-pan'); if (ex) { ex.remove(); b.setAttribute('aria-expanded', 'false'); return; }
      const A = lireA11y(), p = document.createElement('div'); p.id = 'a11y-pan'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Accessibilité');
      const opt = (k, v, nom) => '<button type="button" class="o" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (A[k] === v) + '">' + nom + '</button>';
      p.innerHTML = '<h2>Confort de lecture</h2>' +
        '<div class="l"><b>Police</b><div class="c">' + opt('dys', 0, 'Normale') + opt('dys', 1, 'Facile à lire') + '</div></div>' +
        '<div class="l"><b>Taille du texte</b><div class="c">' + opt('taille', 0, 'Normale') + opt('taille', 1, 'Grande') + opt('taille', 2, 'Très grande') + '</div></div>' +
        '<div class="l"><b>Contraste</b><div class="c">' + opt('contraste', 0, 'Normal') + opt('contraste', 1, 'Renforcé') + '</div></div>' +
        '<div class="l"><b>Animations</b><div class="c">' + opt('calme', 0, 'Oui') + opt('calme', 1, 'Mode calme') + '</div></div>' +
        '<div class="l"><b>Règle de lecture</b><div class="c">' + opt('regle', 0, 'Non') + opt('regle', 1, 'Oui') + '</div></div>' +
        (peutParler ? '<div class="l"><b>Lecture à voix haute</b><div class="c">' + opt('voix', 0, 'Non') + opt('voix', 1, 'Oui (bouton 🔊)') + '</div></div>' : '') +
        '<div class="f"><button type="button" id="a11y-ok">Fermer</button></div>';
      document.body.appendChild(p); b.setAttribute('aria-expanded', 'true');
      p.onclick = (e) => { const o = e.target.closest('.o'); if (!o) return; const s = lireA11y(); s[o.dataset.k] = +o.dataset.v; store.set('a11y', s); appliquerA11y();
        p.querySelectorAll('.o').forEach((x) => x.setAttribute('aria-pressed', String(lireA11y()[x.dataset.k] === +x.dataset.v))); };
      p.querySelector('#a11y-ok').onclick = () => { p.remove(); b.setAttribute('aria-expanded', 'false'); b.focus(); };
    };
  }
  function initA11y() { appliquerA11y(); panneauA11y(); }
  /* =====================================================================
     LE JARDIN DES NOTIONS (6e) : une plante dont chaque partie pousse quand l'élève réussit (8/10) des séries
     sur les exercices de cette partie, en séries libres comme dans l'Expédition. Sans série réussie pendant 14 jours, la partie se fane.
     ===================================================================== */
  const JARDIN = [
    { id: 'racines', nom: 'Les racines', ic: '🌰', sous: 'Les nombres entiers et décimaux', cl: ['#c8956a', '#a8754a', '#8a5a36'], th: ['nombres-6e', 'decimaux-6e'] },
    { id: 'tige', nom: 'La tige', ic: '🌿', sous: 'Les opérations et les tables', cl: ['#3eae5c', '#7fd48f', '#2a8445'], th: ['operations-6e', 'division-6e', 'tables-6e'] },
    { id: 'feuilleG', nom: 'La feuille de gauche', ic: '🍃', sous: 'La géométrie', cl: ['#52c26a', '#9be3a8', '#2f8f48'], th: ['geometrie-6e', 'angles-6e', 'cercle-6e'] },
    { id: 'feuilleD', nom: 'La feuille de droite', ic: '🍃', sous: 'Périmètres, aires et programmation', cl: ['#52c26a', '#9be3a8', '#2f8f48'], th: ['perimetres-aires-6e', 'scratch-6e'] },
    { id: 'fleur', nom: 'La fleur', ic: '🌸', sous: 'Les fractions', cl: ['#f56fb0', '#ffd24a', '#c83e86'], th: ['fractions-6e', 'fractions-partage-6e', 'fractions2-6e'] },
    { id: 'fruits', nom: 'Les fruits', ic: '🍎', sous: 'Proportionnalité et problèmes', cl: ['#f0463c', '#3a8f4a', '#b5251d'], th: ['proportionnalite-6e', 'problemes-6e'] }
  ];
  const JD_STADES = ['grisée', 'bourgeon', 'pousse', 'épanouie'], JD_JOURS_SEC = 14;
  const jdPart = (themeId) => JARDIN.find((p) => p.th.includes(themeId));
  const getJd = () => { const m = getMoi(); return m ? store.get('jd:' + cleMoi(m), {}) : {}; };
  const jdNb = (p, jd) => p.th.filter((id) => jd[id]).length;
  const jdStade = (p, jd) => { const n = jdNb(p, jd), t = p.th.length; return n === 0 ? 0 : n === t ? 3 : n >= 2 && n * 2 >= t ? 2 : 1; };
  const jdSec = (p, jd) => { if (!jdStade(p, jd)) return false; const d = p.th.map((id) => jd[id] && jd[id].d).filter(Boolean).sort().pop(); return !!d && (Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5 > JD_JOURS_SEC; };
  const jdJoursSec = (p, jd) => { const d = p.th.map((id) => jd[id] && jd[id].d).filter(Boolean).sort().pop(); return d ? Math.floor((Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5) : 0; };
  const jdTheme = (id) => THEMES.find((t) => t.id === id);
  const jdMeilleur = (id) => { let b = null; for (let l = 1; l <= 3; l++) { const x = getBest(id, l); if (x && (!b || x.s / x.t > b.s / b.t)) b = x; } return b; };
  // à la première visite : ce que l'élève a déjà réussi compte tout de suite
  function jdAmorcer() {
    const m = getMoi(); if (!m) return; const ck = cleMoi(m); if (store.get('jdInit:' + ck, false)) return;
    const jd = store.get('jd:' + ck, {}), auj = jourISO(), nouv = {};
    JARDIN.forEach((p) => p.th.forEach((id) => { const b = jdMeilleur(id); if (!jd[id] && b && b.s / b.t >= 0.8) { jd[id] = { d: auj }; nouv[id] = jd[id]; } }));
    store.set('jd:' + ck, jd); store.set('jdInit:' + ck, true); if (Object.keys(nouv).length) envoyerEtat({ jd: nouv });
  }
  // une série réussie sur ce thème (ou sur la mission de l'Expédition liée à ce thème) : la plante pousse ou est arrosée
  function jdCredit(themeId) {
    const m = getMoi(); if (!m) return null; let id = themeId;
    if (/^exp-/.test(id)) { const e = THEMES.find((t) => t.id === id) || (window.EXPEDITION && window.EXPEDITION.themes.find((t) => t.id === id)); id = e && typeof e.lien === 'string' ? e.lien : null; }
    const p = id && jdPart(id); if (!p) return null;
    const ck = cleMoi(m), jd = store.get('jd:' + ck, {}), avant = jdStade(p, jd), nouveau = !jd[id], seche = jdSec(p, jd);
    jd[id] = { d: jourISO() }; store.set('jd:' + ck, jd); envoyerEtat({ jd: { [id]: jd[id] } });
    return { part: p, avant, apres: jdStade(p, jd), nouveau, seche };
  }
  const jdMessage = (r) => !r ? '' : '<div class="card jd-msg"><span aria-hidden="true">' + (r.apres > r.avant ? '🌱' : r.nouveau ? '🌱' : '💧') + '</span><span>' +
    (r.apres > r.avant ? 'Très bien ! <b>' + esc(r.part.nom.toLowerCase()) + '</b> de ta plante ' + (r.apres === 3 ? 'est <b>épanouie</b>' : r.apres === 2 ? 'est une <b>pousse</b>' : 'est un <b>bourgeon</b>') + ' !'
      : r.nouveau ? 'Très bien ! Ta plante pousse : <b>' + esc(r.part.nom.toLowerCase()) + '</b> avance.' : r.seche ? 'Très bien, tu as <b>arrosé</b> ' + esc(r.part.nom.toLowerCase()) + ' : elle se redresse !' : 'Très bien, ça <b>arrose</b> ta plante !') +
    ' <a href="#jardin">Voir mon jardin</a></span></div>';
  // les parties dessinées : un fantôme grisé en pointillés (la partie à faire pousser) et la partie vivante par-dessus
  const JD_DEFS = '<defs>' +
    '<g id="jd-racines" stroke-linecap="round" fill="none" style="stroke:var(--c1)"><path d="M170 300C170 332 163 352 148 384" stroke-width="7"/><path d="M170 300C173 336 187 362 207 396" stroke-width="7"/><path d="M168 314C142 326 117 336 94 364" stroke-width="5"/><path d="M172 320C200 331 226 339 252 362" stroke-width="5"/><path d="M148 384C140 394 132 398 124 400M148 384C150 396 148 404 146 410M207 396C214 404 224 408 232 410M94 364C86 366 78 372 70 378M252 362C262 364 270 370 276 378" stroke-width="3"/><path d="M120 342C112 336 104 336 98 338M226 346C234 340 242 340 250 342" stroke-width="3"/></g>' +
    '<g id="jd-tige" stroke-linecap="round" fill="none"><path d="M170 302C167 262 177 222 169 172C165 146 171 126 170 108" stroke-width="12" style="stroke:var(--c1)"/><path d="M174 296C172 262 181 224 173 176" stroke-width="3" style="stroke:var(--c2)"/></g>' +
    '<g id="jd-feuilleG"><path d="M170 238C140 235 111 214 94 182C128 180 159 197 170 238Z" style="fill:var(--c1);stroke:var(--s);stroke-width:1.5"/><path d="M168 234C146 220 124 203 106 188" fill="none" style="stroke:var(--c2);stroke-width:2.5;stroke-linecap:round"/></g>' +
    '<g id="jd-feuilleD"><path d="M170 204C199 201 228 181 246 150C213 148 182 165 170 204Z" style="fill:var(--c1);stroke:var(--s);stroke-width:1.5"/><path d="M172 200C194 186 216 168 236 154" fill="none" style="stroke:var(--c2);stroke-width:2.5;stroke-linecap:round"/></g>' +
    '<g id="jd-fleur"><g style="fill:var(--c1);stroke:var(--s);stroke-width:1.5">' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => '<ellipse cx="170" cy="70" rx="13" ry="22" transform="rotate(' + a + ' 170 100)"/>').join('') + '</g><circle cx="170" cy="100" r="15" style="fill:var(--c2);stroke:var(--s);stroke-width:1.5"/></g>' +
    '<g id="jd-fruits" stroke-linecap="round"><path d="M170 270C192 270 207 277 215 293" fill="none" style="stroke:var(--c2);stroke-width:3.5"/><path d="M169 256C150 259 138 269 133 285" fill="none" style="stroke:var(--c2);stroke-width:3.5"/><circle cx="215" cy="302" r="13" style="fill:var(--c1);stroke:var(--s);stroke-width:1.5"/><circle cx="133" cy="294" r="12" style="fill:var(--c1);stroke:var(--s);stroke-width:1.5"/><circle cx="211" cy="297" r="3.5" style="fill:#fff;opacity:.55"/><circle cx="129" cy="289" r="3" style="fill:#fff;opacity:.55"/></g></defs>';
  const JD_ORIG = { racines: '170px 300px', tige: '170px 302px', feuilleG: '170px 238px', feuilleD: '170px 204px', fleur: '170px 100px', fruits: '170px 262px' };
  const JD_POS = { racines: [60, 296, 220, 125], tige: [152, 100, 36, 205], feuilleG: [84, 172, 92, 74], feuilleD: [160, 140, 92, 68], fleur: [110, 40, 120, 122], fruits: [112, 252, 118, 62] };
  const JD_GOUTTE = { racines: [240, 330], tige: [186, 230], feuilleG: [88, 176], feuilleD: [240, 152], fleur: [210, 60], fruits: [218, 285] };
  function jdSVG(jd, cur, mini, stades) {
    let g = '';
    JARDIN.forEach((p, i) => { const s = stades ? stades[i] : jdStade(p, jd), sec = jdSec(p, jd) && s, rot = sec ? ' rotate(' + (p.id === 'feuilleG' ? -9 : 7) + 'deg)' : '', sc = [0.2, 0.55, 0.8, 1][s];
      g += '<g class="jd-part' + (p.id === cur ? ' on' : '') + '" data-p="' + p.id + '"' + (mini ? '' : ' tabindex="0" role="button" aria-label="' + esc(p.nom + ' : ' + p.sous) + '"') + '>' +
        '<use href="#jd-' + p.id + '" style="--c1:#ece6da;--c2:#e2dccf;--s:#b8b0a0;stroke-dasharray:4 3;' + (p.id === 'racines' || p.id === 'tige' ? 'stroke:#b8b0a0;' : '') + 'opacity:' + (s === 3 ? 0 : 1) + '"/>' +
        '<use href="#jd-' + p.id + '" class="jd-live' + (sec ? ' wilt' : '') + '" style="--c1:' + p.cl[0] + ';--c2:' + p.cl[1] + ';--s:' + p.cl[2] + ';transform-origin:' + JD_ORIG[p.id] + ';transform-box:view-box;opacity:' + (s ? 1 : 0) + ';transform:scale(' + sc + ')' + rot + '"/>' +
        (sec && !mini ? '<text class="jd-goutte" x="' + JD_GOUTTE[p.id][0] + '" y="' + JD_GOUTTE[p.id][1] + '" font-size="20">💧</text>' : '') +
        (mini ? '' : '<rect class="jd-sel" rx="12" x="' + JD_POS[p.id][0] + '" y="' + JD_POS[p.id][1] + '" width="' + JD_POS[p.id][2] + '" height="' + JD_POS[p.id][3] + '"/>') + '</g>'; });
    return '<svg class="jd-svg" viewBox="' + (mini ? '40 20 260 400' : '0 0 340 440') + '" role="' + (mini ? 'img' : 'group') + '" aria-label="Ma plante">' + JD_DEFS +
      (mini ? '' : '<circle cx="285" cy="50" r="26" fill="#ffd54a"/><g class="jd-nuage"><ellipse cx="70" cy="60" rx="34" ry="12" fill="#fff" opacity=".9"/><ellipse cx="92" cy="52" rx="22" ry="12" fill="#fff" opacity=".9"/></g>') +
      '<path d="M0 300Q85 286 170 298T340 296V440H0Z" fill="#8b5e3c"/><path d="M0 300Q85 286 170 298T340 296" fill="none" stroke="#5fbf5a" stroke-width="10" stroke-linecap="round"/>' +
      '<g fill="#6f4a2e" opacity=".55"><circle cx="40" cy="340" r="3"/><circle cx="300" cy="350" r="3.5"/><circle cx="60" cy="410" r="3"/><circle cx="280" cy="415" r="3"/></g>' + g + '</svg>';
  }
  const jdPourcent = (jd) => { const t = JARDIN.reduce((a, p) => a + p.th.length, 0), f = JARDIN.reduce((a, p) => a + jdNb(p, jd), 0); return { t, f, pc: Math.round(100 * f / t) }; };
  // la partie à travailler en premier : celle qui a soif, sinon la plus avancée, sinon la première grisée
  function jdConseil(jd) {
    const sec = JARDIN.find((p) => jdSec(p, jd)), enc = JARDIN.filter((p) => { const s = jdStade(p, jd); return s > 0 && s < 3; }).sort((a, b) => jdNb(b, jd) / b.th.length - jdNb(a, jd) / a.th.length)[0], nv = JARDIN.find((p) => !jdStade(p, jd));
    const p = sec || enc || nv; if (!p) return null;
    const id = sec ? p.th.find((x) => jd[x]) || p.th[0] : p.th.find((x) => !jd[x]) || p.th[0];
    return { p, id, sec: !!sec };
  }
  function jdLancer(id) {
    const t = jdTheme(id); if (!t) return; let lvl = 3;
    for (let l = 1; l <= 3; l++) { const b = getBest(id, l); if (!b || b.s / b.t < 0.8) { lvl = l; break; } }
    demarrer(t, lvl);
  }
  function htmlJardinCarte(niveau) {
    const moi = getMoi(); if (!moi || niveau !== '6e') return ''; jdAmorcer();
    const jd = getJd(), { pc } = jdPourcent(jd), c = jdConseil(jd);
    return '<a class="card jd-carte" href="#jardin" data-vit="jardin"><span class="jd-mini">' + jdSVG(jd, null, true) + '</span><span class="jd-txt"><span class="vit-eyebrow">Mon jardin</span><strong>Ta plante : ' + pc + ' %</strong>' +
      '<span class="jd-bar"><i style="width:' + pc + '%"></i></span>' +
      (c ? '<small>' + (c.sec ? '💧 ' + esc(c.p.nom) + (/^Les /.test(c.p.nom) ? ' ont soif : une série et elles se redressent.' : ' a soif : une série et elle se redresse.') : pc === 100 ? '🌸 Ta plante est épanouie !' : 'Prochaine pousse : ' + esc(c.p.nom.toLowerCase()) + ' (' + esc(c.p.sous.toLowerCase()) + ')') + '</small>' : '<small>🌸 Ta plante est épanouie !</small>') +
      '<span class="vit-go">Faire pousser <span aria-hidden="true">→</span></span></span></a>';
  }
  function vueJardin(cur) {
    if (S) { arreterMinuteur(); stopKeys(); S = null; }
    const moi = getMoi(); if (!moi) return demanderMoi(() => vueJardin(cur)); jdAmorcer();
    const ck = cleMoi(moi), jd = getJd(), vu = store.get('jdVu:' + ck, null), stades = JARDIN.map((p) => jdStade(p, jd));
    cur = cur || (jdConseil(jd) || { p: JARDIN[0] }).p.id;
    const dessiner = (anim) => {
      const p = JARDIN.find((x) => x.id === cur), s = jdStade(p, jd), nf = jdNb(p, jd), { pc, t, f } = jdPourcent(jd), c = jdConseil(jd);
      app.innerHTML = '<div class="wrap page-jardin"><a class="btn btn-ghost back" href="#">← Accueil</a><h1>🌱 Mon jardin</h1><p class="lead">Chaque partie de ta plante pousse quand tu réussis des séries (8/10 ou plus).</p>' +
        '<div class="jd-bar grand"><i style="width:' + pc + '%"></i></div><div class="jd-pct"><span>' + pc + ' %</span><span>' + (f === t ? 'Plante épanouie : bravo !' : (t - f) + ' exercice' + (t - f > 1 ? 's' : '') + ' pour une plante épanouie') + '</span></div>' +
        (c ? '<button class="jd-conseil" id="jd-cons"><span aria-hidden="true">' + (c.sec ? '💧' : '🌿') + '</span><span><b>' + (c.sec ? 'Ta plante a soif : arrose ' + esc(c.p.nom.toLowerCase()) : 'Prochaine pousse : ' + esc(c.p.nom.toLowerCase())) + '</b><small>' + (c.sec ? 'Une série réussie sur « ' : 'Fais une série sur « ') + esc((jdTheme(c.id) || {}).titre || '') + ' » →</small></span></button>' : '') +
        '<div class="jd-scene">' + jdSVG(jd, cur, false, anim ? vu : null) + '<span class="jd-cap">Touche une partie pour la faire pousser</span></div>' +
        '<div class="jd-chips">' + JARDIN.map((q) => { const sq = jdStade(q, jd); return '<button class="jd-chip' + (sq === 0 ? ' gris' : '') + (jdSec(q, jd) ? ' sec' : '') + '" data-p="' + q.id + '" aria-pressed="' + (q.id === cur) + '" style="--c:' + q.cl[0] + '"><b>' + q.ic + ' ' + esc(q.nom.replace(/^L[ae]s? /, '')) + '</b><small>' + jdNb(q, jd) + '/' + q.th.length + '</small><span class="pips">' + q.th.map((id) => '<i class="' + (jd[id] ? 'f' : '') + '"></i>').join('') + '</span></button>'; }).join('') + '</div>' +
        '<section class="card jd-panneau"><h2>' + p.ic + ' ' + esc(p.nom) + '</h2><p class="jd-dom">' + esc(p.sous) + '</p>' +
        '<div class="jd-etat">' + JD_STADES.map((n, i) => i ? '<span class="' + (s >= i ? 'f' : '') + '">' + (s >= i ? '✔ ' : '') + n + '</span>' : '').join('') + '</div>' +
        (jdSec(p, jd) ? '<div class="jd-alerte eau">💧 Cette partie n’a pas été arrosée depuis ' + jdJoursSec(p, jd) + ' jours : une série réussie suffit à la remettre d’aplomb.</div>' : '') +
        (s === 0 ? '<div class="jd-alerte">🔒 Cette partie est encore grisée. Réussis une série ci-dessous pour la faire apparaître.</div>' : '') +
        '<ul class="jd-series">' + p.th.map((id) => { const th = jdTheme(id), b = jdMeilleur(id); return '<li class="' + (jd[id] ? 'fait' : '') + '"><span class="coche">' + (jd[id] ? '✓' : '') + '</span><span class="nom">' + esc(th ? th.titre : id) + '<small>' + (b ? 'Meilleur score : ' + b.s + '/' + b.t : jd[id] ? 'Réussi' : 'Pas encore réussi') + '</small></span><button class="btn ' + (jd[id] ? 'btn-ghost' : 'btn-primary') + '" data-lance="' + id + '">' + (jd[id] ? 'Refaire' : 'Lancer') + '</button></li>'; }).join('') + '</ul>' +
        (nf < p.th.length ? '<button class="btn btn-primary jd-gros" data-lance="' + (p.th.find((id) => !jd[id])) + '">Faire pousser ' + esc(p.nom.toLowerCase()) + ' →</button>' : '<p class="stats-note">Cette partie est épanouie. Tu peux t’entraîner encore pour la garder en forme.</p>') + '</section></div>';
      app.querySelectorAll('.jd-part, .jd-chip').forEach((el) => { el.onclick = () => { cur = el.dataset.p; dessiner(false); }; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cur = el.dataset.p; dessiner(false); } }; });
      app.querySelectorAll('[data-lance]').forEach((b) => b.onclick = () => jdLancer(b.dataset.lance));
      const cb = app.querySelector('#jd-cons'); if (cb) cb.onclick = () => jdLancer(c.id);
    };
    // la plante part de ce que l'élève avait vu la dernière fois, puis grandit sous ses yeux
    if (vu && vu.some((s, i) => s !== stades[i])) { dessiner(true); setTimeout(() => { if (document.querySelector('.page-jardin')) dessiner(false); }, 600); } else dessiner(false);
    store.set('jdVu:' + ck, stades);
  }
  /* =====================================================================
     REVENIR SUR LE SITE : coffre du jour (autocollants), prochaine étape annoncée en fin de série,
     rendez-vous maths (rappel d'agenda .ics) et installation du site sur l'écran d'accueil.
     ===================================================================== */
  const AUTOCOLLANTS = [
    { id: 's1', ic: '🔢', nom: 'Le Compteur', r: 0 }, { id: 's2', ic: '➕', nom: 'Plus Plus', r: 0 }, { id: 's3', ic: '➖', nom: 'Moins Moins', r: 0 }, { id: 's4', ic: '✖️', nom: 'Le Multiplicateur', r: 0 },
    { id: 's5', ic: '➗', nom: 'Le Partageur', r: 0 }, { id: 's6', ic: '📐', nom: 'L’Équerre', r: 0 }, { id: 's7', ic: '📏', nom: 'La Règle', r: 0 }, { id: 's8', ic: '🧮', nom: 'Le Boulier', r: 0 },
    { id: 's9', ic: '🔺', nom: 'Le Triangle', r: 0 }, { id: 's10', ic: '⭕', nom: 'Le Cercle', r: 0 }, { id: 's11', ic: '🟦', nom: 'Le Carreau', r: 0 }, { id: 's12', ic: '🧩', nom: 'Le Puzzle', r: 0 },
    { id: 's13', ic: '🦊', nom: 'Renard Rusé', r: 1 }, { id: 's14', ic: '🚀', nom: 'Fusée Fractions', r: 1 }, { id: 's15', ic: '🌋', nom: 'Volcan Vitesse', r: 1 }, { id: 's16', ic: '🧠', nom: 'Super Cerveau', r: 1 },
    { id: 's17', ic: '⚡', nom: 'Éclair de Calcul', r: 1 }, { id: 's18', ic: '🎯', nom: 'Pile au But', r: 1 }, { id: 's19', ic: '🦉', nom: 'Chouette Hypoténuse', r: 1 }, { id: 's20', ic: '🐙', nom: 'Pieuvre Tentacule', r: 1 },
    { id: 's21', ic: '🐉', nom: 'Dragon Pythagore', r: 2 }, { id: 's22', ic: '👑', nom: 'Couronne du Calcul', r: 2 }, { id: 's23', ic: '🌟', nom: 'Étoile Filante', r: 2 }, { id: 's24', ic: '💎', nom: 'Diamant Premier', r: 2 }
  ];
  const STICKER_SVG = {
    s1: '<rect x="8" y="9" width="32" height="30" rx="6" fill="#4cc9f0"/><rect x="12" y="13" width="24" height="11" rx="3" fill="#e8fbff"/><text x="24" y="22" font-size="9" font-weight="900" text-anchor="middle" fill="#22223b" stroke="none">123</text><g fill="#fff"><circle cx="16" cy="31" r="2.6"/><circle cx="24" cy="31" r="2.6"/><circle cx="32" cy="31" r="2.6"/></g>',
    s2: '<circle cx="24" cy="24" r="18" fill="#06d6a0"/><path d="M24 13v22M13 24h22" stroke="#fff" stroke-width="6"/>',
    s3: '<circle cx="24" cy="24" r="18" fill="#ef476f"/><path d="M13 24h22" stroke="#fff" stroke-width="6"/>',
    s4: '<circle cx="24" cy="24" r="18" fill="#ffd166"/><path d="M16 16l16 16M32 16L16 32" stroke="#22223b" stroke-width="5"/>',
    s5: '<circle cx="24" cy="24" r="18" fill="#8338ec"/><path d="M14 24h20" stroke="#fff" stroke-width="4"/><g fill="#fff" stroke="none"><circle cx="24" cy="15" r="3.4"/><circle cx="24" cy="33" r="3.4"/></g>',
    s6: '<path d="M9 39V9l30 30z" fill="#ffd166"/><path d="M15 32V22l10 10z" fill="#fff8e1"/><path d="M9 31h6v8" fill="none" stroke-width="1.5"/>',
    s7: '<g transform="rotate(-30 24 24)"><rect x="3" y="16" width="42" height="16" rx="3" fill="#f4a261"/><path d="M10 16v7M16 16v5M22 16v7M28 16v5M34 16v7M40 16v5" stroke-width="1.8"/></g>',
    s8: '<rect x="7" y="9" width="34" height="30" rx="4" fill="#fff3e0" stroke="#8d5524" stroke-width="3"/><path d="M8 18h32M8 24h32M8 30h32" stroke-width="1.5"/><g stroke-width="1.2"><circle cx="15" cy="18" r="3" fill="#ef476f"/><circle cx="21" cy="18" r="3" fill="#ef476f"/><circle cx="30" cy="24" r="3" fill="#4cc9f0"/><circle cx="24" cy="24" r="3" fill="#4cc9f0"/><circle cx="14" cy="30" r="3" fill="#ffd166"/><circle cx="34" cy="30" r="3" fill="#ffd166"/></g>',
    s9: '<path d="M24 7L42 39H6z" fill="#f72585"/><g fill="#fff" stroke="none"><circle cx="19" cy="28" r="3"/><circle cx="29" cy="28" r="3"/></g><g fill="#22223b" stroke="none"><circle cx="19.5" cy="28.5" r="1.4"/><circle cx="29.5" cy="28.5" r="1.4"/></g><path d="M20 34q4 3 8 0" fill="none" stroke="#fff"/>',
    s10: '<circle cx="24" cy="24" r="17" fill="#4cc9f0"/><circle cx="24" cy="24" r="8" fill="#fffaf3"/><path d="M24 24l12-9" stroke-width="2"/><circle cx="24" cy="24" r="2" fill="#22223b"/>',
    s11: '<rect x="7" y="7" width="34" height="34" rx="3" fill="#f3f6ff"/><path d="M18 7v34M30 7v34M7 18h34M7 30h34" stroke="#5c7cfa" stroke-width="1.5"/><path d="M13 7v34" stroke="#ef476f" stroke-width="1.8"/><rect x="18" y="18" width="12" height="12" fill="#5c7cfa" stroke="none" opacity=".85"/>',
    s12: '<rect x="6" y="13" width="22" height="22" rx="3" fill="#06d6a0"/><circle cx="28" cy="24" r="5" fill="#06d6a0" stroke="none"/><path d="M28 19a5 5 0 010 10" fill="none"/><rect x="29" y="13" width="13" height="22" rx="3" fill="#ffd166"/><circle cx="29" cy="24" r="5" fill="#fffaf3" stroke="none"/><path d="M29 19a5 5 0 000 10" fill="none"/><circle cx="17" cy="24" r="2" fill="#fff" stroke="none"/>',
    s13: '<path d="M6 8l10 8h16l10-8v20L24 42 6 28z" fill="#f4722b"/><path d="M13 28l11 14 11-14-11 4z" fill="#fff"/><g fill="#22223b" stroke="none"><circle cx="17" cy="23" r="2.2"/><circle cx="31" cy="23" r="2.2"/><circle cx="24" cy="39" r="2.4"/></g>',
    s14: '<path d="M24 4c8 7 9 21 6 31H18C15 25 16 11 24 4z" fill="#e9ecef"/><circle cx="24" cy="19" r="4.5" fill="#4cc9f0"/><path d="M18 29l-8 9 8-2zM30 29l8 9-8-2z" fill="#ef476f"/><path d="M20 36q4 11 8 0z" fill="#ffd166"/>',
    s15: '<path d="M5 41l12-24h14l12 24z" fill="#8d5524"/><path d="M17 17l3 6 4-4 4 4 3-6z" fill="#ef476f"/><g fill="#ffd166" stroke="none"><circle cx="19" cy="9" r="2"/><circle cx="29" cy="7" r="2.4"/><circle cx="24" cy="12" r="1.6"/></g><path d="M22 30q2 3 4 0" fill="none" stroke="#ffd166"/>',
    s16: '<circle cx="18" cy="26" r="11" fill="#ff8fab"/><circle cx="30" cy="26" r="11" fill="#ff8fab"/><path d="M24 15v22M14 22q4 2 6-2M34 22q-4 2-6-2M14 31q4-2 6 2M34 31q-4-2-6 2" fill="none" stroke-width="1.6"/><path d="M24 3l2 4 4 .5-3 3 .8 4L24 12l-3.8 2.500.8-4-3-3 4-.5z" fill="#ffd60a" stroke-width="1.5"/>',
    s17: '<path d="M28 4L11 27h11l-4 17 19-26H26z" fill="#ffd60a"/>',
    s18: '<circle cx="21" cy="27" r="16" fill="#ef476f"/><circle cx="21" cy="27" r="11" fill="#fff"/><circle cx="21" cy="27" r="6" fill="#ef476f"/><circle cx="21" cy="27" r="2" fill="#fff" stroke="none"/><path d="M21 27L41 7" stroke-width="2.5"/><path d="M41 7l-1 7M41 7l-7 1M37 11l-1 6M37 11l-6 1" stroke="#4cc9f0" stroke-width="2"/>',
    s19: '<path d="M10 6l8 6h12l8-6v26c0 7-7 12-14 12S10 39 10 32z" fill="#a1887f"/><ellipse cx="24" cy="34" rx="8" ry="7" fill="#efebe9" stroke="none"/><g fill="#fff"><circle cx="18" cy="20" r="6"/><circle cx="30" cy="20" r="6"/></g><g fill="#22223b" stroke="none"><circle cx="18.500" cy="20.500" r="2.600"/><circle cx="29.500" cy="20.500" r="2.600"/></g><path d="M21.500 25h5L24 30z" fill="#ffd166" stroke-width="1.5"/>',
    s20: '<path d="M10 28c-3 8-5 10-5 13 3 0 5-3 7-6M17 31c-1 6-2 9-2 11 3 0 4-3 5-7M31 31c1 6 2 9 2 11-3 0-4-3-5-7M38 28c3 8 5 10 5 13-3 0-5-3-7-6" fill="#b388ff"/><path d="M10 26a14 14 0 0128 0c0 7-5 9-14 9s-14-2-14-9z" fill="#8338ec"/><g fill="#fff"><circle cx="18" cy="24" r="4"/><circle cx="30" cy="24" r="4"/></g><g fill="#22223b" stroke="none"><circle cx="18.500" cy="24.500" r="1.800"/><circle cx="29.500" cy="24.500" r="1.800"/></g>',
    s21: '<path d="M14 14l3-8 5 7M26 12l4-7 3 9" fill="#ffd166" stroke-width="1.8"/><circle cx="21" cy="27" r="14" fill="#06d6a0"/><ellipse cx="35" cy="30" rx="9" ry="7" fill="#06d6a0"/><circle cx="19" cy="23" r="3.400" fill="#fff"/><circle cx="19.600" cy="23.400" r="1.600" fill="#22223b" stroke="none"/><g fill="#22223b" stroke="none"><circle cx="37" cy="27" r="1.200"/><circle cx="40" cy="30" r="1.200"/></g><path d="M30 35q4 2 8 0" fill="none" stroke-width="1.5"/><path d="M42 20q3-4 2-8 4 3 2 8" fill="#ef476f" stroke-width="1.5"/>',
    s22: '<path d="M7 36L5 13l11 9 8-13 8 13 11-9-2 23z" fill="#ffd60a"/><rect x="7" y="36" width="34" height="6" rx="2" fill="#e0a800"/><g stroke-width="1.5"><circle cx="24" cy="27" r="3.200" fill="#ef476f"/><circle cx="14" cy="30" r="2.200" fill="#4cc9f0"/><circle cx="34" cy="30" r="2.200" fill="#06d6a0"/></g>',
    s23: '<path d="M24 3l6 13 14 1.500-10.500 9.500 3 14L24 33.500 11.500 41l3-14L4 17.500 18 16z" fill="#ffd60a"/><g fill="#22223b" stroke="none"><circle cx="19.500" cy="22" r="1.800"/><circle cx="28.500" cy="22" r="1.800"/></g><path d="M20 27q4 3 8 0" fill="none" stroke-width="1.6"/>',
    s24: '<path d="M13 7h22l10 13-21 23L3 20z" fill="#4cc9f0"/><path d="M3 20h42M17 7l-4 13 11 23M31 7l4 13-11 23M13 20L24 7l11 13" fill="none" stroke-width="1.4"/><path d="M12 13l2-2" stroke="#fff" stroke-width="2"/>'
  };
  const svgSt = (id) => '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#22223b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (STICKER_SVG[id] || '') + '</g></svg>';
  const RARETE = ['Commun', 'Rare', 'Épique'], COFFRES = ['bronze', 'argent', 'or'], PROBA_COFFRE = [[75, 22, 3], [55, 35, 10], [35, 45, 20]];
  const getSt = () => { const m = getMoi(); return m ? store.get('st:' + cleMoi(m), []) : []; };
  const coffreDispo = () => { const m = getMoi(); return !!m && store.get('cf:' + cleMoi(m), '') !== jourISO(); };
  const tierCoffre = (jours) => (jours >= 7 ? 2 : jours >= 3 ? 1 : 0);
  function ouvrirCoffre() {
    const m = getMoi(); if (!m || !coffreDispo()) return null; const ck = cleMoi(m), st = getSt(), tier = tierCoffre(getProfil(m).jours || 1);
    let roll = Math.random() * 100, r = 0; const pr = PROBA_COFFRE[tier]; if (roll < pr[0]) r = 0; else if (roll < pr[0] + pr[1]) r = 1; else r = 2;
    const reste = (rr) => AUTOCOLLANTS.filter((a) => a.r === rr && !st.includes(a.id));
    let cand = reste(r); for (const alt of [0, 1, 2, 1, 0]) { if (cand.length) break; cand = reste(alt); }
    store.set('cf:' + ck, jourISO()); if (!cand.length) { envoyerEtat({ cf: jourISO() }); return { tier, rien: true }; }
    const a = cand[Math.floor(Math.random() * cand.length)]; st.push(a.id); store.set('st:' + ck, st); envoyerEtat({ st: [a.id], cf: jourISO() });
    return { tier, a, total: st.length };
  }
  const collectionComplete = () => getSt().length >= AUTOCOLLANTS.length;
  function htmlCoffre() {
    if (!getMoi() || !coffreDispo() || collectionComplete()) return '';
    const t = tierCoffre(getProfil(getMoi()).jours || 1);
    return '<div class="card coffre ' + COFFRES[t] + '" id="cf-zone"><button class="cf-btn" id="cf-ouvrir" aria-label="Ouvrir mon coffre du jour"><span class="cf-ico" aria-hidden="true">🎁</span><span class="cf-txt"><b>Ton coffre du jour est prêt !</b><small>Coffre ' + COFFRES[t] + (t < 2 ? ' · plus rare à ' + (t === 0 ? '3' : '7') + ' jours de suite' : ' · le plus rare') + '</small></span><span class="cf-go">Ouvrir</span></button></div>';
  }
  const htmlAutocollant = (a, nouveau) => '<span class="sticker r' + a.r + (nouveau ? ' neuf' : '') + '" title="' + esc(a.nom) + '"><span class="s-ic">' + svgSt(a.id) + '</span><span class="s-nom">' + esc(a.nom) + '</span><span class="s-r">' + RARETE[a.r] + '</span></span>';
  // dernière ligne de la série : la prochaine bonne raison de revenir
  function htmlSuite(ok) {
    const m = getMoi(); if (!m) return ''; const ck = cleMoi(m), p = getProfil(m), jours = p.jours || 1, L = [];
    const nb = store.get('nbSeries:' + ck, 0) + 1; store.set('nbSeries:' + ck, nb);
    if (!coffreDispo() && !collectionComplete()) L.push('🎁 Coffre du jour ouvert. Reviens demain pour le suivant' + (jours < 3 ? ' : à 3 jours de suite, il devient <b>argent</b> (plus de chances de rares).' : jours < 7 ? ' : à 7 jours de suite, il devient <b>or</b> (plus de chances d’épiques), encore ' + (7 - jours) + ' jour' + (7 - jours > 1 ? 's' : '') + '.' : ' : ta flamme de ' + jours + ' jours te garde le coffre <b>or</b> !'));
    const sem = p.sem && p.sem.k === lundiDe() ? p.sem.n : 0;
    if (sem < SERIES_SEMAINE) L.push('📅 ' + sem + '/' + SERIES_SEMAINE + ' séries cette semaine : encore ' + (SERIES_SEMAINE - sem) + ' pour valider ta semaine.');
    if (!store.get('rdv:' + ck, null) && nb >= 2) L.push('⏰ <a href="#profil">Programme ton rendez-vous maths</a> : un rappel dans ton agenda, à l’heure qui te convient.');
    return L.length ? '<div class="card suite"><b>La suite</b><ul>' + L.slice(0, 2).map((x) => '<li>' + x + '</li>').join('') + '</ul></div>' : '';
  }
  const htmlFinSerie = (ok) => (getMoi() ? (ok ? htmlCoffre() : '') + htmlSuite(ok) : '');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#cf-ouvrir'); if (!b) return; const z = document.getElementById('cf-zone'); if (!z) return;
    z.classList.add('secoue'); b.disabled = true;
    setTimeout(() => { const r = ouvrirCoffre(); if (!r) { z.remove(); return; }
      z.classList.remove('secoue'); z.classList.add('ouvert');
      z.innerHTML = r.rien ? '<p class="cf-fin">🎉 Tu as déjà tous les autocollants !</p>' : '<div class="cf-rev"><span class="cf-eyebrow">Tu as gagné un autocollant ' + RARETE[r.a.r].toLowerCase() + ' !</span>' + htmlAutocollant(r.a, true) + '<small>' + r.total + ' sur ' + AUTOCOLLANTS.length + ' dans ta collection · <a href="#profil">Voir ma collection</a></small></div>';
      if (!r.rien && r.a.r >= 1) pluie(); }, 700);
  });
  function htmlCollection() {
    const st = getSt(); return '<section class="card reglage"><h2>Mes autocollants <span class="progress">' + st.length + ' / ' + AUTOCOLLANTS.length + '</span></h2><p class="aide-r">Un coffre par jour, après ta première série. Plus tu reviens de jours de suite, plus il est rare.</p><div class="stickers">' +
      AUTOCOLLANTS.map((a) => st.includes(a.id) ? htmlAutocollant(a) : '<span class="sticker vide" aria-label="À gagner"><span class="s-ic">?</span><span class="s-r">' + RARETE[a.r] + '</span></span>').join('') + '</div></section>';
  }
  /* ---------- Mon rendez-vous maths : un rappel hebdomadaire dans l'agenda ---------- */
  const JOURS_RDV = [['MO', 'Lundi'], ['TU', 'Mardi'], ['WE', 'Mercredi'], ['TH', 'Jeudi'], ['FR', 'Vendredi'], ['SA', 'Samedi'], ['SU', 'Dimanche']];
  const FREQ_RDV = [['D1', 'Tous les jours', 'FREQ=DAILY'], ['D2', 'Tous les 2 jours', 'FREQ=DAILY;INTERVAL=2'], ['D3', 'Tous les 3 jours', 'FREQ=DAILY;INTERVAL=3'], ['W1', 'Toutes les semaines', 'FREQ=WEEKLY'], ['W2', 'Toutes les 2 semaines', 'FREQ=WEEKLY;INTERVAL=2']];
  const lireRdv = (ck) => Object.assign({ f: 'W1', j: 'TU', h: '18:00' }, store.get('rdv:' + ck, null) || {});
  function fichierICS(f, jour, heure) {
    const fr = FREQ_RDV.find((x) => x[0] === f) || FREQ_RDV[3], hebdo = fr[0][0] === 'W', d = new Date(); d.setHours(+heure.slice(0, 2), +heure.slice(3, 5), 0, 0);
    if (hebdo) { const cible = (JOURS_RDV.findIndex((x) => x[0] === jour) + 1) % 7; for (let k = 0; k < 8 && (d.getDay() !== cible || d <= new Date()); k++) d.setDate(d.getDate() + 1); }
    else if (d <= new Date()) d.setDate(d.getDate() + 1);
    const n2 = (x) => String(x).padStart(2, '0'), f2 = (x) => x.getFullYear() + n2(x.getMonth() + 1) + n2(x.getDate()) + 'T' + n2(x.getHours()) + n2(x.getMinutes()) + '00', fin = new Date(d.getTime() + 15 * 60000);
    const url = location.href.split('#')[0].replace(/[?].*$/, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Grands Carreaux//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:rdv-' + Date.now() + '@grands-carreaux', 'DTSTAMP:' + f2(new Date()), 'DTSTART:' + f2(d), 'DTEND:' + f2(fin),
      'RRULE:' + fr[2] + (hebdo ? ';BYDAY=' + jour : ''), 'SUMMARY:Mon rendez-vous maths (10 minutes)', 'DESCRIPTION:10 minutes de maths sur Grands Carreaux : ' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:C’est l’heure de ton rendez-vous maths !', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  const dejaInstalle = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const plateforme = () => (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'autre');
  function htmlRendezVous() {
    const m = getMoi(), ck = cleMoi(m), r = lireRdv(ck), fr = FREQ_RDV.find((x) => x[0] === r.f) || FREQ_RDV[3];
    return '<section class="card reglage rdv"><h2>⏰ Mon rendez-vous maths</h2><p class="aide-r">10 minutes par semaine, à l’heure que tu choisis. Le site t’ajoute un rappel dans ton agenda.</p>' +
      '<label class="rdv-h">Je me le rappelle <select id="rdv-f">' + FREQ_RDV.map(([k, n]) => '<option value="' + k + '"' + (r.f === k ? ' selected' : '') + '>' + n.toLowerCase() + '</option>').join('') + '</select></label>' +
      '<div class="choix-ligne" id="rdv-jours"' + (r.f[0] === 'W' ? '' : ' hidden') + '>' + JOURS_RDV.map(([k, n]) => '<button class="chip" data-rj="' + k + '" aria-pressed="' + (r.j === k) + '">' + n.slice(0, 3) + '.</button>').join('') + '</div>' +
      '<label class="rdv-h">À <input type="time" id="rdv-h" value="' + r.h + '"></label> <button class="btn btn-primary" id="rdv-ics">Ajouter à mon agenda</button>' +
      (store.get('rdv:' + ck, null) ? '<p class="stats-note">✔ Rappel créé : ' + fr[1].toLowerCase() + (fr[0][0] === 'W' ? ' (' + JOURS_RDV.find((x) => x[0] === r.j)[1].toLowerCase() + ')' : '') + ', à ' + r.h.replace(':', ' h ') + '. Ouvre le fichier téléchargé pour l’ajouter à ton agenda.</p>' : '') +
      '<h2 class="rdv-h2">📲 Le site sur ton écran d’accueil</h2>' +
      (dejaInstalle() ? '<p class="stats-note">✔ Le site est déjà installé sur cet appareil.</p>' :
        '<p class="aide-r">Une icône comme une application : tu le retrouves en un clic.</p><button class="btn" id="inst-btn">Installer sur cet appareil</button><p class="stats-note" id="inst-aide" role="status"></p>') + '</section>';
  }
  function brancherRendezVous(racine) {
    const m = getMoi(), ck = cleMoi(m); let r = lireRdv(ck);
    const sf = racine.querySelector('#rdv-f'); if (sf) sf.onchange = () => { r.f = sf.value; racine.querySelector('#rdv-jours').hidden = r.f[0] !== 'W'; };
    racine.querySelectorAll('[data-rj]').forEach((b) => b.onclick = () => { r.j = b.dataset.rj; racine.querySelectorAll('[data-rj]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.rj === r.j))); });
    const ics = racine.querySelector('#rdv-ics'); if (ics) ics.onclick = () => {
      r.h = racine.querySelector('#rdv-h').value || '18:00'; store.set('rdv:' + ck, r);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([fichierICS(r.f, r.j, r.h)], { type: 'text/calendar;charset=utf-8' })); a.download = 'rendez-vous-maths.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      vueProfil(); };
    const ib = racine.querySelector('#inst-btn'); if (ib) ib.onclick = () => installerSite(racine.querySelector('#inst-aide'));
  }
  async function installerSite(aide) {
    if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* */ } installEvt = null; return; }
    const pf = plateforme();
    aide.hidden = false; aide.textContent = pf === 'ios' ? 'Sur iPhone ou iPad (Safari) : touche le bouton Partager (le carré avec une flèche), puis « Sur l’écran d’accueil ».' : pf === 'android' ? 'Sur Android (Chrome) : touche les trois points en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».' : 'Sur ordinateur (Chrome ou Edge) : clique sur l’icône d’installation à droite de la barre d’adresse, ou dans le menu « Installer Grands Carreaux ».';
  }
  const htmlInstallAccueil = () => dejaInstalle() ? '' : '<div class="inst-acc"><button class="btn btn-ghost" id="inst-acc">📲 Ajouter le site sur l’écran d’accueil</button><p class="stats-note" id="inst-acc-aide" role="status" hidden></p></div>';
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* l'installation n'est pas disponible, le site fonctionne quand même */ }); });
  function vuePortail() {
    const moi = getMoi();
    let niveau = store.get('niveau', null);
    if (!NIVEAUX.includes(niveau)) niveau = moi ? niveauDeClasse(moi.classe) : null;
    if (moi) jetonConnexion();
    app.innerHTML =
      '<div class="wrap">' +
      '<header class="top"><div class="brand"><div class="logo" aria-hidden="true"></div><div><h1>' + esc(C.nomSite) + '</h1><p>Exerciseurs de mathématiques</p></div></div>' +
      '</header>' + htmlInstallAccueil() + (moi ? bandeauBB(niveau) : pourBB('3e') ? bandeauBB('3e') : '') + htmlJardinCarte(niveau) + (expEnBas(niveau) ? vitrineJeux(niveau, 'arc') : vitrineJeux(niveau)) +
      (moi ? '<section class="profil"><a href="#profil" class="av-lien" aria-label="Mon profil : avatar et album">' + avatar(getProfil(moi).xp, moi.prenom, getPrefs(moi)) + '</a>' +
        '<div class="profil-txt"><span>Bonjour</span><strong>' + esc(moi.prenom) + '</strong><span>' + esc(moi.classe) + '</span></div>' + htmlXP(getProfil(moi)) +
        '<div class="profil-btns"><a class="btn btn-ghost" href="#profil">Mon profil</a><button class="btn btn-ghost" id="chg">Modifier</button><button class="btn btn-ghost" id="changer">Changer d’élève</button></div></section><button class="btn btn-ghost idee-btn" id="idee-ouvrir">💡 Propose une amélioration</button>' : '') +
      '<div id="identzone"></div>' + '<div id="quotidien"></div>' +
      '<nav class="niveaux" aria-label="Niveau"><span class="niv-label">Ton niveau</span>' +
      NIVEAUX.map((n) => '<button class="niv" data-n="' + n + '" aria-pressed="' + (n === niveau) + '">' + n + '</button>').join('') +
      '</nav><div id="dvzone">' + (niveau ? htmlDevoirs() : '') + '</div><div id="statszone">' + (niveau ? htmlStatsClasses(niveau) : '') + '</div><div id="conszone">' + (niveau ? htmlConseils(niveau) : '') + '</div>' + (expEnBas(niveau) ? vitrineJeux(niveau, 'exp') : '') + '<div id="jeuzone"></div><div id="grid"></div>' + CARTE_CLIO +
      '<footer class="foot"><a class="btn btn-ghost" href="#prof">Espace professeur</a></footer></div>';

    const iz = app.querySelector('#identzone');
    if (!moi) iz.appendChild(formIdent(vuePortail));
    const iaB = app.querySelector('#inst-acc'); if (iaB) iaB.onclick = () => installerSite(app.querySelector('#inst-acc-aide'));
    const idB = app.querySelector('#idee-ouvrir'); if (idB) idB.onclick = ouvrirIdee;
    const chgEl = app.querySelector('#changer');
    if (chgEl) chgEl.onclick = () => {
      // Confirmation dans la page : l'appareil oublie le prénom et la classe (les données de chaque élève restent rangées à son nom)
      iz.innerHTML = '<div class="card confirm-eleve" role="alertdialog"><p><strong>Changer d’élève ?</strong> Cet appareil va oublier « ' + esc(moi.prenom) + ' · ' + esc(moi.classe) + ' ». Tes résultats déjà envoyés sont conservés.</p>' +
        '<div class="btn-row"><button class="btn btn-primary" id="chg-oui">Oui, changer d’élève</button><button class="btn btn-ghost" id="chg-non">Annuler</button></div></div>';
      iz.querySelector('#chg-non').onclick = () => { iz.innerHTML = ''; };
      iz.querySelector('#chg-oui').onclick = () => { store.del('moi'); store.del('niveau'); vuePortail(); };
    };
    const chg = app.querySelector('#chg');
    if (chg) chg.onclick = () => { iz.innerHTML = ''; iz.appendChild(formIdent(vuePortail)); iz.querySelector('input').focus(); };

    app.querySelectorAll('.niv').forEach((b) => b.onclick = () => { store.set('niveau', b.dataset.n); vuePortail(); });
    if (moi && niveau) afficherQuotidien(app.querySelector('#quotidien'), niveau);
    brancherVitrine(app);
    if (moi) app.querySelector('#jeuzone').innerHTML = (niveau ? carteChrono() + carteBrevet(niveau) + carteCiel(niveau) : '');
    brancherXP(app);
    chargerAccueil(() => { majProfilAffiche(); const qz = app.querySelector('#quotidien'); if (qz && niveau && getMoi()) afficherQuotidien(qz, niveau); const dz = app.querySelector('#dvzone'); if (dz && niveau) dz.innerHTML = htmlDevoirs(); const sz = app.querySelector('#statszone'); if (sz && niveau) sz.innerHTML = htmlStatsClasses(niveau); const cz = app.querySelector('#conszone'); if (cz && niveau) cz.innerHTML = htmlConseils(niveau); app.querySelectorAll('.vitrine').forEach((vt) => { vt.outerHTML = vitrineJeux(niveau, vt.dataset.part); }); brancherVitrine(app); });
    const grid = app.querySelector('#grid');
    if (!niveau) { grid.innerHTML = '<div class="card empty">Choisis ton niveau pour voir les exerciseurs.</div>'; return; }
    const liste = THEMES.filter((t) => t.classes.includes(niveau));
    if (!liste.length) { grid.innerHTML = '<div class="card empty">Pas encore d’exerciseur pour la ' + niveau + '.</div>'; return; }
    grid.innerHTML = '<div class="doms">' + DOMAINES.filter((d) => !d.niveaux || d.niveaux.includes(niveau)).map((d) => {
      const lt = liste.filter((t) => domaineDe(t) === d), ok = lt.filter(reussi).length;
      if (!lt.length) return '<div class="dom bientot" ' + styleDom(d) + '>' + icone(d.id) + '<b>' + esc(d.nom) + '</b><small>Bientôt</small></div>';
      return '<a class="dom" href="#dom-' + d.id + '" ' + styleDom(d) + '>' + icone(d.id) + '<b>' + esc(d.nom) + '</b><small>' + lt.length + ' exerciseur' + (lt.length > 1 ? 's' : '') +
        (ok ? ' · ' + ok + ' réussi' + (ok > 1 ? 's' : '') : '') + '</small></a>';
    }).join('') + '</div>';
  }

  /* =====================================================================
     5 MINUTES CHRONO : 5 questions mélangées, prises dans les chapitres déjà travaillés
     ===================================================================== */
  function carteChrono() {
    return '<a class="card chrono-carte" href="#chrono"><span class="chrono-ico" aria-hidden="true">⏱</span><span class="jeu-txt"><strong>5 minutes chrono</strong>' +
      '<span>5 questions mélangées, des XP en plus : parfait pour un soir chargé.</span></span></a>';
  }
  function themeChrono(niveau) {
    const tous = THEMES.filter((t) => t.classes.includes(niveau));
    const faits = tous.filter((t) => t.niveaux.some((lv, i) => getBest(t.id, i + 1)));
    const pool = faits.length >= 2 ? faits : tous;
    return {
      id: 'chrono', titre: '5 minutes chrono', classes: [niveau], domaine: 'Nombres et calculs', consigne: 'Réponds.', n: 5,
      niveaux: [{ nom: 'Mélange', gen() {
        const src = pool[Math.floor(Math.random() * pool.length)];
        const essayes = src.niveaux.map((lv, i) => i + 1).filter((l) => getBest(src.id, l));
        const l = essayes.length ? essayes[Math.floor(Math.random() * essayes.length)] : 1;
        const q = src.niveaux[l - 1].gen();
        q.consigne = q.consigne || src.consigne; q.aideSrc = src.id + ':' + l;
        if (q.clavier == null && src.clavier != null) q.clavier = src.clavier;
        if (q.prefixe == null && src.prefixe != null) q.prefixe = src.prefixe;
        if (q.irreductible == null && src.irreductible != null) q.irreductible = src.irreductible;
        q.cat = src.id + ':' + (q.cat || l);
        return q;
      } }]
    };
  }
  function lancerChrono() {
    const moi = getMoi();
    let niveau = store.get('niveau', null);
    if (!NIVEAUX.includes(niveau)) niveau = moi ? niveauDeClasse(moi.classe) : null;
    if (!moi || !niveau) { location.hash = ''; return; }
    demarrer(themeChrono(niveau), 1);
  }

  /* ---------- Compte à rebours du brevet (3e) et partie des automatismes suggérée chaque semaine ---------- */
  const DATE_BREVET = '2027-06-24'; // première épreuve écrite du brevet 2027
  function partieSuggeree() {
    const t = THEMES.find((x) => x.id === 'automatismes'); if (!t) return null;
    const semaines = Math.floor((new Date(lundiDe() + 'T12:00:00') - new Date('2026-08-31T12:00:00')) / (7 * 864e5));
    return { t, i: ((semaines % t.niveaux.length) + t.niveaux.length) % t.niveaux.length };
  }
  function carteBrevet(niveau) {
    if (niveau !== '3e') return '';
    const j = Math.ceil((new Date(DATE_BREVET + 'T08:00:00') - Date.now()) / 864e5), ps = partieSuggeree();
    if (j <= 0 || !ps) return '';
    return '<a class="card brevet-carte" href="#ex-automatismes"><span class="brevet-j"><small>Brevet</small>J−' + j + '</span><span class="jeu-txt"><strong>Révision de la semaine</strong>' +
      '<span>Automatismes du brevet · partie « ' + esc(ps.t.niveaux[ps.i].nom) + ' »</span></span></a>';
  }

  /* =====================================================================
     BREVET BLANC (3e) : bandeau, page de révision, planning, épreuves chronométrées
     ===================================================================== */
  const virgule = (x) => String(x).replace('.', ',');
  const noteBB = (t, s, n) => Math.round(s / n * t.noteSur * 2) / 2; // arrondie au demi-point
  const finBB = () => new Date(BB.date + 'T18:00:00').getTime();
  const joursBB = () => Math.round((new Date(BB.date + 'T12:00:00') - new Date(ymd(new Date()) + 'T12:00:00')) / 864e5);
  const dateBB = () => new Date(BB.date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const pourBB = (niveau) => { const m = getMoi(), nc = m && niveauDeClasse(m.classe); return !!BB && Date.now() < finBB() && niveau === '3e' && (!nc || nc === '3e'); };
  // Étape validée = au moins 8/10 à sa série (meilleur score). Les meilleurs scores reviennent du tableur à chaque connexion :
  // l'élève retrouve son planning sur n'importe quel appareil (salle informatique, tablette, téléphone).
  const etapeOk = (e) => { const b = getBest(e.serie, 1); return !!b && b.s >= Math.ceil(0.8 * b.t); };
  const nbEtapesOk = () => BB.etapes.filter(etapeOk).length;
  const etoileOk = (x) => { const b = getBest(x.id, 1); return !!b && b.s >= Math.ceil(0.6 * b.t); };
  // Bonus : les 6 étapes validées → +100 XP, une seule fois (envoyé au tableur comme une ligne « Bonus révisions brevet blanc » à 8/10)
  function donnerBonusBB() {
    const moi = getMoi();
    if (!BB || !moi || niveauDeClasse(moi.classe) !== '3e' || getBest(BB.bonus.id, 1)) return false;
    if (!BB.etapes.every(etapeOk)) return false;
    setBest(BB.bonus.id, 1, { s: 8, t: 10 });
    const p = getProfil(moi); p.xp = (p.xp || 0) + BB.bonus.xp; store.set('xp:' + cleMoi(moi), p);
    if (C.urlScript) {
      const file = store.get('file', []);
      file.push({ id: 'bonusbb-' + uid(), date: new Date().toISOString(), prenom: moi.prenom, classe: moi.classe, themeId: BB.bonus.id, theme: BB.bonus.titre,
        niveau: 1, niveauNom: '+' + BB.bonus.xp + ' XP', score: 8, total: 10, duree: 0, detail: 'bonus' });
      store.set('file', file);
    }
    return true;
  }
  function bandeauBB(niveau) {
    if (!pourBB(niveau)) return '';
    const j = joursBB(), nOk = nbEtapesOk(), moi = getMoi();
    return '<a class="bb-bandeau" href="#brevet-blanc"><span class="bb-j">' + (j > 0 ? '<small>J−</small>' + j : '<small>Jour</small>J') + '</span>' +
      '<span class="bb-txt"><strong>Brevet blanc · ' + esc(dateBB()) + '</strong>' +
      '<span>' + (j > 0 ? 'Révise pendant les vacances : planning en 6 étapes, automatismes chronométrés, sujets d’entraînement.' : 'C’est aujourd’hui ! Un dernier coup d’œil aux automatismes, et bon courage.') + '</span>' +
      (moi ? '<span class="bb-ligne-prog"><span class="bb-prog"><i style="width:' + Math.round(nOk / BB.etapes.length * 100) + '%"></i></span><small>' + nOk + '/' + BB.etapes.length + ' étapes' + (getBest(BB.bonus.id, 1) ? ' · bonus obtenu ✓' : ' · +' + BB.bonus.xp + ' XP à gagner') + '</small></span>' : '') +
      '</span><span class="bb-go">Je révise <span aria-hidden="true">→</span></span></a>';
  }
  function htmlNoteBB(t, hist, score, n) {
    let h = '<div class="card bb-note"><span>' + (t.sansPause ? 'Partie 1 · automatismes' : 'Partie 2 · exercices') + '</span><b>' + virgule(noteBB(t, score, n)) + '<small> / ' + t.noteSur + '</small></b><span>note estimée</span></div>';
    const ex = new Map();
    hist.forEach((x) => { if (!x.ex) return; const e = ex.get(x.ex.n) || Object.assign({ ok: 0, tot: 0 }, x.ex); e.tot++; if (x.juste) e.ok++; ex.set(x.ex.n, e); });
    if (ex.size) h += '<div class="card bb-exos"><h2>Exercice par exercice</h2><ul>' + [...ex.values()].sort((a, b) => a.n - b.n).map((e) => {
      const bien = e.ok >= Math.ceil(0.8 * e.tot);
      return '<li><span class="bb-ex-nom"><b>Exercice ' + e.n + '</b> · ' + esc(e.chap) + '</span><span class="pill ' + tone(e.ok, e.tot) + '">' + e.ok + '/' + e.tot + '</span>' +
        (bien ? '<span class="bb-ex-ok">Réussi ✓</span>' : '<a class="btn btn-ghost mini" href="#ex-' + esc(e.lien) + '">À retravailler →</a>') + '</li>';
    }).join('') + '</ul></div>';
    return h;
  }
  // Minuteur des épreuves chronométrées (automatismes : 20 min)
  let minuteur = null;
  function arreterMinuteur() { if (minuteur) { clearInterval(minuteur); minuteur = null; } }
  function lancerMinuteur() {
    arreterMinuteur();
    const tick = () => {
      if (!S || !S.fin) return arreterMinuteur();
      const r = Math.max(0, S.fin - Date.now()), s = Math.ceil(r / 1000), el = document.getElementById('bb-temps');
      if (el) { el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); el.classList.toggle('urgent', s <= 120); el.title = 'Temps restant'; }
      if (r <= 0) { arreterMinuteur(); S.tempsEcoule = true; bilan(); }
    };
    tick(); minuteur = setInterval(tick, 1000);
  }
  function vueBrevetBlanc() {
    if (!BB) { location.hash = ''; return; }
    const nOk = nbEtapesOk(), j = joursBB(), bonus = !!getBest(BB.bonus.id, 1);
    const [ta, ts] = BB.themes, enCours = lireEnCours(ts);
    const meilleure = (t) => { const b = getBest(t.id, 1); return b ? virgule(noteBB(t, b.s, b.t)) + ' / ' + t.noteSur : 'pas encore faite'; };
    app.innerHTML = '<div class="wrap page-bb"><a class="btn btn-ghost back" href="#">← Accueil</a>' +
      '<header class="bb-tete"><span class="bb-j grand">' + (j > 0 ? '<small>J−</small>' + j : j === 0 ? '<small>Jour</small>J' : '✓') + '</span><div><span class="eyebrow">3e · révisions</span><h1>Brevet blanc</h1>' +
        '<p>' + esc(dateBB().replace(/^./, (c) => c.toUpperCase())) + (j > 1 ? ' · dans ' + j + ' jours' : j === 1 ? ' · demain !' : j === 0 ? ' · aujourd’hui' : '') + '</p></div></header>' +
      '<section class="card bb-format"><h2>Comment se passe l’épreuve</h2><ul>' +
        '<li><b>Partie 1 · Automatismes</b> : 20 minutes, <b>sans calculatrice</b>, sur 6 points.</li>' +
        '<li><b>Partie 2 · Exercices</b> : 1 h 40, <b>avec calculatrice</b>, sur 14 points.</li></ul>' +
        '<p>Au programme : théorème de Pythagore, probabilités, arithmétique, notion de fonction (tableau de valeurs, graphique, programme de calcul) et Scratch.</p></section>' +
      '<section class="card bb-planning"><h2>Ton planning de révision</h2><p class="bb-sous">Pour chaque étape : fais les niveaux <b>★, ★★ et ★★★</b> (au moins <b>6/10</b> à chacun), puis <b>valide l’étape</b> (8/10 à la série de révision, 7/8 pour les automatismes). Les 6 étapes validées : <b>+' + BB.bonus.xp + ' XP</b> !</p>' +
        '<div class="bb-ligne-prog"><span class="bb-prog grand"><i style="width:' + Math.round(nOk / BB.etapes.length * 100) + '%"></i></span><small>' + nOk + '/' + BB.etapes.length + '</small></div>' +
        '<p class="bb-bonus-etat">' + (bonus ? '🎉 Bonus de ' + BB.bonus.xp + ' XP obtenu. Bravo !' : nOk === BB.etapes.length ? 'Les 6 étapes sont validées : termine une série pour recevoir ton bonus.' : 'Encore ' + (BB.etapes.length - nOk) + ' étape' + (BB.etapes.length - nOk > 1 ? 's' : '') + ' avant le bonus.') + '</p>' +
        '<ol class="bb-etapes">' + BB.etapes.map((e, i) => {
          const fait = etapeOk(e), b = getBest(e.serie, 1), rev = themeParId(e.serie), pause = rev && e.serie !== ta.id && lireEnCours(rev);
          const nEt = e.etoiles.filter(etoileOk).length, pret = nEt === e.etoiles.length;
          const etoiles = '<div class="bb-etoiles">' + e.etoiles.map((x) => { const bx = getBest(x.id, 1), ok = etoileOk(x), enP = lireEnCours(x.theme);
            return '<button class="bb-et' + (ok ? ' ok' : '') + '" data-etoile="' + esc(x.id) + '" title="' + esc(x.nom) + '"><span class="bb-et-st">' + '★'.repeat(x.k) + '</span><small>' + (ok ? '✓ ' + bx.s + '/' + bx.t : enP ? 'en pause' : bx ? bx.s + '/' + bx.t + ' · à refaire' : 'à faire') + '</small></button>'; }).join('') + '</div>';
          const valider = fait ? '<button class="btn mini" data-serie="' + esc(e.serie) + '">Refaire</button>'
            : pret ? '<button class="btn mini btn-primary bb-pret" data-serie="' + esc(e.serie) + '">' + (pause ? 'Reprendre' : 'Valider l’étape') + '</button>'
            : '<button class="btn mini bb-verrou" disabled title="Fais d’abord les 3 niveaux">🔒 Valider l’étape</button>';
          return '<li class="' + (fait ? 'fait' : pret ? 'pret' : '') + '"><span class="bb-num">' + (fait ? '✓' : i + 1) + '</span><span class="bb-e-txt"><strong>' + esc(e.nom) + '</strong>' +
            '<small>' + (fait ? 'Étape validée' + (b ? ' · meilleur score : ' + b.s + '/' + b.t : '') : pret ? '🎉 Bravo, les 3 niveaux sont faits : maintenant, valide l’étape !' : 'Fais ★, ★★ et ★★★ (6/10 minimum), puis valide l’étape.') + '</small>' +
            etoiles + '</span>' + valider + '</li>';
        }).join('') + '</ol>' +
        '<p class="bb-sous">Ta progression est enregistrée avec ton prénom et ta classe : tu la retrouves sur tous les appareils (ordinateur du collège, tablette, téléphone), à condition d’écrire ton prénom et ta classe de la même façon.</p></section>' +
      '<div class="bb-parties">' +
        '<section class="card bb-partie"><span class="eyebrow">Partie 1 · 6 points</span><h2>Automatismes</h2><p>8 questions en 20 minutes, sans calculatrice. Le minuteur ne s’arrête pas : prépare un brouillon avant de commencer.</p>' +
          '<p class="bb-best">Meilleure note : <b>' + meilleure(ta) + '</b></p><button class="btn btn-primary" data-bb="0">Lancer le chrono (20 min)</button></section>' +
        '<section class="card bb-partie"><span class="eyebrow">Partie 2 · 14 points</span><h2>Brevet d’entraînement</h2><p>4 exercices et ' + 'des situations toujours nouvelles. Calculatrice autorisée, pas de chrono : tu peux faire une pause.</p>' +
          '<p class="bb-best">Meilleure note : <b>' + meilleure(ts) + '</b></p>' +
          (enCours ? '<div class="btn-row"><button class="btn btn-primary" id="bb-rep">Reprendre mon sujet (question ' + questionEnCours(enCours) + '/' + enCours.n + ')</button><button class="btn" data-bb="1">Nouveau sujet</button></div>'
            : '<button class="btn btn-primary" data-bb="1">Commencer un sujet</button>') + '</section></div>' +
      '<section class="card bb-conseils"><h2>Conseils pour les vacances</h2><ul>' +
        '<li>Un peu chaque jour vaut mieux que tout la veille : une étape par jour, c’est parfait.</li>' +
        '<li>Fais les automatismes sans calculatrice, avec un brouillon, comme le jour J.</li>' +
        '<li>Pour la partie 2, garde ta calculatrice et écris tes calculs sur une feuille : le jour du brevet blanc, il faudra les justifier.</li>' +
        '<li>Après chaque sujet, ouvre « Revoir mes réponses » et retravaille les exercices conseillés.</li>' +
        '<li>Relis aussi ta fiche de révision et ton cahier de cours.</li></ul></section></div>';
    app.querySelectorAll('[data-bb]').forEach((b) => b.onclick = () => demarrer(BB.themes[+b.dataset.bb], 1));
    app.querySelectorAll('[data-etoile]').forEach((b) => b.onclick = () => { const t = themeParId(b.dataset.etoile), e = lireEnCours(t); if (e) reprendre(t, e); else demarrer(t, 1); });
    app.querySelectorAll('[data-serie]').forEach((b) => b.onclick = () => { const t = themeParId(b.dataset.serie), e = t.sansPause ? null : lireEnCours(t); if (e) reprendre(t, e); else demarrer(t, 1); });
    // scores à jour depuis le tableur (progression faite sur un autre appareil)
    chargerAccueil(() => { if (app.querySelector('.page-bb')) vueBrevetBlanc(); });
    const rep = app.querySelector('#bb-rep');
    if (rep) rep.onclick = () => reprendre(ts, enCours);
    window.scrollTo(0, 0);
  }
  // Espace prof : « À faire » : demander une série à une classe pour une date, et voir qui l’a faite
  const DV = { classes: [], niv: '', themeId: '', lvl: 1, lim: '', msg: '' };
  const classesPermises = () => (profRole.admin ? C.classes : C.classes.filter((c) => profRole.classes.some((x) => x.toLowerCase() === c.toLowerCase())));
  const themesDuNiveau = (niv) => THEMES.filter((t) => t.classes.includes(niv) && !/^exp-/.test(t.id)).sort((a, b) => (domaineDe(a).nom || '').localeCompare(domaineDe(b).nom || '', 'fr') || a.titre.localeCompare(b.titre, 'fr'));
  /* ---------- Rituel de début de cours : questions à dicter, avec corrigé ---------- */
  const RIT = { niv: '3e', n: 6, qs: [], tout: false, ouverts: new Set() };
  function tableauRituel() {
    if (!window.RITUEL) return '<p class="jeu-note">Le rituel n’est pas disponible.</p>';
    if (!RIT.qs.length) RIT.qs = window.RITUEL.tirage(RIT.niv, RIT.n);
    const chip = (k, v, nom) => '<button class="chip" data-rit="' + k + '" data-v="' + v + '" aria-pressed="' + (String(RIT[k]) === String(v)) + '">' + nom + '</button>';
    return '<section class="card panel rituel"><h2>Rituel de début de cours</h2><p class="jeu-note">Des questions courtes, sur des thèmes qui tombent au brevet. Vous les dictez, les élèves répondent sur leur feuille, puis vous donnez le corrigé.</p>' +
      '<div class="rit-reglages"><span>Niveau</span>' + chip('niv', '4e', '4e') + chip('niv', '3e', '3e') + '<span>Questions</span>' + [4, 5, 6, 8, 10].map((n) => chip('n', n, n)).join('') + '</div>' +
      '<div class="rit-actions"><button class="btn btn-primary" id="rit-nouveau">Nouveau rituel</button><button class="btn" id="rit-rep">' + (RIT.tout ? 'Masquer' : 'Afficher') + ' toutes les réponses</button><button class="btn btn-ghost" id="rit-imp">Imprimer</button></div>' +
      '<ol class="rit-liste">' + RIT.qs.map((q, i) => '<li class="rit-q"><div class="rit-th">' + esc(q.th) + '</div><div class="rit-txt">' + q.q + '</div>' +
        '<div class="rit-bas"><button class="rit-voir" data-i="' + i + '">' + (RIT.tout || RIT.ouverts.has(i) ? 'Réponse : <b>' + q.a + '</b>' : 'Voir la réponse') + '</button><button class="rit-autre" data-i="' + i + '" title="Changer cette question" aria-label="Changer cette question">↻</button></div></li>').join('') + '</ol></section>';
  }
  function brancherRituel(el, redessiner) {
    el.querySelectorAll('[data-rit]').forEach((b) => b.onclick = () => { const k = b.dataset.rit; RIT[k] = k === 'n' ? +b.dataset.v : b.dataset.v; RIT.qs = []; RIT.ouverts = new Set(); RIT.tout = false; redessiner(); });
    const nv = el.querySelector('#rit-nouveau'); if (nv) nv.onclick = () => { RIT.qs = []; RIT.ouverts = new Set(); RIT.tout = false; redessiner(); };
    const tr = el.querySelector('#rit-rep'); if (tr) tr.onclick = () => { RIT.tout = !RIT.tout; redessiner(); };
    el.querySelectorAll('.rit-voir').forEach((b) => b.onclick = () => { RIT.ouverts.add(+b.dataset.i); redessiner(); });
    el.querySelectorAll('.rit-autre').forEach((b) => b.onclick = () => { const i = +b.dataset.i; RIT.qs[i] = window.RITUEL.une(RIT.niv, RIT.qs.map((q) => q.id)); RIT.ouverts.delete(i); redessiner(); });
    const im = el.querySelector('#rit-imp'); if (im) im.onclick = () => {
      const w = window.open('', '_blank'); if (!w) { alert('Autorisez l’ouverture de fenêtres pour imprimer.'); return; }
      const jour = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      w.document.write('<!doctype html><meta charset="utf-8"><title>Rituel ' + RIT.niv + '</title><style>body{font:16px/1.5 system-ui,sans-serif;margin:24px}h1{font-size:20px}ol{padding-left:22px}li{margin:0 0 14px}.th{font-size:11px;text-transform:uppercase;color:#666}.rep{color:#0a6b3a;font-weight:700}.frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.9em}.frac span:first-child{border-bottom:1px solid currentColor;padding:0 3px}h2{page-break-before:always;font-size:16px}</style>' +
        '<h1>Rituel de début de cours · ' + RIT.niv + ' · ' + esc(jour) + '</h1><ol>' + RIT.qs.map((q) => '<li><div class="th">' + esc(q.th) + '</div>' + q.q + '</li>').join('') + '</ol>' +
        '<h2>Corrigé</h2><ol>' + RIT.qs.map((q) => '<li><div class="th">' + esc(q.th) + '</div><span class="rep">' + q.a + '</span></li>').join('') + '</ol>');
      w.document.close(); setTimeout(() => w.print(), 250); };
  }
  /* ---------- Boîte à idées : proposer une amélioration ---------- */
  const IDEE_CATS = [['idee', '💡 Une idée'], ['bug', '🐞 Un problème'], ['difficulte', '⚖️ Trop dur ou trop facile'], ['autre', '💬 Autre']];
  function ouvrirIdee() {
    const moi = getMoi(); if (!moi) return demanderMoi(() => ouvrirIdee());
    if (document.getElementById('idee-pop')) return;
    const pop = document.createElement('div'); pop.id = 'idee-pop'; pop.className = 'idee-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', 'Proposer une amélioration');
    let cat = 'idee';
    pop.innerHTML = '<div class="idee-boite"><button class="iconbtn idee-x" aria-label="Fermer">✕</button><h2>Propose une amélioration</h2>' +
      '<p class="idee-sous">Une idée, un problème, un exercice trop dur ? Écris-le ici : ton professeur le lira et le site pourra s’améliorer grâce à toi.</p>' +
      '<div class="idee-cats">' + IDEE_CATS.map(([k, n]) => '<button type="button" class="chip" data-c="' + k + '" aria-pressed="' + (k === cat) + '">' + n + '</button>').join('') + '</div>' +
      '<textarea id="idee-txt" maxlength="500" rows="5" placeholder="Écris ici…" aria-label="Ton message"></textarea><div class="idee-nb"><span id="idee-n">0</span> / 500</div>' +
      '<p class="idee-rgpd">N’écris ni adresse, ni numéro de téléphone, ni insulte. Ton prénom et ta classe sont envoyés avec ton message.</p>' +
      '<p class="idee-msg" id="idee-msg" role="status"></p><div class="btn-row"><button class="btn btn-primary" id="idee-ok">Envoyer</button><button class="btn btn-ghost" id="idee-non">Annuler</button></div></div>';
    document.body.appendChild(pop);
    const fermer = () => pop.remove(), t = pop.querySelector('#idee-txt'), msg = pop.querySelector('#idee-msg'), ok = pop.querySelector('#idee-ok');
    t.focus();
    pop.querySelector('.idee-x').onclick = fermer; pop.querySelector('#idee-non').onclick = fermer; pop.onclick = (e) => { if (e.target === pop) fermer(); };
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
    pop.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { cat = b.dataset.c; pop.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.c === cat))); });
    t.oninput = () => { pop.querySelector('#idee-n').textContent = t.value.length; };
    ok.onclick = async () => {
      const txt = t.value.trim(); if (txt.length < 5) { msg.textContent = 'Écris au moins une phrase.'; return; }
      if (!C.urlScript) { msg.textContent = 'Mode démonstration : le message n’est pas envoyé.'; return; }
      ok.disabled = true; msg.textContent = 'Envoi…';
      try {
        const j = await (await fetch(C.urlScript, { method: 'POST', body: JSON.stringify({ action: 'idee', id: uid(), prenom: moi.prenom, classe: moi.classe, cat, texte: txt }) })).json();
        if (j.ok) { pop.querySelector('.idee-boite').innerHTML = '<h2>Merci ! 🙏</h2><p class="idee-sous">Ton message est envoyé. Ton professeur le lira.</p><div class="btn-row"><button class="btn btn-primary" id="idee-fin">Fermer</button></div>'; pop.querySelector('#idee-fin').onclick = fermer; }
        else { msg.textContent = j.erreur === 'limite' ? 'Tu as déjà envoyé 3 messages aujourd’hui. Reviens demain !' : 'Le message n’a pas pu être envoyé. Réessaie.'; ok.disabled = false; }
      } catch (e) { msg.textContent = 'Impossible d’envoyer pour le moment. Vérifie ta connexion et réessaie : ton texte est gardé.'; ok.disabled = false; }
    };
  }
  /* Espace professeur : lire les idées, les regrouper par sujet, en tirer un résumé */
  let IDEES = null, IDEE_F = { cat: '', statut: '' };
  const IDEE_SUJETS = [
    ['Nouveaux exercices ou chapitres', /ajout|nouveau|nouvelle|plus de|d['’]autres|encore des|il manque|manque/i],
    ['Difficulté des exercices', /difficile|dur\b|trop facile|compliqu|trop long|facile/i],
    ['Explications et aide', /explication|cours|comprend|indice|aide|corrig|solution/i],
    ['Jeux et défis', /jeu|jouer|arcade|d[ée]fi|mini-jeu|classement|duel/i],
    ['Personnalisation et décor', /avatar|couleur|musique|son\b|design|skin|personnalis|th[èe]me sombre|mode sombre|plante|jardin/i],
    ['Récompenses', /\bxp\b|\bpoints?\b|r[ée]compense|badge|troph[ée]e|cadeau/i],
    ['Problème technique', /bug|marche pas|fonctionne pas|plante\b|bloqu|lent|appli|t[ée]l[ée]phone|tablette|erreur|affich/i]
  ];
  function ideesResume(L) {
    const n = {}, ex = {}; IDEE_SUJETS.forEach(([nom]) => { n[nom] = 0; ex[nom] = []; });
    L.forEach((x) => IDEE_SUJETS.forEach(([nom, re]) => { if (re.test(x.texte)) { n[nom]++; if (ex[nom].length < 2) ex[nom].push(x.texte); } }));
    return IDEE_SUJETS.map(([nom]) => ({ nom, n: n[nom], ex: ex[nom] })).filter((s) => s.n).sort((a, b) => b.n - a.n);
  }
  function tableauIdees() {
    if (IDEES === null) return '<section class="card panel"><h2>Idées des élèves</h2><p class="jeu-note">Chargement…</p></section>';
    const L = IDEES.filter((x) => (!IDEE_F.cat || x.cat === IDEE_F.cat) && (!IDEE_F.statut || x.statut === IDEE_F.statut)), S = ideesResume(IDEES);
    const dt = (d) => new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const cats = [...new Set(IDEES.map((x) => x.cat))], chip = (k, v, nom) => '<button class="chip" data-idf="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (IDEE_F[k] === v) + '">' + esc(nom) + '</button>';
    return '<section class="card panel"><h2>Idées des élèves <span class="progress">' + IDEES.length + ' message' + (IDEES.length > 1 ? 's' : '') + '</span></h2>' +
      (IDEES.length ? '<div class="idee-sujets">' + (S.length ? S.map((s) => '<div class="idee-sujet"><b>' + esc(s.nom) + '</b> <span class="idee-n">' + s.n + '</span><small>' + s.ex.map((e) => '« ' + esc(e.length > 90 ? e.slice(0, 88) + '…' : e) + ' »').join('<br>') + '</small></div>').join('') : '<p class="jeu-note">Pas encore de sujet récurrent.</p>') + '</div>' +
        '<div class="rit-actions"><button class="btn" id="idee-copier">Copier un résumé à me transmettre</button></div>' +
        '<div class="rit-reglages"><span>Type</span>' + chip('cat', '', 'Tous') + cats.map((c) => chip('cat', c, c)).join('') + '<span>Statut</span>' + chip('statut', '', 'Tous') + [['nouveau', 'Nouveaux'], ['retenu', 'Retenus'], ['fait', 'Faits'], ['refuse', 'Écartés']].map(([k, n]) => chip('statut', k, n)).join('') + '</div>' +
        '<ul class="idee-liste">' + L.map((x) => '<li class="idee-l ' + esc(x.statut) + '"><div class="idee-t">' + esc(x.texte) + '</div><div class="idee-m"><span>' + dt(x.date) + ' · ' + esc(x.prenom) + ' (' + esc(x.classe) + ') · ' + esc(x.cat) + '</span>' +
          (profRole.admin ? '<span class="idee-act"><select data-ids="' + esc(x.id) + '" aria-label="Statut">' + [['nouveau', 'Nouveau'], ['retenu', 'Retenu'], ['fait', 'Fait'], ['refuse', 'Écarté']].map(([k, n]) => '<option value="' + k + '"' + (x.statut === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select><button class="rit-autre" data-idd="' + esc(x.id) + '" title="Supprimer" aria-label="Supprimer">🗑</button></span>' : '') + '</div></li>').join('') + '</ul>'
        : '<p class="jeu-note">Aucun message pour le moment. Les élèves peuvent écrire depuis le bouton « Propose une amélioration » de l’accueil.</p>') + '</section>';
  }
  function brancherIdees(el, redessiner) {
    el.querySelectorAll('[data-idf]').forEach((b) => b.onclick = () => { IDEE_F[b.dataset.idf] = b.dataset.v; redessiner(); });
    const envoyerAdmin = async (corps) => { let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
      try { await fetch(C.urlScript, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'ideeAdmin', cle }, corps)) }); } catch (e) { /* */ } };
    el.querySelectorAll('[data-ids]').forEach((s) => s.onchange = () => { const x = IDEES.find((i) => i.id === s.dataset.ids); if (x) { x.statut = s.value; envoyerAdmin({ op: 'statut', id: x.id, statut: s.value }); redessiner(); } });
    el.querySelectorAll('[data-idd]').forEach((b) => b.onclick = () => { if (!confirm('Supprimer ce message ?')) return; const id = b.dataset.idd; IDEES = IDEES.filter((i) => i.id !== id); envoyerAdmin({ op: 'del', id }); redessiner(); });
    const cp = el.querySelector('#idee-copier'); if (cp) cp.onclick = async () => {
      const S = ideesResume(IDEES), txt = 'Idées des élèves (' + IDEES.length + ' messages, prénoms retirés)\n\nSujets récurrents :\n' + S.map((s) => '- ' + s.nom + ' : ' + s.n).join('\n') + '\n\nMessages :\n' + IDEES.slice(0, 150).map((x) => '- [' + x.classe + ' · ' + x.cat + '] ' + x.texte).join('\n');
      try { await navigator.clipboard.writeText(txt); cp.textContent = 'Copié ! Collez-le dans la conversation.'; } catch (e) { window.prompt('Copiez ce texte (Ctrl+C) :', txt); } };
  }
  function tableauDevoirs() {
    const cl = classesPermises(), now = jourISO();
    if (!DV.lim) { const d = new Date(); d.setDate(d.getDate() + 4); DV.lim = jourISO(d); }
    if (!DV.niv || !cl.some((c) => niveauDeClasse(c) === DV.niv)) DV.niv = (cl.map(niveauDeClasse).filter(Boolean)[0]) || '';
    const lt = DV.niv ? themesDuNiveau(DV.niv) : [], th = lt.find((t) => t.id === DV.themeId) || lt[0]; if (th) { DV.themeId = th.id; if (!th.niveaux[DV.lvl - 1]) DV.lvl = 1; }
    const nivs = [...new Set(cl.map(niveauDeClasse).filter(Boolean))].sort(), lvlNom = (t, l) => (t.parties ? (t.niveaux[l - 1].court || t.niveaux[l - 1].nom) : '★'.repeat(l));
    const formulaire = '<section class="card panel dv-form"><h2>Demander une série à une classe</h2>' +
      '<div class="dv-ligne"><label>Niveau <select id="dv-niv">' + nivs.map((n) => '<option' + (n === DV.niv ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
      '<label>Exerciseur <select id="dv-th">' + lt.map((t) => '<option value="' + esc(t.id) + '"' + (th && t.id === th.id ? ' selected' : '') + '>' + esc((domaineDe(t).nom || '') + ' · ' + t.titre) + '</option>').join('') + '</select></label>' +
      '<label>Niveau / partie <select id="dv-lvl">' + (th ? th.niveaux.map((n, i) => '<option value="' + (i + 1) + '"' + (DV.lvl === i + 1 ? ' selected' : '') + '>' + esc(lvlNom(th, i + 1) + (th.parties ? '' : ' ' + n.nom)) + '</option>').join('') : '') + '</select></label>' +
      '<label>À faire pour le <input type="date" id="dv-lim" min="' + now + '" value="' + DV.lim + '"></label></div>' +
      '<fieldset class="acces-classes"><legend>Classes</legend>' + cl.filter((c) => niveauDeClasse(c) === DV.niv).map((c) => '<label><input type="checkbox" data-dvc value="' + esc(c) + '"' + (DV.classes.includes(c) ? ' checked' : '') + '> ' + esc(c) + '</label>').join('') + '</fieldset>' +
      '<p class="jeu-note">L’élève voit cette série sur son accueil, avec la date. Elle est « faite » à partir de 6/10, et seules les séries terminées après la demande comptent.</p>' +
      '<div class="btn-row"><button class="btn btn-primary" id="dv-ajouter">Demander cette série</button></div>' + (DV.msg ? '<p class="flash" role="status">' + esc(DV.msg) + '</p>' : '') + '</section>';
    const liste = devoirsProf.slice().sort((a, b) => b.lim.localeCompare(a.lim) || a.classe.localeCompare(b.classe, 'fr', { numeric: true }));
    const corps = liste.map((d) => {
      const t = themeParId(d.themeId), cree = Date.parse(d.cree) || 0, cc = d.classe.toLowerCase();
      const eleves = new Map(); Object.keys(profilsProf).forEach((k) => { const pf = profilsProf[k]; if (pf[5] && String(pf[5]).toLowerCase() === cc) eleves.set(k, pf[4]); });
      donneesProf.forEach((l) => { if (l.classe.toLowerCase() === cc && !eleves.has(l.cleEleve)) eleves.set(l.cleEleve, l.prenom); });
      const fait = new Map(); donneesProf.forEach((l) => { if (l.classe.toLowerCase() === cc && l.themeId === d.themeId && l.niveau === +d.niveau && l.t >= cree) { const b = fait.get(l.cleEleve); if (!b || l.score / l.total > b.s / b.t) fait.set(l.cleEleve, { s: l.score, t: l.total }); } });
      const reussi = [...fait.entries()].filter(([, v]) => v.s >= Math.ceil(0.6 * v.t)), restants = [...eleves.entries()].filter(([k]) => !reussi.some(([c]) => c === k)).map(([k, p]) => ({ k, p, v: fait.get(k) })).sort((a, b) => a.p.localeCompare(b.p, 'fr'));
      const retard = d.lim < now, n = eleves.size;
      return '<div class="card panel dv-carte' + (retard ? ' echu' : '') + '"><div class="dv-tete"><div><strong>' + esc(d.classe) + '</strong> · ' + esc(t ? t.titre + ' ' + lvlNom(t, d.niveau) : d.titre) + '<br><small>pour le ' + esc(dateCourte(d.lim)) + (retard ? ' (échu)' : '') + (d.par ? ' · demandé par ' + esc(d.par) : '') + '</small></div>' +
        '<div class="dv-score"><b>' + reussi.length + '</b>/' + n + '<small>ont réussi (≥ 6/10)</small></div><button class="btn btn-ghost danger" data-dvsup="' + esc(d.id) + '">Retirer</button></div>' +
        '<details><summary>Pas encore réussi (' + restants.length + ')</summary><p class="dv-noms">' + (restants.length ? restants.map((x) => '<button class="lien-eleve" data-fiche="' + esc(x.k) + '">' + esc(x.p) + '</button>' + (x.v ? ' <small>(' + x.v.s + '/' + x.v.t + ')</small>' : '')).join(' · ') : 'Tout le monde l’a fait.') + '</p></details>' +
        '<details><summary>Réussi (' + reussi.length + ')</summary><p class="dv-noms">' + (reussi.length ? reussi.map(([k, v]) => esc(eleves.get(k) || '?') + ' <small>(' + v.s + '/' + v.t + ')</small>').join(' · ') : '—') + '</p></details></div>';
    }).join('');
    return '<p class="jeu-note">Les élèves de la classe voient la série à faire sur leur page d’accueil. Les effectifs viennent des élèves déjà inscrits sur le site : un élève jamais venu n’apparaît pas.</p>' + formulaire + '<h2 class="bord-h">Séries demandées</h2>' + (corps || '<div class="card empty">Aucune série demandée pour l’instant.</div>');
  }
  function brancherDevoirs(el) {
    const re = () => tableaux(el);
    const g = (id) => el.querySelector(id);
    const niv = g('#dv-niv'); if (niv) niv.onchange = () => { DV.niv = niv.value; DV.classes = []; DV.themeId = ''; DV.lvl = 1; re(); };
    const th = g('#dv-th'); if (th) th.onchange = () => { DV.themeId = th.value; DV.lvl = 1; re(); };
    const lv = g('#dv-lvl'); if (lv) lv.onchange = () => { DV.lvl = +lv.value; };
    const lim = g('#dv-lim'); if (lim) lim.onchange = () => { DV.lim = lim.value; };
    el.querySelectorAll('[data-dvc]').forEach((b) => b.onchange = () => { DV.classes = [...el.querySelectorAll('[data-dvc]:checked')].map((x) => x.value); });
    const envoyerDv = async (corps) => { let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
      const j = await (await fetch(C.urlScript, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'devoir', cle }, corps)) })).json();
      if (j.ok) devoirsProf = j.devoirs; return j; };
    const add = g('#dv-ajouter'); if (add) add.onclick = async () => {
      const t = themeParId(DV.themeId), cls = [...el.querySelectorAll('[data-dvc]:checked')].map((x) => x.value);
      if (!t) return; if (!cls.length) { DV.msg = 'Coche au moins une classe.'; return re(); }
      if (!DV.lim || DV.lim < jourISO()) { DV.msg = 'Choisis une date à partir d’aujourd’hui.'; return re(); }
      try { const j = await envoyerDv({ op: 'add', classes: cls, themeId: t.id, niveau: DV.lvl, titre: (t.titre + ' ' + (t.parties ? (t.niveaux[DV.lvl - 1].court || t.niveaux[DV.lvl - 1].nom) : '★'.repeat(DV.lvl))).slice(0, 80), lim: DV.lim });
        DV.msg = j.ok ? 'C’est demandé : les élèves de ' + cls.join(', ') + ' le voient sur leur accueil.' : j.erreur === 'cle' ? 'Code refusé : reconnectez-vous.' : 'Erreur : ' + (j.erreur || 'inconnue') + '. Le script Google est-il à jour ?'; if (j.ok) DV.classes = [];
      } catch (e) { DV.msg = 'Impossible de joindre le tableur.'; } re(); };
    el.querySelectorAll('[data-dvsup]').forEach((b) => b.onclick = async () => { try { const j = await envoyerDv({ op: 'del', id: b.dataset.dvsup }); DV.msg = j.ok ? 'Retiré.' : 'Impossible de retirer.'; } catch (e) { DV.msg = 'Impossible de joindre le tableur.'; } re(); });
  }
  // Espace prof : qui joue à la salle d'arcade (parties jouées et jeux essayés, sans les scores)
  /* ---------- Espace prof : le fil des dernières activités (toutes catégories) ---------- */
  let ACT_F = { k: '', n: 40 };
  function tableauActivite() {
    const ok = (cl, pr) => (!F.classe || cl === F.classe) && (!F.q || pr.toLowerCase().includes(F.q));
    const nomJeuA = (id) => { const g = window.ARCADE && window.ARCADE.JEUX.find((x) => x.id === id); return g ? g.nom : id; };
    const ev = [];
    donneesProf.forEach((l) => { if (!ok(l.classe, l.prenom)) return;
      const exp = /^exp-/.test(l.themeId), th = exp && EXPE ? EXPE.themes.find((x) => x.id === l.themeId) : null;
      const nom = th ? (th.exp.type === 'boss' ? 'boss ' : 'mission ') + '« ' + th.nomCourt + ' »' : '« ' + nomTheme(l.themeId) + ' »';
      ev.push({ t: l.t, cle: l.cleEleve, prenom: l.prenom, classe: l.classe, k: exp ? 'exp' : 'serie', ic: exp ? '🗺️' : '✏️', txt: (th && th.exp.type === 'boss' ? 'a affronté le ' : exp ? 'a joué la ' : 'a fait ') + nom + (l.total ? ' · <b>' + l.score + '/' + l.total + '</b>' : '') }); });
    Object.keys(profilsProf).forEach((cle) => { const pf = profilsProf[cle]; if (pf[6] && pf[4] && ok(pf[5], pf[4])) ev.push({ t: new Date(pf[6].t).getTime(), cle, prenom: pf[4], classe: pf[5], k: 'arc', ic: '🕹️', txt: 'a joué à ' + esc(nomJeuA(pf[6].j)) + ' <small>(dernière partie)</small>' }); });
    (IDEES || []).forEach((x) => { if (ok(x.classe, x.prenom)) ev.push({ t: new Date(x.date).getTime(), cle: (x.classe + '|' + x.prenom).toLowerCase(), prenom: x.prenom, classe: x.classe, k: 'idee', ic: '💡', txt: 'a envoyé ' + ({ idee: 'une idée', bug: 'un bug', difficulte: 'un avis sur la difficulté', autre: 'un message' }[x.cat] || 'un message') + ' : « ' + esc(x.texte.length > 70 ? x.texte.slice(0, 70) + '…' : x.texte) + ' »' }); });
    const KIND = [['', 'Tout'], ['serie', 'Exercices'], ['exp', 'Expédition'], ['arc', 'Arcade'], ['idee', 'Idées']];
    const tout = ev.filter((e) => !isNaN(e.t)).sort((a, b) => b.t - a.t), L = tout.filter((e) => !ACT_F.k || e.k === ACT_F.k);
    const quand = (t) => { const m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'à l’instant'; if (m < 60) return 'il y a ' + m + ' min'; if (m < 1440) return 'il y a ' + Math.floor(m / 60) + ' h'; return new Date(t).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ' ' + new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
    const jour = (t) => { const d = new Date(t), a = new Date(); const j0 = (x) => Math.floor(new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime() / 864e5), dj = j0(a) - j0(d);
      return dj === 0 ? 'Aujourd’hui' : dj === 1 ? 'Hier' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); };
    let dernierJour = '', html = '';
    L.slice(0, ACT_F.n).forEach((e) => { const j = jour(e.t); if (j !== dernierJour) { html += '<h3 class="act-jour">' + esc(j.charAt(0).toUpperCase() + j.slice(1)) + '</h3>'; dernierJour = j; }
      html += '<li class="act-l"><span class="act-ic" aria-hidden="true">' + e.ic + '</span><span class="act-t"><button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button> <small>' + esc(e.classe) + '</small> ' + e.txt + '</span><span class="act-q">' + quand(e.t) + '</span></li>'; });
    return '<section class="card panel"><h2>Dernières activités <span class="progress">' + tout.length + '</span></h2>' +
      '<p class="jeu-note">Ce que les élèves ont fait en dernier, toutes catégories confondues, du plus récent au plus ancien. Les filtres Classe et Élève s’appliquent. Pour l’arcade, seule la dernière partie de chaque élève est connue.' + (IDEES === null ? ' Les idées se chargent…' : '') + '</p>' +
      '<div class="rit-reglages">' + KIND.map(([k, n]) => '<button class="chip" data-actk="' + k + '" aria-pressed="' + (ACT_F.k === k) + '">' + n + '</button>').join('') + '</div>' +
      (L.length ? '<ul class="act-liste">' + html + '</ul>' + (L.length > ACT_F.n ? '<div class="rit-actions"><button class="btn" id="act-plus">Voir plus (' + (L.length - ACT_F.n) + ' autres)</button></div>' : '') : '<p class="jeu-note">Rien à afficher pour ces filtres.</p>') + '</section>';
  }
  function tableauArcade() {
    const J = window.ARCADE.JEUX, nomJeu = (id) => { if (id === 'tables') return 'Défi des tables'; const g = J.find((x) => id === x.id || id.indexOf(x.id) === 0); return g ? g.nom : id; };
    const tous = Object.keys(profilsProf).map((cle) => { const pf = profilsProf[cle]; return pf[4] ? { cle, prenom: pf[4], classe: pf[5], parties: pf[2] || 0, jeux: pf[3] || [], der: pf[6] ? new Date(pf[6].t).getTime() : 0, derJ: pf[6] ? pf[6].j : '' } : null; }).filter(Boolean);
    const R = tous.filter((e) => (!F.classe || e.classe === F.classe) && (!F.q || e.prenom.toLowerCase().includes(F.q)));
    if (Object.keys(profilsProf).length && !tous.length) return '<div class="card empty">Pour voir l’arcade, mets à jour le script Google (Code.gs) et redéploie-le (nouvelle version) : les parties jouées n’y sont pas encore envoyées.</div>';
    const ta = TRI.arcade, vA = { prenom: (e) => e.prenom, classe: (e) => e.classe, parties: (e) => e.parties, jeux: (e) => e.jeux.length, der: (e) => e.der };
    const nomC = (a, b) => a.classe.localeCompare(b.classe, 'fr', { numeric: true }) || a.prenom.localeCompare(b.prenom, 'fr');
    R.sort((a, b) => { const x = vA[ta.col](a), y = vA[ta.col](b), r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'fr', { numeric: true }); return r * ta.sens || nomC(a, b); });
    const thA = (id, titre) => '<th><button class="tri' + (ta.col === id ? ' actif' : '') + '" data-triar="' + id + '">' + titre + (ta.col === id ? (ta.sens > 0 ? ' ▲' : ' ▼') : '') + '</button></th>';
    const joueurs = R.filter((e) => e.parties || e.jeux.length), total = R.reduce((a, e) => a + e.parties, 0);
    return '<p class="jeu-note">Qui joue à la salle d’arcade : parties jouées (1 jeton = 1 partie) et jeux essayés. Les scores ne sont pas affichés. Les filtres Classe et Élève s’appliquent.</p>' +
      '<div class="kpis"><div class="card kpi"><b>' + joueurs.length + '</b><span>élèves qui ont joué</span></div><div class="card kpi"><b>' + total + '</b><span>parties jouées</span></div><div class="card kpi"><b>' + R.length + '</b><span>élèves inscrits</span></div></div>' +
      (R.length ? '<div class="card tablewrap"><table><thead><tr>' + thA('prenom', 'Élève') + thA('classe', 'Classe') + thA('parties', 'Parties jouées') + thA('jeux', 'Jeux essayés') + thA('der', 'Dernière partie') + '</tr></thead><tbody>' +
        R.map((e) => '<tr><td><button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button></td><td>' + esc(e.classe) + '</td><td class="num">' + (e.parties || '—') + '</td><td>' + (e.jeux.length ? e.jeux.map((j) => esc(nomJeu(j))).join(' · ') : '—') + '</td><td>' + (e.der ? esc(nomJeu(e.derJ)) + ' <small>(' + new Date(e.der).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ')</small>' : '—') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="card empty">Aucun élève pour ces filtres.</div>');
  }
  // Espace prof : suivi des révisions des élèves de 3e
  function tableauBrevetBlanc() {
    const deb = new Date(BB.debut + 'T00:00:00').getTime(), E = new Map();
    donneesProf.forEach((l) => {
      if (niveauDeClasse(l.classe) !== '3e' || (F.classe && l.classe !== F.classe) || (F.q && !l.prenom.toLowerCase().includes(F.q))) return;
      const e = E.get(l.cleEleve) || { cle: l.cleEleve, prenom: l.prenom, classe: l.classe, ok: {}, n: 0, der: 0, notes: {} };
      E.set(l.cleEleve, e);
      if (l.t < deb) return;
      e.n++; if (l.t > e.der) e.der = l.t;
      if (l.score >= Math.ceil(0.8 * l.total)) BB.etapes.forEach((et) => { if (et.serie === l.themeId) e.ok[et.id] = true; });
      const th = BB.themes.find((t) => t.id === l.themeId);
      if (th) { const nt = noteBB(th, l.score, l.total); if (!(nt <= e.notes[th.id])) e.notes[th.id] = nt; }
    });
    const nEt = (e) => BB.etapes.filter((et) => e.ok[et.id]).length;
    const tb = TRI.brevet, vB = { prenom: (e) => e.prenom, classe: (e) => e.classe, etapes: (e) => nEt(e), n: (e) => e.n, der: (e) => e.der, bonus: (e) => (bonusProf.has(e.cle) ? 1 : 0) };
    BB.etapes.forEach((et) => { vB['e:' + et.id] = (e) => (e.ok[et.id] ? 1 : 0); }); BB.themes.forEach((t) => { vB['t:' + t.id] = (e) => (e.notes[t.id] != null ? e.notes[t.id] : -1); });
    const fv = vB[tb.col] || vB.classe, nomC = (a, b) => a.classe.localeCompare(b.classe, 'fr', { numeric: true }) || a.prenom.localeCompare(b.prenom, 'fr');
    const R = [...E.values()].sort((a, b) => { const x = fv(a), y = fv(b), r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'fr', { numeric: true }); return r * tb.sens || nomC(a, b); });
    const thB = (id, titre, tip) => '<th' + (tip ? ' title="' + esc(tip) + '"' : '') + '><button class="tri' + (tb.col === id ? ' actif' : '') + '" data-tribb="' + id + '">' + titre + (tb.col === id ? (tb.sens > 0 ? ' ▲' : ' ▼') : '') + '</button></th>';
    const actifs = R.filter((e) => e.n).length, complets = R.filter((e) => nEt(e) === BB.etapes.length).length;
    const dDeb = new Date(BB.debut + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    return '<p class="jeu-note">Révisions du brevet blanc (' + esc(dateBB()) + ') : séries faites depuis le ' + dDeb + '. Une étape est validée par 8/10 ou plus à sa série de révision (lancée depuis la page Brevet blanc des élèves). Notes estimées : Partie 1 sur 6, Partie 2 sur 14 (meilleure note). Les filtres Classe et Élève s’appliquent, pas la période.</p>' +
      '<div class="kpis"><div class="card kpi"><b>' + actifs + '</b><span>élèves de 3e qui révisent</span></div><div class="card kpi"><b>' + complets + '</b><span>planning terminé</span></div><div class="card kpi"><b>' + R.filter((e) => bonusProf.has(e.cle)).length + '</b><span>bonus reçus</span></div></div>' +
      (R.length ? '<p class="jeu-note">Clique sur le titre d’une colonne pour trier (classe, élève, une étape, les notes…). Un 2<sup>e</sup> clic inverse l’ordre.</p><div class="card tablewrap"><table class="bb-prof"><thead><tr>' + thB('prenom', 'Élève') + thB('classe', 'Classe') + BB.etapes.map((et) => thB('e:' + et.id, esc(et.court || et.nom), et.nom + ' : ' + et.objectif)).join('') +
        thB('etapes', 'Étapes') + BB.themes.map((t, i) => thB('t:' + t.id, i === 0 ? 'P1 /6' : 'P2 /14')).join('') + thB('n', 'Séries') + thB('der', 'Dernière série') + thB('bonus', 'Bonus') + '</tr></thead><tbody>' +
        R.map((e) => '<tr><td><button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button></td><td>' + esc(e.classe) + '</td>' +
          BB.etapes.map((et) => '<td class="num">' + (e.ok[et.id] ? '<span class="pill ok">✓</span>' : '·') + '</td>').join('') +
          '<td class="num"><b>' + nEt(e) + '/' + BB.etapes.length + '</b></td>' +
          BB.themes.map((t) => '<td class="num">' + (e.notes[t.id] != null ? virgule(e.notes[t.id]) : '—') + '</td>').join('') +
          '<td class="num">' + e.n + '</td><td class="num">' + (e.der ? new Date(e.der).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—') + '</td><td class="num">' + (bonusProf.has(e.cle) ? '✓' : '—') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="card empty">Aucun élève de 3e pour ces filtres.</div>');
  }

  /* =====================================================================
     MON PROFIL : avatar, trophées de l'expédition, album des mathématiciens
     ===================================================================== */
  function vueProfil() {
    const moi = getMoi();
    if (!moi) { location.hash = ''; return; }
    const p = getProfil(moi), pr = getPrefs(moi), ch = choixAvatar(p.xp, pr), r = ch.r;
    app.innerHTML = '<div class="wrap page-profil"><a class="btn btn-ghost back" href="#">← Accueil</a>' +
      '<div class="profil-tete">' + avatar(p.xp, moi.prenom, pr, 'grand') + '<div><h1>' + esc(moi.prenom) + '</h1><p>' + esc(moi.classe) + ' · niveau ' + (r + 1) + ' : <b>' + esc(RANGS[r].nom) + '</b> · ' + p.xp + ' XP</p></div></div>' +
      '<section class="card reglage"><h2>Couleur de l’avatar</h2><div class="choix-ligne">' + COUL_RANG.map((c, i) => i <= r
        ? '<button class="pastille-c' + (i === ch.c ? ' sel' : '') + '" data-c="' + i + '" style="--c:' + c + '" aria-label="Couleur ' + (i + 1) + '" aria-pressed="' + (i === ch.c) + '"></button>'
        : '<span class="pastille-c verrou" title="Niveau ' + (i + 1) + '" aria-label="Débloquée au niveau ' + (i + 1) + '">🔒</span>').join('') + '</div><p class="aide-r">Une nouvelle couleur à chaque niveau.</p></section>' +
      '<section class="card reglage"><h2>Motif</h2><div class="choix-ligne">' + MOTIFS.map((mo, i) => mo.niv <= r + 1
        ? '<button class="motif-b' + (i === ch.m ? ' sel' : '') + '" data-m="' + i + '" aria-pressed="' + (i === ch.m) + '">' + avatar(p.xp, moi.prenom, { c: ch.c, m: i }, 'mini') + '<span>' + mo.nom + '</span></button>'
        : '<span class="motif-b verrou"><span class="cadenas">🔒</span><span>' + mo.nom + '<br><small>niveau ' + mo.niv + '</small></span></span>').join('') + '</div></section>' +
      htmlCollection() + htmlRendezVous() + htmlTrophees() + htmlCompProfil() +
      '<section class="album"><h2>Album des mathématiciens</h2><p class="aide-r">Chaque niveau débloque une carte.</p><div class="cartes">' + RANGS.map((R, i) => i <= r
        ? '<article class="carte-m" style="--c:' + COUL_RANG[i] + '"><span class="carte-n">Niveau ' + (i + 1) + '</span><h3>' + esc(R.nom) + '</h3><p>' + esc(R.txt) + '</p></article>'
        : '<article class="carte-m verrou"><span class="carte-n">Niveau ' + (i + 1) + '</span><h3>?</h3><p>À débloquer à ' + R.xp + ' XP.</p></article>').join('') + '</div></section></div>';
    const choisir = (maj, etat) => { const n = Object.assign(getPrefs(moi), maj); store.set('prefs:' + cleMoi(moi), n); envoyerEtat(etat(n)); vueProfil(); };
    app.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => choisir({ c: +b.dataset.c }, (n) => ({ av: { c: +b.dataset.c, m: choixAvatar(p.xp, n).m } })));
    app.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => choisir({ m: +b.dataset.m }, (n) => ({ av: { c: choixAvatar(p.xp, n).c, m: +b.dataset.m } })));
    brancherCompProfil(vueProfil); brancherRendezVous(app);
  }

  /* =====================================================================
     CONSTELLATION : chaque exerciseur est une étoile dans un repère ; celles d'un domaine dessinent une figure
     ===================================================================== */
  // Figures en unités du repère (0 à 10) : une ligne brisée, ou un cercle. Les étoiles sont réparties le long de la figure.
  const FIGURES = {
    nombres: { nom: 'π', traits: [[[0.5, 9.6], [5.5, 9.6]], [[1.8, 9.6], [1.3, 5]], [[4.2, 9.6], [4.8, 5]]] },
    geometrie: { nom: 'triangle rectangle', traits: [[[6.6, 9.4], [6.6, 5.4], [9.8, 5.4], [6.6, 9.4]]] },
    grandeurs: { nom: 'cercle', cercle: [2.6, 2.6, 1.5] },
    donnees: { nom: 'courbe', traits: [[[0.8, 4.4], [2, 5.4], [3.2, 4.8], [4.4, 5.8]]] },
    algo: { nom: 'flèche', traits: [[[5.2, 4], [5.2, 2.6], [4.6, 3.1]], [[5.2, 2.6], [5.8, 3.1]]] },
    automatismes: { nom: 'éclair', traits: [[[8.6, 3.8], [7, 2.2], [8.4, 2.2], [6.8, 0.6]]] },
    automatismes4: { nom: 'éclair', traits: [[[8.6, 3.8], [7, 2.2], [8.4, 2.2], [6.8, 0.6]]] }
  };
  // Meilleur niveau réussi (8/10 ou plus) : 0 si aucun ; pour les exerciseurs en parties, nombre de parties réussies (3 au plus)
  function eclat(t) {
    let n = 0;
    t.niveaux.forEach((lv, i) => { const b = getBest(t.id, i + 1); if (b && b.s >= 0.8 * b.t) n = t.parties ? n + 1 : i + 1; });
    return Math.min(3, n);
  }
  function placer(fig, n) {
    if (fig.cercle) { const [cx, cy, r] = fig.cercle; return Array.from({ length: n }, (_, k) => [cx + r * Math.cos(Math.PI / 2 - 2 * Math.PI * k / n), cy + r * Math.sin(Math.PI / 2 - 2 * Math.PI * k / n)]); }
    const segs = []; fig.traits.forEach((tr) => { for (let i = 0; i + 1 < tr.length; i++) segs.push([tr[i], tr[i + 1]]); });
    const lg = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), tot = lg.reduce((a, b) => a + b, 0);
    const ferme = fig.traits.length === 1 && String(fig.traits[0][0]) === String(fig.traits[0][fig.traits[0].length - 1]);
    return Array.from({ length: n }, (_, k) => {
      let d = n === 1 ? 0 : tot * k / (ferme ? n : n - 1), i = 0;
      while (i < segs.length - 1 && d > lg[i]) { d -= lg[i]; i++; }
      const [a, b] = segs[i], f = lg[i] ? Math.min(1, d / lg[i]) : 0;
      return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])];
    });
  }
  const etoilesDe = (niveau) => DOMAINES.flatMap((d) => {
    const lt = THEMES.filter((t) => t.classes.includes(niveau) && domaineDe(t) === d);
    return placer(FIGURES[d.id], lt.length).map((p, k) => ({ t: lt[k], d, x: Math.round(p[0] * 10) / 10, y: Math.round(p[1] * 10) / 10, e: eclat(lt[k]) }));
  });
  function carteCiel(niveau) {
    const et = etoilesDe(niveau), on = et.filter((x) => x.e).length;
    return '<a class="card ciel-carte" href="#ciel"><svg class="ciel-ico" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10"/><path d="M10 38 20 16 34 26 40 10" /><circle cx="10" cy="38" r="3"/><circle cx="20" cy="16" r="3.5"/><circle cx="34" cy="26" r="2.5"/><circle cx="40" cy="10" r="3"/></svg>' +
      '<span class="jeu-txt"><strong>Ma constellation</strong><span>' + on + ' étoile' + (on > 1 ? 's' : '') + ' allumée' + (on > 1 ? 's' : '') + ' sur ' + et.length + ' · une série réussie allume une étoile</span></span></a>';
  }
  function vueCiel() {
    const moi = getMoi();
    let niveau = store.get('niveau', null);
    if (!NIVEAUX.includes(niveau)) niveau = moi ? niveauDeClasse(moi.classe) : null;
    if (!niveau) { location.hash = ''; return; }
    const et = etoilesDe(niveau), on = et.filter((x) => x.e).length;
    const W = 320, H = 340, X = (x) => 24 + x * 28.5, Y = (y) => 312 - y * 29;
    const nbr = (v) => String(v).replace('.', ',');
    const clair = (c) => 'color-mix(in srgb, ' + c + ' 55%, white)';
    let svg = '<svg class="ciel-svg" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Constellation des exerciseurs de ' + niveau + '">' +
      '<defs><radialGradient id="halo"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="repere"><line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(10.2) + '" y2="' + Y(0) + '"/><line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(0) + '" y2="' + Y(10.2) + '"/>';
    for (let k = 1; k <= 10; k++) svg += '<line x1="' + X(k) + '" y1="' + (Y(0) - 3) + '" x2="' + X(k) + '" y2="' + (Y(0) + 3) + '"/><line x1="' + (X(0) - 3) + '" y1="' + Y(k) + '" x2="' + (X(0) + 3) + '" y2="' + Y(k) + '"/>';
    svg += '<text x="' + (X(0) - 6) + '" y="' + (Y(0) + 14) + '">0</text><text x="' + X(1) + '" y="' + (Y(0) + 14) + '" text-anchor="middle">1</text><text x="' + (X(0) - 8) + '" y="' + (Y(1) + 4) + '" text-anchor="end">1</text></g>';
    DOMAINES.forEach((d) => {
      const sd = et.filter((x) => x.d === d); if (!sd.length) return;
      const fig = FIGURES[d.id], complet = sd.every((x) => x.e), c = clair(d.c);
      svg += '<g class="figure' + (complet ? ' complete' : '') + '" style="stroke:' + c + '">' + (fig.cercle
        ? '<circle cx="' + X(fig.cercle[0]) + '" cy="' + Y(fig.cercle[1]) + '" r="' + fig.cercle[2] * 28.7 + '"/>'
        : fig.traits.map((tr) => '<polyline points="' + tr.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ') + '"/>').join('')) + '</g>';
    });
    et.forEach((s, i) => {
      const c = clair(s.d.c), r = s.e ? 5 + 2 * s.e : 4.5;
      svg += '<g class="etoile' + (s.e ? ' on' : '') + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(s.t.titre) + ', ' + (s.e ? 'allumée' : 'pas encore allumée') + '">' +
        (s.e ? '<circle cx="' + X(s.x) + '" cy="' + Y(s.y) + '" r="' + (r * 2.6) + '" fill="url(#halo)" opacity=".35"/>' : '') +
        '<circle cx="' + X(s.x) + '" cy="' + Y(s.y) + '" r="13" fill="transparent"/><circle class="coeur" cx="' + X(s.x) + '" cy="' + Y(s.y) + '" r="' + r + '" fill="' + c + '"/></g>';
    });
    svg += '</svg>';
    const legende = DOMAINES.filter((d) => et.some((x) => x.d === d)).map((d) => {
      const sd = et.filter((x) => x.d === d), n = sd.filter((x) => x.e).length;
      return '<li style="--c:' + clair(d.c) + '"><b>' + esc(d.nom) + '</b> · ' + FIGURES[d.id].nom + ' · ' + n + '/' + sd.length + (n === sd.length ? ' ✨' : '') + '</li>';
    }).join('');
    app.innerHTML = '<div class="wrap"><a class="btn btn-ghost back" href="#">← Accueil</a>' +
      '<div class="ciel"><h1>Ma constellation · ' + niveau + '</h1><p class="ciel-sous">' + on + ' étoile' + (on > 1 ? 's' : '') + ' allumée' + (on > 1 ? 's' : '') + ' sur ' + et.length + '. Touche une étoile.</p>' + svg +
      '<div class="ciel-info" id="ciel-info" aria-live="polite">Une étoile s’allume quand tu réussis une série (8/10 ou plus). Elle grossit avec les niveaux ★★ et ★★★. Quand toutes les étoiles d’un domaine sont allumées, sa figure brille.</div>' +
      '<ul class="ciel-leg">' + legende + '</ul></div></div>';
    const info = app.querySelector('#ciel-info');
    const montrer = (g) => {
      app.querySelectorAll('.etoile.choisie').forEach((x) => x.classList.remove('choisie')); g.classList.add('choisie');
      const s = et[+g.dataset.i], t = s.t;
      const scores = t.niveaux.map((lv, i) => { const b = getBest(t.id, i + 1); return '<span class="pill ' + (b ? tone(b.s, b.t) : '') + '">' + (t.parties ? esc(lv.court || lv.nom) : '★'.repeat(i + 1)) + ' ' + (b ? b.s + '/' + b.t : '–') + '</span>'; }).join('');
      info.innerHTML = '<strong>' + esc(t.titre) + '</strong> <span class="ciel-coord">(' + nbr(s.x) + ' ; ' + nbr(s.y) + ')</span><div class="prog">' + scores + '</div>' +
        '<a class="btn btn-primary" href="#ex-' + t.id + '">' + (s.e ? 'S’entraîner encore' : 'Allumer cette étoile') + '</a>';
    };
    app.querySelectorAll('.etoile').forEach((g) => {
      g.onclick = () => montrer(g);
      g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); montrer(g); } };
    });
  }

  /* =====================================================================
     DOMAINE : les exerciseurs d'un domaine, rangés par chapitre
     ===================================================================== */
  function carteTheme(t) {
    const prog = t.niveaux.map((lv, i) => {
      const b = getBest(t.id, i + 1);
      return '<span class="pill ' + (b ? tone(b.s, b.t) : '') + '">' + (t.parties ? esc(lv.court || lv.nom) : '★'.repeat(i + 1)) + ' ' + (b ? b.s + '/' + b.t : '–') + '</span>';
    }).join('') + ((ec) => (ec ? '<span class="pill pause">En pause · question ' + questionEnCours(ec) + '/' + ec.n + '</span>' : ''))(lireEnCours(t));
    return '<a class="card theme" href="#ex-' + t.id + '"><h3>' + esc(t.titre) + '</h3><p>' + esc(t.resume) + '</p>' +
      '<div class="prog" aria-label="Tes meilleurs scores">' + prog + '</div></a>';
  }
  function vueDomaine(id) {
    const d = DOMAINES.find((x) => x.id === id);
    let niveau = store.get('niveau', null);
    if (!NIVEAUX.includes(niveau)) { const moi = getMoi(); niveau = moi ? niveauDeClasse(moi.classe) : null; }
    const liste = d && niveau ? THEMES.filter((t) => t.classes.includes(niveau) && domaineDe(t) === d) : [];
    if (!liste.length) { location.hash = ''; return; }
    const rangC = (c) => (d.sous.indexOf(c) + 1 || 99);
    const chap = [...new Set(liste.map((t) => t.domaine))].sort((a, b) => rangC(a) - rangC(b)); // ordre de la liste DOMAINES
    app.innerHTML = '<div class="wrap page-dom" ' + styleDom(d) + '><a class="btn btn-ghost back" href="#">← Tous les domaines</a>' +
      '<div class="dom-tete">' + icone(d.id) + '<div><span class="eyebrow">' + niveau + '</span><h1>' + esc(d.nom) + '</h1></div></div>' +
      chap.map((c) => '<section class="domaine">' + (chap.length > 1 || c !== d.nom ? '<h2>' + esc(c) + '</h2>' : '') + '<div class="grid">' +
        liste.filter((t) => t.domaine === c).map(carteTheme).join('') + '</div></section>').join('') + '</div>';
  }

  /* =====================================================================
     THÈME : choix de la difficulté
     ===================================================================== */
  /* ---------- Rappel de cours ---------- */
  // lvl absent : tout le rappel, avec les compléments marqués d'étoiles ; sinon : la base et le complément de ce niveau.
  function htmlCours(t, lvl) {
    const c = t.cours, niv = c.niv || {};
    const plus = lvl ? (niv[lvl] ? '<div class="cours-niv">' + niv[lvl] + '</div>' : '')
      : Object.keys(niv).map((k) => '<div class="cours-niv"><span class="cours-etoiles">' + (avecEtoiles(t) ? '★'.repeat(+k) : esc(t.niveaux[k - 1].nom)) + '</span>' + niv[k] + '</div>').join('');
    return '<div class="cours-txt">' + c.base + plus + '</div>';
  }
  // Aide : le rappel de cours qui correspond à la question affichée (pas pendant les épreuves notées du brevet blanc)
  const aideHTML = () => (window.AIDE_DE && S && S.q ? window.AIDE_DE(S.q, S.t, S.lvl) : null);
  const aideDispo = () => !!S && !(S.t.bb && S.t.sujet) && !!(aideHTML() || S.t.cours);
  function ouvrirCours(auto) {
    const t = S.t, z = document.createElement('div');
    z.className = 'cours-pop'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-labelledby', 'cours-titre');
    z.innerHTML = '<div class="card cours-boite"><h2 id="cours-titre">' + (auto ? 'Petit rappel avant de continuer' : '💡 Aide · rappel de cours') + '</h2>' + (aideHTML() || (t.cours ? htmlCours(t, S.lvl) : '')) +
      '<button class="btn btn-primary" id="cours-ok">' + (auto ? 'J’ai compris, je continue' : 'Retour à la question') + '</button></div>';
    document.body.appendChild(z);
    const fermer = () => { z.remove(); document.removeEventListener('keydown', esc_, true); };
    const esc_ = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } };
    document.addEventListener('keydown', esc_, true);
    z.querySelector('#cours-ok').onclick = fermer;
    z.addEventListener('click', (e) => { if (e.target === z) fermer(); });
    z.querySelector('#cours-ok').focus();
  }

  function vueTheme(t) {
    const moi = getMoi(), ec = lireEnCours(t);
    app.innerHTML =
      '<div class="wrap page-dom" ' + styleDom(domaineDe(t)) + '><a class="btn btn-ghost back" href="#dom-' + domaineDe(t).id + '">← ' + esc(domaineDe(t).nom) + '</a>' +
      '<div class="thead"><span class="eyebrow">' + esc(t.domaine) + ' · ' + t.classes.join(', ') + '</span><h1>' + esc(t.titre) + '</h1><p>' + esc(t.resume) + (t.parties ? ' Choisis une partie : une' : t.niveaux.length > 1 ? ' Choisis ta difficulté : une' : ' Une') + ' série compte ' + C.nbQuestions + ' questions.</p></div>' +
      '<div id="identzone"></div>' + (ec
        ? '<div class="card reprise"><div><strong>Série en pause</strong><span class="sub">' + (avecEtoiles(t) ? stars(ec.lvl) + ' ' : '') + esc(t.niveaux[ec.lvl - 1].nom) + ' · question ' + questionEnCours(ec) + '/' + ec.n + ' · ' + ec.score + (ec.score > 1 ? ' bonnes réponses' : ' bonne réponse') + '</span>' +
          '<span class="sub">Commencer une nouvelle série remplacera celle-ci.</span></div><div class="btn-row"><button class="btn btn-primary" id="reprendre">Reprendre</button><button class="btn btn-ghost" id="abandon">Abandonner</button></div></div>'
        : '') + '<div class="levels">' +
      t.niveaux.map((lv, i) => {
        const b = getBest(t.id, i + 1);
        return '<button class="card level' + (avecEtoiles(t) ? '' : ' sans-etoiles') + '" data-l="' + (i + 1) + '">' + (avecEtoiles(t) ? '<span class="stars" aria-label="Niveau ' + (i + 1) + '">' + stars(i + 1) + '</span>' : '') +
          '<span><strong>' + esc(lv.nom) + '</strong><span class="sub">' + (b ? 'Ton meilleur score : ' + b.s + '/' + b.t : 'Pas encore essayé') + '</span></span><span aria-hidden="true">›</span></button>';
      }).join('') + '</div>' +
      (C.urlScript ? '' : '<p class="notice">Mode démonstration : les résultats ne sont pas encore envoyés au professeur.</p>') + '</div>';
    if (t.cours) {
      const ferme = store.get('cours-ferme:' + t.id, false);
      app.querySelector('.thead').insertAdjacentHTML('afterend', '<details class="card cours"' + (ferme ? '' : ' open') + '><summary><span>Rappel de cours</span><span class="cours-voir">' + (ferme ? 'Revoir le rappel' : 'Replier') + '</span></summary>' + htmlCours(t) + '</details>');
      const d = app.querySelector('details.cours');
      d.addEventListener('toggle', () => { store.set('cours-ferme:' + t.id, !d.open); d.querySelector('.cours-voir').textContent = d.open ? 'Replier' : 'Revoir le rappel'; });
    }
    if (t.rappel) app.querySelector('.thead').insertAdjacentHTML('afterend', '<p class="rappel" role="note"><svg viewBox="0 0 20 24" width="18" height="22" aria-hidden="true"><rect x="1" y="1" width="18" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="4" width="12" height="5" rx="1" fill="currentColor"/><g fill="currentColor"><circle cx="6" cy="13" r="1.4"/><circle cx="10" cy="13" r="1.4"/><circle cx="14" cy="13" r="1.4"/><circle cx="6" cy="18" r="1.4"/><circle cx="10" cy="18" r="1.4"/><circle cx="14" cy="18" r="1.4"/></g></svg>' + esc(t.rappel) + '</p>');
    if (!moi) app.querySelector('#identzone').appendChild(formIdent(() => vueTheme(t)));
    if (ec) {
      app.querySelector('#reprendre').onclick = () => reprendre(t, ec);
      app.querySelector('#abandon').onclick = () => { effacer(t); vueTheme(t); };
    }
    if (t.id === 'automatismes' && getMoi() && niveauDeClasse(getMoi().classe) === '3e') {
      const ps = partieSuggeree(), b = ps && app.querySelector('.level[data-l="' + (ps.i + 1) + '"] strong');
      if (b) b.insertAdjacentHTML('afterend', '<span class="badge-sugg">Suggérée cette semaine</span>');
    }
    app.querySelectorAll('.level').forEach((b) => b.onclick = () => {
      if (!getMoi()) { const f = app.querySelector('#identzone input'); if (f) { f.focus(); f.closest('form').classList.add('shake'); setTimeout(() => f.closest('form').classList.remove('shake'), 350); } return; }
      demarrer(t, +b.dataset.l);
    });
  }

  /* =====================================================================
     SÉRIE DE QUESTIONS
     ===================================================================== */
  let S = null;        // état de la série en cours
  let keyHandler = null;
  function stopKeys() { if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; } }

  function nouvelleQuestion(t, lvl, deja) {
    if (S && S.liste) return S.liste[S.i]; // épreuve du brevet blanc : questions préparées au départ
    if (S && S.piege && S.i === 0) return t.niveaux[2].gen(); // expédition : piège de la porte mystère
    // évite deux énoncés identiques dans la même série
    // évite aussi deux questions du même type (q.cat) dans une même série, tant que c'est possible
    for (let k = 0; k < 40; k++) {
      const q = t.niveaux[lvl - 1].gen();
      if (deja.has(q.enonce)) continue;
      if (q.cat && S && S.cats && S.cats.has(q.cat) && k < 35) continue;
      return q;
    }
    return t.niveaux[lvl - 1].gen();
  }

  /* ---------- Série en pause : enregistrée sur l'appareil après chaque question ---------- */
  const cleEnCours = (t) => { const m = getMoi(); return m ? 'encours:' + t.id + ':' + (m.classe + '|' + m.prenom).toLowerCase() : null; };
  function lireEnCours(t) {
    const k = cleEnCours(t);
    const e = k && store.get(k, null);
    if (!e || Date.now() - e.date > 30 * 864e5 || !t.niveaux[e.lvl - 1]) return null;
    return e;
  }
  const questionEnCours = (e) => Math.min(e.i + (e.repondu ? 2 : 1), e.n);
  function sauver() {
    if (S.t.id === 'chrono' || S.t.sansPause) return; // une mini-série ou une épreuve chronométrée ne se met pas en pause
    const k = cleEnCours(S.t);
    if (k) store.set(k, { lvl: S.lvl, i: S.i, n: S.n, score: S.score, serie: S.serie, meilleureSerie: S.meilleureSerie, ecoule: Date.now() - S.debut, vus: [...S.vus], cats: [...(S.cats || [])], hist: S.hist, q: S.q, repondu: S.repondu, erreursSuite: S.erreursSuite || 0, coursMontre: !!S.coursMontre, ratt: S.ratt || { n: 0, ok: 0 }, enRattrapage: !!S.enRattrapage, liste: S.liste, date: Date.now() });
  }
  function effacer(t) { const k = cleEnCours(t); if (k) store.del(k); }
  function reprendre(t, e) {
    if (!getMoi()) { demanderMoi(() => reprendre(t, e)); return; }
    // le temps passé hors de la série n'est pas compté
    S = Object.assign({}, e, { t, repris: true, vus: new Set(e.vus), cats: new Set(e.cats || []), debut: Date.now() - e.ecoule });
    if (!S.ratt) S.ratt = { n: 0, ok: 0 };
    if (e.repondu) suivante(); else poser(e.q);
  }

  // Identification demandée au moment de lancer une série (prénom + classe), dans une fenêtre par-dessus la page
  function demanderMoi(action) {
    const z = document.createElement('div');
    z.className = 'cours-pop ident-pop'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true');
    z.innerHTML = '<div class="ident-boite"><button class="btn btn-ghost mini ident-fermer" type="button" aria-label="Fermer">✕</button></div>';
    const boite = z.firstChild;
    boite.appendChild(formIdent(() => { fermer(); if (getMoi()) action(); }));
    const fermer = () => { z.remove(); document.removeEventListener('keydown', esc_, true); };
    const esc_ = (e) => { if (e.key === 'Escape') { e.preventDefault(); fermer(); } };
    document.addEventListener('keydown', esc_, true);
    boite.querySelector('.ident-fermer').onclick = fermer;
    z.addEventListener('click', (e) => { if (e.target === z) fermer(); });
    document.body.appendChild(z);
    const f = z.querySelector('#id-prenom'); if (f) f.focus();
  }
  function demarrer(t, lvl) {
    if (!getMoi()) { demanderMoi(() => demarrer(t, lvl)); return; }
    S = { t, lvl, i: 0, n: t.n || C.nbQuestions, score: 0, serie: 0, meilleureSerie: 0, debut: Date.now(), vus: new Set(), cats: new Set(), hist: [], erreursSuite: 0, coursMontre: false, ratt: { n: 0, ok: 0 }, enRattrapage: false };
    if (t.sujet) { S.liste = t.sujet(); S.n = S.liste.length; }
    if (t.minutes) S.fin = Date.now() + t.minutes * 60000;
    if (t.exp) debutExp();
    poser();
  }

  const estExpr = () => S.q.type === 'expr';
  const estChoix = () => S.q.type === 'choix';
  const estDuree = () => S.q.type === 'duree';
  // Durées : la saisie interne utilise h, m (min) et s ; l'ordre est toujours h, puis min, puis s.
  const UNITES = { h: 'h', m: 'min', s: 's' };
  const fmtDureeQ = (sec, unites) => {
    const u = unites || ['h', 'min'], parts = [];
    let reste = sec;
    [['h', 3600], ['min', 60], ['s', 1]].forEach(([nom, val]) => {
      if (!u.includes(nom)) return;
      const n = Math.floor(reste / val); reste -= n * val;
      if (n) parts.push(n + ' ' + nom);
    });
    return parts.join(' ') || '0 ' + u[u.length - 1];
  };
  const SUP = { '²': '2', '³': '3' };

  function poser(qx) {
    const { t, lvl } = S;
    S.q = qx || nouvelleQuestion(t, lvl, S.vus);
    S.vus.add(S.q.enonce);
    if (S.q.cat) S.cats.add(S.q.cat);
    S.saisie = '';
    S.repondu = false;
    S.etape = 0;
    S.choixFaits = [];
    const k = (v, cls, label) => '<button class="key ' + (cls || '') + '" data-k="' + v + '" aria-label="' + (label || v) + '">' + (label || v) + '</button>';
    const vide = '<span class="key blank" aria-hidden="true"></span>';
    let pad;
    if (estChoix()) {
      pad = '<div class="pad choix" id="choix"></div>';
    } else if (estDuree()) {
      // Clavier « durée » : chiffres et unités demandées
      const u = S.q.unites || ['h', 'min'];
      const uk = (v, lab) => (u.includes(lab) ? k(v, 'op unite', lab) : vide);
      pad = '<div class="pad">' +
        k('7') + k('8') + k('9') + k('del', 'op', '⌫') +
        k('4') + k('5') + k('6') + uk('h', 'h') +
        k('1') + k('2') + k('3') + uk('m', 'min') +
        uk('s', 's') + k('0') + '<button class="key go" data-k="ok">Valider</button></div>';
    } else if (estExpr()) {
      // Clavier « calcul littéral » : chiffres, lettres de l'exercice, +, −, ², ³
      const L = S.q.lettres.slice(0, S.q.facto ? 1 : 3);
      const lk = (i) => (S.q.facto && i > 0 ? k(i === 1 ? '(' : ')', 'op') : L[i] ? '<button class="key lettre" data-k="' + L[i] + '" aria-label="lettre ' + L[i] + '"><i>' + L[i] + '</i></button>' : vide);
      pad = '<div class="pad c5">' +
        k('7') + k('8') + k('9') + lk(0) + k('del', 'op', '⌫') +
        k('4') + k('5') + k('6') + lk(1) + k('²', 'op', 'x²').replace('>x²<', '><span class="exp">□<sup>2</sup></span><') +
        k('1') + k('2') + k('3') + lk(2) + k('³', 'op', 'x³').replace('>x³<', '><span class="exp">□<sup>3</sup></span><') +
        k('+', 'op') + k('0') + k('-', 'op', M) + '<button class="key go" data-k="ok">Valider</button></div>';
    } else {
      const keys = S.q.clavier != null ? S.q.clavier : (t.clavier || '');
      const opt = (v, label) => (keys.includes(v) ? k(v, 'op', label) : vide);
      pad = '<div class="pad">' +
        k('7') + k('8') + k('9') + k('del', 'op', '⌫') +
        k('4') + k('5') + k('6') + opt('-', M) +
        k('1') + k('2') + k('3') + opt('/', '/') +
        opt(',', ',') + k('0') + '<button class="key go" data-k="ok">Valider</button></div>';
    }
    app.innerHTML =
      '<div class="play">' +
      '<div class="bar"><button class="iconbtn" id="quit" aria-label="Quitter la série">✕</button>' +
      '<span class="count">' + (S.enRattrapage ? 'Rattrapage' : (S.i + 1) + '/' + S.n) + '</span><div class="track"><i style="width:' + (S.i / S.n * 100) + '%"></i></div>' +
      (S.fin ? '<span class="bb-temps" id="bb-temps"></span>' : '') + (S.coeurs != null ? coeursHTML() : '') + (S.t.exp && reglesDe(S.t.exp.niv).pouce && !S.pouceUtilise && S.q.correction && S.q.correction.texte ? '<button class="iconbtn pouce-btn" id="pouce">Coup de pouce</button>' : '') + '<span class="score">✓ ' + S.score + '</span></div>' +
      '<div id="quitzone"></div>' + (S.t.exp ? bossHTML() : '') +
      '<section class="sheet">' + (S.i === 0 && !S.enRattrapage && !S.repris && getMoi() ? '<div class="qui-serie">Série au nom de <b>' + esc(getMoi().prenom) + ' · ' + esc(getMoi().classe) + '</b> · ce n’est pas toi ? <button class="lien" id="pas-moi">Changer d’élève</button></div>' : '') + (S.enRattrapage ? '<div class="ratt-etiquette">Rattrapage · ne compte pas dans le score</div>' : '') + (S.t.exp && S.t.exp.type !== 'boss' && S.i === 0 && S.evtTxt ? (bulleComp(S.t.exp.niv, esc(S.evtTxt)) || '<div class="exp-evt">' + esc(S.evtTxt) + '</div>') : '') + '<div class="consigne-ligne"><div class="consigne">' + esc(S.q.consigne || t.consigne) + (avecEtoiles(t) ? ' <span aria-hidden="true">' + stars(lvl) + '</span>' : '') + '</div>' + (aideDispo() ? '<button class="aide-btn" id="aide" type="button"><span aria-hidden="true">💡</span> Aide</button>' : '') + '</div>' +
      '<div class="enonce">' + S.q.enonce + '</div>' +
      '<div class="answer" id="ans"><span class="pre">' + esc(S.q.prefixe != null ? S.q.prefixe : estChoix() ? '' : (t.prefixe || '= ')) + '</span><span class="box" id="box"></span>' + (S.q.suffixe ? '<span class="suf">' + esc(S.q.suffixe) + '</span>' : '') + '</div></section>' +
      '<p class="hint" id="hint"></p>' +
      '<div id="zone">' + pad + '</div></div>';
    afficherSaisie();
    if (estChoix()) afficherChoix();
    if (S.fin) lancerMinuteur();
    app.querySelector('.pad').addEventListener('click', (e) => {
      const c = e.target.closest('[data-c]');
      if (c) return choisir(+c.dataset.c);
      const b = e.target.closest('[data-k]'); if (b) touche(b.dataset.k);
    });
    app.querySelector('#quit').onclick = demanderQuitter;
    const pouce = app.querySelector('#pouce');
    if (pouce) pouce.onclick = () => { // une fois par mission : la règle utile, dite par le compagnon
      if (S.repondu) return; S.pouceUtilise = true; pouce.remove();
      app.querySelector('.sheet').insertAdjacentHTML('beforeend', '<div class="exp-pouce">' + (bulleComp(S.t.exp.niv, 'te donne un coup de pouce : ' + S.q.correction.texte) || '<p><b>Coup de pouce :</b> ' + S.q.correction.texte + '</p>') + '</div>');
    };
    const aideB = app.querySelector('#aide'); if (aideB) aideB.onclick = () => { if (!S.repondu) S.aideQ = true; ouvrirCours(false); };
    const pasMoi = app.querySelector('#pas-moi');
    if (pasMoi) pasMoi.onclick = () => { S = null; stopKeys(); store.del('moi'); store.del('niveau'); location.hash = ''; vuePortail(); };
    if (S.coursAFaire) { S.coursAFaire = false; S.coursMontre = true; ouvrirCours(true); }
    stopKeys();
    keyHandler = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select')) return;
      const map = { Backspace: 'del', Delete: 'del', Enter: 'ok', '-': '-', '−': '-', '/': '/', ',': ',', '.': ',', '+': '+', '²': '²', '³': '³', '(': '(', ')': ')' };
      let v = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
      if (!v && estExpr() && S.q.lettres.includes(e.key.toLowerCase())) v = e.key.toLowerCase();
      if (!v && estDuree() && /^[hms]$/i.test(e.key)) v = e.key.toLowerCase();
      if (!v && estChoix() && /^[a-z]$/i.test(e.key)) v = e.key;
      if (!v) return;
      e.preventDefault();
      if (document.querySelector('.cours-pop')) return;
      if (S.repondu) { if (v === 'ok') { const nx = app.querySelector('#next'); if (nx) nx.click(); else suivante(); } return; }
      if (estChoix()) {
        // 1, 2, 3… choisissent la 1re, 2e, 3e option ; une lettre (A, B, C, O pour Oui, N pour Non) choisit l'option qui commence par elle
        const opts = S.q.etapes[S.etape].options, txt = (o) => o.replace(/<[^>]+>/g, '').trim().toUpperCase();
        let i = /^[1-9]$/.test(v) ? +v - 1 : -1;
        if (i < 0 && e.key.length === 1) i = opts.findIndex((o) => txt(o).startsWith(e.key.toUpperCase()));
        if (i >= 0 && i < opts.length) choisir(i);
        return;
      }
      touche(v);
    };
    document.addEventListener('keydown', keyHandler);
    sauver();
  }

  function touche(v) {
    if (S.repondu) return;
    const s = S.saisie, last = s.slice(-1);
    app.querySelector('#hint').textContent = '';
    if (v === 'ok') return valider();
    if (v === 'del') S.saisie = s.slice(0, -1);
    else if (estDuree()) {
      const u = S.q.unites || ['h', 'min'], ordre = 'hms';
      if (/[0-9]/.test(v)) {
        const bloc = (s.match(/(\d*)$/) || ['', ''])[1];
        if (bloc.length >= 5 || (s.endsWith('s'))) return;
      } else if (/[hms]/.test(v)) {
        if (!u.includes(UNITES[v]) || !/[0-9]$/.test(s)) return;
        const deja = s.replace(/[0-9]/g, '');
        if (deja.includes(v) || (deja && ordre.indexOf(v) < ordre.indexOf(deja.slice(-1)))) return;
      } else return;
      S.saisie = s + v;
    } else if (estExpr()) {
      const estOp = (c) => c === '+' || c === '-';
      const prof = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
      if (s.length >= 40) return;
      if (/[0-9]/.test(v)) { if (/[a-z²³]/.test(last)) return; }
      else if (/[a-z]/.test(v)) { if (!S.q.lettres.includes(v)) return; }
      else if (v === '(') { if (!S.q.facto || prof > 0) return; }
      else if (v === ')') { if (prof !== 1 || estOp(last) || last === '(') return; }
      else if (v === '+') { if (s === '' || estOp(last) || last === '(') return; }
      else if (v === '-') { if (estOp(last)) return; }
      else if (v === '²' || v === '³') { if (!/[a-z]/.test(last)) return; }
      else return;
      S.saisie = s + v;
    } else {
      const keys = S.q.clavier != null ? S.q.clavier : (S.t.clavier || '');
      if (!/[0-9]/.test(v) && !keys.includes(v)) return;
      if (s.length >= 9) return;
      if (v === '-') { if (s === '') S.saisie = '-'; else if (s.endsWith('/') && !s.includes('/-')) S.saisie = s + '-'; else return; }
      else if (v === '/') { if (/\d$/.test(s) && !s.includes('/') && !s.includes(',')) S.saisie = s + '/'; else return; }
      else if (v === ',') { if (s.includes(',') || s.includes('/')) return; S.saisie = (s === '' || s === '-') ? s + '0,' : s + ','; }
      else S.saisie = s + v;
    }
    afficherSaisie();
  }

  function rendNombre(s) { return s.replace(/-/g, M); }
  function rendExpr(s) {
    let h = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (/[a-z]/.test(c)) h += '<i>' + c + '</i>';
      else if (SUP[c]) h += '<sup>' + SUP[c] + '</sup>';
      else if (c === '+') h += ' + ';
      else if (c === '-') h += (i === 0 || s[i - 1] === '(') ? M : ' ' + M + ' ';
      else h += c;
    }
    return h;
  }
  function afficherSaisie() {
    const box = app.querySelector('#box');
    const s = S.saisie;
    let html;
    if (estChoix()) html = S.choixFaits.map((i, k) => S.q.etapes[k].options[i]).join(' · ');
    else if (estDuree()) html = s.replace(/(\d+)([hms])/g, (_, n, u) => n + '<span class="u">' + UNITES[u] + '</span> ').trim();
    else if (estExpr()) html = rendExpr(s);
    else if (s.includes('/')) {
      const [a, b] = s.split('/');
      html = '<span class="frac"><span>' + esc(rendNombre(a)) + '</span><span>' + (b ? esc(rendNombre(b)) : '<span class="ph">□</span>') + '</span></span>';
    } else html = esc(rendNombre(s));
    box.innerHTML = '<span class="saisie">' + html + '</span>' + (S.repondu ? '' : '<span class="caret" aria-hidden="true"></span>');
  }

  function lire(s) {
    if (/^-?\d+(,\d+)?$/.test(s)) {
      const [ent, dec = ''] = s.split(',');
      const d = Math.pow(10, dec.length);
      const neg = ent.startsWith('-');
      const n = Math.abs(parseInt(ent, 10)) * d + (dec ? parseInt(dec, 10) : 0);
      return { q: Q(neg ? -n : n, d), brut: { n: neg ? -n : n, d, frac: false } };
    }
    const m = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) { const n = +m[1], d = +m[2]; if (d === 0) return { zero: true }; return { q: Q(n, d), brut: { n, d, frac: true } }; }
    return null;
  }

  // Lit une expression littérale tapée par l'élève : { map, pasReduit } ou null si incomplète.
  function lireExpr(s) {
    if (s === '0') return { map: {}, pasReduit: false };
    if (/[+-]$/.test(s)) return null;
    const termes = s.match(/[+-]?[^+-]+/g);
    if (!termes || termes.join('') !== s) return null;
    const map = {}, vus = new Set();
    let pasReduit = false;
    for (const tm of termes) {
      const signe = tm[0] === '-' ? -1 : 1;
      const corps = tm.replace(/^[+-]/, '');
      const mm = corps.match(/^(\d*)((?:[a-z][²³]?)*)$/);
      if (!mm || !corps) return null;
      const [, chiffres, lettres] = mm;
      if (!chiffres && !lettres) return null;
      const c = chiffres ? parseInt(chiffres, 10) : 1;
      if (chiffres === '1' && lettres) pasReduit = true;
      if (c === 0) pasReduit = true;
      const m = {};
      (lettres.match(/[a-z][²³]?/g) || []).forEach((x) => { const l = x[0], e = x[1] ? +SUP[x[1]] : 1; if (m[l]) pasReduit = true; m[l] = (m[l] || 0) + e; });
      const k = cle(m);
      if (vus.has(k)) pasReduit = true;
      vus.add(k);
      map[k] = (map[k] || 0) + signe * c;
    }
    Object.keys(map).forEach((k) => { if (map[k] === 0) delete map[k]; });
    return { map, pasReduit };
  }
  // Forme factorisée : signe, monôme facteur, puis des parenthèses. { map, produit, incomplet, pasReduit } ou null.
  const versM = (k) => { const m = {}; k.replace(/([a-z])(\d+)/g, (_, l, e) => { m[l] = +e; }); return m; };
  function mulMaps(a, b) {
    const r = {};
    for (const ka in a) for (const kb in b) {
      const ma = versM(ka), mb = versM(kb);
      for (const l in mb) ma[l] = (ma[l] || 0) + mb[l];
      const k = cle(ma); r[k] = (r[k] || 0) + a[ka] * b[kb];
    }
    Object.keys(r).forEach((k) => { if (r[k] === 0) delete r[k]; });
    return r;
  }
  function lireFacto(s) {
    if (!s.includes('(')) { const r = lireExpr(s); return r && { map: r.map, produit: false, pasReduit: r.pasReduit }; }
    if ((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length) return null;
    let i = 0, signe = 1, dehors = '', pasReduit = false, incomplet = false;
    const groupes = [];
    if (s[0] === '-') { signe = -1; i = 1; }
    while (i < s.length) {
      const c = s[i];
      if (c === '(') {
        const j = s.indexOf(')', i), g = lireExpr(s.slice(i + 1, j));
        if (!g) return null;
        groupes.push(g); i = j + 1;
      } else if (c === '+' || c === '-') return { map: null, sommeDeProduits: true };
      else { dehors += c; i++; }
    }
    const mm = dehors.match(/^(\d*)((?:[a-z][²³]?)*)$/);
    if (!mm) return { map: null, sommeDeProduits: true };
    const m = {};
    (mm[2].match(/[a-z][²³]?/g) || []).forEach((x) => { if (m[x[0]]) pasReduit = true; m[x[0]] = (m[x[0]] || 0) + (x[1] ? +SUP[x[1]] : 1); });
    if (mm[1] === '1' && mm[2]) pasReduit = true;
    let map = { [cle(m)]: signe * (mm[1] ? parseInt(mm[1], 10) : 1) };
    groupes.forEach((g) => {
      map = mulMaps(map, g.map);
      if (g.pasReduit) pasReduit = true;
      const ks = Object.keys(g.map);
      if (ks.length < 2) { pasReduit = true; return; }
      if (ks.map((k) => Math.abs(g.map[k])).reduce(gcd) > 1) incomplet = true;
      const communes = ks.map(versM).reduce((a, b) => { const r = {}; for (const l in a) if (b[l]) r[l] = Math.min(a[l], b[l]); return r; });
      if (Object.keys(communes).length) incomplet = true;
    });
    const nonTrivial = mm[1] && mm[1] !== '1' || mm[2];
    return { map, produit: groupes.length >= 2 || (groupes.length === 1 && !!nonTrivial), incomplet, pasReduit };
  }
  const memeMap = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every((k) => a[k] === b[k]); };
  const reponseHTML = (q) => (q.type === 'expr' ? q.reponseHTML
    : q.type === 'choix' ? q.etapes.map((e) => e.options[e.reponse]).join(' · ')
      : q.type === 'duree' ? fmtDureeQ(q.reponse, q.unites)
        : q.decimal ? String(q.reponse.n / q.reponse.d).replace('.', ',').replace('-', M) + (q.suffixe ? ' ' + esc(q.suffixe) : '') : fracQ(q.reponse));

  // Questions à choix : une ou plusieurs étapes (ex. « rectangle ? » puis « en quel point ? »).
  // On passe à l'étape suivante seulement si la réponse est juste.
  function afficherChoix() {
    const st = S.q.etapes[S.etape];
    app.querySelector('#choix').innerHTML = (st.texte ? '<p class="choix-q">' + st.texte + '</p>' : '') +
      '<div class="choix-grid n' + Math.min(st.options.length, 4) + (st.options.some((o) => o.replace(/<[^>]+>/g, '').length > 6) ? ' long' : '') + '">' + st.options.map((o, i) => '<button class="key opt" data-c="' + i + '">' + o + '</button>').join('') + '</div>';
  }
  function choisir(i) {
    if (S.repondu) return;
    S.choixFaits.push(i);
    const st = S.q.etapes[S.etape];
    if (i === st.reponse && S.etape + 1 < S.q.etapes.length) { S.etape++; afficherSaisie(); afficherChoix(); return; }
    valider();
  }

  function valider() {
    const hint = app.querySelector('#hint');
    if (!estChoix() && (!S.saisie || S.saisie === '-')) { hint.textContent = 'Écris ta réponse avec le clavier.'; secouer(); return; }
    let egal, pasSimplifie = false, conseil = '';
    let msgPresque = 'Ton expression est bien égale au résultat, mais elle n’est pas réduite au maximum. On attendait <strong>' + reponseHTML(S.q) + '</strong>.';
    if (estChoix()) {
      egal = S.choixFaits.length === S.q.etapes.length && S.choixFaits.every((i, k) => i === S.q.etapes[k].reponse);
    } else if (estDuree()) {
      const m = S.saisie.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
      if (!m || /\d$/.test(S.saisie)) { hint.textContent = 'Ajoute l’unité après chaque nombre (h, min ou s).'; secouer(); return; }
      const h = +(m[1] || 0), mi = +(m[2] || 0), se = +(m[3] || 0), u = S.q.unites || ['h', 'min'];
      egal = h * 3600 + mi * 60 + se === S.q.reponse;
      if (egal && ((u.includes('h') && mi >= 60) || (u.includes('min') && se >= 60))) {
        pasSimplifie = true;
        msgPresque = 'Ta durée est juste, mais il faut convertir : 60 min = 1 h et 60 s = 1 min. On attendait <strong>' + reponseHTML(S.q) + '</strong>.';
      }
    } else if (estExpr() && S.q.facto) {
      const r = lireFacto(S.saisie);
      if (!r) { hint.textContent = 'Ta réponse est incomplète : vérifie les parenthèses.'; secouer(); return; }
      egal = !!r.map && memeMap(r.map, S.q.reponse);
      if (egal && !r.produit) { pasSimplifie = true; msgPresque = 'Ton expression est bien égale, mais ce n’est pas un produit : elle n’est pas factorisée. On attendait <strong>' + reponseHTML(S.q) + '</strong>.'; }
      else if (egal && r.incomplet) { pasSimplifie = true; msgPresque = 'C’est bien un produit égal à l’expression, mais on peut encore mettre un facteur en évidence dans une parenthèse. On attendait <strong>' + reponseHTML(S.q) + '</strong>.'; }
      else if (egal && r.pasReduit) pasSimplifie = true;
    } else if (estExpr()) {
      const r = lireExpr(S.saisie);
      if (!r) { hint.textContent = 'Ta réponse est incomplète.'; secouer(); return; }
      egal = memeMap(r.map, S.q.reponse);
      pasSimplifie = egal && r.pasReduit;
    } else {
      const r = lire(S.saisie);
      if (!r) { hint.textContent = 'Ta réponse est incomplète.'; secouer(); return; }
      if (r.zero) { hint.textContent = 'Le dénominateur ne peut pas être 0.'; secouer(); return; }
      if (S.q.fraction && !r.brut.frac) { hint.textContent = 'Écris le rapport sous forme de fraction (par exemple 3/5).'; secouer(); return; }
      const att = S.q.reponse;
      egal = r.q.n === att.n && r.q.d === att.d;
      const nonIrr = r.brut.frac && (gcd(r.brut.n, r.brut.d) !== 1 || Math.abs(r.brut.d) === 1); // le signe − est accepté au numérateur comme au dénominateur
      const mode = S.q.irreductible != null ? S.q.irreductible : S.t.irreductible;
      if (egal && nonIrr && mode === true) pasSimplifie = true;
      if (egal && nonIrr && mode === 'conseil') conseil = 'Tu pouvais simplifier : ' + fracQ(r.brut.d < 0 ? { n: -r.brut.n, d: -r.brut.d } : r.brut) + ' = ' + fracQ(att) + '.';
    }
    const juste = egal && !pasSimplifie;
    S.repondu = true;
    const ratt = S.enRattrapage;
    if (ratt) { S.ratt.n++; if (juste) S.ratt.ok++; S.hist[S.hist.length - 1].ratt = juste; }
    else {
      if (juste) { S.score++; S.serie++; S.meilleureSerie = Math.max(S.meilleureSerie, S.serie); } else S.serie = 0;
      S.hist.push({ enonce: S.q.enonce, att: reponseHTML(S.q), juste, ex: S.q.ex, aide: !!S.aideQ }); S.aideQ = false;
      noterErreur(S.q, S.t, S.lvl, juste); noterTable(S.q, juste);
      S.erreursSuite = juste ? 0 : (S.erreursSuite || 0) + 1;
      if (S.erreursSuite >= 2 && !S.coursMontre && aideDispo()) S.coursAFaire = true; // rappel affiché avant la question suivante
    }
    sauver();
    afficherSaisie();
    app.querySelector('#ans').classList.add(juste ? 'ok' : 'ko');
    app.querySelector('.score').textContent = '✓ ' + S.score;
    if (!ratt) app.querySelector('.track i').style.width = ((S.i + 1) / S.n * 100) + '%';

    if (S.t.exp && !ratt) apresReponseExp(juste);
    const der = S.i + 1 >= S.n, proposeRatt = !juste && !ratt && S.t.rattrapage;
    const bravo = ['Exact !', 'Bravo !', 'Bien joué !', 'Parfait !', 'Juste !'];
    const bouton = proposeRatt
      ? '<div class="btn-row"><button class="btn btn-primary" id="next">Rattrapage : une question du même type</button><button class="btn btn-ghost" id="passer">Passer</button></div>'
      : '<button class="btn btn-primary" id="next">' + (der ? 'Voir mon résultat' : 'Question suivante') + '</button>';
    let html;
    if (juste) {
      html = '<div class="fb ok" role="status"><h2>' + (ratt ? 'Bien rattrapé !' : bravo[Math.floor(Math.random() * bravo.length)]) + '</h2>' +
        (conseil ? '<p>' + conseil + '</p>' : '') +
        (S.serie >= 3 ? '<p>' + S.serie + ' bonnes réponses d’affilée.</p>' : '') + bouton + '</div>';
    } else {
      const corr = S.q.correction;
      if (!estExpr()) msgPresque = 'Ta fraction est bien égale au résultat, mais elle n’est pas simplifiée au maximum.';
      html = '<div class="fb ko" role="status"><h2>' + (pasSimplifie ? 'Presque !' : 'Pas tout à fait.') + '</h2>' +
        '<p>' + (pasSimplifie ? msgPresque : 'La bonne réponse est <strong class="rep">' + reponseHTML(S.q) + '</strong>.') + '</p>' +
        '<div class="corr"><div class="t">' + (corr.texte || '') + '</div><ol>' +
        corr.lignes.map((l) => '<li><span class="m">' + l.m + '</span>' + (l.c ? '<span class="c">' + esc(l.c) + '</span>' : '') + '</li>').join('') +
        '</ol></div>' + bouton + '</div>';
    }
    app.querySelector('#zone').innerHTML = html;
    if (S.expMsg) app.querySelector('.fb h2').insertAdjacentHTML('afterend', (!juste && bulleComp(S.t.exp.niv, esc(S.expMsg + ' ' + auHasard(ENCOURAGE)), 'triste')) || '<p class="exp-msg">' + esc(S.expMsg) + '</p>');
    app.querySelector('#hint').textContent = '';
    const nx = app.querySelector('#next');
    nx.onclick = proposeRatt ? rattrapage : suivante;
    const ps = app.querySelector('#passer'); if (ps) ps.onclick = suivante;
    nx.focus({ preventScroll: true });
  }

  function secouer() { const a = app.querySelector('#ans'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }

  // Rattrapage (automatismes) : une question du même type (q.cat), qui ne compte pas dans le score
  function rattrapage() {
    const cat = S.q.cat, gens = [S.t.niveaux[S.lvl - 1]].concat(S.t.niveaux.filter((lv, i) => i !== S.lvl - 1)); // « Tout mélangé » : on cherche aussi dans chaque partie
    let q = null;
    for (const gen of gens) for (let k = 0; k < 80 && !q; k++) { const c = gen.gen(); if (c.cat === cat && c.enonce !== S.q.enonce) q = c; }
    if (!q) return suivante();
    S.enRattrapage = true;
    poser(q);
  }

  function suivante() {
    S.enRattrapage = false;
    S.i++;
    if (S.i >= S.n) bilan(); else poser();
  }

  function demanderQuitter() {
    const z = app.querySelector('#quitzone');
    if (z.innerHTML) { z.innerHTML = ''; return; }
    z.innerHTML = '<div class="quitbar"><span>Ta série est enregistrée sur cet appareil : tu pourras la reprendre plus tard à la question ' + questionEnCours(S) + '.</span>' +
      '<span class="btn-row"><button class="btn" id="q-non">Continuer</button>' + (S.t.sansPause ? '' : '<button class="btn btn-primary" id="q-pause">Faire une pause</button>') + '<button class="btn btn-ghost" id="q-stop">Abandonner la série</button></span></div>';
    if (S.t.sansPause) z.querySelector('.quitbar span').textContent = S.t.exp ? 'Si tu quittes maintenant, ' + (S.t.exp.type === 'boss' ? 'ce combat' : 'cette mission') + ' ne sera pas comptée' + (S.t.exp.type === 'boss' ? '' : '') + '.' : 'Épreuve chronométrée : elle ne peut pas être mise en pause. Si tu abandonnes, elle ne sera pas comptée.';
    const sortir = () => { const t = S.t; S = null; stopKeys(); arreterMinuteur(); if (t.id === 'chrono') { location.hash = ''; vuePortail(); } else if (t.bb) { if (location.hash === '#brevet-blanc') vueBrevetBlanc(); else location.hash = 'brevet-blanc'; } else if (t.exp) { const h = t.exp.region === 'tour' ? '#exp' : '#exp-' + t.exp.region; if (location.hash === h) { if (t.exp.region === 'tour') vueCarteExp(); else vueRegionExp(t.exp.region); } else location.hash = h; } else vueTheme(t); };
    z.querySelector('#q-non').onclick = () => { z.innerHTML = ''; };
    const qp = z.querySelector('#q-pause'); if (qp) qp.onclick = () => { sauver(); sortir(); };
    z.querySelector('#q-stop').onclick = () => { effacer(S.t); sortir(); };
  }

  /* ---------- Bilan de fin de série ---------- */
  function bilan() {
    stopKeys(); arreterMinuteur();
    if (S.t.exp) return bilanExp();
    const { t, lvl, score, n } = S;
    effacer(t);
    const reussie = score >= Math.ceil(0.8 * n);
    const moiB = getMoi(), gain = xpSerie(score, n);
    let xpTxt = '';
    if (moiB) {
      const p0 = getProfil(moiB), auj = jourLocal(), hier = jourLocal(new Date(Date.now() - 864e5));
      const p1 = { xp: p0.xp + gain, jours: p0.d === auj ? p0.jours || 1 : p0.d === hier ? (p0.jours || 0) + 1 : 1, d: auj, sem: Object.assign({}, p0.sem) };
      const semValidee = compterSemaine(p1.sem, Date.now());
      store.set('xp:' + cleMoi(moiB), p1); finSerieSync();
      const r0 = rangDe(p0.xp), r1 = rangDe(p1.xp);
      xpTxt = '<div class="card gain-xp' + (r1 > r0 ? ' monte' : '') + '"><strong>+' + gain + ' XP</strong>' +
        (r1 > r0 ? '<span>Nouveau niveau ' + (r1 + 1) + ' : <b>' + esc(RANGS[r1].nom) + '</b> ! Ton avatar gagne un côté.</span><span class="anecdote">' + esc(RANGS[r1].txt) + '</span>'
          : '<span>' + p1.xp + ' XP au total · niveau ' + (r1 + 1) + ' : ' + esc(RANGS[r1].nom) + '</span>') +
        (semValidee ? '<span class="sem-ok">📅 Semaine validée ! (' + SERIES_SEMAINE + ' séries cette semaine)</span>' : '') +
 '</div>';
    }
    const duree = (Date.now() - S.debut) / 1000;
    if (t.id !== 'chrono') { const best = getBest(t.id, lvl); if (!best || score > best.s) setBest(t.id, lvl, { s: score, t: n }); }
    noterDevoirs(t.id, lvl, score, n);
    if (reussie) xpTxt += jdMessage(jdCredit(t.id));
    xpTxt += htmlFinSerie(score >= Math.ceil(0.6 * n));
    const bonusBB = donnerBonusBB();
    if (bonusBB) xpTxt += '<div class="card gain-xp monte bb-bonus-gain"><strong>+' + BB.bonus.xp + ' XP</strong><span>Bonus révisions : tu as validé les 6 étapes du planning du brevet blanc. Bravo !</span></div>';
    if (S.tempsEcoule) for (let k = S.hist.length; k < n; k++) S.hist.push({ enonce: S.liste[k].enonce, att: reponseHTML(S.liste[k]), juste: false, ex: S.liste[k].ex, nonTraitee: true });
    const p = score / n;
    const titre = p >= 0.9 ? 'Excellent !' : p >= 0.7 ? 'Très bien !' : p >= 0.5 ? 'C’est en bonne voie.' : 'Continue à t’entraîner, ça va venir.';
    const moi = getMoi() || { prenom: '?', classe: '?' };
    const res = {
      id: uid(), date: new Date().toISOString(), prenom: moi.prenom, classe: moi.classe,
      themeId: t.id, theme: t.titre, niveau: lvl, niveauNom: t.niveaux[lvl - 1].nom,
      score, total: n, duree: Math.round(duree),
      detail: t.id === 'chrono' ? '' : S.hist.map((h, i) => 'Q' + (i + 1) + (h.juste ? ' ok' : ' faux') + (h.aide ? ' aide' : '') + (h.ratt == null ? '' : h.ratt ? ' ratt ok' : ' ratt faux')).join(' ')
    };
    // Révisions du brevet (séries ★, ★★, ★★★) : refaire la même série, ou passer à la suivante
    let bbSuiv = null;
    if (t.bb && !t.sujet) {
      const mB = /^bb-e-(.+)-(\d)$/.exec(t.id);
      if (mB) { const k = +mB[2], tn = themeParId('bb-e-' + mB[1] + '-' + (k + 1)); bbSuiv = { etoiles: '★'.repeat(k), txt: tn ? 'Passer à la série ' + '★'.repeat(k + 1) : 'Retour au brevet blanc', t: tn, l: 1 };
        if (!tn) { // dernière série (★★★) : si les 3 niveaux sont réussis, on propose de valider le chapitre (8/10 à la série finale)
          const et = BB && BB.etapes.find((e) => e.etoiles.some((x) => x.id === t.id));
          if (et && et.etoiles.every(etoileOk)) Object.assign(bbSuiv, { txt: 'Valider le chapitre', t: themeParId(et.serie), valider: true });
          else if (p >= 0.6) bbSuiv.manque = et ? et.etoiles.filter((x) => !etoileOk(x)).map((x) => '★'.repeat(x.k)).join(' et ') : '';
        } }
      else if (t.niveaux.length > 1) bbSuiv = { etoiles: 'de ce niveau', txt: t.niveaux[lvl] ? 'Passer au niveau suivant' : 'Retour au brevet blanc', t: t.niveaux[lvl] ? t : null, l: lvl + 1 };
    }
    const recap = S.hist.map((h, i) => '<li><span class="n">' + (i + 1) + '.</span><span>' + h.enonce + '</span><span class="' + (h.juste ? 'ok">✓' : 'ko">✗ ' + (h.nonTraitee ? '(non traitée) ' : '') + h.att) + '</span></li>').join('');
    app.innerHTML =
      '<div class="wrap"><div class="end">' +
      '<span class="eyebrow">' + esc(t.titre) + ' · ' + (avecEtoiles(t) ? stars(lvl) + ' ' : '') + esc(t.niveaux[lvl - 1].nom) + '</span>' +
      (S.tempsEcoule ? '<p class="bb-fin-temps">⏱ Temps écoulé : les questions non traitées comptent comme fausses.</p>' : '') +
      '<div class="big">' + score + '<small>/' + n + '</small></div><h1>' + titre + '</h1>' + (t.noteSur ? htmlNoteBB(t, S.hist, score, n) : '') +
      '<div class="stats"><div class="card stat"><b>' + fmtDuree(duree) + '</b><span>Temps</span></div><div class="card stat"><b>' + S.meilleureSerie + '</b><span>Meilleure série</span></div></div>' +
      xpTxt + (S.ratt && S.ratt.n ? '<p class="ratt-bilan">Rattrapages : ' + S.ratt.ok + ' réussi' + (S.ratt.ok > 1 ? 's' : '') + ' sur ' + S.ratt.n + '</p>' : '') +
      '<p class="send" id="send">' + (C.urlScript ? 'Envoi du résultat à ton professeur…' : 'Mode démonstration : le résultat n’est pas envoyé.') + '</p>' +
      (t.bb ? '' : carteExpBilan()) +
      (bbSuiv && bbSuiv.valider ? '<p class="bb-fin-conseil">' + (p < 0.6 ? 'Moins de 6/10 : refais une série ★★★ pour bien t’entraîner.' : '🎉 Les 3 niveaux sont réussis ! Valide maintenant le chapitre : il faut au moins 8/10 à la série finale.') + '</p>' +
        '<div class="btn-row"><button class="btn' + (p < 0.6 ? ' btn-primary' : '') + '" id="again">Refaire une série ' + bbSuiv.etoiles + '</button></div>' +
        '<div class="btn-row"><button class="btn bb-valider' + (p < 0.6 ? '' : ' btn-primary') + '" id="bb-suiv">✔ Valider le chapitre</button>' :
      bbSuiv ? '<p class="bb-fin-conseil">' + (p < 0.6 ? 'Moins de 6/10 : refais une série de même niveau avant de passer à la suivante.' : bbSuiv.manque ? 'Bravo ! Pour valider le chapitre, réussis aussi la série ' + bbSuiv.manque + '.' : 'Au moins 6/10 : tu peux passer à la série suivante, ou refaire celle-ci pour progresser encore.') + '</p>' +
        '<div class="btn-row"><button class="btn' + (p < 0.6 ? ' btn-primary' : '') + '" id="again">Refaire une série ' + bbSuiv.etoiles + '</button>' +
        (bbSuiv.t ? '<button class="btn' + (p < 0.6 ? '' : ' btn-primary') + '" id="bb-suiv">' + esc(bbSuiv.txt) + '</button>' : '') :
      '<div class="btn-row">' +
      (p >= 0.8 && lvl < 3 && t.niveaux[lvl] ? '<button class="btn btn-primary" id="up">Passer au niveau ' + '★'.repeat(lvl + 1) + '</button>' : '') +
      '<button class="btn ' + (p >= 0.8 && lvl < 3 && t.niveaux[lvl] ? '' : 'btn-primary') + '" id="again">' + (t.sujet ? 'Nouveau sujet' : 'Nouvelle série') + '</button>') +
      (t.bb ? '<a class="btn" href="#brevet-blanc" id="bb-retour">Retour au brevet blanc</a>' : '<a class="btn" href="#dom-' + domaineDe(t).id + '">Autres exerciseurs</a>') + '</div>' +
      '<details class="card recap"><summary>Revoir mes réponses</summary><ol>' + recap + '</ol></details>' +
      '</div></div>';
    if (reussie) pluie();
    app.querySelector('#again').onclick = () => demarrer(t, lvl);
    const rb = app.querySelector('#bb-retour');
    if (rb) rb.onclick = (e) => { if (location.hash === '#brevet-blanc') { e.preventDefault(); vueBrevetBlanc(); } };
    const up = app.querySelector('#up');
    if (up) up.onclick = () => demarrer(t, lvl + 1);
    const bs = app.querySelector('#bb-suiv');
    if (bs) bs.onclick = () => { if (bbSuiv.t) { const e = bbSuiv.t.sansPause ? null : lireEnCours(bbSuiv.t); if (e && bbSuiv.l === 1 && bbSuiv.t !== t) reprendre(bbSuiv.t, e); else demarrer(bbSuiv.t, bbSuiv.l); } else { location.hash = '#brevet-blanc'; vueBrevetBlanc(); } };
    if (C.urlScript) {
      const file = store.get('file', []);
      file.push(res);
      store.set('file', file);
      envoyer().then((etat) => {
        const el = document.getElementById('send');
        if (!el) return;
        if (etat === 'ok') { el.textContent = 'Résultat envoyé à ton professeur.'; el.className = 'send ok'; }
        else { el.textContent = 'Pas de connexion : ton résultat sera envoyé automatiquement la prochaine fois que tu ouvriras le site.'; el.className = 'send wait'; }
      });
    }
  }

  /* ---------- Pluie de symboles quand la série est réussie (8/10 ou plus) ---------- */
  function pluie() {
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { /* */ }
    const sym = ['π', '√', '∞', 'Σ', '∫', '×', '÷', '≈', 'Δ', 'θ', '½', '%'], col = DOMAINES.map((d) => d.c).concat('#ffb703');
    const z = document.createElement('div'); z.className = 'pluie'; z.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 28; i++) {
      const e = document.createElement('span'); e.textContent = sym[i % sym.length];
      e.style.cssText = 'left:' + (Math.random() * 96) + '%;color:' + col[i % col.length] + ';font-size:' + (20 + Math.random() * 22) + 'px;animation-delay:' + (Math.random() * 1.2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6) + 's';
      z.appendChild(e);
    }
    document.body.appendChild(z); setTimeout(() => z.remove(), 5200);
  }

  /* ---------- Envoi des résultats (avec file d'attente hors connexion) ---------- */
  let envoiEnCours = null;
  function envoyer() {
    if (!C.urlScript) return Promise.resolve('off');
    if (envoiEnCours) return envoiEnCours;
    envoiEnCours = (async () => {
      let file = store.get('file', []);
      const essayes = new Set();
      // on relit la file à chaque tour : ce qui est ajouté pendant l'envoi part aussi
      for (let r; (r = store.get('file', []).find((x) => !essayes.has(x.id)));) {
        essayes.add(r.id);
        try {
          const rep = await fetch(C.urlScript, { method: 'POST', body: JSON.stringify(r) });
          const j = await rep.json();
          if (j && j.ok) {
            file = store.get('file', []).filter((x) => x.id !== r.id); store.set('file', file); // relue après l'attente
            if (j.profil) appliquerProfil(r, j.profil, file);
          }
        } catch (e) { break; }
      }
      return store.get('file', []).length ? 'attente' : 'ok';
    })().finally(() => { envoiEnCours = null; });
    return envoiEnCours;
  }

  /* =====================================================================
     ESPACE PROFESSEUR
     ===================================================================== */
  let donneesProf = null, donneesJeu = [], consProf = { '6e': [], '5e': [], '4e': [], '3e': [] };
  function vueProf() {
    app.innerHTML = '<div class="wrap prof"><a class="btn btn-ghost back" href="#">← Portail élèves</a><h1>Espace professeur</h1>' +
      '<p class="lead">Résultats envoyés par les élèves à la fin de chaque série.</p><div id="pz"></div></div>';
    const pz = app.querySelector('#pz');
    if (!C.urlScript) {
      pz.innerHTML = '<div class="card panel"><h2>L’envoi des résultats n’est pas encore configuré</h2><p>Suivez l’étape 1 du fichier LISEZMOI.md : créez le tableur Google et son script, puis collez l’adresse obtenue dans <code>config.js</code> (ligne <code>urlScript</code>).</p></div>';
      return;
    }
    let cle = '';
    try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
    if (cle && donneesProf) return rendreProf(pz);
    if (cle) return chargerProf(pz, cle);
    formCle(pz);
  }

  function formCle(pz, erreur) {
    pz.innerHTML = '<form class="card panel" id="fk"><label class="field">Code professeur<input id="cle" type="password" autocomplete="current-password" required></label>' +
      (erreur ? '<p class="msg-err">' + esc(erreur) + '</p>' : '') +
      '<div class="btn-row"><button class="btn btn-primary">Afficher les résultats</button></div></form>';
    pz.querySelector('#fk').onsubmit = (e) => { e.preventDefault(); chargerProf(pz, pz.querySelector('#cle').value.trim()); };
    pz.querySelector('#cle').focus();
  }

  async function chargerProf(pz, cle) {
    pz.innerHTML = '<div class="card panel">Chargement des résultats…</div>';
    try {
      const rep = await fetch(C.urlScript + '?cle=' + encodeURIComponent(cle));
      const j = await rep.json();
      if (!j.ok) { try { sessionStorage.removeItem('gc:cle'); } catch (e) { /* */ } return formCle(pz, j.erreur === 'cle' ? 'Code incorrect.' : 'Erreur : ' + (j.erreur || 'inconnue')); }
      try { sessionStorage.setItem('gc:cle', cle); } catch (e) { /* */ }
      profRole = { admin: j.admin !== false, nom: j.nom || '', classes: j.classes || [] }; accesProf = j.acces || []; connexionsProf = j.connexions || []; profilsProf = j.profils || {}; devoirsProf = j.devoirs || [];
      if (!ongletChoisi) F.onglet = 'activite';
      if (!profRole.admin && (F.onglet === 'bord')) F.onglet = 'eleves';
      donneesProf = j.lignes.map((l) => Object.assign(l, { t: new Date(l.date).getTime(), cleEleve: (l.classe + '|' + l.prenom).toLowerCase() }));
      bonusProf = new Set(donneesProf.filter((l) => BB && l.themeId === BB.bonus.id).map((l) => l.cleEleve));
      donneesProf = donneesProf.filter((l) => !/^bonus-/.test(l.themeId)); // les bonus (brevet blanc, boss de l'expédition) ne sont pas de vraies séries
      consProf = { '6e': [], '5e': [], '4e': [], '3e': [], ...(j.conseils || {}) };
      donneesJeu = (j.jeu || []).map((l) => Object.assign(l, { t: new Date(l.date).getTime(), cleEleve: (l.classe + '|' + l.prenom).toLowerCase() }));
      rendreProf(pz);
    } catch (e) {
      formCle(pz, 'Impossible de joindre le tableur. Vérifiez la connexion et l’adresse urlScript dans config.js.');
    }
  }

  const F = { classe: '', theme: '', periode: '30', q: '', onglet: 'eleves' };
  let devoirsProf = [], profRole = { admin: true, nom: '', classes: [] }, accesProf = [], ongletChoisi = false, connexionsProf = [], profilsProf = {}, bonusProf = new Set();
  let flash = '';
  async function supprimerDistant(payload) {
    let cle = '';
    try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
    const rep = await fetch(C.urlScript, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'supprimer', cle }, payload)) });
    return rep.json();
  }
  function rendreProf(pz) {
    const d = donneesProf;
    const classes = [...new Set(d.map((l) => l.classe).concat(donneesJeu.map((l) => l.classe)))].sort();
    const themes = [...new Set(d.map((l) => l.themeId))].map((id) => ({ id, titre: nomTheme(id) }));
    const sel = (id, opts, val) => '<select id="' + id + '">' + opts.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === val ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>';
    pz.innerHTML =
      '<div class="card panel"><div class="filters">' +
      '<label class="field">Classe' + sel('f-classe', [['', 'Toutes']].concat(classes.map((c) => [c, c])), F.classe) + '</label>' +
      '<label class="field">Exerciseur' + sel('f-theme', [['', 'Tous']].concat(themes.map((t) => [t.id, t.titre])), F.theme) + '</label>' +
      '<label class="field">Période' + sel('f-periode', [['1', 'Aujourd’hui'], ['7', '7 derniers jours'], ['30', '30 derniers jours'], ['', 'Depuis le début']], F.periode) + '</label>' +
      '<label class="field">Élève<input id="f-q" placeholder="Rechercher un prénom" value="' + esc(F.q) + '"></label>' +
      '</div><div class="btn-row"><button class="btn" id="reload">Actualiser</button><button class="btn btn-ghost" id="logout">Se déconnecter</button></div></div>' +
      (profRole.admin
        ? '<details class="card panel cons-ed"><summary>Conseils du prof : l’ordre des exerciseurs conseillé aux élèves</summary><div id="cons-body"></div></details>' +
          '<details class="card panel cons-ed"><summary>Accès des collègues : consultation des résultats de leurs classes</summary><div id="acces-body"></div></details>'
        : '<p class="card panel bandeau-collegue">Accès de <strong>' + esc(profRole.nom || 'un collègue') + '</strong> · consultation des classes ' + profRole.classes.map(esc).join(', ') + '</p>') +
      '<div id="res"></div>';
    pz.closest('.prof').classList.toggle('lecture-seule', !profRole.admin);
    if (profRole.admin) { editeurConseils(pz.querySelector('#cons-body')); editeurAcces(pz.querySelector('#acces-body')); }
    const maj = () => {
      F.classe = pz.querySelector('#f-classe').value; F.theme = pz.querySelector('#f-theme').value;
      F.periode = pz.querySelector('#f-periode').value; F.q = pz.querySelector('#f-q').value.trim().toLowerCase();
      tableaux(pz.querySelector('#res'));
    };
    ['#f-classe', '#f-theme', '#f-periode'].forEach((s) => pz.querySelector(s).onchange = maj);
    pz.querySelector('#f-q').oninput = maj;
    pz.querySelector('#reload').onclick = () => { let c = ''; try { c = sessionStorage.getItem('gc:cle'); } catch (e) { /* */ } chargerProf(pz, c); };
    pz.querySelector('#logout').onclick = () => { try { sessionStorage.removeItem('gc:cle'); } catch (e) { /* */ } donneesProf = null; formCle(pz); };
    maj();
  }

  // Connexions d'un collègue : dernière connexion, nombre ce mois-ci, les dix dernières
  function htmlConnexions(nom) {
    const L = connexionsProf.filter((c) => c.n === nom).map((c) => new Date(c.t)).sort((a, b) => b - a);
    if (!nom) return '';
    if (!L.length) return '<p class="cnx">Pas encore de connexion.</p>';
    const f = (d) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ');
    const mois = L.filter((d) => d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear()).length;
    return '<details class="cnx"><summary>Dernière connexion : <b>' + f(L[0]) + '</b> · ' + mois + ' connexion' + (mois > 1 ? 's' : '') + ' ce mois-ci</summary><ul>' + L.slice(0, 10).map((d) => '<li>' + f(d) + '</li>').join('') + '</ul></details>';
  }
  /* Accès des collègues : nom, code, classes cochées (consultation seule) */
  function editeurAcces(el, msg) {
    const genCode = () => { const L = 'abcdefghjkmnpqrstuvwxyz', N = '23456789'; let c = ''; for (let i = 0; i < 6; i++) c += L[Math.floor(Math.random() * L.length)]; return c + N[Math.floor(Math.random() * N.length)] + N[Math.floor(Math.random() * N.length)]; };
    el.innerHTML = '<p class="lead">Chaque collègue voit seulement les classes cochées, sans rien pouvoir modifier ni supprimer. Donnez-lui son code ; changez-le ou supprimez-le à tout moment.</p>' +
      (accesProf.length ? '' : '<p class="aide-r">Aucun accès pour l’instant.</p>') +
      accesProf.map((a, i) => '<div class="acces-ligne"><label class="field">Nom<input data-nom="' + i + '" value="' + esc(a.nom) + '" placeholder="ex. M. Martin"></label>' +
        '<label class="field">Code<input data-code="' + i + '" value="' + esc(a.code) + '" autocomplete="off"></label>' +
        '<fieldset class="acces-classes"><legend>Classes</legend>' + C.classes.map((c) => '<label><input type="checkbox" data-cl="' + i + '" value="' + esc(c) + '"' + (a.classes.includes(c) ? ' checked' : '') + '>' + esc(c) + '</label>').join('') + '</fieldset>' +
        '<button class="btn btn-ghost danger" data-retirer="' + i + '">Supprimer cet accès</button>' + htmlConnexions(a.nom) + '</div>').join('') +
      '<div class="btn-row"><button class="btn" id="acces-ajout">Ajouter un collègue</button><button class="btn btn-primary" id="acces-ok">Enregistrer les accès</button></div>' +
      (msg ? '<p class="send ' + msg[0] + '">' + esc(msg[1]) + '</p>' : '');
    const relire = () => accesProf.forEach((a, i) => {
      a.nom = el.querySelector('[data-nom="' + i + '"]').value.trim(); a.code = el.querySelector('[data-code="' + i + '"]').value.trim();
      a.classes = [...el.querySelectorAll('[data-cl="' + i + '"]:checked')].map((x) => x.value);
    });
    el.querySelector('#acces-ajout').onclick = () => { relire(); accesProf.push({ nom: '', code: genCode(), classes: [] }); editeurAcces(el, ['wait', 'Nouvel accès : indiquez le nom et cochez les classes, puis enregistrez.']); };
    el.querySelectorAll('[data-retirer]').forEach((b) => b.onclick = () => { relire(); accesProf.splice(+b.dataset.retirer, 1); editeurAcces(el, ['wait', 'Accès retiré : enregistrez pour le supprimer vraiment.']); });
    el.querySelector('#acces-ok').onclick = async () => {
      relire();
      const court = accesProf.find((a) => a.code.length < 6);
      if (court) return editeurAcces(el, ['wait', 'Chaque code doit faire au moins 6 caractères.']);
      let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
      try {
        const j = await (await fetch(C.urlScript, { method: 'POST', body: JSON.stringify({ action: 'acces', cle, acces: accesProf }) })).json();
        if (j.ok) { const avant = accesProf.length; accesProf = j.acces; editeurAcces(el, ['ok', 'Accès enregistrés.' + (accesProf.length < avant ? ' Un code en double, trop court ou identique au vôtre a été ignoré.' : '')]); }
        else editeurAcces(el, ['wait', j.erreur === 'cle' ? 'Code refusé : reconnectez-vous.' : 'Erreur : ' + (j.erreur || 'inconnue') + '. Le script Google est-il à jour ?']);
      } catch (e) { editeurAcces(el, ['wait', 'Impossible de joindre le tableur.']); }
    };
  }

  // Barre de défilement horizontale au-dessus du tableau, synchronisée avec celle du bas
  function barreDuHaut(el) {
    const tw = el.querySelector('.tablewrap'), t = tw && tw.querySelector('table');
    if (!tw || !t) return;
    const haut = document.createElement('div'); haut.className = 'scroll-haut'; haut.innerHTML = '<div></div>';
    tw.parentNode.insertBefore(haut, tw);
    const maj = () => { haut.firstChild.style.width = t.scrollWidth + 'px'; haut.hidden = t.scrollWidth <= tw.clientWidth + 2; };
    let lock = false;
    haut.onscroll = () => { if (lock) return; lock = true; tw.scrollLeft = haut.scrollLeft; lock = false; };
    tw.onscroll = () => { if (lock) return; lock = true; haut.scrollLeft = tw.scrollLeft; lock = false; };
    maj(); setTimeout(maj, 50);
  }
  // Fiche d'un élève : progression, résumé par exerciseur, toutes ses séries (sans tenir compte des filtres)
  function ficheEleve(cle) {
    const L = donneesProf.filter((l) => l.cleEleve === cle).sort((a, b) => b.t - a.t);
    if (!L.length) return;
    const e0 = L[0], pf = profilsProf[cle], S0 = L.filter((l) => l.themeId !== 'chrono'), chrono = L.length - S0.length;
    const nomT = nomTheme;
    const dtf = (t) => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const parT = new Map(); S0.forEach((l) => { const k = l.themeId; const x = parT.get(k) || { n: 0, s: 0, tot: 0, best: {} }; x.n++; x.s += l.score; x.tot += l.total; const b = x.best[l.niveau]; if (!b || l.score / l.total > b.score / b.total) x.best[l.niveau] = l; parT.set(k, x); });
    const stars0 = (th, n) => { const t = themeParId(th); return t && t.parties ? esc((t.niveaux[n - 1] || {}).court || '') : '★'.repeat(n); };
    const z = document.createElement('div');
    z.className = 'cours-pop fiche-pop'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true');
    z.innerHTML = '<div class="card cours-boite fiche"><div class="fiche-tete"><h2>' + esc(e0.prenom) + ' <small>' + esc(e0.classe) + '</small></h2><button class="iconbtn" id="fiche-x" aria-label="Fermer">✕</button></div>' +
      '<p class="fiche-resume">' + (pf ? 'Niveau ' + (rangDe(pf[0]) + 1) + ' · ' + esc(RANGS[rangDe(pf[0])].nom) + ' · ' + pf[0] + ' XP · avatar ' + (pf[1] ? 'personnalisé' : 'non modifié') + '<br>' : '') +
        S0.length + ' série' + (S0.length > 1 ? 's' : '') + (S0.length ? ' · réussite ' + Math.round(S0.reduce((a, l) => a + l.score / l.total, 0) / S0.length * 100) + ' %' : '') + ' · « 5 minutes chrono » : ' + (chrono ? chrono + ' fois' : 'jamais') + ' · dernière activité ' + dtf(e0.t) + '</p>' +
      '<h3>Par exerciseur</h3><div class="tablewrap"><table><thead><tr><th>Exerciseur</th><th>Séries</th><th>Réussite</th><th>Meilleurs scores</th></tr></thead><tbody>' +
        [...parT.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, x]) => '<tr><td>' + esc(nomT(k)) + '</td><td class="num">' + x.n + '</td><td class="num">' + Math.round(x.s / x.tot * 100) + ' %</td><td>' +
          Object.keys(x.best).sort().map((n) => { const b = x.best[n]; return '<span class="pill ' + tone(b.score, b.total) + '">' + stars0(k, +n) + ' ' + b.score + '/' + b.total + '</span>'; }).join(' ') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<h3>Toutes ses séries</h3><div class="tablewrap fiche-series"><table><thead><tr><th>Date</th><th>Exerciseur</th><th>Niveau</th><th>Score</th><th>Durée</th></tr></thead><tbody>' +
        L.map((l) => '<tr><td class="num">' + dtf(l.t) + '</td><td>' + esc(nomT(l.themeId)) + '</td><td>' + (l.themeId === 'chrono' ? '' : stars0(l.themeId, l.niveau)) + '</td><td>' + (l.themeId === 'chrono' ? 'fait' : '<span class="pill ' + tone(l.score, l.total) + '">' + l.score + '/' + l.total + '</span>') + '</td><td class="num">' + fmtDuree(l.duree) + '</td></tr>').join('') + '</tbody></table></div></div>';
    document.body.appendChild(z);
    const fermer = () => { z.remove(); document.removeEventListener('keydown', echap, true); };
    const echap = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); fermer(); } };
    document.addEventListener('keydown', echap, true);
    z.querySelector('#fiche-x').onclick = fermer; z.addEventListener('click', (ev) => { if (ev.target === z) fermer(); });
    z.querySelector('#fiche-x').focus();
  }

  /* Tableau de bord (professeur principal) : toutes les données, indépendamment des filtres */
  function tableauDeBord() {
    const D = donneesProf, S0 = D.filter((l) => l.themeId !== 'chrono'), k = lundiDe();
    const semaines = []; { const d = new Date(k + 'T12:00:00'); for (let i = 9; i >= 0; i--) { const x = new Date(d); x.setDate(x.getDate() - 7 * i); semaines.push(ymd(x)); } }
    const parSem = semaines.map((w) => ({ w, eleves: new Set(), n: 0 }));
    D.forEach((l) => { const s1 = parSem.find((x) => x.w === lundiDe(l.t)); if (s1) { s1.eleves.add(l.cleEleve); s1.n++; } });
    const tous = new Set(D.map((l) => l.cleEleve)), actifs = parSem[parSem.length - 1].eleves.size;
    const moy = S0.length ? Math.round(S0.reduce((a, l) => a + l.score / l.total, 0) / S0.length * 100) : 0;
    const classes = [...new Set(D.map((l) => l.classe))].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
    const jj = (t) => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    const barres = (vals, coul, titre) => {
      const mx = Math.max(1, ...vals.map((v) => v.v)), W = 340, Hh = 150, bw = W / vals.length;
      return '<figure class="bord-graphe"><figcaption>' + titre + '</figcaption><svg viewBox="0 0 ' + W + ' ' + (Hh + 34) + '" role="img" aria-label="' + titre + '">' +
        '<line x1="0" y1="' + (Hh + 2) + '" x2="' + W + '" y2="' + (Hh + 2) + '" class="bord-axe"/>' +
        vals.map((v, i) => { const h = v.v ? Math.max(3, v.v / mx * (Hh - 18)) : 0, x = i * bw + bw * 0.18, y = Hh + 2 - h;
          return (h ? '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + coul + '"/><text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" class="bord-val">' + v.v + '</text>' : '') +
            '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (Hh + 20) + '" class="bord-lab">' + v.l + '</text>'; }).join('') + '</svg></figure>';
    };
    const lab = (w) => w.slice(8, 10) + '/' + w.slice(5, 7);
    const parClasse = classes.map((c) => {
      const Lc = D.filter((l) => l.classe === c), Sc = Lc.filter((l) => l.themeId !== 'chrono');
      return { c, util: new Set(Lc.map((l) => l.cleEleve)).size, act: new Set(Lc.filter((l) => lundiDe(l.t) === k).map((l) => l.cleEleve)).size, n: Sc.length,
        r: Sc.length ? Math.round(Sc.reduce((a, l) => a + l.score / l.total, 0) / Sc.length * 100) + ' %' : '–', der: Lc.length ? jj(Math.max(...Lc.map((l) => l.t))) : '–' };
    });
    const parTheme = new Map(); D.forEach((l) => parTheme.set(l.themeId, (parTheme.get(l.themeId) || 0) + 1));
    const plus = [...parTheme.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const nomT = nomTheme;
    // Quand les séries sont-elles faites ? « En classe » : du lundi au vendredi, de 8 h à 12 h ou de 14 h à 17 h
    const heureLoc = (t) => new Date(t), enClasse = (t) => { const d = heureLoc(t), j = d.getDay(), h = d.getHours() + d.getMinutes() / 60; return j >= 1 && j <= 5 && ((h >= 8 && h < 12) || (h >= 14 && h < 17)); };
    const SX = D.filter((l) => l.themeId !== 'chrono'), nClasse = SX.filter((l) => enClasse(l.t)).length, nHors = SX.length - nClasse;
    const parH = Array.from({ length: 16 }, (_, i) => ({ v: SX.filter((l) => heureLoc(l.t).getHours() === i + 7).length, l: (i + 7) + 'h' }));
    const JN = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], parJ = [1, 2, 3, 4, 5, 6, 0].map((j, i) => ({ v: SX.filter((l) => heureLoc(l.t).getDay() === j).length, l: JN[i] }));
    const horsEl = new Set(SX.filter((l) => !enClasse(l.t)).map((l) => l.cleEleve)), classeEl = new Set(SX.filter((l) => enClasse(l.t)).map((l) => l.cleEleve)), maisonSeuls = [...horsEl].filter((c) => !classeEl.has(c)).length;
    const pcH = SX.length ? Math.round(nHors / SX.length * 100) : 0;
    // le retour des élèves : reviennent-ils le lendemain, dans la semaine, dans le mois ?
    const jourN = (t) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, auj = jourN(Date.now());
    const joursEl = new Map(); D.forEach((l) => { const s1 = joursEl.get(l.cleEleve) || new Set(); s1.add(jourN(l.t)); joursEl.set(l.cleEleve, s1); });
    const retour = (nbJ, de) => { let el = 0, ok = 0; joursEl.forEach((js) => { const d0 = Math.min(...js); if (d0 + nbJ > auj) return; el++; if ([...js].some((j) => j >= d0 + de && j <= d0 + nbJ)) ok++; }); return { el, ok, pc: el ? Math.round(100 * ok / el) : null }; };
    const rJ1 = retour(1, 1), rS = retour(7, 1), rM = retour(30, 1);
    const fid = parSem.map((x, i) => ({ v: i && parSem[i - 1].eleves.size ? Math.round(100 * [...parSem[i - 1].eleves].filter((e) => x.eleves.has(e)).length / parSem[i - 1].eleves.size) : 0, l: lab(x.w) })).slice(1);
    const fmtR = (r) => r.pc === null ? '–' : r.pc + ' %';
    const htmlRetour = '<h2 class="bord-h">Reviennent-ils ?</h2><div class="kpis bord-kpis">' + [[fmtR(rJ1), 'reviennent le lendemain de leur première série' + (rJ1.el ? ' (' + rJ1.ok + ' sur ' + rJ1.el + ')' : '')], [fmtR(rS), 'reviennent dans la semaine (' + rS.ok + ' sur ' + rS.el + ')'], [fmtR(rM), 'reviennent dans le mois (' + rM.ok + ' sur ' + rM.el + ')']]
      .map(([v, t]) => '<div class="card kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
      '<div class="bord-graphes card">' + barres(fid, 'var(--soleil)', 'Parmi les élèves actifs une semaine, part qui revient la suivante (%)') +
      '<p class="jeu-note">Un élève compte dès qu’il a terminé au moins une série. « Reviennent » : au moins une autre série un jour différent dans le délai. Seuls les élèves dont le délai est écoulé sont comptés.</p></div>';
    return '<section class="bord">' +
      '<p class="bord-sous">Toutes les données du site, sans tenir compte des filtres · au ' + new Date().toLocaleDateString('fr-FR') + '</p>' +
      '<div class="kpis bord-kpis">' + [[tous.size, 'élèves ont utilisé le site'], [actifs, 'élèves actifs cette semaine'], [S0.length, 'séries terminées'], [moy + ' %', 'de réussite moyenne'], [classes.length, 'classes concernées']]
        .map(([v, t]) => '<div class="card kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
      '<div class="bord-graphes card">' + barres(parSem.map((x) => ({ v: x.eleves.size, l: lab(x.w) })), 'var(--blue)', 'Élèves actifs par semaine') +
        barres(parSem.map((x) => ({ v: x.n, l: lab(x.w) })), 'var(--ok)', 'Séries terminées par semaine') +
        '<p class="jeu-note">Les dix dernières semaines ; chaque date est le lundi de la semaine, la dernière barre est la semaine en cours.</p></div>' +
      htmlRetour + '<h2 class="bord-h">Quand les élèves travaillent-ils ?</h2><div class="kpis bord-kpis">' + [[(100 - pcH) + ' %', 'des séries en classe (lun-ven, 8-12 h et 14-17 h)'], [pcH + ' %', 'des séries hors classe (soir, mercredi après-midi, week-end…)'], [horsEl.size, 'élève(s) ont fait au moins une série hors classe'], [maisonSeuls, 'élève(s) ne travaillent jamais qu’en dehors de la classe']].map(([v, t]) => '<div class="card kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
      '<div class="bord-graphes card">' + barres(parH, 'var(--blue)', 'Séries terminées selon l’heure (toutes dates)') + barres(parJ, 'var(--ok)', 'Séries terminées selon le jour (lundi à dimanche)') +
        '<p class="jeu-note">L’heure est celle de la fin de la série, sur l’appareil de l’élève. Une série faite le mercredi après-midi, le soir ou le week-end compte comme « hors classe ».</p></div>' +
      '<h2 class="bord-h">Par classe</h2><div class="card tablewrap"><table class="bord-table"><thead><tr><th>Classe</th><th>Élèves ayant utilisé le site</th><th>Actifs cette semaine</th><th>Séries terminées</th><th>Réussite moyenne</th><th>Dernière activité</th></tr></thead><tbody>' +
        parClasse.map((x) => '<tr><td><strong>' + esc(x.c) + '</strong></td><td class="num">' + x.util + '</td><td class="num">' + x.act + '</td><td class="num">' + x.n + '</td><td class="num">' + x.r + '</td><td class="num">' + x.der + '</td></tr>').join('') + '</tbody></table></div>' +
      '<h2 class="bord-h">Les exerciseurs les plus faits</h2><div class="card tablewrap"><table class="bord-table"><thead><tr><th>Exerciseur</th><th>Séries</th><th>Part</th></tr></thead><tbody>' +
        plus.map(([id, n]) => '<tr><td>' + esc(nomT(id)) + '</td><td class="num">' + n + '</td><td class="num">' + Math.round(n / Math.max(1, D.length) * 100) + ' %</td></tr>').join('') + '</tbody></table></div>' +
      '</section>';
  }

  /* Conseils du prof : liste ordonnée par niveau, affichée sur l'accueil des élèves */
  function editeurConseils(el, msg) {
    const nomNiv = (t, l) => (t.parties ? (t.niveaux[l - 1].court || t.niveaux[l - 1].nom) : '★'.repeat(l));
    el.innerHTML = '<p class="lead">Les élèves voient cette liste sur l’accueil, sous le choix 4e / 3e. Changez l’ordre avec les flèches, puis enregistrez. En haut de chaque menu (★) : l’Expédition (toute la carte ou une région) et, en 3e, les révisions du brevet blanc (masquées automatiquement après le brevet blanc).</p>' +
      NIVEAUX.map((niv) => {
        const dispo = consSpeciaux().filter((t) => t.classes.includes(niv)).concat(THEMES.filter((t) => t.classes.includes(niv)));
        return '<div class="cons-niv-bloc"><h3>' + niv + '</h3><ol class="cons-liste">' + (consProf[niv] || []).map((c, i) => {
          const t = consTheme(c.id, niv);
          return '<li><span>' + (t ? esc(t.titre) + ' · ' + esc(nomNiv(t, c.l)) : esc(c.id) + ' (exerciseur introuvable)') + '</span><span class="cons-act">' +
            '<button class="btn btn-ghost" data-a="haut" data-n="' + niv + '" data-i="' + i + '" aria-label="Monter"' + (i ? '' : ' disabled') + '>↑</button>' +
            '<button class="btn btn-ghost" data-a="bas" data-n="' + niv + '" data-i="' + i + '" aria-label="Descendre"' + (i < consProf[niv].length - 1 ? '' : ' disabled') + '>↓</button>' +
            '<button class="btn btn-ghost" data-a="suppr" data-n="' + niv + '" data-i="' + i + '" aria-label="Retirer">✕</button></span></li>';
        }).join('') + '</ol><div class="cons-ajout"><select data-t="' + niv + '">' + dispo.map((t) => '<option value="' + t.id + '">' + esc(t.titre) + (t.lien ? ' ★' : '') + '</option>').join('') + '</select>' +
          '<select data-l="' + niv + '"></select><button class="btn" data-a="ajout" data-n="' + niv + '">Ajouter</button></div></div>';
      }).join('') +
      '<div class="btn-row"><button class="btn btn-primary" id="cons-ok">Enregistrer les conseils</button></div>' + (msg ? '<p class="send ' + msg[0] + '">' + esc(msg[1]) + '</p>' : '');
    const remplirNiveaux = (niv) => {
      const t = consTheme(el.querySelector('[data-t="' + niv + '"]').value, niv);
      if (!t) return;
      el.querySelector('[data-l="' + niv + '"]').innerHTML = t.niveaux.map((lv, i) => '<option value="' + (i + 1) + '">' + esc(nomNiv(t, i + 1)) + '</option>').join('');
    };
    NIVEAUX.forEach((niv) => { remplirNiveaux(niv); el.querySelector('[data-t="' + niv + '"]').onchange = () => remplirNiveaux(niv); });
    el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      const niv = b.dataset.n, L = consProf[niv] = consProf[niv] || [], i = +b.dataset.i;
      if (b.dataset.a === 'ajout' && !el.querySelector('[data-t="' + niv + '"]').value) return;
      if (b.dataset.a === 'ajout') L.push({ id: el.querySelector('[data-t="' + niv + '"]').value, l: +el.querySelector('[data-l="' + niv + '"]').value });
      else if (b.dataset.a === 'suppr') L.splice(i, 1);
      else { const j = b.dataset.a === 'haut' ? i - 1 : i + 1; [L[i], L[j]] = [L[j], L[i]]; }
      editeurConseils(el, ['wait', 'Modifications non enregistrées.']);
    });
    el.querySelector('#cons-ok').onclick = async () => {
      let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
      try {
        const j = await (await fetch(C.urlScript, { method: 'POST', body: JSON.stringify({ action: 'conseils', cle, conseils: consProf }) })).json();
        if (j.ok) { consProf = Object.assign({ '6e': [], '5e': [], '4e': [], '3e': [] }, j.conseils); store.set('conseils', consProf); editeurConseils(el, ['ok', 'Conseils enregistrés : les élèves les voient sur l’accueil.']); }
        else editeurConseils(el, ['wait', j.erreur === 'cle' ? 'Code refusé : reconnectez-vous.' : 'Erreur : ' + (j.erreur || 'inconnue') + '. Le script Google est-il à jour ?']);
      } catch (e) { editeurConseils(el, ['wait', 'Impossible de joindre le tableur.']); }
    };
  }

  // Tri (clic sur un titre de colonne) et sélection (cases à cocher) propres à chaque onglet
  const TRI = { brevet: { col: 'classe', sens: 1 }, arcade: { col: 'parties', sens: -1 }, eleves: { col: 'classe', sens: 1 }, series: { col: 'date', sens: -1 }, jeu: { col: 'date', sens: -1 }, exp: { col: 'der', sens: 1 } };
  const SEL = { eleves: new Set(), series: new Set(), jeu: new Set() };
  let dernierCoche = null;
  const MAX_LIGNES = 500;

  function tableaux(el) {
    const now = Date.now(), o = F.onglet;
    const dansPeriode = (l) => !F.periode || (F.periode === '1' ? new Date(l.t).toDateString() === new Date().toDateString() : now - l.t <= F.periode * 864e5);
    const L = donneesProf.filter((l) => (!F.classe || l.classe === F.classe) && (!F.theme || l.themeId === F.theme) && (!F.q || l.prenom.toLowerCase().includes(F.q)) && dansPeriode(l));
    const LJ = donneesJeu.filter((l) => (!F.classe || l.classe === F.classe) && (!F.q || l.prenom.toLowerCase().includes(F.q)) && dansPeriode(l));
    const eleves = new Map();
    L.slice().sort((a, b) => b.t - a.t).forEach((l) => {
      if (!eleves.has(l.cleEleve)) eleves.set(l.cleEleve, { cle: l.cleEleve, prenom: l.prenom, classe: l.classe, n: 0, s: 0, tot: 0, chrono: 0, der: l.t, best: new Map() });
      const e = eleves.get(l.cleEleve);
      if (l.themeId === 'chrono') { e.chrono++; return; } // « 5 minutes chrono » : on compte seulement qu'elle a été faite
      if (!e.last) e.last = l; // les lignes sont parcourues de la plus récente à la plus ancienne
      e.n++; e.s += l.score; e.tot += l.total;
      const k = l.themeId + ':' + l.niveau, b = e.best.get(k);
      if (!b || l.score / l.total > b.score / b.total) e.best.set(k, l);
    });
    const LS = L.filter((l) => l.themeId !== 'chrono'), moy = LS.length ? Math.round(LS.reduce((s, l) => s + l.score / l.total, 0) / LS.length * 100) : 0;
    const meter = (p) => { const c = p >= 80 ? 'var(--ok)' : p >= 50 ? 'var(--mid)' : 'var(--ko)'; return '<span class="meter"><i style="width:' + p + '%;background:' + c + '"></i></span>' + p + ' %'; };
    const dt = (t) => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const nomT = nomTheme;
    const etoiles = (l) => { if (l.themeId === 'chrono') return ''; const th = themeParId(l.themeId); return th && th.parties ? esc((th.niveaux[l.niveau - 1] || {}).court || '') : '★'.repeat(l.niveau); };

    // Colonnes de chaque onglet : titre, valeur de tri, contenu affiché
    const COLS = {
      eleves: [
        { id: 'prenom', titre: 'Élève', v: (e) => e.prenom, h: (e) => '<button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button>' },
        { id: 'classe', titre: 'Classe', v: (e) => e.classe, h: (e) => esc(e.classe) },
        { id: 'date', titre: 'Dernière activité', v: (e) => e.der, h: (e) => dt(e.der), num: true },
        { id: 'n', titre: 'Séries', v: (e) => e.n, h: (e) => e.n, num: true },
        { id: 'pct', titre: 'Réussite', v: (e) => (e.tot ? e.s / e.tot : -1), h: (e) => (e.tot ? meter(Math.round(e.s / e.tot * 100)) : '—'), num: true },
        { id: 'last', titre: 'Dernière série', v: (e) => (e.last ? e.last.t : 0), h: (e) => (e.last ? '<span class="pill ' + tone(e.last.score, e.last.total) + '">' + esc(nomT(e.last.themeId)) + ' ' + etoiles(e.last) + ' · ' + e.last.score + '/' + e.last.total + '</span>' : '—') +
          ' <button class="btn btn-ghost mini" data-fiche="' + esc(e.cle) + '">Toutes ses séries</button>' },
        { id: 'chrono', titre: '5 min chrono', v: (e) => e.chrono, h: (e) => (e.chrono ? 'oui <small>(' + e.chrono + ')</small>' : 'non'), num: true },
        { id: 'xp', titre: 'Niveau (XP)', v: (e) => (profilsProf[e.cle] || [0])[0], h: (e) => { const pf = profilsProf[e.cle]; if (!pf) return '—'; const r = rangDe(pf[0]); return (r + 1) + ' · ' + esc(RANGS[r].nom) + ' <small>(' + pf[0] + ' XP)</small>'; }, num: true },
        { id: 'avatar', titre: 'Avatar', v: (e) => ((profilsProf[e.cle] || [])[1] ? 1 : 0), h: (e) => ((profilsProf[e.cle] || [])[1] ? '✓ personnalisé' : '—') }
      ],
      series: [
        { id: 'date', titre: 'Date', v: (l) => l.t, h: (l) => dt(l.t), num: true },
        { id: 'prenom', titre: 'Élève', v: (l) => l.prenom, h: (l) => '<strong>' + esc(l.prenom) + '</strong>' },
        { id: 'classe', titre: 'Classe', v: (l) => l.classe, h: (l) => esc(l.classe) },
        { id: 'theme', titre: 'Exerciseur', v: (l) => nomT(l.themeId), h: (l) => esc(nomT(l.themeId)) },
        { id: 'niveau', titre: 'Niveau', v: (l) => l.niveau, h: etoiles },
        { id: 'score', titre: 'Score', v: (l) => (l.themeId === 'chrono' ? -1 : l.score / l.total), h: (l) => (l.themeId === 'chrono' ? '<span class="pill">fait</span>' : '<span class="pill ' + tone(l.score, l.total) + '">' + l.score + '/' + l.total + '</span>') },
        { id: 'duree', titre: 'Durée', v: (l) => l.duree, h: (l) => fmtDuree(l.duree), num: true }
      ],
      jeu: [
        { id: 'date', titre: 'Date', v: (l) => l.t, h: (l) => dt(l.t), num: true },
        { id: 'prenom', titre: 'Élève', v: (l) => l.prenom, h: (l) => '<strong>' + esc(l.prenom) + '</strong>' },
        { id: 'classe', titre: 'Classe', v: (l) => l.classe, h: (l) => esc(l.classe) },
        { id: 'mode', titre: 'Mode', v: (l) => l.mode, h: (l) => (l.mode === 'expert' ? 'Expert' : 'Normal') },
        { id: 'score', titre: 'Meilleur score', v: (l) => l.score, h: (l) => '<strong>' + l.score + '</strong>', num: true },
        { id: 'duree', titre: 'Durée', v: (l) => l.duree, h: (l) => fmtDuree(l.duree), num: true }
      ]
    };
    const onglets = '<div class="tabs"><button class="chip" data-o="activite" aria-pressed="' + (o === 'activite') + '">Activité</button>' + (profRole.admin ? '<button class="chip" data-o="bord" aria-pressed="' + (o === 'bord') + '">Tableau de bord</button>' : '') + '<button class="chip" data-o="eleves" aria-pressed="' + (o === 'eleves') + '">Par élève</button><button class="chip" data-o="series" aria-pressed="' + (o === 'series') + '">Toutes les séries</button><button class="chip" data-o="relance" aria-pressed="' + (o === 'relance') + '">À relancer</button><button class="chip" data-o="classes" aria-pressed="' + (o === 'classes') + '">Classes</button>' + '<button class="chip" data-o="devoirs" aria-pressed="' + (o === 'devoirs') + '">À faire</button><button class="chip" data-o="rituel" aria-pressed="' + (o === 'rituel') + '">Rituel</button><button class="chip" data-o="idees" aria-pressed="' + (o === 'idees') + '">Idées</button>' + (BB ? '<button class="chip" data-o="brevet" aria-pressed="' + (o === 'brevet') + '">Brevet blanc</button>' : '') + (window.EXPEDITION ? '<button class="chip" data-o="expedition" aria-pressed="' + (o === 'expedition') + '">Expédition</button>' : '') + (window.ARCADE ? '<button class="chip" data-o="arcade" aria-pressed="' + (o === 'arcade') + '">Arcade</button>' : '') + '</div>';
    const kpis = '<div class="kpis"><div class="card kpi"><b>' + eleves.size + '</b><span>élèves actifs</span></div><div class="card kpi"><b>' + L.length + '</b><span>séries terminées</span></div><div class="card kpi"><b>' + moy + ' %</b><span>réussite moyenne</span></div></div>';
    if (o === 'activite') {
      const dessiner = () => { el.innerHTML = onglets + tableauActivite();
        el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
        el.querySelectorAll('[data-actk]').forEach((b) => b.onclick = () => { ACT_F.k = b.dataset.actk; ACT_F.n = 40; dessiner(); });
        const pl = el.querySelector('#act-plus'); if (pl) pl.onclick = () => { ACT_F.n += 60; dessiner(); };
        el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche)); };
      dessiner();
      if (IDEES === null && C.urlScript) { let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
        fetch(C.urlScript + '?action=idees&cle=' + encodeURIComponent(cle)).then((r) => r.json()).then((j) => { IDEES = j.ok ? j.idees : []; if (F.onglet === 'activite') dessiner(); }).catch(() => { IDEES = []; if (F.onglet === 'activite') dessiner(); }); }
      return;
    }
    if (o === 'bord' && profRole.admin) {
      el.innerHTML = onglets + tableauDeBord();
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      return;
    }
    if (o === 'relance') { // élèves qui ont déjà utilisé le site mais rien fait depuis 14 jours (toutes périodes ; filtres classe et prénom appliqués)
      const tous = new Map();
      donneesProf.forEach((l) => { if ((F.classe && l.classe !== F.classe) || (F.q && !l.prenom.toLowerCase().includes(F.q))) return;
        const e = tous.get(l.cleEleve) || { cle: l.cleEleve, prenom: l.prenom, classe: l.classe, der: 0, n: 0 }; e.n++; if (l.t > e.der) e.der = l.t; tous.set(l.cleEleve, e); });
      const lim = Date.now() - 14 * 864e5, R0 = [...tous.values()].filter((e) => e.der < lim).sort((a, b) => a.der - b.der);
      el.innerHTML = kpis + onglets + '<p class="jeu-note">Élèves qui ont déjà fait au moins une série, mais aucune depuis 14 jours (toutes périodes confondues). Les filtres Classe et Élève s’appliquent.</p>' +
        (R0.length ? '<div class="card tablewrap"><table><thead><tr><th>Élève</th><th>Classe</th><th>Dernière activité</th><th>Séries en tout</th><th>Niveau (XP)</th></tr></thead><tbody>' +
          R0.map((e) => { const pf = profilsProf[e.cle]; return '<tr><td><button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button></td><td>' + esc(e.classe) + '</td><td class="num">' + dt(e.der) + ' <small>(il y a ' + Math.floor((Date.now() - e.der) / 864e5) + ' j)</small></td><td class="num">' + e.n + '</td><td class="num">' + (pf ? (rangDe(pf[0]) + 1) + ' · ' + pf[0] + ' XP' : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>'
          : '<div class="card empty">Personne à relancer : tous les élèves concernés ont travaillé ces 14 derniers jours.</div>');
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
      return;
    }
    if (o === 'expedition' && window.EXPEDITION) {
      el.innerHTML = onglets + tableauExpedition();
      el.querySelectorAll('[data-triexp]').forEach((b) => b.onclick = () => { const t = TRI.exp; if (t.col === 'der') t.sens = -t.sens; else { t.col = 'der'; t.sens = 1; } tableaux(el); });
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
      return;
    }
    if (o === 'idees') {
      const dessiner = () => { el.innerHTML = onglets + tableauIdees(); el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); }); brancherIdees(el, dessiner); };
      dessiner();
      if (IDEES === null) { let cle = ''; try { cle = sessionStorage.getItem('gc:cle') || ''; } catch (e) { /* */ }
        fetch(C.urlScript + '?action=idees&cle=' + encodeURIComponent(cle)).then((r) => r.json()).then((j) => { IDEES = j.ok ? j.idees : []; if (F.onglet === 'idees') dessiner(); }).catch(() => { IDEES = []; if (F.onglet === 'idees') dessiner(); }); }
      return;
    }
    if (o === 'rituel') {
      const dessiner = () => { el.innerHTML = onglets + tableauRituel(); el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); }); brancherRituel(el, dessiner); };
      dessiner(); return;
    }
    if (o === 'devoirs') {
      el.innerHTML = onglets + tableauDevoirs();
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      brancherDevoirs(el);
      el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
      return;
    }
    if (o === 'arcade' && window.ARCADE) {
      el.innerHTML = onglets + tableauArcade();
      el.querySelectorAll('[data-triar]').forEach((b) => b.onclick = () => { const c = b.dataset.triar, t = TRI.arcade; if (t.col === c) t.sens = -t.sens; else { t.col = c; t.sens = c === 'parties' || c === 'jeux' || c === 'der' ? -1 : 1; } tableaux(el); });
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
      return;
    }
    if (o === 'brevet' && BB) {
      el.innerHTML = onglets + tableauBrevetBlanc();
      el.querySelectorAll('[data-tribb]').forEach((b) => b.onclick = () => { const c = b.dataset.tribb, t = TRI.brevet; if (t.col === c) t.sens = -t.sens; else { t.col = c; t.sens = /^(e:|t:|etapes|n|der|bonus)/.test(c) ? -1 : 1; } tableaux(el); });
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
      return;
    }
    if (o === 'classes') { // élèves actifs, séries, réussite et « 5 minutes chrono » par classe, avec les filtres choisis (période…)
      const parC = new Map();
      L.forEach((l) => { const c = parC.get(l.classe) || { classe: l.classe, el: new Set(), n: 0, s: 0, tot: 0, chrono: 0 }; c.el.add(l.cleEleve); if (l.themeId === 'chrono') c.chrono++; else { c.n++; c.s += l.score; c.tot += l.total; } parC.set(l.classe, c); });
      const rows = [...parC.values()].sort((a, b) => b.el.size - a.el.size || a.classe.localeCompare(b.classe, 'fr', { numeric: true })), mx = Math.max(1, ...rows.map((r) => r.el.size));
      el.innerHTML = kpis + onglets + (rows.length ? '<div class="card stats-cl prof">' + rows.map((r) => '<div class="sc-ligne"><span class="sc-nom">' + esc(r.classe) + '</span><span class="sc-barre"><i style="width:' + Math.max(4, r.el.size / mx * 100) + '%"></i></span>' +
        '<span class="sc-val"><b>' + r.el.size + '</b> élève' + (r.el.size > 1 ? 's' : '') + ' <small>' + r.n + ' série' + (r.n > 1 ? 's' : '') + (r.tot ? ' · ' + Math.round(r.s / r.tot * 100) + ' % de réussite' : '') + (r.chrono ? ' · ' + r.chrono + ' « 5 min »' : '') + '</small></span></div>').join('') +
        '</div><p class="jeu-note">Les filtres du haut (période, exerciseur, élève) s’appliquent. Les élèves voient seulement les classes de leur niveau actives cette semaine, sans aucun prénom.</p>' : '<div class="card empty">Aucune série pour ces filtres.</div>');
      el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
      return;
    }
    const donnees = o === 'eleves' ? [...eleves.values()] : o === 'series' ? L : LJ;
    const cle = (r) => (o === 'eleves' ? r.cle : r.id);
    const cols = COLS[o], tri = TRI[o], colTri = cols.find((c) => c.id === tri.col) || cols[0];
    const cmp = (a, b) => { const x = colTri.v(a), y = colTri.v(b); const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'fr', { numeric: true }); return r * tri.sens || (b.t || b.der || 0) - (a.t || a.der || 0); };
    const lignes = donnees.slice().sort(cmp);
    // la sélection ne garde que des lignes encore présentes avec les filtres actuels
    const presentes = new Set(lignes.map(cle));
    [...SEL[o]].forEach((k) => { if (!presentes.has(k)) SEL[o].delete(k); });
    const sel = SEL[o], toutes = lignes.length && lignes.every((r) => sel.has(cle(r)));
    const affichees = lignes.slice(0, MAX_LIGNES);
    const quoi = { eleves: ['élève', 'élèves'], series: ['série', 'séries'], jeu: ['score', 'scores'] }[o];

    let corps;
    if (!lignes.length) corps = '<div class="card empty">' + 'Aucun résultat pour ces filtres.' + '</div>';
    else corps =
      '<div class="barre-sel" id="barre-sel">' + (sel.size
        ? '<strong>' + sel.size + ' ' + quoi[sel.size > 1 ? 1 : 0] + ' sélectionné' + (o === 'series' ? 'e' : '') + (sel.size > 1 ? 's' : '') + '</strong><button class="btn danger-plein" id="sel-suppr">Supprimer la sélection</button><button class="btn btn-ghost" id="sel-aucun">Tout décocher</button>'
        : '<span class="aide-sel">Coche des lignes pour les supprimer ensemble (Maj + clic pour cocher une plage). La case de l’en-tête coche toutes les lignes des filtres actuels.</span>') + '</div>' +
      '<div class="card tablewrap"><table><thead><tr><th class="col-sel"><input type="checkbox" id="sel-tout" aria-label="Tout cocher"' + (toutes ? ' checked' : '') + '></th>' +
      cols.map((c) => (c.v ? '<th><button class="tri' + (c.id === tri.col ? ' actif' : '') + '" data-tri="' + c.id + '">' + c.titre + (c.id === tri.col ? (tri.sens > 0 ? ' ▲' : ' ▼') : '') + '</button></th>' : '<th>' + c.titre + '</th>')).join('') + '<th></th></tr></thead><tbody>' +
      affichees.map((r, i) => '<tr' + (sel.has(cle(r)) ? ' class="coche"' : '') + '><td class="col-sel"><input type="checkbox" data-i="' + i + '"' + (sel.has(cle(r)) ? ' checked' : '') + ' aria-label="Sélectionner"></td>' +
        cols.map((c) => '<td' + (c.num ? ' class="num"' : '') + '>' + c.h(r) + '</td>').join('') +
        '<td class="act"><button class="btn btn-ghost danger" data-un="' + i + '">Supprimer</button></td></tr>').join('') + '</tbody></table></div>' +
      (lignes.length > MAX_LIGNES ? '<p class="jeu-note">Les ' + MAX_LIGNES + ' premières lignes sont affichées sur ' + lignes.length + '. La case de l’en-tête les coche toutes.</p>' : '');

    el.innerHTML = (flash ? '<p class="flash" role="status">' + esc(flash) + '</p>' : '') +
      kpis + onglets + corps;
    flash = '';
    el.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { F.onglet = b.dataset.o; ongletChoisi = true; dernierCoche = null; tableaux(el); });
    el.querySelectorAll('[data-fiche]').forEach((b) => b.onclick = () => ficheEleve(b.dataset.fiche));
    barreDuHaut(el);
    el.querySelectorAll('[data-tri]').forEach((b) => b.onclick = () => {
      const c = b.dataset.tri; if (tri.col === c) tri.sens = -tri.sens; else { tri.col = c; tri.sens = cols.find((x) => x.id === c).num ? -1 : 1; }
      tableaux(el);
    });
    if (!lignes.length) return;
    // cases à cocher, avec Maj + clic pour une plage
    el.querySelectorAll('input[data-i]').forEach((cb) => cb.onclick = (ev) => {
      const i = +cb.dataset.i, on = cb.checked;
      const [a, b] = ev.shiftKey && dernierCoche != null ? [Math.min(dernierCoche, i), Math.max(dernierCoche, i)] : [i, i];
      for (let k = a; k <= b; k++) { const kk = cle(affichees[k]); if (on) sel.add(kk); else sel.delete(kk); }
      dernierCoche = i; tableaux(el);
    });
    el.querySelector('#sel-tout').onclick = (ev) => { if (ev.target.checked) lignes.forEach((r) => sel.add(cle(r))); else sel.clear(); dernierCoche = null; tableaux(el); };
    const aucun = el.querySelector('#sel-aucun'); if (aucun) aucun.onclick = () => { sel.clear(); tableaux(el); };
    const suppr = el.querySelector('#sel-suppr'); if (suppr) suppr.onclick = () => confirmer([...sel]);
    el.querySelectorAll('[data-un]').forEach((b) => b.onclick = () => confirmer([cle(affichees[+b.dataset.un])]));

    // Confirmation, puis suppression dans le tableur
    function confirmer(cles) {
      const ens = new Set(cles), n = cles.length;
      let texte, payload, garder = () => true, garderJeu = () => true;
      if (o === 'eleves') {
        const choisis = lignes.filter((e) => ens.has(e.cle)), ns = donneesProf.filter((l) => ens.has(l.cleEleve)).length, nj = donneesJeu.filter((l) => ens.has(l.cleEleve)).length;
        texte = 'Supprimer ' + (n === 1 ? choisis[0].prenom + ' (' + choisis[0].classe + ')' : n + ' élèves') + ', avec ' + ns + (ns > 1 ? ' séries' : ' série') + (nj ? ' et ' + nj + (nj > 1 ? ' scores' : ' score') + ' du jeu' : '') + ' ?';
        payload = { eleves: choisis.map((e) => ({ prenom: e.prenom, classe: e.classe })) };
        garder = (l) => !ens.has(l.cleEleve); garderJeu = garder;
        flash = (n === 1 ? 'Élève supprimé : ' + choisis[0].prenom + ' (' + choisis[0].classe + ').' : n + ' élèves supprimés.') + ' ' + ns + (ns > 1 ? ' séries' : ' série') + (nj ? ' et ' + nj + (nj > 1 ? ' scores' : ' score') + ' du jeu' : '') + ' effacé' + (ns + nj > 1 ? 's' : '') + '.';
      } else if (o === 'series') {
        texte = 'Supprimer ' + (n > 1 ? 'ces ' + n + ' séries' : 'cette série') + ' ?';
        payload = { ids: cles }; garder = (l) => !ens.has(l.id);
        flash = n > 1 ? n + ' séries supprimées.' : 'Série supprimée.';
      } else {
        texte = 'Supprimer ' + (n > 1 ? 'ces ' + n + ' scores' : 'ce score') + ' du jeu ?';
        payload = { ids: cles, feuille: 'jeu' }; garderJeu = (l) => !ens.has(l.id);
        flash = n > 1 ? n + ' scores du jeu supprimés.' : 'Score du jeu supprimé.';
      }
      const msg = flash; flash = '';
      const barre = el.querySelector('#barre-sel');
      barre.classList.add('confirm-zone');
      barre.innerHTML = '<strong>' + esc(texte) + ' C’est définitif.</strong><button class="btn danger-plein" id="ok-suppr">Oui, supprimer</button><button class="btn btn-ghost" id="non-suppr">Annuler</button>';
      barre.scrollIntoView({ block: 'nearest' });
      barre.querySelector('#non-suppr').onclick = () => tableaux(el);
      barre.querySelector('#ok-suppr').onclick = async (ev) => {
        ev.target.disabled = true; ev.target.textContent = 'Suppression…';
        try {
          const j = await supprimerDistant(payload);
          if (!j.ok) throw new Error(j.erreur === 'cle' ? 'Code professeur refusé.' : (j.erreur || 'erreur'));
          donneesProf = donneesProf.filter(garder); donneesJeu = donneesJeu.filter(garderJeu);
          cles.forEach((k) => sel.delete(k));
          flash = msg; tableaux(el);
        } catch (err) {
          barre.innerHTML = '<span class="msg-err">Suppression impossible : ' + esc(err.message) + '</span><button class="btn btn-ghost" id="non-suppr">Fermer</button>';
          barre.querySelector('#non-suppr').onclick = () => tableaux(el);
        }
      };
    }
  }

  const idEleve = () => { const m = getMoi(); return m ? (m.classe + '|' + m.prenom).toLowerCase() : 'anonyme'; };
  /* =====================================================================
     L'EXPÉDITION DES GRANDS CARREAUX : carte, régions, missions (6 questions, 3 cœurs), portes et boss
     La progression vient des meilleurs scores (renvoyés par le tableur) : elle suit l'élève sur tous ses appareils.
     ===================================================================== */
  const EXPE = window.EXPEDITION || null;
  const reglesDe = (niv) => (EXPE && (EXPE.regles[niv] || EXPE.regles['4e'])) || {};
  // nom court d'une région ou d'une île : « Archipel », « Île 1 », « Île du Départ »
  const courtRegion = (reg) => (reg.num ? 'Île ' + reg.num : /^Île/.test(reg.nom) ? reg.nom : reg.nom.split(' ')[0]);
  const leBoss = (t) => t.nomCourt.replace(/^L(e|a) /, 'l$1 '); // « affronter le Dénominateur Fou »
  const nivExp = (niveau) => { const st = store.get('niveau', null), m = getMoi(); return NIVEAUX.includes(niveau) ? niveau : NIVEAUX.includes(st) ? st : (m && niveauDeClasse(m.classe)) || null; };
  const regionsExp = (niv) => (EXPE && EXPE.niveaux[niv]) || null;
  // étoiles d'une mission réussie (toutes les questions, au moins un cœur restant) : selon les règles du niveau ; la porte calme en donne 2 au plus
  const etoilesScore = (t, s, n, l) => { const R = reglesDe(t.exp.niv), err = n - s; return n === t.n && err < R.coeurs ? Math.min(R.etoiles(err), l === 1 ? 2 : 3) : 0; };
  function etoilesMission(t) {
    let e = 0;
    [1, 2, 3].forEach((l) => { const b = getBest(t.id, l); if (b) e = Math.max(e, etoilesScore(t, b.s, b.t, l)); });
    return e;
  }
  const bossBattu = (b) => !!(b && getBest(b.id, 3));
  function etatRegion(reg) {
    const et = reg.missions.map(etoilesMission), cles = et.filter((e) => e > 0).length;
    return { et, cles, etoiles: et.reduce((a, b) => a + b, 0), max: reg.missions.length * 3, boss: bossBattu(reg.boss), bossOuvert: !!reg.boss && cles >= Math.min(reglesDe(reg.niv).cles, reg.missions.length) };
  }
  function totauxExp(niv) {
    const R = regionsExp(niv) || []; let etoiles = 0, cles = 0, boss = 0;
    R.forEach((reg) => { const e = etatRegion(reg); etoiles += e.etoiles; cles += e.cles; boss += e.boss ? 1 : 0; });
    const fin = EXPE.finals[niv], bossRegions = boss;
    return { etoiles, cles, boss: boss + (bossBattu(fin) ? 1 : 0), bossRegions, nbRegions: R.filter((r) => r.boss).length, final: fin, finalOuvert: !!fin && bossRegions >= R.filter((r) => r.boss).length, finalBattu: bossBattu(fin) };
  }
  const icoEtoile = (on, t) => '<svg width="' + (t || 18) + '" height="' + (t || 18) + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="' + (on ? '#ffb703' : 'none') + '" stroke="' + (on ? '#22223b' : '#9a96ad') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const icoCoeur = (on) => '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="' + (on ? '#e5484d' : 'none') + '" stroke="#e5484d" stroke-width="2"/></svg>';
  const icoCle = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c98a00" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/></svg>';
  const icoCadenas = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const icoOk = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  // Statistiques de la classe (calculées par le tableur, sans autre prénom que celui du meilleur explorateur)
  function texteClasseExp() {
    const moi = getMoi(), st = store.get('expClasse', null);
    if (!moi || !st || st.classe !== moi.classe || !st.eleves) return '';
    const pct = Math.round(100 * st.explorateurs / st.eleves);
    return '<b>' + pct + ' %</b> de ta classe a commencé l’expédition' + (st.meilleur && st.meilleur.etoiles ? ' · Meilleur explorateur : <b>' + esc(st.meilleur.prenom) + '</b> (' + st.meilleur.etoiles + ' ★' + (st.meilleur.boss ? ', ' + st.meilleur.boss + ' boss' : '') + ')' : '');
  }
  function carteExp(niveau) {
    const niv = nivExp(niveau); if (!regionsExp(niv) || !getMoi()) return '';
    const tot = totauxExp(niv), cl = texteClasseExp();
    return '<a class="card exp-carte" href="#exp"><span class="exp-carte-ico" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="1" y="1" width="46" height="46" rx="10" fill="#fffaf3" stroke="#22223b" stroke-width="2"/>' +
      '<path d="M8 34c6-10 12 4 18-6s10-8 14-14" fill="none" stroke="#22223b" stroke-width="2" stroke-dasharray="1.5 4" stroke-linecap="round"/><path d="M34 10l6 6M40 10l-6 6" stroke="#d64a5c" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="35" r="3.5" fill="#3a5bd9"/></svg></span>' +
      '<span class="jeu-txt"><strong>L’Expédition des Grands Carreaux</strong><span>' + (tot.etoiles ? tot.etoiles + ' ★ · ' + tot.cles + ' clé' + (tot.cles > 1 ? 's' : '') + (tot.boss ? ' · ' + tot.boss + ' boss battu' + (tot.boss > 1 ? 's' : '') : '') : 'Missions, portes et boss : pars à l’aventure !') + '</span>' +
      (cl ? '<span class="exp-classe">' + cl + '</span>' : '') + '</span><span class="exp-go" aria-hidden="true">→</span></a>';
  }
  function carteExpBilan() {
    const niv = nivExp(); if (!regionsExp(niv)) return '';
    return '<a class="card exp-carte petite" href="#exp"><span class="jeu-txt"><strong>Continue ton expédition</strong><span>Des missions, des portes à choisir et des boss à battre t’attendent.</span></span><span class="exp-go" aria-hidden="true">→</span></a>';
  }
  const enteteExp = (retour, sur, titre, droite, style) => '<header class="exp-tete"' + (style ? ' style="' + style + '"' : '') + '><a href="' + retour + '" class="exp-retour" aria-label="Retour">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>' +
    '<div class="exp-titre"><span>' + sur + '</span><h1>' + titre + '</h1></div>' + (droite || '') + '</header>';
  /* ---------- Le compagnon d'expédition : nom choisi dans une liste, couleur, accessoires gagnés en battant des boss ---------- */
  const COMP_NOMS = ['Carreau', 'Pixel', 'Virgule', 'Compas', 'Zéro', 'Pi', 'Équerre', 'Calculette', 'Biscuit', 'Comète', 'Boussole', 'Domino'];
  const COMP_COUL = ['#3a5bd9', '#14866d', '#8338ec', '#d6336c', '#e8590c', '#0b7285', '#c98a00', '#5f3dc4'];
  const ACCESSOIRES = ['un chapeau d’explorateur', 'une écharpe', 'des lunettes', 'une cape'];
  const compDe = () => { const m = getMoi(); return m ? getPrefs(m).comp || null : null; };
  const compActif = (niv) => { const c = compDe(); return !!c && !(c.off && reglesDe(niv).refus); };
  const nomComp = () => COMP_NOMS[(compDe() || {}).n || 0] || COMP_NOMS[0];
  function accComp(niv) { const R = reglesDe(niv), tot = totauxExp(niv); return { n: (R.acc || []).filter((x) => tot.bossRegions >= x).length, couronne: tot.finalBattu }; }
  function svgComp(c, acc, taille, humeur) {
    const col = COMP_COUL[c] || COMP_COUL[0], a = acc || { n: 0 }, t = taille || 64;
    let s = '<svg class="comp-svg" width="' + t + '" height="' + Math.round(t * 1.1) + '" viewBox="0 0 100 110" aria-hidden="true">';
    if (a.n >= 4) s += '<path d="M22 40 L8 98 Q50 108 92 98 L78 40 Z" fill="#8338ec" stroke="#22223b" stroke-width="2.5" stroke-linejoin="round"/>'; // cape
    s += '<ellipse cx="36" cy="100" rx="9" ry="5" fill="#22223b"/><ellipse cx="64" cy="100" rx="9" ry="5" fill="#22223b"/>';
    s += '<path d="M14 62 L4 54 M86 62 L96 54" stroke="#22223b" stroke-width="4" stroke-linecap="round"/>';
    s += '<rect x="14" y="26" width="72" height="70" rx="16" fill="' + col + '" stroke="#22223b" stroke-width="3"/>';
    s += '<path d="M38 28 V94 M62 28 V94 M16 50 H84 M16 72 H84" stroke="#fff" stroke-width="1.6" opacity=".35"/><path d="M24 28 V94" stroke="#ff8a95" stroke-width="2" opacity=".7"/>';
    s += '<circle cx="38" cy="52" r="10" fill="#fff"/><circle cx="62" cy="52" r="10" fill="#fff"/><circle cx="40" cy="54" r="5" fill="#22223b"/><circle cx="60" cy="54" r="5" fill="#22223b"/><circle cx="42" cy="51" r="1.6" fill="#fff"/><circle cx="62" cy="51" r="1.6" fill="#fff"/>';
    s += humeur === 'triste' ? '<path d="M40 80 q10 -8 20 0" fill="none" stroke="#22223b" stroke-width="3.5" stroke-linecap="round"/>' : '<path d="M38 74 q12 12 24 0" fill="' + (humeur === 'joie' ? '#22223b' : 'none') + '" stroke="#22223b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<circle cx="28" cy="70" r="4" fill="#ff8a95" opacity=".6"/><circle cx="72" cy="70" r="4" fill="#ff8a95" opacity=".6"/>';
    if (a.n >= 3) s += '<circle cx="38" cy="52" r="13" fill="none" stroke="#22223b" stroke-width="3"/><circle cx="62" cy="52" r="13" fill="none" stroke="#22223b" stroke-width="3"/><path d="M51 52 h-2" stroke="#22223b" stroke-width="3"/>';
    if (a.n >= 2) s += '<path d="M16 86 Q50 96 84 86 L84 92 Q50 102 16 92 Z" fill="#e5484d" stroke="#22223b" stroke-width="2"/><path d="M70 92 l6 14 l8 -3 l-6 -12" fill="#e5484d" stroke="#22223b" stroke-width="2" stroke-linejoin="round"/>';
    if (a.n >= 1 && !a.couronne) s += '<ellipse cx="50" cy="27" rx="40" ry="6" fill="#a0522d" stroke="#22223b" stroke-width="2.5"/><path d="M28 27 Q30 6 50 6 Q70 6 72 27 Z" fill="#c8823c" stroke="#22223b" stroke-width="2.5"/><path d="M29 20 H71" stroke="#22223b" stroke-width="4"/>';
    if (a.couronne) s += '<path d="M28 28 L30 8 L40 18 L50 4 L60 18 L70 8 L72 28 Z" fill="#ffb703" stroke="#22223b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="16" r="3" fill="#e5484d"/>';
    return s + '</svg>';
  }
  // une bulle de dialogue du compagnon (rien si l'élève de 4e ou 3e a choisi de jouer seul)
  function bulleComp(niv, texte, humeur) {
    if (!compActif(niv)) return '';
    return '<div class="comp-bulle">' + svgComp(compDe().c, accComp(niv), 52, humeur) + '<p><b>' + esc(nomComp()) + '</b> ' + texte + '</p></div>';
  }
  const auHasard = (a) => a[Math.floor(Math.random() * a.length)];
  const ENCOURAGE = ['Pas grave, on apprend en se trompant !', 'Lis bien la correction : la prochaine sera la bonne.', 'Courage, je suis avec toi !', 'Respire, prends ton brouillon, et on continue.'];
  // présentation du compagnon (première visite de l'expédition)
  function vueCompIntro(niv, apres) {
    const moi = getMoi(), choix = Object.assign({ n: 0, c: 0 }, vueCompIntro.choix || {});
    vueCompIntro.choix = choix;
    const R = reglesDe(niv);
    app.innerHTML = '<div class="exp-page exp-cahier comp-intro">' + enteteExp('#', 'Expédition · ' + niv, 'Ton compagnon') +
      '<section class="comp-scene"><div class="comp-grand">' + svgComp(choix.c, { n: 0 }, 150, 'joie') + '</div>' +
      '<div class="comp-dit"><b>Salut, ' + esc(moi.prenom) + ' !</b> Je suis ton compagnon d’expédition. Je t’expliquerai les règles' + (R.pouce ? ', je te donnerai des coups de pouce' : '') + ' et je t’encouragerai. En battant des boss, tu me feras gagner des accessoires !<br><b>Comment veux-tu m’appeler ?</b></div></section>' +
      '<div class="comp-noms">' + COMP_NOMS.map((nm, i) => '<button class="comp-nom" data-cn="' + i + '" aria-pressed="' + (i === choix.n) + '">' + esc(nm) + '</button>').join('') + '</div>' +
      '<p class="comp-lab">Et ma couleur ?</p><div class="comp-coul">' + COMP_COUL.map((c, i) => '<button class="pastille-c' + (i === choix.c ? ' sel' : '') + '" data-cc="' + i + '" style="--c:' + c + '" aria-label="Couleur ' + (i + 1) + '" aria-pressed="' + (i === choix.c) + '"></button>').join('') + '</div>' +
      '<div class="btn-row comp-actions"><button class="btn btn-primary" id="comp-ok">C’est parti avec ' + esc(COMP_NOMS[choix.n]) + ' !</button>' +
      (R.refus ? '<button class="btn btn-ghost" id="comp-non">Non merci, je préfère explorer seul</button>' : '') + '</div>' +
      '<p class="aide-r comp-note">Tu pourras changer son nom et sa couleur dans ton profil' + (R.refus ? ', ou le rappeler si tu changes d’avis' : '') + '.</p></div>';
    app.querySelectorAll('[data-cn]').forEach((b) => b.onclick = () => { choix.n = +b.dataset.cn; vueCompIntro(niv, apres); });
    app.querySelectorAll('[data-cc]').forEach((b) => b.onclick = () => { choix.c = +b.dataset.cc; vueCompIntro(niv, apres); });
    const enreg = (off) => { const comp = { n: choix.n, c: choix.c, off: !!off }, pr = getPrefs(moi); pr.comp = comp; store.set('prefs:' + cleMoi(moi), pr); envoyerEtat({ comp }); vueCompIntro.choix = null; apres(); };
    app.querySelector('#comp-ok').onclick = () => enreg(false);
    const non = app.querySelector('#comp-non'); if (non) non.onclick = () => enreg(true);
    window.scrollTo(0, 0);
  }
  // section « Mon compagnon » du profil
  function htmlCompProfil() {
    const niv = nivExp(); if (!regionsExp(niv) || !getMoi()) return '';
    const c = compDe(), R = reglesDe(niv), a = accComp(niv);
    if (!c) return '<section class="card reglage"><h2>Mon compagnon d’expédition</h2><p class="aide-r">Ouvre l’Expédition pour rencontrer ton compagnon et lui choisir un nom.</p><a class="btn" href="#exp">Aller à l’Expédition</a></section>';
    const seul = c.off && R.refus;
    return '<section class="card reglage comp-profil"><h2>Mon compagnon d’expédition</h2>' +
      (seul ? '<p class="aide-r">Tu explores seul. Tu peux rappeler ton compagnon quand tu veux.</p><button class="btn" id="comp-on">Rappeler ' + esc(nomComp()) + '</button>'
        : '<div class="comp-ligne">' + svgComp(c.c, a, 96, 'joie') + '<div><label class="field">Son nom<select id="comp-n">' + COMP_NOMS.map((nm, i) => '<option value="' + i + '"' + (i === c.n ? ' selected' : '') + '>' + esc(nm) + '</option>').join('') + '</select></label>' +
          '<div class="choix-ligne">' + COMP_COUL.map((col, i) => '<button class="pastille-c' + (i === c.c ? ' sel' : '') + '" data-pc="' + i + '" style="--c:' + col + '" aria-label="Couleur ' + (i + 1) + '" aria-pressed="' + (i === c.c) + '"></button>').join('') + '</div></div></div>' +
          '<ul class="comp-acc">' + ACCESSOIRES.map((nm, i) => '<li class="' + (i < a.n ? 'ok' : '') + '">' + (i < a.n ? '✓ ' : '🔒 ') + nm.replace(/^(un|une|des) /, '') + ' <small>(' + R.acc[i] + ' boss battu' + (R.acc[i] > 1 ? 's' : '') + ')</small></li>').join('') +
          '<li class="' + (a.couronne ? 'ok' : '') + '">' + (a.couronne ? '✓ ' : '🔒 ') + 'couronne <small>(vaincre le Gardien)</small></li></ul>' +
          (R.refus ? '<button class="btn btn-ghost" id="comp-off">Explorer seul (sans compagnon)</button>' : '')) + '</section>';
  }
  function brancherCompProfil(rafraichir) {
    const moi = getMoi(); if (!moi) return;
    const maj = (chg) => { const pr = getPrefs(moi); pr.comp = Object.assign({ n: 0, c: 0, off: false }, pr.comp, chg); store.set('prefs:' + cleMoi(moi), pr); envoyerEtat({ comp: pr.comp }); rafraichir(); };
    const sel = app.querySelector('#comp-n'); if (sel) sel.onchange = () => maj({ n: +sel.value });
    app.querySelectorAll('[data-pc]').forEach((b) => b.onclick = () => maj({ c: +b.dataset.pc }));
    const off = app.querySelector('#comp-off'); if (off) off.onclick = () => maj({ off: true });
    const on = app.querySelector('#comp-on'); if (on) on.onclick = () => maj({ off: false });
  }
  // 6e : la carte est un chemin d'îles, une par chapitre (toutes ouvertes)
  const ILE6 = 'M16 54 c -8 -30 34 -50 66 -40 c 32 -12 64 8 58 36 c 16 22 -6 50 -38 44 c -24 18 -76 12 -80 -14 c -16 -8 -14 -22 -6 -26z';
  function vueCheminExp(niv, R) {
    const tot = totauxExp(niv), cl = texteClasseExp(), dern = store.get('expDerniere:' + idEleve(), null);
    const finie = (r) => { const e = etatRegion(r); return r.missions.length && e.cles === r.missions.length && (!r.boss || e.boss); };
    const cur = R.find((r) => r.id === dern && r.missions.length && !finie(r)) || R.find((r) => r.missions.length && !finie(r)) || R[0];
    const H = 150, X = (i) => (i % 2 ? 262 : 128), Y = (i) => 74 + i * H, n = R.length;
    let chemin = 'M' + X(0) + ' ' + Y(0);
    for (let i = 1; i <= n; i++) chemin += ' C ' + X(i - 1) + ' ' + (Y(i - 1) + H / 2) + ', ' + (i === n ? 195 : X(i)) + ' ' + (Y(i) - H / 2) + ', ' + (i === n ? 195 : X(i)) + ' ' + Y(i);
    const iles = R.map((r, i) => {
      const e = etatRegion(r), jouable = r.missions.length > 0;
      const etat = !jouable ? '<span class="exp-pastille vide">Bientôt</span>' : finie(r) ? '<span class="exp-pastille" style="background:' + r.c + '">' + e.etoiles + ' ★ · terminée' + (r.boss ? ' ✓' : '') + '</span>'
        : '<span class="exp-pastille' + (e.cles ? '" style="background:' + r.c : ' contour" style="color:' + r.c + ';border-color:' + r.c) + '">' + (e.cles ? e.cles + '/' + r.missions.length + ' · ' + e.etoiles + ' ★' : 'à explorer') + (e.boss ? ' · boss ✓' : '') + '</span>';
      const inner = '<svg class="ch-blob" viewBox="0 0 160 110" aria-hidden="true"><path d="' + ILE6 + '" fill="' + r.fond + '" stroke="' + r.c + '" stroke-width="3"/></svg>' +
        '<span class="ch-num" style="background:' + r.c + '">' + (r.num || '★') + '</span><strong>' + esc(r.nom) + '</strong><small style="color:' + r.c + '">' + esc(r.sous) + '</small>' + etat;
      const style = 'left:' + (X(i) - 80) + 'px;top:' + (Y(i) - 55) + 'px';
      return jouable ? '<a class="ch-ile' + (r === cur ? ' actuelle' : '') + '" id="ile-' + r.id + '" href="#exp-' + r.id + '" style="' + style + '">' + inner + '</a>' : '<div class="ch-ile bientot" style="' + style + '">' + inner + '</div>';
    }).join('');
    const ic = R.indexOf(cur), comp = compDe();
    const ici = comp ? '<div class="ch-ici" style="left:' + (ic % 2 ? X(ic) - 150 : X(ic) + 78) + 'px;top:' + (Y(ic) - 40) + 'px">' + svgComp(comp.c, accComp(niv), 56, 'joie') + '<small>Tu es ici</small></div>' : '';
    const tour = '<div class="ch-tour" style="top:' + (Y(n) - 20) + 'px"><svg width="70" height="64" viewBox="0 0 88 80" aria-hidden="true"><path d="M4 76 l 40 -42 l 40 42z M14 76 V54 M74 76 V54" fill="#22223b" stroke="#22223b" stroke-width="3" stroke-linejoin="round"/><path d="M32 76 v -20 a 12 12 0 0 1 24 0 v 20" fill="#4a4a6a"/></svg><strong>Tour du Gardien</strong><small>Boss final · bientôt</small></div>';
    const msg = !tot.cles ? 'Commence par l’île du Départ, ou va directement à l’île du chapitre que tu étudies en classe. Toutes les îles sont ouvertes !'
      : 'Ton île du moment : <b>' + esc(courtRegion(cur)) + (cur.num ? ' · ' + esc(cur.nom) : '') + '</b>. On y va ?';
    app.innerHTML = '<div class="exp-page exp-cahier">' + enteteExp('#', 'Expédition · ' + niv, 'Le chemin des îles',
      '<div class="exp-compteurs"><span class="exp-c sombre">' + icoEtoile(true, 16) + tot.etoiles + '</span><span class="exp-c">' + icoCle + tot.cles + '</span></div>') +
      (cl ? '<p class="exp-classe-ligne">' + cl + '</p>' : '') +
      '<section class="exp-proch ch-proch">' + (bulleComp(niv, msg, 'joie') || '<div><strong>' + msg + '</strong></div>') +
      '<div class="btn-row"><button class="btn" id="ch-aller">Aller à mon île</button><a class="btn btn-primary" href="#exp-' + cur.id + '">Go</a></div></section>' +
      '<div class="ch-zone" style="height:' + (Y(n) + 90) + 'px"><svg class="exp-svg" viewBox="0 0 390 ' + (Y(n) + 90) + '" style="height:' + (Y(n) + 90) + 'px" aria-hidden="true"><path d="' + chemin + '" fill="none" stroke="#22223b" stroke-width="2.6" stroke-dasharray="2 10" stroke-linecap="round"/></svg>' +
      iles + ici + tour + '</div></div>';
    app.querySelector('#ch-aller').onclick = () => { const el = document.getElementById('ile-' + cur.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    window.scrollTo(0, 0);
    chargerAccueil(() => { if (app.querySelector('.ch-zone') && location.hash === '#exp') vueCarteExp(); });
  }
  /* =====================================================================
     LA CARTE VUE DU DESSUS : des îles dans la mer, le compagnon marche d'une île à l'autre ; un panneau donne les missions
     ===================================================================== */
  function vueCarteDessus(niv, R) {
    const tot = totauxExp(niv), cl = texteClasseExp(), dern = store.get('expDerniere:' + idEleve(), null), comp = compDe(), accs = accComp(niv);
    const finie = (r) => { const e = etatRegion(r); return r.missions.length && e.cles === r.missions.length && (!r.boss || e.boss); };
    const cur = R.find((r) => r.id === dern && r.missions.length && !finie(r)) || R.find((r) => r.missions.length && !finie(r)) || R[0];
    const n = R.length, H = 170, X = (i) => (i === n ? 195 : i % 2 ? 265 : 125), Y = (i) => 110 + i * H, haut = Y(n) + 150;
    const seg = (a, b) => 'M' + X(a) + ' ' + Y(a) + ' C ' + X(a) + ' ' + (Y(a) + H / 2) + ', ' + X(b) + ' ' + (Y(b) - H / 2) + ', ' + X(b) + ' ' + Y(b);
    const noeuds = R.map((r, i) => ({ i, r })).concat([{ i: n, r: null }]);
    const calme = () => document.documentElement.classList.contains('a11y-calme') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    let fond = '<defs><linearGradient id="cd-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a2a5e"/><stop offset=".5" stop-color="#0e4a86"/><stop offset="1" stop-color="#0a2a5e"/></linearGradient>' +
      '<pattern id="cd-v" width="46" height="26" patternUnits="userSpaceOnUse"><path d="M2 14q8-9 16 0t16 0" fill="none" stroke="#6fc4ff" stroke-width="1.4" opacity=".28"/></pattern>' +
      '<radialGradient id="cd-br"><stop offset="0" stop-color="#e8f0ff" stop-opacity=".95"/><stop offset="1" stop-color="#9db4e6" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="390" height="' + haut + '" fill="url(#cd-mer)"/><rect width="390" height="' + haut + '" fill="url(#cd-v)" class="cd-vague"/>';
    for (let i = 0; i < n; i++) { const ok = i === n - 1 ? tot.finalOuvert : R[i + 1].missions.length > 0;
      fond += '<path id="cd-s' + i + '" d="' + seg(i, i + 1) + '" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="9" stroke-linecap="round"/><path d="' + seg(i, i + 1) + '" fill="none" stroke="' + (ok ? '#ffc233' : '#ffffff55') + '" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round"/>'; }
    const arbres = (col) => [[-34, -8], [30, -14], [-10, 18], [22, 16], [-2, -22]].map(([x, y]) => '<circle cx="' + x + '" cy="' + (y + 3) + '" r="9" fill="#000" opacity=".22"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="' + col + '"/><circle cx="' + (x - 2) + '" cy="' + (y - 2) + '" r="5" fill="#fff" opacity=".18"/>').join('');
    const BLOB = 'M-66 4C-70-30-20-52 22-46S74-18 66 14 28 52-14 50-62 36-66 4Z', GAZON = 'M-52 2C-54-24-16-40 20-35S58-14 52 12 24 40-10 38-50 26-52 2Z';
    noeuds.forEach(({ i, r }) => {
      if (!r) { // la Tour du Gardien
        const ou = tot.finalOuvert;
        fond += '<g class="cd-ile' + (ou ? '' : ' brume') + '" id="cd-i' + i + '" tabindex="0" role="button" aria-label="Tour du Gardien, boss final' + (ou ? '' : ' (pas encore ouverte)') + '" transform="translate(' + X(i) + ' ' + Y(i) + ')">' +
          '<ellipse cx="0" cy="8" rx="80" ry="54" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><path d="M-56 30 L0 -34 L56 30Z" fill="#22223b" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linejoin="round"/><rect x="-34" y="4" width="68" height="30" fill="#22223b"/><path d="M-12 34v-18a12 12 0 0 1 24 0v18" fill="' + (ou ? '#ffb703' : '#4a4a6a') + '"/>' +
          (ou ? '' : '<text y="-2" text-anchor="middle" font-size="22">🔒</text>') + '<text class="cd-lbl" y="68">Tour du Gardien</text><text class="cd-sub" y="82">' + (ou ? (tot.finalBattu ? 'Gardien vaincu · rejouer' : 'Ouverte ! Affronte le Gardien') : 'Boss final · bats les boss des îles') + '</text></g>';
        return; }
      const e = etatRegion(r), jouable = r.missions.length > 0, fin = finie(r), actu = r === cur;
      fond += '<g class="cd-ile' + (jouable ? '' : ' brume') + '" id="cd-i' + i + '" tabindex="0" role="button" aria-label="' + esc(r.nom) + (jouable ? '' : ' (bientôt)') + '" transform="translate(' + X(i) + ' ' + Y(i) + ')">' +
        '<ellipse cx="0" cy="6" rx="86" ry="58" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/><ellipse cx="0" cy="6" rx="76" ry="50" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>' +
        '<path d="' + BLOB + '" fill="#f3d9a4"/><path d="' + GAZON + '" fill="' + (jouable ? r.c : '#4b6a73') + '"/>' + (jouable ? '<path d="' + GAZON + '" fill="#2a8a4e" opacity=".72"/>' + arbres('#1f6b3a') : '') +
        (fin ? '<g transform="translate(0 2)"><rect x="-10" y="-8" width="20" height="14" fill="#fff"/><path d="M-13-8L0-20 13-8Z" fill="#ef476f"/><rect x="-3" y="-1" width="6" height="7" fill="#7a4a21"/></g>' : '') +
        (actu && jouable && !fin ? '<g class="cd-puls"><circle cx="40" cy="-30" r="12" fill="#ff2d55" stroke="#fff" stroke-width="2.5"/><text x="40" y="-25" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">!</text></g>' : '') +
        (fin ? '<g transform="translate(-52 -34)"><circle r="13" fill="#ffc233" stroke="#fff" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" fill="#7a4a00">★</text></g>' : (jouable && r.boss && !e.boss && e.bossOuvert ? '<g transform="translate(-52 -34)" class="cd-puls"><circle r="13" fill="#ff2d55" stroke="#fff" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="13">⚔</text></g>' : '')) +
        (jouable ? '' : '<g class="cd-brume"><ellipse cx="0" cy="4" rx="92" ry="62" fill="url(#cd-br)"/><ellipse cx="-30" cy="-8" rx="46" ry="26" fill="url(#cd-br)"/><ellipse cx="36" cy="14" rx="48" ry="28" fill="url(#cd-br)"/></g><text y="12" text-anchor="middle" font-size="26">🔒</text>') +
        '<text class="cd-lbl" y="74">' + esc(courtRegion(r)) + '</text><text class="cd-sub" y="88">' + (jouable ? esc(r.sous) : 'Bientôt') + '</text></g>';
    });
    fond += '<g id="cd-hero"><g class="cd-bob"><ellipse cx="0" cy="22" rx="16" ry="5" fill="#000" opacity=".35"/><g transform="translate(-23 -26)">' + (comp ? svgComp(comp.c, accs, 46, 'joie') : '') + '</g></g></g>';
    const ic = Math.max(0, R.indexOf(cur));
    const msg = !tot.cles ? 'Commence par l’île du Départ, ou va directement à l’île du chapitre que tu étudies en classe. Toutes les îles sont ouvertes !' : 'Ton île du moment : <b>' + esc(courtRegion(cur)) + (cur.num ? ' · ' + esc(cur.nom) : '') + '</b>. On y va ?';
    app.innerHTML = '<div class="exp-page exp-cahier exp-nuit">' + enteteExp('#', 'Expédition · ' + niv, 'La carte des îles',
      '<div class="exp-compteurs"><span class="exp-c sombre">' + icoEtoile(true, 16) + tot.etoiles + '</span><span class="exp-c">' + icoCle + tot.cles + '</span></div>') +
      (cl ? '<p class="exp-classe-ligne">' + cl + '</p>' : '') +
      '<section class="exp-proch ch-proch">' + (bulleComp(niv, msg, 'joie') || '<div><strong>' + msg + '</strong></div>') + '<div class="btn-row"><button class="btn btn-primary" id="cd-aller">Aller à mon île</button></div></section>' +
      '<div class="cd-zone"><svg class="cd-svg" id="cd-svg" viewBox="0 0 390 ' + haut + '" role="group" aria-label="Carte de l’Expédition">' + fond + '</svg></div>' +
      '<div class="cd-sheet" id="cd-sheet" role="dialog" aria-live="polite"></div></div>';
    const svg = app.querySelector('#cd-svg'), hero = app.querySelector('#cd-hero'), sheet = app.querySelector('#cd-sheet'); let pos = ic, occupe = false;
    const poser = (x, y) => hero.setAttribute('transform', 'translate(' + x + ' ' + y + ')'), poserSur = (i) => poser(X(i) + 4, Y(i) - 6);
    poserSur(pos);
    const suivre = (y) => { const rc = svg.getBoundingClientRect(), d = rc.top + y * rc.width / 390 - innerHeight * 0.4; if (Math.abs(d) > 6) window.scrollBy(0, d); };
    const fermer = () => { sheet.classList.remove('on'); document.body.classList.remove('cd-ouvert'); };
    const montrer = (couleur, html) => { sheet.style.setProperty('--c', couleur); sheet.innerHTML = '<button class="cd-x" aria-label="Fermer">✕</button>' + html; sheet.classList.add('on'); document.body.classList.add('cd-ouvert'); sheet.querySelector('.cd-x').onclick = fermer; const go = sheet.querySelector('.cd-go'); if (go) go.focus({ preventScroll: true }); };
    const ouvrir = (i) => {
      if (i === n) { const ou = tot.finalOuvert;
        montrer('#ffb703', '<small>Boss final</small><h2>Tour du Gardien</h2>' + (ou ? '<p class="cd-p">' + (tot.finalBattu ? 'Tu as vaincu le Gardien. Tu peux le rejouer !' : 'Toutes les îles à boss sont battues : le Gardien t’attend !') + '</p><button class="cd-go" id="cd-final">' + (tot.finalBattu ? 'Rejouer' : 'Affronter') + '</button>' : '<p class="cd-p">Bats les boss des îles pour ouvrir la tour (' + tot.bossRegions + ' sur ' + tot.nbRegions + ').</p>'));
        const f = sheet.querySelector('#cd-final'); if (f) f.onclick = () => lancerExp(tot.final, 2); return; }
      const r = R[i], e = etatRegion(r);
      if (!r.missions.length) { montrer('#9fb3ff', '<small>Île ' + (i + 1) + ' / ' + n + '</small><h2>' + esc(r.nom) + '</h2><p class="cd-p">Cette île arrive bientôt.</p>'); return; }
      const ms = e.et.map((st, k) => '<span class="cd-mi' + (st ? ' ok' : '') + '"><i>' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</i>Mission ' + (k + 1) + '</span>').join('');
      const boss = r.boss ? '<span class="cd-mi' + (e.boss ? ' ok' : e.bossOuvert ? ' ouvert' : '') + '"><i>' + (e.boss ? '✓' : e.bossOuvert ? '⚔' : '🔒') + '</i>Boss</span>' : '';
      montrer(r.c, '<small>Île ' + (i + 1) + ' / ' + n + ' · ' + esc(r.sous) + '</small><h2>' + esc(r.nom) + '</h2><div class="cd-ms">' + ms + boss + '</div><a class="cd-go" href="#exp-' + r.id + '">' + (finie(r) ? 'Rejouer' : e.cles ? 'Continuer' : 'Entrer') + '</a>');
    };
    const marcher = (a, b, fin) => {
      if (calme() || a === b) { pos = b; poserSur(b); suivre(Y(b)); fin(); return; }
      const sens = b > a ? 1 : -1, etapes = []; for (let i = a; i !== b; i += sens) etapes.push([sens > 0 ? i : i - 1, sens < 0]);
      let k = 0; app.classList.add('cd-marche');
      (function suite() {
        if (k >= etapes.length || !document.body.contains(hero)) { app.classList.remove('cd-marche'); pos = b; if (document.body.contains(hero)) poserSur(b); fin(); return; }
        const [id, rev] = etapes[k++], p = svg.querySelector('#cd-s' + id), L = p.getTotalLength(), d = Math.min(L * 3.2, 1800 / etapes.length), t0 = performance.now();
        (function f(t) { const u = Math.min(1, (t - t0) / d), pt = p.getPointAtLength(rev ? L * (1 - u) : L * u); poser(pt.x, pt.y - 6); suivre(pt.y); if (u < 1 && document.body.contains(hero)) requestAnimationFrame(f); else suite(); })(t0);
      })();
    };
    const aller = (i) => { if (occupe) return; fermer(); occupe = true; marcher(pos, i, () => { occupe = false; ouvrir(i); }); };
    noeuds.forEach(({ i }) => { const g = svg.querySelector('#cd-i' + i); g.onclick = () => aller(i); g.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); aller(i); } }; });
    app.querySelector('#cd-aller').onclick = () => aller(ic);
    window.scrollTo(0, 0);
    setTimeout(() => { if (document.body.contains(svg)) { const rc = svg.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, scrollY + rc.top + Y(ic) * rc.width / 390 - innerHeight * 0.4), behavior: 'auto' }); } }, 60);
    chargerAccueil(() => { if (app.querySelector('.cd-zone') && location.hash === '#exp') vueCarteExp(); });
  }
  function vueCarteExp() {
    const moi = getMoi(), niv = nivExp(), R = regionsExp(niv);
    if (!moi || !R) { location.hash = ''; return; }
    if (!compDe()) return vueCompIntro(niv, vueCarteExp); // première visite : le compagnon se présente
    return vueCarteDessus(niv, R);
    const tot = totauxExp(niv), cl = texteClasseExp();
    const svg = '<svg class="exp-svg" viewBox="0 0 390 560" aria-hidden="true"><path d="M110 92 C 190 110, 250 120, 282 178 S 250 300, 160 296 S 70 380, 118 440 S 260 470, 292 500" fill="none" stroke="#22223b" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      R.map((g) => '<path d="' + g.ile + '" fill="' + g.fond + '" stroke="' + g.c + '" stroke-width="2.2" transform="translate(' + (g.x + 75) + ' ' + (g.y + 46) + ') scale(1.22) translate(' + (-g.x - 75) + ' ' + (-g.y - 46) + ')"/>').join('') +
      '<path d="M248 468 l 44 -46 l 44 46 v 52 h -88z" fill="#22223b" stroke="#22223b" stroke-width="2.6" stroke-linejoin="round"/><path d="M276 520 v -26 a 16 16 0 0 1 32 0 v 26" fill="' + (tot.finalOuvert ? '#ffb703' : '#4a4a6a') + '" stroke="#22223b" stroke-width="2.4"/>' +
      '<g transform="translate(330 46)" stroke="#22223b" stroke-width="2" fill="none"><circle r="20" fill="#ffffff"/><path d="M0 -15 L5 0 L0 15 L-5 0Z" fill="#d64a5c" stroke-linejoin="round"/></g></svg>';
    const labels = R.map((g, k) => {
      const reg = R[k], e = etatRegion(reg), jouable = reg.missions.length > 0;
      const pastille = !jouable ? '<span class="exp-pastille vide">Bientôt</span>' : e.boss ? '<span class="exp-pastille" style="background:' + g.c + '">' + e.etoiles + ' ★ · boss battu</span>'
        : '<span class="exp-pastille' + (e.cles ? '" style="background:' + g.c : ' contour" style="color:' + g.c + ';border-color:' + g.c) + '">' + e.cles + '/' + reg.missions.length + (e.cles ? ' · en cours' : ' · à explorer') + '</span>';
      const inner = '<strong>' + esc(g.nom) + '</strong><small style="color:' + g.c + '">' + esc(reg.sous) + '</small>' + pastille;
      return jouable ? '<a class="exp-lieu" href="#exp-' + g.id + '" style="left:' + g.x + 'px;top:' + g.y + 'px">' + inner + '</a>' : '<div class="exp-lieu bientot" style="left:' + g.x + 'px;top:' + g.y + 'px">' + inner + '</div>';
    }).join('');
    // prochaine mission conseillée
    // la suite de la région jouée en dernier (sinon celle où l'élève a le plus avancé) ; rien de joué : l'élève choisit sa région
    const suiteDe = (reg) => { const e = etatRegion(reg), i = e.et.findIndex((x) => !x);
      return i >= 0 ? { reg, t: reg.missions[i], i } : e.bossOuvert && !e.boss ? { reg, t: reg.boss, boss: true } : null; };
    const derniere = R.find((r) => r.id === store.get('expDerniere:' + idEleve(), null));
    const commencees = R.filter((r) => etatRegion(r).cles > 0).sort((a, b) => etatRegion(b).cles - etatRegion(a).cles);
    let proch = null;
    [derniere].concat(commencees).some((r) => r && (proch = suiteDe(r)));
    if (!proch && tot.finalOuvert && !tot.finalBattu) proch = { reg: { id: 'tour', nom: 'Tour du Gardien' }, t: tot.final, boss: true, final: true };
    const rienFait = !tot.cles && !derniere;
    app.innerHTML = '<div class="exp-page exp-cahier">' + enteteExp('#', 'Expédition · ' + niv, 'La carte',
      '<div class="exp-compteurs"><span class="exp-c sombre">' + icoEtoile(true, 16) + tot.etoiles + '</span><span class="exp-c">' + icoCle + tot.cles + '</span></div>') +
      (cl ? '<p class="exp-classe-ligne">' + cl + '</p>' : '') +
      '<div class="exp-carte-zone">' + svg + labels + (tot.finalOuvert ? '<button class="exp-lieu tour ouverte" id="exp-final"><strong>Tour du Gardien</strong><small>' + (tot.finalBattu ? 'Gardien vaincu ★ · rejouer' : 'Ouverte ! Affronte le Gardien') + '</small></button>'
        : '<div class="exp-lieu tour"><strong>Tour du Gardien</strong><small>Boss final · ' + tot.bossRegions + ' boss sur ' + tot.nbRegions + ' battus</small></div>') + '</div>' +
      (rienFait ? '<section class="exp-proch"><div><strong>Choisis ta première région sur la carte</strong><small>Commence par ce que tu préfères : nombres, géométrie, calcul ou données. Toutes les régions sont ouvertes.</small></div></section>'
        : proch ? '<section class="exp-proch"><div><small>' + (proch.boss ? 'Le boss t’attend' : 'Prochaine mission') + '</small><strong>' + esc(proch.reg.nom.split(' ')[0]) + ' · ' + esc(proch.boss ? proch.t.nomCourt : 'Mission ' + (proch.i + 1) + ' : ' + proch.t.nomCourt) + '</strong></div>' +
        (proch.final ? '<button class="btn btn-primary" id="exp-final2">Go</button>' : '<a class="btn btn-primary" href="#exp-' + proch.reg.id + '">Go</a>') + '</section>' : (tot.finalBattu ? '<section class="exp-proch"><div><strong>Bravo, tu as terminé l’expédition !</strong><small>Tu peux rejouer les missions pour gagner toutes les étoiles.</small></div></section>'
        : '<section class="exp-proch"><div><strong>Continue sur la carte</strong><small>Choisis une autre région à explorer.</small></div></section>')) + '</div>';
    ['#exp-final', '#exp-final2'].forEach((sel) => { const bt = app.querySelector(sel); if (bt) bt.onclick = () => lancerExp(tot.final, 2); });
    const pc = app.querySelector('.exp-proch'); if (pc && compActif(niv)) pc.insertAdjacentHTML('afterbegin', svgComp(compDe().c, accComp(niv), 46, 'joie'));
    window.scrollTo(0, 0);
    chargerAccueil(() => { if (app.querySelector('.exp-page') && location.hash === '#exp') vueCarteExp(); });
  }
  function vueRegionExp(rid) {
    const moi = getMoi(), niv = nivExp(), R = regionsExp(niv);
    const k = R ? R.findIndex((g) => g.id === rid) : -1;
    if (!moi || !R || k < 0 || !R[k].missions.length) { location.hash = 'exp'; return; }
    const g = R[k], reg = R[k], e = etatRegion(reg), nb = reg.missions.length;
    const pos = reg.missions.map((t, i) => ({ x: i % 2 ? 300 : 90, y: 50 + i * 104 }));
    const yBoss = 50 + nb * 104 + 20;
    const chemin = 'M' + pos.map((p) => p.x + ' ' + p.y).join(' L') + ' L195 ' + yBoss;
    const noeuds = reg.missions.map((t, i) => {
      const et = e.et[i], ouvert = i === 0 || e.et[i - 1] > 0, cote = i % 2 ? ' droite' : '';
      const etoiles = [1, 2, 3].map((s) => icoEtoile(s <= et, 15)).join('');
      if (!ouvert) return '<div class="exp-noeud verrou' + cote + '" style="top:' + (pos[i].y - 30) + 'px"><span class="exp-rond verrou">' + icoCadenas + '</span><span class="exp-n-txt"><b>' + (i + 1) + ' · ' + esc(t.nomCourt) + '</b><small>après la mission ' + i + '</small></span></div>';
      const actuel = !et;
      return '<button class="exp-noeud' + cote + (actuel ? ' actuel' : '') + '" data-mission="' + i + '" style="top:' + (pos[i].y - 30) + 'px"><span class="exp-rond' + (actuel ? ' jaune' : '') + '" style="' + (et ? 'background:' + g.c : '') + '">' + (et ? icoOk : (i + 1)) + '</span>' +
        '<span class="exp-n-txt"><b>' + (et ? (i + 1) + ' · ' : '') + esc(t.nomCourt) + '</b><small>' + (et ? '<span class="exp-etoiles">' + etoiles + '</span>' + (et < 3 ? ' · rejouer' : '') : t.n + ' questions · ' + reglesDe(niv).coeurs + ' cœurs') + '</small></span></button>';
    }).join('');
    const b = reg.boss, porte = '<svg width="86" height="70" viewBox="0 0 86 70" aria-hidden="true"><path d="M8 68 V34 a35 30 0 0 1 70 0 V68z" fill="#22223b"/><path d="M26 68 V40 a17 15 0 0 1 34 0 V68z" fill="' + (e.bossOuvert ? '#ffb703' : '#4a4a6a') + '"/></svg>';
    const manque = Math.min(reglesDe(niv).cles, nb) - e.cles;
    const bossBloc = b ? (e.bossOuvert ? '<button class="exp-boss-porte" data-boss="1" style="top:' + (yBoss - 20) + 'px">' + porte + '<b>' + (e.boss ? 'Revoir le boss : ' + esc(b.nomCourt) : 'Affronter ' + esc(leBoss(b))) + '</b></button>'
      : '<div class="exp-boss-porte ferme" style="top:' + (yBoss - 20) + 'px">' + porte + '<b>Porte du boss · ' + manque + ' clé' + (manque > 1 ? 's' : '') + ' à trouver</b></div>') : '';
    app.innerHTML = '<div class="exp-page exp-cahier exp-nuit">' + enteteExp('#exp', (reg.num ? 'Île ' + reg.num : /^Île/.test(reg.nom) ? 'Île' : 'Région') + ' · ' + esc(reg.sous), esc(g.nom), '', 'background:' + g.c + ';color:#fff') +
      '<div class="exp-pills" style="background:' + g.c + '"><span>★ ' + e.etoiles + ' / ' + e.max + '</span><span>Clés ' + e.cles + ' / ' + nb + '</span><span>Boss : ' + (e.boss ? 'battu' : e.bossOuvert ? 'ouvert' : Math.min(reglesDe(niv).cles, nb) + ' clés pour l’ouvrir') + '</span></div>' +
      '<div class="exp-region-zone" style="height:' + (yBoss + 110) + 'px"><svg class="exp-svg" viewBox="0 0 390 ' + (yBoss + 110) + '" style="height:' + (yBoss + 110) + 'px" aria-hidden="true"><path d="' + chemin + '" fill="none" stroke="#22223b" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round"/></svg>' +
      noeuds + bossBloc + '</div></div>';
    app.querySelectorAll('[data-mission]').forEach((bt) => bt.onclick = () => lancerExp(reg.missions[+bt.dataset.mission], 2));
    const bb = app.querySelector('[data-boss]'); if (bb) bb.onclick = () => lancerExp(b, 2);
    window.scrollTo(0, 0);
  }
  // Lancer une mission (porte : 1 calme, 2 normale, 3 risquée ; evt : coffre ou piège derrière la porte mystère)
  let expProchain = null;
  function lancerExp(t, porte, evt) { expProchain = { evt: evt || null }; if (t.exp.region !== 'tour') store.set('expDerniere:' + idEleve(), t.exp.region); demarrer(t, porte); }
  function debutExp() { // appelé par demarrer, avant la première question
    const t = S.t, evt = expProchain && expProchain.evt; expProchain = null;
    S.coeurs = reglesDe(t.exp.niv).coeurs || 3; S.erreurs = 0; S.pouceUtilise = false;
    if (t.exp.type === 'boss') { S.pv = t.exp.pv; S.evtTxt = t.exp.replique; return; }
    if (evt === 'coffre') { S.coeurs++; S.evtTxt = 'Coffre ! Derrière la porte mystère, un cœur en plus : tu commences avec ' + S.coeurs + ' cœurs.'; }
    else if (evt === 'piege') { S.piege = true; S.evtTxt = 'Piège ! La première question vient de la porte risquée.'; }
    else if (S.lvl === 1) S.evtTxt = 'Porte calme : des questions plus simples, 2 étoiles au maximum.';
    else if (S.lvl === 3) S.evtTxt = 'Porte risquée : des questions plus difficiles, jusqu’à 3 étoiles.';
    else if (t.exp.intro) S.evtTxt = t.exp.intro;
  }
  const coeursHTML = () => '<span class="exp-coeurs" id="exp-coeurs" aria-label="' + S.coeurs + ' cœurs">' + Array.from({ length: Math.max(reglesDe(S.t.exp.niv).coeurs || 3, S.coeurs) }, (_, i) => icoCoeur(i < S.coeurs)).join('') + '</span>';
  const bossHTML = () => { const t = S.t; if (!t.exp || t.exp.type !== 'boss') return '';
    return '<div class="exp-boss-bandeau">' + EXPE.bossSvg[t.exp.svg] + '<div class="exp-boss-info"><strong>' + esc(t.nomCourt) + '</strong><div class="exp-pv-l"><span>Vie du boss</span><span id="exp-pv-n">' + Math.max(0, S.pv) + ' / ' + t.exp.pv + '</span></div>' +
      '<div class="exp-pv"><i id="exp-pv" style="width:' + Math.max(0, S.pv) / t.exp.pv * 100 + '%"></i></div>' + (S.i === 0 ? '<p>' + esc(S.evtTxt) + '</p>' : S.serie >= 3 ? '<p class="combo">Série de ' + S.serie + ' : chaque bonne réponse frappe deux fois plus fort !</p>' : '') + '</div></div>'; };
  function apresReponseExp(juste) { // cœurs, vie du boss, fin anticipée
    const t = S.t; S.expMsg = '';
    if (!juste) { S.coeurs--; S.erreurs++; S.expMsg = S.coeurs > 0 ? 'Aïe : −1 cœur. Il t’en reste ' + S.coeurs + '.' : 'Plus de cœur…'; }
    else if (t.exp.type === 'boss') { const coup = S.serie >= 3 ? 2 : 1; S.pv -= coup; S.expMsg = coup === 2 ? 'Coup critique : −2 points de vie pour le boss !' : 'Touché : −1 point de vie pour le boss.'; }
    const c = document.getElementById('exp-coeurs'); if (c) c.outerHTML = coeursHTML();
    const pv = document.getElementById('exp-pv'); if (pv) { pv.style.width = Math.max(0, S.pv) / t.exp.pv * 100 + '%'; document.getElementById('exp-pv-n').textContent = Math.max(0, S.pv) + ' / ' + t.exp.pv; }
    if (S.coeurs <= 0 || (t.exp.type === 'boss' && S.pv <= 0)) S.n = S.i + 1; // fin de la mission ou du combat
  }
  // Fin d'une mission ou d'un combat : XP, meilleur score, envoi au tableur, puis portes ou retour
  function bilanExp() {
    const t = S.t, score = S.score, n = S.n, boss = t.exp.type === 'boss', victoire = boss && S.pv <= 0, reussie = !boss && S.coeurs > 0 && n === t.n;
    effacer(t);
    if (boss) S.lvl = victoire ? 3 : 1;
    const accAvant = accComp(t.exp.niv);
    const avant = boss ? false : etoilesMission(t) > 0;
    const best = getBest(t.id, S.lvl); if (!best || score / n > best.s / best.t || (score / n === best.s / best.t && n > best.t)) setBest(t.id, S.lvl, { s: score, t: n });
    const moi = getMoi(), gain = xpSerie(score, n);
    let semV = false;
    if (moi) {
      const p0 = getProfil(moi), auj = jourLocal(), hier = jourLocal(new Date(Date.now() - 864e5));
      const p1 = { xp: p0.xp + gain, jours: p0.d === auj ? p0.jours || 1 : p0.d === hier ? (p0.jours || 0) + 1 : 1, d: auj, sem: Object.assign({}, p0.sem) };
      semV = compterSemaine(p1.sem, Date.now()); store.set('xp:' + cleMoi(moi), p1); finSerieSync();
    }
    const file = store.get('file', []), envoi = !!C.urlScript && !!moi;
    if (envoi) file.push({ id: uid(), date: new Date().toISOString(), prenom: moi.prenom, classe: moi.classe, themeId: t.id, theme: t.titre, niveau: S.lvl, niveauNom: t.niveaux[S.lvl - 1].nom,
      score, total: n, duree: Math.round((Date.now() - S.debut) / 1000), detail: boss ? (victoire ? 'victoire' : 'défaite') : (reussie ? 'réussie' : 'échouée') });
    let bonus = false; // première victoire contre ce boss : +100 XP et un trophée
    if (victoire && moi && !getBest('bonus-' + t.id, 1)) {
      bonus = true; setBest('bonus-' + t.id, 1, { s: 8, t: 10 });
      const p = getProfil(moi); p.xp = (p.xp || 0) + 100; store.set('xp:' + cleMoi(moi), p);
      if (envoi) file.push({ id: 'bonusexp-' + uid(), date: new Date().toISOString(), prenom: moi.prenom, classe: moi.classe, themeId: 'bonus-' + t.id, theme: 'Bonus expédition · ' + t.nomCourt, niveau: 1, niveauNom: '+100 XP', score: 8, total: 10, duree: 0, detail: 'bonus' });
    }
    if (envoi) store.set('file', file);
    const niv = t.exp.niv, R = regionsExp(niv), tour = t.exp.region === 'tour';
    const reg = tour ? { id: 'tour', nom: 'Tour du Gardien', missions: [] } : R.find((r) => r.id === t.exp.region), g = tour ? { nom: 'Tour du Gardien' } : reg;
    const retour = tour ? '#exp' : '#exp-' + reg.id;
    const recap = '<details class="card recap"><summary>Revoir mes réponses</summary><ol>' + S.hist.map((h, i) => '<li><span class="n">' + (i + 1) + '.</span><span>' + h.enonce + '</span><span class="' + (h.juste ? 'ok">✓' : 'ko">✗ ' + h.att) + '</span></li>').join('') + '</ol></details>';
    const jdMsg = (reussie || victoire ? jdMessage(jdCredit(t.id)) : '') + htmlFinSerie(reussie || victoire || score >= Math.ceil(0.6 * n));
    const xpLigne = '<p class="exp-xp">+' + gain + ' XP' + (bonus ? ' · <b>+100 XP de bonus</b>' : '') + (semV ? ' · 📅 semaine validée !' : '') + '</p>' + jdMsg;
    const envoiLigne = '<p class="send" id="send">' + (C.urlScript ? 'Envoi à ton professeur…' : 'Mode démonstration : le résultat n’est pas envoyé.') + '</p>';
    let corps;
    if (boss) {
      corps = '<section class="exp-fin boss' + (victoire ? ' gagne' : '') + '">' + EXPE.bossSvg[t.exp.svg] + '<span class="exp-sur">' + esc(g.nom) + '</span><h1>' + (victoire ? 'Victoire !' : 'Le boss a gagné cette fois…') + '</h1>' +
        '<p>' + (victoire ? (tour ? 'Tu as vaincu le Gardien du Grand Carreau : l’expédition de ' + niv + ' est terminée. Bravo, explorateur !' : 'Tu as battu ' + esc(leBoss(t)) + ' avec ' + score + ' bonnes réponses.') + (bonus ? ' Un nouveau trophée rejoint ton profil.' : '') : 'Il lui restait ' + S.pv + ' point' + (S.pv > 1 ? 's' : '') + ' de vie. ' + (tour ? 'Rejoue des missions de toutes les régions' : 'Revois les missions de la région') + ' et retente ta chance !') + '</p>' + xpLigne + '</section>' +
        '<div class="btn-row">' + (victoire ? '<a class="btn btn-primary" href="#profil">Voir mes trophées</a><a class="btn" href="#exp">Retour à la carte</a>' : '<button class="btn btn-primary" id="exp-encore">Retenter le combat</button><a class="btn" href="' + retour + '">' + (tour ? 'Retour à la carte' : 'Retour à la région') + '</a>') + '</div>';
    } else if (reussie) {
      const et = Math.min(reglesDe(niv).etoiles(S.erreurs), S.lvl === 1 ? 2 : 3), i = t.exp.i, suiv = reg.missions[i + 1], e = etatRegion(reg);
      corps = '<section class="exp-fin"><span class="exp-sur">' + esc(courtRegion(reg)) + ' · Mission ' + (i + 1) + '</span><h1>Mission réussie !</h1><div class="exp-etoiles grande" aria-label="' + et + ' étoiles sur 3">' + [1, 2, 3].map((s) => icoEtoile(s <= et, 36)).join('') + '</div>' +
        '<p>' + score + ' bonnes réponses sur ' + n + (avant ? '' : ' · une nouvelle clé') + '</p>' + xpLigne + '</section>';
      if (suiv) corps += '<h2 class="exp-h2">Choisis ta porte pour la mission ' + (i + 2) + ' : ' + esc(suiv.nomCourt) + '</h2><div class="exp-portes">' +
        '<button class="exp-porte calme" data-porte="1">' + svgPorte('#14866d', '#e2f3e9', '') + '<span><b>La porte calme</b><span>Questions plus simples. 2 étoiles au maximum.</span></span></button>' +
        '<button class="exp-porte risquee" data-porte="3">' + svgPorte('#bf3a2b', '#fbe6e2', '<path d="M26 44 l6 -10 6 10 -6 10z" fill="#ffb703" stroke="#22223b" stroke-width="1.8" stroke-linejoin="round"/>') + '<span><b>La porte risquée</b><span>Questions plus difficiles, jusqu’à 3 étoiles.</span></span></button>' +
        '<button class="exp-porte mystere" data-porte="m">' + svgPorte('#8338ec', '#f1e8fd', '<text x="32" y="64" text-anchor="middle" font-weight="900" font-size="26" fill="#22223b">?</text>') + '<span><b>La porte mystère</b><span>Un coffre (un cœur en plus)… ou un piège !</span></span></button></div>';
      else corps += e.bossOuvert && !e.boss ? '<div class="btn-row"><button class="btn btn-primary" id="exp-boss">Affronter ' + esc(leBoss(reg.boss)) + '</button></div>' : '';
      corps += '<div class="btn-row"><a class="btn" href="#exp-' + reg.id + '">Retour à la région</a></div>';
    } else {
      corps = '<section class="exp-fin rate"><span class="exp-sur">' + esc(courtRegion(reg)) + ' · Mission ' + (t.exp.i + 1) + '</span><h1>Mission échouée</h1><p>Tu as perdu tes cœurs après ' + n + ' question' + (n > 1 ? 's' : '') + '. Ce n’est pas grave : entraîne-toi un peu, puis retente.</p>' + xpLigne + '</section>' +
        '<div class="btn-row"><button class="btn btn-primary" id="exp-encore">Réessayer</button>' + (t.lien ? '<a class="btn" href="#ex-' + esc(t.lien) + '">S’entraîner sur l’exerciseur</a>' : '') + '<a class="btn" href="#exp-' + reg.id + '">Retour à la région</a></div>';
    }
    const accApres = accComp(niv), nouvelAcc = accApres.n > accAvant.n ? ACCESSOIRES[accApres.n - 1] : accApres.couronne && !accAvant.couronne ? 'une couronne' : '';
    const mot = boss ? (victoire ? (nouvelAcc ? 'Grâce à toi, je gagne ' + nouvelAcc + ' ! Merci !' : 'Quelle victoire ! Tu as été génial.') : 'Ce boss est coriace… On s’entraîne et on revient plus forts !')
      : reussie ? auHasard(['Bravo, mission accomplie !', 'Super travail !', 'Tu progresses vite !']) : 'On réessaie ensemble ? Tu peux aussi t’entraîner un peu avant.';
    const bulle = bulleComp(niv, esc(mot), boss && !victoire || (!boss && !reussie) ? 'triste' : 'joie');
    app.innerHTML = '<div class="wrap exp-bilan">' + corps.replace('</section>', '</section>' + bulle) + envoiLigne + recap + '</div>';
    const enc = app.querySelector('#exp-encore'); if (enc) enc.onclick = () => lancerExp(t, boss ? 2 : S.lvl);
    const eb = app.querySelector('#exp-boss'); if (eb) eb.onclick = () => lancerExp(reg.boss, 2);
    app.querySelectorAll('[data-porte]').forEach((bt) => bt.onclick = () => { const p = bt.dataset.porte, suiv = reg.missions[t.exp.i + 1];
      if (p === 'm') lancerExp(suiv, 2, Math.random() < 0.6 ? 'coffre' : 'piege'); else lancerExp(suiv, +p); });
    window.scrollTo(0, 0);
    if (envoi) envoyer().then((etat) => { const el = document.getElementById('send'); if (!el) return;
      if (etat === 'ok') { el.textContent = 'Résultat envoyé à ton professeur.'; el.className = 'send ok'; } else { el.textContent = 'Pas de connexion : ton résultat sera envoyé plus tard.'; el.className = 'send wait'; } });
    S = null;
  }
  // Grand bandeau de l'Expédition sur l'accueil (comme celui du brevet blanc), au-dessus de l'identification.
  // 4e : toujours ; 3e : dès que le bandeau du brevet blanc a disparu (après le 11 janvier).
  const bandeauExpVisible = (niveau) => !!regionsExp(niveau) && !pourBB(niveau);
  function bandeauExp(niveau) {
    if (!bandeauExpVisible(niveau)) return '';
    const moi = getMoi();
    if (!moi) return '<div class="bb-bandeau exp-bandeau"><span class="bb-j exp-j" aria-hidden="true">' + icoEtoile(true, 30) + '</span><span class="bb-txt"><strong>L’Expédition des Grands Carreaux</strong>' +
      '<span>Missions, portes à choisir et boss à battre. Inscris-toi juste en dessous pour partir à l’aventure !</span></span></div>';
    const tot = totauxExp(niveau), R = regionsExp(niveau), nbM = R.reduce((a, r) => a + r.missions.length, 0), cl = texteClasseExp();
    return '<a class="bb-bandeau exp-bandeau" href="#exp"><span class="bb-j exp-j"><small>★</small>' + tot.etoiles + '</span>' +
      '<span class="bb-txt"><strong>L’Expédition des Grands Carreaux</strong>' +
      '<span>' + (tot.cles ? (tot.finalBattu ? 'Expédition terminée : bravo ! Rejoue pour gagner toutes les étoiles.' : 'Continue ton aventure : missions, portes et boss t’attendent.') : 'Missions, portes à choisir et boss à battre : choisis ta région et pars à l’aventure !') + '</span>' +
      (cl ? '<span class="exp-b-classe">' + cl + '</span>' : '') +
      '<span class="bb-ligne-prog"><span class="bb-prog"><i style="width:' + Math.round(tot.cles / nbM * 100) + '%"></i></span><small>' + tot.cles + '/' + nbM + ' missions · ' + tot.boss + ' boss</small></span>' +
      '</span><span class="bb-go">Je joue <span aria-hidden="true">→</span></span></a>';
  }
  // Conseils du prof : l'Expédition (en entier ou une région) et les révisions du brevet blanc peuvent être conseillées
  function consSpeciaux() {
    const L = [];
    if (EXPE) Object.keys(EXPE.niveaux).forEach((nv) => { const R = EXPE.niveaux[nv].filter((r) => r.missions.length);
      L.push({ id: 'expedition', titre: 'L’Expédition des Grands Carreaux', classes: [nv], parties: true, c: '#3a5bd9',
        niveaux: [{ nom: 'La carte (au choix)', court: 'au choix' }].concat(R.map((g) => ({ nom: (g.num ? 'Île ' + g.num + ' · ' : '') + g.nom, court: (g.num ? 'Île ' + g.num + ' · ' : '') + g.nom }))),
        lien: (l) => (l === 1 ? '#exp' : '#exp-' + R[l - 2].id),
        fait: (niv, l) => { if (l === 1) return EXPE.finals[nv] ? bossBattu(EXPE.finals[nv]) : false; const g = R[l - 2]; return g.boss ? bossBattu(g.boss) : etatRegion(g).cles === g.missions.length; },
        txtFait: (l) => (l === 1 ? '✓ Gardien vaincu' : '✓ terminé') }); });
    if (BB) L.push({ id: 'brevet-blanc', titre: 'Révisions du brevet blanc', classes: ['3e'], parties: true, c: '#8338ec', fin: finBB(),
      niveaux: [{ nom: 'Le planning (6 étapes)', court: 'planning' }, { nom: 'Partie 1 · Automatismes', court: 'Partie 1' }, { nom: 'Partie 2 · Sujet d’entraînement', court: 'Partie 2' }],
      lien: () => '#brevet-blanc',
      fait: (niv, l) => { if (l === 1) return nbEtapesOk() === BB.etapes.length; const b = getBest(BB.themes[l - 2].id, 1); return !!b && b.s >= Math.ceil(0.8 * b.t); },
      txtFait: () => '✓ réussi' });
    return L;
  }
  const consTheme = (id, niv) => consSpeciaux().find((x) => x.id === id && (!niv || x.classes.includes(niv))) || THEMES.find((x) => x.id === id && (!niv || x.classes.includes(niv)));
  // Espace prof : progression de chaque élève dans l'Expédition (toutes périodes ; filtres Classe et Élève)
  function tableauExpedition() {
    if (!EXPE) return '';
    const E = new Map(), dt = (t) => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    const theme = (id) => EXPE.themes.find((t) => t.id === id);
    donneesProf.forEach((l) => {
      if (!/^exp-/.test(l.themeId) || (F.classe && l.classe !== F.classe) || (F.q && !l.prenom.toLowerCase().includes(F.q))) return;
      const t = theme(l.themeId); if (!t) return;
      const e = E.get(l.cleEleve) || { cle: l.cleEleve, prenom: l.prenom, classe: l.classe, niv: t.exp.niv, et: {}, boss: {}, echecs: {}, n: 0, der: 0, derT: null };
      E.set(l.cleEleve, e); e.n++; if (l.t > e.der) { e.der = l.t; e.derT = t; }
      if (t.exp.type === 'boss') { if (+l.niveau === 3) e.boss[t.exp.region] = true; return; }
      const et = etoilesScore(t, l.score, l.total, +l.niveau), ok = et > 0;
      e.et[t.id] = Math.max(e.et[t.id] || 0, et);
      if (!ok) e.echecs[t.id] = (e.echecs[t.id] || 0) + 1;
    });
    const R = [...E.values()].sort(TRI.exp.col === 'der' ? (a, b) => (b.der - a.der) * TRI.exp.sens : (a, b) => a.classe.localeCompare(b.classe, 'fr', { numeric: true }) || a.prenom.localeCompare(b.prenom, 'fr'));
    const total = (e) => Object.values(e.et).reduce((a, b) => a + b, 0);
    const parRegion = (e, rid) => { const reg = (EXPE.niveaux[e.niv] || []).find((r) => r.id === rid); if (!reg) return { et: 0, cles: 0 };
      const ets = reg.missions.map((m) => e.et[m.id] || 0); return { et: ets.reduce((a, b) => a + b, 0), cles: ets.filter((x) => x > 0).length, n: reg.missions.length }; };
    const progression = (e) => (EXPE.niveaux[e.niv] || []).map((reg) => { const r = parRegion(e, reg.id); if (!r.cles && !e.boss[reg.id]) return '';
      return '<span class="exp-chip" style="--c:' + reg.c + '">' + esc(courtRegion(reg)) + ' · ' + r.et + ' ★ · ' + r.cles + '/' + r.n + (e.boss[reg.id] ? ' ✓' : '') + '</span>'; }).join(' ') || '·';
    // missions où l'élève bloque : au moins 2 échecs et pas encore réussie
    const bloque = (e) => Object.keys(e.echecs).filter((id) => e.echecs[id] >= 2 && !e.et[id]).map((id) => esc(theme(id).nomCourt) + ' <small>(' + e.echecs[id] + ' échecs)</small>').join('<br>');
    const nbBoss = R.reduce((a, e) => a + Object.keys(e.boss).length, 0), finis = R.filter((e) => e.boss.tour).length, aider = R.filter((e) => bloque(e)).length;
    return '<p class="jeu-note">Expédition des Grands Carreaux, depuis le début (le filtre Période ne s’applique pas). Progression : pour chaque région (4e, 3e) ou île (6e), les étoiles, les missions réussies et ✓ si le boss est battu. « À aider » : missions ratées au moins 2 fois et pas encore réussies.</p>' +
      '<div class="kpis"><div class="card kpi"><b>' + R.length + '</b><span>' + (R.length > 1 ? 'élèves ont commencé' : 'élève a commencé') + '</span></div><div class="card kpi"><b>' + nbBoss + '</b><span>boss battu' + (nbBoss > 1 ? 's' : '') + '</span></div><div class="card kpi"><b>' + finis + '</b><span>' + (finis > 1 ? 'ont vaincu' : 'a vaincu') + ' le Gardien</span></div><div class="card kpi"><b>' + aider + '</b><span>élève' + (aider > 1 ? 's' : '') + ' à aider</span></div></div>' +
      (R.length ? '<div class="card tablewrap"><table class="bb-prof exp-prof"><thead><tr><th>Élève</th><th>Classe</th><th>★</th><th>À aider</th><th>Progression (étoiles · missions réussies · ✓ boss battu)</th>' +
        '<th>Tour</th><th>Jouées</th><th><button class="tri actif" data-triexp="1">Dernière' + (TRI.exp.col === 'der' ? (TRI.exp.sens > 0 ? ' ▼' : ' ▲') : '') + '</button></th></tr></thead><tbody>' +
        R.map((e) => '<tr><td><button class="lien-eleve" data-fiche="' + esc(e.cle) + '">' + esc(e.prenom) + '</button></td><td>' + esc(e.classe) + '</td><td class="num"><b>' + total(e) + '</b></td><td class="exp-aider">' + (bloque(e) || '') + '</td>' +
          '<td class="exp-prog-cel">' + progression(e) + '</td>' +
          '<td class="num">' + (e.boss.tour ? '<span class="pill ok">✓</span>' : '·') + '</td><td class="num">' + e.n + '</td><td>' + (e.derT ? esc(e.derT.nomCourt) + ' <small>(' + dt(e.der) + ')</small>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="card empty">Aucun élève n’a encore commencé l’Expédition pour ces filtres.</div>');
  }
  const svgPorte = (c, fond, motif) => '<svg width="56" height="70" viewBox="0 0 64 78" aria-hidden="true"><path d="M4 76 V30 a28 26 0 0 1 56 0 V76z" fill="' + c + '" stroke="#22223b" stroke-width="2.6"/><path d="M16 76 V34 a16 15 0 0 1 32 0 V76z" fill="' + fond + '" stroke="#22223b" stroke-width="2"/>' + (motif || '<circle cx="41" cy="56" r="3.5" fill="#22223b"/>') + '</svg>';
  // Trophées (profil) : un par boss battu
  function htmlTrophees() {
    const niv = nivExp(), R = regionsExp(niv); if (!R) return '';
    const L = R.filter((r) => r.boss).concat(EXPE.finals[niv] ? [{ nom: 'Tour du Gardien', boss: EXPE.finals[niv] }] : []);
    return '<section class="card reglage exp-trophees"><h2>Trophées de l’expédition</h2><div class="choix-ligne">' + L.map((r) => { const ok = bossBattu(r.boss);
      return '<div class="exp-trophee' + (ok ? '' : ' verrou') + '">' + (ok ? EXPE.bossSvg[r.boss.exp.svg] : '<span class="cadenas">' + icoCadenas + '</span>') + '<span>' + (ok ? esc(r.boss.nomCourt) : 'Boss · ' + esc(r.nom)) + '</span></div>'; }).join('') +
      '</div><p class="aide-r">Bats les boss de l’expédition pour gagner leurs trophées (et 100 XP de bonus).</p></section>';
  }

  /* ---------- Démarrage ---------- */
  window.__gc = Object.assign(window.__gc || {}, { question: () => (S ? S.q : null), lireFacto: (s) => lireFacto(s) }); // aide aux tests automatiques
  initA11y();
  route();
  envoyer(); // renvoie les résultats restés en attente (hors connexion)
})();
