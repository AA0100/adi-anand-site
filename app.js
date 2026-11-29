/* adi-anand.site · no build step, no dependencies. */
(() => {
  "use strict";
  const S = window.SITE;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
  const byId = (id) => S.products.find((p) => p.id === id);

  /* ---------- preferences ---------- */
  const KEY = "adi-site";
  const prefs = Object.assign({ theme: "night", mode: "dark", persona: null, motion: "on", tourSeen: false }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  const save = () => localStorage.setItem(KEY, JSON.stringify(prefs));
  const applyPrefs = () => {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme; root.dataset.mode = prefs.mode; root.dataset.motion = prefs.motion;
    $("#themeSel").value = prefs.theme;
    $("#modeBtn").textContent = prefs.mode === "dark" ? "☾" : "☀";
    $("#modeBtn").setAttribute("aria-label", prefs.mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
    $("#motionBtn").setAttribute("aria-pressed", prefs.motion === "off");
    Art.recolorAll();
  };

  /* ---------- toast, sonar ---------- */
  let toastT;
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); };
  const sonar = (x, y) => { if (reduced()) return; const s = h("div", { class: "sonar", style: `left:${x}px;top:${y}px` }); document.body.append(s); setTimeout(() => s.remove(), 900); };
  document.addEventListener("click", (e) => { if (e.target.closest(".pcard,.persona-card,.tl-block,.disc-card,.cl,.flow-step")) sonar(e.clientX, e.clientY); });

  /* ---------- procedural art ---------- */
  const Art = (() => {
    const inst = new Set();
    let visible = new Set();
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); }), { rootMargin: "60px" });
    const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const pal = () => ({ acc: cssVar("--acc"), ink: cssVar("--ink"), mut: cssVar("--mut"), line: cssVar("--line-strong"), oil: cssVar("--oil"), water: cssVar("--water"), gas: cssVar("--gas"), pressure: cssVar("--pressure"), violet: cssVar("--violet"), amber: cssVar("--amber"), green: cssVar("--green"), teal: cssVar("--teal"), blue: cssVar("--blue"), cyan: cssVar("--cyan"), card: cssVar("--card"), grid: cssVar("--chart-grid"), bg: cssVar("--bg") });
    const alpha = (hex, a) => { if (hex.startsWith("rgb")) return hex.replace(/rgba?\(([^)]+)\)/, (m, g) => `rgba(${g.split(",").slice(0, 3).join(",")},${a})`); const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return `rgba(${r},${g},${b},${a})`; };

    const kinds = {
      field(ctx, w, hgt, t, P, st) {
        if (!st.w) { const r = rand(148); st.w = []; for (let i = 0; i < 35; i++) st.w.push({ x: .12 + r() * .76, y: .12 + r() * .76, inj: i >= 27, ph: r() * 6.28, dx: (r() - .5) * .004, dy: (r() - .5) * .004 }); st.e = []; st.w.filter((q) => q.inj).forEach((inj) => { const near = st.w.filter((q) => !q.inj).map((p) => ({ p, d: Math.hypot(p.x - inj.x, p.y - inj.y) })).sort((a, b) => a.d - b.d); near.slice(0, 3).forEach((n) => st.e.push({ a: inj, b: n.p, far: false })); const f = near[5 + Math.floor(r() * 4)]; if (f) st.e.push({ a: inj, b: f.p, far: true }); }); }
        const cx = w / 2, cy = hgt / 2, R = Math.min(w, hgt) * .5;
        const mx = (st.mx || 0) * 10, my = (st.my || 0) * 10;
        const pos = (q) => ({ x: cx + (q.x - .5) * R * 1.9 + mx * (q.x - .5) + Math.sin(t * .3 + q.ph) * 2, y: cy + (q.y - .5) * R * 1.9 + my * (q.y - .5) + Math.cos(t * .25 + q.ph) * 2 });
        ctx.lineWidth = 1;
        st.e.forEach((e, i) => { const a = pos(e.a), b = pos(e.b); ctx.strokeStyle = alpha(e.far ? P.violet : P.acc, e.far ? .5 : .3); ctx.setLineDash(e.far ? [3, 7] : [1.5, 9]); ctx.lineDashOffset = -t * 18 - i * 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
        ctx.setLineDash([]);
        st.w.forEach((q, i) => { const p = pos(q); const r = q.inj ? 4.2 : 3; ctx.fillStyle = q.inj ? P.water : P.acc; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10 + Math.sin(t * 1.4 + q.ph) * 5; ctx.beginPath(); if (q.inj) { ctx.moveTo(p.x, p.y - r - 1); ctx.lineTo(p.x + r, p.y + r); ctx.lineTo(p.x - r, p.y + r); ctx.closePath(); } else ctx.arc(p.x, p.y, r, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; });
      },
      fan(ctx, w, hgt, t, P, st) {
        if (!st.h) { const r = rand(7); st.h = []; let v = .78; for (let i = 0; i < 60; i++) { v = v * .992 + (r() - .5) * .03; st.h.push(clamp(v, .2, .95)); } }
        const pad = 18, x0 = pad, x1 = w - pad, y0 = 22, y1 = hgt - 18, split = x0 + (x1 - x0) * .55;
        const X = (i, n) => x0 + (i / (n - 1)) * (x1 - x0), Y = (v) => y1 - v * (y1 - y0);
        ctx.strokeStyle = P.grid; ctx.lineWidth = 1; for (let g = 0; g <= 4; g++) { const y = y0 + g * (y1 - y0) / 4; ctx.beginProgress = 0; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
        const n = 100; const prog = reduced() ? 1 : clamp((t % 9) / 5, 0, 1);
        const last = st.h[st.h.length - 1];
        const p50 = (i) => last * Math.exp(-(i - 59) * .006) * (1 + .02 * Math.sin(i * .3));
        const wd = (i) => .02 + (i - 59) * .0045;
        ctx.beginPath(); for (let i = 59; i < n; i++) { const xi = X(i, n); if (xi > split + (x1 - split) * prog) break; ctx.lineTo(xi, Y(p50(i) + wd(i) * 1.6)); } for (let i = n - 1; i >= 59; i--) { const xi = X(i, n); if (xi > split + (x1 - split) * prog) continue; ctx.lineTo(xi, Y(p50(i) - wd(i) * 1.6)); } ctx.closePath(); ctx.fillStyle = alpha(P.acc, .12); ctx.fill();
        ctx.beginPath(); for (let i = 59; i < n; i++) { const xi = X(i, n); if (xi > split + (x1 - split) * prog) break; ctx.lineTo(xi, Y(p50(i) + wd(i) * .7)); } for (let i = n - 1; i >= 59; i--) { const xi = X(i, n); if (xi > split + (x1 - split) * prog) continue; ctx.lineTo(xi, Y(p50(i) - wd(i) * .7)); } ctx.closePath(); ctx.fillStyle = alpha(P.acc, .18); ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.beginPath(); st.h.forEach((v, i) => ctx.lineTo(X(i, n), Y(v))); ctx.stroke();
        ctx.strokeStyle = P.acc; ctx.lineWidth = 2; ctx.shadowColor = P.acc; ctx.shadowBlur = 8; ctx.beginPath(); for (let i = 59; i < n; i++) { const xi = X(i, n); if (xi > split + (x1 - split) * prog) break; ctx.lineTo(xi, Y(p50(i))); } ctx.stroke(); ctx.shadowBlur = 0;
        ctx.setLineDash([3, 4]); ctx.strokeStyle = P.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(split, y0 - 6); ctx.lineTo(split, y1); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("HISTORY", x0, y0 - 8); ctx.fillText("FORECAST · P10 P50 P90", split + 6, y0 - 8);
      },
      pulse(ctx, w, hgt, t, P, st) {
        const mid = hgt * .55, amp = hgt * .22; const sp = 90;
        ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        const sig = (x) => { const u = ((x + t * sp) % 150) / 150; let v = Math.sin(u * 6.28 * 1) * .08; if (u > .32 && u < .38) v += Math.sin((u - .32) / .06 * 3.14) * 1; if (u > .40 && u < .46) v -= Math.sin((u - .40) / .06 * 3.14) * .35; if (u > .55 && u < .72) v += Math.sin((u - .55) / .17 * 3.14) * .25; return v; };
        ctx.strokeStyle = P.green; ctx.lineWidth = 1.8; ctx.shadowColor = P.green; ctx.shadowBlur = 8; ctx.beginPath(); for (let x = 0; x <= w; x += 2) ctx.lineTo(x, mid - sig(x) * amp); ctx.stroke(); ctx.shadowBlur = 0;
        const ax = w - ((t * sp) % (w + 120)) + 60; if (ax > 0 && ax < w) { const ay = mid - sig(ax) * amp; ctx.fillStyle = P.amber; ctx.beginPath(); ctx.moveTo(ax, ay - 20); ctx.lineTo(ax + 6, ay - 14); ctx.lineTo(ax, ay - 8); ctx.lineTo(ax - 6, ay - 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("◇ NEAR LIMIT · ranked 2 of 35", clamp(ax - 60, 6, w - 150), ay - 26); }
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("WELL TEST STREAM · 12 agents watching", 10, 14);
      },
      prism(ctx, w, hgt, t, P, st) {
        const px = w * .46, py = hgt * .5, s = hgt * .3;
        ctx.strokeStyle = alpha(P.ink, .15); ctx.lineWidth = 1; ctx.setLineDash([2, 6]); ctx.lineDashOffset = -t * 20; ctx.beginPath(); ctx.moveTo(10, py); ctx.lineTo(px - s * .5, py); ctx.stroke();
        ctx.strokeStyle = P.ink; ctx.setLineDash([]); ctx.lineWidth = 2; ctx.shadowColor = P.ink; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(10, py); ctx.lineTo(px - s * .5, py); ctx.stroke(); ctx.shadowBlur = 0;
        const cols = [P.oil, P.water, P.gas, P.pressure]; const labels = ["L1 CRM", "L2 CRMP", "L3 UDE", "L4 streamlines"];
        cols.forEach((c, i) => { const ang = (i - 1.5) * .22; const ex = w - 14, ey = py + Math.tan(ang) * (ex - px) * .9; ctx.strokeStyle = alpha(c, .9); ctx.lineWidth = 2; ctx.shadowColor = c; ctx.shadowBlur = 8; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -t * 30 - i * 5; ctx.beginPath(); ctx.moveTo(px + s * .3, py); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ex - 6, ey, 3.2, 0, 6.28); ctx.fill(); ctx.fillStyle = P.mut; ctx.font = "600 8.5px " + cssVar("--font"); ctx.textAlign = "right"; ctx.fillText(labels[i], ex - 14, ey - 5); ctx.textAlign = "left"; });
        const g = ctx.createLinearGradient(px - s * .5, py - s, px + s * .5, py + s); g.addColorStop(0, alpha(P.violet, .55)); g.addColorStop(1, alpha(P.acc, .25));
        ctx.fillStyle = g; ctx.strokeStyle = alpha(P.ink, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py - s * .95); ctx.lineTo(px + s * .55, py + s * .55); ctx.lineTo(px - s * .55, py + s * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("INJECTION CHANGE → CAUSE → EFFECT", 10, 14);
      },
      voxel(ctx, w, hgt, t, P, st) {
        const NX = 11, NY = 9, NZ = 4; const th = .62 + Math.sin(t * .18) * .42; const c = Math.cos(th), s = Math.sin(th);
        const cell = Math.min(w / 20, hgt / 13); const zh = cell * .55; const cx = w * .5, cy = hgt * .5;
        const rot = (x, y) => ({ x: (x - NX / 2) * c - (y - NY / 2) * s, y: (x - NX / 2) * s + (y - NY / 2) * c });
        const proj = (x, y, z) => { const r = rot(x, y); return { x: cx + (r.x - r.y) * cell * .86, y: cy + (r.x + r.y) * cell * .5 - z * zh, d: r.x + r.y }; };
        const front = (t * .09) % 1.4; const r0 = rand(3); if (!st.k) { st.k = []; for (let i = 0; i < NX * NY * NZ; i++) st.k.push(.6 + r0() * .8); }
        const cells = []; for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const p = proj(x, y, z); cells.push({ x, y, z, d: p.d + z * .01 }); }
        cells.sort((a, b) => a.d - b.d);
        const satOf = (x, y, z) => { const dist = Math.hypot(x - 1.5, y - 1.5) / Math.hypot(NX, NY) * st.k[(z * NY + y) * NX + x]; return clamp((front - dist * 1.6 - z * .08) * 2.2, 0, 1); };
        const mix = (sw) => { const w1 = P.water, o = P.oil; const pc = (hx) => { if (hx.startsWith("rgb")) return hx.match(/[\d.]+/g).slice(0, 3).map(Number); const n = parseInt(hx.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }; const a = pc(o), b = pc(w1); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], sw))).join(",")})`; };
        const face = (pts, fill, strokeA = .22) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = alpha(P.bg, strokeA); ctx.lineWidth = .6; ctx.stroke(); };
        cells.forEach(({ x, y, z }) => { if (z < NZ - 1 && x > 0 && y > 0 && x < NX - 1 && y < NY - 1) return; const sw = satOf(x, y, z); const col = mix(sw); const a = proj(x, y, z + 1), b = proj(x + 1, y, z + 1), d = proj(x + 1, y + 1, z + 1), e = proj(x, y + 1, z + 1); const a0 = proj(x, y, z), b0 = proj(x + 1, y, z), d0 = proj(x + 1, y + 1, z), e0 = proj(x, y + 1, z); if (z === NZ - 1) face([a, b, d, e], col); face([e, d, d0, e0], alpha(col, .72)); face([b, d, d0, b0], alpha(col, .55)); });
        const stick = (x, y, col) => { const p0 = proj(x + .5, y + .5, NZ), p1 = proj(x + .5, y + .5, NZ + 1.6); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p1.x, p1.y, 3.4, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; };
        stick(1, 1, P.water); stick(8, 6, P.oil); stick(3, 6, P.oil); stick(8, 2, P.oil);
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText(`SIMULATED · ${NX} × ${NY} × ${NZ} · F4 FIM · water front`, 10, 14);
      },
      layers(ctx, w, hgt, t, P, st) {
        const names = ["simulation graph", "scenario sampler", "neural surrogate", "physics guardrails", "export bundle"]; const cols = [P.amber, P.acc, P.violet, P.green, P.blue];
        const cx = w * .5, base = hgt * .86, gap = hgt * .15, pw = w * .3, ph = hgt * .13;
        names.forEach((n, i) => { const y = base - i * gap + Math.sin(t * .8 + i) * 1.5; ctx.beginPath(); ctx.moveTo(cx, y - ph); ctx.lineTo(cx + pw, y); ctx.lineTo(cx, y + ph); ctx.lineTo(cx - pw, y); ctx.closePath(); ctx.fillStyle = alpha(cols[i], .16); ctx.fill(); ctx.strokeStyle = alpha(cols[i], .8); ctx.lineWidth = 1; ctx.shadowColor = cols[i]; ctx.shadowBlur = 6; ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.textAlign = "left"; ctx.fillText(`L${i + 1} ${n}`, cx + pw + 8, y + 3); });
        if (!st.p) { const r = rand(11); st.p = []; for (let i = 0; i < 26; i++) st.p.push({ u: r(), v: r(), s: .25 + r() * .5 }); }
        st.p.forEach((p) => { const prog = (p.u + t * .08 * p.s) % 1; const y = base - prog * gap * 4; const x = cx + (p.v - .5) * pw * 1.2; ctx.fillStyle = alpha(P.ink, .4 + .5 * Math.sin(prog * 3.14)); ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 6.28); ctx.fill(); });
        ctx.textAlign = "left"; ctx.fillStyle = P.mut; ctx.fillText("AURELIA NOORD · SYNTHETIC GROUND TRUTH", 10, 14);
      },
      lattice(ctx, w, hgt, t, P, st) {
        const pad = 16, x0 = pad, y0 = 22, x1 = w - pad, y1 = hgt - 14;
        const f = (u, v) => Math.exp(-(((u - .62) ** 2) / .06 + ((v - .4) ** 2) / .09)) * .9 + Math.exp(-(((u - .2) ** 2) / .04 + ((v - .75) ** 2) / .05)) * .5;
        const n = 36; const cw = (x1 - x0) / n, ch = (y1 - y0) / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = f(i / n, j / n); ctx.fillStyle = alpha(P.blue, v * .45); ctx.fillRect(x0 + i * cw, y0 + j * ch, cw + .5, ch + .5); }
        if (!st.s) { const r = rand(21); st.s = []; for (let i = 0; i < 48; i++) st.s.push({ u: (i % 8 + r()) / 8, v: (Math.floor(i / 8) % 6 + r()) / 6 }); }
        const k = reduced() ? st.s.length : Math.floor((t * 6) % (st.s.length + 20));
        st.s.forEach((p, i) => { if (i > k) return; const x = x0 + p.u * (x1 - x0), y = y0 + p.v * (y1 - y0); const val = f(p.u, p.v); ctx.fillStyle = alpha(P.ink, .35 + val * .6); ctx.beginPath(); ctx.arc(x, y, 2.2 + val * 2, 0, 6.28); ctx.fill(); });
        if (k > 20) { const ox = x0 + .62 * (x1 - x0), oy = y0 + .4 * (y1 - y0); ctx.strokeStyle = P.amber; ctx.lineWidth = 1.5; ctx.shadowColor = P.amber; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(ox, oy, 9 + Math.sin(t * 3) * 1.5, 0, 6.28); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("optimum on the surrogate", ox + 14, oy + 3); }
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText(`DoE · ${Math.min(k, st.s.length)} of 48 runs · proxy response surface`, 10, 14);
      },
      satmap(ctx, w, hgt, t, P, st) {
        const n = 22, m = 12, pad = 10, cw = (w - pad * 2) / n, ch = (hgt - 26 - pad) / m, y0 = 22;
        if (!st.k) { const r = rand(31); st.k = []; for (let i = 0; i < n * m; i++) st.k.push(r()); }
        const fr = .25 + ((t * .05) % 1) * .9;
        const pc = (hx) => { if (hx.startsWith("rgb")) return hx.match(/[\d.]+/g).slice(0, 3).map(Number); const v = parseInt(hx.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
        const A = pc(P.gas), B = pc(P.water);
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const d = Math.hypot((i - 3) / n, (j - 6) / m) + st.k[j * n + i] * .12; const sw = clamp((fr - d * 1.8) * 1.6 + .15, .1, .8); const tt = (sw - .1) / .7; ctx.fillStyle = `rgb(${A.map((v, q) => Math.round(lerp(v, B[q], tt))).join(",")})`; ctx.globalAlpha = .85; ctx.fillRect(pad + i * cw, y0 + j * ch, cw - .6, ch - .6); }
        ctx.globalAlpha = 1;
        const well = (i, j, inj) => { const x = pad + (i + .5) * cw, y = y0 + (j + .5) * ch; ctx.fillStyle = P.ink; ctx.strokeStyle = P.bg; ctx.lineWidth = 1.5; ctx.beginPath(); if (inj) { ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath(); } else ctx.arc(x, y, 3.5, 0, 6.28); ctx.fill(); ctx.stroke(); };
        well(3, 6, true); well(10, 3, false); well(12, 9, false); well(17, 5, false); well(7, 10, false);
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("Sw map · fixed scale 0.10 → 0.80 · blue is swept, red is oil remaining", 10, 14);
      },
      tree(ctx, w, hgt, t, P, st) {
        const levels = [["Under-performance"], ["Inflow", "Lift", "Surface"], ["Skin", "Depletion", "WCT ↑", "Gas lock", "ESP", "Choke"]];
        const pos = (L, i) => ({ x: w * (i + 1) / (levels[L].length + 1), y: 30 + L * (hgt - 56) / 2 });
        const path = [0, 0, 1]; const step = reduced() ? 3 : Math.floor((t * .8) % 4);
        for (let L = 1; L < 3; L++) levels[L].forEach((n, i) => { const p = pos(L, i), par = pos(L - 1, L === 1 ? 0 : Math.floor(i / 2)); const on = step >= L && path[L] === i && path[L - 1] === (L === 1 ? 0 : Math.floor(i / 2)); ctx.strokeStyle = on ? P.amber : alpha(P.ink, .2); ctx.lineWidth = on ? 2 : 1; ctx.shadowBlur = on ? 8 : 0; ctx.shadowColor = P.amber; ctx.beginPath(); ctx.moveTo(par.x, par.y + 9); ctx.bezierCurveTo(par.x, p.y - 20, p.x, par.y + 20, p.x, p.y - 9); ctx.stroke(); ctx.shadowBlur = 0; });
        levels.forEach((ns, L) => ns.forEach((n, i) => { const p = pos(L, i); const on = step >= L && path[L] === i && (L === 0 || path[L - 1] === Math.floor(i / 2) || L === 1); ctx.fillStyle = on ? P.amber : P.card; ctx.strokeStyle = on ? P.amber : P.line; ctx.lineWidth = 1; const tw = ctx.measureText(n).width + 14; ctx.beginPath(); ctx.roundRect(p.x - tw / 2, p.y - 9, tw, 18, 9); ctx.fill(); ctx.stroke(); ctx.fillStyle = on ? P.bg : P.ink; ctx.font = "600 9.5px " + cssVar("--font"); ctx.textAlign = "center"; ctx.fillText(n, p.x, p.y + 3.5); }));
        ctx.textAlign = "left"; ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText(step >= 3 ? "→ remedial action: water shut-off review" : "DECISION TREE · deterministic", 10, hgt - 6);
      },
      wave(ctx, w, hgt, t, P, st) {
        const rows = 7; for (let r = 0; r < rows; r++) { const y0 = 26 + r * (hgt - 40) / (rows - 1); ctx.strokeStyle = alpha(P.pressure, .25 + r * .08); ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = 0; x <= w; x += 3) { const y = y0 + Math.sin(x * .025 + t * .9 + r * .6) * 6 + Math.sin(x * .011 - t * .5) * 4; ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.setLineDash([]); ctx.beginPath(); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, hgt * .5 + Math.sin(x * .02 + t * .9) * 14); ctx.stroke();
        ctx.strokeStyle = P.acc; ctx.setLineDash([4, 4]); ctx.shadowColor = P.acc; ctx.shadowBlur = 6; ctx.beginPath(); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, hgt * .5 + Math.sin(x * .02 + t * .9) * 14 + Math.sin(x * .09) * 1.8); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("PRESSURE FIELD · solid: full physics · dashed: reduced-order surrogate", 10, 14);
      },
      constellation(ctx, w, hgt, t, P, st) {
        if (!st.n) { const r = rand(5); st.n = []; const types = ["field", "data", "model", "engine", "workflow", "decision"]; for (let i = 0; i < 20; i++) st.n.push({ x: .1 + r() * .8, y: .15 + r() * .7, ty: types[i % 6], ph: r() * 6.28, rr: .01 + r() * .02 }); st.e = []; for (let i = 0; i < 20; i++) for (let j = i + 1; j < 20; j++) if (Math.hypot(st.n[i].x - st.n[j].x, st.n[i].y - st.n[j].y) < .28 && r() > .35) st.e.push([i, j]); }
        const pos = (q) => ({ x: (q.x + Math.cos(t * .3 + q.ph) * q.rr) * w, y: (q.y + Math.sin(t * .3 + q.ph) * q.rr) * hgt });
        st.e.forEach(([a, b], i) => { const A = pos(st.n[a]), B = pos(st.n[b]); ctx.strokeStyle = alpha(P.violet, .35); ctx.lineWidth = 1; ctx.setLineDash([1.5, 8]); ctx.lineDashOffset = -t * 14 - i; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); });
        ctx.setLineDash([]);
        st.n.forEach((q, i) => { const p = pos(q); const col = { field: P.acc, data: P.blue, model: P.violet, engine: P.amber, workflow: P.green, decision: P.ink }[q.ty]; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.shadowColor = col; ctx.shadowBlur = i === 7 ? 14 + Math.sin(t * 3) * 6 : 6; ctx.beginPath(); const r = 4; if (q.ty === "engine") ctx.rect(p.x - r, p.y - r, r * 2, r * 2); else if (q.ty === "decision") { ctx.moveTo(p.x, p.y - r - 1); ctx.lineTo(p.x + r + 1, p.y); ctx.lineTo(p.x, p.y + r + 1); ctx.lineTo(p.x - r - 1, p.y); ctx.closePath(); } else if (q.ty === "workflow") { ctx.setLineDash([2, 2]); ctx.arc(p.x, p.y, r + 1, 0, 6.28); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; return; } else ctx.arc(p.x, p.y, r, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; });
        ctx.fillStyle = P.mut; ctx.font = "600 9px " + cssVar("--font"); ctx.fillText("KNOWLEDGE GRAPH · ● field ● data ● model ■ engine ◌ workflow ◆ decision", 10, 14);
      }
    };

    function mount(canvas, kind) {
      const o = { canvas, kind, st: {}, P: pal(), ctx: canvas.getContext("2d"), t0: performance.now() + Math.random() * 1000, drawn: false };
      inst.add(o); io.observe(canvas);
      if (kind === "field") { canvas.parentElement.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); o.st.mx = (e.clientX - r.left) / r.width - .5; o.st.my = (e.clientY - r.top) / r.height - .5; }); }
      return o;
    }
    function draw(o, now) {
      const { canvas, ctx } = o; const dpr = Math.min(devicePixelRatio || 1, 2); const w = canvas.clientWidth, hg = canvas.clientHeight; if (!w || !hg) return;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(hg * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hg * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hg);
      kinds[o.kind](ctx, w, hg, (now - o.t0) / 1000, o.P, o.st); o.drawn = true;
    }
    function loop(now) {
      if (!document.hidden) inst.forEach((o) => { if (!document.body.contains(o.canvas)) { inst.delete(o); return; } if (visible.has(o.canvas) || !o.drawn) { if (reduced() && o.drawn) return; draw(o, now); } });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return { mount, recolorAll: () => { const P = pal(); inst.forEach((o) => { o.P = P; o.drawn = false; }); }, unmount: (c) => inst.forEach((o) => { if (o.canvas === c) { inst.delete(o); io.unobserve(c); } }) };
  })();

  /* ---------- render: hero ---------- */
  function renderHero() {
    const p = S.profile;
    $("#heroEyebrow").textContent = p.eyebrow; $("#heroClaim").textContent = p.claim; $("#heroRole").textContent = p.role; $("#heroLead").textContent = p.lead;
    $("#kpis").replaceChildren(...S.kpis.map((k) => h("div", { class: "kpi reveal" }, h("div", { class: "eyebrow" }, k.label), h("div", { class: "v num" }, k.value, h("span", { class: "unit" }, k.unit)), h("div", { class: "s" }, k.sub), h("span", { class: "src", "data-src": k.src }, k.src))));
    $("#personaRow").replaceChildren(...S.personas.map((ps) => h("button", { class: "persona-card", "aria-pressed": prefs.persona === ps.id, "data-id": ps.id, onclick: () => setPersona(ps.id) }, h("b", {}, ps.title), h("span", {}, ps.desc), h("i", {}, `Start as ${ps.title.toLowerCase()} →`))));
    Art.mount($("#heroField"), "field");
    renderSuggest();
  }
  function renderSuggest() {
    const ps = S.personas.find((x) => x.id === prefs.persona) || S.personas[0];
    $("#suggest").replaceChildren(h("span", { class: "eyebrow" }, prefs.persona ? "Suggested for you" : "Common questions"), ...ps.questions.map((q) => h("button", { onclick: () => { openNav(); ask(q); } }, q)));
  }
  function setPersona(id) {
    prefs.persona = prefs.persona === id ? null : id; save();
    $$(".persona-card").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === prefs.persona));
    const ps = S.personas.find((x) => x.id === prefs.persona);
    $$(".pcard").forEach((c) => c.classList.toggle("focus-dim", !!ps && !ps.focus.includes(c.dataset.id) && ps.focus.some((f) => byId(f))));
    renderSuggest(); renderNavSugg();
    $("#personaPill").textContent = ps ? `Viewing as ${ps.title.toLowerCase()}` : "Viewing as guest";
    if (ps) toast(`Suggestions now follow a ${ps.title.toLowerCase()}. The facts do not change.`);
  }

  /* ---------- render: fusion ---------- */
  function renderFusion() {
    const svg = $("#venn");
    const cols = { re: "var(--teal)", hyb: "var(--violet)", swe: "var(--blue)", ds: "var(--amber)", mba: "var(--green)" };
    const C = [{ id: "re", cx: 150, cy: 140, r: 95 }, { id: "swe", cx: 250, cy: 140, r: 95 }, { id: "ds", cx: 200, cy: 225, r: 95 }, { id: "mba", cx: 200, cy: 120, r: 60 }];
    svg.innerHTML = `<defs><filter id="gl"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
      C.map((c) => `<circle class="vc" data-id="${c.id}" cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${cols[c.id]}" fill-opacity=".10" stroke="${cols[c.id]}" stroke-opacity=".7" stroke-width="1.2"/>`).join("") +
      `<circle cx="200" cy="165" r="22" fill="${cols.hyb}" fill-opacity=".35" stroke="${cols.hyb}" stroke-width="1.5" filter="url(#gl)"><animate attributeName="r" values="20;24;20" dur="4s" repeatCount="indefinite"/></circle>` +
      `<text x="200" y="169" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)" letter-spacing=".06em">HERE</text>` +
      `<text x="82" y="112" font-size="11" font-weight="700" fill="${cols.re}">RE · PE</text><text x="286" y="112" font-size="11" font-weight="700" fill="${cols.swe}" text-anchor="end">SWE</text><text x="200" y="306" font-size="11" font-weight="700" fill="${cols.ds}" text-anchor="middle">DS · OPT</text><text x="200" y="50" font-size="11" font-weight="700" fill="${cols.mba}" text-anchor="middle">MBA · PO</text>` +
      `<text x="200" y="246" font-size="9" fill="var(--mut)" text-anchor="middle">physics × ML</text>`;
    const disc = $("#disc");
    disc.replaceChildren(...S.disciplines.map((d) => h("div", { class: "disc-card reveal", tabindex: 0, role: "button", "data-id": d.id, onclick: () => openDiscipline(d), onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDiscipline(d); } }, onmouseenter: () => hiVenn(d.id), onmouseleave: () => hiVenn(null) },
      h("div", { class: "short" }, d.short, h("small", {}, d.tag)),
      h("div", {}, h("h4", {}, d.name), h("p", {}, d.evidence)),
      h("div", {}, h("div", { class: "spread", title: "Self-assessed · low, mid, high" }, h("div", { class: "band", style: `left:${d.level[0] * 100}%;width:${(d.level[2] - d.level[0]) * 100}%` }), h("div", { class: "mid", style: `left:${d.level[1] * 100}%` })), h("div", { class: "spread-lab" }, h("span", {}, "low"), h("span", {}, "self-assessed · " + Math.round(d.level[1] * 100) + " %"), h("span", {}, "high"))))));
    $("#caps").replaceChildren(...S.capabilities.map((g) => h("div", { class: "cap-group reveal" }, h("h4", {}, g.group), h("div", { class: "chips" }, ...g.items.map((i) => h("span", { class: "chip" }, i))))));
  }
  const hiVenn = (id) => $$("#venn .vc").forEach((c) => { c.setAttribute("fill-opacity", id === null ? .10 : (c.dataset.id === id || id === "hyb") ? .28 : .05); });

  /* ---------- render: portfolio ---------- */
  function renderPortfolio() {
    $("#flow").replaceChildren(...S.flow.map((f) => h("button", { class: "flow-step", onclick: () => openProduct(f.id) }, h("b", {}, f.label), h("span", {}, f.sub))));
    const cats = ["All", ...new Set(S.products.map((p) => p.category))];
    const seg = $("#filters"); seg.replaceChildren(...cats.map((c, i) => h("button", { "aria-pressed": i === 0, onclick: (e) => { $$("button", seg).forEach((b) => b.setAttribute("aria-pressed", b === e.currentTarget)); $$(".pcard").forEach((card) => card.hidden = c !== "All" && card.dataset.cat !== c); } }, c)));
    $("#grid").replaceChildren(...S.products.map((p) => {
      const cv = h("canvas", { "aria-hidden": true });
      const card = h("article", { class: "pcard reveal", "data-id": p.id, "data-cat": p.category, "data-accent": p.accent, tabindex: 0, role: "button", "aria-label": `${p.name}: ${p.claim}`, onclick: () => openProduct(p.id), onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProduct(p.id); } } },
        h("div", { class: "art" }, cv, h("div", { class: "glow" }), h("div", { class: "head" }, h("span", { class: "cat" }, p.category), h("span", { class: "status", "data-s": p.status }, p.status))),
        h("div", { class: "body" }, h("h3", {}, p.name), h("div", { class: "bk" }, p.backronym), h("p", { class: "claim" }, p.claim),
          h("div", { class: "ev" }, ...p.evidence.slice(0, 2).map((e) => h("span", { class: "m" }, h("b", { class: "num" }, e.v), e.k, h("span", { class: "src", "data-src": e.src }, e.src)))),
          h("div", { class: "verbs" }, ...["Details", "Engines", "Value", "Clients", "Ask about this"].map((v) => h("span", {}, v)))));
      Art.mount(cv, p.art);
      return card;
    }));
  }

  /* ---------- render: research ---------- */
  function renderResearch() {
    $("#doctrine").replaceChildren(...S.doctrine.map((d) => h("div", { class: "doc reveal" }, h("b", {}, d.t), h("p", {}, d.d))));
    $("#ipGrid").replaceChildren(...S.ip.map((i) => h("div", { class: "ip reveal" }, h("div", { class: "n num" }, String(i.n).padStart(2, "0")), h("div", {}, h("b", {}, i.t), h("p", {}, i.d)))));
    $("#papers").replaceChildren(...S.papers.map((n) => h("span", { class: "chip" }, "SPE " + n)));
    $("#paperVenues").textContent = S.paperVenues; $("#patent").textContent = S.patent;
    $("#inPrep").replaceChildren(...S.inPrep.map((x) => h("li", {}, x)));
  }

  /* ---------- render: clients ---------- */
  function renderClients() {
    $("#logos").replaceChildren(...S.clients.flatMap((g) => g.items).map((c) => h("span", { class: "logo" }, c.name)));
    $("#clientGroups").replaceChildren(...S.clients.map((g) => h("div", { class: "cg reveal" }, h("h4", {}, g.group), ...g.items.map((c) => h("div", { class: "cl", tabindex: 0, role: "button", onclick: () => openClient(c, g.group), onkeydown: (e) => { if (e.key === "Enter") openClient(c, g.group); } }, h("b", {}, c.name), h("span", {}, c.what))))));
  }

  /* ---------- render: timeline dock ---------- */
  const TL = { y0: 2004, y1: 2027.2, W: 1200, H: 236, left: 14, right: 14, cursor: 2026.9, playing: false, speed: 1, raf: 0, last: 0 };
  const ym = (s) => { const [y, m] = s.split("-").map(Number); return y + (m - 1) / 12; };
  const X = (y) => TL.left + (y - TL.y0) / (TL.y1 - TL.y0) * (TL.W - TL.left - TL.right);
  const lanes = [{ id: "role", label: "Role", y: 34, hgt: 46 }, { id: "education", label: "Learning", y: 96, hgt: 28 }, { id: "focus", label: "Focus", y: 140, hgt: 22 }];
  const toneCol = { re: "var(--teal)", mba: "var(--green)", ds: "var(--amber)", hyb: "var(--violet)", swe: "var(--blue)" };
  function renderTimeline() {
    const svg = $("#tl"); svg.setAttribute("viewBox", `0 0 ${TL.W} ${TL.H}`);
    let out = "";
    for (let y = 2004; y <= 2027; y++) { const x = X(y); const big = y % 2 === 0; out += `<line x1="${x}" y1="18" x2="${x}" y2="${TL.H - 44}" stroke="var(--chart-grid)" stroke-width="1"/>`; if (big) out += `<text x="${x}" y="12" text-anchor="middle" font-size="9.5" fill="var(--chart-axis)" font-family="var(--mono)">${y}</text>`; }
    lanes.forEach((l) => { out += `<text x="2" y="${l.y + l.hgt / 2 + 3}" font-size="8.5" fill="var(--mut)" font-weight="700" letter-spacing=".08em" transform="rotate(-90 ${8} ${l.y + l.hgt / 2 + 3})" text-anchor="middle">${l.label.toUpperCase()}</text>`; });
    S.focusPhases.forEach((f, i) => { const x0 = X(ym(f.start)), x1 = X(ym(f.end)); const l = lanes[2]; const yy = l.y + (i === 2 ? 11 : 0); const hh = i === 2 ? 11 : (i === 1 ? 11 : l.hgt); out += `<g class="tl-block" data-kind="focus" data-i="${i}"><rect x="${x0}" y="${yy}" width="${x1 - x0}" height="${hh}" rx="4" fill="${toneCol[f.tone]}" fill-opacity=".55" style="color:${toneCol[f.tone]}"/>${x1 - x0 > 90 ? `<text x="${x0 + 6}" y="${yy + hh / 2 + 3}" font-size="8.5" fill="var(--ink)" font-weight="600">${esc(f.label)}</text>` : ""}</g>`; });
    const fit = (s, px) => { const max = Math.floor((px - 10) / 5.3); return s.length > max ? s.slice(0, Math.max(0, max - 1)).trimEnd() + "…" : s; };
    S.timeline.forEach((e) => { const l = lanes.find((q) => q.id === e.lane); const x0 = X(ym(e.start)), x1 = X(ym(e.end)); const col = e.lane === "role" ? "var(--acc)" : "var(--agent)"; const wdt = Math.max(x1 - x0, 6); const lab = e.lane === "role" ? e.org.replace("Shell Global Solutions International", "Shell GSI").replace("Shell Technology Centre Bangalore", "Shell STC Bangalore").replace("Petroleum Development Oman (Shell cross-posting)", "PDO (Shell)").replace("Salym Petroleum Development (Shell JV)", "Salym (Shell JV)") : e.org.split(",")[0].replace("Indian Institute of Technology (ISM) Dhanbad", "IIT (ISM)"); out += `<g class="tl-block" data-id="${e.id}" tabindex="0" role="button" aria-label="${esc(e.title)} at ${esc(e.org)}"><rect x="${x0}" y="${l.y}" width="${wdt}" height="${l.hgt}" rx="5" fill="${col}" fill-opacity="${e.lane === "role" ? .78 : .55}" style="color:${col}"/>${wdt > 40 ? `<text x="${x0 + 6}" y="${l.y + 13}" font-size="9" fill="var(--on-acc)" font-weight="700">${esc(fit(lab, wdt))}</text>` : ""}${wdt > 110 && e.lane === "role" ? `<text x="${x0 + 6}" y="${l.y + 26}" font-size="8.5" fill="var(--on-acc)" opacity=".85">${esc(fit(e.title.split("·")[0].trim(), wdt))}</text><text x="${x0 + 6}" y="${l.y + 38}" font-size="8" fill="var(--on-acc)" opacity=".7">${esc(fit(e.place, wdt))}</text>` : ""}</g>`; });
    out += `<g class="tl-cursor"><line id="tlLine" x1="0" y1="14" x2="0" y2="${TL.H - 44}" stroke="var(--acc)" stroke-width="2" style="filter:drop-shadow(0 0 6px var(--acc))"/><circle id="tlKnob" cx="0" cy="${TL.H - 44}" r="7" fill="var(--acc)"/></g>`;
    out += `<text x="${TL.W - 14}" y="${TL.H - 8}" text-anchor="end" font-size="9" fill="var(--mut)">Drag the cursor · click a block · ${esc("Replay history")} animates 2004 → 2027</text>`;
    svg.innerHTML = out;
    $$(".tl-block", svg).forEach((g) => { g.addEventListener("click", (e) => { e.stopPropagation(); const id = g.dataset.id; if (id) openTimeline(S.timeline.find((x) => x.id === id)); else { const f = S.focusPhases[+g.dataset.i]; setCursor(ym(f.start) + .01); } }); g.addEventListener("keydown", (e) => { if (e.key === "Enter" && g.dataset.id) openTimeline(S.timeline.find((x) => x.id === g.dataset.id)); }); });
    const toYear = (clientX) => { const r = svg.getBoundingClientRect(); const px = (clientX - r.left) / r.width * TL.W; return clamp(TL.y0 + (px - TL.left) / (TL.W - TL.left - TL.right) * (TL.y1 - TL.y0), TL.y0, TL.y1); };
    let drag = false; svg.addEventListener("pointerdown", (e) => { drag = true; stopPlay(); setCursor(toYear(e.clientX)); svg.setPointerCapture(e.pointerId); }); svg.addEventListener("pointermove", (e) => { if (drag) setCursor(toYear(e.clientX)); }); svg.addEventListener("pointerup", () => drag = false); svg.addEventListener("pointercancel", () => drag = false);
    $("#tlPlay").addEventListener("click", () => TL.playing ? stopPlay() : play());
    $$("#tlSpeed button").forEach((b) => b.addEventListener("click", () => { TL.speed = +b.dataset.s; $$("#tlSpeed button").forEach((q) => q.setAttribute("aria-pressed", q === b)); }));
    $("#tlReset").addEventListener("click", () => { stopPlay(false); setCursor(2026.9); });
    setCursor(TL.cursor);
  }
  function setCursor(y) {
    y = clamp(y, TL.y0, TL.y1); TL.cursor = y; const x = X(y); $("#tlLine").setAttribute("x1", x); $("#tlLine").setAttribute("x2", x); $("#tlKnob").setAttribute("cx", x);
    const yr = Math.floor(y), mo = Math.floor((y - yr) * 12); $("#tlYear").textContent = `${yr}-${String(mo + 1).padStart(2, "0")}`;
    const at = S.timeline.filter((e) => ym(e.start) <= y && y < ym(e.end));
    const role = at.find((e) => e.lane === "role"), edu = at.find((e) => e.lane === "education"); const focus = S.focusPhases.filter((f) => ym(f.start) <= y && y < ym(f.end)).map((f) => f.label).join(" · ");
    $("#tlCur").innerHTML = role ? `<b>${esc(role.title)}</b> · ${esc(role.org)} · ${esc(role.place)}${edu ? ` · <span class="chip agent">${esc(edu.title)}</span>` : ""}${focus ? ` · <span class="chip mut">${esc(focus)}</span>` : ""}` : (edu ? `<b>${esc(edu.title)}</b> · ${esc(edu.org)}` : "Before the record starts");
    $$(".tl-block[data-id]").forEach((g) => { const e = S.timeline.find((q) => q.id === g.dataset.id); g.classList.toggle("on", ym(e.start) <= y && y < ym(e.end)); });
  }
  function play() { if (!TL.paused || TL.cursor >= TL.y1 - .05) TL.cursor = TL.y0; TL.paused = false; TL.playing = true; $("#tlPlay").textContent = "⏸ Pause"; TL.last = performance.now(); const step = (now) => { if (!TL.playing) return; const dt = Math.min((now - TL.last) / 1000, .25); TL.last = now; setCursor(TL.cursor + dt * (TL.y1 - TL.y0) / 14 * TL.speed); if (TL.cursor >= TL.y1 - .01) { stopPlay(false); return; } TL.raf = requestAnimationFrame(step); }; TL.raf = requestAnimationFrame(step); }
  function stopPlay(paused = true) { TL.paused = paused && TL.playing; TL.playing = false; cancelAnimationFrame(TL.raf); $("#tlPlay").textContent = TL.paused ? "▶ Resume" : "▶ Replay history"; }

  /* ---------- render: education, awards, contact ---------- */
  function renderTail() {
    $("#edu").replaceChildren(...S.education.map((e) => h("div", { class: "row" }, h("div", {}, h("b", {}, e.deg), h("span", {}, e.org + (e.note ? " · " + e.note : ""))), h("span", { class: "yr" }, e.years))));
    $("#certs").replaceChildren(...S.certifications.map((c) => h("div", { class: "row" }, h("div", {}, h("b", {}, c.name), h("span", {}, c.org)), h("span", { class: "yr" }, c.year))));
    $("#awards").replaceChildren(...S.awards.map((a) => h("div", { class: "row" }, h("div", {}, h("b", {}, a.name)), h("span", { class: "yr" }, a.year))));
    const p = S.profile;
    $("#mailWay").href = `mailto:${p.email}`; $("#mailWay b").textContent = p.email; $("#liWay").href = p.linkedin; $("#liWay b").textContent = p.linkedinLabel; $("#locWay b").textContent = p.location;
    $("#updated").textContent = p.updated; $("#honestyText").textContent = S.honesty;
  }

  /* ---------- drawer ---------- */
  const drawer = $("#drawer"), scrim = $("#scrim");
  let drawerArt = null, lastFocus = null;
  function openDrawer(title, crumb, bodyNodes, verbs, art, accent) {
    lastFocus = document.activeElement;
    $("#drawerTitle").textContent = title; $("#drawerCrumb").textContent = crumb;
    const body = $("#drawerBody"); body.replaceChildren();
    if (drawerArt) { Art.unmount(drawerArt); drawerArt = null; }
    if (art) { const c = h("canvas", { "aria-hidden": true }); body.append(h("div", { class: "drawer-art" }, c)); drawerArt = c; Art.mount(c, art); }
    body.append(...bodyNodes);
    $("#verbbar").replaceChildren(...verbs.map((v) => h("button", { class: "btn sm" + (v.pri ? " pri" : ""), onclick: v.fn }, v.label)), h("button", { class: "btn sm ghost", onclick: closeDrawer, style: "margin-left:auto" }, "Close ", h("kbd", {}, "Esc")));
    drawer.style.setProperty("--acc-d", accent || "var(--acc)");
    drawer.classList.add("on"); scrim.classList.add("on"); document.body.classList.add("no-scroll"); drawer.setAttribute("aria-hidden", "false");
    setTimeout(() => $("#drawerClose").focus(), 60);
  }
  function closeDrawer() { drawer.classList.remove("on"); scrim.classList.remove("on"); document.body.classList.remove("no-scroll"); drawer.setAttribute("aria-hidden", "true"); if (location.hash.startsWith("#p=")) history.replaceState(null, "", location.pathname + location.search); if (lastFocus) lastFocus.focus(); }
  $("#drawerClose").addEventListener("click", closeDrawer); scrim.addEventListener("click", closeDrawer);
  const secH = (t, id) => h("h4", { id }, t);
  function openProduct(id) {
    const p = byId(id); if (!p) return;
    history.replaceState(null, "", `#p=${id}`);
    const body = [
      h("div", { class: "chips" }, h("span", { class: "status", "data-s": p.status }, p.status), h("span", { class: "chip acc" }, p.category), ...p.stack.map((s) => h("span", { class: "chip" }, s))),
      secH("What it is", "d-what"), h("p", {}, p.what),
      secH("Engines inside", "d-eng"), h("ul", {}, ...p.engines.map((e) => h("li", {}, e))),
      secH("Value", "d-val"), h("p", {}, p.value),
      secH("Evidence", "d-ev"), h("div", { class: "metrics" }, ...p.evidence.map((e) => h("div", { class: "metric" }, h("b", { class: "num" }, e.v), h("span", {}, e.k, " ", h("span", { class: "src", "data-src": e.src }, e.src))))),
      h("p", { style: "font-size:11.5px;color:var(--mut);margin-top:8px" }, "R&D figures are internal validation on synthetic or public benchmark data. SoW figures are stated targets, not measured outcomes. CV figures come from the October 2026 CV."),
      secH("Clients and context", "d-cl"), h("ul", {}, ...p.clients.map((c) => h("li", {}, c)))
    ];
    const go = (sel) => () => $(sel).scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    openDrawer(p.name, `PORTFOLIO · ${p.category.toUpperCase()} · ${p.backronym}`, body, [
      { label: "Engines", fn: go("#d-eng") }, { label: "Value", fn: go("#d-val") }, { label: "Clients", fn: go("#d-cl") },
      { label: "Ask about this", fn: () => { closeDrawer(); openNav(); ask(`Tell me about ${p.name.split(" ·")[0]}`); } },
      { label: "Copy link", fn: () => { navigator.clipboard?.writeText(location.href); toast("Link copied"); } }
    ], p.art, `var(--${p.accent === "water" ? "water" : p.accent})`);
  }
  function openTimeline(e) {
    const body = [h("div", { class: "chips" }, h("span", { class: "chip acc" }, `${e.start} → ${e.current ? "present" : e.end}`), h("span", { class: "chip" }, e.place || "remote"), h("span", { class: "chip agent" }, e.lane === "role" ? "Role" : "Learning")), secH("What happened"), h("p", {}, e.detail || e.title)];
    const i = S.timeline.indexOf(e); const prev = S.timeline[i - 1], next = S.timeline[i + 1];
    openDrawer(e.title, `CAREER · ${e.org.toUpperCase()}`, body, [prev && { label: "← Earlier", fn: () => openTimeline(prev) }, next && { label: "Later →", fn: () => openTimeline(next) }, { label: "Ask about this", fn: () => { closeDrawer(); openNav(); ask("Where has Adi worked?"); } }].filter(Boolean), null);
    setCursor(ym(e.start) + .02);
  }
  function openDiscipline(d) {
    const rel = S.products.filter((p) => ({ re: ["aether", "prism", "ltro", "wrfm"], hyb: ["stpf", "prism", "energyai", "headwaters"], swe: ["aether", "prism", "stpf", "aurora"], ds: ["stpf", "spectre", "wtip"], mba: ["energyai", "wrfm", "aurora"] }[d.id] || []).includes(p.id));
    openDrawer(d.name, `DISCIPLINE · ${d.short}`, [h("div", { class: "chips" }, h("span", { class: "chip acc" }, d.tag)), secH("Evidence"), h("p", {}, d.evidence), secH("Self-assessment"), h("p", {}, `Low ${Math.round(d.level[0] * 100)} % · mid ${Math.round(d.level[1] * 100)} % · high ${Math.round(d.level[2] * 100)} %. The spread is the honest band, not a score from a test.`), secH("Where it shows"), h("ul", {}, ...rel.map((p) => h("li", {}, h("a", { href: `#p=${p.id}`, onclick: (ev) => { ev.preventDefault(); openProduct(p.id); } }, p.name), " · ", p.claim)))], [{ label: "Open the portfolio", fn: () => { closeDrawer(); $("#portfolio").scrollIntoView({ behavior: "smooth" }); } }], null);
  }
  function openClient(c, group) {
    const rel = S.products.filter((p) => p.clients.some((x) => x.toLowerCase().includes(c.name.split(" ")[0].toLowerCase())));
    openDrawer(c.name, `CLIENTS · ${group.toUpperCase()}`, [secH("Engagement"), h("p", {}, c.what), secH("Related products"), rel.length ? h("ul", {}, ...rel.map((p) => h("li", {}, h("a", { href: `#p=${p.id}`, onclick: (ev) => { ev.preventDefault(); openProduct(p.id); } }, p.name), " · ", p.claim))) : h("p", {}, "Advisory, presales or employment context rather than a named product."), h("p", { style: "font-size:11.5px;color:var(--mut);margin-top:12px" }, "A client name marks an engagement, not an endorsement. No client data appears on this site.")], [{ label: "All clients", fn: () => { closeDrawer(); $("#clients").scrollIntoView({ behavior: "smooth" }); } }], null);
  }

  /* ---------- navigator (scripted) ---------- */
  const navr = $("#navr"), orb = $("#orb");
  function openNav() { navr.classList.add("on"); orb.setAttribute("aria-expanded", "true"); setTimeout(() => $("#navInput").focus(), 50); if (!$("#msgs").children.length) say("I answer from the content of this page only. Ask about a product, a client, the career, uncertainty or how to get in touch.", null, "page_content · ready"); }
  function closeNav() { navr.classList.remove("on"); orb.setAttribute("aria-expanded", "false"); }
  orb.addEventListener("click", () => navr.classList.contains("on") ? closeNav() : openNav());
  $("#navClose").addEventListener("click", closeNav);
  function say(text, ref, tc) { const m = h("div", { class: "msg" }, tc ? h("div", { class: "tc" }, tc) : null, h("div", {}, text), ref ? h("a", { class: "go", href: "#" + (byId(ref) ? "p=" + ref : ref), onclick: (e) => { e.preventDefault(); if (byId(ref)) openProduct(ref); else $("#" + ref)?.scrollIntoView({ behavior: "smooth" }); } }, byId(ref) ? `Open ${byId(ref).name} →` : "Go to the section →") : null); $("#msgs").append(m); $("#msgs").scrollTop = 1e6; }
  function ask(q) {
    $("#msgs").append(h("div", { class: "msg me" }, q)); const ql = q.toLowerCase();
    const prod = S.products.find((p) => ql.includes(p.id) || ql.includes(p.name.split(" ")[0].toLowerCase()));
    let best = null, bs = 0; S.faq.forEach((f) => { const sc = f.keys.reduce((a, k) => a + (ql.includes(k) ? k.length : 0), 0); if (sc > bs) { bs = sc; best = f; } });
    const t0 = performance.now();
    setTimeout(() => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      if (prod && (!best || bs < 6 || byId(best.ref) === prod)) say(`${prod.name}: ${prod.claim} ${prod.what} Evidence: ${prod.evidence.map((e) => `${e.k} ${e.v} (${e.src})`).join(", ")}.`, prod.id, `page_content · ${prod.id} · ${ms} ms · 0 LLM calls`);
      else if (best) say(best.a, best.ref, `page_content · ${best.ref} · ${ms} ms · 0 LLM calls`);
      else say("I do not have that on this page. Try a product name, 'clients', 'uncertainty', 'career', 'education' or 'contact'.", null, `page_content · no match · ${ms} ms`);
    }, reduced() ? 0 : 260);
  }
  $("#navForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#navInput").value.trim(); if (!v) return; $("#navInput").value = ""; ask(v); });
  function renderNavSugg() { const ps = S.personas.find((x) => x.id === prefs.persona) || S.personas[0]; $("#navSugg").replaceChildren(...ps.questions.map((q) => h("button", { onclick: () => ask(q) }, q))); }

  /* ---------- palette ---------- */
  const pal = $("#palette"), palIn = $("#palInput"), palList = $("#palList");
  let palItems = [], palIdx = 0;
  const sections = [["hero", "Start here"], ["fusion", "Disciplines"], ["portfolio", "Portfolio"], ["research", "Research and IP"], ["clients", "Clients"], ["timeline", "Career"], ["education", "Education and awards"], ["contact", "Contact"]];
  function buildPal() {
    const items = [];
    sections.forEach(([id, l]) => items.push({ k: "Section", l, fn: () => $("#" + id).scrollIntoView({ behavior: "smooth" }) }));
    S.products.forEach((p) => items.push({ k: "Product", l: `${p.name} · ${p.category}`, fn: () => openProduct(p.id) }));
    S.timeline.filter((e) => e.lane === "role").forEach((e) => items.push({ k: "Career", l: `${e.org} · ${e.title}`, fn: () => openTimeline(e) }));
    items.push({ k: "Command", l: `Switch to ${prefs.mode === "dark" ? "light" : "dark"} mode`, fn: toggleMode }, { k: "Command", l: `Theme: ${prefs.theme === "night" ? "Paper" : "Reservoir night"}`, fn: () => setTheme(prefs.theme === "night" ? "paper" : "night") }, { k: "Command", l: "Start the tour", fn: startTour }, { k: "Command", l: "Replay history", fn: () => { $("#timeline").scrollIntoView({ behavior: "smooth" }); setTimeout(play, 500); } }, { k: "Command", l: "Copy email address", fn: () => { navigator.clipboard?.writeText(S.profile.email); toast("Email copied"); } }, { k: "Command", l: "Open LinkedIn", fn: () => window.open(S.profile.linkedin, "_blank", "noopener") }, { k: "Command", l: `Motion ${prefs.motion === "on" ? "off" : "on"}`, fn: toggleMotion }, { k: "Command", l: "Ask the navigator", fn: openNav }, { k: "Command", l: "Keyboard shortcuts", fn: () => $("#keys").showModal() });
    return items;
  }
  function openPal() { pal.classList.add("on"); palIn.value = ""; filterPal(""); palIn.focus(); }
  function closePal() { pal.classList.remove("on"); }
  function filterPal(q) { const all = buildPal(); const ql = q.toLowerCase(); palItems = all.filter((i) => !ql || (i.k + " " + i.l).toLowerCase().includes(ql)).slice(0, 14); palIdx = 0; palList.replaceChildren(...palItems.map((i, n) => h("li", { class: n === 0 ? "on" : "", onclick: () => { closePal(); i.fn(); }, onmousemove: () => { palIdx = n; $$("li", palList).forEach((li, m) => li.classList.toggle("on", m === n)); } }, h("span", { class: "k" }, i.k), i.l))); }
  palIn.addEventListener("input", () => filterPal(palIn.value));
  palIn.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { palIdx = Math.min(palIdx + 1, palItems.length - 1); } else if (e.key === "ArrowUp") { palIdx = Math.max(palIdx - 1, 0); } else if (e.key === "Enter") { e.preventDefault(); const i = palItems[palIdx]; if (i) { closePal(); i.fn(); } return; } else return; e.preventDefault(); $$("li", palList).forEach((li, m) => li.classList.toggle("on", m === palIdx)); });
  pal.addEventListener("click", (e) => { if (e.target === pal) closePal(); });
  $("#palBtn").addEventListener("click", openPal);

  /* ---------- tour ---------- */
  let tourI = -1; const ring = $("#tourRing"), coach = $("#coach");
  function startTour() { tourI = 0; showStep(); }
  function showStep() {
    const s = S.tour[tourI]; if (!s) return endTour();
    const el = $(s.target); el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    setTimeout(() => {
      const r = el.getBoundingClientRect(); const top = clamp(r.top, 64, innerHeight - 100), hgt = Math.min(r.height, innerHeight - top - 20);
      Object.assign(ring.style, { left: r.left - 8 + "px", top: top - 8 + "px", width: r.width + 16 + "px", height: hgt + 16 + "px", display: "block" });
      coach.style.display = "block"; const cTop = top + hgt > innerHeight - 190 ? Math.max(72, top - 10) : top + Math.min(hgt, 260); Object.assign(coach.style, { left: Math.min(r.left + 20, innerWidth - 360) + "px", top: Math.min(cTop, innerHeight - 180) + "px" });
      $("#coachStep").textContent = `Step ${tourI + 1} of ${S.tour.length}`; $("#coachTitle").textContent = s.title; $("#coachBody").textContent = s.body; $("#coachNext").textContent = tourI === S.tour.length - 1 ? "Finish" : "Next →"; $("#coachNext").focus();
    }, reduced() ? 0 : 450);
  }
  function endTour() { tourI = -1; ring.style.display = "none"; coach.style.display = "none"; }
  $("#coachNext").addEventListener("click", () => { tourI++; showStep(); });
  $("#coachBack").addEventListener("click", () => { tourI = Math.max(0, tourI - 1); showStep(); });
  $("#coachSkip").addEventListener("click", endTour);
  $("#coachDont").addEventListener("change", (e) => { prefs.tourSeen = e.target.checked; save(); });
  $$("[data-tour]").forEach((b) => b.addEventListener("click", startTour));
  addEventListener("resize", () => { if (tourI >= 0) showStep(); });

  /* ---------- controls ---------- */
  const setTheme = (t) => { prefs.theme = t; save(); applyPrefs(); };
  const toggleMode = () => { prefs.mode = prefs.mode === "dark" ? "light" : "dark"; save(); applyPrefs(); };
  const toggleMotion = () => { prefs.motion = prefs.motion === "on" ? "off" : "on"; save(); applyPrefs(); toast(prefs.motion === "off" ? "Motion off" : "Motion on"); };
  $("#themeSel").addEventListener("change", (e) => setTheme(e.target.value));
  $("#modeBtn").addEventListener("click", toggleMode);
  $("#motionBtn").addEventListener("click", toggleMotion);
  $("#keysBtn").addEventListener("click", () => $("#keys").showModal());
  $("#keysClose").addEventListener("click", () => $("#keys").close());
  $("#copyMail").addEventListener("click", () => { navigator.clipboard?.writeText(S.profile.email); toast("Email copied"); });
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("on") ? closePal() : openPal(); return; }
    if (e.key === "Escape") { if (pal.classList.contains("on")) closePal(); else if (tourI >= 0) endTour(); else if (drawer.classList.contains("on")) closeDrawer(); else if (navr.classList.contains("on")) closeNav(); return; }
    if (typing) return;
    if (e.key === "?") { e.preventDefault(); $("#keys").open ? $("#keys").close() : $("#keys").showModal(); }
    else if (e.key.toLowerCase() === "t") startTour();
    else if (e.key.toLowerCase() === "a") openNav();
    else if (e.key.toLowerCase() === "m") toggleMode();
    else if (e.key.toLowerCase() === "r") { $("#timeline").scrollIntoView({ behavior: "smooth" }); setTimeout(play, 400); }
    else if (e.key >= "1" && e.key <= "8") $("#" + sections[+e.key - 1][0]).scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- scroll spy, reveal ---------- */
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$(".nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach(([id]) => spy.observe($("#" + id)));
  const rev = new IntersectionObserver((es) => es.forEach((e, i) => { if (e.isIntersecting) { e.target.style.transitionDelay = (Math.min(i, 8) * 40) + "ms"; e.target.classList.add("in"); rev.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });

  /* ---------- boot ---------- */
  renderHero(); renderFusion(); renderPortfolio(); renderResearch(); renderClients(); renderTimeline(); renderTail(); renderNavSugg(); applyPrefs();
  $$(".reveal").forEach((el) => rev.observe(el));
  $("#personaPill").textContent = prefs.persona ? `Viewing as ${S.personas.find((x) => x.id === prefs.persona).title.toLowerCase()}` : "Viewing as guest";
  if (prefs.persona) setTimeout(() => { const ps = S.personas.find((x) => x.id === prefs.persona); $$(".pcard").forEach((c) => c.classList.toggle("focus-dim", !!ps && !ps.focus.includes(c.dataset.id) && ps.focus.some((f) => byId(f)))); }, 0);
  if (location.hash.startsWith("#p=")) { const id = location.hash.slice(3); if (byId(id)) setTimeout(() => openProduct(id), 300); }
  else if (!prefs.tourSeen && !sessionStorage.getItem("adi-tour-offered")) { sessionStorage.setItem("adi-tour-offered", "1"); setTimeout(() => toast("Press T to start the tour · Ctrl+K to search"), 1200); }
})();
