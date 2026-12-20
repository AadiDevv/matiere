import type { CSSProperties, ReactNode } from "react";
import { masqueForme } from "./rendu";
import type { NomForme, Reflet as ReglageReflet } from "./types";

/**
 * <summary>
 * Enveloppe un voile d'une bande de lumière en diagonale qui balaie la forme
 * (aller-retour lent), découpée à la silhouette. CSS pur : `transform` animé
 * par le compositeur, aucun recalcul du bruit, Server Component.
 *
 * L'enveloppe reçoit le placement (`className`, `style`) ; le voile la
 * remplit. Elle porte `data-voile` : le moteur d'animation remonte d'un cran
 * pour que `survol` et `clic` écoutent toujours le parent du voile.
 * </summary>
 */
export function AvecReflet({ forme, reflet, className, style, children }: {
  forme: NomForme;
  reflet: ReglageReflet;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const duree = reflet === true ? 7 : (reflet.duree ?? 7);
  const pic = reflet === true ? 0.28 : (reflet.intensite ?? 0.28);
  const masque = masqueForme(forme);
  return (
    // Pas de `position` sur l'enveloppe : elle vient de `className` (souvent `absolute`), un style
    // inline l'écraserait. Le repère des calques est un div intérieur.
    <div data-voile="" aria-hidden className={className} style={{ pointerEvents: "none", ...style }}>
      <style>{`@keyframes matiere-reflet{from{transform:translateX(-35%)}to{transform:translateX(35%)}}
@media (prefers-reduced-motion:reduce){.matiere-reflet{animation:none!important}}`}</style>
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {children}
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            maskImage: masque,
            WebkitMaskImage: masque,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
          }}
        >
          <div
            className="matiere-reflet"
            style={{
              position: "absolute",
              inset: "-20%",
              background: `linear-gradient(115deg, transparent 38%, rgb(255 255 255 / ${pic}) 47%, rgb(255 255 255 / ${pic * 0.22}) 52%, transparent 60%)`,
              mixBlendMode: "soft-light",
              animation: `matiere-reflet ${duree}s ease-in-out infinite alternate`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
