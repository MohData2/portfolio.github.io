(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pages = $$(".page");
  const NB = pages.length - 2;               // nombre de chapitres
  const barre = $("#barre"), etat = $("#etat"), prec = $(".prec"), suiv = $(".suiv");
  const points = $$(".pt");
  let cur = 0;

  /* ── progression : onglets déjà ouverts ── */
  const lus = new Set();
  const stat = i => { const p = pages[i]; const t = $$(".onglet", p); return { tot: t.length, lu: t.filter(x => x.classList.contains("lu")).length }; };

  const rafraichir = () => {
    points.forEach((pt, k) => {
      const { tot, lu } = stat(k + 1);
      pt.classList.toggle("fait", lu === tot);
      pt.classList.toggle("part", lu > 0 && lu < tot);
      pt.classList.toggle("on", k + 1 === cur);
    });
    prec.disabled = cur === 0;
    barre.classList.toggle("cache", cur === 0 || cur === NB + 1);
    if (cur >= 1 && cur <= NB) {
      const { tot, lu } = stat(cur);
      etat.textContent = `Chapitre ${cur} / ${NB} · ${lu} / ${tot} découverts`;
      suiv.classList.toggle("pret", lu === tot);
      $("span", suiv).textContent = cur === NB ? "Terminer" : "Chapitre suivant";
    }
    if (cur === NB + 1) {
      let L = 0, T = 0;
      for (let i = 1; i <= NB; i++) { const s = stat(i); L += s.lu; T += s.tot; $(`[data-prog="${i}"]`).textContent = `${s.lu} / ${s.tot} découverts`; $(`.rev[data-go="${i}"]`).classList.toggle("complet", s.lu === s.tot); }
      $("#bilanVu").textContent = L === 0 ? "Tu n’as encore rien ouvert : il reste tout à découvrir." : L === T ? `Tu as tout découvert : ${T} moments sur ${T}.` : `Tu as ouvert ${L} moments sur ${T}.`;
    }
  };

  /* ── changer de page ── */
  const aller = (i, push = true) => {
    i = Math.max(0, Math.min(NB + 1, i));
    if (i === cur && pages[i].classList.contains("is-on")) return;
    document.body.dataset.sens = i < cur ? "-1" : "1";
    pages[cur].classList.remove("is-on"); pages[cur].hidden = true;
    cur = i;
    const p = pages[cur]; p.hidden = false; p.classList.remove("is-on"); void p.offsetWidth; p.classList.add("is-on");
    scrollTo({ top: 0, behavior: "instant" });
    if (push) history.pushState({ c: cur }, "", cur === 0 ? location.pathname : "#c" + cur);
    rafraichir();
    const h = $("h1,h2", p); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  };
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"); if (g) { aller(+g.dataset.go); return; }
    const d = e.target.closest("[data-dir]"); if (d && !d.disabled) aller(cur + +d.dataset.dir);
  });
  addEventListener("popstate", () => { const m = /^#c(\d+)$/.exec(location.hash); aller(m ? +m[1] : 0, false); });

  /* ── onglets ── */
  const compter = (strong) => {
    const n = +strong.dataset.n; if (calm || n < 10) { strong.textContent = n.toLocaleString("fr-FR"); return; }
    const t0 = performance.now(), D = 1100;
    const step = t => { const k = Math.min(1, (t - t0) / D), v = Math.round(n * (1 - Math.pow(1 - k, 3))); strong.textContent = v.toLocaleString("fr-FR"); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const ouvrir = (tab, focus) => {
    const page = tab.closest(".page"), liste = $$(".onglet", page), box = $(".panneaux", page);
    liste.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    tab.classList.add("lu"); box.classList.add("ouvert");
    const pan = $("#" + tab.getAttribute("aria-controls"));
    $$("strong[data-n]", pan).forEach(compter);
    if (focus) tab.focus();
    if (matchMedia("(max-width:860px)").matches) pan.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
    rafraichir();
  };
  $$(".onglet").forEach(t => {
    t.addEventListener("click", () => ouvrir(t));
    t.addEventListener("keydown", e => {
      const l = $$(".onglet", t.closest(".page")), k = l.indexOf(t);
      const nx = { ArrowDown: k + 1, ArrowUp: k - 1, Home: 0, End: l.length - 1 }[e.key];
      if (nx === undefined) return;
      e.preventDefault(); l[(nx + l.length) % l.length].focus();
    });
  });

  /* ── photos agrandies ── */
  const lb = $("#lb"), img = $("img", lb), cap = $("figcaption", lb);
  let gal = [], gi = 0;
  const montrer = () => { const p = gal[gi]; img.src = p.dataset.src; img.alt = p.dataset.cap; cap.textContent = `${p.dataset.cap}  ·  ${gi + 1} / ${gal.length}`; };
  document.addEventListener("click", e => {
    const p = e.target.closest(".pola");
    if (p) { gal = $$(".pola", p.parentElement); gi = gal.indexOf(p); montrer(); lb.hidden = false; $(".lb-x").focus(); return; }
    if (e.target.closest(".lb-x") || e.target === lb) lb.hidden = true;
    else if (e.target.closest(".lb-n")) { gi = (gi + 1) % gal.length; montrer(); }
    else if (e.target.closest(".lb-p")) { gi = (gi - 1 + gal.length) % gal.length; montrer(); }
  });

  /* ── clavier ── */
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!lb.hidden) {
      if (e.key === "Escape") lb.hidden = true;
      if (e.key === "ArrowRight") { gi = (gi + 1) % gal.length; montrer(); }
      if (e.key === "ArrowLeft") { gi = (gi - 1 + gal.length) % gal.length; montrer(); }
      return;
    }
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); aller(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); aller(cur - 1); }
  });

  /* ── état initial (lien direct vers un chapitre) ── */
  const m = /^#c(\d+)$/.exec(location.hash);
  if (m && +m[1] > 0) { pages[0].classList.remove("is-on"); cur = -1; aller(+m[1], false); history.replaceState({ c: cur }, "", "#c" + cur); }
  else rafraichir();
})();
