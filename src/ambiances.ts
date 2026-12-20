import type { NomAmbiance, Recette } from "./types";

/**
 * <summary>
 * Ambiances : des recettes complètes, prêtes à l'emploi (forme, couleurs,
 * matière, mouvement). `<Voile ambiance="pluie" />` suffit ; tout champ passé
 * en plus remplace celui de l'ambiance (dans un site : les couleurs de la DA).
 * Réglées sur le banc « Matières animées ».
 * </summary>
 */
export const AMBIANCES: Record<NomAmbiance, { nom: string; usage: string; recette: Recette }> = {
  nuages: {
    nom: "Nuages",
    usage: "Ciel nuageux qui passe très lentement. Grand fond d'en-tête.",
    recette: {
      forme: "ciel",
      degrade: { couleurs: ["#7d8ef0", "#c3ccf2", "#e6eaf6"], angle: 135 },
      matiere: "cloud",
      mouvement: { type: "derive", direction: "gauche", duree: 120 },
    },
  },
  pluie: {
    nom: "Pluie",
    usage: "Gouttes allongées qui tombent, deux couches pour la profondeur. Fond sombre.",
    recette: {
      forme: "ciel",
      degrade: { couleurs: ["#0b1530", "#1e3a8a"], angle: 70 },
      matiere: { preset: "pluie", fx: 0.9, fy: 0.005, seed: 7, densite: 1.5, coupe: -0.62 },
      mouvement: { type: "derive", direction: "bas", duree: 1.4, couches: 2 },
    },
  },
  nuit: {
    nom: "Nuit étoilée",
    usage: "Étoiles qui scintillent sur un fond sombre.",
    recette: {
      forme: "ciel",
      degrade: { couleurs: ["#0b0a1f", "#1e1b4b", "#312e81"], angle: 70 },
      matiere: "etoiles",
      mouvement: { type: "scintille", duree: 3.2 },
    },
  },
  givre: {
    nom: "Givre",
    usage: "Buée puis fissures de glace avec halo bleuté, qui poussent à l'apparition ; un reflet balaie la vitre.",
    recette: {
      forme: "ciel",
      degrade: { couleurs: ["#d6ecf7", "#3c6e9e"], angle: 70 },
      matiere: ["buee", { preset: "givre", halo: "#9ee0ff", coupe: 1.55 }],
      mouvement: { type: "pousse", declencheur: "apparition", duree: 4500 },
      reflet: true,
    },
  },
};
