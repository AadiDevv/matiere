/**
 * <summary>
 * Planche d'aperçu : écrit un fichier HTML autonome à ouvrir dans un
 * navigateur. C'est l'outil de vérification visuelle de Claude : il génère
 * la planche, l'ouvre, regarde la capture, ajuste la recette.
 *
 *   npm run apercu [sortie.html]                → tous les presets + toutes les formes
 *   npm run apercu -- recettes.json [sortie]    → les recettes d'un fichier (objet ou tableau)
 *   npm run apercu -- '{"forme":…}' [sortie]    → une recette en ligne
 *
 * Sortie par défaut : apercu.html dans le dossier courant.
 * </summary>
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { AMBIANCES, BORDS, FORMES, PRESETS, recetteEnSvg, type NomAmbiance, type NomBord, type NomForme, type NomMatiere, type Recette } from "../src/index.ts";

type Carte = { titre: string; recette: Recette };

function planche(): Carte[] {
  const presets = (Object.keys(PRESETS) as NomMatiere[]).map((k) => ({
    titre: `Matière · ${PRESETS[k].nom}`,
    recette: {
      forme: PRESETS[k].suggestion.forme as NomForme,
      degrade: { couleurs: PRESETS[k].suggestion.couleurs },
      matiere: k,
    },
  }));
  const formes = (Object.keys(FORMES) as NomForme[]).map((k) => ({
    titre: `Forme · ${FORMES[k].nom} (dégradé seul)`,
    recette: { forme: k, degrade: { couleurs: ["#b010f0", "#4830ff", "#00c0ff"] } },
  }));
  // Chaque bord à mi-course et à son état complet.
  const bords = (Object.keys(BORDS) as NomBord[]).flatMap((k) =>
    [0.5, 1].map((etat) => ({
      titre: `Bord · ${BORDS[k].nom} (${etat * 100} %)`,
      recette: { forme: "carres" as NomForme, degrade: { couleurs: ["#ff1f5a", "#b010f0"] }, bord: { preset: k, etat } },
    })),
  );
  // Ambiances, à leur état final (une ambiance `pousse` est montrée poussée).
  const ambiances = (Object.keys(AMBIANCES) as NomAmbiance[]).map((k) => ({ titre: `Ambiance · ${AMBIANCES[k].nom}`, recette: AMBIANCES[k].recette }));
  return [...presets, ...formes, ...bords, ...ambiances];
}

function lire(arg: string): Carte[] {
  const brut = existsSync(arg) ? readFileSync(arg, "utf8") : arg;
  const v = JSON.parse(brut);
  const liste: Recette[] = Array.isArray(v) ? v : [v];
  return liste.map((recette, i) => ({ titre: `Recette ${i + 1}`, recette }));
}

// Un argument en .html est la sortie : `npm run apercu -- planche.html` = planche complète vers ce fichier.
const args = process.argv.slice(2);
const sortie = args.find((a) => a.endsWith(".html")) ?? "apercu.html";
const arg = args.find((a) => !a.endsWith(".html"));
const cartes = arg ? lire(arg) : planche();
const fond = process.env.FOND ?? "#ffffff";

const html = `<!doctype html><meta charset="utf-8"><title>Aperçu Matière</title>
<style>
body{margin:0;padding:24px;background:#f5f5f8;font:13px system-ui,sans-serif;color:#17161f}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}
figure{margin:0;background:${fond};border:1px solid #e2e1ea;border-radius:12px;overflow:hidden}
.v{aspect-ratio:4/3;display:grid;place-items:center;padding:12px}.v svg{width:100%;height:100%}
figcaption{padding:8px 12px;border-top:1px solid #e2e1ea}
pre{margin:4px 0 0;font-size:11px;white-space:pre-wrap;color:#6c6b7a}
</style>
<div class="g">${cartes
  .map((c) => `<figure><div class="v">${recetteEnSvg(c.recette)}</div><figcaption>${c.titre}<pre>${JSON.stringify(c.recette)}</pre></figcaption></figure>`)
  .join("")}</div>`;

writeFileSync(sortie, html);
console.log(resolve(sortie));
