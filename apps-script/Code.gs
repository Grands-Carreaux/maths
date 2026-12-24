/**
 * Grands Carreaux — réception des résultats dans un tableur Google.
 *
 * 1. Tapez votre code professeur entre les guillemets de la ligne CODE_PROF ci-dessous.
 *    C'est la SEULE ligne à modifier dans ce fichier.
 * 2. Première fois : Déployer > Nouveau déploiement > Application Web
 *      Exécuter en tant que : Moi
 *      Qui peut accéder : Tout le monde
 *    Mise à jour : Déployer > Gérer les déploiements > crayon > Version : Nouvelle version > Déployer
 * 3. Copiez l'adresse obtenue dans config.js (urlScript).
 */
const CODE_PROF = '';          // ← tapez votre code entre les guillemets, par exemple 'pythagore2026'

const ONGLET = 'Résultats';
const ENTETES = ['Date', 'ID', 'Prénom', 'Classe', 'Thème (id)', 'Exerciseur', 'Niveau', 'Nom du niveau', 'Score', 'Total', 'Durée (s)', 'Détail'];
const ONGLET_PROFILS = 'Profils';
const ENTETES_PROFILS = ['Classe', 'Prénom', 'XP', 'Séries', 'Dernier jour', 'Jours d’affilée', 'Progression'];
// Lundis des semaines de vacances (zone A, 2026-2027) : une semaine de vacances sans série ne casse pas les semaines d'affilée.
// À compléter chaque année (Toussaint, Noël, hiver, printemps, été).
const LUNDIS_VACANCES = ['2026-10-19', '2026-10-26', '2026-12-21', '2026-12-28', '2027-02-15', '2027-02-22', '2027-04-12', '2027-04-19',
  '2027-07-05', '2027-07-12', '2027-07-19', '2027-07-26', '2027-08-02', '2027-08-09', '2027-08-16', '2027-08-23', '2027-08-30'];

// Vérifie qu'un code professeur a été choisi (au moins 4 caractères). Ne pas modifier.
function codeChoisi_() {
  return String(CODE_PROF).trim().length >= 4;
}

function onglet_(nom, entetes) {
  nom = nom || ONGLET; entetes = entetes || ENTETES;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nom);
  if (!sh) {
    sh = ss.insertSheet(nom);
    sh.appendRow(entetes);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, entetes.length).setFontWeight('bold');
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Texte court, sans formule (empêche l'injection de formules dans le tableur).
function texte_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max || 60);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function entier_(v, min, max) {
  const n = Math.round(Number(v));
  return isFinite(n) ? Math.min(max, Math.max(min, n)) : 0;
}
const norm_ = function (x) { return String(x).trim().toLowerCase(); };

// Vrai si l'identifiant a déjà été reçu (renvoi après une coupure réseau).
function dejaRecu_(sh, id) {
  const der = sh.getLastRow();
  if (der < 2) return false;
  const debut = Math.max(2, der - 500);
  return sh.getRange(debut, 2, der - debut + 1, 1).getValues().some(function (x) { return x[0] === id; });
}

