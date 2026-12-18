# La Roue des Saveurs — fiche de reprise

> À lire en premier dans une nouvelle conversation. Dernière mise à jour : 16 décembre 2026 (ajout de la 2e version, §10).
> Jeu de société co-créé par **Matthieu Verdier** (StFrantic) et **Régis Crosnier**. Réponses et travail **en français**.

## 1. En bref

- **Le jeu** : « La Roue des Saveurs » (thème cuisine). C'est la seule version suivie aujourd'hui. Le dépôt garde des traces des anciens thèmes « Empires » / « La Roue des Vies » (âmes, Samsara, mandala, offrandes, Karma, Sanctuaires) : **le moteur utilise encore ce vocabulaire de base**, que le skin `cuisine` transforme à l'affichage (âme → toque, Karma → épice, œuvre → recette, offrande → renfort, autel → poste, Sanctuaire → Restaurant étoilé, mandala → menu…).
- **Langues** : FR, EN, IT. Chaque langue a ses propres recettes (FR francophones, EN anglo-saxonnes, IT italiennes), avec des noms **et** des illustrations différents.
- **Règle de travail** : après chaque changement, tout garder synchronisé :
  1. l'app (`engine.js`, `index.html`, `skins.js`…) ;
  2. les traductions EN/IT (`i18n-en.js`, `i18n-it.js`, générés) ;
  3. le **Google Sheet** de référence ;
  4. les **PDF** (règles + PnP, avec et sans dos, FR/EN/IT) ;
  5. **GitHub** (commit + push) ;
  6. l'**artifact Claude** (app en ligne) ;
  7. le **module Tabletop Simulator** quand des cartes changent.

## 2. Où sont les choses

| Quoi | Où |
|---|---|
| Dépôt GitHub (public) | `StFrantic82/Empires`, branche `main` |
| App en ligne (artifact Claude) | https://claude.ai/artifact/YByh29XWDVsSmG1XYYFhhg (slug `fc93ac30-3daa-4abd-9564-1c0b5fc16ed7`) |
| GitHub Pages | https://stfrantic82.github.io/Empires/ (`?v=cuisine`) |
| Google Sheet de référence | https://docs.google.com/spreadsheets/d/1bqf6JSZl1ZU9Uq1b5gGuNzZJQqSiX5wHKlgdhv7ZO4M (l'ancien `1rMHgc…` n'est plus utilisé) |
| Module TTS | `tts/La_Roue_des_Saveurs.json` (+ images dans `tts/`) |

### Onglets du Google Sheet

| Onglet | sheetId | Contenu |
|---|---|---|
| Recettes niveau 1 | 0 | colonnes C coût, D épices, E toque (rang), F Départ, G réduction ; effet en I, PV en J. Données à partir de la ligne 4 (rowIndex 3) |
| Recettes niveau 2 | 1428027103 | idem + H prérequis ; effet en J, PV en K |
| Restaurants étoilés | 2121390701 | n°, nom, PV 1re toque, PV suivantes, scoring, catégorie |
| Stats bot | 777001 | statistiques des simulations de bots |
| App · Recettes / Renforts / Restaurants étoilés / Postes / Tags / Réglages / Règles | 880001 à 880007 | onglets gris remplis par le bouton « Synchroniser maintenant » de l'app (page Cartes) |

Les effets sont écrits en texte riche : mots-clés en gras, tags et épices en couleur. Les scripts de `tools/sheet/` génèrent les requêtes `updateCells` à partir de l'app.

## 3. Fichiers du dépôt

