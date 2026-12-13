(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* apparitions au défilement */
  if (!calm && "IntersectionObserver" in window) {
    const els = $$(".section-head,.mac-card,.skill-block,.filter-row,.skills-hint,.bilan-closing,.bascule p,.footer-inner>*,.chiffres>div");
    els.forEach(el => {
      el.classList.add("fx");
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--d", (i % 3) * .12 + "s");
    });
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add("in");
      e.target.addEventListener("animationend", ev => {
        if (ev.target === e.target) e.target.classList.remove("fx", "in");
      });
    }), { threshold: .08 });
    els.forEach(el => io.observe(el));

    /* compteurs */
    const co = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const end = +e.target.textContent, t0 = performance.now();
      const step = t => {
        const k = Math.min((t - t0) / 1400, 1);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$(".chiffres strong").forEach(el => co.observe(el));
  } else document.documentElement.classList.remove("js");

  /* barre de progression, couleurs et menu selon la section */
  const links = $$("header nav a"), top = $("#top");
  const zones = $$("#hero,#stage,#sae,#competences,#presentation,#projets,#bilan,#contact");
  const perso = ["presentation", "projets", "bilan", "contact"];
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $("#progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let id = "hero";
    zones.forEach(z => { if (z.getBoundingClientRect().top < innerHeight * .4) id = z.id; });
    if (max - scrollY < 4) id = "contact";
    document.body.classList.toggle("perso", perso.includes(id));
    links.forEach(a => {
      const on = a.hash === "#" + id;
      if (on && !a.classList.contains("on")) {
        const nav = a.parentElement;
        nav.scrollLeft = a.offsetLeft - nav.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
      }
      a.classList.toggle("on", on);
    });
    top.classList.toggle("show", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  /* texte qui s'écrit */
  const out = $(".typed");
  const words = ["Futur data analyst dans le sport", "Éducateur de football", "Passionné de chiffres"];
  if (calm) out.textContent = words[0];
  else {
    let w = 0, n = 0, dir = 1;
    const type = () => {
      n += dir;
      out.textContent = words[w].slice(0, n);
      let wait = dir > 0 ? 65 : 30;
      if (n === words[w].length) { dir = -1; wait = 1800; }
      else if (n === 0) { dir = 1; w = (w + 1) % words.length; }
      setTimeout(type, wait);
    };
    type();
  }

  /* inclinaison et halo sur les cartes */
  if (fine && !calm) $$(".mac-card").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--x", x * 100 + "%");
      c.style.setProperty("--y", y * 100 + "%");
      const a = r.width > 600 ? 2 : 7;
      c.style.transform = `perspective(900px) rotateX(${(.5 - y) * a}deg) rotateY(${(x - .5) * a}deg) translateY(-4px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });

  /* nuage de points reliés dans l'accueil */
  const cv = $("#net"), g = cv.getContext("2d");
  let pts = [], W, H, visible = true, mx = -999, my = -999;
  const size = () => {
    W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight;
    pts = Array.from({ length: Math.min(70, W * H / 14000 | 0) }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
    }));
  };
  const draw = () => {
    if (visible) {
      g.clearRect(0, 0, W, H);
      pts.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        g.fillStyle = "rgba(232,201,122,.8)";
        g.beginPath(); g.arc(p.x, p.y, 1.8, 0, 7); g.fill();
        [...pts.slice(i + 1), { x: mx, y: my }].forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            g.strokeStyle = `rgba(201,168,76,${.3 * (1 - d / 120)})`;
            g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
          }
        });
      });
    }
    if (!calm) requestAnimationFrame(draw);
  };
  size(); draw();
  addEventListener("resize", () => { size(); if (calm) draw(); });
  $("#hero").addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  if ("IntersectionObserver" in window) new IntersectionObserver(l => visible = l[0].isIntersecting).observe($("#hero"));
})();
