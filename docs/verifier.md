# Voir un rendu

Un SVG de bruit ne se juge qu'à l'œil. La planche d'aperçu génère un fichier HTML autonome.

```bash
npm run apercu                                   # tous les presets + toutes les formes
npm run apercu -- '{"forme":"carres","degrade":{"couleurs":["#b010f0","#00c0ff"]},"matiere":"soie"}' essai.html
npm run apercu -- recettes.json essai.html       # un fichier : objet ou tableau de recettes
FOND="#0b0b0f" npm run apercu -- recettes.json   # sur fond sombre
```

Le fichier s'ouvre dans un navigateur. Il doit être servi en HTTP pour qu'un navigateur piloté puisse en faire une capture :

```bash
python3 -m http.server 4799 --bind 127.0.0.1    # dans le dossier du fichier
```

puis ouvrir `http://127.0.0.1:4799/essai.html`.

**Astuce** : mettre plusieurs variantes dans un tableau (même forme, seeds ou fréquences différentes) et comparer d'un coup d'œil.
