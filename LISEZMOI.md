# WHITEOUT – Le refuge du Professeur Alpin
Escape game numérique · 12 à 14 joueurs · 2 équipes · 45 à 60 min

---

## 1. Contenu du dossier

| Fichier | Rôle | Appareil |
|---|---|---|
| `index.html` | Accueil MJ : liens, test de synchro | PC |
| `tv.html` | **Terminal QG** : chrono, tempête, fragments, jokers, code final | PC relié à la télé (HDMI), plein écran F11 |
| `maitre.html` | **Télécommande MJ** (code `2026`) | Votre téléphone |
| `balise.html` | Panneau « Keep Talking » à 3 modules | Tablette ou 2e PC dans le séjour |
| `glacier-carnet.html` | Glacier 1 – réponse du carnet | Téléphones joueurs (QR) |
| `chasse.html?c=…` | Glacier 3 – 5 QR du balcon (1 bon, 4 leurres) | Téléphones joueurs (QR) |
| `sommet-morse.html` | Sommet 1 – lampe Morse plein écran | Téléphone (QR) |
| `sommet-boussole.html` | Sommet 2 – visée boussole | Téléphone (QR), **HTTPS obligatoire** |
| `sommet-radio.html` | Sommet 3 – radio + voix de synthèse | Téléphone (QR) |
| `imprimer/qrcodes.html` | Planche de 11 QR codes | Impression |
| `imprimer/carnet.html` | Carnet + 6 cartes sommets à plier | Impression couleur |
| `imprimer/manuel.html` | Manuel de la balise (2 pages) | Impression |
| `imprimer/kit.html` | Morse, panorama, miroir, panneaux, **fiche solutions** | Impression |
| `outils.html` | Changer réponses / récompenses / canal | PC |
| `config.js` | Tous les réglages | – |

Les réponses ne sont jamais en clair dans le code : uniquement des empreintes SHA-256 et des récompenses chiffrées avec la réponse.

---

## 2. Mise en ligne (15 min) – recommandé : GitHub Pages

1. Créez un compte sur github.com → **New repository** → nom `whiteout`, **Public**.
2. **Add file → Upload files** → glissez **le contenu** du dossier (pas le dossier lui-même) → *Commit*.
3. **Settings → Pages** → Source : *Deploy from a branch* → `main` / `root` → *Save*.
4. Après 1-2 min, le site est disponible sur `https://VOTREPSEUDO.github.io/whiteout/`.

Alternative : Netlify (compte gratuit) → glisser-déposer le dossier.

> ⚠️ Le HTTPS est indispensable pour la boussole (iPhone et Android). En simple `http://` local, la boussole ne fonctionnera pas : utilisez alors le déblocage MJ.

---

## 3. Synchronisation téléphones ↔ télé

Par défaut (`sync.mode: "ntfy"`), les pages échangent de petits messages via **ntfy.sh** (service public gratuit, sans compte). Une partie génère une cinquantaine de messages.

- **Changez le nom du canal** dans `config.js` (`outils.html` → section 4) pour avoir un canal unique.
- **Testez** : ouvrez `index.html` sur le PC et sur un téléphone → « Envoyer un test ».
- Le point en bas à droite de chaque page indique l'état : 🟢 OK · 🟠 connexion · 🔴 erreur.
- **Plan B sans internet ou si ntfy est bloqué** : mettez `mode: "aucun"`. Les énigmes fonctionnent toujours sur les téléphones ; vous saisissez les fragments sur la télé depuis le clavier ou la télécommande MJ, et le code final reste vérifié par la télé.

---

## 4. Préparation sur place (≈ 1 h avant)

**Matériel :** PC + câble HDMI · tablette (balise) · 2 talkies-walkies (ou appel téléphone) · 1 cadenas à 3 chiffres + boîte · 2 lampes frontales · pochettes plastiques · ruban adhésif · savon liquide · thé (vieillir le carnet).

1. **Wi-Fi du chalet** : vérifiez-le, et prévoyez un partage de connexion en secours.
2. **Cadenas** : réglez-le sur **417** (ou modifiez `morse.message` dans `config.js`).
3. **Boussole** : cible = **Tête de l'Eyssina à 162°** (déjà réglée). Les autres sommets de la carte sont des leurres : ajustez leurs caps dans `panorama` si besoin.
4. **Miroir** : écrivez en grand `❄ E` au savon (voir `imprimer/kit.html`) et testez avec la douche.
5. **QR codes** : `imprimer/qrcodes.html` → renseignez l'adresse du site → imprimez → plastifiez ceux du balcon.

