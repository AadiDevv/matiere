"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { resoudreBord, valeursBord } from "./bord";
import { idRecette } from "./rendu";
import { SvgVoile } from "./SvgVoile";
import type { Recette } from "./types";

/**
 * <summary>
 * Voile dont le bord s'anime. Le premier rendu (serveur compris) est l'état
 * de repos ; ensuite, l'animation écrit directement deux attributs du filtre
 * (`baseFrequency`, `scale`) : React ne refait aucun rendu, et rien ne tourne
 * entre deux animations ni hors écran.
 *
 * Les déclencheurs `survol` et `clic` écoutent l'élément **parent** du voile
 * (la carte ou la section qui le contient), le voile lui-même ignorant le
 * pointeur.
 * </summary>
 */
export function VoileAnime({ recette, className, style }: { recette: Recette; className?: string; style?: CSSProperties }) {
  const ref = useRef<SVGSVGElement>(null);
  const cle = idRecette(recette);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !recette.bord || !recette.animation) return;
    const bruit = svg.querySelector('[data-bord="bruit"]');
    const deplacement = svg.querySelector('[data-bord="deplacement"]');
    const parent = svg.parentElement;
    if (!bruit || !deplacement || !parent) return;

    const { reglages, etat: repos } = resoudreBord(recette.bord);
    const cible = repos > 0.5 ? 0 : 1;
    const duree = recette.animation.duree ?? 1200;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = repos;
    let raf = 0;
    const nettoyages: (() => void)[] = [];

    const poser = (v: number) => {
      p = v;
      const val = valeursBord(reglages, v);
      bruit.setAttribute("baseFrequency", val.baseFrequency);
      deplacement.setAttribute("scale", val.scale);
    };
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
    const ecouter = <K extends keyof HTMLElementEventMap>(cibleEv: HTMLElement | Window, ev: K, fn: () => void) => {
      cibleEv.addEventListener(ev, fn, { passive: true });
      nettoyages.push(() => cibleEv.removeEventListener(ev, fn));
    };

    switch (recette.animation.declencheur) {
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
