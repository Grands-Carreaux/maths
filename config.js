/* =====================================================================
   RÉGLAGES DU SITE — c'est le seul fichier à modifier.
   ===================================================================== */
window.CONFIG = {
  // Nom affiché en haut du portail.
  nomSite: 'Maths DR',

  // Adresse de l'application Web Google Apps Script (voir LISEZMOI.md, étape 1).
  // Tant qu'elle est vide, le site fonctionne en mode démonstration :
  // les élèves s'entraînent, mais les résultats ne vous sont pas envoyés.
  urlScript: 'https://script.google.com/macros/s/AKfycbzJlK1s6puWUZmBTySb0M-TP7gFiyI47KPXLd8MoUooZI_RBCHdjOTDPbS-oWAberdhUw/exec',

  // Liste de vos classes, proposée aux élèves dans un menu déroulant.
  // Laissez la liste vide [] pour que les élèves tapent leur classe librement.
    classes: ['6e 1', '6e 2', '6e 3', '6e 4', '6e 5', '6e 6', '6e 7', '5e 1', '5e 2', '5e 3', '5e 4', '5e 5', '5e 6', '5e 7', '4e 1', '4e 2', '4e 3', '4e 4', '4e 5', '4e 6', '4e 7', '3e 1', '3e 2', '3e 3', '3e 4', '3e 5', '3e 6', '3e 7'],
  effectifs: { '3e 1': 16, '3e 2': 25, '3e 3': 24, '3e 4': 26, '3e 5': 26, '3e 6': 26, '3e 7': 26, '4e 1': 16, '4e 2': 28, '4e 3': 26, '4e 4': 24, '4e 5': 24, '4e 6': 25, '4e 7': 25, '5e 1': 13, '5e 2': 22, '5e 3': 22, '5e 4': 23, '5e 5': 22, '5e 6': 21, '5e 7': 20, '6e 1': 7, '6e 2': 25, '6e 3': 24, '6e 4': 25, '6e 5': 24, '6e 6': 23, '6e 7': 25 },
  // Nombre de questions par série.
  nbQuestions: 10
};
