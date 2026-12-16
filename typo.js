/* Typographie française : espaces insécables, guillemets, apostrophes, nombres */
(() => {
  const FIN = "\u202F", INS = "\u00A0";
  const MOIS = "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre";
  const regles = [
    [/ ?\.\.\./g, "…"],
    [/(\w)'(\w)/g, "$1\u2019$2"],
    [/(\s|^)'(\w)/g, "$1\u2019$2"],
    [/[ \u00A0]*([;!?])/g, FIN + "$1"],
    [/[ \u00A0\u202F]*:(?!\/\/)/g, INS + ":"],
    [/«[ \u00A0\u202F]*/g, "«" + INS],
    [/[ \u00A0\u202F]*»/g, INS + "»"],
    [/(\d) (?=\d{3}\b)/g, "$1" + INS],
    [/(\d) (?=(?:%|€|jours?|ans|h|min|Mo|Go)\b)/g, "$1" + INS],
    [new RegExp("\\b(\\d{1,2}) (?=(?:" + MOIS + ")\\b)", "g"), "$1" + INS],
    [/\b(S\d{3}|SAÉ|SAE|BUT) (?=\d)/g, "$1" + INS],
    [/ (?=[A-ZÉ]\.? ?$)/g, INS],
    [/\b(Sorbonne) (Paris) (Nord)\b/g, "$1" + INS + "$2" + INS + "$3"],
    [/\b(KU) (Leuven)\b/g, "$1" + INS + "$2"],
    [/\b(ESP) (18)\b/g, "$1" + INS + "$2"],
    [/\b(BUST) (IT) (WEEK)\b/g, "$1" + INS + "$2" + INS + "$3"],
  ];
  const IGNORE = "SCRIPT,STYLE,CODE,PRE,TEXTAREA,NOSCRIPT,SVG";
  const nettoyer = racine => {
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement && !n.parentElement.closest(IGNORE.split(",").map(s => s.toLowerCase()).join(",")) && /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const noeuds = []; while (w.nextNode()) noeuds.push(w.currentNode);
    noeuds.forEach(n => {
      let t = n.nodeValue; const o = t;
      regles.forEach(([r, x]) => t = t.replace(r, x));
      if (t !== o) n.nodeValue = t;
    });
  };
  const lancer = () => {
    nettoyer(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1) nettoyer(n); else if (n.nodeType === 3 && n.parentElement) nettoyer(n.parentElement);
    }))).observe(document.body, { childList: true, subtree: true });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", lancer) : lancer();
})();
