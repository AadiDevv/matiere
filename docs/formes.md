# Les formes (voiles)

| Forme | Rôle | Remarque |
| --- | --- | --- |
| `carres` | fond de lecture derrière un visuel ou un titre, de biais, coupé par le bord | 3 carrés inclinés, opacités différentes |
| `biseau` | casser un aplat derrière un bloc de texte, en débord | |
| `galets` | point focal doux derrière un chiffre, un portrait, un objet | 2 ellipses qui se chevauchent |
| `fuseau` | raccord courbe entre deux sections | s'étire (`preserveAspectRatio="none"`) |
| `ciel` | grand fond : en-tête, ciel | remplit son conteneur (rogné) ; à masquer en fondu (`mask-image`) |
| `bande` | bandeau pleine largeur, matière de biais (-22°) : clôture, transition | remplit son conteneur ; repère du filtre tourné |

On choisit une forme par **rôle** (ce qu'elle fait pour le contenu), pas par look. Même logique que `personal-dev-library/patterns/bg-forms`.

## Règles de pose

- Le voile ne passe **jamais franc sous un paragraphe** : à cheval sur un bord, derrière un visuel, ou à très basse opacité.
- Couper par le bord de la section (débord + `overflow-hidden` sur le parent) donne plus de profondeur qu'une forme entière.
- Les grands fonds (`ciel`) se terminent en fondu : `[mask-image:linear-gradient(to_bottom,black_55%,transparent)]`.

## Ajouter une forme

1. Ramener la géométrie à **environ 1500 unités de large** (sinon les fréquences des matières ne se transposent plus).
2. L'écrire dans `src/formes.ts` : `viewBox`, `zone` (zone de calcul du filtre, la garder serrée autour de la forme), éléments `rect` / `ellipse` / `path`, opacités éventuelles. `ratio` pour un fond qui remplit son conteneur ; `rotation` pour des stries de biais (les stries suivent le repère du filtre, pas la forme).
3. Ajouter son nom au type `NomForme` de `src/types.ts` et sa ligne ici.
4. Vérifier avec la planche : `npm run apercu`.

Sources de formes : `~/Documents/personal-dev-library/patterns/bg-forms`, `~/Documents/formes-svg-figma/formes-svg`.
