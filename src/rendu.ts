import { paliersCassure, resoudreBord, valeursBord } from "./bord";
import { FORMES, type Element } from "./formes";
import { resoudreMatiere } from "./presets";
import type { Degrade, Recette, ReglagesBord, ReglagesMatiere } from "./types";

/**
 * <summary>
 * Fonctions pures, sans React : elles décrivent le SVG d'une recette.
 * Le composant `Voile` et `recetteEnSvg` (chaîne autonome, pour le banc
 * d'essai, une vérification visuelle ou un export) partent des mêmes calculs.
 * </summary>
 */

const n = (v: number, d = 3) => String(Number(v.toFixed(d)));

/**
 * <summary>
 * Identifiant déterministe tiré de la recette. Pas de hook, donc utilisable
 * en Server Component. Deux voiles identiques sur une page partagent le même
 * id : leurs définitions sont identiques, ce qui est sans conséquence.
 * </summary>
 */
export function idRecette(r: Recette): string {
  const s = JSON.stringify(r);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return "mt" + (h >>> 0).toString(36);
}

/** Extrémités du dégradé pour un angle donné, en fractions de la boîte (gradientUnits par défaut). */
export function axeDegrade(d: Degrade) {
  const a = ((d.angle ?? -45) * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  // Demi-longueur façon CSS : à 45° les extrémités tombent pile sur les coins.
  const l = (Math.abs(c) + Math.abs(s)) / 2;
  const dx = c * l;
  const dy = s * l;
  return { x1: n(0.5 - dx), y1: n(0.5 - dy), x2: n(0.5 + dx), y2: n(0.5 + dy) };
}

export function stopsDegrade(d: Degrade) {
  const k = Math.max(d.couleurs.length - 1, 1);
  return d.couleurs.map((couleur, i) => ({ offset: n(i / k), couleur }));
}

/** Teinte → composantes 0..1 pour la matrice. Une `var(--x)` ne peut pas entrer dans une matrice : on retombe sur blanc. */
function rgb(teinte: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(teinte.trim());
  if (!m) return [1, 1, 1];
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) as [number, number, number];
}

/**
 * <summary>
 * Étapes du filtre : bruit → teinte et opacité → flou → fusion sur le
 * dégradé → recoupe à la silhouette (sinon le bruit déborde en rectangle).
 * </summary>
 */
export function etapesFiltre(m: ReglagesMatiere) {
  const [r, g, b] = rgb(m.teinte);
  return {
    turbulence: { type: m.type, baseFrequency: `${n(m.fx)} ${n(m.fy)}`, numOctaves: m.octaves, seed: m.seed },
    matrice: `0 0 0 0 ${n(r)}  0 0 0 0 ${n(g)}  0 0 0 0 ${n(b)}  0 0 0 ${n(m.densite, 2)} ${n(m.coupe, 2)}`,
    flou: m.flou > 0 ? n(m.flou, 1) : null,
    fusion: m.fusion,
  };
}

/**
 * <summary>
 * Description neutre d'une primitive de filtre : rendue en texte par
 * `recetteEnSvg` et en JSX par `<Voile>`. Les noms d'attributs sont ceux du
 * SVG (déjà en camelCase), valables dans les deux mondes.
 * </summary>
 */
export interface Primitive {
  el: string;
  attrs: Record<string, string | number>;
  enfants?: Primitive[];
}

export interface Filtre {
  id: string;
  zone: [number, number, number, number];
  primitives: Primitive[];
}

/** Primitives de la matière : bruit → teinte → flou → fusion → recoupe. Sortie : `m`. */
function primitivesMatiere(m: ReglagesMatiere): Primitive[] {
  const f = etapesFiltre(m);
  return [
    { el: "feTurbulence", attrs: { ...f.turbulence, result: "n" } },
    { el: "feColorMatrix", attrs: { in: "n", type: "matrix", values: f.matrice, result: "t" } },
    ...(f.flou ? [{ el: "feGaussianBlur", attrs: { in: "t", stdDeviation: f.flou, result: "t" } }] : []),
    { el: "feBlend", attrs: { in: "t", in2: "SourceGraphic", mode: f.fusion, result: "m" } },
    { el: "feComposite", attrs: { in: "m", in2: "SourceGraphic", operator: "in", result: "m" } },
  ];
}

/**
 * <summary>
 * Primitives du bord (Texture de Figma) appliquées à `entree`. Les deux
 * primitives animées portent `data-bord` : l'animation ne touche qu'elles.
 * </summary>
 */
