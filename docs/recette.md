# La recette

Une recette décrit un rendu complet. C'est le format unique : le composant le lit, la planche d'aperçu le lit, et c'est ce qu'on s'échange avec Claude.

```ts
type Recette = {
  forme: "carres" | "biseau" | "galets" | "fuseau" | "ciel";
  degrade: { couleurs: string[]; angle?: number };
  matiere?: NomMatiere | { preset?: NomMatiere; ...réglages ajustés };
  bord?: NomBord | { preset?: NomBord; etat?: number; ...réglages ajustés };   // voir mouvement.md
  animation?: { declencheur: "survol" | "apparition" | "defilement" | "clic"; duree?: number };
  derive?: { direction?: "gauche" | "droite" | "haut" | "bas"; duree?: number };
};
```

## Les trois couches

1. **Forme** : la silhouette du voile. Voir [formes.md](formes.md).
2. **Dégradé** : remplit la forme. 2 couleurs ou plus, réparties régulièrement. `angle` en degrés (0 = gauche → droite, 90 = haut → bas, par défaut -45 = bas-gauche → haut-droite). Couleurs en hex ou `var(--token)` : dans un site, **toujours passer les tokens de la DA**.
3. **Matière** (facultative) : le bruit posé sur le dégradé. Sans matière, le voile ne coûte rien à afficher, et un dégradé seul est déjà très beau.
4. **Bord** (facultatif) : le contour déchiré en éclats, figé ou animé (`animation`). Voir [mouvement.md](mouvement.md).

`derive` fait glisser la matière lentement (nuages qui passent). Voir [mouvement.md](mouvement.md).

## Exemples

```ts
// Dégradé seul
{ forme: "galets", degrade: { couleurs: ["#4830ff", "#00c0ff"] } }

// Preset tel quel
{ forme: "carres", degrade: { couleurs: ["#b010f0", "#4830ff", "#00c0ff"] }, matiere: "stripes" }

// Preset ajusté : seuls les champs donnés changent
{ forme: "carres", degrade: { couleurs: ["#b010f0", "#00c0ff"] }, matiere: { preset: "stripes", fy: 0.01, flou: 1 } }
```

## En React

Les champs de la recette sont les props de `<Voile>`, plus `className` et `style` pour le placement :

```tsx
<Voile {...recette} className="absolute inset-x-0 top-0 h-[40rem]" />
```

Le voile est décoratif (`aria-hidden`, pas d'événements pointeur). Statique ou en dérive, il est sans hook et marche en Server Component ; avec `animation`, il devient un composant client (le premier rendu reste fait côté serveur).

## Hors React

`recetteEnSvg(recette)` renvoie le SVG autonome en texte : pour une page statique, un aperçu ou un export image vers Figma.
