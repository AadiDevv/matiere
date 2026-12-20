# Matière

Voiles SVG, dégradés et matières de bruit, réutilisables entre mes sites.

Un **voile** est une forme décorative posée derrière le contenu. On le remplit d'un **dégradé**, et on peut y ajouter une **matière** : un bruit SVG (`feTurbulence`) qui donne des stries, des nuages, du grain, du marbre…

```tsx
import { Voile } from "matiere";

<Voile
  forme="carres"
  degrade={{ couleurs: ["var(--color-accent)", "var(--color-bg-secondary)"] }}
  matiere="stripes"
  className="absolute -right-24 top-40 w-[46rem]"
/>
```

## Installer dans un site

```bash
npm install ../matiere
```

Puis, dans `next.config.ts`, laisser Next compiler le TypeScript du paquet :

```ts
const nextConfig = { transpilePackages: ["matiere"] };
```

Le paquet n'a pas d'étape de build : il est livré en TypeScript source.

## Documentation

| Page | Contenu |
| --- | --- |
| [docs/recette.md](docs/recette.md) | Le format **recette** : forme + dégradé + matière. À lire en premier. |
| [docs/matieres.md](docs/matieres.md) | Les presets et ce que fait chaque réglage. |
| [docs/formes.md](docs/formes.md) | Le catalogue des voiles et comment en ajouter un. |
| [docs/verifier.md](docs/verifier.md) | Voir un rendu sans site : la planche d'aperçu. |
| [docs/performance.md](docs/performance.md) | Ce qui coûte, et comment rester léger. |
| [docs/feuille-de-route.md](docs/feuille-de-route.md) | La suite : animation, superposition, banc d'essai en ligne. |

## Commandes

```bash
npm run check                 # typage
npm run apercu                # planche de tous les presets et formes → apercu.html
npm run apercu -- '<recette JSON>' sortie.html
```

## Origine

Effets Stripes et Cloud créés pour la page gradientframe du portfolio (`portfolio/app/components/projects/scenes/GradientframeScene.tsx`). Formes reprises de `personal-dev-library/patterns/bg-forms`. Banc d'essai v1 : https://claude.ai/artifact/TexgWZVrFGegzDbDaLSQ6h
