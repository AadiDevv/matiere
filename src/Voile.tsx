import type { CSSProperties } from "react";
import { SvgVoile } from "./SvgVoile";
import { VoileAnime } from "./VoileAnime";
import { VoileDerive } from "./VoileDerive";
import type { Recette } from "./types";

/**
 * <summary>
 * Pose un voile décoratif : une forme remplie d'un dégradé, avec ou sans
 * matière de bruit, avec ou sans bord déchiré.
 *
 * - Statique (cas général) : un `<svg>` sans hook, en Server Component.
 * - `bord` + `animation` : composant client qui anime le bord.
 * - `matiere` + `derive` : la matière glisse lentement, en CSS pur.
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
 *
 * @example Éclats qui se rassemblent quand la section entre à l'écran
 * <Voile forme="carres" degrade={…} bord="eclats" animation={{ declencheur: "apparition" }} className="…" />
 */
export function Voile({
  className,
  style,
  ...recette
}: Recette & { className?: string; style?: CSSProperties }) {
  if (recette.bord && recette.animation) return <VoileAnime recette={recette} className={className} style={style} />;
  if (recette.matiere && recette.derive && !recette.bord) return <VoileDerive recette={recette} className={className} style={style} />;
  return <SvgVoile recette={recette} className={className} style={style} />;
}
