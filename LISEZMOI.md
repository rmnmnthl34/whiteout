# WHITEOUT – Le refuge du Professeur Alpin

Escape game numérique · 12 à 14 joueurs · 2 équipes · 45 à 60 min
Site : https://rmnmnthl34.github.io/whiteout/

## 1. Contenu du dossier

| Fichier | Rôle | Appareil |
|---|---|---|
| index.html | Accueil MJ : liens, test de synchro | PC |
| tv.html | **Terminal QG** : chrono, tempête, fragments, jokers, alerte balise, code final, choix de la voix | PC relié à la télé (HDMI), plein écran F11 |
| maitre.html | **Télécommande MJ** (code 2026) | Votre téléphone |
| balise.html | Panneau « Keep Talking » à 3 modules | Tablette ou 2e PC dans le séjour |
| glacier-carnet.html | Glacier 1 – réponse du carnet, puis « Cap sur le balcon » | Téléphones joueurs (QR) |
| chasse.html?c=… | Glacier 3 – 5 QR du balcon (1 bon, 4 leurres) | Téléphones joueurs (QR) |
| sommet-morse.html | Sommet 1 – lampe Morse plein écran **avec bip** | Téléphone (QR) |
| sommet-boussole.html | Sommet 2 – visée boussole | Téléphone (QR), **HTTPS obligatoire** |
| sommet-radio.html | Sommet 3 – radio + voix de synthèse | Téléphone (QR) |
| imprimer/qrcodes.html | Planche de 11 QR codes | Impression |
| imprimer/carnet.html | Carnet + herbier + 6 cartes sommets à plier | Impression couleur |
| imprimer/manuel.html | Manuel de la balise (2 pages) | Impression |
| imprimer/kit.html | Morse, panorama, **parchemin « Pas si blanche »** + sa préparation, panneaux, **fiche solutions** | Impression |
| outils.html | Changer réponses / récompenses / canal | PC |
| config.js | Tous les réglages (dont voix, alerte balise, message de victoire) | – |
| js/core.js | Noyau commun : chiffrement, synchro, son, voix, remise à zéro | – |

Les réponses ne sont jamais en clair dans le code : uniquement des empreintes SHA-256 et des récompenses chiffrées avec la réponse.

## 2. Synchronisation téléphones ↔ télé

Par défaut (`sync.mode: "ntfy"`), les pages échangent de petits messages via **ntfy.sh** (service public gratuit, sans compte).

- **Testez** : ouvrez index.html sur le PC et sur un téléphone → « Envoyer un test ».
- Le point en bas à droite de chaque page indique l'état : 🟢 OK · 🟠 connexion · 🔴 erreur.
- **Plan B sans internet** : mettez `mode: "aucun"`. Les énigmes fonctionnent toujours sur les téléphones ; vous saisissez les fragments sur la télé depuis le clavier ou la télécommande MJ.

## 3. Préparation

**Matériel :** PC + câble HDMI · tablette (balise) · 2 talkies-walkies (ou appel téléphone) · 1 cadenas à 3 chiffres + boîte · 2 lampes frontales · pochettes plastiques · ruban adhésif · 1 citron + coton-tiges · sèche-cheveux · ficelle · thé (vieillir le carnet).

- **Wi-Fi du chalet** : vérifiez-le, et prévoyez un partage de connexion en secours.
- **Cadenas** : réglez-le sur **417** (ou modifiez `morse.message` dans config.js).
- **Boussole** : cible = **Tête de l'Eyssina à 162°** (déjà réglée). Les autres sommets de la carte sont des leurres.
- **Parchemin « Pas si blanche » (la veille)** : imprimez-le en couleur sur papier blanc fin (imprimer/kit.html, page 4). Sous le poème, écrivez en grand ❄ E + un balcon et une flèche au jus de citron (coton-tige, 2 couches), laissez sécher. Testez un brouillon au sèche-cheveux et préparez **2 exemplaires**. Ne vieillissez que les bords (pas de thé sur la zone écrite). Pas de bougie ni de flamme. **Ne prononcez jamais le mot « citron » devant les joueurs.**
- **QR codes** : imprimer/qrcodes.html → imprimez → plastifiez ceux du balcon.
- **Voix du Professeur** : sur la télé, cliquez sur **🗣 Voix** (ou Maj+V), écoutez les voix françaises du PC et choisissez-en une. Elle sera utilisée pour **tous** les messages de la télé (intro, alerte balise, victoire, messages MJ). Avec Edge, les voix « Online (Natural) » sont les plus naturelles.
- **Son des téléphones** : volume monté. Sur iPhone, le bip Morse fonctionne en mode silencieux avec iOS 17 ou plus ; sur un iPhone plus ancien, désactivez le mode silencieux.

