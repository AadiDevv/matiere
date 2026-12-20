import type { Matiere, NomMatiere, ReglagesMatiere } from "./types";

/**
 * <summary>
 * Presets de matières. Stripes et Cloud reproduisent le portfolio (scène
 * gradientframe), mis à l'échelle des formes de 1500 unités ; les autres en
 * sont des dérivés.
 * Chaque preset porte aussi une suggestion de forme et de dégradé, utilisée
 * par le banc d'essai et comme point de départ par Claude.
 * </summary>
 */
export interface Preset {
  nom: string;
  /** En une ligne : ce que c'est, et quand le choisir. */
  usage: string;
  reglages: ReglagesMatiere;
  suggestion: { forme: string; couleurs: string[] };
}

export const PRESETS: Record<NomMatiere, Preset> = {
  stripes: {
    nom: "Stripes",
    usage: "Stries verticales nettes, effet brossé. Superbe sur des formes inclinées.",
    reglages: { type: "fractalNoise", fx: 0.7, fy: 0.003, octaves: 3, seed: 9, densite: 0.7, coupe: -0.25, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "carres", couleurs: ["#b010f0", "#4830ff", "#00c0ff"] },
  },
  cloud: {
    nom: "Cloud",
    usage: "Nuages teintés sur un ciel en dégradé. Pour un grand fond d'en-tête.",
    // Portfolio : 0.009 et flou 3 sur 960 unités, ramenés à 1500 unités (× 0.64).
    reglages: { type: "fractalNoise", fx: 0.0058, fy: 0.0058, octaves: 5, seed: 12, densite: 1.5, coupe: -0.55, flou: 4.7, fusion: "normal", teinte: "#4d59f2" },
    suggestion: { forme: "ciel", couleurs: ["#7d8ef0", "#c3ccf2", "#e6eaf6"] },
  },
  soie: {
    nom: "Soie",
    usage: "Stries larges et floutées, reflet de tissu. Plus calme que Stripes.",
    reglages: { type: "fractalNoise", fx: 0.12, fy: 0.002, octaves: 2, seed: 4, densite: 1.1, coupe: -0.45, flou: 2.5, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "carres", couleurs: ["#f43f5e", "#a855f7", "#f59e0b"] },
  },
  balayage: {
    nom: "Balayage",
    usage: "Stries horizontales, sensation de vitesse latérale.",
    reglages: { type: "fractalNoise", fx: 0.002, fy: 0.5, octaves: 3, seed: 21, densite: 0.8, coupe: -0.3, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "galets", couleurs: ["#06b6d4", "#6366f1", "#a855f7"] },
  },
  pluie: {
    nom: "Pluie",
    usage: "Traits très fins et très hauts. Discret, technique.",
    reglages: { type: "turbulence", fx: 0.9, fy: 0.001, octaves: 2, seed: 33, densite: 1.4, coupe: -0.6, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "biseau", couleurs: ["#4830ff", "#00c0ff", "#b010f0"] },
  },
  marbre: {
    nom: "Marbre",
    usage: "Veines organiques. Matière précieuse, à petite dose.",
    reglages: { type: "turbulence", fx: 0.004, fy: 0.008, octaves: 5, seed: 7, densite: 2.2, coupe: -0.95, flou: 0.5, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "galets", couleurs: ["#4830ff", "#b010f0", "#f43f5e"] },
  },
  fumee: {
    nom: "Fumée",
    usage: "Volutes floues, plus serrées que Cloud. Ambiance, profondeur.",
    reglages: { type: "turbulence", fx: 0.018, fy: 0.012, octaves: 3, seed: 15, densite: 1.2, coupe: -0.5, flou: 5, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "biseau", couleurs: ["#312e81", "#6366f1", "#06b6d4"] },
  },
  grain: {
    nom: "Grain",
    usage: "Bruit fin type papier. Casse l'aspect lisse d'un dégradé, presque invisible.",
    reglages: { type: "fractalNoise", fx: 0.85, fy: 0.85, octaves: 3, seed: 2, densite: 1.2, coupe: -0.55, flou: 0, fusion: "overlay", teinte: "#ffffff" },
    suggestion: { forme: "carres", couleurs: ["#00c0ff", "#6366f1", "#4830ff"] },
  },
  aurore: {
    nom: "Aurore",
    usage: "Rideaux de lumière verticaux, très flous. Grand fond sombre ou coloré.",
    reglages: { type: "fractalNoise", fx: 0.01, fy: 0.0012, octaves: 3, seed: 5, densite: 1.8, coupe: -0.6, flou: 6, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "ciel", couleurs: ["#0f766e", "#4830ff", "#b010f0"] },
  },
  satin: {
    nom: "Satin",
    usage: "Plis souples en lumière rasante. Doux, élégant, sur forme inclinée.",
    reglages: { type: "fractalNoise", fx: 0.018, fy: 0.0012, octaves: 2, seed: 14, densite: 1.3, coupe: -0.45, flou: 3, fusion: "soft-light", teinte: "#ffffff" },
    suggestion: { forme: "carres", couleurs: ["#f43f5e", "#fb7185", "#f59e0b"] },
  },
  holo: {
    nom: "Holographique",
    usage: "Reflets irisés en bandes (bruit teinté en overlay). Tech, ludique.",
    reglages: { type: "fractalNoise", fx: 0.004, fy: 0.03, octaves: 2, seed: 27, densite: 1.4, coupe: -0.3, flou: 2, fusion: "overlay", teinte: "#00ffd5" },
    suggestion: { forme: "carres", couleurs: ["#a855f7", "#06b6d4", "#f472b6"] },
  },
  topo: {
    nom: "Topographie",
    usage: "Courbes de niveau fines (densité négative sur turbulence à 1 octave). Carte, terrain, données.",
    reglages: { type: "turbulence", fx: 0.005, fy: 0.005, octaves: 1, seed: 3, densite: -28, coupe: 1.7, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "galets", couleurs: ["#312e81", "#4830ff", "#06b6d4"] },
  },
  givre: {
    nom: "Givre",
    usage: "Réseau de petites fissures, comme une vitre gelée. Plus serré que Topographie.",
    reglages: { type: "turbulence", fx: 0.018, fy: 0.018, octaves: 2, seed: 21, densite: -18, coupe: 1.5, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "biseau", couleurs: ["#0ea5e9", "#6366f1", "#a5b4fc"] },
  },
  encre: {
    nom: "Encre",
    usage: "Taches d'encre sombres sur un dégradé pastel. Artisanal, éditorial.",
    reglages: { type: "fractalNoise", fx: 0.006, fy: 0.006, octaves: 5, seed: 8, densite: 6, coupe: -3.1, flou: 1.5, fusion: "multiply", teinte: "#1b0a3a" },
    suggestion: { forme: "galets", couleurs: ["#f5d0fe", "#c4b5fd", "#a5f3fc"] },
  },
  etoiles: {
    nom: "Étoiles",
    usage: "Points lumineux épars sur fond sombre. Réglage ajusté par l'utilisateur.",
    reglages: { type: "fractalNoise", fx: 0.697, fy: 0.68, octaves: 1, seed: 60, densite: 7.25, coupe: -5.29, flou: 1, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "ciel", couleurs: ["#0b0a1f", "#1e1b4b", "#312e81"] },
  },
  velours: {
    nom: "Velours",
    usage: "Grain sombre en multiply : profondeur, matière riche. Couleurs chaudes.",
    reglages: { type: "fractalNoise", fx: 0.55, fy: 0.55, octaves: 3, seed: 6, densite: 1, coupe: -0.35, flou: 0.6, fusion: "multiply", teinte: "#2a0a3a" },
    suggestion: { forme: "carres", couleurs: ["#7c2d12", "#be123c", "#a21caf"] },
  },
  beton: {
    nom: "Béton",
    usage: "Minéral et sourd, en multiply gris. Fond calme, sobre.",
    reglages: { type: "fractalNoise", fx: 0.04, fy: 0.04, octaves: 5, seed: 19, densite: 1.2, coupe: -0.4, flou: 0, fusion: "multiply", teinte: "#6b6a78" },
    suggestion: { forme: "biseau", couleurs: ["#e5e7eb", "#cbd5e1", "#94a3b8"] },
  },
  buee: {
    nom: "Buée",
    usage: "Voile blanc très fin, comme de la condensation. En couche sous Givre, ou seul pour adoucir.",
    reglages: { type: "fractalNoise", fx: 0.8, fy: 0.8, octaves: 3, seed: 4, densite: 1.1, coupe: -0.5, flou: 0, fusion: "screen", teinte: "#ffffff" },
    suggestion: { forme: "ciel", couleurs: ["#d6ecf7", "#7fb4d6", "#3c6e9e"] },
  },
};

/**
 * <summary>
 * Transforme une matière demandée (nom ou preset ajusté) en réglages
 * complets. Les champs absents viennent du preset, sinon de Stripes.
 * </summary>
 */
export function resoudreMatiere(m: Matiere): ReglagesMatiere {
  if (typeof m === "string") return { ...PRESETS[m].reglages };
  const { preset, ...ajustements } = m;
  return { ...PRESETS[preset ?? "stripes"].reglages, ...ajustements };
}

/** Une matière ou des couches → liste de réglages complets (vide si absente). */
export function resoudreMatieres(m: Matiere | Matiere[] | undefined): ReglagesMatiere[] {
  if (!m) return [];
  return (Array.isArray(m) ? m : [m]).map(resoudreMatiere);
}

/**
 * <summary>
 * Coupe d'une matière à la progression `p` du mouvement `pousse`. À 0, rien
 * n'est visible ; à 1, la coupe réglée. Le seuil balaie le bruit : le motif
 * naît là où il est le plus marqué, puis s'étend.
 * </summary>
 */
export function coupePousse(m: ReglagesMatiere, p: number): number {
  const vide = m.densite < 0 ? 0 : -m.densite;
  return vide + (m.coupe - vide) * p;
}
