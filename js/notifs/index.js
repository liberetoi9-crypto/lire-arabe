// Propriétaire : Claude Code (demande de Zakou, 20/12). Notifs : prières (horaires de SA mosquée), douaas matin/soir,
// Duha, avant de dormir, vendredi, jeûnes, séance du jour. Le serveur (privé) garde les horaires et envoie les notifs.
import { enregistrerEcran } from '../core/routeur.js';
import { el, grosBouton, boutonSecondaire, message, enregistrerEntreePlus } from '../core/ui.js';
import { lire, ecrire } from '../core/stockage.js';
import { on } from '../core/bus.js';

export const SERVEUR = 'https://lire-arabe-notifs.lecopilote.workers.dev';
const possible = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const surEcranAccueil = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const appeler = async (chemin, corps) => {
  const r = await fetch(SERVEUR + chemin, corps ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) } : {});
  if (!r.ok) throw new Error(`serveur des notifs : ${r.status}`);
  return r.json();
};
const cleOctets = (b64) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const abonnement = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.error('sw', e));
// Séance finie : pas de rappel « séance du jour » ce soir.
on('seance:finie', async () => { const s = possible() && (await abonnement()); if (s) appeler('/seance-faite', { sub: s.toJSON() }).catch(() => {}); });

enregistrerEntreePlus({ id: 'notifs', icone: 'coran', titre: 'Notifications', sousTitre: 'Prières, douaas, sunnas', adresse: '#/notifs', ordre: 9 });
enregistrerEcran('notifs', { titre: 'Notifications', onglet: 'plus', retour: '#/plus', afficher });

async function afficher(conteneur) {
  if (!possible() || !surEcranAccueil()) {
    conteneur.replaceChildren(el('div', { className: 'carte' },
      el('h2', { textContent: 'D’abord : l’appli sur l’écran d’accueil' }),
      el('ol', { className: 'memo-methode' },
        el('li', { textContent: 'Ouvre ce site dans Safari.' }),
        el('li', { textContent: 'Touche le bouton Partager (le carré avec la flèche).' }),
        el('li', { textContent: 'Choisis « Sur l’écran d’accueil ».' }),
        el('li', { textContent: 'Ouvre l’appli depuis son icône, puis reviens ici.' }))));
    return;
  }
  const { categories, defaut } = await appeler('/cle');
  const choix = { ...defaut, ...lire('notifs.choix', {}) };
  const sub = await abonnement();
  const zone = el('div');
  conteneur.replaceChildren(zone);
  if (!sub) {
    zone.replaceChildren(message('Tes rappels arrivent même quand l’appli est fermée. Les heures de prière sont celles de ta mosquée.'),
      grosBouton('Activer les notifications', async (e) => {
        e.currentTarget.disabled = true;
        try {
          if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications refusées. Réglages de l’iPhone → Notifications → Lire l’arabe.');
          const { cle } = await appeler('/cle');
          const s = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleOctets(cle) });
          await appeler('/abonner', { sub: s.toJSON(), choix });
          await appeler('/essai', { sub: s.toJSON() });
          afficher(conteneur);
        } catch (err) { zone.append(el('p', { className: 'erreur', textContent: err.message })); e.currentTarget.disabled = false; }
      }, { id: 'activer-notifs' }));
    return;
  }
  const cases = Object.entries(categories).map(([k, titre]) => {
    const c = el('input', { type: 'checkbox', checked: choix[k], 'data-cat': k });
    c.addEventListener('change', async () => {
      choix[k] = c.checked; ecrire('notifs.choix', choix);
      await appeler('/abonner', { sub: sub.toJSON(), choix }).catch((err) => zone.append(el('p', { className: 'erreur', textContent: err.message })));
    });
    return el('label', { className: 'ligne-reglage' }, el('span', { textContent: titre }), c);
  });
  zone.replaceChildren(message('Notifications activées. Choisis ce que tu veux recevoir :'), el('div', { className: 'carte' }, ...cases),
    boutonSecondaire('Envoyer une notif d’essai', async () => {
      const avis = zone.querySelector('.avis-essai') ?? zone.appendChild(el('p', { className: 'message-doux avis-essai', 'aria-live': 'polite' }));
      avis.textContent = 'Envoi…';
      const r = await appeler('/essai', { sub: sub.toJSON() }).catch(() => null);
      avis.textContent = r?.statut >= 200 && r.statut < 300 ? 'Envoyée : elle arrive dans quelques secondes.' : 'Pas envoyée. Vérifie Internet, puis réessaie.';
    }),
    boutonSecondaire('Tout arrêter', async () => { await appeler('/desabonner', { sub: sub.toJSON() }).catch(() => {}); await sub.unsubscribe(); afficher(conteneur); }));
}
