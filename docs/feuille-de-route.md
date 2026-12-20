# Feuille de route

Priorité : que Claude Code exploite Matière en autonomie dans les projets perso (choisir, tester, voir, proposer), sans réglage manuel.

| Étape | Statut |
| --- | --- |
| Bibliothèque : recette, presets, formes, `<Voile>`, `recetteEnSvg` | fait (v0.1) |
| Skill Claude `matiere` + boucle de vérification (planche d'aperçu) | fait (v0.1) |
| Enrichir les formes par rôle (depuis bg-forms et formes-svg) | à faire |
| Dégradés : radial, conique, stops non réguliers | à faire |
| Superposer deux matières (ex. Cloud + Stripes) | à faire |
| Animation : réglages qui varient selon une action (survol, scroll, clic) | à faire |
| Banc d'essai en ligne qui lit et écrit les recettes (fusion possible avec gradientframe) | à faire |

## Texture de bords (à intégrer)

Reprise de l'effet **Texture** de Figma : le bruit **déplace** les pixels de la forme (`feTurbulence` → `feDisplacementMap`) au lieu de la colorer. L'intérieur reste plein, seuls les bords se déchirent.
- Size X / Y (Figma) = `1 / baseFrequency` ; Radius = `scale` du déplacement ; Clip to shape = `feComposite operator="in"`.
- Animer Size ou Radius de 0 à N = la forme se disloque ; de N à 0 = elle se rassemble.
- Banc d'essai : https://claude.ai/artifact/1Q9ek4ELYatuz2XAyjD8xF
