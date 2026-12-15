(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const souris = matchMedia("(pointer: fine)").matches;
  const $$ = s => [...document.querySelectorAll(s)];
  const creer = (tag, props, parent = document.body) => parent.appendChild(Object.assign(document.createElement(tag), props));
  const placer = (el, cible) => {
    el.style.width = cible.offsetWidth + "px";
    el.style.height = cible.offsetHeight + "px";
    el.style.transform = `translate(${cible.offsetLeft}px,${cible.offsetTop}px)`;
  };

  /* onde au clic */
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".bouton:not(.appel),.filter-btn,.outil-btn,#haut,.sommaire a");
    if (!b || calme) return;
    const r = b.getBoundingClientRect(), t = Math.max(r.width, r.height) * 2;
    const rond = creer("span", { className: "rond" }, b);
    rond.style.cssText = `width:${t}px;height:${t}px;left:${e.clientX - r.left - t / 2}px;top:${e.clientY - r.top - t / 2}px`;
    rond.onanimationend = () => rond.remove();
  });

  /* boutons légèrement attirés par la souris */
  if (souris && !calme) $$(".bouton").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .25}px`;
    });
    b.addEventListener("pointerleave", () => b.style.translate = "");
  });

  /* menu : la pastille suit la souris */
  const nav = document.querySelector("header nav");
  if (nav && souris) {
    const g = creer("span", { id: "glisseur" }, nav);
    $$("header nav a").forEach(a => a.addEventListener("pointerenter", () => { placer(g, a); g.style.opacity = 1; }));
    nav.addEventListener("pointerleave", () => g.style.opacity = 0);
  }

  /* filtres des projets : les cartes se replacent en glissant */
  const filtres = $$(".filter-btn");
  if (filtres.length) {
    const rang = filtres[0].parentElement;
    rang.classList.add("filtres");
    const p = creer("span", { id: "pastille" }, rang);
    const actif = () => placer(p, rang.querySelector(".filter-btn.active") || filtres[0]);
    actif(); addEventListener("resize", actif); document.fonts.ready.then(actif);
    const cartes = $$("#sae .mac-card");
    document.addEventListener("click", e => {
      const b = e.target.closest(".filter-btn");
      if (!b) return;
      e.stopPropagation();
      filtres.forEach(x => x.classList.toggle("active", x === b));
      actif();
      const f = b.dataset.filter;
      const appliquer = () => cartes.forEach(c => {
        c.classList.remove("fx", "in");
        const txt = (c.querySelector(".card-num") || c).textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        c.style.display = f === "all" || txt.includes(f) || c.dataset.comp === f ? "" : "none";
      });
      if (calme || !document.startViewTransition) return appliquer();
      cartes.forEach((c, i) => c.style.viewTransitionName = "carte-" + i);
      document.startViewTransition(appliquer).finished.finally(() => cartes.forEach(c => c.style.viewTransitionName = ""));
    }, true);
  }

  /* compétences : tout ouvrir ou fermer */
  const blocs = $$("details.skill-block");
  if (blocs.length) {
    const grille = blocs[0].parentElement;
    const b = document.createElement("button");
    b.type = "button"; b.className = "outil-btn";
    const nom = () => b.textContent = blocs.every(d => d.open) ? "Tout refermer" : "Tout ouvrir";
    b.onclick = () => { const ouvrir = !blocs.every(d => d.open); blocs.forEach(d => d.open = ouvrir); nom(); };
    blocs.forEach(d => d.addEventListener("toggle", nom));
    nom();
    grille.before(b);
  }

  /* sommaire cliquable sur les pages détaillées */
  const etapes = $$(".detail .bloc");
  if (etapes.length > 2) {
    const s = document.createElement("nav");
    s.className = "sommaire"; s.setAttribute("aria-label", "Sommaire");
    etapes.forEach((bloc, i) => {
      bloc.id = "etape-" + (i + 1);
      creer("a", { href: "#etape-" + (i + 1), textContent: bloc.querySelector("h2").textContent }, s);
    });
    etapes[0].before(s);
  }

  /* repères de l'accueil, menu actif et retour en haut */
  const haut = creer("button", { id: "haut", type: "button", textContent: "↑" });
  haut.setAttribute("aria-label", "Revenir en haut");
  haut.onclick = () => scrollTo({ top: 0, behavior: calme ? "auto" : "smooth" });
  const zones = [["seuil", "Accueil"], ["parcours", "Parcours pro"], ["stage", "Stage"], ["sae", "Projets"], ["competences", "Compétences"], ["contact", "Contact"]];
  let reperes = [];
  if (document.querySelector(".seuil")) {
    document.querySelector(".seuil").id = "seuil";
    const r = creer("nav", { id: "reperes" });
    r.setAttribute("aria-label", "Sections de la page");
    reperes = zones.map(([id, nom]) => {
      const a = creer("a", { href: "#" + id }, r);
      a.setAttribute("aria-label", nom);
      creer("span", { textContent: nom }, a);
      return a;
    });
  }
  const liens = $$("header nav a");
  let attente = false;
  const suivre = () => {
    attente = false;
    haut.classList.toggle("vu", scrollY > 600);
    if (!reperes.length) return;
    let n = 0;
    zones.forEach(([id], i) => { const z = document.getElementById(id); if (z && z.getBoundingClientRect().top < innerHeight * .45) n = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = zones.length - 1;
    reperes.forEach((a, i) => a.classList.toggle("on", i === n));
    const href = n === 0 ? "index.html" : n === 5 ? "#contact" : "index.html#parcours";
    liens.forEach(a => a.classList.toggle("on", a.getAttribute("href") === href));
  };
  addEventListener("scroll", () => { if (!attente) { attente = true; requestAnimationFrame(suivre); } }, { passive: true });
  suivre();
})();
