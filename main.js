(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- hero letters + roles ---------- */
  $$(".hero-name .ch").forEach((c, i) => {
    c.style.setProperty("--i", i);
    const pop = () => { c.classList.add("pop"); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove("pop"), 420); };
    c.addEventListener("pointerenter", pop);
    c.addEventListener("pointerdown", pop);
  });
  $(".hero-name").style.pointerEvents = "auto";
  const roles = ["photographer", "videographer", "snowboarder", "surfer", "poli sci student", "side project builder"];
  const roleEl = $("#role");
  let ri = 0;
  if (!reduce) setInterval(() => {
    roleEl.classList.add("out");
    setTimeout(() => { ri = (ri + 1) % roles.length; roleEl.textContent = roles[ri]; roleEl.classList.remove("out"); }, 300);
  }, 2200);

  /* ---------- particles ---------- */
  const hero = $("#hero"), cv = $("#snow"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, flakes = [], sparks = [], mode = "snow", running = false, visible = true, t = 0;
  const ptr = { x: -9999, y: -9999, down: false, active: false };
  const small = () => innerWidth < 700;
  const COLORS = { snow: ["255,255,255", "220,240,255", "200,230,255"], surf: ["165,243,252", "103,232,249", "255,255,255"], glow: ["167,139,250", "103,232,249", "216,204,255"] };

  function makeFlake(randomY) {
    const r = Math.random() * 2.2 + 0.6;
    return { x: Math.random() * W, y: randomY ? Math.random() * H : -10, r, vx: 0, vy: 0, ph: Math.random() * 6.28, a: Math.random() * 0.6 + 0.35, c: Math.floor(Math.random() * 3), z: r / 2.8 };
  }
  function resize() {
    const rect = hero.getBoundingClientRect();
    W = rect.width; H = rect.height;
    dpr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(Math.max((W * H) / 7500, 50), small() ? 90 : 180));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
    if (reduce) draw();
  }

  function burst(x, y) {
    for (const f of flakes) {
      const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < 220) { const k = (1 - d / 220) * 9; f.vx += (dx / d) * k; f.vy += (dy / d) * k; }
    }
    const n = small() ? 14 : 24;
    for (let i = 0; i < n && sparks.length < 80; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.3, s = Math.random() * 3 + 2;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: i % 2 ? "167,139,250" : "103,232,249" });
    }
    ring = { x, y, r: 0, a: 1 };
  }
  let ring = null;

  function step() {
    t += 1;
    const wind = Math.sin(t * 0.004) * 0.3;
    for (const f of flakes) {
      // pointer interaction
      if (ptr.active) {
        const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy;
        if (ptr.down && d2 < 260 * 260) { // hold = vortex pull
          const d = Math.sqrt(d2) || 1;
          f.vx += (-dx / d) * 0.35 + (-dy / d) * 0.5; f.vy += (-dy / d) * 0.35 + (dx / d) * 0.5;
        } else if (d2 < 120 * 120) { // move = push away
          const d = Math.sqrt(d2) || 1, k = (1 - d / 120) * 1.6;
          f.vx += (dx / d) * k; f.vy += (dy / d) * k;
        }
      }
      f.vx *= 0.94; f.vy *= 0.94;
      if (mode === "snow") {
        f.x += f.vx + wind + Math.sin(t * 0.01 + f.ph) * 0.35 * f.z;
        f.y += f.vy + 0.35 + f.z * 0.9;
      } else if (mode === "surf") {
        f.x += f.vx + 0.6 + f.z * 1.4;
        f.y += f.vy + Math.sin(t * 0.02 + f.ph) * 0.3;
      } else {
        f.x += f.vx + Math.sin(t * 0.006 + f.ph) * 0.3;
        f.y += f.vy - 0.25 - f.z * 0.4;
      }
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
      if (f.y < -12) { f.y = H + 8; f.x = Math.random() * W; }
      if (f.x > W + 10) f.x = -10;
      if (f.x < -12) f.x = W + 8;
    }
    for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vy *= 0.95; s.life -= 0.022; }
    sparks = sparks.filter(s => s.life > 0);
    if (ring) { ring.r += 9; ring.a -= 0.035; if (ring.a <= 0) ring = null; }
  }

  function drawWaves() {
    const base = H * 0.78;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      const amp = 14 + k * 6, len = 0.012 - k * 0.0018, sp = 0.025 + k * 0.006, y0 = base + k * 26;
      for (let x = 0; x <= W; x += 8) {
        let y = y0 + Math.sin(x * len + t * sp + k) * amp + Math.sin(x * 0.03 + t * 0.04) * 3;
        if (ptr.active) { const d = x - ptr.x; y -= Math.exp(-(d * d) / 9000) * (ptr.down ? 70 : 34) * (1 - k * 0.15); }
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, y0 - amp, 0, H);
      g.addColorStop(0, k % 2 ? "rgba(103,232,249,0.22)" : "rgba(124,58,237,0.24)");
      g.addColorStop(1, "rgba(5,4,10,0)");
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = k % 2 ? "rgba(165,243,252,0.55)" : "rgba(167,139,250,0.55)";
      ctx.lineWidth = 1.5; ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (mode === "surf") drawWaves();
    const cols = COLORS[mode];
    if (mode === "glow") {
      ctx.globalCompositeOperation = "lighter";
      const max = small() ? 80 : 110;
      for (let i = 0; i < flakes.length; i++) {
        const a = flakes[i];
        for (let j = i + 1; j < flakes.length; j++) {
          const b = flakes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < max * max) { ctx.strokeStyle = "rgba(167,139,250," + (0.18 * (1 - Math.sqrt(d2) / max)).toFixed(3) + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
    }
    for (const f of flakes) {
      const r = mode === "glow" ? f.r * 1.4 : f.r;
      ctx.fillStyle = "rgba(" + cols[f.c] + "," + f.a + ")";
      ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 6.283); ctx.fill();
      if (f.r > 2 || mode === "glow") { ctx.fillStyle = "rgba(" + cols[f.c] + "," + (f.a * 0.15) + ")"; ctx.beginPath(); ctx.arc(f.x, f.y, r * 3, 0, 6.283); ctx.fill(); }
    }
    ctx.globalCompositeOperation = "lighter";
    for (const s of sparks) { ctx.fillStyle = "rgba(" + s.c + "," + s.life + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * s.life + 0.6, 0, 6.283); ctx.fill(); }
    if (ring) { ctx.strokeStyle = "rgba(165,243,252," + ring.a * 0.6 + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 6.283); ctx.stroke(); }
    if (ptr.down && ptr.active) { const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 90); g.addColorStop(0, "rgba(167,139,250,.35)"); g.addColorStop(1, "rgba(167,139,250,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ptr.x, ptr.y, 90, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over";
  }
  function loop() {
    if (!running) return;
    step(); draw();
    requestAnimationFrame(loop);
  }
  function setRunning() {
    const should = visible && !document.hidden && !reduce;
    if (should && !running) { running = true; requestAnimationFrame(loop); }
    else if (!should) running = false;
  }
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  hero.addEventListener("pointermove", e => { [ptr.x, ptr.y] = local(e); ptr.active = true; });
  hero.addEventListener("pointerdown", e => {
    if (e.target.closest("a,button")) return;
    [ptr.x, ptr.y] = local(e); ptr.active = true; ptr.down = true; burst(ptr.x, ptr.y);
  });
  const up = () => { ptr.down = false; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  hero.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { ptr.active = false; ptr.down = false; } });
  hero.addEventListener("touchend", () => setTimeout(() => { ptr.active = false; }, 600), { passive: true });

  $$(".mode-btn").forEach(b => b.addEventListener("click", () => {
    $$(".mode-btn").forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
    mode = b.dataset.mode;
    for (const f of flakes) { f.vx += (Math.random() - 0.5) * 8; f.vy += (Math.random() - 0.5) * 8; }
    if (reduce) draw();
  }));

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; setRunning(); }).observe(hero);
  document.addEventListener("visibilitychange", setRunning);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
  resize(); setRunning();

  /* ---------- nav, progress, cursor ---------- */
  const nav = $(".nav"), bar = $(".progress span"), menuBtn = $(".menu-btn"), menu = $("#menu");
  const tlLine = $(".tl-line span"), tl = $(".timeline");
  let ticking = false;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    nav.classList.toggle("scrolled", y > 30);
    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.7 - r.top) / r.height, 0), 1);
    tlLine.style.setProperty("--p", p.toFixed(3));
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  const setMenu = open => { menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); document.body.style.overflow = open ? "hidden" : ""; };
  menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("#menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  if (fine && !reduce) {
    const glow = $(".cursor-glow"); let gx = 0, gy = 0, cx = 0, cy = 0, gOn = false;
    addEventListener("pointermove", e => { gx = e.clientX; gy = e.clientY; if (!gOn) { gOn = true; requestAnimationFrame(follow); } });
    function follow() { cx += (gx - cx) * 0.15; cy += (gy - cy) * 0.15; glow.style.transform = "translate3d(" + cx + "px," + cy + "px,0)"; if (Math.abs(gx - cx) + Math.abs(gy - cy) > 0.5) requestAnimationFrame(follow); else gOn = false; }
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); el.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.25 + "px," + (e.clientY - r.top - r.height / 2) * 0.35 + "px)"; });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    $$(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = "perspective(800px) rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)"; });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- reveal on scroll ---------- */
  const groups = new Map();
  $$(".reveal").forEach(el => { const p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1); el.style.setProperty("--rd", (i % 4) * 0.08 + "s"); });
  const io = new IntersectionObserver(ens => ens.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .tl-item").forEach(el => io.observe(el));

  /* ---------- gallery + lightbox ---------- */
  const tiles = $$(".tile");
  $$(".filter").forEach(b => b.addEventListener("click", () => {
    $$(".filter").forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-selected", x === b); });
    const f = b.dataset.filter;
    tiles.forEach(tile => tile.classList.toggle("hide", f !== "all" && tile.dataset.type !== f));
  }));
  tiles.forEach(tile => tile.addEventListener("pointermove", e => { const r = tile.getBoundingClientRect(); tile.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%"); tile.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%"); }));

  const lb = $("#lightbox"), lbMedia = $("#lbMedia"), lbCap = $("#lbCap"), stage = $(".lb-stage");
  let cur = 0, lastFocus = null;
  const shown = () => tiles.filter(x => !x.classList.contains("hide"));
  function render() {
    const list = shown(), tile = list[cur];
    lbMedia.style.setProperty("--g", getComputedStyle(tile).getPropertyValue("--g"));
    const isVid = tile.dataset.type === "video";
    lbMedia.innerHTML = (isVid ? '<span class="play" style="position:relative;top:auto;left:auto;margin:0"></span>' : "") + '<span class="pending">PENDING</span><span class="msg">' + (isVid ? "Video" : "Photo") + " goes here</span>";
    lbCap.textContent = tile.dataset.title + "  ·  " + (cur + 1) + " / " + list.length;
  }
  function openLb(tile) {
    cur = shown().indexOf(tile); lastFocus = tile; render();
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add("open"));
    document.body.style.overflow = "hidden"; $(".lb-close").focus();
  }
  function closeLb() {
    lb.classList.remove("open"); document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; stage.style.transform = ""; stage.style.opacity = ""; }, reduce ? 0 : 350);
    lastFocus && lastFocus.focus({ preventScroll: true });
  }
  function nav2(d) {
    const n = shown().length; cur = (cur + d + n) % n;
    stage.style.transition = "none"; stage.style.transform = "translateX(" + d * 40 + "px)"; stage.style.opacity = "0";
    render();
    requestAnimationFrame(() => requestAnimationFrame(() => { stage.style.transition = ""; stage.style.transform = ""; stage.style.opacity = ""; }));
  }
  tiles.forEach(tile => tile.addEventListener("click", () => openLb(tile)));
  $(".lb-close").addEventListener("click", closeLb);
  $(".lb-prev").addEventListener("click", () => nav2(-1));
  $(".lb-next").addEventListener("click", () => nav2(1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => {
    if (lb.hidden) { if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false); return; }
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowRight") nav2(1);
    else if (e.key === "ArrowLeft") nav2(-1);
    else if (e.key === "Tab") { const f = $$("button", lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let sx = 0, sy = 0, sw = false;
  lb.addEventListener("touchstart", e => { if (e.target.closest("button")) return; sw = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; stage.style.transition = "none"; }, { passive: true });
  lb.addEventListener("touchmove", e => { if (!sw) return; const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy; stage.style.transform = Math.abs(dy) > Math.abs(dx) ? "translateY(" + Math.max(dy, 0) + "px)" : "translateX(" + dx + "px)"; stage.style.opacity = String(1 - Math.min(Math.abs(Math.abs(dy) > Math.abs(dx) ? dy : dx) / 400, 0.6)); }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (!sw) return; sw = false; stage.style.transition = "";
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (dy > 90 && dy > Math.abs(dx)) closeLb();
    else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) nav2(dx < 0 ? 1 : -1);
    else { stage.style.transform = ""; stage.style.opacity = ""; }
  });

  /* ---------- youtube lite embeds ---------- */
  $$(".video").forEach(v => {
    const id = (v.dataset.ytId || "").trim(), title = v.dataset.title || "Video";
    if (!/^[\w-]{11}$/.test(id)) {
      v.classList.add("pending-video");
      v.innerHTML = '<span class="pending">PENDING</span><span>' + title + '</span><small>YouTube link coming soon</small>';
      return;
    }
    v.innerHTML = '<button class="ytbtn" aria-label="Play ' + title + '"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"><span class="play"></span></button>';
    v.querySelector("button").addEventListener("click", () => {
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1" title="' + title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    });
  });

  /* ---------- flip cards ---------- */
  $$(".card").forEach(c => c.addEventListener("click", () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true")));
})();
