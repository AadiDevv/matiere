# Bord et mouvement

Deux façons de faire vivre un voile : **déchirer son bord** (figé ou animé), et **faire dériver sa matière**.

## Le bord (effet Texture de Figma)

Le bruit **déplace** les pixels de la forme au lieu de la colorer : l'intérieur reste plein, le bord se déchire en éclats. Il s'applique à n'importe quelle forme, avec ou sans matière.

Chaîne du filtre : `feTurbulence` → `feComponentTransfer discrete` (cassure, si > 1) → `feDisplacementMap` → `feComposite in` (si `clip`). Calcul en sRGB, comme le banc d'essai.

| Réglage | Figma | Effet |
| --- | --- | --- |
| `tailleX` / `tailleY` | Size X / Y | taille des grains (= 1 / fréquence). Égales = morceaux ronds, différentes = étirés. |
| `radius` | Radius | jusqu'où les éclats partent du bord. |
| `clip` | Clip to shape | garde tout dans la silhouette : seul le bord se ronge. |
| `cassure` | — | paliers du bruit. **0 = déformation molle (flaque) ; 6 à 12 = éclats nets** qui partent d'un bloc. |
| `detail` | — | octaves. 2-3 : bords d'éclats cassés plutôt que mous. |
| `anime` | — | réglages qui suivent la progression (0 = forme nette, 1 = effet complet). |
| `repos` | — | progression au repos, avant toute action. |

### Presets

| Preset | Effet | Repos | Animé |
| --- | --- | --- | --- |
| `eclats` | explosion : morceaux ronds qui grossissent et partent. **Réglage validé par l'utilisateur.** | dispersé | taille X, taille Y, radius |
| `aimant` | éclats allongés en X, attirés vers la forme | dispersé | taille X |
| `erosion` | le bord se ronge, la silhouette reste (`clip`) | net | radius |

```ts
bord: "eclats"                                  // figé à son état de repos (dispersé)
bord: { preset: "eclats", etat: 0.4 }           // figé à 40 %
bord: { preset: "eclats", radius: 90, cassure: 6 }
```

### Animer le bord

```tsx
<Voile forme="carres" degrade={…} bord="eclats" animation={{ declencheur: "apparition" }} className="…" />
```

L'animation va de l'état de repos à l'état opposé (dispersé → net pour `eclats`, net → rongé pour `erosion`).

| `declencheur` | Comportement |
| --- | --- |
| `survol` | au survol (et au focus clavier) de l'**élément parent**, retour à la sortie |
| `clic` | bascule à chaque clic sur l'élément parent |
| `apparition` | une seule fois, quand le voile entre à l'écran (25 % visible) |
| `defilement` | suit le scroll : 0 quand le voile entre par le bas (ou en haut de page s'il est visible dès l'arrivée), 1 quand son milieu atteint le milieu de l'écran. Course d'au moins une demi-hauteur d'écran, terminée au plus tard en bas de page. |

`duree` en millisecondes (1200 par défaut, ignoré par `defilement`).

Le voile ignore le pointeur : pour `survol` et `clic`, c'est son **parent** (la carte, la section) qui écoute. Le placer dans l'élément qui doit réagir.

Fonctionnement : premier rendu (serveur compris) à l'état de repos ; ensuite seuls deux attributs du filtre changent (`baseFrequency`, `scale`), sans rendu React. Rien ne tourne entre deux animations ; `defilement` n'écoute le scroll que voile visible. `prefers-reduced-motion` : saut direct à l'état final.

## La dérive (nuages qui passent)

```tsx
<Voile forme="ciel" degrade={…} matiere="cloud" derive={{ direction: "gauche", duree: 120 }} className="…" />
```

La matière est dessinée **une fois** dans une bande de deux tuiles raccordées (`stitchTiles`), que le navigateur fait glisser en CSS (`transform`). Le bruit n'est jamais recalculé : coût quasi nul, aucun JavaScript, Server Component.

- `direction` : `gauche` (défaut), `droite`, `haut`, `bas`.
- `duree` : secondes pour une traversée. 120 par défaut : à peine perceptible, c'est le but. Sous 40, ça se voit trop.
- Rend un `<div>` (et non un `<svg>`) : `className` le place comme d'habitude.
- La fusion de la matière passe par `mix-blend-mode` ; la silhouette par `mask-image`.
- Ignorée si la recette a un `bord`. `prefers-reduced-motion` : immobile.

## Vérifier

`npm run demo -- <dossier>` construit une page React avec chaque déclencheur et la dérive (voir [verifier.md](verifier.md)).
