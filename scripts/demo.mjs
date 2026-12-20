// Construit la page de démo : node scripts/demo.mjs <dossier>
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const dossier = resolve(process.argv[2] ?? ".");
await build({ entryPoints: ["scripts/demo.tsx"], bundle: true, outfile: join(dossier, "demo.js"), jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, minify: true, logLevel: "warning" });
writeFileSync(join(dossier, "demo.html"), `<!doctype html><meta charset="utf-8"><title>Démo Matière</title><body style="margin:0;background:#f5f5f8"><div id="app"></div><script src="demo.js"></script>`);
console.log(join(dossier, "demo.html"));
