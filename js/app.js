// Orchestration principale (Semeur Numérique Gabon)
import { templatesData } from "./data.js";
import { chargerFavoris, basculerFavori, estFavori } from "./storage.js";
import { initEditor } from "./editor.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initCatalogue();
  initAccueil();
  initFavoris();
  initEditor();
});

function initNavigation() {
  const navButtons = document.querySelectorAll(".app-nav button");
  const navAccueil = document.getElementById("nav-accueil");
  const navCatalogue = document.getElementById("nav-catalogue");
  const navEditeur = document.getElementById("nav-editeur");
  const navFavoris = document.getElementById("nav-favoris");

  const switchTab = (activeBtn, feature) => {
    navButtons.forEach(b => b.classList.remove("active"));
    if (activeBtn) activeBtn.classList.add("active");

    document.querySelectorAll(".app-section").forEach(sec => {
      sec.classList.remove("active");
    });

    if (feature === "affichage-accueil") {
      document.getElementById("section-accueil").classList.add("active");
      initAccueil();
    } else if (feature === "catalogue-templates") {
      document.getElementById("section-catalogue").classList.add("active");
      initCatalogue();
    } else if (feature === "personnalisation-live") {
      document.getElementById("section-editeur").classList.add("active");
    } else if (feature === "favoris-locaux") {
      document.getElementById("section-favoris").classList.add("active");
      initFavoris();
    }
  };

  if (navAccueil) navAccueil.addEventListener("click", () => switchTab(navAccueil, "affichage-accueil"));
  if (navCatalogue) navCatalogue.addEventListener("click", () => switchTab(navCatalogue, "catalogue-templates"));
  if (navEditeur) navEditeur.addEventListener("click", () => switchTab(navEditeur, "personnalisation-live"));
  if (navFavoris) navFavoris.addEventListener("click", () => switchTab(navFavoris, "favoris-locaux"));
}

function renderTemplatesGrid(templates, containerId, onSelectCallback = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (templates.length === 0) {
    container.innerHTML = `<p class="text-muted">Aucun modèle trouvé.</p>`;
    return;
  }

  templates.forEach(t => {
    const card = document.createElement("div");
    card.className = "template-card";
    const favoriActif = estFavori(t.id);

    card.innerHTML = `
      <div>
        <h4>${t.titre}</h4>
        <p>${t.verset}</p>
        <p><strong>${t.horaire}</strong></p>
      </div>
      <div class="template-actions">
        <button class="btn primary btn-utiliser" data-id="${t.id}">Utiliser</button>
        <button class="btn accent btn-fav" data-id="${t.id}">${favoriActif ? '★' : '☆'}</button>
      </div>
    `;

    card.querySelector(".btn-utiliser").addEventListener("click", () => {
      initEditor(t);
      document.querySelectorAll(".app-nav button").forEach(b => b.classList.remove("active"));
      document.getElementById("nav-editeur").classList.add("active");
      document.querySelectorAll(".app-section").forEach(sec => sec.classList.remove("active"));
      document.getElementById("section-editeur").classList.add("active");
      if (onSelectCallback) onSelectCallback(t);
    });

    card.querySelector(".btn-fav").addEventListener("click", (e) => {
      const isFav = basculerFavori(t);
      e.target.textContent = isFav ? '★' : '☆';
      initFavoris();
    });

    container.appendChild(card);
  });
}

function initAccueil() {
  const trending = templatesData.filter(t => t.tendance);
  renderTemplatesGrid(trending, "liste-trending");
}

function initCatalogue() {
  const inputRecherche = document.getElementById("input-recherche");
  const selectFiltre = document.getElementById("select-filtre");

  function filterAndRender() {
    const query = inputRecherche ? inputRecherche.value.toLowerCase() : "";
    const filtre = selectFiltre ? selectFiltre.value : "tous";

    const filtered = templatesData.filter(t => {
      const matchQuery = t.titre.toLowerCase().includes(query) || t.verset.toLowerCase().includes(query);
      const matchFiltre = filtre === "tous" || t.type === filtre;
      return matchQuery && matchFiltre;
    });

    renderTemplatesGrid(filtered, "liste-templates");
  }

  if (inputRecherche) inputRecherche.oninput = filterAndRender;
  if (selectFiltre) selectFiltre.onchange = filterAndRender;

  filterAndRender();
}

function initFavoris() {
  const favoris = chargerFavoris();
  renderTemplatesGrid(favoris, "liste-favoris");
}
// Fin du module principal
