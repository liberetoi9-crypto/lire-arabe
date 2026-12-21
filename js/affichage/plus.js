// Onglets « Apprendre » et « Moi » (21/12, remplacent « Mes mots » et « Plus »). Chaque module range son entrée
// avec enregistrerEntreePlus({ …, onglet: 'apprendre' | 'moi' }) ; sans onglet = Moi. #/plus reste valable (= Moi).
import { enregistrerEcran } from '../core/routeur.js';
import { el, enregistrerEntreePlus, getEntreesPlus, lignePlus } from '../core/ui.js';

enregistrerEntreePlus({ id: 'cours', icone: 'ecouter', titre: 'Mon cours', sousTitre: 'La séance du jour', adresse: '#/programme', ordre: 1, onglet: 'apprendre' });
enregistrerEntreePlus({ id: 'mots', icone: 'mots', titre: 'Mes mots', sousTitre: 'Les mots que j’ai gardés', adresse: '#/mots', ordre: 12, onglet: 'apprendre' });
enregistrerEntreePlus({ id: 'reglages', icone: 'reglages', titre: 'Réglages', sousTitre: 'Taille du texte, récitateur, traduction', adresse: '#/reglages', ordre: 80 });

const liste = (onglet) => (conteneur) => conteneur.replaceChildren(el('div', { className: 'liste-plus' },
  ...getEntreesPlus().filter((e) => (e.onglet ?? 'moi') === onglet && !e.cache?.()).map(lignePlus)));
enregistrerEcran('apprendre', { titre: 'Apprendre', onglet: 'apprendre', afficher: liste('apprendre') });
enregistrerEcran('moi', { titre: 'Moi', onglet: 'moi', afficher: liste('moi') });
enregistrerEcran('plus', { titre: 'Moi', onglet: 'moi', afficher: liste('moi') });
