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
  | "beton";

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

/** Ce qui lance l'animation du bord. */
export type Declencheur = "survol" | "apparition" | "defilement" | "clic";

/**
 * <summary>
 * Animation du bord, de son état de repos vers l'état opposé.
 * - `survol` : au passage de la souris sur l'élément parent du voile (et au focus clavier), retour à la sortie.
 * - `apparition` : une seule fois, quand le voile entre à l'écran.
 * - `defilement` : la progression suit le scroll, du bas de l'écran jusqu'au milieu.
 * - `clic` : bascule à chaque clic sur l'élément parent.
 * </summary>
 */
export interface Animation {
  declencheur: Declencheur;
  /** Durée en millisecondes (sans effet pour `defilement`). Par défaut 1200. */
  duree?: number;
}

/**
 * <summary>
 * Dérive lente de la matière (nuages qui passent). Le bruit est calculé une
 * seule fois puis glissé par le compositeur du navigateur : quasi gratuit.
 * </summary>
 */
export interface Derive {
  /** Sens du mouvement. Par défaut `gauche`. */
  direction?: "gauche" | "droite" | "haut" | "bas";
  /** Secondes pour une traversée complète. Par défaut 120 : à peine perceptible, c'est voulu. */
  duree?: number;
}

/** Rendu complet : la forme, son dégradé, la matière et le bord éventuels. */
export interface Recette {
  forme: NomForme;
  degrade: Degrade;
  /** Absente = dégradé seul, sans aucun coût de calcul. */
  matiere?: Matiere;
  /** Bord déchiré façon Texture de Figma, figé ou animé. */
  bord?: Bord;
  /** Anime le bord. Sans effet sans `bord`. */
  animation?: Animation;
  /** Fait dériver la matière. Sans effet sans `matiere` ; ignoré si `bord` est présent. */
  derive?: Derive;
}
