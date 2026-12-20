import { paliersCassure, resoudreBord, valeursBord } from "./bord";
import { FORMES, type Element } from "./formes";
import { coupePousse, resoudreMatieres } from "./presets";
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
export function etapesFiltre(m: ReglagesMatiere, coupe = m.coupe) {
  return {
    turbulence: { type: m.type, baseFrequency: `${n(m.fx)} ${n(m.fy)}`, numOctaves: m.octaves, seed: m.seed },
    matrice: matriceMatiere(m, coupe),
    flou: m.flou > 0 ? n(m.flou, 1) : null,
    fusion: m.fusion,
  };
}

/** Matrice teinte + opacité d'une matière, pour une coupe donnée (animée par `pousse`). */
export function matriceMatiere(m: ReglagesMatiere, coupe = m.coupe): string {
  const [r, g, b] = rgb(m.teinte);
  return `0 0 0 0 ${n(r)}  0 0 0 0 ${n(g)}  0 0 0 0 ${n(b)}  0 0 0 ${n(m.densite, 2)} ${n(coupe, 3)}`;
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

/**
 * <summary>
 * Bruit teinté d'une couche de matière, sortie `t{i}` : bruit → teinte et
 * opacité → flou → halo (copie floutée et teintée glissée dessous). La
 * matrice porte `data-matiere` : le mouvement `pousse` n'écrit qu'elle.
 * </summary>
 */
function primitivesBruit(m: ReglagesMatiere, i: number, coupe: number, stitch = false): Primitive[] {
  const f = etapesFiltre(m, coupe);
  const t = `t${i}`;
  const halo: Primitive[] = m.halo
    ? ((): Primitive[] => {
        const [r, g, b] = rgb(m.halo as string);
        return [
          { el: "feGaussianBlur", attrs: { in: t, stdDeviation: 3.5, result: `h${i}` } },
          { el: "feColorMatrix", attrs: { in: `h${i}`, type: "matrix", values: `0 0 0 0 ${n(r)}  0 0 0 0 ${n(g)}  0 0 0 0 ${n(b)}  0 0 0 1.6 0`, result: `h${i}` } },
          { el: "feMerge", attrs: { result: t }, enfants: [{ el: "feMergeNode", attrs: { in: `h${i}` } }, { el: "feMergeNode", attrs: { in: t } }] },
        ];
      })()
    : [];
  return [
    { el: "feTurbulence", attrs: { ...f.turbulence, ...(stitch ? { stitchTiles: "stitch" } : {}), result: `n${i}` } },
    { el: "feColorMatrix", attrs: { "data-matiere": i, in: `n${i}`, type: "matrix", values: f.matrice, result: t } },
    ...(f.flou ? [{ el: "feGaussianBlur", attrs: { in: t, stdDeviation: f.flou, result: t } }] : []),
    ...halo,
  ];
}

/** Couches de matière fondues l'une sur l'autre sur le dégradé, puis recoupées à la forme. Sortie : `m`. */
function primitivesMatieres(couches: ReglagesMatiere[], coupes: number[]): Primitive[] {
  const out: Primitive[] = [];
  couches.forEach((m, i) => {
    out.push(...primitivesBruit(m, i, coupes[i]));
    out.push({ el: "feBlend", attrs: { in: `t${i}`, in2: i === 0 ? "SourceGraphic" : "m", mode: m.fusion, result: "m" } });
  });
  out.push({ el: "feComposite", attrs: { in: "m", in2: "SourceGraphic", operator: "in", result: "m" } });
  return out;
}

/**
 * <summary>
 * Bruit seul des couches, fusionnées entre elles, sans dégradé ni recoupe :
 * le calque des mouvements CSS (`derive`, `scintille`). `stitchTiles` rend
 * la tuile raccordable sans couture. `decalage` change le tirage (scintille).
 * </summary>
 */
export function primitivesCalque(couches: ReglagesMatiere[], decalage = 0): Primitive[] {
  const out: Primitive[] = [];
  couches.forEach((m, i) => out.push(...primitivesBruit({ ...m, seed: m.seed + decalage }, i, m.coupe, true)));
  out.push({ el: "feMerge", attrs: {}, enfants: couches.map((_, i) => ({ el: "feMergeNode", attrs: { in: `t${i}` } })) });
  return out;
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
 * forme. `sansMatiere` sert aux mouvements CSS, où la matière vit dans un calque à part.
 * </summary>
 */
export function filtreRecette(r: Recette, id: string, options: { sansMatiere?: boolean; etatPousse?: number } = {}): Filtre | null {
  const forme = FORMES[r.forme];
  const couches = options.sansMatiere ? [] : resoudreMatieres(r.matiere);
  const bord = r.bord ? resoudreBord(r.bord) : null;
  if (!couches.length && !bord) return null;
  // `pousse` : rendu de départ invisible (0), sauf demande contraire (planche, export).
  const p = r.mouvement?.type === "pousse" ? (options.etatPousse ?? 0) : 1;
  const coupes = couches.map((m) => coupePousse(m, p));
  const primitives = [
    ...(couches.length ? primitivesMatieres(couches, coupes) : []),
    ...(bord ? primitivesBord(bord.reglages, bord.etat, couches.length ? "m" : "SourceGraphic") : []),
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
  return filtreEnTexte({ id, zone, primitives: primitivesMatieres([m], [m.coupe]) });
}

/**
 * <summary>
 * Silhouette opaque de la forme en `url(...)` pour `mask-image` : découpe un
 * calque HTML (bruit en mouvement, reflet) exactement à la forme du voile.
 * L'opacité des éléments est retirée : le dégradé la porte déjà.
 * </summary>
 */
export function masqueForme(forme: Recette["forme"]): string {
  const svg = recetteEnSvg({ forme, degrade: { couleurs: ["#000", "#000"] } }).replace(/ fill-opacity="[^"]*"/g, "");
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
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
  // Planche et export : un `pousse` est montré à son état final.
  const f = filtreRecette(r, `${id}-f`, { etatPousse: 1 });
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