| Fichier | Rôle |
|---|---|
| `engine.js` | Moteur : cartes (`CARDS`), Restaurants (`WONDERS`), renforts, coûts, effets, fin de partie, bots, `num()` pour les X, export (`exportTables`). Utilisable dans le navigateur et avec Node |
| `index.html` | Toute l'interface : accueil, tutoriel (`TUTO`), partie solo/bots, partie à distance, Atelier (simulateur + « Profil des joueurs »), catalogue de cartes, règles, page d'impression PnP |
| `skins.js` | Skin cuisine : noms FR des cartes, vocabulaire, règles FR (`R()`) |
| `scenes-cuisine.js` | Illustrations SVG de base (aides `window.CUI_H`) |
| `scenes-cuisine-lang.js` | Illustrations propres à chaque langue (dictionnaire `A` + `MAP` par langue) |
| `i18n.js` | Moteur de traduction par segments (`#` = nombre, `%` = nom) |
| `i18n-en.js`, `i18n-it.js` | **Générés** par `tools/i18n/build_i18n.py`, ne pas éditer à la main |
| `tools/make_pdfs.py` | Règles + PnP en PDF (`python3 tools/make_pdfs.py cuisine fr|en|it`, avec un serveur `python3 -m http.server 8765` lancé dans le dépôt) |
| `tools/i18n/` | Sources des traductions : `tr_ui.py` (lignes `FR ||| EN ||| IT`), `tr_names.py` (noms de cartes par id), `tr_rules_en.js` / `tr_rules_it.js` (règles), `build_i18n.py` |
| `tools/sim/` | Simulations de bots : `s.js` (`node s.js nbJoueurs nbParties graine > f.jsonl`), `comb.js` (z-scores par carte, `SHOW="id,id,"`), `an.js` (Restaurants), `sov.js`/`anov.js` (avec surcharges), `train2.js` (entraînement du bot), `nodos.py` (PnP sans dos) |
| `tools/sheet/` | `ex.py` (extrait les cartes de l'app → `data.json`), `full.py` (prépare `FA.json`/`FB.json` pour les niveaux 1 et 2), `l2b.py` (ordre des lignes du niveau 2) |
| `tools/check/` | Vérifications Playwright : `fx.py` (texte des cartes non traduit), `crawl.py <lang>` (restes de français dans toute l'app), `cc.py` (captures de cartes), `tt8.py` (tutoriel), `rp.py` (Rejouer) |
| `tools/tts/` | Génération du module TTS (voir §7) |
| `sim/` | Anciens scripts de simulation |

**Chemins codés en dur.** Les scripts supposent : dépôt cloné dans `/home/claude/gh_empires`, fichiers `tools/i18n/*` copiés dans `/home/claude`, `tools/sim/*` dans `/tmp/sp`, `tools/sheet/*` dans `/tmp/gs`, `tools/check/*` dans `/tmp`. Pour tout remettre en place :

```
git clone https://github.com/StFrantic82/Empires /home/claude/gh_empires
cd /home/claude/gh_empires
cp tools/i18n/* /home/claude/
mkdir -p /tmp/sp /tmp/gs && cp tools/sim/* /tmp/sp/ && cp tools/sheet/* /tmp/gs/ && cp tools/check/* /tmp/
pip install playwright --break-system-packages && python3 -m playwright install chromium
```

## 4. Routine après une modification

1. Modifier `engine.js` (cartes, valeurs) ou `index.html` / `skins.js` (interface, textes).
2. Nouveau texte FR affiché → ajouter sa traduction dans `tools/i18n/tr_ui.py` (avant le dernier `"""`), puis `cd /home/claude && python3 build_i18n.py`. Vérifier avec `python3 /tmp/fx.py` (doit afficher `en 0`, `it 0`) et `python3 /tmp/crawl.py en` / `it`.
3. Équilibrage : `cd /tmp/sp && for s in 1 2 3 4; do node s.js 3 200 $s > q$s.jsonl & done; wait; cat q?.jsonl > q.jsonl; node comb.js q.jsonl`. Viser |z| < 2 ; le bruit est d'environ ±1,5 sur 800 parties.
4. Google Sheet : `cd /tmp/gs && python3 ex.py && python3 full.py`, puis envoyer les `updateCells` des lignes modifiées (connecteur Google Sheets).
5. PDF : dans le dépôt, `(python3 -m http.server 8765 &)`, puis `python3 tools/make_pdfs.py cuisine fr` (et `en`, `it`), puis `python3 /tmp/sp/nodos.py` (crée `/home/claude/pnp-cuisine-sans-dos.pdf`).
6. Git : `git add -A && git commit` (avec les lignes `Co-Authored-By` / `Claude-Session`), `git pull --rebase`, `git push`. La CI régénère aussi les PDF : en cas de conflit sur les PDF, `git checkout --theirs -- *.pdf`, continuer le rebase, puis régénérer et recommitter.
7. Artifact : `publish_files` en deux envois (le code + les règles + le PnP sans dos, puis les `pnp-cuisine*.pdf`), avec la `base_version` en cours.
8. Si des cartes ont changé : régénérer le module TTS (§7).

## 5. Règles actuelles (résumé)

- **Matériel** : 36 recettes de niveau 1 et 30 de niveau 2 (cartes carrées), 54 renforts (16 Candidature, 16 Masterclass, 16 Livraison d'épices, 6 Chef invité), 16 Restaurants étoilés (4 en jeu par partie), 4 plateaux (roue + encoches : renforts à gauche, menu à droite), 9 toques par joueur, épices (jetons 1 et 5), jeton premier joueur.
- **Mise en place** : 3 toques sur la roue (niveaux 0, 1, 2), 6 en réserve, 1 épice. Au centre : 4 recettes visibles de chaque niveau, 4 renforts visibles, 4 Restaurants étoilés.
- **Tour** :
  1. Prendre un renfort visible, le poser sur son poste et recevoir le bonus de son rang. Les 3 postes :
     - Embauche : toque au niveau 0 → 5 ;
     - Formation (Masterclass) : **une seule toque** progresse de 1 → 5 niveaux, jamais réparti sur plusieurs toques ;
     - Épices : 1 → 5.
     Une colonne complète (un renfort sur chaque poste) fait tourner la roue. Le Chef invité est un joker de poste, avec un cran de moins.
  2. Puis, au choix, **cuisiner** une recette ou **tourner la roue**.
- **Cuisiner** : payer le coût avec des toques dont la somme des niveaux atteint le coût, plus les épices éventuelles. Les toques payées retournent au niveau 0 ; les recettes Départ les renvoient dans la réserve.
  - Rang exigé : orange = niveau 3 minimum, violet = niveau 5. Le coût affiché n'est jamais inférieur au minimum des toques exigées.
  - Prérequis (recettes de niveau 2) : tags déjà présents dans le menu, ou une toque sur un Restaurant étoilé. On peut ignorer un élément de prérequis pour 2 épices (Tiramisu : 1 de moins).
- **Menu** : grille 3 × 3. La 1re recette va dans la colonne de gauche, les suivantes touchent une recette par un côté.
- **Roue** : tourner fait monter toutes les toques d'un niveau. Une toque qui dépasse 5 décroche l'Étoile et va sur un Restaurant étoilé (une toque par joueur et par restaurant). Un effet de progression s'arrête à 5.
- **Joker** (depuis le 10/12) : compte comme un tag de **n'importe quel type** partout :
  - dans les décomptes « par Entrée », « nb de Plat » et les multiplicateurs des Restaurants ;
  - comme type manquant pour « 1 tag de chaque type » ;
  - comme un type de plus pour « tags différents » (plafond 4) ;
  - pour **remplacer un tag manquant dans les prérequis**.
- **Effets combo** (X calculé sur la carte posée, sa ligne et sa colonne, elle comprise) : `adjDiff` = nb de tags différents (max 4, Joker = un type manquant) ; `adjSame` = nb du tag le plus présent (max 5).
- **Points** : **aucun PV pendant la partie**, tout se calcule à la fin (PV des recettes, effets de fin, Restaurants étoilés).
- **Fin** :
  - **Déclenchement** : un menu de 9 recettes, ou 2 toques par joueur sur les Restaurants (4 / 6 / 8 à 2 / 3 / 4 joueurs), ou plus de renforts ou plus de recettes de niveau 1 dans la pioche.
  - **Fin du tour** : on termine le tour de table.
  - **Égalité** : plus haut total de niveaux restant sur la roue.

## 6. Décisions de design récentes (à respecter)

- Les épices sont aussi des **aromates** (muscade, genièvre, poivre, cannelle, herbes de Provence, menthe, thym, bouquet garni, vanille…). Elles servent de coût sur les recettes fortes et d'effets optionnels « Vous pouvez dépenser 1 épice : … ». Le Poste des épices n'a pas été retouché.
- On préfère **beaucoup de combos** aux gains fixes.
- Coup de Main (restaurant) : 2/1. Le Coup de Maître : 3/2. La Rose des Vents (séries de 4 tags) : 6/4. La Belle Équipe : 3/2 × nb de toques **vertes** (niveaux 1-2) sur la roue.
- Pâté en croûte : 2 épices pour tourner la roue 2 fois (coût 10). Aligot géant : quand une toque rejoint un Restaurant, faites progresser jusqu'à 3 toques de 1 niveau. Profiteroles : 1 épice pour gagner une toque de niveau 2.
- Carbonade flamande : 1 PV. FR : « Punch planteur » est devenu **Hypocras** (vin épicé, nouvelle illustration).
- Interface :
  - la colonne de droite (menu, joueurs, journal) est **fixée en haut à droite** sur écran large (`pinMenu()`) ;
  - bouton « Rejouer » et « Voir son tableau » sur le récap de fin ;
  - paiement des toques en cliquant sur les secteurs de la roue ;
  - infobulle de PV potentiels sur les Restaurants.
- Atelier : tableau « Profil des joueurs » (gagnants / perdants / moyenne : PV, recettes de niveau 1 et 2, tags, renforts par poste, toques, épices, poste le plus fourni).

## 7. Module Tabletop Simulator

- Fichier : `tts/La_Roue_des_Saveurs.json`, à copier dans `~/Library/Tabletop Simulator/Saves/` (Mac).
- Images servies depuis `https://raw.githubusercontent.com/StFrantic82/Empires/main/tts/…` :
  - planches de cartes `tts/<lang>/{w1,w2,sanct,off}.jpg` et leurs dos `*_back.jpg` ;
  - plateau `board.jpg` ;
  - jetons `toque.png`, `spice1.png`, `spice5.png`, `first.png` ;
  - tuile de mise en place `setup.jpg`.
- Script Lua (`tools/tts/script.lua`, recopié dans le JSON) :
  - tuile centrale : choix 2/3/4 joueurs puis langue FR/EN/IT ;
  - mise en place automatique : pioches mélangées, 4 cartes visibles par rangée, PDF des règles, plateaux, toques (cyan, jaune foncé, rouge, violet), épice et premier joueur ;
  - clic au centre de la roue : la tourner ;
  - bouton « Compléter les rangées ».
- Table : `Table_Custom` avec un feutre bordeaux (`tts/table.jpg`).
- Plateaux : à l'échelle des cartes recettes (encoche = 31,5 % de la hauteur du plateau). Côtés libres : postes à gauche, menu à droite. Réserves de toques à gauche des sacs d'épices.
- **Après un changement de cartes** :
  1. `cd /home/claude/tts && python3 shots.py fr en it && python3 /home/claude/gh_empires/tools/tts/sheets.py && python3 names.py` (copier d'abord `tools/tts/*` dans `/home/claude/tts/`) ;
  2. incrémenter `VER` dans `script.lua` (TTS garde les images en cache) ;
  3. recopier le script dans le JSON, puis commit et push.

## 8. Pistes ouvertes

- Restent légèrement au-dessus de la moyenne en simulation (bruit compris) : Tajine aux épices, Foie gras au pain d'épices, Croquembouche, Déjeuner du dimanche.
- Le Poste des épices reste un peu faible chez les bots.
- Les plateaux TTS s'appellent par la couleur de siège (« Plateau — White ») et non par la couleur des toques.

## 9. Liste des cartes (état au 16/12/2026)

Coût = créativité à payer (+ épices). Les effets complets sont dans l'app (page Cartes) et dans le Google Sheet.

### Recettes de niveau 1 (36)

| id | Nom (FR) | Coût | Tags | PV |
|---|---|---|---|---|
| a60 | Blanquette de veau | 3 | Plat | 4 |
| a1 | Crêpes | 2 | Dessert | 4 |
| a5 | Rillettes | 2 | Entrée | 3 |
| a6 | Plateau de charcuterie | 8 | 2×Entrée | 0 |
| a7 | Soupe à l’oignon | 4 | Entrée | 3 |
| a9 | Cassoulet | 2 | Plat | 5 |
| a10 | Tartiflette | 2 (+1 ép.) | Plat | 3 |
| a11 | Poireaux vinaigrette | 3 | Entrée | 2 |
| a12 | Potée auvergnate | 6 | 2×Plat | 1 |
| a14 | Thé à la menthe | 3 | Boisson | 3 |
| a15 | Ti-punch | 10 | Boisson | 0 |
| a16 | Chocolat chaud | 1 | Boisson | 1 |
| a20 | Diabolo menthe | 3 | Boisson | 0 |
| a25 | Ratatouille | 1 (+1 ép.) |  | 0 |
| a27 | Œufs mimosa | 3 | Entrée | 3 |
| a28 | Salade niçoise | 3 | Entrée | 5 |
| a29 | Soupe au pistou | 1 | Entrée | 2 |
| a34 | Mousse au chocolat | 3 | Dessert | 6 |
| a35 | Rougail saucisse | 2 | Plat | 4 |
| a38 | Hachis parmentier | 1 | Plat | 0 |
| a40 | Tarte Tatin | 5 (+1 ép.) | Dessert | 2 |
| a42 | Crème brûlée | 2 (+1 ép.) | Dessert | 4 |
| a43 | Millefeuille | 2 | 2×Dessert | 5 |
| a44 | Riz au lait | 2 | Dessert | 4 |
| a45 | Croque-monsieur | 9 (+2 ép.) | Joker | 0 |
| a46 | Citronnade maison | 5 (+1 ép.) | Boisson | 0 |
| a49 | Vin chaud | 9 | 2×Boisson | 0 |
| a50 | Casse-croûte | 6 (+2 ép.) | Joker | 0 |
| a56 | Quiche lorraine | 1 | Entrée | 1 |
| a57 | Couscous | 4 | Plat | 5 |
| a51 | Café gourmand | 7 (+1 ép.) | Boisson | 0 |
| a52 | Panaché | 3 (+2 ép.) | Boisson | 0 |
| a53 | Profiteroles | 2 | Dessert | 0 |
| a55 | Steak-frites | 7 | Plat | 0 |
| a61 | Clafoutis aux cerises | 3 | Dessert | 0 |
| a62 | Pain de campagne | 2 |  | 8 |

### Recettes de niveau 2 (30)

| id | Nom (FR) | Coût | Tags | PV |
|---|---|---|---|---|
| b60 | Kir royal | 7 | Boisson | 12 |
| b3 | Croquembouche | 11 | 3×Dessert | 0 |
| b4 | Cocktail moléculaire | 9 | Boisson | 0 |
| b5 | Saint-Jacques à la bretonne | 8 (+1 ép.) | Entrée | 0 |
| b6 | Aligot géant | 6 | Plat | 7 |
| b7 | Café liégeois | 8 | Dessert + Boisson | 4 |
| b8 | Plateau de fruits de mer | 4 | Entrée | 5 |
| b10 | Foie gras au pain d’épices | 10 (+4 ép.) | Entrée + Dessert | 3 |
| b11 | Huîtres au champagne | 7 (+1 ép.) | Entrée + Boisson | 0 |
| b12 | Trilogie d’amuse-bouches | 12 (+2 ép.) | 3×Entrée | 0 |
| b13 | Coq au vin | 6 (+2 ép.) | Plat + Boisson | 4 |
| b14 | Baba au rhum | 6 (+2 ép.) | Dessert | 2 |
| b16 | Bouillabaisse | 9 (+2 ép.) | 3×Plat | 0 |
| b18 | Café brûlot flambé | 6 (+3 ép.) | 3×Boisson | 7 |
| b19 | Fondue | 4 (+1 ép.) |  | 11 |
| b21 | Tajine aux épices | 9 (+2 ép.) | Joker | 2 |
| b23 | Carbonade flamande | 10 | Entrée + Plat + Dessert + Boisson | 1 |
| b26 | Pot-au-feu | 9 (+1 ép.) | Entrée + Plat | 0 |
| b28 | Saint-Honoré | 1 | Dessert | 0 |
| b31 | Canard à l’orange | 10 (+2 ép.) | Plat + Dessert | 5 |
| b32 | Pâté en croûte | 10 (+2 ép.) |  | 0 |
| b33 | Bœuf bourguignon | 5 | Plat | 0 |
| b38 | Caviar d’Aquitaine | 7 | Entrée | 1 |
| b44 | Méchoui | 11 (+3 ép.) | Plat | 0 |
| b45 | Fraisier | 7 | Dessert | 4 |
| b51 | Hypocras | 3 | Boisson | 2 |
| b56 | Œuf parfait à la truffe | 4 |  | 0 |
| b61 | Choucroute royale | 8 (+2 ép.) |  | 0 |
| b62 | Plateau de fromages | 4 | Joker | 2 |
| b63 | Déjeuner du dimanche | 13 | Joker | 0 |

### Restaurants étoilés (16)

| id | Nom (FR) | 1re / suivantes | Multiplicateur (clé moteur) |
|---|---|---|---|
| M1 | Le Firmament | 3 / 2 | spicy |
| M2 | La Cocotte d’Or | 2 / 1 | M |
| M3 | L’Amuse-Bouche | 2 / 1 | P |
| M4 | Le Sucre d’Orge | 2 / 1 | S |
| M5 | Le Grand Cru | 2 / 1 | C |
| M6 | Le Menu Dégustation | 2 / 1 | lines |
| M7 | Le Coup de Maître | 3 / 2 | lvl2 |
| M8 | La Rose des Vents | 6 / 4 | sets4 |
| M9 | Les Vieux Fourneaux | 3 / 2 | sx |
| M10 | La Belle Équipe | 3 / 2 | green |
| M11 | L’Écho des Saveurs | 2 / 1 | undefined |
| M12 | Le Safran Bleu | 2 / 1 | undefined |
| M13 | Le Coup de Main | 2 / 1 | undefined |
| M14 | La Pépinière | 2 / 1 | imm |
| M15 | L’Ascension | 2 / 1 | endfx |
| M16 | Les Deux Sœurs | 4 / 3 | perm |

## 10. Deuxième version : « La Course aux Étoiles » (prototype, 16/12/2026)

**Pourquoi** : le retour des tests est qu'on n'utilise pas assez la roue. Ici, les cuisiniers sont posés sur la roue et y restent bloqués jusqu'à leur sortie (principe de Barrage). On choisit la version sur l'accueil (`?jeu=etoiles` ouvre directement celle-ci). La version classique n'est pas modifiée.

| Fichier | Rôle |
|---|---|
| `etoiles-engine.js` | Moteur indépendant (`window.Etoiles` / Node) : cartes en texte compact (`RAW1`, `RAW2`, `RAW3`, `PATCHES`), réglages dans `DEF`, bots |
| `etoiles.js` | Interface (`window.ETUI`) : accueil, partie, règles, cartes, tutoriel (`TUTO`), illustrations des recettes étoilées |
| `etoiles-pnp.js` | Règles illustrées et Print & Play (`ETDOC`) ; PDF : `python3 tools/make_pdfs.py etoiles` → `regles-etoiles.pdf`, `pnp-etoiles.pdf`, `pnp-etoiles-sans-dos.pdf` |
| `etoiles.css` | Styles, préfixe `et-` |
| `tools/sim-etoiles/sim.js` | `node tools/sim-etoiles/sim.js nbJoueurs nbParties '{"renown":false}' cartes` |

**Règles**
- Tour : prendre une petite carte, puis cuisiner **ou** tourner la roue. Une colonne complète (3 postes) fait aussi tourner la roue.
- Petites cartes, rangs 1 à 5 : Embauche (commis, commis, sous-chef, sous-chef, chef), Épices (1, 1, 2, 2, 3), Technique (patch bronze, bronze, argent, argent, or) : même progression pour les trois postes. Chef invité : poste au choix, un rang de moins.
- Recettes visibles : 4 de niveau 1, 3 de niveau 2, 2 de niveau 3. Pas de carte en main.
- Roue : 6 secteurs. Chaque poste d'une recette indique un type de cuisinier et un secteur. Un grade en trop = 1 secteur de moins.
- **But : 3 étoiles, toutes identiques, arrêt net.** Trois voies à mélanger : (1) **piste de renommée commune**, 20 cases, étoiles à 7, 14 et 20 (on peut gagner par la renommée seule), on ne recule jamais, bonus tiré au sort (`TBONUS`) pour le premier arrivé sur les deux premières ; (2) **recettes de niveau 3** : l'étoile est posée sur la carte (`p.wait`) et se gagne dès que la condition est remplie, même plus tard (`later`) ; (3) **objectif commun** tiré au sort (`GOALS`, `G.goal`), 1 étoile par joueur au maximum, **seuil fixe, le même pour tous** (avant le 17/12/2026 : +1 à chaque réussite, mais le 3e palier n'était jamais atteint en simulation et le 2e rarement). Historique des réglages : 10/17, puis 7/15 avec « roue équipée » (4 secteurs complets). Sans 3e voie, le poste Technique devient perdant en simulation. Les objectifs récompensent la **spécialisation** (alternative aux 3 postes différents) : un par poste, un pour la roue, un pour le menu. « Cuisine épicée » compte le coût en épices imprimé sur les recettes du menu (et non la réserve) : vérifiable à tout moment. **Aucun ne doit reprendre une condition de recette de niveau 3** (écartés : secteurs complets, nombre de patchs, même tag, recettes de niveau 2 ; et cuisiniers sur la roue, trop facile).
- Certaines recettes de niveau 2 demandent d'avoir déjà 1 étoile (jamais celles de niveau 3), affichée en haut avec les prérequis et remplaçable par 1 épice comme un tag ; certains effets ont un bonus en plus avec 1 étoile.
- **Pas de distinctions** (pouvoirs choisis à la 1re et à la 2e étoile) : retirées le 16/12/2026 à la demande des auteurs. Une étoile sert aux prérequis et aux bonus « Si vous avez 1 étoile » ; seul le premier arrivé sur les cases 7 et 14 gagne un bonus.
- **Lignes du menu** : à la fin d'une rangée ou colonne, on compte tous les tags de ses 3 recettes : +2 renommées si elle contient 3 tags identiques, +1 si elle contient au moins 3 tags différents (cumulable, Joker = au choix). Jusqu'au 16/12/2026 : +2 pour les 4 tags différents, mais 7 % des lignes seulement y arrivaient. Mesure : `node tools/sim-etoiles/lignes.js 3 350`.
- **Tags et prérequis des niveaux 1 et 2 : ceux du jeu d'origine (`engine.js`, Google Sheet), à ne jamais modifier.** Seuls les tags des recettes de niveau 3 sont créés pour cette version. « Une toque sur un Restaurant étoilé » devient « avoir déjà 1 étoile ».
- **Identité des tags** : Entrée = brigade, Plat = renommée (cuisson longue), Dessert = roue, Boisson = épices et patchs. À respecter pour toute nouvelle carte.
- Garder des recettes **sans effet** (renommée pure, ou plusieurs tags) ; effets permanents : voir `PERMS`.
- **Pas de « départ »** : un cuisinier ne quitte jamais la brigade (retiré le 16/12/2026 à la demande des auteurs).
- **Menu complet = fin de partie (17/12/2026)** : la 9e recette posée, une fois ses effets appliqués, arrête la partie ; le plus d'étoiles gagne, puis la renommée, puis les épices. Remplace « +2 renommées puis retirer une rangée ou une colonne », jugé pas clean par les auteurs (la 10e recette n'arrivait que dans 1 à 3 % des parties). 5 à 8 % des parties finissent ainsi. Essais : `menuEnd: 'stop'`, `menuBonus`.
- **Mise en place** : 3 commis et 1 sous-chef, 1 épice pour chacun, renommée 0 / 1 / 2 / 3 selon l'ordre du tour (choix des auteurs : trop d'épices au départ rend le poste Épices moins utile).
- **Épices** : seulement deux usages, payer les recettes et remplacer un tag manquant (1 épice, un seul tag par tour ; la Ratatouille lève cette limite). Refusé par l'auteur : utiliser un cuisinier trop faible contre des épices, remplacer une recette visible.
- **Coût en épices (16/12/2026)** : une recette coûte des épices si elle en contient vraiment. La moitié des recettes de niveau 1 sont payantes (1 ; 2 pour Couscous, Rougail saucisse, Vin chaud). Dépense par joueur et par partie à 3 joueurs : 5,5 → 7,2, dont niveau 1 : 0,5 → 2,1. Mesure : `node tools/sim-etoiles/epices.js 3`.
- **Brigade** : trois types seulement, commis (toque bronze), sous-chef (argent), chef (or), dessinés par `shp()` dans `etoiles.js` ; cinq types étaient illisibles. Taille non limitée par les règles, mais freinée à la source (18 pions, c'était trop pour les auteurs) : un poste Embauche complet (5 cartes) améliore un cuisinier de 2 niveaux au lieu d'embaucher, et le patch Bronze « Embauchez 1 commis » est devenu « Gagnez 1 épice, puis avancez un cuisinier de 1 secteur ». Résultat en simulation : 9 pions en médiane, 12 au plus dans 99 % des cas (`node tools/sim-etoiles/brigade.js 3`). Au-delà de 5 pions sur un secteur, l'app affiche une toque par type avec leur nombre. Print & Play : 28 commis, 14 sous-chefs, 20 chefs. Mesure des tours bloqués : `tools/sim-etoiles/blocage.js`.
- **Bulles** : au survol, un patch de la roue (`data-patch`) ou une recette du menu ou du récap des joueurs (`data-recipe`, `data-pl`) affiche son effet dans `#etTip`.
- **Joker** : compte à tout moment comme le tag de son choix (prérequis, lignes, effets, conditions des recettes étoilées) : `tagN`, `diffTags`, `lineKind`, `missing`, `TAGPERM`.
- **Écran de jeu** : même organisation que la version classique (petites cartes et patchs à gauche, petite zone encadrée avec la roue et les postes juste à côté, recettes dessous, menu et joueurs sur le côté). En haut : piste de renommée à gauche, objectif commun à droite. L'app ne tire jamais deux fois de suite le même objectif (`nextGoal`, sur un même appareil).
- **Améliorer** : un seul cuisinier à la fois, disponible ou sur la roue, de 1 ou 2 niveaux. Jamais d'amélioration multipliée (« par Entrée… ») : on ne peut pas monter de plus de 2 niveaux, le reste serait perdu. **Avancer** : un seul cuisinier aussi, le surplus est perdu.
- Cartes : le coût et les prérequis sont dans un cartouche en haut à gauche, le secteur est un chiffre dans un cercle blanc collé à la toque ; les petites cartes montrent leur gain en icônes et en texte.
- Patchs : 2 visibles de chaque métal, 2 maximum par secteur, pose libre (`patchFrom: 1` ; limite testée puis retirée). Bonus quand le secteur passe la sortie ; le patch reste sur la roue. **Aucun patch ne doit faire tourner la roue** : avec le patch or « secteur suivant », cela crée une boucle infinie (trouvée en simulation).
- **Rien ne doit obliger à retenir quel pion a fait quelle recette** : pas d'effet « quand la recette est finie ». Il n'y a que deux mots-clés, Immédiat et Permanent : les anciens effets « Sortie » sont des Permanents déclenchés par une rotation (`exit` dans les données, « Quand une rotation fait sortir… »), jamais par « avancez » ou « éjectez ». Ils ne lisent que les pions du secteur qui sort (grade, nombre, secteur vide).

- Combos de patchs : secteurs complets (`f`, 2 patchs) ou secteurs avec au moins 1 patch (`v`), en bonus, en conditions d'étoile (Tournedos Rossini, Fontaine de champagne) et en gain de renommée au moment de cuisiner.

**Propositions de Claude, à valider par les auteurs** : renouvellement de la carte quand le menu est complet.

**Pas encore fait** : traductions EN/IT, Google Sheet, TTS, jeu à distance.
- **Contrôle d'équilibrage (16/12/2026, après les prérequis de niveau 3)** : ordre du tour 54/46, 35/31/34, 24/23/25/28 ; 11 à 12 manches ; aucune stratégie forcée ne bat le jeu varié (`node tools/sim-etoiles/strategies.js 3 250`). Corrigé : « Cuisine d'auteur » 3 → 2 recettes (39 % de parties sans réussite → 9 %), Ratatouille redevenue gratuite. À surveiller : à 2 joueurs, le premier à une étoile gagne 69 % du temps.
- **Stratégie « tout renommée » (16/12/2026)** : renforcée par 8 recettes, sans toucher aux tags ni aux prérequis d'origine. Opération `D` = dépenser des épices contre de la renommée (1 pour 1, plafonné) : Rougail saucisse, Casse-croûte, Panaché, Choucroute royale. Multiplicateurs `lM`, `lC`… (tags de sa rangée et de sa colonne), `dr` / `dc` (tags différents de sa rangée / colonne), `m` (tags différents du menu) : Méchoui, Brunch, Casse-croûte, Panaché, Choucroute. Permanent `plat` : Bœuf bourguignon. Ratatouille : 2 renommées. Un bot qui vise la renommée seule (`p.plan = 'ren'`, `node tools/sim-etoiles/renommee.js 3 400`) gagne 35 % à 3 joueurs et 26 % à 4, dont 19 % et 13 % par la piste seule (avant, à 3 joueurs : 33 % et 14 %).
- **Passe globale (17/12/2026)** : `node tools/sim-etoiles/global.js 3 1500 100000 > a.json`, puis `node tools/sim-etoiles/global.js lire a.json` (ordre, voies, objectifs, chaque carte et patch). Réglages : Couscous 0 renommée ; Pain de campagne 2 renommées ; Œufs mimosa améliore de 2 ; Crêpes avance de 2 ; Rillettes gratuites ; Œuf parfait 1 épice et 2 renommées ; Plateau de fruits de mer et Croquembouche 2 renommées ; Saint-Jacques améliore de 2 et 2 renommées ; Soufflé 3 épices ; Omelette norvégienne 5 secteurs ; Cuisine épicée à 9. Faibles restantes (bots) : recettes Entrée de brigade au niveau 2.
- **Cuisine d'auteur (17/12/2026)** : 3 recettes Permanent (à 2, l'étoile tombait avant la manche 5 dans la moitié des parties, dès la manche 2). Pour que ce soit faisable, 17 recettes Permanent : Plateau de fruits de mer, Saint-Honoré et Kir royal rejoignent Bœuf bourguignon dans un cycle « chaque fois que vous cuisinez une autre recette avec [tag] » (`TAGPERM`, le Joker compte). Mesure de tous les objectifs : `node tools/sim-etoiles/objectifs.js 3 220`.
- **Prérequis de tags au niveau 3 (16/12/2026)** : 2 tags par recette étoilée (1 pour l'Omelette norvégienne), choisis d'après les vrais ingrédients (8e champ de `RAW3`). Objectif : donner du poids aux tags et aux épices (1 épice remplace 1 tag, 1 fois par tour). Effet : 0,4 → 0,8 remplacement par joueur et par partie. Testé et écarté : ajouter un 2e tag au niveau 2 (presque aucun effet, et les prérequis d'origine ne se modifient pas).
- **Difficulté des recettes de niveau 3** (étoile obtenue quand la recette est cuisinée, bots à 3 joueurs, 16/12/2026) : d'environ 50 % (Banquet de Carême) à 88 % (Fontaine de champagne). Omelette norvégienne : « au moins 1 cuisinier sur chaque secteur » (56 %), à la place de « 5 secteurs occupés », incompréhensible et trop facile.
- **Icônes (Course aux Étoiles)** : patch = hexagone à plat avec 1 à 3 chevrons (bronze, argent, or ; aussi le dos des jetons), épice = pot à épices chiffré. `rich()` met les icônes dans tous les textes d'effets. Noms propres à cette version : b63 « Brunch » (« Déjeuner du dimanche » dans la version classique). Lièvre à la royale : 4 Plats dans le menu.
- **Patchs : 12 par métal** (6 différents en 2 exemplaires). À 4 joueurs, les bots en posent 8 bronze, 5 argent, 4 or. Métal épuisé : on prend un patch du métal inférieur (rien si le bronze est épuisé ou si la roue est pleine).
