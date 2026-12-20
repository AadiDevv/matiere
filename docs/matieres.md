# Les matières

Une matière = un bruit SVG teinté, fondu sur le dégradé, puis recoupé à la silhouette du voile.

Chaîne du filtre : `feTurbulence` (bruit) → `feColorMatrix` (teinte + opacité) → `feGaussianBlur` (flou, si > 0) → `feBlend` (fusion sur le dégradé) → `feComposite in` (recoupe à la forme).

## Presets

| Preset | Famille | Effet | Quand le choisir | Forme suggérée |
| --- | --- | --- | --- | --- |
| `stripes` | anisotrope | stries verticales nettes, brossé | formes inclinées, fond de visuel | carres |
| `cloud` | fractal | nuages teintés | grand fond d'en-tête | ciel |
| `soie` | anisotrope | stries larges et floues | version calme de Stripes | carres |
| `balayage` | anisotrope | stries horizontales | sensation de vitesse | galets |
| `pluie` | anisotrope, veiné | traits très fins et hauts | discret, technique | biseau |
| `marbre` | turbulence | veines | matière précieuse, petite dose | galets |
| `fumee` | turbulence | volutes floues | ambiance, profondeur | biseau |
| `grain` | fractal fin | papier | casser le lisse d'un dégradé | carres |
| `aurore` | fractal anisotrope, flou | rideaux de lumière verticaux | grand fond sombre ou coloré | ciel |
| `satin` | anisotrope, soft-light | plis souples | doux, élégant | carres |
| `holo` | bandes teintées, overlay | reflets irisés | tech, ludique | carres |
| `topo` | turbulence, densité négative | courbes de niveau | carte, terrain, données | galets |
| `givre` | turbulence, densité négative | fines fissures | froid, cristallin | biseau |
| `encre` | fractal, multiply sombre | taches d'encre | artisanal, éditorial | galets |
| `etoiles` | fractal fin, seuil haut | points lumineux épars | fond sombre, nuit | ciel |
| `velours` | grain, multiply sombre | profondeur | matière riche, chaude | carres |
| `beton` | fractal, multiply gris | minéral | fond calme | biseau |
| `buee` | fractal fin, blanc léger | condensation | couche sous `givre`, ou pour adoucir | ciel |

Stripes et Cloud reproduisent le portfolio. Cloud y était réglé sur un dessin de 960 unités : ses valeurs sont ramenées à 1500 unités (fréquence × 0.64, flou × 1.56). Les autres presets sont des dérivés.

**Changement d'échelle** : si un voile est dessiné dans un repère plus large de k fois, diviser `fx`/`fy` par k et multiplier `flou` par k pour garder le même aspect.

## Les réglages

| Réglage | Effet | Repères |
| --- | --- | --- |
| `type` | `fractalNoise` doux, `turbulence` veiné | |
| `fx` / `fy` | fréquence horizontale / verticale | **écart fort entre les deux = stries** (fx haut → stries verticales). Égales et basses (≈ 0.01) = nuages. Égales et hautes (≈ 0.8) = grain. |
| `octaves` | niveau de détail | 2 à 5. Chaque octave = un calcul de plus. |
| `seed` | tirage | même réglage, autre dessin. Changer pour varier deux voiles voisins. |
| `densite` | multiplie l'opacité du bruit | 0.7 à 2.2 ; jusqu'à 9 avec une coupe très négative pour des points épars (étoiles). **Négative** (−18 à −28, coupe ≈ 1.5) : le motif apparaît là où le bruit est faible → lignes fines (topo, givre), surtout en turbulence à 1-2 octaves. |
| `coupe` | décale l'opacité | plus négatif = zones claires coupées, motif plus détaché (−0.25 à −0.95 ; jusqu'à −6 avec une forte densité) |
| `flou` | adoucit le bruit | 0 net ; 2 à 5 pour soie, nuages, fumée |
| `fusion` | `screen` éclaircit, `normal` pose dessus, `overlay` contraste, `multiply` assombrit | `screen` + teinte blanche = reflets lumineux |
| `halo` | halo flouté de cette couleur sous le motif (hex) | lumière prise dans la matière : `givre` + `#9ee0ff` |
| `teinte` | couleur du bruit | hex uniquement (une `var()` ne passe pas dans une matrice : retombe sur blanc) |

Les fréquences sont en unités du dessin. Toutes les formes font environ 1500 unités de large, donc un réglage garde le même aspect d'une forme à l'autre.

## Superposer

`matiere: ["buee", { preset: "givre", halo: "#9ee0ff" }]` : chaque couche est fondue (avec sa propre `fusion`) sur la précédente, la première sur le dégradé, puis le tout est recoupé à la forme. Deux couches suffisent ; chacune coûte un bruit de plus.

## Ajouter un preset

1. Le trouver sur le banc d'essai ou avec la planche d'aperçu.
2. L'ajouter dans `src/presets.ts` (nom, usage en une ligne, réglages, suggestion) et dans le type `NomMatiere` de `src/types.ts`.
3. Ajouter sa ligne au tableau ci-dessus.
