// Propriétaire : Claude Code (demande de Zakou, 20/12 ; remplace la page vide de Codex X10).
// Apprendre par cœur, petit morceau par petit morceau :
// 1) bien lire jusqu'à lire sans bloquer, 2) 10 fois en regardant, 3) 10 fois par cœur, 4) 5 fois pour vérifier.
// Le texte vient TOUJOURS des fichiers officiels (texteSourate) ; la voix est le récitateur choisi.
import { enregistrerEcran, aller } from '../core/routeur.js';
import { el, grosBouton, boutonSecondaire, message, etapes, ligneChoix, enregistrerEntreePlus } from '../core/ui.js';
import { lire, ecrire } from '../core/stockage.js';
import { estSignale } from '../core/signalement.js';
import { getSourate, getListeSourates, ordreMemorisation, creerLecteur, texteSourate } from '../coran/api.js';

export const ETAPES = [
  { titre: 'Bien lire', fois: 0, cache: false, texte: 'Écoute, puis lis à voix haute. Recommence jusqu’à lire sans bloquer et sans faute.' },
  { titre: 'Lire en regardant', fois: 10, cache: false, texte: 'Lis 10 fois en regardant le texte. Appuie sur le bouton après chaque lecture.' },
  { titre: 'Par cœur', fois: 10, cache: true, texte: 'Dis-le 10 fois SANS regarder. Si tu bloques, montre le texte, puis cache-le.' },
  { titre: 'Vérifier', fois: 5, cache: false, texte: 'Relis 5 fois pour vérifier que tu n’as pas fait de faute.' },
];

const appris = () => lire('memo.appris', {});
export const estAppris = (cle) => Boolean(appris()[cle]);
function noterAppris(cles) {
  const a = appris();
  for (const c of cles) a[c] ??= new Date().toISOString().slice(0, 10);
  ecrire('memo.appris', a);
}

// Premier verset pas encore appris, dans l'ordre du parcours (Fatiha, Juz Amma court → long, le reste).
async function prochainVerset() {
  const garde = lire('memo.position', null);
  if (garde) return garde;
  const liste = await getListeSourates();
  for (const n of await ordreMemorisation()) {
    const nb = liste.find((s) => s.numero === n).nbVersets;
    for (let v = 1; v <= nb; v++) if (!estAppris(`${n}:${v}`)) return { sourate: n, verset: v };
  }
  return { sourate: 1, verset: 1 };
}

enregistrerEntreePlus({ id: 'memorisation', icone: 'memorisation', titre: 'Apprendre par cœur', sousTitre: 'Bien lire, puis 10 + 10 + 5', adresse: '#/memorisation', ordre: 4, onglet: 'apprendre' });

enregistrerEcran('memorisation', {
  titre: 'Apprendre par cœur', onglet: 'apprendre',
  retour: (p) => (p.length ? '#/memorisation' : '#/apprendre'),
  afficher: (conteneur, params) => (params.length ? seance(conteneur, params.map(Number)) : choisir(conteneur)),
});

async function choisir(conteneur) {
  const liste = await getListeSourates();
  const ordre = await ordreMemorisation();
  const pos = await prochainVerset();
  let { sourate, verset } = pos;
  let nombre = lire('memo.nombre', 1);
  const nb = () => liste.find((s) => s.numero === sourate).nbVersets;
  const zoneVerset = el('div');
  const dessinerVerset = () => zoneVerset.replaceChildren(ligneChoix('À partir du verset',
    Array.from({ length: nb() }, (_, i) => [String(i + 1), `${i + 1}${estAppris(`${sourate}:${i + 1}`) ? ' ✓' : ''}`]),
    String(verset), (x) => { verset = Number(x); }));
  dessinerVerset();
  const total = Object.keys(appris()).length;
  conteneur.replaceChildren(
    el('div', { className: 'carte' },
      el('h2', { textContent: 'La méthode' }),
      el('ol', { className: 'memo-methode' },
        ...ETAPES.map((e) => el('li', {}, el('b', { textContent: e.titre }), ' : ', e.fois ? `${e.fois} fois` : 'jusqu’à lire sans bloquer'))),
      el('p', { className: 'message-doux', textContent: 'Un petit morceau à la fois : 1 à 3 versets.' })),
    el('div', { className: 'carte' },
      ligneChoix('Sourate', ordre.map((n) => { const s = liste.find((x) => x.numero === n); return [String(n), `${n}. ${s.nom}`]; }),
        String(sourate), (x) => { sourate = Number(x); verset = 1; dessinerVerset(); }),
      zoneVerset,
      ligneChoix('Combien de versets', [['1', '1'], ['2', '2'], ['3', '3']], String(nombre), (x) => { nombre = Number(x); ecrire('memo.nombre', nombre); })),
    grosBouton('Commencer', () => aller(`memorisation/${sourate}/${verset}/${Math.min(nombre, nb() - verset + 1)}`), { icone: 'ecouter', id: 'memo-commencer' }),
    total ? message(`Tu as appris ${total} verset${total > 1 ? 's' : ''}. Qu’Allah les garde dans ton cœur.`) : '');
}

