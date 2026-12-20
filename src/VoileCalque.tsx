import { createElement, type CSSProperties } from "react";
import { FORMES } from "./formes";
import { resoudreMatieres } from "./presets";
import { idRecette, primitivesCalque, recetteEnSvg, type Primitive } from "./rendu";
import { SvgVoile } from "./SvgVoile";
import type { Recette } from "./types";

/**
 * <summary>
 * Voile dont la matière bouge en CSS pur : mouvements `derive` et `scintille`.
 *
 * Le bruit n'est jamais recalculé : il est dessiné une fois dans un calque à
 * part, que le compositeur du navigateur fait glisser (`transform`) ou fondre
 * (`opacity`). Coût quasi nul, aucun JavaScript, compatible Server Component.
 *
 * Structure : la forme en dégradé dans le flux (elle donne la taille), le
 * calque de bruit par-dessus en `mix-blend-mode` (fusion de la première
 * couche), le tout découpé à la silhouette par un `mask-image`.
 * </summary>
 */
export function VoileCalque({ recette, className, style }: { recette: Recette; className?: string; style?: CSSProperties }) {
  const mvt = recette.mouvement;
  const couches = resoudreMatieres(recette.matiere);
  if (!couches.length || !mvt || (mvt.type !== "derive" && mvt.type !== "scintille")) return null;
  const forme = FORMES[recette.forme];
  const id = idRecette(recette);
  const [vx, vy, vw, vh] = forme.viewBox.split(/\s+/).map(Number);

  // Silhouette pour le masque : la même forme, opaque (le dégradé porte déjà
  // l'opacité de chaque élément ; la garder ici l'appliquerait deux fois).
  const silhouette = recetteEnSvg({ forme: recette.forme, degrade: { couleurs: ["#000", "#000"] } }).replace(/ fill-opacity="[^"]*"/g, "");
  const masque = `url("data:image/svg+xml,${encodeURIComponent(silhouette)}")`;

  /** Une tuile de bruit couvrant tout le viewBox. `decalage` change le tirage. */
  const tuile = (cle: string, decalage: number, styleTuile: CSSProperties) => (
    <svg key={cle} viewBox={forme.viewBox} preserveAspectRatio="none" style={{ display: "block", ...styleTuile }}>
      <filter id={`${id}-${cle}`} filterUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh}>
        {primitivesCalque(couches, decalage).map(enJsx)}
      </filter>
      <rect x={vx} y={vy} width={vw} height={vh} filter={`url(#${id}-${cle})`} />
    </svg>
  );

  let calque;
  if (mvt.type === "derive") {
    const direction = mvt.direction ?? "gauche";
    const vertical = direction === "haut" || direction === "bas";
    const duree = mvt.duree ?? 120;
    const tuileStyle: CSSProperties = { flex: "0 0 50%", width: vertical ? "100%" : undefined, height: vertical ? undefined : "100%" };
    // Une bande de deux tuiles identiques glisse d'une tuile : la boucle est sans couture.
    const bande = (cle: string, decalage: number, facteur: number, opacite: number) => (
      <div
        key={cle}
        className="matiere-mouvement"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          width: vertical ? "100%" : "200%",
          height: vertical ? "200%" : "100%",
          opacity: opacite,
          willChange: "transform",
          animation: `matiere-derive-${vertical ? "y" : "x"} ${duree * facteur}s linear infinite`,
          animationDirection: direction === "droite" || direction === "bas" ? "reverse" : "normal",
        }}
      >
        {tuile(`${cle}a`, decalage, tuileStyle)}
        {tuile(`${cle}b`, decalage, tuileStyle)}
      </div>
    );
    // 2 couches : la seconde, autre tirage, plus lente et plus pâle (profondeur).
    calque = [bande("d1", 0, 1, 1), ...(mvt.couches === 2 ? [bande("d2", 11, 1.6, 0.55)] : [])];
  } else {
    const duree = mvt.duree ?? 3.2;
    const fondu = (cle: string, decalage: number, retard: number) => (
      <div
        key={cle}
        className="matiere-mouvement"
        style={{ position: "absolute", inset: 0, animation: `matiere-scintille ${duree}s ease-in-out ${retard}s infinite alternate` }}
      >
        {tuile(cle, decalage, { width: "100%", height: "100%" })}
      </div>
    );
    // Deux tirages qui s'allument en alternance : chaque point scintille.
    calque = [fondu("s1", 0, 0), fondu("s2", 37, -duree / 2)];
  }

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
@keyframes matiere-scintille{from{opacity:1}to{opacity:.15}}
@media (prefers-reduced-motion:reduce){.matiere-mouvement{animation:none!important}}`}</style>
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <SvgVoile recette={recette} sansMatiere style={{ display: "block", width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", mixBlendMode: couches[0].fusion }}>{calque}</div>
      </div>
    </div>
  );
}

function enJsx(p: Primitive, i: number): ReturnType<typeof createElement> {
  return createElement(p.el, { key: i, ...p.attrs }, p.enfants?.map(enJsx));
}
