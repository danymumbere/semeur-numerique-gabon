// Gestion du stockage local sécurisé pour les favoris (Semeur Numérique Gabon)
const FAVORIS_KEY = "semeur_gabon_favoris";

export function chargerFavoris() {
  try {
    const data = localStorage.getItem(FAVORIS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erreur de chargement des favoris:", e);
    return [];
  }
}

export function sauvegarderFavoris(favoris) {
  try {
    localStorage.setItem(FAVORIS_KEY, JSON.stringify(favoris));
    return true;
  } catch (e) {
    console.error("Erreur de sauvegarde des favoris:", e);
    return false;
  }
}

export function estFavori(id) {
  const favoris = chargerFavoris();
  return favoris.some(f => f.id === id);
}

export function basculerFavori(template) {
  let favoris = chargerFavoris();
  const index = favoris.findIndex(f => f.id === template.id);
  if (index > -1) {
    favoris.splice(index, 1);
  } else {
    favoris.push(template);
  }
  sauvegarderFavoris(favoris);
  return estFavori(template.id);
}