async function seance(conteneur, [n, debut, combien]) {
  const s = await getSourate(n);
  const versets = s.versets.filter((v) => v.verset >= debut && v.verset < debut + combien && !estSignale('coran', v.cle));
  if (!versets.length) { conteneur.replaceChildren(message('Ces versets sont mis de côté (erreur signalée).')); return; }
  const cles = versets.map((v) => v.cle);
  const texte = await texteSourate({ ...s, versets });
  if (debut !== 1) texte.querySelector('.basmala')?.remove(); // la basmala seulement au début de la sourate
  const lecteur = creerLecteur();
  const arreter = () => { lecteur.arreter(); window.removeEventListener('hashchange', arreter); };
  window.addEventListener('hashchange', arreter);

  let etape = 0; let compte = 0;
  const haut = el('div'); const bas = el('div', { className: 'memo-bas' });
  const cadre = el('div', { className: 'carte memo-texte' }, texte);
  conteneur.replaceChildren(haut, cadre, bas);

  const dessiner = () => {
    const e = ETAPES[etape];
    cadre.classList.toggle('cache', e.cache);
    haut.replaceChildren(etapes(etape + 1, ETAPES.length, e.titre), message(e.texte));
    const ecouter = boutonSecondaire('Écouter', () => lecteur.jouer(cles), { icone: 'ecouter' });
    if (!e.fois) {
      bas.replaceChildren(ecouter, grosBouton('Je lis sans bloquer', () => { etape++; compte = 0; dessiner(); }, { id: 'memo-suivant' }));
      return;
    }
    const montrer = e.cache ? boutonSecondaire('Montrer le texte', (ev) => {
      const cache = cadre.classList.toggle('cache');
      ev.currentTarget.lastChild.textContent = cache ? 'Montrer le texte' : 'Cacher le texte';
    }) : '';
    bas.replaceChildren(
      el('p', { className: 'memo-compteur', 'aria-live': 'polite', textContent: `${compte} / ${e.fois}` }),
      grosBouton(e.cache ? 'Je l’ai dit' : 'J’ai lu', () => {
        compte++;
        if (compte < e.fois) { dessiner(); return; }
        etape++; compte = 0;
        if (etape < ETAPES.length) { dessiner(); return; }
        fin();
      }, { id: 'memo-suivant' }),
      montrer, ecouter);
  };

  const fin = () => {
    noterAppris(cles);
    const suivant = debut + combien;
    const reste = suivant <= s.versets.length;
    ecrire('memo.position', reste ? { sourate: n, verset: suivant } : null);
    cadre.classList.remove('cache');
    haut.replaceChildren(message('Bravo ! Ces versets sont notés comme appris.'));
    bas.replaceChildren(
      reste ? grosBouton('Versets suivants', () => aller(`memorisation/${n}/${suivant}/${Math.min(combien, s.versets.length - suivant + 1)}`), { id: 'memo-continuer' }) : message('Sourate finie, macha Allah.'),
      boutonSecondaire('Retour', () => aller('memorisation')));
  };
  dessiner();
}
