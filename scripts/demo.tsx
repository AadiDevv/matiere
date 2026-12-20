/**
 * <summary>
 * Page de démo des voiles animés et de la dérive, dans un vrai React.
 * Sert à vérifier un rendu ou une animation sans site :
 *   npm run demo -- <dossier>   → <dossier>/demo.html + demo.js, à servir en http.
 * </summary>
 */
import { createRoot } from "react-dom/client";
import { Voile } from "../src/index.ts";

const carte: React.CSSProperties = { position: "relative", height: 360, border: "1px solid #e2e1ea", borderRadius: 16, background: "#fff", overflow: "visible", display: "grid", placeItems: "center", cursor: "pointer" };
const voile: React.CSSProperties = { width: "70%" };
const rose = { couleurs: ["#ff1f5a", "#b010f0"] };

function Demo() {
  return (
    <div style={{ display: "grid", gap: 24, padding: 32, gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))", font: "14px system-ui", color: "#17161f" }}>
      <section id="survol"><p>Éclats · survol (rassemble)</p>
        <div style={carte} tabIndex={0}><Voile forme="carres" degrade={rose} bord="eclats" animation={{ declencheur: "survol" }} style={voile} /></div></section>
      <section id="clic"><p>Aimant · clic</p>
        <div style={carte}><Voile forme="galets" degrade={{ couleurs: ["#ff1f5a", "#7b2cff"] }} bord="aimant" animation={{ declencheur: "clic", duree: 800 }} style={voile} /></div></section>
      <section id="erosion"><p>Érosion · survol</p>
        <div style={carte}><Voile forme="galets" degrade={{ couleurs: ["#4830ff", "#00c0ff"] }} bord="erosion" animation={{ declencheur: "survol" }} style={voile} /></div></section>
      <section id="derive"><p>Cloud · dérive (rapide pour le test)</p>
        <div style={{ ...carte, display: "block", overflow: "hidden" }}><Voile forme="ciel" degrade={{ couleurs: ["#7d8ef0", "#c3ccf2", "#e6eaf6"] }} matiere="cloud" derive={{ duree: 20 }} style={{ width: "100%", height: "100%" }} /></div></section>
      <section id="derive-forme"><p>Stripes · dérive vers le bas sur carrés</p>
        <div style={carte}><Voile forme="carres" degrade={{ couleurs: ["#b010f0", "#4830ff", "#00c0ff"] }} matiere="stripes" derive={{ direction: "bas", duree: 30 }} style={voile} /></div></section>
      <div style={{ height: "120vh", gridColumn: "1 / -1" }}>Défiler plus bas ↓</div>
      <section id="apparition"><p>Éclats · apparition</p>
        <div style={carte}><Voile forme="carres" degrade={rose} bord="eclats" animation={{ declencheur: "apparition", duree: 1600 }} style={voile} /></div></section>
      <section id="defilement"><p>Éclats · défilement</p>
        <div style={carte}><Voile forme="biseau" degrade={{ couleurs: ["#4830ff", "#00c0ff"] }} bord="eclats" animation={{ declencheur: "defilement" }} style={voile} /></div></section>
      <div style={{ height: "120vh", gridColumn: "1 / -1" }} />
    </div>
  );
}

createRoot(document.getElementById("app")!).render(<Demo />);
