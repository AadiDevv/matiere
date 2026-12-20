import type { NomForme } from "./types";

/**
 * <summary>
 * Catalogue des voiles. Toutes les géométries sont ramenées à environ 1500
 * unités de large pour qu'un réglage de bruit garde le même aspect d'une
 * forme à l'autre. Origine : `personal-dev-library/patterns/bg-forms` et la
 * scène gradientframe du portfolio.
 *
 * Chaque forme est une liste d'éléments SVG simples (pas de chaîne HTML) :
 * le composant les rend tels quels, côté serveur comme côté client.
 * </summary>
 */
export type Element =
  | { el: "rect"; x?: number; y?: number; width: number; height: number; rx?: number; transform?: string; opacite?: number }
  | { el: "ellipse"; cx: number; cy: number; rx: number; ry: number; transform?: string; opacite?: number }
  | { el: "path"; d: string; transform?: string; opacite?: number };

export interface Forme {
  nom: string;
  /** Rôle de la forme dans une page : quand la choisir. */
  usage: string;
  viewBox: string;
  /** Zone de calcul du filtre [x, y, largeur, hauteur]. Le bruit n'est calculé que là : la garder serrée. */
  zone: [number, number, number, number];
  /**
   * Cadrage dans le conteneur (`preserveAspectRatio`). `none` : s'étire (fondus).
   * `xMidYMid slice` : remplit et rogne (grands fonds). Absent : forme entière.
   */
  ratio?: "none" | "xMidYMid slice";
  /**
   * Rotation du repère du filtre. Les stries d'une matière suivent les axes du
   * repère où le filtre est posé : pour des stries de biais, on tourne le repère.
   */
  rotation?: string;
  elements: Element[];
}

export const FORMES: Record<NomForme, Forme> = {
  carres: {
    nom: "Carrés inclinés",
    usage: "Fond de lecture derrière un visuel ou un titre, posé de biais et coupé par le bord.",
    viewBox: "140 119.2 1507 1148.1",
    zone: [-300, -300, 2300, 2000],
    elements: [
      { el: "rect", x: 140.004, y: 400.627, width: 666.018, height: 695.182, rx: 40, transform: "rotate(-25 140.004 400.627)", opacite: 0.45 },
      { el: "rect", x: 640.513, y: 541.948, width: 737.35, height: 800.38, rx: 40, transform: "rotate(-25 640.513 541.948)", opacite: 0.4 },
      { el: "rect", x: 363.116, y: 510.48, width: 769.901, height: 757.619, rx: 40, transform: "rotate(-25 363.116 510.48)", opacite: 0.7 },
    ],
  },
  biseau: {
    nom: "Biseau",
    usage: "Casse un aplat derrière un bloc de texte, en débord d'un côté de la section.",
    viewBox: "0 0 1533 1150",
    zone: [-200, -200, 1933, 1550],
    elements: [
      {
        el: "path",
        transform: "translate(1533 0) rotate(90) scale(1.28)",
        d: "M484.516 371.677C554.02 497.526 469.214 842.888 413.141 891.703C357.067 940.518 263.698 535.508 194.193 409.658C124.689 283.809 -44.8956 54.3086 11.1782 5.49364C67.252 -43.3213 415.012 245.828 484.516 371.677Z",
      },
    ],
  },
  galets: {
    nom: "Galets",
    usage: "Point focal doux derrière un chiffre, un portrait ou un objet.",
    viewBox: "0 0 1500 1000",
    zone: [-200, -200, 1900, 1400],
    elements: [
      { el: "ellipse", cx: 560, cy: 520, rx: 440, ry: 330, transform: "rotate(-14 560 520)", opacite: 0.7 },
      { el: "ellipse", cx: 1040, cy: 440, rx: 360, ry: 280, transform: "rotate(18 1040 440)", opacite: 0.45 },
    ],
  },
  fuseau: {
    nom: "Fuseau",
    usage: "Raccord courbe entre deux sections ou entre un fond et la page.",
    viewBox: "0 1250 1500 480",
    zone: [0, 1250, 1500, 480],
    ratio: "none",
    elements: [
      {
        el: "path",
        transform: "scale(1.668 1)",
        d: "M900.358 1618.02C558.782 1693.6 -835.711 1751.01 -916.986 1572.58C-998.261 1394.15 -192.575 1386.08 149 1310.5C490.576 1234.92 1353.1 1080.77 1434.38 1259.2C1515.65 1437.62 1241.93 1542.44 900.358 1618.02Z",
      },
    ],
  },
  ciel: {
    nom: "Aplat (ciel)",
    usage: "Grand fond rectangulaire : en-tête, ciel. Remplit son conteneur. À masquer en fondu vers la page.",
    viewBox: "0 0 1500 940",
    zone: [0, 0, 1500, 940],
    ratio: "xMidYMid slice",
    elements: [{ el: "rect", width: 1500, height: 940 }],
  },
  bande: {
    nom: "Bande inclinée",
    usage: "Bandeau pleine largeur dont la matière part de biais (-22°) : clôture de page, transition.",
    viewBox: "0 0 1500 933",
    zone: [-500, -500, 2500, 1933],
    ratio: "xMidYMid slice",
    rotation: "rotate(-22 750 467)",
    elements: [{ el: "rect", x: -500, y: -500, width: 2500, height: 1933 }],
  },
};
