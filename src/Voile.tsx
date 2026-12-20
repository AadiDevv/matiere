import type { CSSProperties } from "react";
import { AMBIANCES } from "./ambiances";
import { AvecReflet } from "./Reflet";
import { SvgVoile } from "./SvgVoile";
import { VoileAnime } from "./VoileAnime";
import { VoileCalque } from "./VoileCalque";
import type { NomAmbiance, Recette } from "./types";

type Placement = { className?: string; style?: CSSProperties };

/** Une recette complète, ou une ambiance dont on remplace certains champs. */
export type PropsVoile = (Recette | (Partial<Recette> & { ambiance: NomAmbiance })) & Placement;

/**
 * <summary>
 * Pose un voile décoratif : une forme remplie d'un dégradé, avec ou sans
 * matière, bord déchiré et mouvement. Un seul composant ; le `mouvement`
 * choisit le moteur :
 * - aucun : `<svg>` statique, Server Component ;
 * - `derive`, `scintille` : calque CSS, Server Component, aucun JavaScript ;
 * - `bord`, `pousse` : composant client, premier rendu fait côté serveur.
 * `reflet` ajoute par-dessus une bande de lumière qui balaie la forme (CSS).
 *
 * Le voile est décoratif (`aria-hidden`, pas d'événements pointeur). Le
 * placement se fait par `className` ou `style`.
 * </summary>
 *
 * @example
 * <Voile forme="carres" degrade={{ couleurs: ["var(--color-accent)", "var(--color-bg-secondary)"] }} matiere="stripes" className="…" />
 * <Voile ambiance="pluie" degrade={{ couleurs: ["var(--bg-1)", "var(--bg-2)"] }} className="…" />
 * <Voile forme="carres" degrade={…} bord="eclats" mouvement={{ type: "bord", declencheur: "apparition" }} className="…" />
 */
export function Voile({ className, style, ...props }: PropsVoile) {
  const recette = resoudre(props);
  if (!recette.reflet) return <Rendu recette={recette} className={className} style={style} />;
  // Avec reflet : l'enveloppe reçoit le placement, le voile la remplit.
  return (
    <AvecReflet forme={recette.forme} reflet={recette.reflet} className={className} style={style}>
      <Rendu recette={recette} style={{ display: "block", width: "100%", height: "100%" }} />
    </AvecReflet>
  );
}

/** Le moteur selon le type de mouvement. */
function Rendu({ recette, className, style }: { recette: Recette } & Placement) {
  const type = recette.mouvement?.type;
  if (type === "bord" || type === "pousse") return <VoileAnime recette={recette} className={className} style={style} />;
  if ((type === "derive" || type === "scintille") && recette.matiere) return <VoileCalque recette={recette} className={className} style={style} />;
  return <SvgVoile recette={recette} className={className} style={style} />;
}

/** Ambiance + champs passés → recette complète. Un mouvement `bord` sans bord prend `eclats`. */
function resoudre(props: Recette | (Partial<Recette> & { ambiance: NomAmbiance })): Recette {
  const { ambiance, ...champs } = props as Partial<Recette> & { ambiance?: NomAmbiance };
  const recette = { ...(ambiance ? AMBIANCES[ambiance].recette : {}), ...champs } as Recette;
  if (recette.mouvement?.type === "bord" && !recette.bord) recette.bord = "eclats";
  return recette;
}
