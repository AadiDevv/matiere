import { createElement, type CSSProperties, type Ref } from "react";
import { FORMES, type Element } from "./formes";
import { axeDegrade, filtreRecette, idRecette, stopsDegrade, type Primitive } from "./rendu";
import type { Recette } from "./types";

export interface PropsSvg {
  recette: Recette;
  className?: string;
  style?: CSSProperties;
  /** Sans la matière : utilisé par les mouvements CSS, où la matière vit dans un calque à part. */
  sansMatiere?: boolean;
  /** Accès au `<svg>` pour l'animation (prop ordinaire : marche en React 18 comme 19). */
  refSvg?: Ref<SVGSVGElement>;
}

/**
 * <summary>
 * Le SVG d'une recette, sans hook ni état : rendu identique côté serveur et
 * client. `Voile`, `VoileAnime` et `VoileCalque` le partagent.
 * </summary>
 */
export function SvgVoile({ recette, className, style, sansMatiere, refSvg }: PropsSvg) {
  const forme = FORMES[recette.forme];
  const id = idRecette(recette);
  const filtre = filtreRecette(recette, `${id}-f`, { sansMatiere });

  return (
    <svg
      ref={refSvg}
      aria-hidden
      focusable="false"
      viewBox={forme.viewBox}
      preserveAspectRatio={forme.ratio}
      className={className}
      // Avec un bord, les éclats sortent de la boîte : on les laisse déborder.
      style={{ pointerEvents: "none", overflow: recette.bord ? "visible" : undefined, ...style }}
    >
      <defs>
        <linearGradient id={`${id}-g`} {...axeDegrade(recette.degrade)}>
          {stopsDegrade(recette.degrade).map((s) => (
            <stop key={s.offset} offset={s.offset} style={{ stopColor: s.couleur }} />
          ))}
        </linearGradient>
        {filtre && (
          <filter
            id={filtre.id}
            filterUnits="userSpaceOnUse"
            x={filtre.zone[0]}
            y={filtre.zone[1]}
            width={filtre.zone[2]}
            height={filtre.zone[3]}
          >
            {filtre.primitives.map(enJsx)}
          </filter>
        )}
      </defs>
      <g transform={forme.rotation}>
        <g fill={`url(#${id}-g)`} filter={filtre ? `url(#${filtre.id})` : undefined}>
          {forme.elements.map((e, i) => (
            <ElementSvg key={i} e={e} />
          ))}
        </g>
      </g>
    </svg>
  );
}

function enJsx(p: Primitive, i: number): ReturnType<typeof createElement> {
  return createElement(p.el, { key: i, ...p.attrs }, p.enfants?.map(enJsx));
}

function ElementSvg({ e }: { e: Element }) {
  const commun = { transform: e.transform, fillOpacity: e.opacite };
  if (e.el === "rect") return <rect x={e.x} y={e.y} width={e.width} height={e.height} rx={e.rx} {...commun} />;
  if (e.el === "ellipse") return <ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} {...commun} />;
  return <path d={e.d} {...commun} />;
}
