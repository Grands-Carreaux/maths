# Grands Carreaux : guide d'installation et d'utilisation

Grands Carreaux est un portail d'exerciseurs de calcul littéral et de fractions pour la 4e et la 3e.
Il fonctionne sur tablette, téléphone et ordinateur.

- Les élèves choisissent un exerciseur, puis un niveau de difficulté (★, ★★ ou ★★★).
- Ils font des séries de 10 questions tirées au hasard, corrigées immédiatement avec une correction pas à pas.
- À la fin de chaque série, le score est envoyé dans **un tableur Google qui vous appartient**.
- Une **page professeur**, protégée par un code, affiche les résultats par élève et par série.

Durée d'installation : environ 20 minutes, en trois étapes (tableur Google, réglages, mise en ligne).

---

## Le contenu du dossier

| Fichier | Rôle | À modifier ? |
|---|---|---|
| `config.js` | Vos réglages : nom du site, adresse du tableur, liste des classes. | **Oui** (étape 2) |
| `apps-script/Code.gs` | Le petit programme à coller dans votre tableur Google. | **Oui**, une seule ligne : votre code professeur (étape 1) |
| `index.html` | La page du site. | Non |
| `themes.js` | Les exerciseurs et leurs générateurs de questions. | Non |
| `app.js` | Le fonctionnement du site : portail, clavier, correction, page professeur. | Non |
| `app.css` | L'apparence : couleurs, polices, tailles. | Non |
| `familles.html` | La page pour les parents (comment aider son enfant, données personnelles). Un lien y mène en bas de chaque page du site. | Seulement si vous voulez changer le texte |
| `LISEZMOI.md` | Ce guide. | Non |

---

## Étape 1 : créer le tableur qui reçoit les résultats (10 minutes)

1. Ouvrez [Google Drive](https://drive.google.com) avec votre compte Google, puis créez un **nouveau Google Sheets** (Nouveau > Google Sheets).
   Donnez-lui un nom, par exemple « Résultats Grands Carreaux ».
2. Dans le tableur, ouvrez le menu **Extensions > Apps Script**. Un éditeur de code s'ouvre dans un nouvel onglet.
3. Effacez tout le code présent (`function myFunction() …`).
4. Ouvrez le fichier `apps-script/Code.gs` du dossier avec un éditeur de texte (Bloc-notes, TextEdit…), copiez **tout** son contenu
   et collez-le dans l'éditeur Apps Script.
5. Tout en haut du script, repérez la ligne :
   ```
   const CODE_PROF = '';
   ```
   Tapez votre code **entre les deux guillemets simples** (au moins 4 caractères, sans apostrophe). Exemple :
   ```
   const CODE_PROF = 'pythagore2026';
   ```
   **C'est la seule ligne à modifier dans le script.** Ne touchez à rien d'autre : plus bas, `CODE_PROF` apparaît encore
   plusieurs fois, mais ce sont des vérifications automatiques, pas des réglages.
   Ce code vous sera demandé pour ouvrir la page professeur. Ne le donnez pas aux élèves.
6. Cliquez sur l'icône **Enregistrer** (la disquette).
7. Cliquez sur le bouton bleu **Déployer**, puis sur **Nouveau déploiement**.
   - Cliquez sur la roue dentée à côté de « Sélectionner le type », puis choisissez **Application Web**.
   - Description : ce que vous voulez, par exemple « Grands Carreaux ».
   - Exécuter en tant que : **Moi**.
   - Qui peut accéder : **Tout le monde**.
   - Cliquez sur **Déployer**.
8. Google demande d'autoriser l'accès. Cliquez sur **Autoriser l'accès**, puis choisissez votre compte.
   Un écran « Google n'a pas validé cette application » s'affiche. C'est normal pour un script que vous avez créé vous-même :
   cliquez sur **Paramètres avancés**, puis sur **Accéder à … (non sécurisé)**, puis sur **Autoriser**.
9. Copiez l'**URL de l'application Web** qui s'affiche. Elle ressemble à :
   `https://script.google.com/macros/s/AKfycb…/exec`
   Gardez-la : vous en avez besoin à l'étape 2.

**Vérification rapide** : collez cette adresse dans votre navigateur. Vous devez voir un texte du type
`{"ok":false,"erreur":"cle"}`. Le script fonctionne et refuse l'accès sans code. C'est le résultat attendu.

> **Si vous modifiez le script plus tard** (par exemple pour changer votre code professeur) :
> **Déployer > Gérer les déploiements**, cliquez sur le crayon ✏️, choisissez **Version : Nouvelle version**, puis **Déployer**.
> L'adresse reste ainsi la même. Ne créez pas de « Nouveau déploiement » : cela changerait l'adresse.

---

## Étape 2 : régler `config.js` (2 minutes)

Ouvrez `config.js` avec un éditeur de texte simple (Bloc-notes sur Windows, TextEdit sur Mac), pas avec Word. Il contient :

```js
window.CONFIG = {
  nomSite: 'Grands Carreaux',
  urlScript: '',
  classes: ['4e 1', '4e 2', '4e 3', '4e 4', '4e 5', '4e 6', '4e 7', '3e 1', '3e 2', '3e 3', '3e 4', '3e 5', '3e 6', '3e 7'],
  nbQuestions: 10
};
```

- **`urlScript`** : collez entre les deux guillemets simples l'adresse copiée à l'étape 1.
  Exemple : `urlScript: 'https://script.google.com/macros/s/AKfycb…/exec',`
- **`classes`** : les classes du menu déroulant des élèves. Une option **« Autre »** est toujours ajoutée en fin de liste
  (élève d'une autre classe, professeur qui teste) : la personne précise alors qui elle est, par exemple « 5e 2 » ou « Prof ».
  Le début du nom de la classe (« 4e » ou « 3e ») sert à présélectionner le niveau sur le portail.
- **`nomSite`** : le nom affiché en haut du portail. Vous pouvez le changer.
- **`nbQuestions`** : le nombre de questions par série.

Enregistrez le fichier. Attention à ne pas effacer les guillemets ou les virgules.

Tant que `urlScript` reste vide, le site fonctionne en **mode démonstration** : les élèves s'entraînent,
mais les résultats ne vous sont pas envoyés, et un bandeau l'indique.

---

## Étape 3 : mettre le site en ligne avec GitHub Pages (gratuit, 10 minutes)

1. Créez un compte sur [github.com](https://github.com) (bouton **Sign up**), puis connectez-vous.
2. Créez un dépôt : bouton **+** en haut à droite, puis **New repository**.
   - **Repository name** : ce nom fera partie de l'adresse du site. **Choisissez un nom court et définitif**,
     par exemple `maths`. Si vous le changez après avoir donné le lien aux élèves, vous devrez le leur redistribuer.
   - Cochez **Public**. GitHub Pages gratuit l'exige. Seuls les fichiers du site sont publics ; les résultats des élèves restent dans votre Google Drive.
   - Cliquez sur **Create repository**.
3. Sur la page du dépôt, cliquez sur le lien **uploading an existing file**, ou sur **Add file > Upload files**.
4. Décompressez le zip sur votre ordinateur. Ouvrez le dossier `exerciseurs` et glissez **son contenu** dans la page :
   les fichiers `index.html`, `app.js`, `app.css`, `themes.js`, `config.js` et `LISEZMOI.md`, ainsi que le dossier `apps-script`.
   **Ne glissez pas le dossier `exerciseurs` lui-même** : `index.html` doit se trouver à la racine du dépôt.
5. En bas de la page, cliquez sur **Commit changes**.
6. Ouvrez l'onglet **Settings** du dépôt, puis **Pages** dans le menu de gauche.
   Sous « Build and deployment » : Source = **Deploy from a branch**, Branch = **main** et **/ (root)**. Cliquez sur **Save**.
7. Attendez une ou deux minutes, puis rechargez la page. L'adresse du site s'affiche en haut :
   `https://VOTRE-COMPTE.github.io/maths/`

**Test complet avant de donner le lien aux élèves :**
1. Ouvrez le site, entrez un prénom de test et une classe, puis faites une série jusqu'au bout.
2. L'écran de fin doit afficher « Résultat envoyé à ton professeur. »
3. Une ligne doit apparaître dans l'onglet **Résultats** de votre tableur Google.
4. Allez sur **Espace professeur** (en bas du portail), entrez votre code : le résultat de test s'affiche.
5. Supprimez ensuite la ligne de test dans le tableur.

Autre possibilité : n'importe quel hébergement de pages simples fonctionne (espace web de l'établissement, Netlify…).
Il suffit d'y copier les fichiers.

---

## Étape 4 : donner le lien aux élèves

- Partagez l'adresse sur l'ENT ou Pronote, ou affichez-la en classe sous forme de QR code.
- Sur tablette ou téléphone, l'élève peut ajouter le site à son écran d'accueil (menu Partager > « Sur l'écran d'accueil »).
- Lors de sa première visite, l'élève tape son **prénom** (avec l'initiale de son nom seulement si un camarade de sa classe
  a le même prénom), puis choisit sa classe, ou « Autre » en précisant qui il est. L'appareil s'en souvient.
- Le portail s'ouvre sur son **niveau** (4e ou 3e, d'après sa classe). Deux gros boutons permettent de changer de niveau.
  Dans chaque niveau, les exerciseurs sont rangés par domaine.
- Sur une **tablette partagée** en classe, chaque élève clique sur **Changer d'élève** en haut du portail : la tablette oublie
  le prénom et la classe de l'élève précédent, et affiche un formulaire vide. Les séries en pause et les meilleurs scores
  restent rangés au nom de chaque élève : il les retrouve en retapant le même prénom et la même classe.
- Le bouton **Modifier** sert à corriger une faute dans son prénom ou sa classe.
- Hors connexion, le résultat est mis de côté, puis envoyé automatiquement la prochaine fois que le site est ouvert.

**Faire une pause au milieu d'une série.** L'élève n'est pas obligé de faire les 10 questions d'un coup.
- La série est enregistrée sur l'appareil après chaque question. En touchant ✕, l'élève choisit
  **Faire une pause** ou **Abandonner la série**. Fermer l'onglet ou éteindre la tablette met aussi la série en pause.
