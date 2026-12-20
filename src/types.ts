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
  /** Multiplie l'opacité du bruit. Négative : le motif apparaît là où le bruit est faible (lignes fines). */
  densite: number;
  /** Décalage d'opacité : plus négatif = zones claires coupées, motif plus détaché. */
  coupe: number;
  /** Flou appliqué au bruit, en unités du dessin. 0 = net. */
  flou: number;
  /** Fusion du bruit sur le dégradé. */
  fusion: Fusion;
  /** Couleur du bruit (hex ou `var(--token)`). */
  teinte: string;
  /** Halo flouté sous le motif, de cette couleur (hex) : lumière prise dans la matière (givre). */
  halo?: string;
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
  | "grain"
  | "aurore"
  | "satin"
  | "holo"
  | "topo"
  | "givre"
  | "encre"
  | "etoiles"
  | "velours"
  | "beton"
  | "buee";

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

/** Réglage du bord qui suit la progression de l'animation (multiplié par `etat`). */
export type ReglageAnime = "tailleX" | "tailleY" | "radius";

/**
 * <summary>
 * Réglages d'un bord : l'effet « Texture » de Figma. Le bruit déplace les
 * pixels de la forme au lieu de la colorer : l'intérieur reste plein, les
 * bords se déchirent. Les tailles sont en unités du dessin (~1500 de large).
 * </summary>
 */
export interface ReglagesBord {
  /** Taille des grains en X (Size X de Figma). Plus grand = morceaux plus gros. */
  tailleX: number;
  /** Taille des grains en Y. Égale à tailleX = morceaux ronds ; différente = étirés. */
  tailleY: number;
  /** Jusqu'où la matière part du bord (Radius de Figma). */
  radius: number;
  /** Nombre de paliers du bruit. 0 = déformation molle ; 6 à 12 = éclats nets qui partent d'un bloc. */
  cassure: number;
  /** Octaves du bruit, 1 à 4. 2 ou 3 donne des bords cassés plutôt que mous. */
  detail: number;
  seed: number;
  /** Garde la matière dans la silhouette (Clip to shape) : seul le bord se ronge. */
  clip: boolean;
  /** Réglages qui suivent la progression : à 0 la forme est nette, à 1 l'effet est complet. */
  anime: ReglageAnime[];
  /** Progression au repos (avant toute action) : 1 = dispersé, 0 = net. */
  repos: number;
}

/** Nom d'un preset de bord livré par la bibliothèque. */
export type NomBord = "eclats" | "aimant" | "erosion";

/**
 * <summary>
 * Bord demandé par une recette : un preset, éventuellement ajusté, et son
 * état figé `etat` (0 = net, 1 = effet complet) quand il n'est pas animé.
 * </summary>
 */
export type Bord = NomBord | ({ preset?: NomBord; etat?: number } & Partial<ReglagesBord>);

/** Ce qui lance un mouvement animé (`bord`, `pousse`). */
export type Declencheur = "survol" | "apparition" | "defilement" | "clic";

/**
 * <summary>
 * Le mouvement d'un voile : **un seul** par voile, choisi par `type`.
 *
 * En CSS pur (bruit calculé une fois, aucun JavaScript, Server Component) :
 * - `derive` : la matière glisse (nuages, pluie).
 * - `scintille` : deux tirages de la matière s'allument en alternance (étoiles).
 *
 * Par le moteur d'animation (composant client, attributs du filtre écrits directement) :
 * - `bord` : le bord déchiré va de son état de repos à l'état opposé (éclats, aimant, érosion).
 * - `pousse` : la matière apparaît, des points les plus marqués vers le reste (givre).
 *
 * Déclencheurs : `survol` / `clic` écoutent l'élément **parent** du voile ;
 * `apparition` joue une fois à l'entrée à l'écran ; `defilement` suit le scroll.
 * </summary>
 */
export type Mouvement =
  | {
      type: "derive";
      /** Sens. Par défaut `gauche`. */
      direction?: "gauche" | "droite" | "haut" | "bas";
      /** Secondes pour une traversée. Par défaut 120 (nuages) ; ~1.5 pour la pluie. */
      duree?: number;
      /** 2 = une seconde couche plus lente et plus pâle, pour la profondeur. Par défaut 1. */
      couches?: 1 | 2;
    }
  | {
      type: "scintille";
      /** Secondes d'un cycle allumé → éteint. Par défaut 3.2. */
      duree?: number;
    }
  | {
      type: "bord";
      declencheur: Declencheur;
      /** Millisecondes (ignoré par `defilement`). Par défaut 1200. */
      duree?: number;
    }
  | {
      type: "pousse";
      declencheur: Declencheur;
      /** Millisecondes (ignoré par `defilement`). Par défaut 4500. */
      duree?: number;
    };

/** Rendu complet : forme, dégradé, matière(s), bord et mouvement. */
export interface Recette {
  forme: NomForme;
  degrade: Degrade;
  /** Absente = dégradé seul, sans aucun coût. Tableau = couches superposées, la première en dessous. */
  matiere?: Matiere | Matiere[];
  /** Bord déchiré façon Texture de Figma. Figé, ou animé par `mouvement: { type: "bord" }`. */
  bord?: Bord;
  /** Le mouvement du voile, s'il en a un. */
  mouvement?: Mouvement;
  /** Bande de lumière qui balaie lentement la forme (vitre, glace, satin). CSS pur, indépendant du mouvement. */
  reflet?: Reflet;
}

/** Reflet : `true` pour les valeurs par défaut, ou ajusté. */
export type Reflet = true | {
  /** Secondes d'un aller du reflet. Par défaut 7. */
  duree?: number;
  /** Opacité du pic de lumière, 0 à 1. Par défaut 0.28. */
  intensite?: number;
};

/** Nom d'une ambiance : une recette complète prête à l'emploi. */
export type NomAmbiance = "nuages" | "pluie" | "nuit" | "givre";
