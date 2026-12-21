// Propriétaire : Claude Code. Adresses du type #/coran/112 → écran 'coran', params ['112'].
// Options d'un écran (C13, nouvelle mise en page) :
//   titre        : texte en haut (ou fonction (params) => texte)
//   onglet       : 'lire' | 'accueil' | 'coran' | 'mots' | 'plus' → onglet allumé dans le menu du bas
//   retour       : adresse de la flèche ‹ (ou fonction (params) => adresse) ; absent = pas de flèche
//   reglages     : fonction appelée par la roue ⚙️ ; absente = pas de roue
//   reglagesSi   : (params) => booléen : roue seulement sur certaines adresses
//   sansMenu     : true (ou fonction des paramètres) = cache le menu du bas (ex. séance guidée)
//   afficher(conteneur, params)
import { icone } from './ui.js';

const ecrans = new Map();
let ecranParDefaut = 'accueil';

export function enregistrerEcran(nom, options) {
  ecrans.set(nom, options);
}

function lireAdresse() {
  const [nom, ...params] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { nom: nom || ecranParDefaut, params };
}

// Les listes gardent leur place : on les retrouve là où on les a quittées (demande de Zakou, 04/12).
const LISTES = /^#\/(coran(\/toutes|\/verifier)?|mots|plus|lire|programme\/(je-sais|arabe))$/;
const positions = new Map();
let adresseAffichee = null;

const valeur = (v, params) => (typeof v === 'function' ? v(params) : v);

async function afficherEcranCourant() {
  if (adresseAffichee !== null) positions.set(adresseAffichee, window.scrollY);
  const adresse = adresseAffichee = location.hash;
  const { nom, params } = lireAdresse();
  const ecran = ecrans.get(nom) ?? ecrans.get(ecranParDefaut);
  // Chaque écran dessine dans sa propre boîte (display: contents) : un écran lent qui finit APRÈS un changement
  // d'onglet écrit dans une boîte déjà retirée, jamais dans l'écran suivant.
  const ecranDom = document.getElementById('ecran');
  const conteneur = Object.assign(document.createElement('div'), { className: 'vue' });
  conteneur.style.display = 'contents';
  document.getElementById('titre-ecran').textContent = valeur(ecran?.titre, params) ?? "Sakina";

  // Flèche retour et roue ⚙️ : seulement si l'écran en a besoin.
  const retour = document.getElementById('bouton-retour');
  const adresseRetour = valeur(ecran?.retour, params);
  retour.hidden = !adresseRetour;
  retour.href = adresseRetour ?? '#';
  const roue = document.getElementById('bouton-reglages');
  roue.hidden = !ecran?.reglages || (ecran.reglagesSi ? !ecran.reglagesSi(params) : false);
  roue.onclick = () => ecran?.reglages?.(params);

  document.body.classList.toggle('sans-menu', Boolean(valeur(ecran?.sansMenu, params)));
  document.querySelectorAll('.menu a').forEach((a) => {
    const actif = a.dataset.onglet === valeur(ecran?.onglet, params);
    a.classList.toggle('actif', actif);
    if (actif) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  ecranDom.replaceChildren(conteneur);
  window.scrollTo(0, 0);
  if (!ecran) return;
  try {
    await ecran.afficher(conteneur, params);
    if (LISTES.test(adresse) && location.hash === adresse) window.scrollTo(0, positions.get(adresse) ?? 0);
  } catch (e) {
    console.error(e);
    const p = document.createElement('p');
    p.className = 'erreur';
    p.textContent = 'Oups : ' + e.message;
    conteneur.append(p);
  }
}

// Changer le titre en haut une fois l'écran chargé (ex. nom de la sourate).
export function changerTitre(texte) { document.getElementById('titre-ecran').textContent = texte; }

export function aller(adresse) { location.hash = '#/' + adresse; }

// Réafficher l'écran courant (ex. après un changement de réglage).
export const rafraichir = () => afficherEcranCourant();

export function demarrer(defaut) {
  ecranParDefaut = defaut;
  // Icônes du menu et de l'en-tête (dessinées par ui.js : même style partout).
  document.querySelectorAll('[data-icone]').forEach((e) => e.prepend(icone(e.dataset.icone, e.dataset.taille ?? 24)));
  history.scrollRestoration = 'manual'; // c'est nous qui remettons la liste à sa place
  window.addEventListener('hashchange', afficherEcranCourant);
  afficherEcranCourant();
}