- Quand il revient sur l'exerciseur, même plusieurs jours après, un encadré « Série en pause » lui propose de **reprendre** :
  il retrouve exactement la même question, avec son score. Le portail affiche « En pause · question 4/10 » sur l'exerciseur concerné.
- Le temps passé hors de la série n'est pas compté dans la durée.
- Seules les séries terminées vous sont envoyées. Une série en pause n'apparaît pas dans vos résultats.
- La pause est liée à l'appareil et au prénom : sur une tablette partagée, chaque élève retrouve sa propre série.
  En revanche, une série commencée en classe ne peut pas être reprise sur le téléphone de l'élève à la maison.
- Une série en pause depuis plus de 30 jours est oubliée.

**L'Expédition des Grands Carreaux** (4e et 3e ; elle remplace l'ancien jeu « Au tableau ! », supprimé en décembre 2026).
- Accès : un **grand bandeau** en haut de l'accueil (au-dessus de l'identification), comme celui du brevet blanc, pour la 4e ;
  pour la 3e, une carte plus petite tant que le bandeau du brevet blanc est affiché, puis le grand bandeau après le 11 janvier.
  Le bandeau montre les étoiles de l'élève, ses missions réussies, ses boss battus et les statistiques de sa classe.
  Adresse directe : le site suivi de `#exp`.
- **Conseils du prof** : en haut du menu de chaque niveau (repérés par ★), on peut ajouter « L'Expédition des Grands Carreaux »
  (toute la carte, ou une région précise : l'élève arrive directement dans la région) et, en 3e, « Révisions du brevet blanc »
  (le planning, la partie 1 ou la partie 2). Chez l'élève, la ligne est cochée quand le boss de la région est battu (ou le Gardien
  pour toute la carte), et pour le brevet blanc quand le planning est terminé ou la partie réussie (8/10 au moins).
  Les révisions du brevet blanc disparaissent toutes seules des conseils après le 11 janvier.
- **La carte** est dessinée sur une feuille à grands carreaux : quatre régions (Archipel des Nombres, Ruines de la Géométrie,
  Marais du Calcul, Observatoire) et la **Tour du Gardien** (boss final). Toutes les régions sont ouvertes dès le départ.
- **Une région = 5 missions + un boss.** Une mission : 6 questions sur une notion précise, prises dans les exerciseurs du site,
  avec **3 cœurs** (une erreur = un cœur perdu ; plus de cœur = mission échouée). Étoiles : 3 sans erreur, 2 avec une erreur,
  1 avec deux. Chaque mission réussie donne une **clé** et ouvre la suivante.
- **Les portes** : après une mission réussie, l'élève choisit la porte de la mission suivante.
  Porte calme : questions plus simples (niveau ★), 2 étoiles au plus. Porte risquée : questions plus difficiles (niveau ★★★).
  Porte mystère : un coffre (un 4e cœur) ou un piège (la première question vient de la porte risquée).
  Depuis la carte de la région, une mission se lance avec la porte normale (niveau ★★).
- **Le boss** s'ouvre avec 4 clés. Combat : 10 points de vie à faire tomber, 3 cœurs ; une bonne réponse = −1 point de vie,
  −2 après 3 bonnes réponses d'affilée (« coup critique »). Les questions mélangent toutes les missions de la région.
  **Première victoire : +100 XP de bonus et un trophée** dans le profil de l'élève.
- Après un échec, le bouton « S'entraîner sur l'exerciseur » mène à l'exerciseur de la mission.
- **Choix libre de la région** : un élève qui n'a encore rien fait voit « Choisis ta première région sur la carte ». Ensuite,
  la carte « Prochaine mission » propose la suite de la région jouée en dernier (sur un autre appareil : la région la plus avancée).
- **Niveau** : la carte de l'Expédition suit le niveau choisi sur l'accueil (boutons 4e / 3e), comme les exerciseurs.
- **Espace professeur, onglet « Expédition »** : pour chaque élève, étoiles au total, puis par région (étoiles et missions
  réussies, ✓ si le boss est battu), Tour du Gardien, nombre de missions jouées, dernière mission et **« À aider »** : les
  missions ratées au moins 2 fois et pas encore réussies. Les filtres Classe et Élève s'appliquent (pas la période).
