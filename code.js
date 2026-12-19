/* Petits titres qui se « décodent » à l'apparition, comme du code qui s'écrit */
(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calme || !("IntersectionObserver" in window)) return;
  const GLYPHES = "01<>/{}[]=+*#_$%&~|^";
  const alea = () => GLYPHES[(Math.random() * GLYPHES.length) | 0];

  const decoder = el => {
    const noeuds = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (w.currentNode.nodeValue.trim()) noeuds.push({ n: w.currentNode, t: w.currentNode.nodeValue });
    const total = noeuds.reduce((s, x) => s + x.t.length, 0);
    if (!total) return;
    el.setAttribute("aria-label", noeuds.map(x => x.t).join("").replace(/\s+/g, " ").trim());
    el.classList.add("decode");
    const h = el.offsetHeight; el.style.minHeight = h + "px";     // pas de saut de mise en page
    const curseur = document.createElement("span"); curseur.className = "curseur"; curseur.textContent = "▌"; curseur.setAttribute("aria-hidden", "true");
    el.appendChild(curseur);
    const D = Math.min(1500, 500 + total * 28), t0 = performance.now();
    const rendre = t => {
      const p = Math.min(1, (t - t0) / D), fixe = Math.floor(p * total * 1.15);   // caractères déjà « résolus »
      let c = 0;
      noeuds.forEach(({ n, t: txt }) => {
        let s = "";
        for (let i = 0; i < txt.length; i++, c++) {
          const ch = txt[i];
          s += (c < fixe || /\s/.test(ch) || p >= 1) ? ch : (c < fixe + 6 ? alea() : "\u00A0");
        }
        n.nodeValue = s;
      });
      if (p < 1) requestAnimationFrame(rendre);
      else { noeuds.forEach(({ n, t: txt }) => n.nodeValue = txt); el.style.minHeight = ""; setTimeout(() => { curseur.remove(); el.classList.remove("decode"); }, 900); }
    };
    requestAnimationFrame(rendre);
  };

  const cibles = [...document.querySelectorAll("[data-code],.eyebrow,.kicker,.tete small,.seuil small")];
  const io = new IntersectionObserver(l => l.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    setTimeout(() => decoder(e.target), +e.target.dataset.delai || 0);
  }), { threshold: .6 });
  const go = () => cibles.forEach(c => io.observe(c));
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
