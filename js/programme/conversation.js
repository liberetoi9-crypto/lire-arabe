// Propriétaire : Claude Code. Logique PURE du mode conversation : une question (phrase qui finit par « ? » en français)
// et sa réponse = la phrase suivante de la même leçon (si ce n'est pas une question). Aucun arabe écrit ici :
// les phrases viennent de data/arabe/lecons.json (vérifiées par 2 IA). visible(l, k) écarte les phrases non vérifiées ou signalées.
export function pairesConversation(donnees, visible = () => true) {
  const paires = [];
  (donnees?.lecons ?? []).forEach((l, i) => l.phrases.forEach((p, k) => {
    const suite = l.phrases[k + 1];
    if (!suite || !p.fr.trim().endsWith('?') || suite.fr.trim().endsWith('?')) return;
    if (!visible(i, k) || !visible(i, k + 1)) return;
    paires.push({ lecon: i + 1, question: p, reponse: suite });
  }));
  return paires;
}
