import type { Bord, NomBord, ReglagesBord } from "./types";

/**
 * <summary>
 * Presets de bord (effet Texture de Figma) et calcul de leurs valeurs pour
 * une progression donnée. Réglés sur le banc d'essai « Texture de bords ».
 * </summary>
 */
export interface PresetBord {
  nom: string;
  usage: string;
  reglages: ReglagesBord;
}

export const BORDS: Record<NomBord, PresetBord> = {
  eclats: {
    nom: "Éclats",
    usage: "Explosion : des morceaux ronds et nets qui grossissent et partent ; à l'inverse ils se rassemblent contre la forme. Réglage validé par l'utilisateur.",
    reglages: { tailleX: 18, tailleY: 18, radius: 140, cassure: 10, detail: 2, seed: 6, clip: false, anime: ["tailleX", "tailleY", "radius"], repos: 1 },
  },
  aimant: {
    nom: "Aimant",
    usage: "Éclats allongés en X, attirés vers la forme quand la taille revient à 0. Proche du Texture de Figma.",
    reglages: { tailleX: 30, tailleY: 5, radius: 60, cassure: 0, detail: 2, seed: 3, clip: false, anime: ["tailleX"], repos: 1 },
  },
  erosion: {
    nom: "Érosion",
    usage: "Le bord se ronge, la silhouette reste en place. Discret, pour un survol.",
    reglages: { tailleX: 5, tailleY: 5, radius: 70, cassure: 0, detail: 3, seed: 8, clip: true, anime: ["radius"], repos: 0 },
  },
};

/** Bord demandé → réglages complets + état figé (par défaut : l'état de repos). */
export function resoudreBord(b: Bord): { reglages: ReglagesBord; etat: number } {
  if (typeof b === "string") return { reglages: { ...BORDS[b].reglages }, etat: BORDS[b].reglages.repos };
  const { preset, etat, ...ajustements } = b;
  const reglages = { ...BORDS[preset ?? "eclats"].reglages, ...ajustements };
  return { reglages, etat: etat ?? reglages.repos };
}

const r3 = (v: number) => String(Number(v.toFixed(4)));

/**
 * <summary>
 * Valeurs des primitives du filtre pour une progression `p` (0 → 1).
 * Taille → fréquence (1 / taille). La force du déplacement est ramenée à 0
 * quand les grains deviennent minuscules, pour que l'animation finisse sur
 * une forme nette sans à-coup.
 * </summary>
 */
export function valeursBord(b: ReglagesBord, p: number) {
  const k = (cle: "tailleX" | "tailleY" | "radius") => (b.anime.includes(cle) ? p : 1);
  const sx = Math.max(0.3, b.tailleX * k("tailleX"));
  const sy = Math.max(0.3, b.tailleY * k("tailleY"));
  const radius = b.radius * k("radius") * Math.min(1, Math.min(sx, sy) / 1.5) * (p > 0 ? 1 : 0);
  return { baseFrequency: `${r3(1 / sx)} ${r3(1 / sy)}`, scale: r3(radius) };
}

/**
 * <summary>
 * Paliers de la cassure : valeurs mélangées (pas multiplicatif premier avec
 * le nombre de paliers) pour que deux paliers voisins soient loin l'un de
 * l'autre. Chaque palier se déplace d'un bloc : on obtient des éclats.
 * </summary>
 */
export function paliersCassure(niveaux: number): string | null {
  const n = Math.round(niveaux);
  if (n < 2) return null;
  const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);
  const pas = [7, 5, 3, 11, 13].find((x) => pgcd(x, n) === 1) ?? 1;
  return Array.from({ length: n }, (_, i) => r3(((i * pas) % n) / (n - 1))).join(" ");
}
