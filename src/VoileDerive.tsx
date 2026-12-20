import type { CSSProperties } from "react";
import { FORMES } from "./formes";
import { resoudreMatiere } from "./presets";
import { etapesFiltre, idRecette, recetteEnSvg } from "./rendu";
import { SvgVoile } from "./SvgVoile";
import type { Recette } from "./types";

/**
 * <summary>
 * Voile dont la matière dérive lentement (des nuages qui passent).
 *
 * Le bruit n'est jamais recalculé : il est dessiné une fois dans une bande
 * de deux tuiles identiques (`stitchTiles` les raccorde sans couture), que
 * le compositeur du navigateur fait glisser en CSS. Coût quasi nul, aucun
 * JavaScript, compatible Server Component.
 *
 * Structure : la forme en dégradé dans le flux (elle donne la taille), la
 * bande par-dessus en `mix-blend-mode` (la fusion de la matière), le tout
 * découpé à la silhouette par un `mask-image`.
 * </summary>
 */
export function VoileDerive({ recette, className, style }: { recette: Recette; className?: string; style?: CSSProperties }) {
  if (!recette.matiere) return null;
  const forme = FORMES[recette.forme];
  const m = resoudreMatiere(recette.matiere);
  const f = etapesFiltre(m);
  const id = idRecette(recette);
  const [vx, vy, vw, vh] = forme.viewBox.split(/\s+/).map(Number);
  const direction = recette.derive?.direction ?? "gauche";
  const vertical = direction === "haut" || direction === "bas";
  const duree = recette.derive?.duree ?? 120;

  // Silhouette pour le masque : la même forme, opaque (le dégradé porte déjà
  // l'opacité de chaque élément ; la garder ici l'appliquerait deux fois).
  const silhouette = recetteEnSvg({ forme: recette.forme, degrade: { couleurs: ["#000", "#000"] } }).replace(/ fill-opacity="[^"]*"/g, "");
  const masque = `url("data:image/svg+xml,${encodeURIComponent(silhouette)}")`;

  const tuile = (cle: number) => (
    <svg
      key={cle}
      viewBox={forme.viewBox}
      preserveAspectRatio="none"
      style={{ flex: "0 0 50%", width: vertical ? "100%" : undefined, height: vertical ? undefined : "100%", display: "block" }}
    >
      <filter id={`${id}-d${cle}`} filterUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh}>
        <feTurbulence {...f.turbulence} stitchTiles="stitch" result="n" />
        <feColorMatrix in="n" type="matrix" values={f.matrice} result="t" />
        {f.flou && <feGaussianBlur in="t" stdDeviation={f.flou} />}
      </filter>
      <rect x={vx} y={vy} width={vw} height={vh} filter={`url(#${id}-d${cle})`} />
    </svg>
  );

  return (
    <div
      aria-hidden
      className={className}
      style={{
        pointerEvents: "none",
        overflow: "hidden",
        isolation: "isolate",
        maskImage: masque,
        WebkitMaskImage: masque,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        ...style,
      }}
    >
      <style>{`@keyframes matiere-derive-x{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
@keyframes matiere-derive-y{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-50%,0)}}
@media (prefers-reduced-motion:reduce){.matiere-derive{animation:none!important}}`}</style>
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <SvgVoile recette={recette} sansMatiere style={{ display: "block", width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", mixBlendMode: m.fusion }}>
          <div
            className="matiere-derive"
            style={{
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              width: vertical ? "100%" : "200%",
              height: vertical ? "200%" : "100%",
              willChange: "transform",
              animation: `matiere-derive-${vertical ? "y" : "x"} ${duree}s linear infinite`,
              animationDirection: direction === "droite" || direction === "bas" ? "reverse" : "normal",
            }}
          >
            {tuile(0)}
            {tuile(1)}
          </div>
        </div>
      </div>
    </div>
  );
}
