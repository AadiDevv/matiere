# La recette

Une recette décrit un rendu complet. C'est le format unique : le composant le lit, la planche d'aperçu le lit, et c'est ce qu'on s'échange avec Claude.

```ts
type Recette = {
  forme: "carres" | "biseau" | "galets" | "fuseau" | "ciel";
  degrade: { couleurs: string[]; angle?: number };
  matiere?: NomMatiere | { preset?: NomMatiere; ...réglages ajustés };
};
```

## Les trois couches

1. **Forme** : la silhouette du voile. Voir [formes.md](formes.md).
2. **Dégradé** : remplit la forme. 2 couleurs ou plus, réparties régulièrement. `angle` en degrés (0 = gauche → droite, 90 = haut → bas, par défaut -45 = bas-gauche → haut-droite). Couleurs en hex ou `var(--token)` : dans un site, **toujours passer les tokens de la DA**.
3. **Matière** (facultative) : le bruit posé sur le dégradé. Sans matière, le voile ne coûte rien à afficher, et un dégradé seul est déjà très beau.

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

Le voile est décoratif (`aria-hidden`, pas d'événements pointeur) et sans hook : il marche en Server Component.

## Hors React

`recetteEnSvg(recette)` renvoie le SVG autonome en texte : pour une page statique, un aperçu ou un export image vers Figma.
