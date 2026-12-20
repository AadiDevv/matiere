# Feuille de route

Priorité : que Claude Code exploite Matière en autonomie dans les projets perso (choisir, tester, voir, proposer), sans réglage manuel.

| Étape | Statut |
| --- | --- |
| Bibliothèque : recette, presets, formes, `<Voile>`, `recetteEnSvg` | fait (v0.1) |
| Skill Claude `matiere` + boucle de vérification (planche d'aperçu) | fait (v0.1) |
| Enrichir les formes par rôle (depuis bg-forms et formes-svg) | à faire |
| Dégradés : radial, conique, stops non réguliers | à faire |
| Superposer des matières (couches) | fait (v0.4) |
| Bord déchiré (Texture de Figma) : presets éclats, aimant, érosion | fait (v0.2) |
| Animation du bord : survol, clic, apparition, défilement | fait (v0.2) |
| Dérive lente de la matière (nuages), en CSS | fait (v0.2) |
| Un seul champ `mouvement` (derive, scintille, bord, pousse) + ambiances (nuages, pluie, nuit, givre) | fait (v0.4) |
| Reflet qui balaie la vitre (givre du banc « Matières animées ») | à faire si besoin |
| Banc d'essai en ligne qui lit et écrit les recettes (fusion possible avec gradientframe) | à faire |

## Texture de bords (à intégrer)

Reprise de l'effet **Texture** de Figma : le bruit **déplace** les pixels de la forme (`feTurbulence` → `feDisplacementMap`) au lieu de la colorer. L'intérieur reste plein, seuls les bords se déchirent.
- Size X / Y (Figma) = `1 / baseFrequency` ; Radius = `scale` du déplacement ; Clip to shape = `feComposite operator="in"`.
- Animer Size ou Radius de 0 à N = la forme se disloque ; de N à 0 = elle se rassemble.
- Banc d'essai : https://claude.ai/artifact/1Q9ek4ELYatuz2XAyjD8xF

### Explosion — réglage validé par l'utilisateur (2026-12-20)

Un curseur `p` (0 → 1) pilote ensemble Size X = Size Y (taille × p), Radius (× p). Ajouts validés : **Cassure** (bruit découpé en paliers mélangés via `feComponentTransfer type="discrete"` → éclats rigides au lieu de flaque) et **Détail** (octaves).
Config préférée : forme carrés inclinés, taille max 18, étirement 1, radius max 140, poussée 0, cassure 10, détail 2.
Intégré en v0.2 : preset `eclats` (poussée non reprise, réglée à 0 par l'utilisateur). Voir `docs/mouvement.md`.
