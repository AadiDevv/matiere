# Matière

Voiles SVG, dégradés et matières de bruit, réutilisables entre mes sites.

Un **voile** est une forme décorative posée derrière le contenu. On le remplit d'un **dégradé**, et on peut y ajouter une **matière** : un bruit SVG (`feTurbulence`) qui donne des stries, des nuages, du grain, du marbre… On peut **superposer** des matières, **déchirer son bord** en éclats, et lui donner **un mouvement** : dérive (nuages, pluie), scintillement (étoiles), bord animé, pousse (givre). Les **ambiances** (`<Voile ambiance="pluie" />`) donnent une recette complète d'un coup.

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

Le dépôt est public : on installe une version taguée depuis son archive GitHub. Pas besoin de git dans l'image Docker.

```bash
npm install https://github.com/AadiDevv/matiere/archive/refs/tags/v0.5.0.tar.gz
```

Puis, dans `next.config.ts` : `transpilePackages: ["matiere"]` (le paquet est livré en TypeScript source).

**Publier une version** : commit, `git tag vX.Y.Z`, `git push origin vX.Y.Z` (penser à monter `version` dans `package.json`).
**Mettre à jour un site** : refaire `npm install` avec l'URL du nouveau tag.

Pas de `npm install ../matiere` : il crée un lien symbolique hors du projet, que Turbopack refuse de résoudre et que Docker ne voit pas.

Premier site intégré : le portfolio (scène gradientframe).

## Documentation

| Page | Contenu |
| --- | --- |
| [docs/recette.md](docs/recette.md) | Le format **recette** : forme + dégradé + matière. À lire en premier. |
| [docs/matieres.md](docs/matieres.md) | Les presets et ce que fait chaque réglage. |
| [docs/formes.md](docs/formes.md) | Le catalogue des voiles et comment en ajouter un. |
| [docs/mouvement.md](docs/mouvement.md) | Les **ambiances**, le **mouvement** (dérive, scintille, bord, pousse) et ses déclencheurs, le **bord** déchiré (Texture de Figma). |
| [docs/verifier.md](docs/verifier.md) | Voir un rendu sans site : la planche d'aperçu. |
| [docs/performance.md](docs/performance.md) | Ce qui coûte, et comment rester léger. |
| [docs/feuille-de-route.md](docs/feuille-de-route.md) | La suite : formes, dégradés, banc d'essai en ligne. |

## Commandes

```bash
npm run check                 # typage
npm run apercu                # planche de tous les presets et formes → apercu.html
npm run apercu -- '<recette JSON>' sortie.html
npm run demo -- <dossier>     # page React : ambiances et mouvements → <dossier>/demo.html
```

## Origine

Effets Stripes et Cloud créés pour la page gradientframe du portfolio (`portfolio/app/components/projects/scenes/GradientframeScene.tsx`). Formes reprises de `personal-dev-library/patterns/bg-forms`. Banc d'essai v1 : https://claude.ai/artifact/TexgWZVrFGegzDbDaLSQ6h
