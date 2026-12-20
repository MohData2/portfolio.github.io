(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const C = CHAPITRES, N = C.length, TOT = C.reduce((s, c) => s + c.cards.length, 0);
  const KEY = "histoire-v2";
  let sv = {}; try { sv = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  const lus = new Set(sv.lus || []); let pos = Math.min(N - 1, sv.pos || 0), vuMax = sv.vuMax || 0, bienvenue = sv.b || false;
  const sauve = () => { try { localStorage.setItem(KEY, JSON.stringify({ lus: [...lus], pos, vuMax, b: bienvenue })); } catch (e) {} };
  const key = (c, i) => c + "-" + i;
  const nbLus = c => C[c].cards.filter((_, i) => lus.has(key(c, i))).length;
  const complet = c => nbLus(c) === C[c].cards.length;
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const hdr = $("header");
  const setHH = () => document.documentElement.style.setProperty("--hh", hdr.offsetHeight + "px");
  setHH(); addEventListener("resize", setHH);

  /* ── HUD ── */
  const RANGS = [[0, "Curieux"], [.2, "Explorateur"], [.45, "Analyste"], [.75, "Connaisseur"], [1, "Histoire complète"]];
  const prochain = () => { for (let i = 0; i < N; i++) if (!complet(i)) return i; return -1; };
  const hud = () => {
    const L = lus.size, r = L / TOT;
    $("#compte").textContent = `${L} / ${TOT} souvenirs`;
    $("#jauge").style.width = r * 100 + "%";
    $("#rang").textContent = [...RANGS].reverse().find(x => r >= x[0])[1];
    const p = prochain();
    $("#conseil").innerHTML = p < 0 ? "Tu as tout découvert. Merci d’avoir joué." : `Étape conseillée : <b>${C[p].k}</b>`;
  };

  /* ── carte ── */
  const box = $("#svgbox"); let G = null, layout = "";
  const geo = () => {
    const vert = innerWidth < 760;
    if (vert) { const W = 420, H = 150 + N * 128; return { vert, W, H, pts: C.map((_, i) => [i % 2 ? 315 : 105, 90 + i * 128]) }; }
    const ys = [400, 205, 412, 195, 402, 205, 412, 195, 402, 210];
    return { vert, W: 1200, H: 540, pts: C.map((_, i) => [80 + i * 115, ys[i % ys.length]]) };
  };
  const courbe = pts => {
    const P = [pts[0], ...pts, pts[pts.length - 1]], seg = [];
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      seg.push(`C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`);
    }
    return seg;
  };
  const longueurs = (pts, seg) => {
    const t = document.createElementNS(NS, "path"); const L = [0];
    for (let k = 1; k < pts.length; k++) { t.setAttribute("d", `M${pts[0][0]},${pts[0][1]} ` + seg.slice(0, k).join(" ")); L.push(t.getTotalLength()); }
    return L;
  };
  const construire = () => {
    G = geo(); layout = G.vert ? "v" : "h";
    const seg = courbe(G.pts), d = `M${G.pts[0][0]},${G.pts[0][1]} ` + seg.join(" ");
    G.d = d; G.L = longueurs(G.pts, seg);
    const noeuds = C.map((c, i) => {
      const [x, y] = G.pts[i], haut = !G.vert && y < 330;
      const lx = G.vert ? (x < 200 ? 42 : -42) : 0, ly = G.vert ? -4 : (haut ? -50 : 64), anc = G.vert ? (x < 200 ? "start" : "end") : "middle";
      return `<g class="noeud ${c.ton}" data-i="${i}" tabindex="0" role="button" aria-label="Chapitre ${i + 1} : ${c.k}" transform="translate(${x} ${y})">
<rect class="hit" x="-62" y="${haut ? -72 : -40}" width="124" height="${haut ? 112 : 124}" fill="transparent"/><circle class="onde" r="34"/><rect class="lo" x="-24" y="-24" width="48" height="48" transform="rotate(45)"/><rect class="lo2" x="-14" y="-14" width="28" height="28" transform="rotate(45)"/>
<text class="num" y="1">${String(i + 1).padStart(2, "0")}</text><path class="coche" d="M-8 0l6 6 11-12"/>
<text class="lab" x="${lx}" y="${ly}" text-anchor="${anc}">${c.k}</text><text class="sub" x="${lx}" y="${ly + (haut ? -17 : 18)}" text-anchor="${anc}" data-sub="${i}"></text></g>`;
    }).join("");
    box.innerHTML = `<svg viewBox="0 0 ${G.W} ${G.H}" class="${G.vert ? "vert" : ""}" role="group" aria-label="Carte"><defs><clipPath id="cavatar"><circle r="25"/></clipPath><pattern id="grille" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 0L46 23L23 46L0 23Z" fill="none" stroke="rgba(232,201,122,.07)"/></pattern></defs>
<rect width="${G.W}" height="${G.H}" fill="url(#grille)"/><path class="base" d="${d}"/><path class="fait" id="fait" d="${d}"/>${noeuds}
<g id="av"><g id="avi"><ellipse cy="32" rx="22" ry="6" fill="rgba(0,0,0,.4)"/><circle r="29" fill="#e0bd6b"/><image href="images/IMG_1415.jpeg" x="-34" y="-30" width="68" height="60" clip-path="url(#cavatar)" preserveAspectRatio="xMidYMin slice"/><circle r="25" fill="none" stroke="#0a0f26" stroke-width="2"/></g></g></svg>`;
    G.fait = $("#fait"); G.tot = G.fait.getTotalLength(); G.fait.style.strokeDasharray = G.tot;
    place(pos); majCarte();
    $$(".noeud", box).forEach(n => { n.addEventListener("click", () => aller(+n.dataset.i)); n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aller(+n.dataset.i); } }); });
  };
  const ptAt = L => { const p = $(".base", box).getPointAtLength(L); return [p.x, p.y]; };
  const place = i => { const [x, y] = ptAt(G.L[i]); $("#av", box).setAttribute("transform", `translate(${x} ${y - 6})`); };
  const majCarte = () => {
    const p = prochain();
    $$(".noeud", box).forEach(n => {
      const i = +n.dataset.i;
      n.classList.toggle("fini", complet(i)); n.classList.toggle("part", !complet(i) && nbLus(i) > 0);
      n.classList.toggle("conseil", i === p); n.classList.toggle("ici", i === pos);
      $(`[data-sub="${i}"]`, n).textContent = `${nbLus(i)} / ${C[i].cards.length}`;
    });
    G.fait.style.strokeDashoffset = G.tot - Math.min(G.tot, G.L[Math.min(vuMax, N - 1)] || 0);
  };
  let marche = 0;
  const marcher = (a, b) => new Promise(res => {
    if (a === b || calm) { pos = b; place(b); return res(); }
    const id = ++marche, L0 = G.L[a], L1 = G.L[b], dur = Math.min(2200, 500 + Math.abs(L1 - L0) * 1.6), t0 = performance.now(), avi = $("#avi", box);
    const f = t => {
      if (id !== marche) return res();
      const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const [x, y] = ptAt(L0 + (L1 - L0) * e); $("#av", box).setAttribute("transform", `translate(${x} ${y - 6})`);
      avi.setAttribute("transform", `translate(0 ${-Math.abs(Math.sin(k * Math.PI * (dur / 260))) * 9})`);
      if (k < 1) requestAnimationFrame(f); else { avi.removeAttribute("transform"); pos = b; res(); }
    };
    requestAnimationFrame(f);
  });

  /* ── effets ── */
  const fx = $("#fx");
  const burst = (x, y, n = 16, txt) => {
    if (!calm) for (let k = 0; k < n; k++) {
      const p = document.createElement("i"); p.className = "p";
      const a = Math.random() * 6.283, d = 50 + Math.random() * (n > 20 ? 220 : 110);
      p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px;--r:${Math.random() * 360}deg;background:${["#e8c97a", "#e8c97a", "#2ea05a", "#d2503f"][k % 4]}`;
      fx.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
    if (txt) { const t = document.createElement("span"); t.className = "plus"; t.textContent = txt; t.style.cssText = `left:${x}px;top:${y}px`; fx.appendChild(t); setTimeout(() => t.remove(), 1500); }
  };

  /* ── scène (chapitre) ── */
  const scene = $("#scene"), cartes = $("#cartes"), tiroir = $("#tiroir"), voilet = $("#voilet");
  let cs = -1, cc = -1;
  const art = (c, i, card) => {
    if (card.photo) return `<div class="art photo"><img src="${card.photo}" alt="" loading="lazy"></div>`;
    let s = (cs + 3) * 97 + i * 31, o = ""; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const col = c.ton === "terrain" ? ["#e8c97a", "#2ea05a", "#d2503f"] : ["#e8c97a", "#8fa8ff", "#e8c97a"];
    for (let k = 0; k < 5; k++) o += `<rect x="${-30 - k * 12}" y="${-30 - k * 12}" width="${60 + k * 24}" height="${60 + k * 24}" transform="translate(110 60) rotate(${45 + (i % 3) * 8})" fill="none" stroke="${col[k % 3]}" stroke-opacity="${.75 - k * .12}" stroke-width="${k ? 1.2 : 2}"/>`;
    for (let k = 0; k < 9; k++) o += `<circle cx="${20 + r() * 180}" cy="${12 + r() * 96}" r="${1.5 + r() * 2.5}" fill="${col[k % 3]}" opacity=".7"/>`;
    return `<div class="art"><svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMid slice">${o}</svg></div>`;
  };
  const rendre = () => {
    const c = C[cs];
    $("#sk").textContent = `Chapitre ${cs + 1} / ${N} · ${c.k}`; $("#st").textContent = c.titre; $("#si").textContent = c.intro;
    scene.dataset.ton = c.ton;
    cartes.innerHTML = c.cards.map((card, i) => `<button type="button" class="cj ${lus.has(key(cs, i)) ? "lu" : ""}" data-i="${i}" style="--d:${i * 70}ms">
${art(c, i, card)}<div class="cj-t"><span class="etat">${lus.has(key(cs, i)) ? "Collecté" : "Nouveau"}</span><b>${card.label}</b><p>${card.teaser}</p></div></button>`).join("");
    $$(".cj", cartes).forEach(b => {
      b.addEventListener("click", e => { const r = b.getBoundingClientRect(); ouvrirCarte(+b.dataset.i, e.clientX || r.left + r.width / 2, e.clientY || r.top + 40); });
      if (!calm) { b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -9 + "deg"); b.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 11 + "deg"); }); b.addEventListener("pointerleave", () => { b.style.setProperty("--rx", "0deg"); b.style.setProperty("--ry", "0deg"); }); }
    });
    $("#sa").textContent = `${nbLus(cs)} / ${c.cards.length} souvenirs collectés`;
    $("#tampon").hidden = !complet(cs);
    const pr = cs > 0 ? C[cs - 1] : null, sv = cs < N - 1 ? C[cs + 1] : null;
    $("#sprec").hidden = !pr; if (pr) $("#sprec span").textContent = pr.k;
    $("#ssuiv").hidden = !sv; if (sv) $("#ssuiv span").textContent = sv.k;
    $("#spos").textContent = `${nbLus(cs) === c.cards.length ? "Chapitre terminé" : "À explorer"}`;
  };
  const ouvrirScene = async (i, xy) => {
    cs = i; vuMax = Math.max(vuMax, i); sauve();
    const hh = hdr.offsetHeight, cx = xy ? xy[0] : innerWidth / 2, cy = xy ? xy[1] - hh : 200;
    scene.style.setProperty("--cx", cx + "px"); scene.style.setProperty("--cy", cy + "px");
    rendre(); scene.hidden = false; scene.scrollTop = 0; document.body.classList.add("en-scene");
    scene.classList.remove("ferme"); scene.classList.add("ouvre");
    if (location.hash !== "#c" + (i + 1)) history.pushState({ c: i }, "", "#c" + (i + 1));
    majCarte(); hud();
    setTimeout(() => { const h = $("#st"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }, 100);
  };
  const aller = async i => {
    if (!scene.hidden) return;
    const n = $(`.noeud[data-i="${i}"]`, box), r = n.getBoundingClientRect();
    const nr = n.getBoundingClientRect();
    if (G.vert) n.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    await marcher(pos, i); sauve();
    const r2 = n.getBoundingClientRect();
    ouvrirScene(i, [r2.left + r2.width / 2, r2.top + r2.height / 2]);
  };
  const fermerScene = (hist = true) => {
    if (scene.hidden) return; fermerTiroir();
    scene.classList.remove("ouvre"); scene.classList.add("ferme");
    const fin = () => { scene.hidden = true; scene.classList.remove("ferme"); document.body.classList.remove("en-scene"); majCarte(); hud(); const n = $(`.noeud[data-i="${cs}"]`, box); n && n.focus({ preventScroll: true }); };
    calm ? fin() : setTimeout(fin, 520);
    if (hist && /^#c\d+$/.test(location.hash)) history.pushState({}, "", location.pathname);
  };
  const versChapitre = async i => {
    if (i < 0 || i >= N) return; fermerTiroir();
    scene.classList.remove("ouvre"); void scene.offsetWidth; cs = i; vuMax = Math.max(vuMax, i); pos = i; place(i); sauve();
    rendre(); scene.scrollTop = 0; scene.classList.add("ouvre"); history.pushState({ c: i }, "", "#c" + (i + 1)); majCarte(); hud();
  };
  $("#retour").onclick = () => fermerScene();
  $("#sprec").onclick = () => versChapitre(cs - 1); $("#ssuiv").onclick = () => versChapitre(cs + 1);

  /* ── tiroir (détail d'une carte) ── */
  const compter = s => { const n = +s.dataset.n; if (calm || n < 10) { s.textContent = n.toLocaleString("fr-FR"); return; } const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1100); s.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString("fr-FR"); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const ouvrirCarte = (i, x, y) => {
    cc = i; const card = C[cs].cards[i], k = key(cs, i), neuf = !lus.has(k);
    $("#tc").innerHTML = `<p class="kicker">Chapitre ${cs + 1} · ${C[cs].k}</p><h3>${card.label}</h3><div class="contenu">${card.html}</div>`;
    $$("strong[data-n]", tiroir).forEach(compter);
    tiroir.hidden = false; voilet.hidden = false; void tiroir.offsetWidth; tiroir.classList.add("on"); voilet.classList.add("on"); tiroir.scrollTop = 0;
    $("#tp").hidden = i === 0; $("#tn").hidden = i === C[cs].cards.length - 1;
    if (neuf) {
      const avant = complet(cs); lus.add(k); sauve();
      const b = $(`.cj[data-i="${i}"]`, cartes); b.classList.add("lu"); $(".etat", b).textContent = "Collecté";
      burst(x, y, 18, "+1 souvenir"); hud(); $("#sa").textContent = `${nbLus(cs)} / ${C[cs].cards.length} souvenirs collectés`;
      if (!avant && complet(cs)) setTimeout(() => { $("#tampon").hidden = false; $("#tampon").classList.remove("tape"); void $("#tampon").offsetWidth; $("#tampon").classList.add("tape"); const r = $("#tampon").getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 34); $("#spos").textContent = "Chapitre terminé"; if (lus.size === TOT) setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 60, "Histoire complète"), 700); }, 650);
    }
  };
  const fermerTiroir = () => { if (tiroir.hidden) return; tiroir.classList.remove("on"); voilet.classList.remove("on"); setTimeout(() => { tiroir.hidden = true; voilet.hidden = true; }, calm ? 0 : 380); };
  $("#tx").onclick = fermerTiroir; voilet.onclick = fermerTiroir;
  $("#tp").onclick = () => ouvrirCarte(cc - 1, innerWidth - 260, 120); $("#tn").onclick = () => ouvrirCarte(cc + 1, innerWidth - 260, 120);

  /* ── photos agrandies ── */
  const lb = $("#lb"), img = $("img", lb), cap = $("figcaption", lb); let gal = [], gi = 0;
  const montrer = () => { const p = gal[gi]; img.src = p.dataset.src; img.alt = p.dataset.cap; cap.textContent = `${p.dataset.cap}  ·  ${gi + 1} / ${gal.length}`; };
  document.addEventListener("click", e => {
    const p = e.target.closest(".pola");
    if (p) { gal = $$(".pola", p.parentElement); gi = gal.indexOf(p); montrer(); lb.hidden = false; $(".lb-x").focus(); return; }
    if (e.target.closest(".lb-x") || e.target === lb) lb.hidden = true;
    else if (e.target.closest(".lb-n")) { gi = (gi + 1) % gal.length; montrer(); } else if (e.target.closest(".lb-p")) { gi = (gi - 1 + gal.length) % gal.length; montrer(); }
  });

  /* ── clavier et historique ── */
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!lb.hidden) { if (e.key === "Escape") lb.hidden = true; if (e.key === "ArrowRight") { gi = (gi + 1) % gal.length; montrer(); } if (e.key === "ArrowLeft") { gi = (gi - 1 + gal.length) % gal.length; montrer(); } return; }
    if (e.key === "Escape") { if (!tiroir.hidden) fermerTiroir(); else if (!scene.hidden) fermerScene(); return; }
    if (!scene.hidden && tiroir.hidden) { if (e.key === "ArrowRight") versChapitre(cs + 1); if (e.key === "ArrowLeft") versChapitre(cs - 1); }
    if (!tiroir.hidden) { if (e.key === "ArrowRight" && cc < C[cs].cards.length - 1) ouvrirCarte(cc + 1, innerWidth - 260, 120); if (e.key === "ArrowLeft" && cc > 0) ouvrirCarte(cc - 1, innerWidth - 260, 120); }
  });
  addEventListener("popstate", () => {
    const m = /^#c(\d+)$/.exec(location.hash);
    if (m && +m[1] <= N) { if (scene.hidden) { pos = +m[1] - 1; place(pos); ouvrirScene(+m[1] - 1); } else if (cs !== +m[1] - 1) versChapitre(+m[1] - 1); }
    else if (!scene.hidden) fermerScene(false);
  });
  addEventListener("resize", () => { const l = innerWidth < 760 ? "v" : "h"; if (l !== layout) construire(); });

  /* ── démarrage ── */
  $("#reset").onclick = () => { if (!confirm("Effacer ta progression et recommencer ?")) return; lus.clear(); pos = 0; vuMax = 0; sauve(); construire(); hud(); };
  const bv = $("#bienvenue"); if (bienvenue) bv.hidden = true;
  $("#ok").onclick = () => { bienvenue = true; sauve(); bv.classList.add("part"); setTimeout(() => bv.hidden = true, 400); };
  construire(); hud();
  const m = /^#c(\d+)$/.exec(location.hash);
  if (m && +m[1] <= N) { bv.hidden = true; pos = +m[1] - 1; place(pos); ouvrirScene(+m[1] - 1); }
})();
