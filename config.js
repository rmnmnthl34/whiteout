/* ==========================================================================
   WHITEOUT – CONFIGURATION DU JEU
   --------------------------------------------------------------------------
   • Les réponses ne sont JAMAIS stockées en clair : seulement leur empreinte
     (hash) et des récompenses chiffrées avec la réponse.
   • Pour changer une réponse ou une récompense : ouvrez outils.html.
   • Solutions par défaut : voir LISEZMOI.md (section « Solutions MJ »).
   ========================================================================== */
window.CONFIG = {
  titre: "WHITEOUT",
  sousTitre: "Le refuge du Professeur Alpin",
  dureeMinutes: 60,
  sel: "whiteout-vars-2026",                       // ne pas modifier sans régénérer les hash (outils.html)
  /* Synchronisation entre téléphones et télé.
     mode : "ntfy"  -> via internet (ntfy.sh, gratuit, sans compte)
            "local" -> même appareil uniquement (tests)
            "aucun" -> pas de synchro, le MJ pilote la télé au clavier            */
  sync: { mode: "ntfy", serveur: "https://ntfy.sh", canal: "whiteout-vars-7Kq2xP9m" },
  mjHash: "e7ef3c85159e25f57d0571888ce1ce2f1981101369214af017e0bfcd4f2d3abc",                     // code MJ par défaut : 2026
  penalites: { joker: 120, faussePiste: 60, erreurBalise: 60 },   // en secondes
  jokersParEquipe: 3,
  /* Voix du Professeur Alpin : une seule voix, même ton et même vitesse partout.
     preferees : la 1re voix française trouvée dans cette liste est utilisée.
     (Edge/Windows : Henri ou Paul · iPhone/Mac : Thomas · Chrome : Google français)
     Sur la télé, le bouton 🗣 (ou Maj+V) permet de choisir une autre voix.           */
  voix: { preferees: ["Henri", "Paul", "Thomas", "Claude", "Nicolas", "Google français"], vitesse: 0.95, hauteur: 0.9 },
  /* Alerte affichée sur la télé quand les fragments 1 et 2 sont récupérés */
  alerteBalise: {
    titre: "📡 SIGNAL DE DÉTRESSE CAPTÉ",
    texte: "Les deux équipes ont rapporté leur fragment. Place à l'épreuve de la balise ! Une moitié du groupe s'isole avec le manuel technique, l'autre reste devant la balise. Communication par talkie-walkie uniquement.",
    voix: "Ici le Professeur Alpin. Bravo, les deux fragments sont réunis. Il est temps de réactiver ma balise de détresse. Séparez-vous : les uns devant la balise, les autres avec le manuel. Et parlez-vous !"
  },
  /* Écran de victoire */
  victoire: {
    titre: "🥂 Place à l'apéro !",
    message: "Vous avez réussi les copains… maintenant, place à l'apéro !"
  },
  equipes: {
    glacier: { nom: "Équipe Glacier", icone: "❄", etapes: ["Carnet", "Parchemin", "Balcon"] },
    sommet:  { nom: "Équipe Sommet",  icone: "⛰", etapes: ["Morse", "Boussole", "Radio"] }
  },
  /* ---------------- ÉQUIPE GLACIER ---------------- */
  glacier: {
    carnet: {"hash": "6715dadcc77b4cccba9c7646a16b9eea7475eb2033ba8f10bc402f2d3c3a5012", "reward": "jxPjrVZEfOz4oPPr5lUI78J0YjvZ1m0jjfZUpvzUB3B8I5q4Gjp48Vrz4SytyCo66WRWyhi+FqCW1roCFzesGg6KRhnI9sxn/1MwYdhtZwM3+RVRa1Hoq1JLOlZPFpFYpFlQzxLEc+quW6G0frlZDxHT5b7MoyXA/CqQUoa9Su1bi+e5NHxu3X2HEPlW0hGwVy9tkmFzoxE/pVFYjNXSMF5a2ImjgRKlCS0ywZrrOVRaEtGU8q/qJgq/RjFcF456SHYOSQjfo/l5LY++/gGuiEnhzD0HqDbp4m0/x/oSIS/my1/G7oZC2rTzMXaWYgSM3R9y5lczk3d18znO5z6KlO/NQQ8="}   // réponse : CHALET
  },
  chasse: {
    // identifiant du QR -> symbole affiché. Un seul "bon: true".
    codes: {
      "n4r": { symbole: "★", nom: "Étoile" },
      "b7e": { symbole: "🌲", nom: "Sapin" },
      "q9f": { symbole: "❄", nom: "Flocon", bon: true },
      "x2k": { symbole: "☾", nom: "Lune" },
      "m5t": { symbole: "⛏", nom: "Piolet" }
    },
    motDePasse: {"hash": "869cbdada2f73e748ab4b759bc9b28384c47c7f81279caa1ddbb76ad87503894", "reward": "iGM9j8ICi6cIWoAppyllfBmUAV5hFzHJGZAyCGonxM+Xm6N9MdT7Re7NE/VL/WqaX9ZGuVxvzfV1cY9agByQhp7NxMPL8NZOe+FbW4C95KB0a1qtQgtsPfBBRVocncdvQwCFnE8RJBmKOS9432rgiEdwAhpX8+3NEi4iuIDr4y64Ib06vSXUOeAIigpNc3gK2lNtrV2mAe1lvqhCfJiUv0y9YCYjDDNbGHxKKEHv6Vv+kml20BYuvq3448U1UPxOQ47RXPiTz5ni/ua1DZ7X1w=="}
  },
  /* ---------------- ÉQUIPE SOMMET ---------------- */
  morse: {
    message: "CODE 417",          // code du cadenas -> à régler sur votre cadenas !
    uniteMs: 260
  },
  boussole: {
    cap: 162,                     // cap (°) de la Tête de l'Eyssina depuis le balcon (relevé sur place)
    tolerance: 12,                // ± degrés acceptés
    tenue: 3,                     // secondes à tenir la visée
    reward: "ENiXyhV5HeZc4LEnRlUhzlXyFQUyICzVpQWdZQlxlpHq7KjkJL2g5K1WDlA1601yQpWeLYTJKJGMesnXv8trkAq8sWEHw1PQuNAoFGuz+HEF3DSCaSFFxmcITqnnyhiTmh6oZakYBAlD44UZisPM8ErPj7Z+KXThDtVEiXkHfN23PTCumsUHO20dU1TMtK/gNAQfknXj5mVNWwc3zBIKQM4R4CzMp2Oz6GDyPrCe9sjCrhYGq8fcKcWK7g=="
  },
  panorama: [                     // carte imprimée (imprimer/kit.html).
    // Une seule "Tête" sur la carte : la Tête de l'Eyssina (la cible).
    // Les autres sommets sont des leurres : ajustez leurs caps si vous les voyez depuis le balcon.
    { nom: "Pic de la Font Sancte",  cap: 40 },
    { nom: "Mont Viso",              cap: 75 },
    { nom: "Brec de Chambeyron",     cap: 120 },
    { nom: "Tête de l'Eyssina",      cap: 162, cible: true },
    { nom: "Pic de Chabrières",      cap: 260 },
    { nom: "Pic de Rochebrune",      cap: 345 }
  ],
  radio: {
    cible: "MTA3LjA=",            // fréquence encodée (base64 de "107.0")
    reward: "MFDnaWFwHPsQjzySrt5z9Qv9JcrJhrprKrCp+yGfv3jbDG6cooa4MYRioCG4UTzd1j/GcvFtyaUsiye0jwlkH8USSiKlbAY5wBHqXNreaaxujT7NX9t4q1IaA9RlzoS+7J3zdaCYTSS5yIipAtA5O4U+rLqz39G9v5Q7eOmr2nihDY5M4QYfy0T94xtN1ygckCkITvCjvd05lWPb6P2/i8T7WIGZ7+vJ1KA82W26DI/ZhMBwAHnHbFQBMNw9quPDcFsnrFG3fIrD27RqvtH931VcBcvxDxv2KcVtAB5lZryYWi9SH2YqcOGN3qjU1PFykSQCz+nm"
  },
  /* ---------------- BALISE (communication) ---------------- */
  balise: {
    f3: "Y0RgUyds640RqQnO0lwwl5GwZM0xOvaY8I59QaCUPBY8QJZ1D4pnmO6JqN83dS/5SWouybe3rIHIb9Ayx6YdyRb1GOoyNZnztN/N4ul0",
    f4: "Y0RgUyds640WqQnO0lwwl5G4Zc0xOvaY8I59QaCUPBY8QJZ1D4pnm+6Frd83dS/5SWouybe3rIHIb9Ayx6YdyRb1H+oyNZnztN/N4uklg+auk2OrnSCa4XV+zZhoK8qpQ4HOBWdVLxtj9IEO2+N1tGZpsX8Z24TtbhG9UnWcHMDLq0c92qcxH9r+9Dl6gT/Quw9WqMDxyHym8e4ZiHRmR6XXEG5M2xe2R/3YzcZAa8ZuGhzb6zdD8K5IqCfFQB1+dQgl3WiLjnyMy6C6VjwAh+9p9xba9+7sqf/otD04lKgJYXI="
  },
  /* ---------------- FINALE ---------------- */
  final: { hash: "e049ac479b69edd86e473b034beb2b5c71f08761656096304a2ca3f42e21dfd7", longueur: 8 },
  /* ---------------- INDICES (jokers) ----------------
     clé = étape en cours (1, 2, 3) ou "balise" quand l'équipe a fini son parcours */
  indices: {
    glacier: {
      1: ["Chaque photo a une altitude au dos. Le carnet, lui, ne parle que d'altitudes…",
          "Associez chaque date du carnet à un sommet grâce à son altitude, puis classez du plus ancien au plus récent.",
          "Prenez la 1re lettre de chaque sommet dans l'ordre chronologique : un mot de 6 lettres apparaît… là où vous êtes ce soir."],
      2: ["Déchiffrez d'abord le titre du parchemin : un pas, un six, une pastille blanche… La page n'est « pas si blanche » qu'elle en a l'air.",
          "Deux caractères y dorment, écrits avec une encre invisible. Quel élément fait apparaître une encre cachée ? Pensez au feu… sans flamme.",
          "Il faut de la chaleur : prenez le sèche-cheveux de la salle de bain, au plus chaud, et balayez tout le parchemin pendant 2 à 3 minutes."],
      3: ["Tous les QR codes du balcon ne mènent pas au Professeur. Seul le symbole révélé sur le parchemin compte.",
          "La lettre révélée est une initiale. Cherchez dans l'herbier du carnet le seul mot qui commence par elle.",
          "Le bon QR code porte un flocon ❄. Le mot de passe est la seule fleur de l'herbier qui commence par E."]
    },
    sommet: {
      1: ["Cette lumière qui clignote n'est pas une panne : il y a des éclats courts et des éclats longs…",
          "C'est du Morse. Un aide-mémoire est caché dans un livre de la chambre.",
          "Court = point, long = trait. Le message se termine par 3 chiffres : le code du cadenas."],
      2: ["La carte du panorama indique des sommets et leur direction. Lequel saluait le Professeur ?",
          "Le Professeur saluait la seule « Tête » de la carte, celle qui veille au sud sur la station. Visez sa direction depuis le balcon.",
          "Téléphone bien à plat, tournez lentement sur vous-même puis restez immobile 3 secondes."],
      3: ["La boussole vous a donné l'altitude du refuge et une formule.",
          "2 140 ÷ 20 = 107. Réglez la radio sur 107.0 et montez le son."]
    },
    balise: ["Ceux qui voient la balise ne lisent pas le manuel… et inversement. Décrivez précisément !",
             "Commencez par lire le numéro de série : plusieurs règles en dépendent.",
             "Pour les fils : comptez-les d'abord, chaque nombre de fils a sa propre section du manuel.",
             "Symboles : trouvez la SEULE colonne qui contient les 4 symboles, puis appuyez de haut en bas.",
             "Gros bouton : si on doit le maintenir, regardez la couleur de la bande qui s'allume."],
    finale: ["Chaque fragment a une altitude de relevé.",
             "Classez les 4 fragments du relevé le plus haut au plus bas, puis collez-les bout à bout (8 chiffres)."]
  }
};
