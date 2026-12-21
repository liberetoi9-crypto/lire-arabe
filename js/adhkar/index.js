// Propriétaire : Claude Code (demande de Zakou, 21/12). Douaas du matin et du soir (Hisn al-Muslim, chapitre 27).
// Arabe, phonétique et français : traduction officielle Risala (data/adhkar/matin-soir.json, rien écrit par une IA).
// Passages du Coran : texte et récitateur de l'appli. Son des douaas : hisnmuslim.com.
import { enregistrerEcran } from '../core/routeur.js';
import { el, icone, boutonSecondaire, message, lienBouton, enregistrerEntreePlus } from '../core/ui.js';
import { getVerset, getTraduction, creerLecteur } from '../coran/api.js';
import { estSignale, boutonSignaler } from '../core/signalement.js';

let donnees = null;
const charger = () => (donnees ??= fetch(new URL('../../data/adhkar/matin-soir.json', import.meta.url)).then((r) => {
  if (!r.ok) throw new Error('Douaas introuvables');
  return r.json();
}));
// Seules les douaas « verifie » s'affichent (Zakou 21/12 : degré sahih/hasan, référence et savant vérifiés une par une).
// Une douaa signalée disparaît tout de suite, partout (écran, accueil).
export const douaasVerifiees = async () => (await charger()).douaas.filter((d) => d.statut === 'verifie' && !estSignale('douaa', d.id));
export const momentDuJour = (h = new Date().getHours()) => (h < 14 ? 'matin' : 'soir');

enregistrerEntreePlus({ id: 'adhkar', icone: 'douaa', titre: 'Douaas du matin et du soir', sousTitre: 'Vérifiées une par une, avec leur source', adresse: '#/adhkar', ordre: 2 });
enregistrerEcran('adhkar', { titre: 'Douaas', onglet: 'moi', retour: '#/moi', afficher });

let lecteur = null;
let son = null;
const toutArreter = () => { lecteur?.arreter(); son?.pause(); };
addEventListener('hashchange', toutArreter);

async function afficher(conteneur, params = []) {
  const moment = params[0] === 'soir' || params[0] === 'matin' ? params[0] : momentDuJour();
  const { source } = await charger();
  const liste = (await douaasVerifiees()).filter((d) => d.moment === 'les-deux' || d.moment === moment);
  const autre = moment === 'matin' ? 'soir' : 'matin';
  const cartes = [];
  for (const d of liste) cartes.push(await carte(d));
  if (!liste.length) {
    conteneur.replaceChildren(el('h2', { textContent: `Douaas du ${moment}` }),
      message('En vérification : chaque douaa revient seulement quand son hadith est vérifié (sahih ou hasan), avec sa référence.'));
    return;
  }
  conteneur.replaceChildren(
    el('h2', { textContent: `Douaas du ${moment}` }),
    message(moment === 'matin' ? 'De l’aube (Fajr) jusqu’au lever du soleil.' : 'Après la prière de l’après-midi (Asr), jusqu’au coucher du soleil.'),
    lienBouton(`Voir les douaas du ${autre}`, `#/adhkar/${autre}`),
    ...cartes,
    el('p', { className: 'credit', textContent: source }));
}

async function carte(d) {
  const zone = el('div', { className: 'carte douaa', 'data-id': d.id });
  if (d.coran) {
    const versets = await Promise.all(d.coran.map((c) => getVerset(c)));
    const trad = await Promise.all(d.coran.map((c) => getTraduction(c).catch(() => null)));
    zone.append(el('h3', { textContent: d.titre }),
      el('p', { className: 'arabe coran douaa-arabe', lang: 'ar', dir: 'rtl', textContent: versets.map((v) => v.texte).join(' ') }),
      el('p', { className: 'douaa-fr', textContent: trad.map((t) => t?.morceaux.map((m) => m.texte).join('')).filter(Boolean).join(' ') }),
      trad[0] ? el('p', { className: 'credit', textContent: trad[0].credit }) : '');
  } else {
    zone.append(el('p', { className: 'arabe douaa-arabe', lang: 'ar', dir: 'rtl', textContent: d.arabe }),
      el('p', { className: 'douaa-phon', textContent: d.phonetique }),
      el('p', { className: 'douaa-fr', textContent: d.fr }));
  }
  if (d.consigne) zone.append(el('p', { className: 'message-doux', textContent: d.consigne }));
  const actions = el('div', { className: 'douaa-actions' });
  if (d.coran || d.audio) actions.append(boutonSecondaire('Écouter', () => {
    toutArreter();
    if (d.coran) (lecteur ??= creerLecteur()).jouer(d.coran);
    else { son = new Audio(d.audio); son.play().catch(() => {}); }
  }, { icone: 'ecouter' }));
  // Compteur : chaque toucher enlève 1 ; à 0, la douaa est faite.
  let reste = d.fois;
  const compteur = el('button', { type: 'button', className: 'douaa-compteur', 'aria-label': `Encore ${reste} fois` });
  const maj = () => {
    compteur.replaceChildren(reste > 0 ? el('span', { textContent: `× ${reste}` }) : icone('ok', 22));
    compteur.setAttribute('aria-label', reste > 0 ? `Encore ${reste} fois` : 'Fait');
    zone.classList.toggle('faite', reste === 0);
  };
  compteur.onclick = () => { if (reste > 0) { reste -= 1; maj(); } };
  maj();
  actions.append(compteur);
  zone.append(actions,
    el('details', { className: 'douaa-source' }, el('summary', { textContent: 'Voir la source' }),
      el('p', { textContent: `Référence : ${d.reference}` }),
      el('p', { textContent: `Degré : ${d.degre}${d.savant && d.savant !== '—' ? ` (${d.savant})` : ''}` }),
      d.deuxieme_avis ? el('p', { textContent: `2e avis : ${d.deuxieme_avis}` }) : '',
      el('p', { className: 'credit', textContent: `${d.source_reference} · vérifié le ${d.date_verification.split('-').reverse().join('/')}` })),
    boutonSignaler('douaa', d.id));
  return zone;
}
