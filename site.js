(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* apparitions douces au défilement */
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add("in");
      e.target.addEventListener("animationend", ev => {
        if (ev.target === e.target) e.target.classList.remove("fx", "in");
      });
    }), { threshold: .08 });
    document.querySelectorAll(".section-head,.mac-card,.skill-block,.bloc").forEach(el => { el.classList.add("fx"); io.observe(el); });
  } else document.documentElement.classList.remove("js");

  /* la couleur de la page suivante recouvre l'écran avant de changer de page */
  const voile = document.getElementById("voile");
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a || a.matches('.porte,.appel') || calm || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    e.preventDefault();
    const href = a.getAttribute("href");
    voile.style.background = /index|stage|insee/.test(href) ? "#1a2240" : "#f4ead2";
    voile.style.setProperty("--x", (e.clientX || innerWidth / 2) + "px");
    voile.style.setProperty("--y", (e.clientY || innerHeight / 2) + "px");
    voile.classList.add("on");
    setTimeout(() => location.href = href, 500);
  });
  /* la porte s'ouvre avant d'entrer dans « Mon univers » */
  const porte = document.querySelector(".porte");
  if (porte) {
    document.querySelectorAll(".porte,.appel").forEach(a => a.addEventListener("click", e => {
      if (calm || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      porte.classList.add("ouverte");
      setTimeout(() => location.href = "moi.html", 1500);
    }));
    addEventListener("pageshow", () => porte.classList.remove("ouverte"));
  }

  addEventListener("pageshow", () => voile.classList.remove("on"));
})();
