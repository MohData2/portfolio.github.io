(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const etapes = [...document.querySelectorAll(".ouverture,.chap")];
  const rails = [...document.querySelectorAll(".rail a")];
  const barre = document.querySelector(".barre i");
  const btn = document.querySelector(".suivant");
  const nums = [...document.querySelectorAll(".num")];
  let courant = 0;

  /* apparition de chaque chapitre quand il entre à l'écran */
  if ("IntersectionObserver" in window && !calm) {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vue"); io.unobserve(e.target); } }), { threshold: .25 });
    etapes.forEach(s => io.observe(s));
  } else etapes.forEach(s => s.classList.add("vue"));

  const haut = el => el.getBoundingClientRect().top;
  const maj = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barre.style.width = (max > 0 ? Math.min(1, scrollY / max) * 100 : 0) + "%";
    let k = 0;
    etapes.forEach((s, i) => { if (haut(s) <= innerHeight * .45) k = i; });
    courant = k;
    rails.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("fait", i < k); });
    const fin = etapes.length - 1;
    btn.classList.toggle("haut", k === fin);
    btn.querySelector("span").textContent = k === fin ? "Au début" : "Suivant";
    btn.classList.toggle("cache", scrollY + innerHeight >= document.documentElement.scrollHeight - 4 && k === fin);
    if (!calm) nums.forEach(n => {
      const r = n.parentElement.getBoundingClientRect();
      n.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -.12}px)`;
    });
  };
  let tick = false;
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; maj(); }); } }, { passive: true });
  addEventListener("resize", maj);

  const aller = i => {
    i = Math.max(0, Math.min(etapes.length - 1, i));
    etapes[i].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };
  btn.addEventListener("click", () => aller(courant >= etapes.length - 1 ? 0 : courant + 1));
  document.querySelector(".relire")?.addEventListener("click", () => aller(0));
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight" || e.key === "n") { e.preventDefault(); aller(courant + 1); }
    if (e.key === "ArrowLeft" || e.key === "p") { e.preventDefault(); aller(courant - 1); }
  });
  maj();
})();
