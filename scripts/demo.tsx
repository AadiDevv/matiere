/**
 * <summary>
 * Page de démo des mouvements, dans un vrai React. Sert à vérifier un rendu
 * ou une animation sans site :
 *   npm run demo -- <dossier>   → <dossier>/demo.html + demo.js, à servir en http.
 * </summary>
 */
import { createRoot } from "react-dom/client";
import { Voile } from "../src/index.ts";

const carte: React.CSSProperties = { position: "relative", height: 360, border: "1px solid #e2e1ea", borderRadius: 16, background: "#fff", display: "grid", placeItems: "center", cursor: "pointer" };
const plein: React.CSSProperties = { ...carte, display: "block", overflow: "hidden" };
const voile: React.CSSProperties = { width: "70%" };
const remplit: React.CSSProperties = { width: "100%", height: "100%" };
const rose = { couleurs: ["#ff1f5a", "#b010f0"] };

function Demo() {
  return (
    <div style={{ display: "grid", gap: 24, padding: 32, gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))", font: "14px system-ui", color: "#17161f" }}>
      <section id="pluie"><p>Ambiance · pluie (derive bas, 2 couches)</p><div style={plein}><Voile ambiance="pluie" style={remplit} /></div></section>
      <section id="nuit"><p>Ambiance · nuit (scintille)</p><div style={plein}><Voile ambiance="nuit" style={remplit} /></div></section>
      <section id="givre"><p>Ambiance · givre (pousse à l'apparition)</p><div style={plein}><Voile ambiance="givre" style={remplit} /></div></section>
      <section id="nuages"><p>Ambiance · nuages (derive, rapide pour le test)</p><div style={plein}><Voile ambiance="nuages" mouvement={{ type: "derive", duree: 20 }} style={remplit} /></div></section>
      <section id="reflet"><p>Reflet seul sur Satin (et survol du bord dans une enveloppe)</p><div style={carte}><Voile forme="carres" degrade={rose} matiere="satin" bord="eclats" mouvement={{ type: "bord", declencheur: "survol" }} reflet={{ intensite: 0.4 }} style={voile} /></div></section>
      <section id="survol"><p>Bord éclats · survol</p>
        <div style={carte} tabIndex={0}><Voile forme="carres" degrade={rose} bord="eclats" mouvement={{ type: "bord", declencheur: "survol" }} style={voile} /></div></section>
      <section id="clic"><p>Bord aimant · clic</p>
        <div style={carte}><Voile forme="galets" degrade={{ couleurs: ["#ff1f5a", "#7b2cff"] }} bord="aimant" mouvement={{ type: "bord", declencheur: "clic", duree: 800 }} style={voile} /></div></section>
      <section id="derive-forme"><p>Stripes · dérive vers le bas sur carrés</p>
        <div style={carte}><Voile forme="carres" degrade={{ couleurs: ["#b010f0", "#4830ff", "#00c0ff"] }} matiere="stripes" mouvement={{ type: "derive", direction: "bas", duree: 30 }} style={voile} /></div></section>
      <div style={{ height: "120vh", gridColumn: "1 / -1" }}>Défiler plus bas ↓</div>
      <section id="apparition"><p>Bord éclats · apparition</p>
        <div style={carte}><Voile forme="carres" degrade={rose} bord="eclats" mouvement={{ type: "bord", declencheur: "apparition", duree: 1600 }} style={voile} /></div></section>
      <section id="defilement"><p>Givre · pousse au défilement</p>
        <div style={plein}><Voile ambiance="givre" mouvement={{ type: "pousse", declencheur: "defilement" }} style={remplit} /></div></section>
      <div style={{ height: "120vh", gridColumn: "1 / -1" }} />
    </div>
  );
}

createRoot(document.getElementById("app")!).render(<Demo />);
