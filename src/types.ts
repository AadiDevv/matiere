/**
 * <summary>
 * Vocabulaire de Matière. Une **recette** décrit un rendu complet :
 * une forme (le voile), un dégradé qui la remplit, et éventuellement une
 * matière de bruit posée dessus. C'est le format unique échangé entre le
 * code, le banc d'essai et Claude.
 * </summary>
 */

/** Type de bruit SVG : `fractalNoise` est doux (nuages, stries), `turbulence` est veiné (marbre, fumée). */
export type TypeBruit = "fractalNoise" | "turbulence";

/** Mode de fusion du bruit sur le dégradé. */
export type Fusion = "screen" | "normal" | "overlay" | "multiply" | "soft-light";

/**
 * <summary>
 * Réglages d'une matière de bruit. Les fréquences sont en unités du dessin :
 * tous les voiles font environ 1500 unités de large, donc un réglage se
 * transpose d'une forme à l'autre.
 * </summary>
 */
export interface ReglagesMatiere {
  /** Doux ou veiné. */
  type: TypeBruit;
  /** Fréquence horizontale. Haute + verticale basse = stries verticales. */
  fx: number;
  /** Fréquence verticale. Égale à fx et basse = nuages. */
  fy: number;
  /** Niveau de détail, 1 à 6. Chaque octave coûte un calcul de plus. */
  octaves: number;
  /** Tirage aléatoire : même réglage, autre dessin. */
  seed: number;
  /** Multiplie l'opacité du bruit. */
  densite: number;
  /** Décalage d'opacité : plus négatif = zones claires coupées, motif plus détaché. */
  coupe: number;
  /** Flou appliqué au bruit, en unités du dessin. 0 = net. */
  flou: number;
  /** Fusion du bruit sur le dégradé. */
  fusion: Fusion;
  /** Couleur du bruit (hex ou `var(--token)`). */
  teinte: string;
}

/** Nom d'un preset de matière livré par la bibliothèque. */
export type NomMatiere =
  | "stripes"
  | "cloud"
  | "soie"
  | "balayage"
  | "pluie"
  | "marbre"
  | "fumee"
  | "grain";

/**
 * <summary>
 * Matière demandée par une recette : un preset, éventuellement ajusté.
 * `{ preset: "stripes", fy: 0.01 }` = Stripes avec une fréquence verticale
 * différente. Sans preset, les réglages manquants prennent ceux de Stripes.
 * </summary>
 */
export type Matiere = NomMatiere | ({ preset?: NomMatiere } & Partial<ReglagesMatiere>);

/** Nom d'une forme de voile du catalogue. */
export type NomForme = "carres" | "biseau" | "galets" | "fuseau" | "ciel" | "bande";

/**
 * <summary>
 * Dégradé linéaire qui remplit le voile. Les couleurs acceptent hex ou
 * `var(--token)` : dans un site, passer les tokens de la DA.
 * </summary>
 */
export interface Degrade {
  /** 2 couleurs ou plus, réparties régulièrement. */
  couleurs: string[];
  /** Angle en degrés, 0 = de gauche à droite, 90 = de haut en bas. Par défaut -45 (bas-gauche vers haut-droite). */
  angle?: number;
}

/** Rendu complet : la forme, son dégradé, et la matière éventuelle. */
export interface Recette {
  forme: NomForme;
  degrade: Degrade;
  /** Absente = dégradé seul, sans aucun coût de calcul. */
  matiere?: Matiere;
}
