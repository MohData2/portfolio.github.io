(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = s => [...document.querySelectorAll(s)];
  const perso = document.body.classList.contains("perso") && !document.body.classList.contains("home");
  const NS = "http://www.w3.org/2000/svg";
  const etoile = c => `<svg viewBox="-50 -50 100 100"><g fill="none" stroke="${c}" stroke-width="2.4"><rect x="-26" y="-26" width="52" height="52"/><rect x="-26" y="-26" width="52" height="52" transform="rotate(45)"/><circle r="9"/></g></svg>`;
  const losange = c => `<svg viewBox="-50 -50 100 100"><g fill="none" stroke="${c}" stroke-width="1.6"><rect x="-30" y="-30" width="60" height="60" transform="rotate(45)"/><rect x="-18" y="-18" width="36" height="36" transform="rotate(45)"/></g></svg>`;
  const courbes = `<svg viewBox="0 0 400 200" preserveAspectRatio="none"><g fill="none" stroke="#a67c2e" stroke-width="2" opacity=".5"><polyline points="0,170 60,130 120,150 190,70 260,95 330,30 400,50"/><polyline points="0,190 80,160 150,175 230,120 300,140 400,90" stroke="#293358"/></g><g fill="#c9a85c"><circle cx="60" cy="130" r="5"/><circle cx="190" cy="70" r="5"/><circle cx="330" cy="30" r="5"/></g></svg>`;
  const constellation = () => {
    const pts = Array.from({ length: 16 }, (_, i) => [(i * 137) % 400, (i * 71 + 30) % 220]);
    const l = pts.flatMap((a, i) => pts.slice(i + 1).filter(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 95).map(b => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`)).join("");
    return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet"><g stroke="#e8c97a" stroke-width="1" opacity=".35">${l}</g><g fill="#e8c97a" opacity=".8">${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join("")}</g></svg>`;
  };
  const el = (html, css, v, cls = "") => {
    const d = document.createElement("div");
    d.className = cls; d.innerHTML = html; d.style.cssText = css;
    if (v) d.dataset.v = v;
    return d;
  };
  const decor = (sec, items) => {
    const d = document.createElement("div");
    d.className = "decor"; d.setAttribute("aria-hidden", "true");
    items.forEach(i => d.appendChild(i));
    sec.prepend(d);
  };

  /* décors par section */
  const O = "#c9a85c", V = "#2ea05a", R = "#c0392b";
  const bl = (cls, css, v) => el("", css, v, "blob " + cls);
  const fm = (svg, css, v, anim) => el(svg, css, v, "forme " + anim);
  const d = id => document.getElementById(id);
  if (!perso) {
    if (d("stage")) decor(d("stage"), [bl("bleu", "left:-180px;top:5%", .12), bl("or", "right:-200px;bottom:-100px", -.1), fm(losange("#293358"), "right:6%;top:12%;width:150px;height:150px", -.2, "tourne")]);
    if (d("sae")) decor(d("sae"), [bl("or", "right:-160px;top:10%", .1), bl("bleu", "left:-220px;bottom:0", -.12), fm(courbes, "right:3%;bottom:6%;width:340px;height:170px", -.15, "vole")]);
    if (d("competences")) decor(d("competences"), [fm(constellation(), "right:0;top:0;width:min(520px,60%);height:300px;opacity:.55", .06, ""), fm(etoile("#e8c97a"), "left:4%;bottom:8%;width:190px;height:190px;opacity:.28", -.2, "tourne")]);
    $$(".tete").forEach(t => decor(t, [bl("bleu", "left:-120px;top:-160px;opacity:.35", .15), fm(losange("#e8c97a"), "right:8%;top:14%;width:130px;height:130px", -.25, "tourne"), fm(losange("#e8c97a"), "left:7%;bottom:10%;width:70px;height:70px", .2, "vole")]));
  } else {
    $$(".tete").forEach(t => decor(t, [bl("or", "left:-150px;top:-120px", .15), bl("vert", "right:-160px;top:-100px;opacity:.28", -.12), bl("rouge", "left:35%;bottom:-260px;opacity:.2", .1), fm(etoile(O), "left:9%;top:22%;width:120px;height:120px", .22, "tourne"), fm(etoile(O), "right:9%;top:32%;width:90px;height:90px", -.25, "vole"), fm(losange(V), "right:22%;bottom:12%;width:50px;height:50px;opacity:.5", .3, "vole"), fm(losange(R), "left:24%;bottom:14%;width:44px;height:44px;opacity:.5", -.3, "tourne")]));
    const cfg = { presentation: [["or", "right:-200px;top:10%"], ["vert", "left:-240px;bottom:-60px;opacity:.25"]], projets: [["rouge", "left:-220px;top:20%;opacity:.2"], ["or", "right:-200px;bottom:0"]], bilan: [["or", "left:-100px;top:-40px"], ["vert", "right:-200px;bottom:-80px;opacity:.25"]] };
    Object.entries(cfg).forEach(([id, bs]) => d(id) && decor(d(id), [...bs.map(([c, s], i) => bl(c, s, i ? -.1 : .12)), fm(etoile(O), `${id === "projets" ? "right:5%;top:8%" : "left:3%;bottom:10%"};width:160px;height:160px;opacity:.4`, -.18, "tourne")]));
    /* ornements entre les sections */
    $$(".filet").forEach(f => { f.replaceWith(Object.assign(document.createElement("div"), { className: "ornement", innerHTML: "<i></i>", ariaHidden: "true" })); });
  }

  /* vagues entre les sections du parcours */
  if (!perso) {
    const secs = $$("#stage,#sae,#competences");
    secs.slice(0, -1).forEach((s, i) => {
      const bg = getComputedStyle(secs[i + 1]).backgroundColor;
      const w = document.createElement("div");
      w.className = "vague"; w.setAttribute("aria-hidden", "true");
      w.style.color = bg === "rgba(0, 0, 0, 0)" ? "#fbf7ea" : bg;
      w.innerHTML = `<svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 60V32C120 8 240 4 360 20s240 34 360 22 240-38 360-34 240 22 360 36V60Z"/></svg>`;
      s.appendChild(w);
    });
    if (d("competences")) d("competences").style.color = "#f6efdc";
  }

  /* accueil : rayons, étincelles, halo */
  const seuil = document.querySelector(".seuil");
  if (seuil) {
    const r = document.createElement("div");
    r.className = "rayons"; r.setAttribute("aria-hidden", "true");
    seuil.prepend(r);
    if (!calme) {
      const n = innerWidth < 700 ? 12 : 26;
      const dec = document.createElement("div");
      dec.className = "decor"; dec.setAttribute("aria-hidden", "true");
      for (let i = 0; i < n; i++) {
        const e = document.createElement("span");
        e.className = "etincelle";
        e.style.cssText = `left:${Math.random() * 100}%;--t:${2 + Math.random() * 3}px;--d:${9 + Math.random() * 9}s;--r:${-Math.random() * 14}s;--x:${(Math.random() - .5) * 120}px`;
        dec.appendChild(e);
      }
      seuil.prepend(dec);
      seuil.addEventListener("pointermove", e => {
        const b = seuil.getBoundingClientRect();
        seuil.style.setProperty("--sx", e.clientX - b.left + "px");
        seuil.style.setProperty("--sy", e.clientY - b.top + "px");
      });
    }
  }

  /* profondeur : les décors bougent plus lentement que la page */
  if (!calme) {
    const items = $$(".decor [data-v]");
    const hostes = new Map(items.map(i => [i, i.closest(".section,.tete,.seuil")]));
    let att = false;
    const maj = () => {
      att = false;
      items.forEach(i => {
        const b = hostes.get(i).getBoundingClientRect();
        if (b.bottom < -200 || b.top > innerHeight + 200) return;
        i.style.transform = `translate3d(0,${(b.top + b.height / 2 - innerHeight / 2) * i.dataset.v}px,0)`;
      });
    };
    addEventListener("scroll", () => { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }
})();
