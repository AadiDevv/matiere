"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { resoudreBord, valeursBord } from "./bord";
import { coupePousse, resoudreMatieres } from "./presets";
import { idRecette, matriceMatiere } from "./rendu";
import { SvgVoile } from "./SvgVoile";
import type { Recette } from "./types";

/**
 * <summary>
 * Voile animé par le moteur JavaScript : mouvements `bord` et `pousse`.
 *
 * Le premier rendu (serveur compris) est l'état de repos. Ensuite, chaque
 * image écrit directement quelques attributs du filtre (`baseFrequency` et
 * `scale` du bord, ou la matrice des matières) : React ne refait aucun rendu,
 * et rien ne tourne entre deux animations ni hors écran.
 *
 * `survol` et `clic` écoutent l'élément **parent** du voile (la carte ou la
 * section qui le contient), le voile lui-même ignorant le pointeur.
 * </summary>
 */
export function VoileAnime({ recette, className, style }: { recette: Recette; className?: string; style?: CSSProperties }) {
  const ref = useRef<SVGSVGElement>(null);
  const cle = idRecette(recette);

  useEffect(() => {
    const svg = ref.current;
    const mvt = recette.mouvement;
    // Le parent qui écoute : celui du voile, ou celui de son enveloppe de reflet.
    const parent = (svg?.closest("[data-voile]") ?? svg)?.parentElement;
    if (!svg || !parent || !mvt || (mvt.type !== "bord" && mvt.type !== "pousse")) return;

    // Ce que « poser la progression p » veut dire pour ce mouvement.
    let poserBrut: (p: number) => void;
    let repos: number;
    let duree: number;
    if (mvt.type === "bord") {
      if (!recette.bord) return;
      const bruit = svg.querySelector('[data-bord="bruit"]');
      const deplacement = svg.querySelector('[data-bord="deplacement"]');
      if (!bruit || !deplacement) return;
      const { reglages, etat } = resoudreBord(recette.bord);
      repos = etat;
      duree = mvt.duree ?? 1200;
      poserBrut = (p) => {
        const v = valeursBord(reglages, p);
        bruit.setAttribute("baseFrequency", v.baseFrequency);
        deplacement.setAttribute("scale", v.scale);
      };
    } else {
      const couches = resoudreMatieres(recette.matiere);
      const matrices = couches.map((_, i) => svg.querySelector(`[data-matiere="${i}"]`));
      if (!couches.length || matrices.some((m) => !m)) return;
      repos = 0;
      duree = mvt.duree ?? 4500;
      poserBrut = (p) => couches.forEach((m, i) => matrices[i]!.setAttribute("values", matriceMatiere(m, coupePousse(m, p))));
    }

    const cible = repos > 0.5 ? 0 : 1;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = repos;
    let raf = 0;
    const nettoyages: (() => void)[] = [];
    const poser = (v: number) => { p = v; poserBrut(v); };

    const aller = (vers: number) => {
      cancelAnimationFrame(raf);
      if (reduit) return poser(vers);
      const de = p;
      const t0 = performance.now();
      const pas = (t: number) => {
        const k = Math.min(1, (t - t0) / duree);
        poser(de + (vers - de) * (1 - (1 - k) ** 3));
        if (k < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    };
    const ecouter = (cibleEv: HTMLElement, ev: keyof HTMLElementEventMap, fn: () => void) => {
      cibleEv.addEventListener(ev, fn, { passive: true });
      nettoyages.push(() => cibleEv.removeEventListener(ev, fn));
    };

    switch (mvt.declencheur) {
      case "survol":
        ecouter(parent, "pointerenter", () => aller(cible));
        ecouter(parent, "pointerleave", () => aller(repos));
        ecouter(parent, "focusin", () => aller(cible));
        ecouter(parent, "focusout", () => aller(repos));
        break;
      case "clic":
        ecouter(parent, "click", () => aller(Math.abs(p - cible) < 0.5 ? repos : cible));
        break;
      case "apparition": {
        if (reduit) { poser(cible); break; }
        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) { aller(cible); io.disconnect(); }
        }, { threshold: 0.25 });
        io.observe(svg);
        nettoyages.push(() => io.disconnect());
        break;
      }
      case "defilement": {
        if (reduit) { poser(cible); break; }
        // Progression en position de scroll : 0 quand le haut du voile entre par le bas de l'écran
        // (ou en haut de page s'il est visible dès l'arrivée), 1 quand son milieu atteint le milieu
        // de l'écran. Au moins une demi-hauteur d'écran de course, et jamais au-delà du bas de page.
        const suivre = () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            const r = svg.getBoundingClientRect();
            const vh = innerHeight;
            const haut = r.top + scrollY;
            const debut = Math.max(0, haut - vh);
            const max = document.documentElement.scrollHeight - vh;
            const fin = Math.min(max, Math.max(haut + r.height / 2 - vh / 2, debut + vh / 2));
            const k = fin > debut ? Math.min(1, Math.max(0, (scrollY - debut) / (fin - debut))) : 1;
            poser(repos + (cible - repos) * k);
          });
        };
        // N'écoute le scroll que quand le voile est à l'écran.
        let actif = false;
        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting && !actif) { window.addEventListener("scroll", suivre, { passive: true }); actif = true; suivre(); }
          if (!e.isIntersecting && actif) { window.removeEventListener("scroll", suivre); actif = false; }
        });
        io.observe(svg);
        nettoyages.push(() => { io.disconnect(); window.removeEventListener("scroll", suivre); });
        break;
      }
    }
    return () => {
      cancelAnimationFrame(raf);
      nettoyages.forEach((f) => f());
    };
    // `cle` résume toute la recette : on ne relance que si elle change vraiment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  return <SvgVoile recette={recette} className={className} style={style} refSvg={ref} />;
}
