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