| Où | Quoi |
|---|---|
| Séjour | Télé (`tv.html`), tablette (`balise.html`), QR **Radio** caché dans un coin |
| Chambre 1 (Glacier) | Enveloppe : carnet + herbier + 6 cartes sommets (mélangées) + QR **Carnet** |
| Salle de bain | Miroir préparé |
| Balcon 1 | 5 QR (Étoile, Sapin, **Flocon**, Lune, Piolet) cachés (pots, rambarde, neige) |
| Chambre 2 (Sommet) | QR **Lampe** sur la porte · aide-mémoire Morse dans un livre · boîte à cadenas contenant la carte panorama + QR **Boussole** |
| Balcon 2 | Rien : c'est le lieu de la visée |
| Chambre isolée | Manuel de la balise (à remettre au moment de l'énigme de communication) |

---

## 5. Déroulé

1. **Intro (5 min)** – `tv.html` → « Lancer le message du Professeur » (texte + voix), puis « Lancer le compte à rebours ».
2. **Parcours parallèles (~30 min)** – chaque équipe suit ses 3 étapes. La télé affiche la progression en direct.
3. **Communication (~10 min)** – quand une équipe a fini, envoyez **la moitié du groupe** dans une chambre avec le manuel. L'autre moitié reste devant la tablette `balise.html`. 2 modules réussis → fragment 3 ; 3 modules → fragment 4 + l'énigme d'ordre.
4. **Finale** – code de 8 chiffres sur la télé (clavier ou clic).

**Pénalités** (`config.js`) : joker −2 min · fausse piste −1 min · erreur balise −1 min.
**Temps écoulé** : écran « WHITEOUT » puis option prolongation (le chrono continue en rouge).

**Raccourcis télé** : `Maj+G` / `Maj+S` joker · `Maj+P` pause · `Maj+↑/↓` ±1 min · `Maj+I` intro · `Maj+R` réinitialiser · `Échap` fermer une fenêtre.

---

## 6. Solutions MJ (configuration par défaut)

| Étape | Solution | Récompense |
|---|---|---|
| Glacier 1 | Olan → Rochebrune → Aiguille de Chambeyron → Grande Casse → Écrins → Sirac = **ORAGES** | Piste « miroir » |
| Glacier 2 | Douche chaude → **❄ E** | Symbole + initiale |
| Glacier 3 | QR **Flocon** + seule fleur en E de l'herbier : `EDELWEISS` | **F1 = 38** (3 100 m) |
| Sommet 1 | Morse « CODE 417 » → cadenas **417** | Boîte : carte + QR Boussole |
| Sommet 2 | Seule « Tête » de la carte : Tête de l'Eyssina → viser **162°** (±12°) 3 s | Refuge 2 140 m, ÷ 20 |
| Sommet 3 | Radio sur **107.0** | **F2 = 72** (3 841 m) |
| Balise | Règles du manuel (modules aléatoires) | **F3 = 15** (1 850 m) · **F4 = 94** (2 400 m) |
| Finale | Du relevé le plus haut au plus bas : 72 · 38 · 94 · 15 | **72389415** |

Code MJ : **2026** (déblocage boussole + télécommande).

---

## 7. Personnalisation

- Durée, pénalités, jokers, noms d'équipes, indices : directement dans `config.js`.
- Nouvelle réponse ou récompense : `outils.html` génère le bloc `{hash, reward}` à coller.
- Photos des sommets : ajoutez `img/olan.jpg`, `img/rochebrune.jpg`, `img/chambeyron.jpg`, `img/grandecasse.jpg`, `img/ecrins.jpg`, `img/sirac.jpg`.
- Remise à zéro complète : `Maj+R` sur la télé. Sur un téléphone de test : vider les données du site (les énigmes réussies sont mémorisées sur l'appareil).

---

## 8. Dépannage

| Problème | Solution |
|---|---|
| Boussole muette sur iPhone | Il faut toucher « Activer la boussole » puis **Autoriser**. Sinon : code MJ. |
| Boussole imprécise | Éloigner le téléphone du métal (rambarde) et faire un « 8 » pour la calibrer. |
| Pas de voix (intro / radio) | Vérifier le volume et le mode silencieux. La radio propose aussi la transcription. |
| La télé ne reçoit rien | Vérifier le point de synchro, puis « Envoyer un test » sur `index.html`. Sinon forcer depuis `maitre.html` → Secours. |
| Le son du PC ne démarre pas | Les navigateurs exigent un clic : utilisez les boutons de l'écran d'accueil. |

*Faites une répétition complète la veille avec 2 téléphones.*
