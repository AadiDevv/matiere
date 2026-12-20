import { FORMES, type Element } from "./formes";
import { resoudreMatiere } from "./presets";
import type { Degrade, Recette, ReglagesMatiere } from "./types";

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

function elementEnSvg(e: Element): string {
  const op = e.opacite !== undefined ? ` fill-opacity="${e.opacite}"` : "";
  const tr = e.transform ? ` transform="${e.transform}"` : "";
  if (e.el === "rect") return `<rect x="${e.x ?? 0}" y="${e.y ?? 0}" width="${e.width}" height="${e.height}"${e.rx ? ` rx="${e.rx}"` : ""}${tr}${op}/>`;
  if (e.el === "ellipse") return `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}"${tr}${op}/>`;
  return `<path d="${e.d}"${tr}${op}/>`;
}

/** Filtre seul, en texte : c'est ce que le banc d'essai affiche sous « Copier le filtre ». */
export function filtreEnSvg(m: ReglagesMatiere, id: string, zone: [number, number, number, number]): string {
  const f = etapesFiltre(m);
  const [x, y, w, h] = zone;
  const flou = f.flou ? `\n  <feGaussianBlur in="t" stdDeviation="${f.flou}" result="t"/>` : "";
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">
  <feTurbulence type="${f.turbulence.type}" baseFrequency="${f.turbulence.baseFrequency}" numOctaves="${f.turbulence.numOctaves}" seed="${f.turbulence.seed}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="${f.matrice}" result="t"/>${flou}
  <feBlend in="t" in2="SourceGraphic" mode="${f.fusion}" result="m"/>
  <feComposite in="m" in2="SourceGraphic" operator="in"/>
</filter>`;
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
  const filtre = r.matiere ? filtreEnSvg(resoudreMatiere(r.matiere), `${id}-f`, forme.zone) : "";
  const ratio = forme.ratio ? ` preserveAspectRatio="${forme.ratio}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${forme.viewBox}"${ratio} aria-hidden="true">
<defs>
<linearGradient id="${id}-g" x1="${ax.x1}" y1="${ax.y1}" x2="${ax.x2}" y2="${ax.y2}">${stops}</linearGradient>
${filtre}
</defs>
${forme.rotation ? `<g transform="${forme.rotation}">` : ""}<g fill="url(#${id}-g)"${r.matiere ? ` filter="url(#${id}-f)"` : ""}>
${forme.elements.map(elementEnSvg).join("\n")}
</g>${forme.rotation ? "</g>" : ""}
</svg>`;
}
