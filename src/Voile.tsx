import type { CSSProperties } from "react";
import { FORMES, type Element } from "./formes";
import { resoudreMatiere } from "./presets";
import { axeDegrade, etapesFiltre, idRecette, stopsDegrade } from "./rendu";
import type { Recette } from "./types";

/**
 * <summary>
 * Pose un voile décoratif : une forme remplie d'un dégradé, avec ou sans
 * matière de bruit. Aucun hook : fonctionne en Server Component.
 *
 * Le voile est purement décoratif (`aria-hidden`, pas d'événements
 * pointeur). Le placement (position, taille, débord, opacité) se fait par
 * `className` ou `style`, comme n'importe quel élément.
 * </summary>
 *
 * @example
 * <Voile
 *   forme="carres"
 *   degrade={{ couleurs: ["var(--color-accent)", "var(--color-bg-secondary)"] }}
 *   matiere="stripes"
 *   className="absolute -right-24 top-40 w-[46rem]"
 * />
 */
export function Voile({
  className,
  style,
  ...recette
}: Recette & { className?: string; style?: CSSProperties }) {
  const forme = FORMES[recette.forme];
  const id = idRecette(recette);
  const ax = axeDegrade(recette.degrade);
  const filtre = recette.matiere ? etapesFiltre(resoudreMatiere(recette.matiere)) : null;
  const [zx, zy, zw, zh] = forme.zone;

  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={forme.viewBox}
      preserveAspectRatio={forme.ratio}
      className={className}
      style={{ pointerEvents: "none", ...style }}
    >
      <defs>
        <linearGradient id={`${id}-g`} {...ax}>
          {stopsDegrade(recette.degrade).map((s) => (
            <stop key={s.offset} offset={s.offset} style={{ stopColor: s.couleur }} />
          ))}
        </linearGradient>
        {filtre && (
          <filter id={`${id}-f`} filterUnits="userSpaceOnUse" x={zx} y={zy} width={zw} height={zh}>
            <feTurbulence {...filtre.turbulence} result="n" />
            <feColorMatrix in="n" type="matrix" values={filtre.matrice} result="t" />
            {filtre.flou && <feGaussianBlur in="t" stdDeviation={filtre.flou} result="t" />}
            <feBlend in="t" in2="SourceGraphic" mode={filtre.fusion} result="m" />
            <feComposite in="m" in2="SourceGraphic" operator="in" />
          </filter>
        )}
      </defs>
      <g transform={forme.rotation}>
        <g fill={`url(#${id}-g)`} filter={filtre ? `url(#${id}-f)` : undefined}>
          {forme.elements.map((e, i) => (
            <ElementSvg key={i} e={e} />
          ))}
        </g>
      </g>
    </svg>
  );
}

function ElementSvg({ e }: { e: Element }) {
  const commun = { transform: e.transform, fillOpacity: e.opacite };
  if (e.el === "rect") return <rect x={e.x} y={e.y} width={e.width} height={e.height} rx={e.rx} {...commun} />;
  if (e.el === "ellipse") return <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} {...commun} />;
  return <path d={e.d} {...commun} />;
}
