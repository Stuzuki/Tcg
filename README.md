# Tcg

Jeu de cartes à collectionner jouable dans le navigateur (joueur contre IA).

## Jouer
Ouvre `index.html` dans un navigateur. Aucune installation n'est nécessaire.

- Clique une carte en surbrillance dans ta main pour la jouer.
- Clique une de tes créatures, puis une cible (créature adverse ou héros adverse) pour attaquer.
- Les créatures **Gardien** doivent être attaquées en premier.
- **Fin du tour** passe la main à l'adversaire. Le premier héros à 0 PV perd.

## Mettre tes cartes et ton design
| Quoi | Fichier |
|---|---|
| Cartes (nom, coût, stats, effets, image, nombre d'exemplaires) | `data/cards.js` |
| Règles (PV du héros, taille de main, énergie max…) | `data/cards.js` (`RULES`) |
| Couleurs, polices, taille et cadre des cartes | `css/theme.css` |
| Illustrations | `assets/cards/` |

La liste des effets et des mots-clés disponibles est en haut de `data/cards.js`.
