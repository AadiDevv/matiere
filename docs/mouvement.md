# Bord et mouvement

Un voile a au plus **un** mouvement, choisi par `mouvement.type`. Le type décide du moteur ; il n'y a pas d'option qui en annule une autre.

| `type` | Effet | Moteur | Coût |
| --- | --- | --- | --- |
| `derive` | la matière glisse (nuages, pluie) | CSS, Server Component | quasi nul |
| `scintille` | deux tirages s'allument en alternance (étoiles) | CSS, Server Component | quasi nul |
| `bord` | le bord déchiré se rassemble ou éclate | JavaScript (client) | recalcul pendant l'animation |
| `pousse` | la matière apparaît, des points les plus marqués vers le reste (givre) | JavaScript (client) | recalcul pendant l'animation |

## Ambiances : le plus simple

```tsx
<Voile ambiance="pluie" className="…" />
<Voile ambiance="nuit" degrade={{ couleurs: ["var(--bg-1)", "var(--bg-2)"] }} className="…" />   // champs remplacés
```

| Ambiance | Recette |
| --- | --- |
| `nuages` | ciel + `cloud` + dérive gauche 120 s |
| `pluie` | ciel sombre + pluie (fy 0.005) + dérive bas 1.4 s, 2 couches |
| `nuit` | ciel sombre + `etoiles` + scintille 3.2 s |
| `givre` | ciel acier + couches `buee` + `givre` (halo bleuté) + pousse à l'apparition + reflet |

Tout champ passé en plus remplace celui de l'ambiance. Dans un site : toujours remplacer `degrade` par les tokens de la DA.

## Les mouvements CSS

```ts
mouvement: { type: "derive", direction: "bas", duree: 1.4, couches: 2 }
mouvement: { type: "scintille", duree: 3.2 }
```

- **`derive`** : `direction` (`gauche` par défaut, `droite`, `haut`, `bas`) ; `duree` en secondes pour une traversée (120 = nuages à peine perceptibles, ~1.5 = pluie) ; `couches: 2` ajoute une seconde couche, autre tirage, 1.6 × plus lente et plus pâle (profondeur).
- **`scintille`** : `duree` d'un cycle allumé → éteint.

Le bruit est dessiné **une fois** dans un calque à part (tuiles raccordées par `stitchTiles`), que le navigateur fait glisser ou fondre. Rend un `<div>` : `className` le place comme d'habitude. Le calque est fusionné avec le mode de la **première** couche de matière et découpé à la silhouette nette de la forme (un bord déchiré ne s'applique qu'au dégradé). `prefers-reduced-motion` : immobile.

## Le reflet

```ts
reflet: true                              // duree 7 s, intensite 0.28
reflet: { duree: 10, intensite: 0.4 }
```

Une bande de lumière en diagonale qui fait un aller-retour lent sur la forme (vitre, glace, satin). Ce n'est pas un mouvement de la matière : il se **combine** avec n'importe quel `mouvement`. CSS pur (`transform`, `soft-light`), découpé à la silhouette, Server Component.

Le voile est alors rendu dans une enveloppe `<div data-voile>` qui reçoit `className` / `style` ; `survol` et `clic` écoutent toujours le parent de cette enveloppe.

## Le bord (effet Texture de Figma)

Le bruit **déplace** les pixels de la forme au lieu de la colorer : l'intérieur reste plein, le bord se déchire en éclats.

Chaîne : `feTurbulence` → `feComponentTransfer discrete` (cassure) → `feDisplacementMap` → `feComposite in` (si `clip`). Calcul en sRGB, comme le banc d'essai.

| Réglage | Figma | Effet |
| --- | --- | --- |
| `tailleX` / `tailleY` | Size X / Y | taille des grains. Égales = morceaux ronds, différentes = étirés. |
| `radius` | Radius | jusqu'où les éclats partent du bord. |
| `clip` | Clip to shape | tout reste dans la silhouette : seul le bord se ronge. |
| `cassure` | — | **0 = déformation molle (flaque) ; 6 à 12 = éclats nets**. |
| `detail` | — | octaves. 2-3 : bords d'éclats cassés plutôt que mous. |
| `anime` | — | réglages qui suivent la progression (0 = net, 1 = effet complet). |
| `repos` | — | progression au repos. |

| Preset | Effet | Repos | Animé |
| --- | --- | --- | --- |
| `eclats` | explosion : morceaux ronds qui grossissent et partent. **Validé par l'utilisateur.** | dispersé | taille X, taille Y, radius |
| `aimant` | éclats allongés en X, attirés vers la forme | dispersé | taille X |
| `erosion` | le bord se ronge, la silhouette reste | net | radius |

```ts
bord: "eclats"                                   // figé à son état de repos
bord: { preset: "eclats", etat: 0.4, radius: 90 }  // figé à 40 %, ajusté
```

## Les mouvements animés en JavaScript

```ts
mouvement: { type: "bord", declencheur: "apparition", duree: 1200 }    // `bord` absent → "eclats"
mouvement: { type: "pousse", declencheur: "defilement" }
```

- **`bord`** : de l'état de repos du bord à l'état opposé.
- **`pousse`** : de rien à la matière complète. Le seuil balaie le bruit (coupe animée), sur toutes les couches à la fois. Au premier rendu (serveur), la matière est invisible.

| `declencheur` | Comportement |
| --- | --- |
| `survol` | survol et focus clavier de l'**élément parent**, retour à la sortie |
| `clic` | bascule à chaque clic sur l'élément parent |
| `apparition` | une fois, quand le voile entre à l'écran (25 % visible) |
| `defilement` | suit le scroll : 0 à l'entrée par le bas (ou en haut de page s'il est visible dès l'arrivée), 1 quand son milieu atteint le milieu de l'écran ; course d'au moins une demi-hauteur d'écran, terminée au plus tard en bas de page |

`duree` en millisecondes (1200 pour `bord`, 4500 pour `pousse` ; ignorée par `defilement`). Seuls quelques attributs du filtre changent à chaque image, sans rendu React ; rien ne tourne entre deux animations ; `defilement` n'écoute le scroll que voile visible. `prefers-reduced-motion` : saut à l'état final.

## Vérifier

`npm run demo -- <dossier>` : page React avec les ambiances et chaque déclencheur (voir [verifier.md](verifier.md)).
