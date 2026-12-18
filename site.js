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
    if (!a || a.matches('.porte,.appel') || calm || "PageRevealEvent" in window || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    e.preventDefault();
    const href = a.getAttribute("href");
    voile.style.background = /index|stage|insee|histoire/.test(href) ? "#1a2240" : "#f4ead2";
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

/* barre d'avancement, compteurs et agrandissement des photos */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.body.appendChild(document.createElement("div"));
  bar.id = "avance";
  const maj = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", maj, { passive: true }); maj();

  if (!calm && "IntersectionObserver" in window) {
    const co = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const fin = +e.target.textContent, t0 = performance.now();
      const pas = t => {
        const k = Math.max(0, Math.min((t - t0) / 1300, 1));
        e.target.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }), { threshold: .6 });
    document.querySelectorAll(".chiffres strong").forEach(el => co.observe(el));
  }

  const photos = document.querySelectorAll(".galerie img");
  if (photos.length) {
    const loupe = document.body.appendChild(document.createElement("button"));
    loupe.id = "loupe"; loupe.hidden = true; loupe.setAttribute("aria-label", "Fermer la photo");
    const grand = loupe.appendChild(document.createElement("img"));
    loupe.onclick = () => loupe.hidden = true;
    addEventListener("keydown", e => { if (e.key === "Escape") loupe.hidden = true; });
    photos.forEach(p => {
      p.tabIndex = 0;
      const ouvrir = () => { grand.src = p.src; grand.alt = p.alt; loupe.hidden = false; loupe.focus(); };
      p.onclick = ouvrir;
      p.onkeydown = e => { if (e.key === "Enter") ouvrir(); };
    });
  }
})();