/** Un élève envoie un résultat de série (exerciseur, mission ou boss de l'expédition, bonus). */
function doPost(e) {
  let r;
  try { r = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, erreur: 'format' }); }
  if (r && r.action === 'supprimer') return supprimer_(r);
  if (r && r.action === 'conseils') return ecrireConseils_(r);
  if (r && r.action === 'etat') return etat_(r);
  if (r && r.action === 'acces') return ecrireAcces_(r);
  if (r && r.action === 'devoir') return devoir_(r);
  if (r && r.action === 'idee') return idee_(r);
  if (r && r.action === 'ideeAdmin') return ideeAdmin_(r);
  if (!r || !r.id || !r.prenom || !r.classe) return json_({ ok: false, erreur: 'incomplet' });
  if (r.type === 'jeu') return json_({ ok: true, ignore: true }); // ancien jeu « Au tableau ! » (supprimé) : rien n'est enregistré

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = onglet_();
    const id = texte_(r.id, 40);
    if (dejaRecu_(sh, id)) return json_({ ok: true, doublon: true });
    const date = new Date(r.date);
    sh.appendRow([
      isNaN(date) ? new Date() : date, id,
      texte_(r.prenom, 30), texte_(r.classe, 30),
      texte_(r.themeId, 30), texte_(r.theme, 60),
      entier_(r.niveau, 1, 3), texte_(r.niveauNom, 40),
      entier_(r.score, 0, 100), entier_(r.total, 1, 100), entier_(r.duree, 0, 86400),
      texte_(r.detail, 300)
    ]);
    const profil = majProfil_(r);
    return json_({ ok: true, profil: profil });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Progression de chaque élève, dans l'onglet « Profils » : XP, jours et semaines d'affilée,
   meilleurs scores (dont la progression dans l'expédition) et avatar choisi. L'élève la retrouve sur n'importe quel appareil. ---------- */
// 10 XP par bonne réponse, + 20 XP si la série est réussie (8/10 ou plus). (Même calcul dans app.js.)
function xpSerie_(score, total) { return 10 * score + (score >= Math.ceil(0.8 * total) ? 20 : 0); }
function reussie_(score, total) { return score >= Math.ceil(0.8 * total); }
function jour_(d) { return Utilities.formatDate(d || new Date(), 'Europe/Paris', 'yyyy-MM-dd'); }
function jourTxt_(v) { return v instanceof Date ? jour_(v) : String(v).replace(/^'/, ''); }
function cleEleve_(prenom, classe) { return norm_(classe) + '|' + norm_(prenom); }
// Les lignes de bonus (brevet blanc, boss de l'expédition) donnent des XP, mais ne comptent pas comme une série de la semaine
function estBonus_(themeId) { return String(themeId).indexOf('bonus-') === 0; }
// Lundi de la semaine d'une date, et lundi de la semaine précédente en sautant les vacances
function lundi_(d) { d = d || new Date(); const u = Number(Utilities.formatDate(d, 'Europe/Paris', 'u')); return jour_(new Date(d.getTime() - (u - 1) * 864e5)); }
function lundiAvant_(l) {
  let d = new Date(l + 'T12:00:00Z');
  do { d = new Date(d.getTime() - 7 * 864e5); } while (LUNDIS_VACANCES.indexOf(Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd')) >= 0);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}
// Une série de plus cette semaine-là : 3 séries = semaine validée
function compterSemaine_(sem, date) {
  const k = lundi_(date);
  if (sem.k !== k) { sem.k = k; sem.n = 0; }
  sem.n++;
  if (sem.n === 3) { sem.suite = sem.derV === lundiAvant_(k) ? (sem.suite || 0) + 1 : 1; sem.derV = k; }
}
function lireProfils_() {
  const sh = onglet_(ONGLET_PROFILS, ENTETES_PROFILS), nc = ENTETES_PROFILS.length;
  if (sh.getLastColumn() < nc) sh.getRange(1, nc).setValue(ENTETES_PROFILS[nc - 1]).setFontWeight('bold'); // ancienne version de l'onglet
  const n = sh.getLastRow() - 1;
  return { sh: sh, v: n >= 1 ? sh.getRange(2, 1, n, nc).getValues() : [] };
}
function prog_(l) { try { return JSON.parse(l[6] || '{}'); } catch (e) { return {}; } }
// Progression recalculée à partir des séries déjà présentes dans « Résultats » (élève sans ligne dans Profils).
function historique_(k) {
  const sh = onglet_(), n = sh.getLastRow() - 1, p = { best: {}, sem: {} };
  let xp = 0, nb = 0;
  const lignes = n >= 1 ? sh.getRange(2, 1, n, ENTETES.length).getValues().filter(function (l) { return cleEleve_(l[2], l[3]) === k; }) : [];
  lignes.sort(function (a, b) { return new Date(a[0]) - new Date(b[0]); }).forEach(function (l) {
    const sc = Number(l[8]), tot = Number(l[9]), d = l[0] instanceof Date ? l[0] : new Date(l[0]);
    xp += xpSerie_(sc, tot); nb++;
    if (String(l[4]) !== 'chrono') { const b = String(l[4]) + ':' + Number(l[6]), m = p.best[b]; if (!m || sc / tot > m[0] / m[1]) p.best[b] = [sc, tot]; }
    if (!isNaN(d) && !estBonus_(l[4])) compterSemaine_(p.sem, d);
  });
  return { xp: xp, series: nb, prog: p };
}
function trouverProfil_(P, prenom, classe) { const k = cleEleve_(prenom, classe); return P.v.findIndex(function (l) { return cleEleve_(l[1], l[0]) === k; }); }
// Crée la ligne de l'élève si besoin (à partir de son historique) ; renvoie son index dans P.v
function ligneProfil_(P, prenom, classe) {
  let i = trouverProfil_(P, prenom, classe);
  if (i >= 0) return i;
  const h = historique_(cleEleve_(prenom, classe));
  const l = [texte_(classe, 30), texte_(prenom, 30), h.xp, h.series, '', 0, JSON.stringify(h.prog)];
  P.sh.appendRow(l); P.v.push(l); return P.v.length - 1;
}
function ecrireProfil_(P, i) { P.sh.getRange(i + 2, 1, 1, ENTETES_PROFILS.length).setValues([P.v[i]]); }
// Une série vient d'arriver (elle est déjà ajoutée dans « Résultats »)
function majProfil_(r) {
  const P = lireProfils_(), neuf = trouverProfil_(P, r.prenom, r.classe) < 0, i = ligneProfil_(P, r.prenom, r.classe), l = P.v[i];
  const auj = jour_(), hier = jour_(new Date(Date.now() - 864e5)), der = jourTxt_(l[4]);
  const sc = entier_(r.score, 0, 100), tot = entier_(r.total, 1, 100), ancienne = !neuf && !l[6];
  // profil créé avant cette version (sans colonne Progression) : scores et semaines recalculés depuis l'historique
  const p = ancienne ? historique_(cleEleve_(r.prenom, r.classe)).prog : prog_(l);
  p.best = p.best || {}; p.sem = p.sem || {};
  if (!neuf) { l[2] = Number(l[2]) + xpSerie_(sc, tot); l[3] = Number(l[3]) + 1; }
  if (!neuf && !ancienne) { // sinon, l'historique compte déjà cette série
    if (r.themeId !== 'chrono') { const b = texte_(r.themeId, 30) + ':' + entier_(r.niveau, 1, 6), m = p.best[b]; if (!m || sc / tot > m[0] / m[1]) p.best[b] = [sc, tot]; }
    if (!estBonus_(r.themeId)) compterSemaine_(p.sem, new Date());
  }
  if (!estBonus_(r.themeId)) { p.jt = jetons_(p); p.jt.ser++; } // 1 jeton d'arcade par série tentée
  l[5] = der === auj ? (Number(l[5]) || 1) : der === hier ? (Number(l[5]) || 0) + 1 : 1;
  l[4] = "'" + auj;
  l[6] = JSON.stringify(p);
  ecrireProfil_(P, i);
  return profilPublic_(l);
}
// Après la suppression de séries : XP, nombre de séries, meilleurs scores et semaines recalculés à partir des séries qui restent
function recalculerProfil_(prenom, classe) {
  const P = lireProfils_(), i = trouverProfil_(P, prenom, classe);
  if (i < 0) return;
  const l = P.v[i], h = historique_(cleEleve_(prenom, classe)), p = prog_(l);
  l[2] = h.xp; l[3] = h.series; p.best = h.prog.best; p.sem = h.prog.sem;
  l[6] = JSON.stringify(p); ecrireProfil_(P, i);
}
// Statistiques de la semaine en cours, par classe, sans aucun prénom : élèves actifs et séries. Gardées 10 minutes en mémoire.
function statsClasses_() {
  const k = lundi_(), cache = CacheService.getScriptCache(), cleC = 'stats-' + k, deja = cache.get(cleC);
  if (deja) return JSON.parse(deja);
  const sh = onglet_(), n = sh.getLastRow() - 1, parC = {};
  if (n >= 1) sh.getRange(2, 1, n, ENTETES.length).getValues().forEach(function (l) {
    const d = l[0] instanceof Date ? l[0] : new Date(l[0]);
    if (isNaN(d) || jour_(d) < k) return;
    const c = String(l[3]).trim(); if (!c) return;
    parC[c] = parC[c] || { eleves: {}, series: 0 };
    parC[c].eleves[norm_(l[2])] = true; parC[c].series++;
  });
  const res = {};
  Object.keys(parC).forEach(function (c) { res[c] = [Object.keys(parC[c].eleves).length, parC[c].series]; });
  cache.put(cleC, JSON.stringify(res), 600);
  return res;
}
// Expédition des Grands Carreaux, pour la classe de l'élève : nombre d'élèves de la classe qui ont utilisé le site, nombre de ceux
// qui ont commencé l'expédition, et le meilleur explorateur (son prénom seulement, montré aux élèves de sa classe). Gardé 10 minutes en mémoire.
// Une mission réussie : toutes ses questions, avec au moins un cœur restant. 4e et 3e : 6 questions, 3 cœurs ; étoiles 3 sans erreur, 2 avec une, 1 avec deux.
// 6e et 5e (règles douces) : 5 questions, 4 cœurs ; étoiles 3 avec 0 ou 1 erreur, 2 avec deux, 1 avec trois. La porte calme (niveau 1) donne 2 étoiles au plus.
// Un boss battu : une ligne « …-boss » de niveau 3.
function statsExpedition_(classe) {
  const c = norm_(classe), cache = CacheService.getScriptCache(), cleC = 'exp-' + c.replace(/[^a-z0-9]/g, '_').slice(0, 60), deja = cache.get(cleC);
  if (deja) return JSON.parse(deja);
  const sh = onglet_(), n = sh.getLastRow() - 1, eleves = {}, exp = {};
  if (n >= 1) sh.getRange(2, 1, n, ENTETES.length).getValues().forEach(function (l) {
    if (norm_(l[3]) !== c) return;
    const k = norm_(l[2]), id = String(l[4]);
    if (!eleves[k]) eleves[k] = String(l[2]).trim();
    if (id.indexOf('exp-') !== 0) return;
    const e = exp[k] = exp[k] || { m: {}, boss: {} }, sc = Number(l[8]), tot = Number(l[9]), niv = Number(l[6]);
    if (/-boss$/.test(id)) { if (niv === 3) e.boss[id] = true; return; }
    const doux = /^exp-(6e|5e)-/.test(id), N = doux ? 5 : 6, err = tot - sc, ok = tot === N && err < (doux ? 4 : 3);
    const et = ok ? Math.min(doux ? (err <= 1 ? 3 : err === 2 ? 2 : 1) : 3 - err, niv === 1 ? 2 : 3) : 0;
    e.m[id] = Math.max(e.m[id] || 0, et);
  });
  let meilleur = null;
  Object.keys(exp).forEach(function (k) {
    const e = exp[k], et = Object.keys(e.m).reduce(function (s, id) { return s + e.m[id]; }, 0), b = Object.keys(e.boss).length;
    if (!meilleur || et > meilleur.etoiles || (et === meilleur.etoiles && b > meilleur.boss)) meilleur = { prenom: eleves[k], etoiles: et, boss: b };
  });
  const res = { eleves: Object.keys(eleves).length, explorateurs: Object.keys(exp).length, meilleur: meilleur };
  cache.put(cleC, JSON.stringify(res), 600);
  return res;
}
// Ce que l'appareil de l'élève reçoit
function profilPublic_(l) {
  const p = prog_(l), der = jourTxt_(l[4]), sem = p.sem || {}, k = lundi_();
  const actif = der === jour_() || der === jour_(new Date(Date.now() - 864e5));
  return {
    xp: Number(l[2]), jours: actif ? Number(l[5]) || 0 : 0,
    sem: { n: sem.k === k ? sem.n : 0, suite: sem.derV === k || sem.derV === lundiAvant_(k) ? sem.suite || 0 : 0 },
    best: p.best || {}, av: p.av || null, comp: p.comp || null,
    jt: { n: soldeJetons_(p), der: (p.jt && p.jt.der) || '' }, qj: p.qj || null, er: p.er || [], ar: p.ar || {}, dv: p.dv || {}, tb: p.tb || {}, jd: p.jd || {}, st: p.st || [], cf: p.cf || ''
  };
}
function lireProfil_(prenom, classe) {
  const P = lireProfils_(), i = trouverProfil_(P, prenom, classe);
  if (i >= 0) {
    const l = P.v[i].slice();
    if (!l[6]) l[6] = JSON.stringify(historique_(cleEleve_(prenom, classe)).prog); // profil d'avant cette version
    return profilPublic_(l);
  }
  const h = historique_(cleEleve_(prenom, classe));
  return profilPublic_(['', '', h.xp, h.series, '', 0, JSON.stringify(h.prog)]);
}
// Jetons d'arcade : 2 par jour de connexion + 1 par série tentée − parties jouées (le solde suit l'élève sur tous ses appareils)
function jetons_(p) { const j = p.jt || {}; return { cx: Number(j.cx) || 0, ser: Number(j.ser) || 0, dep: Number(j.dep) || 0, der: j.der || '', lj: j.lj || null }; }
function soldeJetons_(p) { const j = jetons_(p); return Math.max(0, 2 * j.cx + j.ser - j.dep); } // 2 jetons par jour de connexion
// L'appareil de l'élève signale un changement : avatar, compagnon, jetons, série du jour, erreurs à revoir, records d'arcade
function etat_(r) {
  if (!r.prenom || !r.classe) return json_({ ok: false, erreur: 'incomplet' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const P = lireProfils_(), i = ligneProfil_(P, r.prenom, r.classe), l = P.v[i], p = prog_(l);
    if (r.av) p.av = { c: entier_(r.av.c, 0, 20), m: entier_(r.av.m, 0, 10) };
    if (r.comp) p.comp = { n: entier_(r.comp.n, 0, 30), c: entier_(r.comp.c, 0, 20), off: !!r.comp.off };
    if (r.cx || r.dep) { p.jt = jetons_(p); const auj = jour_();
      if (r.cx && p.jt.der !== auj) { p.jt.der = auj; p.jt.cx++; } // un jour de connexion de plus (= 2 jetons)
      if (r.dep) { p.jt.dep += Math.min(entier_(r.dep, 0, 20), soldeJetons_(p));
        if (/^(pluie|course|tir|saut)$/.test(String(r.jeu || ''))) p.jt.lj = { j: String(r.jeu), t: new Date().toISOString() }; } } // dernière partie d'arcade : jeu et heure // parties d'arcade jouées
    if (r.qj && typeof r.qj === 'object') { const q = r.qj, a = p.qj || {}, der = texte_(q.der, 10);
      if (!a.der || der >= a.der) p.qj = { n: entier_(q.n, 0, 999), der: der, record: Math.max(entier_(q.record, 0, 999), entier_(a.record, 0, 999)),
        jours: (Array.isArray(q.jours) ? q.jours : []).slice(-14).map(function (x) { return texte_(x, 10); }), rep: q.rep ? { jour: texte_(q.rep.jour, 10), juste: !!q.rep.juste } : null }; }
    if (Array.isArray(r.er)) { // les 2 dernières erreurs (questions complètes), dans la limite de la taille d'une cellule
      p.er = r.er.filter(function (e) { return e && JSON.stringify(e).length <= 12000; }).slice(-2); }
    if (r.ar && typeof r.ar === 'object') { p.ar = p.ar || {}; ['pluie', 'course', 'tir', 'saut', 'tables'].forEach(function (k) {
      if (r.ar[k] == null) return; const v = Number(r.ar[k]); if (!isFinite(v) || v < 0 || v > 1e6) return;
      if (p.ar[k] == null || (k === 'course' ? v < p.ar[k] : v > p.ar[k])) p.ar[k] = v; }); }
    if (r.tb && typeof r.tb === 'object') { // Mur des Tables : multiplications travaillées { '7x8': { j: [jours de réussite], e: erreurs } }, remplacées une à une
      p.tb = p.tb || {};
      Object.keys(r.tb).slice(0, 80).forEach(function (k) {
        const m = /^(\d{1,2})x(\d{1,2})$/.exec(k); if (!m || +m[1] > 12 || +m[2] > 12 || +m[1] > +m[2] || +m[1] < 1) return;
        const f = r.tb[k] || {}; p.tb[k] = { j: (Array.isArray(f.j) ? f.j : []).slice(-2).map(function (x) { return texte_(x, 10); }), e: entier_(f.e, 0, 9) }; }); }
    if (Array.isArray(r.st)) { // autocollants gagnés (coffre du jour) : on garde l'union
      p.st = Array.isArray(p.st) ? p.st : [];
      r.st.slice(0, 40).forEach(function (x) { x = String(x); if (/^s\d{1,2}$/.test(x) && p.st.indexOf(x) < 0 && p.st.length < 60) p.st.push(x); }); }
    if (typeof r.cf === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.cf) && (!p.cf || p.cf < r.cf)) p.cf = r.cf; // dernier coffre ouvert
    if (r.jd && typeof r.jd === 'object') { // Jardin des notions (6e) : { 'fractions-6e': { d: 'AAAA-MM-JJ' } }, on garde la date la plus récente
      p.jd = p.jd || {};
      Object.keys(r.jd).slice(0, 30).forEach(function (k) {
        if (!/^[a-z0-9-]{1,40}$/.test(k)) return;
        const d = r.jd[k] && r.jd[k].d; if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
        if (!p.jd[k] || p.jd[k].d < d) { if (Object.keys(p.jd).length < 60 || p.jd[k]) p.jd[k] = { d: d }; } }); }
    if (r.dv && typeof r.dv === 'object') { const id = texte_(r.dv.id, 20), s0 = entier_(r.dv.s, 0, 100), t0 = entier_(r.dv.t, 1, 100); // série faite pour un « À faire » : on garde la meilleure
      if (id) { p.dv = p.dv || {}; const a = p.dv[id]; if (!a || s0 / t0 > a[0] / a[1]) p.dv[id] = [s0, t0];
        const ids = Object.keys(p.dv); if (ids.length > 40) ids.slice(0, ids.length - 40).forEach(function (k) { delete p.dv[k]; }); } }
    l[6] = JSON.stringify(p); ecrireProfil_(P, i);
    return json_({ ok: true, profil: profilPublic_(l) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- « À faire » : une série demandée à une classe pour une date. Le professeur principal le propose à toutes les classes ;
   un collègue seulement aux siennes. Rangé dans les réglages du script. ---------- */
function lireDevoirs_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('devoirs') || '[]'); } catch (e) { return []; } }
function devoirsVisibles_(moi) {
  const L = lireDevoirs_(); if (moi.admin) return L;
  const ok = {}; (moi.classes || []).forEach(function (c) { ok[norm_(c)] = true; });
  return L.filter(function (d) { return ok[norm_(d.classe)]; });
}
function devoir_(r) {
  const moi = qui_(r.cle);
  if (!moi) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let L = lireDevoirs_();
    const permis = function (classe) { return moi.admin || (moi.classes || []).some(function (c) { return norm_(c) === norm_(classe); }); };
    if (r.op === 'del') {
      const id = texte_(r.id, 20), d = L.find(function (x) { return x.id === id; });
      if (d && permis(d.classe)) L = L.filter(function (x) { return x.id !== id; });
    } else if (r.op === 'add') {
      const themeId = texte_(r.themeId, 40), niveau = entier_(r.niveau, 1, 20), titre = texte_(r.titre, 80), lim = texte_(r.lim, 10);
      if (!themeId || !/^\d{4}-\d{2}-\d{2}$/.test(lim)) return json_({ ok: false, erreur: 'incomplet' });
      (r.classes || []).slice(0, 25).forEach(function (c) {
        const classe = texte_(c, 30); if (!classe || !permis(classe)) return;
        L.push({ id: Utilities.getUuid().slice(0, 8), classe: classe, themeId: themeId, niveau: niveau, titre: titre, lim: lim, cree: new Date().toISOString(), par: moi.admin ? '' : texte_(moi.nom, 40) });
      });
    } else return json_({ ok: false, erreur: 'incomplet' });
    // on ne garde que les 200 plus récents, et on oublie ce qui est échu depuis plus de 60 jours
    const vieux = jour_(new Date(Date.now() - 60 * 864e5));
    L = L.filter(function (d) { return d.lim >= vieux; }).slice(-200);
    PropertiesService.getScriptProperties().setProperty('devoirs', JSON.stringify(L));
    return json_({ ok: true, devoirs: devoirsVisibles_(moi) });
  } finally {
    lock.releaseLock();
  }
}
// Les « À faire » d'une classe, pour l'accueil des élèves : ceux dont l'échéance n'est pas passée depuis plus de 14 jours
function devoirsClasse_(classe) {
  const c = norm_(classe), vieux = jour_(new Date(Date.now() - 14 * 864e5));
  return lireDevoirs_().filter(function (d) { return norm_(d.classe) === c && d.lim >= vieux; })
    .map(function (d) { return { id: d.id, themeId: d.themeId, niveau: d.niveau, titre: d.titre, lim: d.lim, cree: d.cree }; });
}

/* ---------- Conseils du prof : l'ordre des exerciseurs conseillé pour chaque niveau (modifiable dans l'espace professeur) ---------- */
function lireConseils_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('conseils') || '{}'); } catch (e) { return {}; }
}
function ecrireConseils_(r) {
  if (!codeChoisi_() || r.cle !== CODE_PROF) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  const c = {};
  ['6e', '5e', '4e', '3e'].forEach(function (niv) {
    c[niv] = ((r.conseils && r.conseils[niv]) || []).slice(0, 15).map(function (x) { return { id: texte_(x.id, 40), l: entier_(x.l, 1, 20) }; });
  });
  PropertiesService.getScriptProperties().setProperty('conseils', JSON.stringify(c));
  return json_({ ok: true, conseils: c });
}

/** Réécrit un onglet en ne gardant que les lignes pour lesquelles garder(ligne) est vrai. Renvoie le nombre de lignes supprimées.
 *  (Beaucoup plus rapide que de supprimer les lignes une par une quand il y en a beaucoup.) */
function reecrire_(sh, ncols, garder) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const v = sh.getRange(2, 1, n, ncols).getValues(), reste = v.filter(garder);
  if (reste.length === n) return 0;
  sh.getRange(2, 1, n, ncols).clearContent();
  if (reste.length) sh.getRange(2, 1, reste.length, ncols).setValues(reste);
  sh.deleteRows(2 + reste.length, n - reste.length);
  return n - reste.length;
}

/** La page professeur supprime : une ou plusieurs séries (ids), ou un ou plusieurs élèves (eleves : [{prenom, classe}]) avec toutes leurs séries. */
function supprimer_(r) {
  if (!codeChoisi_() || r.cle !== CODE_PROF) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  const ids = (r.ids || (r.id ? [r.id] : [])).map(String);
  const eleves = r.eleves || (r.prenom && r.classe ? [{ prenom: r.prenom, classe: r.classe }] : []);
  if (!ids.length && !eleves.length) return json_({ ok: false, erreur: 'incomplet' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    let compte = 0;
    const aRecalculer = {};
    if (ids.length) {
      const set = {}; ids.forEach(function (i) { set[i] = true; });
      // élèves dont on supprime des séries : leur progression sera recalculée
      const shR = onglet_(), nR = shR.getLastRow() - 1;
      if (nR >= 1) shR.getRange(2, 1, nR, ENTETES.length).getValues().forEach(function (l) { if (set[String(l[1])]) aRecalculer[cleEleve_(l[2], l[3])] = [l[2], l[3]]; });
      compte += reecrire_(shR, ENTETES.length, function (l) { return !set[String(l[1])]; });
    }
    if (eleves.length) {
      const cles = {}; eleves.forEach(function (e) { cles[norm_(e.classe) + '|' + norm_(e.prenom)] = true; });
      const garder = function (l) { return !cles[norm_(l[3]) + '|' + norm_(l[2])]; };
      compte += reecrire_(onglet_(), ENTETES.length, garder);
      reecrire_(onglet_(ONGLET_PROFILS, ENTETES_PROFILS), ENTETES_PROFILS.length, function (l) { return !cles[cleEleve_(l[1], l[0])]; });
    }
    Object.keys(aRecalculer).forEach(function (k) { recalculerProfil_(aRecalculer[k][0], aRecalculer[k][1]); });
    return json_({ ok: true, supprimees: compte });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Codes des collègues : consultation seule, limitée à leurs classes. Rangés dans les réglages du script
   (jamais dans les fichiers publics). Seul le code professeur (CODE_PROF) peut les créer ou les modifier. ---------- */
function lireAcces_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('acces') || '[]'); } catch (e) { return []; } }
// Qui se connecte : le professeur principal (tout), un collègue (ses classes), ou personne
function qui_(cle) {
  if (!codeChoisi_() || !cle) return null;
  if (cle === CODE_PROF) return { admin: true };
  const a = lireAcces_().find(function (x) { return x.code === cle; });
  return a ? { admin: false, nom: a.nom, classes: a.classes } : null;
}
function ecrireAcces_(r) {
  if (!codeChoisi_() || r.cle !== CODE_PROF) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  const vus = {}, liste = [];
  (r.acces || []).slice(0, 20).forEach(function (x) {
    const code = String(x.code || '').trim();
    if (code.length < 6 || code === CODE_PROF || vus[code]) return; // code trop court, identique au vôtre ou en double : ignoré
    vus[code] = true;
    liste.push({ nom: texte_(x.nom, 40), code: code.slice(0, 40), classes: (x.classes || []).slice(0, 20).map(function (c) { return texte_(c, 30); }) });
  });
  PropertiesService.getScriptProperties().setProperty('acces', JSON.stringify(liste));
  return json_({ ok: true, acces: liste });
}

// Connexions des collègues (nom, date) : les 300 dernières, visibles par le professeur principal
function noterConnexion_(nom) {
  const pr = PropertiesService.getScriptProperties(); let L = [];
  try { L = JSON.parse(pr.getProperty('connexions') || '[]'); } catch (e) { L = []; }
  L.push({ n: nom, t: new Date().toISOString() });
  pr.setProperty('connexions', JSON.stringify(L.slice(-300)));
}
function lireConnexions_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('connexions') || '[]'); } catch (e) { return []; } }
// Résumé de la progression de chaque élève pour l'espace professeur : XP, et avatar personnalisé (oui ou non)
function resumeProfils_(classesOk) {
  const res = {};
  lireProfils_().v.forEach(function (l) {
    if (classesOk && !classesOk[norm_(l[0])]) return;
    const p = prog_(l);
    res[cleEleve_(l[1], l[0])] = [Number(l[2]) || 0, !!p.av, jetons_(p).dep, Object.keys(p.ar || {}), String(l[1]), String(l[0]), jetons_(p).lj]; // 3 à 5 : arcade (parties jouées, jeux essayés), prénom, classe
  });
  return res;
}

