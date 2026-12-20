# Performance

Le bruit est calculé par le navigateur, pixel par pixel, quand il dessine. Pas de JavaScript à l'exécution.

## Ce qui coûte

- **La surface filtrée.** Le coût suit la taille à l'écran de la `zone` du filtre. Un ciel pleine largeur coûte bien plus qu'un voile de 30rem.
- **Les octaves.** Chaque octave refait le calcul. 3 suffit souvent ; 5 seulement pour les grands nuages.
- **L'animation du bruit.** Changer une fréquence, un seed ou le flou recalcule tout à chaque image. Animer `transform` ou `opacity` du voile, en revanche, ne recalcule rien.
- **Le nombre de voiles avec matière** visibles en même temps.

## Le mouvement

- **`bord` et `pousse`** : recalculent le filtre à chaque image, mais seulement pendant l'animation et seulement voile visible. Garder la surface moyenne (une carte, un visuel), pas un fond pleine page. `pousse` sur deux couches = deux bruits recalculés.
- **`derive` et `scintille`** : le bruit est calculé une fois puis glissé ou fondu par le compositeur. Quasi gratuit, même en grand.

## Ce qui ne coûte rien

- Un voile **sans matière** (dégradé seul).
- Un voile avec matière **immobile** : calculé une fois, puis réutilisé.

## Règles

- Une à deux matières par écran, pas plus.
- Grandes surfaces : `octaves` ≤ 4, ou exporter la recette en image (WebP) via `recetteEnSvg`.
- Animation du bruit : petites surfaces, moments brefs, déclenchés par une action. Respecter `prefers-reduced-motion`.
- Tester sur un téléphone d'entrée de gamme quand une grande matière est en haut de page.