| Où | Quoi |
|---|---|
| Séjour | Télé (tv.html), tablette (balise.html), QR **Radio** caché dans un coin |
| Chambre 1 (Glacier) | Enveloppe : carnet + herbier + 6 cartes sommets (mélangées) + **parchemin roulé** + QR **Carnet** |
| Salle de bain | **Sèche-cheveux** branché, rangé à sa place habituelle |
| Balcon 1 | 5 QR (Étoile, Sapin, **Flocon**, Lune, Piolet) cachés (pots, rambarde, neige) |
| Chambre 2 (Sommet) | QR **Lampe** sur la porte · aide-mémoire Morse dans un livre · boîte à cadenas contenant la carte panorama + QR **Boussole** |
| Balcon 2 | Rien : c'est le lieu de la visée |
| Chambre isolée | Manuel de la balise (à remettre au moment de l'énigme de communication) |

## 4. Déroulé

- **Intro (5 min)** – tv.html → « Lancer le message du Professeur », puis « Lancer le compte à rebours ».
- **Parcours parallèles (~30 min)** – chaque équipe suit ses 3 étapes. La télé affiche la progression en direct.
  - Glacier : dès que CHALET est validé, le téléphone affiche **« Cap sur le balcon »** (parchemin d'abord, puis balcon) et la télé l'annonce.
  - Sommet : la lampe Morse clignote **et bipe** (bouton « Son » pour couper).
- **Alerte balise** – dès que les fragments 1 et 2 sont sur la télé : écran rouge, sirène et message du Professeur annonçant l'épreuve de la balise. Relance possible : Maj+B ou bouton 📡 de la télécommande MJ.
- **Communication (~10 min)** – la moitié du groupe dans une chambre avec le manuel, l'autre devant balise.html. 2 modules → fragment 3 ; 3 modules → fragment 4 + l'énigme d'ordre.
- **Finale** – code de 8 chiffres sur la télé → confettis, fanfare et **« Vous avez réussi les copains… maintenant, place à l'apéro ! »** (texte modifiable dans `victoire` de config.js).

**Pénalités** : joker −2 min · fausse piste −1 min · erreur balise −1 min.

**Raccourcis télé** : Maj+G / Maj+S joker · Maj+P pause · Maj+↑/↓ ±1 min · Maj+I intro · Maj+B alerte balise · Maj+V voix · Maj+R réinitialiser · Échap fermer une fenêtre.

L'étape « Parchemin » n'a pas de page web : elle est validée sur la télé dès que l'équipe Glacier scanne un QR du balcon.

## 5. Solutions MJ

| Étape | Solution | Récompense |
|---|---|---|
| Glacier 1 | Crête de la Taillante (1979) → Pic des Heuvières (1983) → Aiguille de Chambeyron (1988) → La Mortice (1994) → Eyssina (2001) → Tête de Paneyron (2009) = **CHALET** | Note : un parchemin « pas si blanc » dort dans les affaires + écran « Cap sur le balcon » |
| Glacier 2 | Rébus 👣 6 ⚪ = « Pas si blanche » + poème → chaleur (sèche-cheveux) → **❄ E** + flèche balcon | Symbole + initiale |
| Glacier 3 | QR **Flocon** + seule fleur en E de l'herbier : EDELWEISS | **F1 = 38** (3 100 m) |
| Sommet 1 | Morse « CODE 417 » → cadenas **417** | Boîte : carte + QR Boussole |
| Sommet 2 | Seule « Tête » de la carte : Tête de l'Eyssina → viser **162°** (±12°) 3 s | Refuge 2 140 m, ÷ 20 |
| Sommet 3 | Radio sur **107.0** | **F2 = 72** (3 841 m) |
| Balise | Règles du manuel (modules aléatoires) | **F3 = 15** (1 850 m) · **F4 = 94** (2 400 m) |
| Finale | Du relevé le plus haut au plus bas : 72 · 38 · 94 · 15 | **72389415** |

Code MJ : **2026**.

## 6. Personnalisation & remise à zéro

- Durée, pénalités, jokers, indices, voix, alerte balise, message de victoire : dans config.js. Nouvelle réponse : outils.html.
- Photos des sommets (facultatif) dans img/ : taillante.jpg, heuvieres.jpg, chambeyron.jpg, mortice.jpg, eyssina.jpg, paneyron.jpg.
- **Remise à zéro** : Maj+R sur la télé ou « ↺ Réinitialiser » sur la télécommande MJ. La télé démarre une nouvelle partie :
  - les pages ouvertes (téléphones, balise) effacent leurs réponses et se rechargent en quelques secondes ;
  - un téléphone dont la page était fermée s'efface dès qu'il rouvre une page du jeu (avec internet).
  - Plus besoin d'effacer les données du site à la main. En mode `"aucun"` (sans synchro), il faut encore le faire.