function primitivesBord(b: ReglagesBord, etat: number, entree: string): Primitive[] {
  const v = valeursBord(b, etat);
  const paliers = paliersCassure(b.cassure);
  // Calcul en sRGB, comme le banc d'essai où les presets ont été réglés : en linearRGB
  // (le défaut), le bruit et ses paliers sont tassés et les éclats changent d'allure.
  const srgb = { colorInterpolationFilters: "sRGB" };
  return [
    { el: "feTurbulence", attrs: { ...srgb, "data-bord": "bruit", type: "fractalNoise", baseFrequency: v.baseFrequency, numOctaves: b.detail, seed: b.seed, result: "bn" } },
    ...(paliers
      ? [{
          el: "feComponentTransfer",
          attrs: { ...srgb, in: "bn", result: "bn" },
          enfants: [
            { el: "feFuncR", attrs: { type: "discrete", tableValues: paliers } },
            { el: "feFuncG", attrs: { type: "discrete", tableValues: paliers } },
          ],
        }]
      : []),
    { el: "feDisplacementMap", attrs: { ...srgb, "data-bord": "deplacement", in: entree, in2: "bn", scale: v.scale, xChannelSelector: "R", yChannelSelector: "G", result: "b" } },
    ...(b.clip ? [{ el: "feComposite", attrs: { in: "b", in2: "SourceGraphic", operator: "in" } }] : []),
  ];
}

/**
 * <summary>
 * Filtre complet d'une recette, ou `null` sans matière ni bord. Avec un bord,
 * la zone de calcul s'élargit de son radius : la matière peut sortir de la
 * forme. `sansMatiere` sert à la dérive, où la matière vit dans un calque à part.
 * </summary>
 */
export function filtreRecette(r: Recette, id: string, sansMatiere = false): Filtre | null {
  const forme = FORMES[r.forme];
  const matiere = r.matiere && !sansMatiere ? resoudreMatiere(r.matiere) : null;
  const bord = r.bord ? resoudreBord(r.bord) : null;
  if (!matiere && !bord) return null;
  const primitives = [
    ...(matiere ? primitivesMatiere(matiere) : []),
    ...(bord ? primitivesBord(bord.reglages, bord.etat, matiere ? "m" : "SourceGraphic") : []),
  ];
  const [x, y, w, h] = forme.zone;
  const marge = bord ? bord.reglages.radius : 0;
  return { id, zone: [x - marge, y - marge, w + 2 * marge, h + 2 * marge], primitives };
}

function primitiveEnSvg(p: Primitive, indent = "  "): string {
  // Seul attribut de présentation utilisé : React l'écrit en camelCase, le SVG texte en kebab-case.
  const nom = (k: string) => (k === "colorInterpolationFilters" ? "color-interpolation-filters" : k);
  const attrs = Object.entries(p.attrs).map(([k, v]) => ` ${nom(k)}="${v}"`).join("");
  if (!p.enfants) return `${indent}<${p.el}${attrs}/>`;
  return `${indent}<${p.el}${attrs}>\n${p.enfants.map((e) => primitiveEnSvg(e, indent + "  ")).join("\n")}\n${indent}</${p.el}>`;
}

/** Filtre en texte : ce que le banc d'essai affiche, et ce que `recetteEnSvg` intègre. */
export function filtreEnTexte(f: Filtre): string {
  const [x, y, w, h] = f.zone;
  return `<filter id="${f.id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">
${f.primitives.map((p) => primitiveEnSvg(p)).join("\n")}
</filter>`;
}

function elementEnSvg(e: Element): string {
  const op = e.opacite !== undefined ? ` fill-opacity="${e.opacite}"` : "";
  const tr = e.transform ? ` transform="${e.transform}"` : "";
  if (e.el === "rect") return `<rect x="${e.x ?? 0}" y="${e.y ?? 0}" width="${e.width}" height="${e.height}"${e.rx ? ` rx="${e.rx}"` : ""}${tr}${op}/>`;
  if (e.el === "ellipse") return `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}"${tr}${op}/>`;
  return `<path d="${e.d}"${tr}${op}/>`;
}

/** Filtre d'une matière seule, en texte (compatibilité v0.1). */
export function filtreEnSvg(m: ReglagesMatiere, id: string, zone: [number, number, number, number]): string {
  return filtreEnTexte({ id, zone, primitives: primitivesMatiere(m) });
}

/**
 * <summary>
 * SVG autonome d'une recette. Sert à prévisualiser hors React, à vérifier
 * un rendu dans un navigateur, ou à exporter une image pour Figma.
 * </summary>
 */
export function recetteEnSvg(r: Recette): string {
  const forme = FORMES[r.forme];
  const id = idRecette(r);
  const ax = axeDegrade(r.degrade);
  const stops = stopsDegrade(r.degrade)
    .map((s) => `<stop offset="${s.offset}" style="stop-color:${s.couleur}"/>`)
    .join("");
  const f = filtreRecette(r, `${id}-f`);
  const filtre = f ? filtreEnTexte(f) : "";
  const ratio = forme.ratio ? ` preserveAspectRatio="${forme.ratio}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${forme.viewBox}"${ratio} overflow="visible" aria-hidden="true">
<defs>
<linearGradient id="${id}-g" x1="${ax.x1}" y1="${ax.y1}" x2="${ax.x2}" y2="${ax.y2}">${stops}</linearGradient>
${filtre}
</defs>
${forme.rotation ? `<g transform="${forme.rotation}">` : ""}<g fill="url(#${id}-g)"${f ? ` filter="url(#${id}-f)"` : ""}>
${forme.elements.map(elementEnSvg).join("\n")}
</g>${forme.rotation ? "</g>" : ""}
</svg>`;
}
