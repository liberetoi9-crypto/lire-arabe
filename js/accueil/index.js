// Propriétaire : Claude Code (C14). Écran d'Accueil + 3 écrans d'explication (première ouverture).
// Accueil (cahier du 30/11) : message du coach + UN seul gros bouton « Commencer ma séance du jour » + la série. Rien d'autre.
import { enregistrerEcran } from '../core/routeur.js';
import { lire, ecrire } from '../core/stockage.js';
import { el, icone, grosBouton, enregistrerEntreePlus } from '../core/ui.js';
import { getEtatSeance } from '../seance/api.js';
import { getJour, messageCoach } from '../programme/api.js';

enregistrerEcran('accueil', {
  titre: "Lire l'arabe",
  onglet: 'accueil',
  async afficher(conteneur) {
    const etat = await getEtatSeance();
    const centre = el('div', { className: 'accueil' });
    const jour = getJour();
    centre.append(el('div', { className: 'coach' }, ...messageCoach(jour).map((t) => el('p', { textContent: t }))));
    if (jour.fini) {
      centre.append(
        el('div', { className: 'bravo' }, icone('ok', 40), el('p', { textContent: `Jour ${jour.n} fini. À demain !` })),
        el('a', { className: 'lien-discret', href: '#/programme', textContent: 'Revoir mon programme' }));
    } else {
      const commence = Object.keys(jour.faites).length > 0;
      centre.append(grosBouton(`${commence ? 'Continuer' : 'Commencer'} ma séance du jour`, () => { location.hash = '#/programme'; },
        { icone: 'ecouter', id: 'commencer', sousTexte: `Jour ${jour.n}${jour.revision ? ' · révision' : ''}` }));
    }
    const serie = await getSerie();
    if (serie) centre.append(el('p', { className: 'serie', textContent: `🔥 ${serie} jour${serie > 1 ? 's' : ''} d'affilée` }));
    if (etat.sourate) centre.append(el('p', { className: 'ou-j-en-suis' }, "Aujourd'hui : ", el('b', { textContent: etat.sourate.nom }), ` · phase ${etat.phase}`));
    conteneur.append(centre);
  },
});

// Série de jours : calculée par Codex (X18) ; tant que ce n'est pas prêt, on n'affiche rien.
async function getSerie() {
  try {
    const p = await import('../progression/api.js');
    return p.getSerie() || 0;
  } catch { return 0; }
}

// ---- Première ouverture : 3 petits écrans, avec « Passer » ----
const PAGES = [
  { icone: 'coran', titre: 'Bienvenue !', texte: "Chaque jour, une séance guidée : le Coran et la langue arabe, pas à pas, du plus facile au plus dur." },
  { icone: 'ecouter', titre: 'Ton coach te guide', texte: "Chaque jour, il te dit ce que tu as bien fait et ce qu'on travaille. Tu touches « Commencer », puis « Suivant »." },
  { icone: 'mots', titre: 'Touche un mot', texte: 'Touche un mot pour voir ce qu\'il veut dire, et garde-le dans « Mes mots » pour le réviser.' },
];
export const bienvenueVue = () => lire('accueil.bienvenueVue', false);

enregistrerEcran('bienvenue', {
  titre: '',
  sansMenu: true,
  afficher(conteneur, [page]) {
    const i = Math.min(Math.max(Number(page) || 0, 0), PAGES.length - 1);
    const p = PAGES[i];
    const finir = () => { ecrire('accueil.bienvenueVue', true); location.hash = '#/accueil'; };
    conteneur.append(el('div', { className: 'bienvenue' },
      el('button', { type: 'button', className: 'passer', textContent: 'Passer', onclick: finir }),
      el('div', { className: 'bienvenue-icone' }, icone(p.icone, 64)),
      el('h2', { textContent: p.titre }),
      el('p', { textContent: p.texte }),
      el('div', { className: 'points', 'aria-label': `Page ${i + 1} sur ${PAGES.length}` }, ...PAGES.map((_, k) => el('i', { className: k === i ? 'actif' : '' }))),
      grosBouton(i < PAGES.length - 1 ? 'Suivant' : "C'est parti !", () => {
        if (i < PAGES.length - 1) location.hash = `#/bienvenue/${i + 1}`; else finir();
      })));
  },
});

enregistrerEntreePlus({ id: 'explication', icone: 'aide', titre: "Revoir l'explication", adresse: '#/bienvenue', ordre: 90 });
