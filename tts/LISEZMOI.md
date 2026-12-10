# La Roue des Saveurs — module Tabletop Simulator

1. Copiez `La_Roue_des_Saveurs.json` dans le dossier des sauvegardes de Tabletop Simulator :
   - Windows : `Documents\My Games\Tabletop Simulator\Saves\`
   - macOS : `~/Library/Tabletop Simulator/Saves/`
2. Dans TTS : Créer → Solo (ou Multijoueur) → Jeux → Sauvegardes → « La Roue des Saveurs ».
3. Asseyez-vous (2 à 4 joueurs), puis cliquez sur une langue sur la tuile centrale (Français / English / Italiano).

Les images sont lues depuis ce dépôt (dossier `tts/`). Pour les regénérer après une modification des cartes :
`python3 tools/tts/shots.py fr en it`, `python3 tools/tts/misc.py`, `python3 tools/tts/names.py`, puis l'assemblage des planches (voir l'historique).