- **Les missions de 4e** :
  Archipel des Nombres : additionner des relatifs, multiplier des relatifs, fractions égales, additionner des fractions,
  critères de divisibilité (les questions de l'ancien jeu) ; boss : le Dénominateur Fou.
  Ruines de la Géométrie : l'égalité de Pythagore, calculer une longueur, la réciproque, angles et figures, vitesses et durées ;
  boss : la Sentinelle des Angles.
  Marais du Calcul : simplifier, réduire, distributivité simple, double distributivité, résoudre une équation ; boss : le Crapaud Littéral.
  Observatoire : tableaux de proportionnalité, produit en croix et ratios, pourcentages, statistiques, programmes Scratch ;
  boss : le Cyclope des Données.
- **Les missions de 3e** :
  Archipel des Nombres : relatifs et priorités, fractions, critères de divisibilité, multiples, diviseurs et nombres premiers,
  PGCD et PPCM ; boss : le Grand Diviseur.
  Ruines de la Géométrie : Pythagore et sa réciproque, Thalès (l'égalité ; longueurs et réciproque), trigonométrie
  (les formules ; longueurs et angles) ; boss : le Colosse de Thalès.
  Marais du Calcul : distributivité simple, double distributivité, identité remarquable et factorisation, équations,
  équation produit nul ; boss : la Grande Inconnue.
  Observatoire : fonctions (lecture graphique ; tableaux et formules), probabilités, statistiques, Scratch ; boss : la Courbe Folle.
- **La Tour du Gardien** s'ouvre quand les 4 boss de région sont battus : le Gardien du Grand Carreau a 15 points de vie
  et pose des questions de toutes les régions. Le battre termine l'expédition de l'année (+100 XP de bonus et un trophée).
- **Progression sur tous les appareils** : chaque mission ou combat est envoyé au tableur comme une série
  (« Expédition · … », le niveau donne la porte : Calme, Normale, Risquée ; pour un boss : Victoire ou Défaite).
  Les XP sont calculés comme pour une série. Le bonus de 100 XP est une ligne « Bonus expédition » (masquée dans l'espace
  professeur, et qui ne compte pas comme une série de la semaine).
- **Sur l'accueil**, la carte de l'Expédition affiche, pour la classe de l'élève : la part des élèves de la classe (parmi ceux
  qui ont déjà utilisé le site) qui ont commencé l'Expédition, et le **meilleur explorateur** (prénom, étoiles, boss battus).
  Ces chiffres sont calculés par le script Google et gardés 10 minutes en mémoire.

---

## Étape 5 : consulter les résultats

- Lien **Espace professeur** en bas du portail, ou adresse du site suivie de `#prof`, puis votre code.
- Onglet **Par élève** : nombre de séries, taux de réussite, meilleur score par exerciseur et par niveau, dernière activité.
- Onglet **Toutes les séries** : la liste chronologique.
- Filtres par classe, exerciseur, période et prénom. Le bouton **Actualiser** recharge les derniers résultats.
- **Trier** : cliquez sur un titre de colonne (Date, Élève, Classe, Score…) ; un deuxième clic inverse l'ordre (flèche ▲ ▼).
- Le tableur Google contient toutes les données brutes, avec le détail question par question, pour vos tris ou exports.

**Supprimer des résultats** (un prénom fantaisiste, une faute de frappe, des essais, ou tout en fin d'année).
- Le bouton **Supprimer** au bout d'une ligne supprime cette ligne. Dans l'onglet **Par élève**, il supprime l'élève avec
  **toutes** ses séries.
- Pour en supprimer **plusieurs d'un coup** : cochez les cases au début des lignes (**Maj + clic** pour cocher toute une plage),
  puis cliquez sur **Supprimer la sélection**.
- La case dans l'**en-tête** coche **toutes les lignes des filtres actuels** : par exemple, toute la 4e 3, ou tout,
  avec la période « Depuis le début ».
- Une confirmation est toujours demandée. **La suppression est définitive**, sauf à passer par l'historique des versions
  de Google Sheets (Fichier > Historique des versions).
- Si l'élève refait une série avec le même prénom sur le même appareil, il réapparaît. Pour corriger durablement un prénom,
  demandez-lui de cliquer sur **Modifier** en haut du portail et de taper son vrai prénom.

---

## XP, niveaux et conseils du prof

- **XP** : chaque série terminée rapporte 10 XP par bonne réponse, plus 20 XP si elle est réussie (8/10 ou plus).
  Le calcul est fait par le script Google, dans l'onglet **Profils** (une ligne par élève : XP, nombre de séries,
  dernier jour, jours d'affilée). Les XP suivent donc l'élève sur n'importe quel appareil.
  Les séries envoyées avant la mise en place des XP sont comptées automatiquement à la première nouvelle série.
- **Niveaux** : 10 niveaux portant le nom d'un mathématicien ou d'une mathématicienne (Hypatie, Al-Khwârizmî, Euclide,
  Fibonacci, Descartes, Sophie Germain, Euler, Emmy Noether, Ramanujan), avec une anecdote (touchez le niveau sur l'accueil).
  L'avatar gagne un côté à chaque niveau : triangle, carré, pentagone… et devient un cercle au niveau 10.
- **🔥 Jours d'affilée** : nombre de jours de suite avec au moins une série terminée.
- **Conseils du prof** : dans l'espace professeur, ouvrez « Conseils du prof », ajoutez des exerciseurs (avec leur niveau ★)
  pour la 4e et la 3e, rangez-les avec les flèches, puis « Enregistrer les conseils ». Les élèves voient la liste sur l'accueil,
  et les exerciseurs déjà réussis sont barrés.
- Supprimer un élève dans l'espace professeur efface aussi sa ligne de l'onglet Profils.
- Supprimer **une ou plusieurs séries** (onglet « Toutes les séries », cases à cocher) recalcule la progression de
  l'élève concerné (XP, meilleurs scores, semaines) à partir des séries qui restent : pratique quand un élève a fait
  une série sous le nom d'un camarade. Au début de chaque série, un bandeau rappelle « Série au nom de Léa · 3e 1 ·
  ce n'est pas toi ? Changer d'élève ».
- **Ma constellation** (carte sur l'accueil, sous le jeu) : chaque exerciseur du niveau est une étoile placée dans un repère.
  Elle s'allume quand l'élève réussit une série (8/10 ou plus) et grossit avec les niveaux ★★ et ★★★.
  Les étoiles d'un domaine dessinent une figure (π pour Nombres et calculs, triangle rectangle pour la géométrie,
  cercle pour Grandeurs et mesures, éclair pour les automatismes) qui brille quand toutes sont allumées.
  En touchant une étoile, l'élève voit ses coordonnées, ses meilleurs scores, et peut ouvrir l'exerciseur.
  Les étoiles se placent toutes seules quand on ajoute des exerciseurs.

## Progression, semaines, récompenses, brevet, 5 minutes chrono

- **La progression suit l'élève** d'un appareil à l'autre (prénom + classe) : XP, meilleurs scores de chaque exerciseur
  (et donc étoiles de la constellation et « ✓ réussi » des conseils), progression dans l'Expédition, semaines validées,
  avatar choisi. Tout est rangé dans l'onglet **Profils** du tableur (colonne « Progression »).
  Pour les élèves qui avaient déjà travaillé, tout est recalculé à partir de l'onglet Résultats.
  Les meilleurs scores sont rangés par élève : sur une tablette partagée, chacun voit les siens.
- **Semaines validées** : 3 séries dans la semaine (du lundi au dimanche) valident la semaine ; l'accueil affiche
  « Cette semaine ●●○ 2/3 » et « 📅 4 semaines d'affilée ». Le 🔥 des jours d'affilée reste. Les semaines de vacances
  de la zone A ne cassent pas le compteur : leurs lundis sont listés dans `app.js` et dans `Code.gs` (`LUNDIS_VACANCES`),
  à compléter pour l'année 2027-2028.
- **Mon profil** (bouton sur la carte d'accueil, ou toucher l'avatar) : couleur de l'avatar (une par niveau), motif
  (rayures, pois, étoiles, damier, cible : niveaux 2, 4, 6, 8, 10), **trophées de l'Expédition** (un par boss battu),
  et **l'album des mathématiciens** (une carte par niveau, les autres en silhouette).
- **Brevet (3e)** : carte « Brevet J−… » (première épreuve le 24 juin 2027, `DATE_BREVET` dans `app.js`) avec la partie
  des automatismes suggérée cette semaine (Nombres, Calcul littéral, Fonctions et données, Géométrie, Tout mélangé,
  en alternance) ; elle est signalée « Suggérée cette semaine » dans l'exerciseur.
- **5 minutes chrono** : 5 questions mélangées, tirées des exerciseurs que l'élève a déjà travaillés (tous ceux de
  son niveau s'il en a fait moins de deux). Elles rapportent des XP et comptent pour la semaine. Dans l'espace
  professeur, la ligne indique seulement « fait » (pas de score, pas de détail), et l'onglet Par élève a une colonne
  « 5 min chrono ».

## Révisions du brevet blanc (3e, jusqu'au lundi 11 janvier 2027)

- **Bandeau** en haut de l'accueil, visible seulement quand le niveau 3e est choisi (et jamais pour un élève inscrit en 4e) : compte à rebours J−n, nombre d'étapes validées, bouton « Je révise ». Il disparaît tout seul le 11 janvier au soir.
- **Page « Brevet blanc »** (adresse `#brevet-blanc`) : déroulé de l'épreuve, planning en 6 étapes, deux épreuves et des conseils pour les vacances.
- **Planning** : 6 étapes. Étape 1 : 7/8 à l'épreuve chronométrée d'automatismes. Étapes 2 à 6 (Notion de fonction, Arithmétique, Probabilités, Théorème de Pythagore, Scratch) : 8/10 à une **série de révision** de 10 questions, lancée par le bouton « Valider l'étape » ; elle mélange les niveaux ★★ et ★★★ du chapitre (Pythagore et sa réciproque ; Scratch ★ et ★★). Un lien mène aussi à l'exerciseur du chapitre pour s'entraîner avant.
- **Progression sur tous les appareils** : une étape est validée d'après le meilleur score de sa série, que le tableur renvoie à chaque connexion. L'élève retrouve donc son planning sur l'ordinateur du collège, une tablette ou son téléphone, à condition de taper son prénom et sa classe de la même façon.
- **Bonus** : les 6 étapes validées donnent **+100 XP**, une seule fois. Pour ne pas toucher au script Google, ce bonus est envoyé comme une ligne de résultat « Bonus révisions brevet blanc » notée 8/10 (ce qui vaut exactement 100 XP avec le calcul habituel). Cette ligne est masquée dans les onglets de l'espace professeur, mais elle reste dans le tableur et compte comme une série pour la semaine de l'élève.
- **Partie 1 · Automatismes** : 8 questions en 20 minutes, sans calculatrice, note sur 6. À chaque sujet : coordonnées d'un point, multiplication ou division de fractions, double distributivité, reconnaître un solide, cosinus/sinus/tangente sous forme de quotient ; plus 3 questions tirées parmi les autres automatismes. Le minuteur ne s'arrête pas et l'épreuve ne peut pas être mise en pause ; à la fin du temps, les questions non traitées comptent comme fausses. Questions : repérage, fractions, arithmétique, double distributivité, distributivité simple avec un facteur négatif, solides, trigonométrie (quel quotient pour cos, sin ou tan), pourcentages ou calculs, fonctions et statistiques, équations ou Pythagore.
- **Partie 2 · Brevet d'entraînement** : 4 exercices (18 questions) dans un ordre qui change, calculatrice autorisée, note sur 14, pause possible. Situations volontairement différentes du brevet blanc de l'an dernier et de la fiche de révision : roue de loterie, cartes ou jetons avec un script Scratch ; courbe, formule, tableau ou programme de calcul ; rampe d'accès, écran de télévision ou jardin public ; fleuriste, libraire ou club de sport (PGCD), coureurs sur une piste (PPCM). Le bilan donne la note et un tableau exercice par exercice avec un lien « À retravailler » vers l'exerciseur concerné.
- **Espace professeur, onglet « Brevet blanc »** : pour chaque élève de 3e, les 6 étapes, les meilleures notes /6 et /14, le nombre de séries depuis le 11 décembre et le bonus. Les séries de révision apparaissent aussi dans « Toutes les séries » sous le nom « Révision brevet blanc · … ». Les filtres Classe et Élève s'appliquent.

## Tableau de bord et accès des collègues

- **Tableau de bord** (premier onglet de l'espace professeur, pour vous seul) : élèves qui ont utilisé le site, actifs
  cette semaine, séries terminées, réussite moyenne, classes concernées ; deux diagrammes sur les dix dernières semaines
  (élèves actifs, séries) ; un tableau par classe ; les exerciseurs les plus faits. Il porte sur toutes les données,
  sans tenir compte des filtres.
- **Accès des collègues** (rubrique de l'espace professeur, visible avec votre code seulement) : « Ajouter un collègue »
  propose un code de 8 caractères (modifiable, 6 au minimum) ; indiquez son nom, cochez ses classes, puis
  « Enregistrer les accès ». Donnez-lui son code. Avec ce code, il voit seulement ses classes (onglets Par élève, Toutes
  les séries, Classes, Jeu), sans pouvoir supprimer, modifier les conseils ni voir le tableau de bord.
  Pour retirer un accès : « Supprimer cet accès », puis « Enregistrer les accès ». Les codes sont rangés dans les
  réglages de votre script Google, jamais dans les fichiers publics.

## Suivi des élèves dans l'espace professeur

- **Onglet Par élève** : élève, classe, **dernière activité** (juste après la classe), séries, réussite, **dernière série**
  (exerciseur, niveau, score), « 5 minutes chrono » (oui ou non), **niveau et XP**, **avatar** (personnalisé ou non).
  Le bouton « Toutes ses séries » (ou un clic sur le prénom) ouvre la **fiche de l'élève** : niveau, XP, réussite,
  résumé par exerciseur avec ses meilleurs scores, et la liste complète de ses séries.
- **Onglet À relancer** : les élèves qui ont déjà fait au moins une série, mais aucune depuis 14 jours (toutes périodes
  confondues ; les filtres Classe et Élève s'appliquent).
- Les tableaux défilent dans leur cadre : l'en-tête reste visible, et une barre de défilement horizontale est aussi en haut.
- **Connexions des collègues** : dans « Accès des collègues », sous chaque nom, la dernière connexion, le nombre de
  connexions du mois et les dix dernières (nom et date seulement, gardés dans les réglages du script).

## Statistiques par classe

- **Pour les élèves** : carte « Les classes en action » sur l'accueil : nombre d'élèves actifs (au moins une série)
  cette semaine dans les classes de leur niveau qui ont travaillé (et la leur), avec le nombre de séries, leur rang et
  ce qu'il manque pour passer devant la classe suivante. Aucun prénom. Remise à zéro chaque lundi.
  Le script Google calcule ces totaux et les garde 10 minutes en mémoire.
- **Pour le professeur** : onglet « Classes » de l'espace professeur : élèves actifs, séries, réussite moyenne et
  « 5 minutes chrono » par classe, avec les filtres du haut (période, exerciseur…).

## Rappels de cours et rattrapage

- **Rappel de cours** : sur la page de chaque exerciseur (sauf les automatismes), une carte « Rappel de cours »
  donne la règle en quelques lignes avec un exemple ; les compléments propres à un niveau sont marqués ★★ ou ★★★.
  L'élève peut la replier (l'appareil s'en souvient) et la rouvrir avec « Revoir le rappel ».
- Pendant une série, le bouton **Rappel** (en haut, à côté de la croix) affiche la règle sans quitter la question.
- **Après 2 erreurs d'affilée**, le rappel s'affiche tout seul avant la question suivante (une fois par série au plus).
- Les textes des rappels sont dans `themes.js`, tout en bas (bloc `COURS`).
- **Rattrapage (automatismes)** : après une erreur, l'élève peut demander une question du même type, avec d'autres nombres.
  Elle ne compte pas dans le score (une seule par erreur ; bouton « Passer » pour continuer directement).
  Le bilan affiche « Rattrapages : 2 réussis sur 3 », et le détail envoyé au tableur indique par exemple « Q4 faux ratt ok ».

## Les exerciseurs

**Rangement par domaines.** Après le choix 4e / 3e, l'élève voit six tuiles de couleur : Nombres et calculs (bleu),
Espace et géométrie (vert), Grandeurs et mesures (orange), Données et fonctions (violet), Algorithmique (rose)
et, en 3e seulement, Automatismes du brevet (jaune). Un domaine sans exerciseur s'affiche grisé avec « Bientôt ».
Chaque exerciseur est rangé grâce à son champ `domaine` (dans `themes.js`) : « Fractions » et « Calcul littéral »
vont dans Nombres et calculs, « Géométrie » dans Espace et géométrie. La liste est en haut de `app.js` (`DOMAINES`).
Quand un élève réussit une série (8/10 ou plus), une pluie de symboles (π, √, ∞, Σ…) tombe sur l'écran.

Il y a 3 niveaux de difficulté par exerciseur. Tous sont pour la 4e et la 3e, sauf ceux marqués 3e.

### Calcul littéral

Le clavier propose les chiffres, les lettres de l'exercice, +, −, ² et ³, ainsi que des parenthèses pour la factorisation.

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Simplifier une expression | 5 × a × 4 | a × 2 × a × a, 2y × 7y | sommes de produits |
| Réduire une expression | 9a − 7a, 8x + 2x + 6 + 5 | avec des soustractions | avec des x², ou expression déjà réduite |
| Distributivité simple | 5(a + 9), (11 + c) × 7 | 3a(6 − 5a), −2(3x − 5), −(3x − 8 + 7x²) | développer et réduire, parenthèses précédées de − |
| Double distributivité | (x + 1)(x + 5) | (3 − 2x)(4 + x) | 6 + (5y − 2)(3 − 4y), 2x(1 − x) − (x − 4)(3x + 1), (4z + 3)² |
| Identité remarquable (3e) | (x − 3)(x + 3) | (4x − 7)(4x + 7), (3 + 2x)(3 − 2x) | pour les experts : 2(x + 3) − (2x + 3)(2x − 3) |
| Factoriser (3e) | 3x − 3, −2x² − 2 | 7x² − 5x, 30a + 36a² | x² − 16, 1 − 49x², (2x + 1)(3x − 5) + (2x + 1)(x + 4) |

### Géométrie

Une figure est dessinée automatiquement (triangle toujours nommé ABC, angle droit en A, B ou C), sauf pour environ une question
sur trois, rédigée sans figure. Un rappel « Prépare ta calculatrice ! » s'affiche à l'ouverture de ces exerciseurs.

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Théorème de Pythagore | égalité de Pythagore (à choisir) et hypoténuse, résultats entiers | un côté de l'angle droit, arrondi au dixième | mélange : hypoténuse ou côté, arrondi au dixième |
| Réciproque de Pythagore | un seul niveau : « le triangle est-il rectangle ? » (Oui / Non), puis « en quel point ? » (A / B / C) | | |

La correction suit la rédaction du cours : « Dans le triangle ABC rectangle en A, d'après le théorème de Pythagore :
BC² = AB² + AC² … BC = √… ≈ … cm ». Pour la réciproque : plus grand côté, calcul des deux membres, conclusion.

### Grandeurs et mesures

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Vitesses et conversions | durées : 2,35 h = 2 h 21 min ; 432 min = 7,2 h ; 2 h 45 min = 165 min ; 395 s = 6 min 35 s | vitesse, distance ou durée (v = d ÷ t), durées en heures décimales ou en h min | km/h ↔ m/s (÷ 3,6 et × 3,6), problèmes : guépard, voilier, orage |

Les nombres sont choisis pour que les résultats tombent juste ; seuls quelques problèmes du niveau ★★★ demandent
explicitement un arrondi au dixième. Les réponses en « h min » se tapent avec les touches h, min et s du clavier.
Rappel « Prépare ta calculatrice ! » à l'ouverture de l'exerciseur.

### Automatismes du brevet (3e uniquement)

Questions courtes et variées, **sans calculatrice** (rappel à l'ouverture). Pas d'étoiles : l'élève choisit une **partie**.
Dans une série, deux questions du même type ne tombent pas deux fois tant que c'est possible. Environ une question sur trois
a un résultat ou un terme négatif dans les parties 1 et 2.

| Partie | Exemples de questions |
|---|---|
| Nombres et calculs | simplifier une fraction ; somme, produit, quotient de fractions (signes − possibles) ; relatifs, (−3)² et −3² ; 40 % de 200, prix après une baisse ; un diviseur de 150 (QCM) ; 5□7 divisible par 9 ; 57 est-il premier ? ; décomposition en facteurs premiers (QCM) ; tableau de proportionnalité ; le plus petit nombre (QCM) ; priorités |
| Calcul littéral | réduire (2x + 3 − 5x + 8 ; 7x − 3 − 2(x − 5)) ; développer ; factoriser (4x + 8 ; x² − 16) ; résoudre 4x + 7 = 19 ; valeur pour x = −3 ; programme de calcul (QCM) ; équation produit nul (QCM) |
| Fonctions et données | image par le calcul ; image ou antécédent lus sur une droite dessinée ; moyenne, médiane, étendue ; diagramme en barres ; probabilités (sac de boules, lettres d'un mot) |
| Géométrie | égalité de Pythagore (QCM) ; Pythagore avec des nombres simples ; réciproque ; Thalès (avec ou sans figure) ; quotient du cosinus, du sinus ou de la tangente (QCM) ; aires et périmètres ; formules du cercle, volume d'un cylindre (QCM) ; angles d'un triangle, angle au centre d'un polygone régulier |
| Tout mélangé | 10 questions tirées dans les 4 parties |

À venir : Scratch, transformations, puissances de 10 et notation scientifique.

### Nombres relatifs (4e et 3e)

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Additionner et soustraire des relatifs | deux nombres, entiers ou décimaux simples (−7 + 12 ; −2,5 − 4) | soustraire un négatif (3 − (−5)), nombre manquant (−6 + ? = 2 ; ? − 4 = −9) | suites de calculs (4 − (−6) − 9 + 2), on regroupe positifs et négatifs |
| Multiplier et diviser des relatifs | deux nombres : produit ou quotient (entiers, et 1 fois sur 4 un décimal simple : −2,5 × 4) | 3 ou 4 facteurs (compter les négatifs), facteur manquant : −8 × ? = 40, ? ÷ (−5) = −7 | priorités (−6 + (−4) × (−6)), deux produits, parenthèses, carrés ((−4)² et −4²), quotient (44 ÷ (2 − (−9))) |

La correction rappelle la règle des signes (ou le nombre de facteurs négatifs) et détaille les étapes.
Clavier : chiffres, signe − et virgule.
Écriture : jamais « + (−5) » mais « − 5 », y compris dans les corrections ; les parenthèses seulement quand deux « moins »
se suivent (3 − (−5)) et pour les facteurs négatifs d'un produit ou d'un quotient (9 × (−1,5)).

### Programmes Scratch (4e et 3e, tuile Algorithmique)

Les scripts sont dessinés avec les blocs de Scratch (couleurs des catégories), et il y a toujours un nombre à trouver.

| Niveau | Contenu |
|---|---|
| ★ Programmes de calcul et hasard | ce que dit le lutin à la fin d'un programme de calcul ; compléter « nombre aléatoire entre … et … » pour simuler un dé, une carte, un jeton (un des deux nombres manque) |
| ★★ Boucles et conditions | variable après « répéter … fois » ; doublement ; « si … alors … sinon » ; boucles imbriquées ; nombre de répétitions manquant |
| ★★★ Tracer une figure | la figure est dessinée à côté du script (carré, triangle équilatéral, pentagone, hexagone, octogone, rectangle) ; compléter l'angle (360 ÷ n), le nombre de répétitions ou la longueur d'un côté ; parfois avec un bloc personnalisé « définir carré » |

### Notion de fonction (3e, tuile Données et fonctions)

| Niveau | Contenu |
|---|---|
| ★ Vocabulaire et lecture graphique | traduire « 5 est l'image de −2 par f » en f(−2) = 5 (et l'inverse) ; lire une image ou les antécédents sur une courbe (0, 1, 2 ou 3 antécédents) ; situations : randonnée, musée, batterie de téléphone, marée, fréquence cardiaque (image, antécédents, maximum, sens de f(a) = b) |
| ★★ Tableau de valeurs et formule | image et antécédents dans un tableau ; « Noah écrit g(10) = −3, a-t-il raison ? » ; image par une formule (entiers, décimaux, fractions) ; vrai/faux ; associer un tableau à sa formule ; antécédent par une fonction affine ; location de kayak, °C → °F, bougie, piscine qu'on vide ; proportionnalité |
| ★★★ Programme de calcul et Scratch | calculer avec un nombre négatif ou une fraction ; expression de g(x) (QCM avec les pièges de parenthèses) ; « 5 est-il un antécédent de 75 ? » ; nombre de départ pour obtenir un résultat ou 0 ; compléter un script Scratch ; retrouver g(x) à partir d'un script |

Les situations sont volontairement différentes de celles du brevet blanc et des fiches papier. Les courbes passent toujours par des points du quadrillage : les lectures sont exactes.

### Proportionnalité (4e, tuile Données et fonctions)

- ★ **Tableaux et graphiques** : proportionnel ou pas (avec des tableaux pièges : partie fixe comme une carte d'adhérent, ou une valeur qui ne suit pas), coefficient de proportionnalité et ce qu'il représente, compléter un tableau, calculer une valeur (« prix de 32 L »), graphique : points alignés avec l'origine, alignés sans passer par l'origine, ou non alignés.
- ★★ **Quatrième proportionnelle et ratios** : produit en croix dans un tableau 2 × 2 (avec des décimaux), problèmes (car, recette, robinet, voiture électrique, vélo, tissu), partage selon un ratio a : b ou a : b : c (valeur d'une part, part de chacun), mélanges (sirop, peinture, mortier, cocktail, filles et garçons d'un club).
- ★★★ **Pourcentages** : x % d'une quantité, nouveau prix après une réduction ou une hausse, retrouver le total (100 %), déterminer un pourcentage ou un pourcentage d'évolution, deux pourcentages à la suite (prix final, ou « le vendeur a-t-il raison ? »).
- Calculatrice autorisée. La correction donne le tableau, le produit en croix ou le calcul, puis la conclusion.

### Calcul littéral : 4e et 3e séparées

- **4e : « Distributivité »** en trois niveaux. ★ k(x + a) et k(x − a) avec un facteur positif ; ★★ facteur négatif devant la parenthèse (−3(x − 4)) et kx(ax + b) ; ★★★ double distributivité (x + a)(x + b), (ax + b)(cx + d), avec au plus un signe − et jamais de facteur négatif en tête. Pas de « développer et réduire » avec d'autres termes autour.
- **3e** : « Distributivité simple » et « Double distributivité » restent comme avant, mais ne sont plus visibles en 4e.
- Simplifier une expression, Réduire une expression et Résoudre une équation restent communs aux deux niveaux.

### Arithmétique (3e, tuile Nombres et calculs)

| Niveau | Contenu |
|---|---|
| ★ Division euclidienne, multiples et diviseurs | quotient ou reste (457 = 13 × 35 + 2) ; « est-il divisible par… ? » ; multiples de 12, trois diviseurs de 84 (QCM) ; critères de divisibilité par 2, 3, 5 et 9 ; nombre de diviseurs |
| ★★ Nombres premiers et décomposition | « 423 est-il premier ? » ; lequel est premier ? ; décomposition en produit de facteurs premiers (QCM) ; fraction irréductible en décomposant ; proportion |
| ★★★ PGCD et PPCM (calculatrice) | tartelettes, dragées, biscuits (PGCD : nombre maximal, composition, « peut-il en faire 15 ? ») ; bus, bateaux, satellites, circuits (PPCM, avec l'heure ou la date) ; la correction donne directement le résultat de la calculatrice |

### Trigonométrie (3e, tuile Espace et géométrie)

| Niveau | Contenu |
|---|---|
| ★ Écrire cos, sin ou tan | triangle rectangle avec ses trois longueurs : écrire le rapport **sous forme de fraction** (6/10 accepté sans simplifier ; un nombre décimal n'est pas compté faux, le site redemande une fraction) ; parfois une question de vocabulaire (hypoténuse, côté adjacent, côté opposé) |
| ★★ Calculer une longueur | un angle et une longueur connus, longueur arrondie au dixième ; la correction suit les 5 étapes du cours |
| ★★★ Calculer un angle | deux longueurs connues, angle arrondi au degré (cos⁻¹, sin⁻¹, tan⁻¹) ; problème de la tyrolienne (angle inférieur à 30° ?) |

Les lettres et l'orientation du triangle changent à chaque question. Mention « Calculatrice en mode degrés » sur la page de l'exerciseur.

### Théorème de Thalès (3e, tuile Espace et géométrie)

| Niveau | Contenu |
|---|---|
| ★ Écrire l'égalité de Thalès | figure en triangles emboîtés ou en « papillon », avec des lettres variées : choisir la bonne égalité de rapports (QCM) |
| ★★ Calculer une longueur | côté du petit triangle, côté parallèle ou côté du grand triangle ; la correction écrit l'égalité utile et le produit en croix |
| ★★★ Réciproque et problèmes | réciproque (les droites sont-elles parallèles ? avec les produits en croix) ; longueur à reconstituer (AB = AM + MB) ; la rivière (deux perpendiculaires à une même droite sont parallèles) ; la hauteur d'un immeuble grâce à l'ombre |

### Équations (tuile Nombres et calculs, chapitre Calcul littéral)

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Résoudre une équation (4e et 3e) | x + a = b ; ax = b (solution entière ou fractionnaire) | ax + b = c ; ax + b = cx + d (« chacun rentre chez soi ») | avec des parenthèses (on développe d'abord) ; tester si un nombre est solution (QCM) ; mise en équation (carte de cinéma, croissants) |
| Équation produit nul (3e, un seul niveau) | (ax + b)(cx + d) = 0, aussi sous la forme (3 − 7x)(…) ou x(…) : on demande la plus petite ou la plus grande des deux solutions, la correction donne les deux | | |

Réponse : un entier ou une fraction (une fraction non simplifiée est acceptée avec un conseil). La correction montre
chaque étape (« on soustrait 2x des deux côtés », « on divise par 4 ») et la vérification.

### Statistiques (tuile Données et fonctions) : un exerciseur pour la 4e, un pour la 3e

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Statistiques (4e) | effectif total, effectif d'une valeur, fréquence (fraction ou décimal), fréquence en %, étendue | moyenne d'une petite série, moyenne de décimaux (tailles), moyenne pondérée (tableau d'effectifs) | effectif d'une classe (6 ≤ ℓ < 8), fréquence en % d'une classe, moyenne avec les milieux de classes, lecture d'un diagramme en barres, affirmation à vérifier (« 75 % des enfants ont moins de 8 mois ») |
| Statistiques (3e) | moyenne, étendue, fréquence en % sur de petites séries | médiane d'une série (nombre de valeurs pair ou impair), médiane à partir d'un tableau d'effectifs | type brevet : diagramme en barres et pourcentage, formule de tableur (=MOYENNE, =SOMME), valeur manquante grâce à l'étendue, objectif de moyenne, interprétation de la médiane, affirmation avec une fraction |

L'énoncé précise l'arrondi quand il en faut un. Les automatismes du brevet (Fonctions et données) proposent aussi
une moyenne, une fréquence en %, et une médiane avec un petit rappel de cours dans l'énoncé.

### Probabilités (3e, tuile Données et fonctions)

Expériences à **une seule épreuve** (les expériences à deux épreuves ne sont plus au programme).

| Niveau | Contenu |
|---|---|
| ★ Vocabulaire | expérience aléatoire ou non ; nombre d'issues d'un événement ; événement certain, impossible ou ni l'un ni l'autre ; événements incompatibles ; issues de l'événement contraire (QCM) |
| ★★ Calculer une probabilité | dés et jetons numérotés (pair, premier, multiple de…, supérieur ou égal à…) ; urne de boules de couleurs ; jeu de 32 cartes ; événement contraire (1 − p) ; probabilité manquante (la somme vaut 1) |
| ★★★ Raisonner | tableau à double entrée ; comparer une probabilité à un nombre ; on enlève des boules puis on recalcule ; quel événement a cette probabilité ? ; urne avec couleurs et numéros |

Réponse en fraction ou en décimal (les deux sont acceptés) ; une fraction non simplifiée est acceptée avec un conseil.
Les automatismes du brevet (partie Fonctions et données) proposent aussi ces questions de probabilités.

### Automatismes de 4e (4e seulement)

Questions courtes, sans calculatrice, avec le rattrapage après une erreur. Parties : calcul mental et priorités ;
nombres relatifs (addition, soustraction, produit, comparaison) ; fractions (comparer, fraction d'une quantité, fraction
égale, écriture décimale, simplifier) ; proportionnalité et pourcentages (quatrième proportionnelle, 10/25/50 %, prix
unitaire, échelle) ; grandeurs et unités (conversions, durées, aires et périmètres du rectangle, du triangle, du disque
avec π ≈ 3,14) ; géométrie (angles d'un triangle, triangle isocèle, angles opposés par le sommet, angle plat, nature
d'un triangle) ; tout mélangé. Tuile « Automatismes de 4e » sur l'accueil des 4e.

### Fractions

| Exerciseur | ★ | ★★ | ★★★ |
|---|---|---|---|
| Fractions égales | 3/4 = ?/20 | 15/25 = ?/5 | 6/9 = ?/15 (simplifier, puis multiplier) |
| Simplifier une fraction | une division | plusieurs étapes (81/108) | grands nombres et signes − |
| Additionner et soustraire | un dénominateur dans la table de l'autre (3/4 − 5/12) | dénominateurs premiers entre eux (2/7 − 1/6) | mélange, trois fractions, parenthèses |

### Règles de correction

- **Calcul littéral** : l'ordre des termes est libre (4x + 16 ou 16 + 4x).
  Une réponse égale mais non réduite (1x, 3x + 2x…) est comptée fausse, avec le message « Presque ! ».
- **Factoriser** : la réponse doit être un produit, factorisé au maximum. L'ordre des facteurs est libre.
  Une réponse développée est refusée (« ce n'est pas un produit »).
  Une factorisation incomplète aussi : 3(2x² − 5x) pour 6x² − 15x, où il reste x en facteur commun.
- **Simplifier une fraction** : une fraction qui n'est pas irréductible est comptée fausse (« Presque ! »).
- **Additionner et soustraire** : environ 4 soustractions sur 10 donnent un résultat négatif. Le signe − est accepté
  devant la fraction, au numérateur (−7/12) ou au dénominateur (7/−12). Un résultat juste mais non simplifié
  est compté juste, avec un conseil pour le simplifier.

---

## Modifier le site plus tard

### Mise à jour de novembre 2026 (portail par niveau, jeu, nouvelles classes, changer d'élève)

Cette mise à jour touche le site **et** le script Google (le jeu enregistre ses scores dans un nouvel onglet « Jeu » du tableur).

1. **GitHub** : déposez `app.js`, `app.css`, `themes.js`, `LISEZMOI.md` et le dossier `apps-script`
   (**Add file > Upload files**, puis **Commit changes**). Ne déposez pas `config.js` : votre version contient l'adresse de votre script.
2. **Classes** : sur GitHub, cliquez sur `config.js`, puis sur le crayon ✏️ en haut à droite du fichier. Remplacez la ligne `classes: …` par :
   ```js
   classes: ['4e 1', '4e 2', '4e 3', '4e 4', '4e 5', '4e 6', '4e 7', '3e 1', '3e 2', '3e 3', '3e 4', '3e 5', '3e 6', '3e 7'],
   ```
   puis cliquez sur **Commit changes…** (deux fois).
3. **Script Google** (fenêtre privée, compte Maths) : ouvrez le tableur, puis **Extensions > Apps Script**.
   Effacez tout le code, collez le nouveau `apps-script/Code.gs`, **remettez votre code** à la ligne `CODE_PROF`, enregistrez.
   Puis **Déployer > Gérer les déploiements > ✏️ > Version : Nouvelle version > Déployer**. L'adresse ne change pas.
4. Testez : une série jusqu'au bout, une partie du jeu, puis l'onglet **Jeu** de la page professeur.

### Mise à jour de novembre (2) : un score de jeu par élève, tri et suppression groupée

Cette mise à jour touche le **site** et le **script Google**.
1. **GitHub** : déposez `app.js`, `app.css`, `index.html`, `LISEZMOI.md`, puis le nouveau `Code.gs` dans le dossier `apps-script`
   (copie de rangement, **sans** votre code professeur).
2. **Script Google** (fenêtre privée, compte **Maths**) : ouvrez le tableur, puis **Extensions > Apps Script**.
   **Notez votre code professeur** (ligne `CODE_PROF`), puis Ctrl + A, Suppr, et collez le nouveau `apps-script/Code.gs`.
   Remettez votre code entre les guillemets, **enregistrez**, puis
   **Déployer > Gérer les déploiements > ✏️ > Version : Nouvelle version > Déployer**.
3. Ouvrez l'**espace professeur** : les anciennes parties en double de l'onglet « Jeu » sont nettoyées automatiquement
   (une seule ligne par élève et par mode, la meilleure).

### Mise à jour de décembre 2026 : la 6e arrive (et la 5e se prépare)

- **Niveaux** : l'accueil propose 6e, 5e, 4e et 3e. Ajoutez les classes dans `config.js` (ligne `classes`) :
  `'6e 1', '6e 2', …, '6e 7', '5e 1', …, '5e 7'`. La 5e n'a pas encore de contenu (« Pas encore d'exerciseur pour la 5e »).
- **Exerciseur « Nombres entiers et décimaux » (6e, chapitre 1)** : ★ les entiers (chiffre ou nombre de…, décompositions,
  demi-droite graduée depuis 0) ; ★★ les décimaux (rang, décompositions décimales, fractions décimales, « 13 centaines et
  25 unités ») ; ★★★ décompositions fractionnaires, « Qui suis-je ? », une seule fraction décimale, demi-droite au dixième.
- **L'Expédition en 6e : le chemin des îles.** Une île par chapitre de la progression, dans l'ordre (toutes ouvertes ; les
  îles sans contenu affichent « Bientôt »), précédée de **l'île du Départ** (initiation : lire un nombre écrit en lettres,
  comparer, compléter une suite). Bouton « Aller à mon île ».
- **Règles douces (6e et 5e)** : missions de 5 questions, 4 cœurs, étoiles 3 avec 0 ou 1 erreur, 2 avec deux, 1 avec trois ;
  bouton **« Coup de pouce »** (la règle utile, une fois par mission) ; boss à 6 points de vie, ouvert avec 3 clés.
- **Île 1 · Entiers et décimaux** : chiffre ou nombre de…, décomposer, fractions décimales, demi-droite graduée ; boss : le Gobe-Chiffres.
- **Île 2 · Objets géométriques** (chapitre 2, parties I et II) : le vocabulaire ; droite, segment ou demi-droite (nommer la
  partie tracée en gras) ; appartient ou pas (∈, ∉) sur une droite ou sur deux droites sécantes ; points alignés et point
  d'intersection. Boss : la Pieuvre des Droites.
- **Île 4 · Perpendiculaires et parallèles** (chapitre 2, parties III à V et « Utilisation des propriétés ») : sécantes,
  parallèles ou perpendiculaires (seul un angle droit codé compte) ; les symboles // et ⊥ ; la bonne construction (laquelle
  des trois figures montre la perpendiculaire ou la parallèle à (d) passant par A) ; utiliser les trois propriétés (conclusion
  ou propriété à choisir, raisonnement « on sait que / or / donc » dans la correction). Boss : l'Équerre Géante.
  Les tracés à la règle et à l'équerre restent sur papier : le site travaille la reconnaissance et le raisonnement.
- **Île 3 · Nombres décimaux 1** (chapitre 3) : le rang des chiffres (chiffre souligné, partie entière et partie décimale) ;
  ajouter ou enlever un rang (« on ajoute deux dixièmes à A ») ; les différentes écritures ; nombres mystères (comme le
  contrôle n°3) et définitions du « mot caché ». Boss : la Virgule Vagabonde.
- **Île 7 · Nombres décimaux 2** (fiche du manuel et vrai ou faux du chapitre 3) : comparer (pièges 15,1 / 15,09 ;
  fractions décimales), ranger (plus petit, plus grand, ordre croissant ou décroissant), encadrer (entier qui suit ou précède,
  entiers consécutifs, au dixième, au centième), intercaler et défis (« le plus grand décimal inférieur à 83 avec un chiffre
  après la virgule »), vrai ou faux. Boss : le Dragon Rangeur.
- **Île 6 · Les angles** (chapitre « Angles ») : nommer un angle (trois lettres et un chapeau, sommet au milieu ; sommet
  et côtés) ; aigu, droit, obtus ou plat (à partir d'une mesure comme 179,9° ou d'un dessin ; estimer une mesure sans
  rapporteur) ; le rapporteur dessiné à l'écran avec ses deux graduations (lire une mesure, piège de la mauvaise graduation,
  « Saïd a mesuré 70°… pourquoi est-ce faux ? », rapporteur mal placé, choisir le bon repère pour tracer un angle) ; calculer
  (angles supplémentaires, trois angles sur une droite, angle droit + angle, points alignés ou non par le calcul, angles
  opposés par le sommet). Boss : le Grand Rapporteur. Les tracés au rapporteur restent sur papier.
- **Île 8 · Addition, soustraction, multiplication** (chapitre 8) : vocabulaire (somme, différence, produit, termes,
  facteurs ; « la différence des termes 7,1 et 5,4 ») ; additions et soustractions de décimaux, opérations posées à
  trous (« quel chiffre à la place du ? »), piège des virgules mal alignées et des retenues oubliées ; multiplier des
  décimaux (placer la virgule : 127 × 24 = 3 048 donc 12,7 × 2,4 = 30,48) ; problèmes (choisir l'opération, achats,
  années de naissance, monnaie rendue, hauteur d'une tour, tours de terrain, clôture, bénéfice des badges).
  Boss : le Golem des Retenues.
- **Île 9 · Divisions** (chapitre 7 et fiche de problèmes) : dividende, diviseur, quotient, reste ; l'égalité
  Dividende = Quotient × Diviseur + Reste (et « le reste est-il trop grand ? ») ; calculer quotient et reste ;
  retrouver le dividende ; problèmes de partage (chaises, sachets, cartons, œufs, invitations, palettes, carrelage),
  avec le piège « combien en faut-il pour tout ranger ? » (le quotient + 1). Boss : l'Ogre Partageur.
  La division décimale n'est pas encore là : elle viendra avec le chapitre correspondant.
- **Île 5 · Fractions partage** (chapitre 5, fiche, contrôle n°5, dominos) : partie colorée d'une figure (carrés, disques,
  barres, et deux unités pour des fractions plus grandes que 1 comme 7/4) ;
  barres) ; lire une abscisse sur une demi-droite graduée (y compris sans voir 0) et l'écrire « entier + fraction » ;
  placer un point (fraction à mettre au bon dénominateur) ; fractions égales, alphabet codé (24 parts entre 0 et 1),
  Joe l'escargot. Boss : Joe l'Escargot Géant. Exerciseur « Fractions partage » (6e, Nombres et calculs).
- **Île 10 · Distance et cercle** (chapitre 9, fiche, contrôle n°9, révisions) : vocabulaire du cercle sur une figure (centre,
  rayon, diamètre, corde, arc) ; rayon et diamètre (chèvre attachée, cercles alignés dans un grand cercle, cercles
  emboîtés) ; milieu d'un segment et distance d'un point à une droite ; « à moins de / à plus de » avec deux cercles.
  Boss : le Compas Tournoyant. Exerciseur « Distance et cercle » (6e, Espace et géométrie). Les tracés au compas restent
  sur papier.
- **Île 11 · Fractions** (chapitre 11) : fractions égales (compléter, « la fraction égale à 2/7 de dénominateur 14 »,
  laquelle est égale ?) ; comparer à 1 ; comparer deux fractions (même dénominateur, puis à mettre au même dénominateur) ;
  ranger ; fraction quotient (4 × 7/4 = 7 ; 3 × … = 10). Boss : la Pizza Mangeuse de Parts. Exerciseur « Fractions :
  égalité, comparaison, quotient » (6e, tuile Nombres et calculs). L'île 8 reçoit aussi les problèmes d'addition et de
  soustraction (essence, monnaie, pique-nique, marché, hauteurs des sommets).
- **Île 12 · Fractions (2e partie)** (nouvelle île ; Proportionnalité devient l'île 13 et Périmètres et aires l'île 14) :
  division décimale (lait, billet partagé), écriture décimale d'une fraction (existe ou pas, = ou ≠), fraction d'une
  quantité (les trois quarts de 63 kg, dromadaire, billes, animaux, course, trois frères). Boss : le Partageur à Virgule.
  Exerciseur « Division décimale, fraction d'une quantité » (6e, Nombres et calculs).
- **Île 13 · Proportionnalité** : reconnaître (situations, tableaux, coefficient), compléter un tableau, problèmes (retour à
  l'unité : huile, cookies, gazon, raisin, œufs en chocolat, « au maximum »), pourcentages (t % d'une quantité, réduction,
  augmentation, deux réductions, cahiers, calculer un pourcentage, retrouver le total), échelles (plan, maquette, calculer
  l'échelle). Boss : le Marchand des Soldes. Exerciseur « Proportionnalité et pourcentages » (6e, Données et fonctions).
- **Île 14 · Périmètres et aires** (chapitre 14) : d'abord par comptage sur quadrillage (aire en u.a., périmètre en u.l.,
  « même aire ? même périmètre ? »), puis les formules : périmètres (carré, rectangle, polygone, cercle avec π arrondi au
  centième, valeur exacte, changement d'unité, la corde autour de la Terre) et aires (carré, rectangle, triangle rectangle,
  triangle, disque, figure découpée). Boss : le Géant du Quadrillage. Exerciseur « Périmètres et aires » (6e, Grandeurs et
  mesures).
- **Île 15 · Scratch** : lire des scripts (blocs Scratch en couleur) : déplacer le lutin sur un quadrillage (1 carreau = 50 pas),
  reconnaître le dessin tracé, boucles « répéter » (combien de fois, de quel angle tourner, longueur tracée), variables,
  programmes de calcul et « si … alors … sinon ». Boss : le Chat Codeur. Exerciseur « Scratch : lire des scripts » (6e).
- **Île 16 · Problèmes et énigmes** : problèmes à étapes qui enchaînent au moins deux opérations différentes (+, −, ×, ÷ :
  courses et monnaie, cinéma, partage de bonbons, salle, chocolats, bus, recette, tirelire, prix du stylo, essence) ;
  choisir le calcul en une ligne (priorités, parenthèses) ; énigmes de nombres (je pense à un nombre, carré magique,
  qui suis-je ?) ; logique (poules et lapins, âges, balance, somme et différence). Boss : le Sphinx des Énigmes.
  Exerciseur « Problèmes et énigmes » (6e, Nombres et calculs).
- **Exerciseurs « Addition, soustraction, multiplication » et « Division euclidienne »** (6e, tuile Nombres et calculs,
  nouvelle rubrique « Opérations »).
- **Exerciseur « Les angles »** (6e, tuile Espace et géométrie) : ★ nommer et reconnaître ; ★★ mesurer avec le rapporteur ;
  ★★★ calculer avec des angles.
- **Exerciseur « Nombres décimaux »** (6e, tuile Nombres et calculs) : ★ écritures et rang ; ★★ comparer et ranger ;
  ★★★ encadrer et intercaler.
- **Exerciseur « Droites, segments, parallèles »** (6e, tuile Espace et géométrie) : ★ vocabulaire et notations ;
  ★★ appartenance et droites particulières ; ★★★ propriétés et constructions.
- **Le compagnon (tous les niveaux)** : à la première visite de l'Expédition, il se présente ; l'élève choisit son nom dans
  une liste (Carreau, Pixel, Virgule, Compas…) et sa couleur. Il gagne des accessoires en battant des boss (chapeau, écharpe,
  lunettes, cape, puis une couronne avec le Gardien). En 4e et en 3e, l'élève peut refuser le compagnon (et le rappeler
  dans son profil). Nom et couleur sont rangés dans l'onglet Profils du tableur, comme l'avatar.
- **Script Google modifié** : conseils du prof pour la 6e et la 5e, étoiles calculées avec les règles douces pour les
  statistiques de classe, enregistrement du compagnon.

### Accueil : l'Expédition et la Salle d'arcade en vitrine

- En haut de l'accueil, deux grandes cartes, visibles **avant même l'identification** : l'Expédition des Grands Carreaux et la
  Salle d'arcade (avec, en 3e, le bandeau des révisions du brevet blanc au-dessus). Un clic sans être identifié ouvre la fenêtre
  « Qui es-tu ? », puis le jeu. Une fois identifié, la carte de l'Expédition montre la progression et celle de l'arcade le
  nombre de jetons. Sans jeton, l'arcade renvoie vers l'Expédition (une mission rapporte un jeton) ou vers les exercices.

### Question du jour, erreurs à revoir et Salle d'arcade

- **Question du jour** (accueil) : une question à choix, du niveau de l'élève. Bonne réponse : +10 XP (ligne « bonus-qdj » dans
  le tableur, qui ne compte pas comme une série). Une flamme 🔥 compte les jours d'école d'affilée (le week-end ne casse pas la série).
- **Mes erreurs à revoir** (accueil) : chaque question ratée est gardée (30 au plus). « Revoir » lance une série avec ces questions ;
  une erreur réussie deux jours différents sort de la liste.
- **Salle d'arcade** (fichier `arcade.js`) : 4 jeux de calcul mental selon le niveau (Pluie de nombres, La Course des Carreaux,
  Tir sur cible, Le Grand Saut), records personnels. 1 partie = 1 jeton ; on gagne 2 jetons par jour de connexion et 1 jeton
  par série tentée.
- **Tout suit l'élève d'un appareil à l'autre** (prénom + classe, onglet Profils du tableur, colonne Progression) : le solde de
  jetons (le script compte les jours de connexion, les séries reçues et les parties jouées), la série de la question du jour
  (et la réponse du jour : pas de deuxième essai sur un autre appareil), les records d'arcade (le meilleur est gardé) et les
  2 dernières erreurs à revoir (l'appareil habituel garde la liste complète, 30 au plus). Script Google modifié.

### Bouton « Aide » et parcours de révision du brevet blanc

- **Bouton 💡 Aide** sur chaque question, partout sur le site (exerciseurs, automatismes, Expédition, révisions, 5 minutes chrono).
  Il affiche le rappel de cours qui correspond précisément à la question : son chapitre et son niveau (en Pythagore « Mélange »,
  la règle pour un côté de l'angle droit ou celle de l'hypoténuse selon la question ; dans les automatismes, la leçon de l'item).
  L'aide est gratuite ; elle est notée « aide » dans la colonne détail du tableur. Pas d'aide pendant les épreuves notées du
  brevet blanc (chrono des automatismes et sujet d'entraînement).
- **Révisions du brevet blanc** : chaque étape du planning propose ★, ★★ et ★★★ (séries de 10 questions lancées depuis la page
  Brevet blanc, au moins 6/10 à chacune). Quand les 3 niveaux sont faits, le bouton « Valider l'étape » se débloque.

### Identification au lancement d'une série

- On peut ouvrir toutes les pages (Brevet blanc, exerciseurs…) sans être identifié. Au moment de lancer une série (« Lancer le
  chrono », « Valider l'étape », « Commencer un sujet », un niveau d'exerciseur…), une fenêtre demande le prénom et la classe ;
  la série démarre juste après. Plus aucune série ne peut être faite sans nom.

### Mise à jour de décembre 2026 : l'Expédition remplace « Au tableau ! »

- Le script Google a changé (`apps-script/Code.gs`) : statistiques de l'Expédition pour l'accueil, suppression de tout ce qui
  concernait le jeu (onglet « Jeu », vies, parties, classement), lignes de bonus qui ne comptent plus comme une série de la semaine.
- L'onglet **Jeu** du tableur ne sert plus : il peut être supprimé (clic droit sur l'onglet, puis Supprimer). Le script ne le
  recrée pas.

### Marche à suivre habituelle

Depuis la mise à jour « Pythagore », chaque envoi de fichiers comprend aussi `index.html` : il contient un **numéro de version**
qui oblige les navigateurs à charger tout de suite les nouveaux fichiers (plus besoin de Ctrl + F5 ni d'attendre).

Pour toute modification, la marche à suivre est la même :
1. Claude vous fournit le ou les fichiers modifiés.
2. Sur GitHub, ouvrez votre dépôt, cliquez sur **Add file > Upload files** et déposez ces fichiers.
   Ils remplacent les anciens, qui portent le même nom.
3. Cliquez sur **Commit changes**. Le site est à jour en une ou deux minutes.
   Sur tablette, rechargez la page si l'ancienne version s'affiche encore.

**Ajouter un exerciseur en cours d'année.** Donnez à Claude votre fiche de cours ou d'exercices, en précisant la classe.
Claude ajoute un bloc dans `themes.js` et le teste, puis vous déposez le nouveau `themes.js`, et parfois aussi `app.js`.
Le portail, la page professeur et le tableur prennent le nouvel exerciseur en compte automatiquement.
Les scores déjà enregistrés sont conservés.

**Changer l'apparence.** Les couleurs, les polices et les arrondis sont réglés en haut du fichier `app.css`.
Changer l'apparence ne touche ni aux exercices ni aux résultats.

**Plus simple encore** : si vous reliez votre dépôt GitHub à Claude Code, Claude peut publier lui-même les modifications,
et vous n'avez plus de fichier à déposer.

**Ne modifiez pas** l'adresse du script dans `config.js` ni le nom du dépôt sans raison : le site cesserait d'envoyer
les résultats, ou son adresse changerait pour les élèves.

---

## Données personnelles (RGPD)

- Seules ces données sont collectées : prénom, classe, exerciseur, niveau, score, durée et détail juste/faux par question,
  ainsi que la progression dans l'Expédition. Sur l'accueil, l'Expédition affiche aux élèves d'une classe le prénom du meilleur
  explorateur de cette classe seulement.
  Il n'y a ni compte élève, ni e-mail, ni mot de passe.
- Elles sont stockées dans **votre** Google Drive. Le site lui-même ne garde rien sur un serveur ;
  seul le meilleur score de l'élève est gardé sur son propre appareil.
- Informez votre chef d'établissement (et le DPO académique si votre académie le demande), ainsi que les familles :
  la page `familles.html` (lien en bas de chaque page) leur explique tout, avec le contact « Collège Louis-Aragon — le professeur de mathématiques, par la messagerie de l'ENT ».
- Videz le tableur en fin d'année scolaire.
- Le site ne charge aucune police ni aucun service externe : seul l'envoi des résultats passe par Google.

## Limites à connaître

- Si le navigateur refuse la mémoire de l'appareil (navigation privée, navigateur intégré à l'ENT…), le site garde le prénom et la classe tant que la page reste ouverte ; il faudra les redonner seulement après avoir fermé ou rechargé la page.

- Il n'y a pas d'authentification élève : un élève peut taper le prénom d'un autre. L'outil sert l'entraînement, pas l'évaluation notée.
- Le code professeur se trouve dans le script Google, pas dans le site : les élèves ne peuvent pas le lire.

## En cas de problème

| Ce que vous voyez | Que faire |
|---|---|
| Bandeau « Mode démonstration » | `urlScript` est vide dans `config.js`, ou l'ancien `config.js` est encore en ligne. Vérifiez l'étape 2 et redéposez le fichier. |
| « Pas de connexion : ton résultat sera envoyé… » alors qu'Internet fonctionne | L'adresse `urlScript` est incorrecte, ou le script n'est pas déployé avec l'accès « Tout le monde ». Refaites l'étape 1, points 7 à 9. |
| « Code incorrect » dans la page professeur | Le code tapé ne correspond pas à `CODE_PROF`. Si vous avez changé le code, redéployez une nouvelle version (encadré de l'étape 1). |
| « Choisissez un code professeur… » dans la page professeur | Les guillemets de la ligne `CODE_PROF` sont vides (ou le code fait moins de 4 caractères). Tapez votre code, puis redéployez une nouvelle version (encadré de l'étape 1). |
| Page GitHub vide ou erreur 404 | Vérifiez que `index.html` est à la racine du dépôt et non dans un sous-dossier, et que GitHub Pages est activé (étape 3, point 6). |


---
© 2026 Maths DR (Grands Carreaux), collège Louis-Aragon. Tous droits réservés (voir le fichier LICENSE).


## « À faire » et défi des classes

- **À faire** : dans l'espace professeur, onglet **À faire**, choisissez le niveau, l'exerciseur, le niveau de difficulté, la date et les classes. Les élèves de ces classes voient la série sur leur accueil, avec la date. Elle est « faite » à partir de **6/10**, et seules les séries terminées après la demande comptent. Vous voyez, classe par classe, qui l'a réussie et qui ne l'a pas encore faite. Un collègue peut aussi demander une série, mais **seulement à ses classes**.
- **Défi des classes** : pour que le classement soit juste (en pourcentage de la classe), ajoutez les effectifs dans `config.js`, à la suite de la liste des classes, par exemple :
  `effectifs: { '3e 6': 27, '4e 2': 29, '4e 4': 25 },`
  Sans cette ligne, le classement reste celui du nombre d'élèves actifs.
- Ces deux fonctions demandent la dernière version de `apps-script/Code.gs` (redéployer en « Nouvelle version »).


## Le Mur des Tables (6e)

- **Accueil des 6e** : une carte « Le Mur des Tables » (page `#tables`). Trois modes : **Ma table** (une ou plusieurs tables, questions directes, à trous ou à réfléchir), **Toutes les tables** (mélange) et **Défi 60 secondes** (record personnel).
- **Le mur** : 12 × 12 briques. Une multiplication est « maîtrisée » quand l'élève l'a réussie deux jours différents (une erreur fait perdre le dernier jour). Le mur suit l'élève d'un appareil à l'autre (script Google à jour).
- **Expédition 6e** : une 17e île, **l'île des Tables** (4 missions et le boss « La Pieuvre des Tables »). L'exerciseur « Les tables de multiplication » est aussi disponible dans le domaine Opérations, et peut être demandé dans l'onglet **À faire**.
- Espace professeur : le record du défi apparaît dans l'onglet **Arcade** (« Défi des tables »).

## Accessibilité

Bouton **Aa** (en bas à gauche, sur toutes les pages) : police facile à lire, taille du texte (grande / très grande), contraste renforcé, mode calme (sans animations), règle de lecture, lecture à voix haute de la question (bouton 🔊). Les réglages sont gardés sur l'appareil de l'élève.

## Rituel de début de cours (professeur)

Espace professeur → onglet **Rituel** : choisissez 4e ou 3e et le nombre de questions (4 à 10). Le site tire des questions courtes sur des thèmes de brevet (fractions, pourcentages, équations, Pythagore, Thalès, probabilités, etc.), toutes différentes. Bouton ↻ pour changer une question, réponse affichable question par question ou d'un coup, et **Imprimer** (page des questions puis page du corrigé). Rien n'est enregistré : c'est un outil de classe.

## Le Jardin des notions (6e)

- Sur l'accueil des 6e (élève identifié) : une carte **Mon jardin** avec la plante et un pourcentage. Elle ouvre la page `#jardin`.
- La plante a 6 parties : **racines** (nombres), **tige** (opérations et tables), **feuille de gauche** (géométrie), **feuille de droite** (périmètres, aires, programmation), **fleur** (fractions), **fruits** (proportionnalité et problèmes). Les parties pas encore commencées sont grisées.
- Une partie pousse quand l'élève réussit (8/10) une série sur un de ses exercices : bourgeon, pousse, puis épanouie quand tous sont réussis. Cela marche pour les séries libres et pour les missions et boss de l'Expédition.
- Touche une partie : la liste de ses exercices avec un bouton **Lancer** qui démarre la série au bon niveau. Un bandeau conseille la prochaine pousse.
- Sans série réussie pendant 14 jours, la partie se fane (💧) ; une série réussie l'arrose. À la fin d'une série réussie, un message dit « Très bien, ça arrose ta plante ! » ou signale la pousse.
- Le jardin suit l'élève d'un appareil à l'autre (script Google à jour).

## Boîte à idées

- Accueil (élève identifié) : bouton **💡 Propose une amélioration**. L'élève choisit un type (idée, problème, trop dur ou trop facile, autre) et écrit jusqu'à 500 caractères. Prénom et classe sont envoyés avec le message ; 3 messages par jour et par élève au maximum.
- Les messages vont dans un onglet **Idées** du tableur. Espace professeur → onglet **Idées** : regroupement par sujets récurrents (nouveautés, difficulté, explications, jeux, personnalisation, récompenses, problèmes techniques), filtres par type et par statut (nouveau, retenu, fait, écarté), et un bouton **Copier un résumé** (prénoms retirés) pour le transmettre. Seul l'administrateur change les statuts et supprime ; un collègue voit les messages de ses classes.

## Accueil animé

Sur l'accueil, les cartes **Expédition** et **Salle d'arcade** font défiler leurs images toutes les 3 secondes (carte des îles, deux boss du niveau, les portes ; les 4 jeux d'arcade). Le défilement s'arrête quand on touche ou survole la carte, et ne bouge pas avec le mode calme ou si l'appareil demande moins d'animations. Les points permettent de choisir une image ; toucher la carte ouvre l'Expédition ou l'arcade comme avant.

## Revenir sur le site

- **Coffre du jour** : après sa première série de la journée, l'élève ouvre un coffre qui contient un autocollant (24 à collectionner, dessinés en SVG : communs, rares, épiques). Le coffre devient argent après 3 jours de suite, or après 7 : plus de chances de rares et d'épiques. La collection est dans « Mon profil » et suit l'élève d'un appareil à l'autre.
- **« La suite »** : à la fin de chaque série, une ou deux lignes annoncent la prochaine bonne raison de revenir (coffre de demain, séries de la semaine, rendez-vous maths).
- **Mon rendez-vous maths** (dans « Mon profil ») : l'élève choisit la fréquence (tous les jours, tous les 2 ou 3 jours, toutes les semaines, toutes les 2 semaines), le jour pour les rappels hebdomadaires et l'heure ; le site crée un fichier d'agenda (.ics). Le fichier est fabriqué sur l'appareil, rien n'est envoyé.
- **Installer le site** : le site peut s'installer comme une application (fichiers `manifest.webmanifest`, `sw.js` et icônes `icon-*.png` : à déposer avec les autres). Le bouton « Installer sur cet appareil » affiche la marche à suivre selon le téléphone.
- **Tableau de bord du professeur** : nouvelle partie « Reviennent-ils ? » (retour le lendemain, dans la semaine, dans le mois, et fidélité d'une semaine à l'autre).
- Le script Google (`Code.gs`) doit être redéployé : il garde les autocollants et la date du dernier coffre.

## Habillage « jeu vidéo » de l'accueil

Les cartes Expédition et Arcade ont un habillage de jeu (coins taillés, bordure lumineuse, interface avec puces d'infos, barre de vie des boss, titres en italique, boutons fléchés). Le défilement des images est plus rapide (0,45 s). Pour les 4e et les 3e, l'Expédition est placée sous le reste de l'accueil ; elle reste en haut pour les 6e et les 5e. Un bouton « Ajouter le site sur l’écran d’accueil » est placé tout en haut de l’accueil, sous le nom du site (il disparaît une fois le site installé ; il est aussi dans « Mon profil »). Pour les 4e et les 3e, la salle d’arcade reste en haut et l’Expédition passe tout en bas.

## Carte de l'Expédition vue du dessus

La carte des îles est vue du dessus : une mer, des îles reliées par un chemin, et le compagnon de l'élève (avec ses accessoires) qui marche jusqu'à l'île touchée. Un panneau s'ouvre alors avec les missions (étoiles gagnées), le boss et le bouton « Entrer ». Toutes les îles restent ouvertes (l'élève va où il veut) ; seules les îles « bientôt » sont dans la brume. La Tour du Gardien est au bout du chemin. Le mode calme remplace la marche par un déplacement direct. Cette carte sert pour tous les niveaux (6e, 5e, 4e, 3e).

## Habillage « jeu vidéo » de l'Expédition

Les pages de la carte et des îles passent en mode « nuit » : mer sombre, chemin lumineux, missions en étapes, porte du boss qui brille quand elle est ouverte. Pendant un combat de boss, la barre de vie est en rouge, inclinée comme dans un jeu. Les écrans de questions gardent le fond cahier pour rester lisibles.

## Habillage « borne d'arcade »

La salle d'arcade a un titre néon à effet de décalage de couleurs, des cartes de jeux avec flèche, des lignes d'écran sur les parties, un bouton « Press start », et un écran de fin « Game over » avec le score (ou « New record ! »).

## Espace professeur : onglet « Activité »

À l'ouverture de l'espace professeur, l'onglet **Activité** s'affiche en premier : le fil des dernières choses faites par les élèves, du plus récent au plus ancien (exercices, Expédition, dernière partie d'arcade, idées), avec le prénom, la classe et la date. On peut filtrer par catégorie ; les filtres Classe et Élève du haut s'appliquent. Dans l'onglet Arcade, une colonne « Dernière partie » est triable ; dans l'onglet Expédition, la colonne « Dernière » se trie par date.

Le script Google (`Code.gs`) doit être redéployé : il retient maintenant le jeu et l'heure de la dernière partie d'arcade de chaque élève.

## Arcade : questions plus simples et plus lisibles

Les questions d'équations et de fonctions s'affichent sur deux lignes (par exemple « f(x) = 3x − 1 » puis « f(−4) = ? »). Pour les 4e et les 3e, les questions suivent plutôt les automatismes : relatifs, carrés, racines, puissances, pourcentages, priorités, fractions, avec seulement de temps en temps une équation ou une image par une fonction, en version facile.
