/* Motif géométrique doré qui réagit à la souris (héros, en-têtes, histoire) */
(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fin = matchMedia("(pointer: coarse)").matches;
  const TEINTES = {
    or:      { base: [232, 201, 122], a0: .10, a1: .85, fond: false },
    clair:   { base: [166, 124, 46],  a0: .13, a1: .75, fond: false },
    perso:   { base: [232, 201, 122], a0: .10, a1: .85, fond: true }
  };
  const VERT = [46, 160, 90], ROUGE = [210, 80, 63];
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));

  const monter = host => {
    const T = TEINTES[host.dataset.motif] || TEINTES.or;
    const cv = document.createElement("canvas");
    cv.className = "motif-cv"; cv.setAttribute("aria-hidden", "true");
    host.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, cell = 44, vals = [], souris = { x: -999, y: -999 }, actif = false, vu = true, raf = 0;
    const R = () => Math.max(150, Math.min(240, W * .16));

    const taille = () => {
      const r = host.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(1.5, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      cell = W < 600 ? 36 : 46;
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
      vals = new Float32Array(cols * rows);
      base = null; dessiner(true);
    };

    const forme = (x, y, s, rot, col, a) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`;
      ctx.lineWidth = 1.2;
      const h = s * .5;
      ctx.rotate(Math.PI / 4); ctx.strokeRect(-h, -h, s, s);          // losange
      ctx.strokeRect(-h * .55, -h * .55, s * .55, s * .55);             // carré intérieur
      if (a > .35) { ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a * .55})`; ctx.fillRect(-1.6, -1.6, 3.2, 3.2); }
      ctx.restore();
    };

    let base = null;
    const cellule = (i, j) => {
      const v = vals[j * cols + i], x = i * cell + cell / 2, y = j * cell + cell / 2;
      let col = T.base;
      if (T.fond && v > .25) col = mix(T.base, (i + j) % 2 ? VERT : ROUGE, Math.min(1, (v - .25) * 1.4));
      forme(x, y, cell * (.42 + v * .5), v * Math.PI / 2, col, T.a0 + v * (T.a1 - T.a0));
    };
    const dessiner = (tout) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (tout || !base) {
        /* motif au repos, dessiné une seule fois puis recopié */
        ctx.clearRect(0, 0, W, H);
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cellule(i, j);
        base = document.createElement("canvas"); base.width = cv.width; base.height = cv.height;
        base.getContext("2d").drawImage(cv, 0, 0);
        return;
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(base, 0, 0); ctx.restore();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        if (vals[j * cols + i] < .004) continue;
        const x = i * cell, y = j * cell;
        ctx.clearRect(x - 4, y - 4, cell + 8, cell + 8);
        cellule(i, j);
      }
    };

    const pas = () => {
      let bouge = false;
      const r = R();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i, d = Math.hypot(i * cell + cell / 2 - souris.x, j * cell + cell / 2 - souris.y);
        let cible = actif ? Math.max(0, 1 - d / r) : 0; cible *= cible;
        const v = vals[k], n = v + (cible - v) * .14;
        if (Math.abs(n - v) > .002) { vals[k] = n; bouge = true; } else vals[k] = cible;
      }
      dessiner();
      raf = bouge && vu ? requestAnimationFrame(pas) : 0;
    };
    const lancer = () => { if (!raf) raf = requestAnimationFrame(pas); };

    const bouger = e => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      actif = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      souris.x = x; souris.y = y; lancer();
    };
    if (!calme) {
      addEventListener("pointermove", bouger, { passive: true });
      document.addEventListener("pointerleave", () => { actif = false; lancer(); });
      /* au toucher : une petite vague au chargement pour montrer l'effet */
      if (fin) {
        let t = 0; const vague = () => { souris.x = (t * 6) % W; souris.y = H * .35 + Math.sin(t / 9) * H * .18; actif = true; lancer(); if (++t < 150) requestAnimationFrame(vague); else { actif = false; lancer(); } };
        setTimeout(vague, 600);
      }
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(l => { vu = l[0].isIntersecting; if (vu && !base) taille(); }).observe(host);
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (host.offsetWidth) taille(); }).observe(host);
    taille();
  };
  const go = () => document.querySelectorAll("[data-motif]").forEach(monter);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