/** Lecture : accueil des élèves (conseils, statistiques des classes, profil, expédition), ou tous les résultats (page professeur, avec le code). */

// ---------- Boîte à idées : les élèves proposent des améliorations ----------
const ENTETES_IDEES = ['Date', 'Id', 'Prénom', 'Classe', 'Catégorie', 'Message', 'Statut'];
const CATS_IDEES = { idee: 'Une idée', bug: 'Un problème', difficulte: 'Trop dur ou trop facile', autre: 'Autre' };
function idee_(r) {
  const prenom = texte_(r.prenom, 30), classe = texte_(r.classe, 30), id = texte_(r.id, 30), msg = texte_(r.texte, 500);
  const cat = CATS_IDEES[r.cat] ? r.cat : 'autre';
  if (!prenom || !classe || !id || msg.length < 5) return json_({ ok: false, erreur: 'incomplet' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = onglet_('Idées', ENTETES_IDEES);
    if (dejaRecu_(sh, id)) return json_({ ok: true });
    const der = sh.getLastRow(), debut = Math.max(2, der - 300), auj = jour_(), qui = norm_(prenom) + '|' + norm_(classe);
    const recents = der >= 2 ? sh.getRange(debut, 1, der - debut + 1, 4).getValues() : [];
    const nb = recents.filter(function (l) { return l[0] instanceof Date && jour_(l[0]) === auj && norm_(l[2]) + '|' + norm_(l[3]) === qui; }).length;
    if (nb >= 3) return json_({ ok: false, erreur: 'limite' }); // 3 messages par jour et par élève
    sh.appendRow([new Date(), id, prenom, classe, CATS_IDEES[cat], msg, 'nouveau']);
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}
function lireIdees_(moi) {
  const sh = onglet_('Idées', ENTETES_IDEES), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const ok = {}; if (!moi.admin) moi.classes.forEach(function (c) { ok[norm_(c)] = true; });
  return sh.getRange(2, 1, n, ENTETES_IDEES.length).getValues().map(function (l) {
    return { date: l[0] instanceof Date ? l[0].toISOString() : String(l[0]), id: String(l[1]), prenom: String(l[2]), classe: String(l[3]), cat: String(l[4]), texte: String(l[5]), statut: String(l[6] || 'nouveau') };
  }).filter(function (x) { return moi.admin || ok[norm_(x.classe)]; }).slice(-400).reverse();
}
function ideeAdmin_(r) {
  if (!codeChoisi_() || r.cle !== CODE_PROF) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = onglet_('Idées', ENTETES_IDEES), der = sh.getLastRow(), id = texte_(r.id, 30);
    if (der < 2 || !id) return json_({ ok: false, erreur: 'incomplet' });
    const ids = sh.getRange(2, 2, der - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]) !== id) continue;
      if (r.op === 'del') sh.deleteRow(i + 2);
      else if (r.op === 'statut' && ['nouveau', 'retenu', 'fait', 'refuse'].indexOf(r.statut) >= 0) sh.getRange(i + 2, 7).setValue(r.statut);
      break;
    }
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'accueil') return json_({ ok: true, conseils: lireConseils_(), classes: statsClasses_(), profil: p.prenom && p.classe ? lireProfil_(p.prenom, p.classe) : null,
    expedition: p.classe ? statsExpedition_(p.classe) : null, devoirs: p.classe ? devoirsClasse_(p.classe) : [] });
  if (!codeChoisi_()) return json_({ ok: false, erreur: 'Choisissez un code professeur (au moins 4 caractères) dans le script, ligne CODE_PROF, puis redéployez une nouvelle version.' });
  const moi = qui_(p.cle);
  if (!moi) { Utilities.sleep(800); return json_({ ok: false, erreur: 'cle' }); }
  if (p.action === 'idees') return json_({ ok: true, admin: !!moi.admin, idees: lireIdees_(moi) });
  const sh = onglet_();
  const n = sh.getLastRow() - 1;
  const v = n >= 1 ? sh.getRange(2, 1, n, ENTETES.length).getValues() : [];
  const lignes = v.map(function (l) {
    return {
      date: l[0] instanceof Date ? l[0].toISOString() : String(l[0]), id: String(l[1]),
      prenom: String(l[2]), classe: String(l[3]), themeId: String(l[4]), theme: String(l[5]),
      niveau: Number(l[6]), score: Number(l[8]), total: Number(l[9]), duree: Number(l[10])
    };
  });
  if (!moi.admin) { // un collègue ne reçoit que ses classes ; sa connexion est notée
    const ok = {}; moi.classes.forEach(function (c) { ok[norm_(c)] = true; });
    try { noterConnexion_(moi.nom); } catch (e) { /* la consultation fonctionne même si la note échoue */ }
    return json_({ ok: true, admin: false, nom: moi.nom, classes: moi.classes, lignes: lignes.filter(function (l) { return ok[norm_(l.classe)]; }), profils: resumeProfils_(ok), devoirs: devoirsVisibles_(moi) });
  }
  return json_({ ok: true, admin: true, lignes: lignes, conseils: lireConseils_(), acces: lireAcces_(), connexions: lireConnexions_(), profils: resumeProfils_(null), devoirs: lireDevoirs_() });
}
