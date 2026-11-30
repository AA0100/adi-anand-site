/* Procedural visuals for adi-anand.site. Canvas 2D only, no dependencies.
   Every field, grid and signal drawn here is synthetic. */
window.Art = (() => {
  "use strict";
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
  const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pal = () => ({ acc: cssVar("--acc"), ink: cssVar("--ink"), mut: cssVar("--mut"), line: cssVar("--line-strong"), oil: cssVar("--oil"), water: cssVar("--water"), gas: cssVar("--gas"), pressure: cssVar("--pressure"), violet: cssVar("--violet"), amber: cssVar("--amber"), green: cssVar("--green"), teal: cssVar("--teal"), blue: cssVar("--blue"), cyan: cssVar("--cyan"), card: cssVar("--card"), grid: cssVar("--chart-grid"), bg: cssVar("--bg"), dark: document.documentElement.dataset.mode === "dark" });
  const pc = (hx) => { if (hx.startsWith("rgb")) return hx.match(/[\d.]+/g).slice(0, 3).map(Number); const n = parseInt(hx.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const alpha = (hx, a) => { const [r, g, b] = pc(hx); return `rgba(${r},${g},${b},${a})`; };
  const mix = (c1, c2, t) => { const a = pc(c1), b = pc(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1)))).join(",")})`; };
  const shade = (hx, k) => { const [r, g, b] = pc(hx); return `rgb(${[r, g, b].map((v) => clamp(Math.round(v * k), 0, 255)).join(",")})`; };
  const font = (px, wgt = 600) => `${wgt} ${px}px ${cssVar("--font")}`;
  const label = (ctx, P, text, x = 10, y = 14) => { ctx.fillStyle = P.mut; ctx.font = font(9); ctx.textAlign = "left"; ctx.fillText(text, x, y); };
  const noise2 = (x, y, s = 1) => { const n = Math.sin(x * 12.9898 * s + y * 78.233) * 43758.5453; return n - Math.floor(n); };
  const smooth = (x, y, s = 1) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; const a = noise2(x0, y0, s), b = noise2(x0 + 1, y0, s), c = noise2(x0, y0 + 1, s), d = noise2(x0 + 1, y0 + 1, s); const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(a, b, u), lerp(c, d, u), v); };
  const fbm = (x, y, s = 1) => smooth(x, y, s) * .6 + smooth(x * 2.1, y * 2.1, s + 1) * .3 + smooth(x * 4.3, y * 4.3, s + 2) * .1;

  /* ---------- tiny 3D ---------- */
  const cam = (w, h, yaw, pitch, dist = 3.2, zoom = 1) => ({ cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch), dist, f: Math.min(w, h * 2.4) * 1.15 * zoom, cx: w / 2, cyy: h / 2 });
  const proj = (c, x, y, z) => { const x1 = x * c.cy - y * c.sy, y1 = x * c.sy + y * c.cy; const y2 = y1 * c.cp - z * c.sp, z2 = y1 * c.sp + z * c.cp; const d = c.dist + y2; const s = c.f / d; return { x: c.cx + x1 * s, y: c.cyy - z2 * s, d, s }; };
  const quad = (ctx, pts, fill, stroke, lw = .6) => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
  const stick = (ctx, c, x, y, z0, z1, col, P, r = 3) => { const a = proj(c, x, y, z0), b = proj(c, x, y, z1); ctx.strokeStyle = alpha(P.ink, .8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(b.x, b.y, r * b.s / 200 + 2, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; };
  const satCol = (P, sw) => mix(P.oil, P.water, sw);

  /* surface mesh helper: hf(i,j) → z, cf(i,j) → colour; draws back to front */
  function mesh(ctx, c, nx, ny, hf, cf, P, opts = {}) {
    const sx = opts.sx || 1.6, sy = opts.sy || 1.1; const faces = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => proj(c, (a / nx - .5) * sx, (b / ny - .5) * sy, hf(a, b)));
      faces.push({ d: (p[0].d + p[2].d) / 2, p, col: cf(i, j) });
    }
    faces.sort((a, b) => b.d - a.d);
    faces.forEach((f) => quad(ctx, f.p, f.col, opts.wire === false ? null : alpha(P.bg, opts.wireA || .35), .5));
  }

  const kinds = {
    /* ---------- hero: field-scale point cloud ---------- */
    hero(ctx, w, h, t, P, st) {
      const NX = 44, NY = 30, NZ = 4; if (!st.w) { const r = rand(77); st.w = []; for (let i = 0; i < 22; i++) st.w.push({ x: .08 + r() * .84, y: .08 + r() * .84, inj: i >= 15 }); }
      const yaw = -.6 + t * .05 + (st.mx || 0) * .35, pitch = 1.0 + (st.my || 0) * .2; const c = cam(w, h, yaw, pitch, 3.4, .78); c.cx = w * .68; c.cyy = h * .5;
      const front = .35 + .5 * (.5 + .5 * Math.sin(t * .18));
      const pts = [];
      for (let z = 0; z < NZ; z++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const u = i / NX, v = j / NY; let sw = .12; st.w.forEach((q) => { if (!q.inj) return; const d = Math.hypot(u - q.x, v - q.y) * (1 + fbm(u * 3, v * 3, 7) * .6); sw = Math.max(sw, clamp((front - d * 2.2 - z * .08) * 2.4, 0, .85)); }); const p = proj(c, (u - .5) * 1.7, (v - .5) * 1.2, -.08 + z * .07 + fbm(u * 2, v * 2, 3) * .12); pts.push({ p, sw, z }); }
      pts.sort((a, b) => b.p.d - a.p.d);
      pts.forEach(({ p, sw, z }) => { const sz = clamp(p.s * .012, 1.2, 4.2); ctx.fillStyle = alpha(satCol(P, sw), .18 + z * .14 + sw * .3); ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz); });
      ctx.setLineDash([2, 9]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 1;
      st.w.filter((q) => q.inj).forEach((inj) => { st.w.filter((q) => !q.inj).map((p) => ({ p, d: Math.hypot(p.x - inj.x, p.y - inj.y) })).sort((a, b) => a.d - b.d).slice(0, 3).forEach(({ p }) => { const a = proj(c, (inj.x - .5) * 1.7, (inj.y - .5) * 1.2, .26), b = proj(c, (p.x - .5) * 1.7, (p.y - .5) * 1.2, .26); ctx.strokeStyle = alpha(P.acc, .35); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }); });
      ctx.setLineDash([]);
      st.w.forEach((q) => stick(ctx, c, (q.x - .5) * 1.7, (q.y - .5) * 1.2, .2, .34, q.inj ? P.water : P.acc, P, 2.6));
    },

    /* ---------- AETHER: voxel block with shaded faces ---------- */
    voxel(ctx, w, h, t, P, st) {
      const NX = 16, NY = 11, NZ = 5; const c = cam(w, h, .55 + Math.sin(t * .15) * .5, .72, 3.6, .85); const front = (t * .07) % 1.5;
      if (!st.k) { const r = rand(3); st.k = []; for (let i = 0; i < NX * NY; i++) st.k.push(.7 + r() * .6); }
      const sat = (x, y, z) => clamp((front - Math.hypot(x - 1.5, y - 1.5) / Math.hypot(NX, NY) * 1.7 * st.k[y * NX + x] - z * .09) * 2.2, 0, 1);
      const P3 = (x, y, z) => proj(c, (x / NX - .5) * 1.7, (y / NY - .5) * 1.2, z / NZ * .5 - .25);
      const cells = []; for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { if (z < NZ - 1 && x > 0 && y > 0 && x < NX - 1 && y < NY - 1) continue; cells.push({ x, y, z, d: P3(x + .5, y + .5, z + .5).d }); }
      cells.sort((a, b) => b.d - a.d);
      const vis = { px: Math.sin(c.sy) >= 0, py: c.cy >= 0 };
      cells.forEach(({ x, y, z }) => { const col = satCol(P, sat(x, y, z)); const a = P3(x, y, z + 1), b = P3(x + 1, y, z + 1), d = P3(x + 1, y + 1, z + 1), e = P3(x, y + 1, z + 1), a0 = P3(x, y, z), b0 = P3(x + 1, y, z), d0 = P3(x + 1, y + 1, z), e0 = P3(x, y + 1, z);
        if (z === NZ - 1) quad(ctx, [a, b, d, e], shade(col, P.dark ? 1.05 : 1), alpha(P.bg, .35));
        if (y === NY - 1 || y === 0) quad(ctx, y === NY - 1 ? [e, d, d0, e0] : [a, b, b0, a0], shade(col, .72), alpha(P.bg, .3));
        if (x === NX - 1 || x === 0) quad(ctx, x === NX - 1 ? [b, d, d0, b0] : [a, e, e0, a0], shade(col, .55), alpha(P.bg, .3)); });
      [[1.5, 1.5, P.water], [13, 8.5, P.oil], [4, 8.5, P.oil], [12.5, 2.5, P.oil], [8, 5.5, P.oil]].forEach(([x, y, col]) => stick(ctx, c, (x / NX - .5) * 1.7, (y / NY - .5) * 1.2, .25, .42, col, P));
      label(ctx, P, "FULLY IMPLICIT · F4 · WATER FRONT · SYNTHETIC");
    },

    /* ---------- HEADWATERS: structural surface with wells ---------- */
    field(ctx, w, h, t, P, st) {
      const nx = 34, ny = 24; const c = cam(w, h, -.75 + t * .06, .78, 3.4, .95); const front = .3 + ((t * .04) % 1) * .9;
      const hf = (i, j) => { const u = i / nx - .5, v = j / ny - .5; return -.22 + .22 * Math.exp(-(u * u * 5 + v * v * 9)) + fbm(i * .25, j * .25, 11) * .08; };
      const cf = (i, j) => { const u = i / nx, v = j / ny; const d = Math.hypot(u - .22, v - .3) + Math.hypot(u - .78, v - .72) * .6; const sw = clamp((front - d * 1.6) * 1.8 + .1, .08, .85); const zk = .8 + hf(i, j) * 1.4; return shade(satCol(P, sw), zk); };
      mesh(ctx, c, nx, ny, hf, cf, P, { sx: 1.7, sy: 1.2 });
      [[.22, .3, 1], [.78, .72, 1], [.5, .5, 0], [.35, .7, 0], [.65, .28, 0], [.5, .15, 0], [.85, .4, 0], [.15, .6, 0]].forEach(([u, v, inj]) => { const z = hf(u * nx, v * ny); stick(ctx, c, (u - .5) * 1.7, (v - .5) * 1.2, z, z + .22, inj ? P.water : P.acc, P); });
      label(ctx, P, "SYNTHETIC FIELD · STRUCTURE · WATER SWEEP · EXPORT BUNDLE");
    },

    /* ---------- Studio: corner-point grid with fault and sectors ---------- */
    cornerpoint(ctx, w, h, t, P, st) {
      const nx = 36, ny = 26; const c = cam(w, h, -.5 + Math.sin(t * .12) * .35, .82, 3.4, .95);
      const fault = (i, j) => (i / nx + (j / ny) * .35 > .62 ? -.07 : 0);
      const hf = (i, j) => { const u = i / nx - .5, v = j / ny - .5; return -.2 + .2 * Math.exp(-(u * u * 4 + v * v * 7)) + fbm(i * .2, j * .2, 5) * .06 + fault(i, j); };
      const sec = [P.teal, P.amber, P.violet, P.green, P.blue];
      const cf = (i, j) => { const u = i / nx, v = j / ny; const s = u < .35 ? (v < .5 ? 0 : 1) : u < .62 ? 2 : (v < .5 ? 3 : 4); return alpha(shade(sec[s], .85 + hf(i, j) * 1.2), .75); };
      mesh(ctx, c, nx, ny, hf, cf, P, { sx: 1.7, sy: 1.2, wireA: .45 });
      const r = rand(19); if (!st.wl) { st.wl = []; for (let k = 0; k < 26; k++) st.wl.push([.06 + r() * .88, .06 + r() * .88, r() > .7]); }
      st.wl.forEach(([u, v, inj]) => { const z = hf(u * nx, v * ny); stick(ctx, c, (u - .5) * 1.7, (v - .5) * 1.2, z, z + .16, inj ? P.water : P.ink, P, 2); });
      label(ctx, P, "CORNER-POINT · 5 SECTORS · FAULT · HUNDREDS OF WELLS · SYNTHETIC");
    },

    /* ---------- SPECTRE: response surface ---------- */
    surface(ctx, w, h, t, P, st) {
      const nx = 28, ny = 28; const c = cam(w, h, -.7 + t * .08, .7, 3.3, .95);
      const f = (u, v) => .28 * Math.exp(-(((u - .62) ** 2) / .05 + ((v - .4) ** 2) / .08)) + .16 * Math.exp(-(((u - .22) ** 2) / .04 + ((v - .72) ** 2) / .05)) + .03 * Math.sin(u * 14) * Math.cos(v * 11);
      const hf = (i, j) => f(i / nx, j / ny) - .12;
      mesh(ctx, c, nx, ny, hf, (i, j) => alpha(mix(P.blue, P.amber, f(i / nx, j / ny) / .3), .55), P, { sx: 1.5, sy: 1.5, wireA: .6 });
      if (!st.s) { const r = rand(21); st.s = []; for (let i = 0; i < 60; i++) st.s.push([(i % 10 + r()) / 10, (Math.floor(i / 10) + r()) / 6]); }
      const k = reduced() ? 60 : Math.floor((t * 7) % 80);
      st.s.forEach(([u, v], i) => { if (i > k) return; const p = proj(c, (u - .5) * 1.5, (v - .5) * 1.5, hf(u * nx, v * ny) + .015); ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * p.s / 160 + .6, 0, 6.28); ctx.fill(); });
      if (k > 30) { const p = proj(c, (.62 - .5) * 1.5, (.4 - .5) * 1.5, hf(.62 * nx, .4 * ny) + .05); ctx.strokeStyle = P.amber; ctx.shadowColor = P.amber; ctx.shadowBlur = 10; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + Math.sin(t * 3) * 1.5, 0, 6.28); ctx.stroke(); ctx.shadowBlur = 0; }
      label(ctx, P, `DoE ${Math.min(k, 60)} of 60 · PROXY SURFACE · OPTIMUM FOUND ON THE SURROGATE`);
    },

    /* ---------- LtRO: ontology stack with tank fluxes ---------- */
    ontology(ctx, w, h, t, P, st) {
      const c = cam(w, h, -.65 + Math.sin(t * .1) * .25, .5, 4.0, .8); const planes = [{ z: -.62, name: "tanks and wells", col: P.water }, { z: 0, name: "diagnostic tools", col: P.teal }, { z: .62, name: "answers with provenance", col: P.violet }];
      planes.forEach((pl) => { const q = [[-.7, -.42], [.7, -.42], [.7, .42], [-.7, .42]].map(([x, y]) => proj(c, x, y, pl.z)); quad(ctx, q, alpha(pl.col, .08), alpha(pl.col, .55), 1); const lp = proj(c, .74, -.42, pl.z); ctx.fillStyle = P.mut; ctx.font = font(8.5); ctx.textAlign = "left"; ctx.fillText(pl.name.toUpperCase(), lp.x + 4, lp.y); });
      const tanks = [[-.45, -.2], [.1, -.25], [.45, .15], [-.25, .25]]; const links = [[0, 1], [1, 2], [0, 3], [3, 2]];
      links.forEach(([a, b], i) => { const A = proj(c, tanks[a][0], tanks[a][1], -.62), B = proj(c, tanks[b][0], tanks[b][1], -.62); ctx.strokeStyle = alpha(P.water, .8); ctx.lineWidth = 2; ctx.setLineDash([5, 9]); ctx.lineDashOffset = -t * 30 - i * 4; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); });
      ctx.setLineDash([]);
      tanks.forEach(([x, y], i) => { const n = 10; const pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.28; pts.push(proj(c, x + Math.cos(a) * .15, y + Math.sin(a) * .11, -.62)); } quad(ctx, pts, alpha(P.water, .25 + .1 * Math.sin(t * 2 + i)), alpha(P.water, .9), 1); const top = proj(c, x, y, -.62); ctx.fillStyle = P.ink; ctx.font = font(8); ctx.textAlign = "center"; ctx.fillText("T" + (i + 1), top.x, top.y + 3); });
      const tools = [[-.5, 0], [-.18, -.3], [.18, .3], [.5, 0], [0, 0]]; const names = ["VRR", "MBAL", "Hall", "RF", "CRM"];
      tools.forEach(([x, y], i) => { const p = proj(c, x, y, 0); ctx.fillStyle = P.card; ctx.strokeStyle = P.teal; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(p.x - 14, p.y - 6, 28, 12, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = P.ink; ctx.font = font(7.5); ctx.textAlign = "center"; ctx.fillText(names[i], p.x, p.y + 2.5); });
      const ans = proj(c, 0, 0, .62); ctx.fillStyle = alpha(P.violet, .25); ctx.strokeStyle = P.violet; ctx.beginPath(); ctx.roundRect(ans.x - 44, ans.y - 9, 88, 18, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = P.ink; ctx.font = font(8); ctx.fillText("✓ numbers traced to tools", ans.x, ans.y + 3);
      for (let k = 0; k < 6; k++) { const u = (t * .25 + k / 6) % 1; const src = tanks[k % 4], mid = tools[k % 5]; const from = u < .5 ? proj(c, lerp(src[0], mid[0], u * 2), lerp(src[1], mid[1], u * 2), lerp(-.62, 0, u * 2)) : proj(c, lerp(mid[0], 0, (u - .5) * 2), lerp(mid[1], 0, (u - .5) * 2), lerp(0, .62, (u - .5) * 2)); ctx.fillStyle = P.ink; ctx.shadowColor = P.acc; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(from.x, from.y, 2, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.textAlign = "left"; label(ctx, P, "ONTOLOGY STACK · TANK FLUXES · LINEAGE");
    },

    /* ---------- 3DViz: orthogonal slices ---------- */
    slices(ctx, w, h, t, P, st) {
      const c = cam(w, h, -.7 + t * .1, .6, 3.4, .95); const n = 18; const faces = [];
      const colAt = (u, v, k) => mix(P.water, P.gas, fbm(u * 4 + k, v * 4, 23 + k));
      const addPlane = (fn, k) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const [x, y, z] = fn(a / n - .5, b / n - .5); return proj(c, x, y, z); }); faces.push({ d: (p[0].d + p[2].d) / 2, p, col: alpha(colAt(i / n, j / n, k), .8) }); } };
      const sx = .55 + Math.sin(t * .4) * .3;
      addPlane((a, b) => [a * 1.4, b * 1.0, -.35], 0); addPlane((a, b) => [a * 1.4, (sx - .5) * 1.0, b * .7], 1); addPlane((a, b) => [-.7, a * 1.0, b * .7], 2);
      faces.sort((a, b) => b.d - a.d); faces.forEach((f) => quad(ctx, f.p, f.col, null));
      const box = [[-.7, -.5, -.35], [.7, -.5, -.35], [.7, .5, -.35], [-.7, .5, -.35], [-.7, -.5, .35], [.7, -.5, .35], [.7, .5, .35], [-.7, .5, .35]].map(([x, y, z]) => proj(c, x, y, z));
      ctx.strokeStyle = alpha(P.ink, .5); ctx.lineWidth = 1; [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(box[a].x, box[a].y); ctx.lineTo(box[b].x, box[b].y); ctx.stroke(); });
      label(ctx, P, "GRID · I, J, K SLICES · PROPERTY PLAYBACK");
    },

    /* ---------- CCS plume ---------- */
    plume(ctx, w, h, t, P, st) {
      const c = cam(w, h, -.6 + t * .07, .75, 3.4, .95); if (!st.p) { const r = rand(41); st.p = []; for (let i = 0; i < 900; i++) { const a = r() * 6.28, rr = Math.sqrt(r()), z = r(); st.p.push([Math.cos(a) * rr, Math.sin(a) * rr * .7, z, r()]); } }
      for (let k = 0; k < 4; k++) { const q = [[-.85, -.6], [.85, -.6], [.85, .6], [-.85, .6]].map(([x, y]) => proj(c, x, y, -.3 + k * .18)); quad(ctx, q, alpha(k === 3 ? P.amber : P.ink, .05), alpha(P.ink, .25), .8); }
      const R = .25 + ((t * .05) % 1) * .55; const pts = st.p.map(([x, y, z, s]) => ({ p: proj(c, x * R * (1 + z * .6), y * R * (1 + z * .6), -.28 + z * .5 * clamp(R, 0, 1) * .9), s, z })).sort((a, b) => b.p.d - a.p.d);
      pts.forEach(({ p, s, z }) => { ctx.fillStyle = alpha(mix(P.teal, P.amber, z), .25 + s * .4); ctx.fillRect(p.x - 1, p.y - 1, 2 + p.s / 160, 2 + p.s / 160); });
      stick(ctx, c, 0, 0, -.3, .5, P.teal, P);
      label(ctx, P, "CO2 PLUME · CAPROCK · CONTAINMENT · SYNTHETIC");
    },

    /* ---------- thermal: steam chamber ---------- */
    steam(ctx, w, h, t, P, st) {
      const NX = 14, NY = 8, NZ = 6; const c = cam(w, h, .5 + Math.sin(t * .12) * .4, .62, 3.6, .95); const g = (t * .08) % 1.3;
      const P3 = (x, y, z) => proj(c, (x / NX - .5) * 1.7, (y / NY - .5) * 1.0, z / NZ * .6 - .3);
      const T = (x, y, z) => clamp(g - Math.hypot((x - 7) / 7, (y - 4) / 4, (z - 1.5) / 3) * 1.2, 0, 1);
      const cells = []; for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { if (z < NZ - 1 && x > 0 && y > 0 && x < NX - 1 && y < NY - 1 && y !== 4) continue; if (y > 4 && z < NZ - 1) continue; cells.push({ x, y, z, d: P3(x + .5, y + .5, z + .5).d }); }
      cells.sort((a, b) => b.d - a.d);
      cells.forEach(({ x, y, z }) => { const tt = T(x, y, z); const col = mix(shade(P.amber, .35), P.amber, tt); const a = P3(x, y, z + 1), b = P3(x + 1, y, z + 1), d = P3(x + 1, y + 1, z + 1), e = P3(x, y + 1, z + 1), a0 = P3(x, y, z), b0 = P3(x + 1, y, z), d0 = P3(x + 1, y + 1, z), e0 = P3(x, y + 1, z); if (z === NZ - 1 || y === 4) quad(ctx, [a, b, d, e], col, alpha(P.bg, .3)); if (y === 4) quad(ctx, [e, d, d0, e0], shade(col, .75), alpha(P.bg, .3)); if (x === NX - 1) quad(ctx, [b, d, d0, b0], shade(col, .55), alpha(P.bg, .3)); });
      const A = P3(2, 4.5, 1.2), B = P3(12, 4.5, 1.2); ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      label(ctx, P, "STEAM CHAMBER · HORIZONTAL PAIR · THERMAL HISTORY MATCH");
    },

    /* ---------- globe (shared by the fields section and the deploy card) ---------- */
    globe(ctx, w, h, t, P, st) { drawGlobe(ctx, w, h, t, P, st, false); },
    deploy(ctx, w, h, t, P, st) { drawGlobe(ctx, w, h, t, P, st, true); },

    /* ---------- 2D ---------- */
    fan(ctx, w, h, t, P, st) {
      if (!st.h) { const r = rand(7); st.h = []; let v = .78; for (let i = 0; i < 60; i++) { v = v * .992 + (r() - .5) * .03; st.h.push(clamp(v, .2, .95)); } }
      const pad = 18, x0 = pad, x1 = w - pad, y0 = 22, y1 = h - 18, split = x0 + (x1 - x0) * .55; const n = 100;
      const X = (i) => x0 + (i / (n - 1)) * (x1 - x0), Y = (v) => y1 - v * (y1 - y0);
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1; for (let g = 0; g <= 4; g++) { const y = y0 + g * (y1 - y0) / 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
      const prog = reduced() ? 1 : clamp((t % 9) / 5, 0, 1); const last = st.h[59]; const p50 = (i) => last * Math.exp(-(i - 59) * .006) * (1 + .02 * Math.sin(i * .3)); const wd = (i) => .02 + (i - 59) * .0045; const lim = split + (x1 - split) * prog;
      const band = (k, a) => { ctx.beginPath(); for (let i = 59; i < n; i++) { if (X(i) > lim) break; ctx.lineTo(X(i), Y(p50(i) + wd(i) * k)); } for (let i = n - 1; i >= 59; i--) { if (X(i) > lim) continue; ctx.lineTo(X(i), Y(p50(i) - wd(i) * k)); } ctx.closePath(); ctx.fillStyle = alpha(P.acc, a); ctx.fill(); };
      band(1.6, .12); band(.7, .18);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.beginPath(); st.h.forEach((v, i) => ctx.lineTo(X(i), Y(v))); ctx.stroke();
      ctx.strokeStyle = P.acc; ctx.lineWidth = 2; ctx.shadowColor = P.acc; ctx.shadowBlur = 8; ctx.beginPath(); for (let i = 59; i < n; i++) { if (X(i) > lim) break; ctx.lineTo(X(i), Y(p50(i))); } ctx.stroke(); ctx.shadowBlur = 0;
      ctx.setLineDash([3, 4]); ctx.strokeStyle = P.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(split, y0 - 6); ctx.lineTo(split, y1); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, P, "HISTORY", x0, y0 - 8); label(ctx, P, "FORECAST · CALIBRATED RANGE", split + 6, y0 - 8);
    },
    pulse(ctx, w, h, t, P, st) {
      const mid = h * .55, amp = h * .22, sp = 90; ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
      const sig = (x) => { const u = ((x + t * sp) % 150) / 150; let v = Math.sin(u * 6.28) * .08; if (u > .32 && u < .38) v += Math.sin((u - .32) / .06 * 3.14); if (u > .40 && u < .46) v -= Math.sin((u - .40) / .06 * 3.14) * .35; if (u > .55 && u < .72) v += Math.sin((u - .55) / .17 * 3.14) * .25; return v; };
      ctx.strokeStyle = P.green; ctx.lineWidth = 1.8; ctx.shadowColor = P.green; ctx.shadowBlur = 8; ctx.beginPath(); for (let x = 0; x <= w; x += 2) ctx.lineTo(x, mid - sig(x) * amp); ctx.stroke(); ctx.shadowBlur = 0;
      const ax = w - ((t * sp) % (w + 120)) + 60; if (ax > 0 && ax < w) { const ay = mid - sig(ax) * amp; ctx.fillStyle = P.amber; ctx.beginPath(); ctx.moveTo(ax, ay - 20); ctx.lineTo(ax + 6, ay - 14); ctx.lineTo(ax, ay - 8); ctx.lineTo(ax - 6, ay - 14); ctx.closePath(); ctx.fill(); label(ctx, P, "◇ NEAR LIMIT · ranked · reason attached", clamp(ax - 60, 6, w - 170), ay - 26); }
      label(ctx, P, "WELL TEST STREAM · 12 AGENTS WATCHING");
    },
    prism(ctx, w, h, t, P, st) {
      const px = w * .46, py = h * .5, s = h * .3;
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.shadowColor = P.ink; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(10, py); ctx.lineTo(px - s * .5, py); ctx.stroke(); ctx.shadowBlur = 0;
      const cols = [P.oil, P.water, P.gas, P.pressure], labels = ["connectivity", "causal what-if", "hybrid UDE", "streamlines"];
      cols.forEach((col, i) => { const ang = (i - 1.5) * .22, ex = w - 14, ey = py + Math.tan(ang) * (ex - px) * .9; ctx.strokeStyle = alpha(col, .9); ctx.lineWidth = 2; ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -t * 30 - i * 5; ctx.beginPath(); ctx.moveTo(px + s * .3, py); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ex - 6, ey, 3.2, 0, 6.28); ctx.fill(); ctx.fillStyle = P.mut; ctx.font = font(8.5); ctx.textAlign = "right"; ctx.fillText(labels[i], ex - 14, ey - 5); ctx.textAlign = "left"; });
      const g = ctx.createLinearGradient(px - s * .5, py - s, px + s * .5, py + s); g.addColorStop(0, alpha(P.violet, .55)); g.addColorStop(1, alpha(P.acc, .25));
      ctx.fillStyle = g; ctx.strokeStyle = alpha(P.ink, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py - s * .95); ctx.lineTo(px + s * .55, py + s * .55); ctx.lineTo(px - s * .55, py + s * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
      label(ctx, P, "INJECTION CHANGE → CAUSE → EFFECT");
    },
    phase(ctx, w, h, t, P, st) {
      const x0 = 24, y0 = 20, x1 = w - 14, y1 = h - 22; ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      const env = (u) => Math.sin(u * 3.14) ** .8; const cp = .64;
      ctx.beginPath(); for (let u = 0; u <= 1.001; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - env(u) * (y1 - y0) * .9); ctx.closePath(); ctx.fillStyle = alpha(P.cyan, .12); ctx.fill();
      ctx.lineWidth = 2; ctx.shadowBlur = 8; ctx.strokeStyle = P.oil; ctx.shadowColor = P.oil; ctx.beginPath(); for (let u = 0; u <= cp; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - env(u) * (y1 - y0) * .9); ctx.stroke(); ctx.strokeStyle = P.gas; ctx.shadowColor = P.gas; ctx.beginPath(); for (let u = cp; u <= 1.001; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - env(u) * (y1 - y0) * .9); ctx.stroke(); ctx.shadowBlur = 0;
      const cx = x0 + cp * (x1 - x0), cyy = y1 - env(cp) * (y1 - y0) * .9; ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(cx, cyy, 3.5, 0, 6.28); ctx.fill(); label(ctx, P, "critical point", cx + 6, cyy - 4);
      const u = .25 + .5 * (.5 + .5 * Math.sin(t * .6)); const px = x0 + u * (x1 - x0), py = y1 - (.2 + .55 * (.5 + .5 * Math.cos(t * .43))) * (y1 - y0); ctx.fillStyle = P.amber; ctx.shadowColor = P.amber; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(px, py, 4, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
      label(ctx, P, "PR · SRK PHASE ENVELOPE · FLASH AT (p, T)"); label(ctx, P, "T →", x1 - 22, y1 + 12); ctx.save(); ctx.translate(12, y1 - 6); ctx.rotate(-1.5708); label(ctx, P, "p →", 0, 0); ctx.restore();
    },
    tree(ctx, w, h, t, P, st) {
      const levels = [["Under-performance"], ["Inflow", "Lift", "Surface"], ["Skin", "Depletion", "WCT ↑", "Gas lock", "ESP", "Choke"]]; const pos = (L, i) => ({ x: w * (i + 1) / (levels[L].length + 1), y: 30 + L * (h - 56) / 2 }); const path = [0, 0, 1]; const step = reduced() ? 3 : Math.floor((t * .8) % 4);
      for (let L = 1; L < 3; L++) levels[L].forEach((n, i) => { const p = pos(L, i), par = pos(L - 1, L === 1 ? 0 : Math.floor(i / 2)); const on = step >= L && path[L] === i && (L === 1 || path[L - 1] === Math.floor(i / 2)); ctx.strokeStyle = on ? P.amber : alpha(P.ink, .2); ctx.lineWidth = on ? 2 : 1; ctx.shadowBlur = on ? 8 : 0; ctx.shadowColor = P.amber; ctx.beginPath(); ctx.moveTo(par.x, par.y + 9); ctx.bezierCurveTo(par.x, p.y - 20, p.x, par.y + 20, p.x, p.y - 9); ctx.stroke(); ctx.shadowBlur = 0; });
      ctx.font = font(9.5); levels.forEach((ns, L) => ns.forEach((n, i) => { const p = pos(L, i); const on = step >= L && path[L] === i && (L === 0 || L === 1 || path[L - 1] === Math.floor(i / 2)); const tw = ctx.measureText(n).width + 14; ctx.fillStyle = on ? P.amber : P.card; ctx.strokeStyle = on ? P.amber : P.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(p.x - tw / 2, p.y - 9, tw, 18, 9); ctx.fill(); ctx.stroke(); ctx.fillStyle = on ? P.bg : P.ink; ctx.textAlign = "center"; ctx.fillText(n, p.x, p.y + 3.5); }));
      ctx.textAlign = "left"; label(ctx, P, step >= 3 ? "→ remedial action: water shut-off review" : "DECISION TREE · DETERMINISTIC", 10, h - 6);
    },
    wave(ctx, w, h, t, P, st) {
      for (let r = 0; r < 7; r++) { const y0 = 26 + r * (h - 40) / 6; ctx.strokeStyle = alpha(P.pressure, .25 + r * .08); ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, y0 + Math.sin(x * .025 + t * .9 + r * .6) * 6 + Math.sin(x * .011 - t * .5) * 4); ctx.stroke(); }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.beginPath(); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, h * .5 + Math.sin(x * .02 + t * .9) * 14); ctx.stroke();
      ctx.strokeStyle = P.acc; ctx.setLineDash([4, 4]); ctx.shadowColor = P.acc; ctx.shadowBlur = 6; ctx.beginPath(); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, h * .5 + Math.sin(x * .02 + t * .9) * 14 + Math.sin(x * .09) * 1.8); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      label(ctx, P, "RESERVOIR STATE · SOLID: FULL PHYSICS · DASHED: SURROGATE");
    },
    placement(ctx, w, h, t, P, st) {
      const mw = w * .62; for (let i = 0; i < 30; i++) for (let j = 0; j < 18; j++) { const v = fbm(i * .18, j * .18, 31); ctx.fillStyle = alpha(mix(P.water, P.oil, v), .45); ctx.fillRect(10 + i * (mw - 20) / 30, 22 + j * (h - 32) / 18, (mw - 20) / 30 + .5, (h - 32) / 18 + .5); }
      if (!st.c) { const r = rand(53); st.c = []; for (let k = 0; k < 14; k++) st.c.push([r(), r(), r()]); }
      const gen = Math.floor((t * .8) % 6); st.c.forEach(([u, v, s], k) => { const on = k < 4 + gen * 2; const x = 10 + u * (mw - 20), y = 22 + v * (h - 32); ctx.strokeStyle = on ? P.ink : alpha(P.ink, .3); ctx.fillStyle = on ? P.blue : "transparent"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, on ? 4 : 3, 0, 6.28); ctx.fill(); ctx.stroke(); });
      const px = mw + 14, pw = w - px - 10, py = 24, ph = h - 36; ctx.strokeStyle = P.grid; ctx.strokeRect(px, py, pw, ph); if (!st.pf) { const r = rand(9); st.pf = []; for (let k = 0; k < 40; k++) st.pf.push([r(), r()]); }
      st.pf.forEach(([a, b]) => { ctx.fillStyle = alpha(P.mut, .5); ctx.fillRect(px + a * pw - 1, py + ph - b * ph * (1 - a * .5) - 1, 2, 2); });
      ctx.strokeStyle = P.amber; ctx.lineWidth = 2; ctx.shadowColor = P.amber; ctx.shadowBlur = 8; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .05) ctx.lineTo(px + u * pw, py + ph - Math.sqrt(1 - u * u) * ph * .95); ctx.stroke(); ctx.shadowBlur = 0;
      label(ctx, P, `WELL PLACEMENT · GENERATION ${gen + 1}`); label(ctx, P, "PARETO", px + 4, py - 6);
    },
    infill(ctx, w, h, t, P, st) {
      for (let i = 0; i < 32; i++) for (let j = 0; j < 18; j++) { const v = 1 - fbm(i * .15, j * .15, 61); ctx.fillStyle = alpha(mix(P.water, P.oil, v), .5); ctx.fillRect(8 + i * (w - 16) / 32, 20 + j * (h - 28) / 18, (w - 16) / 32 + .5, (h - 28) / 18 + .5); }
      const cands = [[.68, .35, 1], [.3, .7, 2], [.82, .72, 3]]; cands.forEach(([u, v, rk]) => { const x = 8 + u * (w - 16), y = 20 + v * (h - 28); const r = 8 + ((t * 20 + rk * 15) % 30); ctx.strokeStyle = alpha(P.green, 1 - (r - 8) / 30); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.stroke(); ctx.fillStyle = P.green; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.28); ctx.fill(); ctx.fillStyle = P.ink; ctx.font = font(9, 800); ctx.fillText("#" + rk, x + 8, y + 3); });
      label(ctx, P, "REMAINING OIL · RANKED INFILL CANDIDATES");
    },
    rag(ctx, w, h, t, P, st) {
      if (!st.d) { const r = rand(71); st.d = []; for (let i = 0; i < 220; i++) { const cl = i % 5; st.d.push({ cx: .15 + cl * .175, cy: .35 + (cl % 2) * .3, a: r() * 6.28, rr: r() * .09, ph: r() * 6.28, cl }); } }
      const cols = [P.teal, P.violet, P.amber, P.green, P.blue];
      st.d.forEach((d) => { const x = (d.cx + Math.cos(d.a + t * .1) * d.rr) * w, y = (d.cy + Math.sin(d.a + t * .1) * d.rr * 1.2) * h; ctx.fillStyle = alpha(cols[d.cl], .4 + .4 * Math.sin(t * 2 + d.ph)); ctx.fillRect(x, y, 1.6, 1.6); });
      const q = { x: w * .5, y: h * .88 }; const target = st.d[7]; const tx = (target.cx + Math.cos(target.a + t * .1) * target.rr) * w, ty = (target.cy + Math.sin(target.a + t * .1) * target.rr * 1.2) * h; ctx.strokeStyle = P.acc; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = P.acc; ctx.shadowColor = P.acc; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, 6.28); ctx.stroke(); ctx.shadowBlur = 0;
      ["EOR", "PTA", "UQ", "AHM", "WRFM"].forEach((n, i) => label(ctx, P, n, (.15 + i * .175) * w - 8, (.35 + (i % 2) * .3) * h - 16));
      label(ctx, P, "LITERATURE CORPUS · RETRIEVAL WITH CITATION"); label(ctx, P, "query → SPE paper", q.x - 36, q.y + 4);
    },
    relperm(ctx, w, h, t, P, st) {
      const x0 = 26, y0 = 20, x1 = w - 14, y1 = h - 22; ctx.strokeStyle = P.grid; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      const k = 1.8 + Math.sin(t * .4) * .6; const swc = .15, sor = .2;
      const draw = (fn, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.shadowColor = col; ctx.shadowBlur = 6; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - clamp(fn(u), 0, 1) * (y1 - y0) * .92); ctx.stroke(); ctx.shadowBlur = 0; };
      draw((s) => Math.pow(clamp((s - swc) / (1 - swc - sor), 0, 1), k) * .45, P.water); draw((s) => Math.pow(clamp((1 - sor - s) / (1 - swc - sor), 0, 1), k * 1.1), P.oil); draw((s) => .25 / Math.pow(clamp((s - swc) / (1 - swc), .04, 1), .5) * .5 - .05, P.pressure);
      label(ctx, P, "krw · kro · Pc vs Sw · ROCK-TYPE AWARE"); label(ctx, P, "Sw →", x1 - 24, y1 + 12);
    },
    constellation(ctx, w, h, t, P, st) {
      if (!st.n) { const r = rand(5); st.n = []; const types = ["field", "data", "model", "engine", "workflow", "decision"]; for (let i = 0; i < 22; i++) st.n.push({ x: .1 + r() * .8, y: .15 + r() * .7, ty: types[i % 6], ph: r() * 6.28, rr: .01 + r() * .02 }); st.e = []; for (let i = 0; i < 22; i++) for (let j = i + 1; j < 22; j++) if (Math.hypot(st.n[i].x - st.n[j].x, st.n[i].y - st.n[j].y) < .28 && r() > .35) st.e.push([i, j]); }
      const pos = (q) => ({ x: (q.x + Math.cos(t * .3 + q.ph) * q.rr) * w, y: (q.y + Math.sin(t * .3 + q.ph) * q.rr) * h });
      st.e.forEach(([a, b], i) => { const A = pos(st.n[a]), B = pos(st.n[b]); ctx.strokeStyle = alpha(P.violet, .35); ctx.lineWidth = 1; ctx.setLineDash([1.5, 8]); ctx.lineDashOffset = -t * 14 - i; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); }); ctx.setLineDash([]);
      st.n.forEach((q, i) => { const p = pos(q); const col = { field: P.acc, data: P.blue, model: P.violet, engine: P.amber, workflow: P.green, decision: P.ink }[q.ty]; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.shadowColor = col; ctx.shadowBlur = i === 7 ? 14 + Math.sin(t * 3) * 6 : 6; ctx.beginPath(); const r = 4; if (q.ty === "engine") ctx.rect(p.x - r, p.y - r, r * 2, r * 2); else if (q.ty === "decision") { ctx.moveTo(p.x, p.y - r - 1); ctx.lineTo(p.x + r + 1, p.y); ctx.lineTo(p.x, p.y + r + 1); ctx.lineTo(p.x - r - 1, p.y); ctx.closePath(); } else if (q.ty === "workflow") { ctx.setLineDash([2, 2]); ctx.arc(p.x, p.y, r + 1, 0, 6.28); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; return; } else ctx.arc(p.x, p.y, r, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; });
      label(ctx, P, "KNOWLEDGE GRAPH · ● field ● data ● model ■ engine ◌ workflow ◆ decision");
    },
    fabric(ctx, w, h, t, P, st) {
      const A = { x: w * .22, y: h * .55 }, B = { x: w * .78, y: h * .55 }; const node = (p, name, sub, col) => { ctx.fillStyle = P.card; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.beginPath(); ctx.roundRect(p.x - 46, p.y - 26, 92, 52, 10); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = P.ink; ctx.font = font(10, 800); ctx.textAlign = "center"; ctx.fillText(name, p.x, p.y - 4); ctx.fillStyle = P.mut; ctx.font = font(8.5); ctx.fillText(sub, p.x, p.y + 10); ctx.textAlign = "left"; };
      for (let k = 0; k < 5; k++) { const u = (t * .22 + k / 5) % 1; const y = A.y - 30 + k * 15; const x = lerp(A.x + 46, B.x - 46, k % 2 ? u : 1 - u); ctx.strokeStyle = alpha(P.blue, .25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.x + 46, y); ctx.lineTo(B.x - 46, y); ctx.stroke(); ctx.fillStyle = [P.amber, P.teal, P.violet, P.green, P.blue][k]; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.beginPath(); ctx.roundRect(x - 9, y - 4, 18, 8, 3); ctx.fill(); ctx.shadowBlur = 0; }
      node(A, "HUB · CUDA", "Windows · registry · scanner", P.teal); node(B, "WORKER · MPS", "Apple silicon · 64 GB", P.violet);
      label(ctx, P, "PREFECT WORK POOLS · cpu · cuda · mps · SIMULATION AND TRAINING JOBS");
    },
    rom(ctx, w, h, t, P, st) {
      const x0 = 24, y0 = 22, x1 = w - 14, y1 = h - 22; ctx.strokeStyle = P.grid; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); const f = (u) => .2 + .7 * (1 - Math.exp(-u * 3)) * (1 - u * .3);
      const slow = (t % 8) / 7; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; ctx.beginPath(); for (let u = 0; u <= Math.min(slow, 1); u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - f(u) * (y1 - y0)); ctx.stroke();
      ctx.strokeStyle = P.violet; ctx.setLineDash([4, 4]); ctx.shadowColor = P.violet; ctx.shadowBlur = 8; ctx.lineWidth = 2; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - (f(u) + .015 * Math.sin(u * 20)) * (y1 - y0)); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      ctx.fillStyle = P.violet; ctx.font = font(10, 800); ctx.fillText("ROM · instant", x1 - 86, y0 + 30); ctx.fillStyle = P.ink; ctx.font = font(9); ctx.fillText("full simulation · " + Math.round(slow * 100) + " %", x0 + 6, y0 + 30);
      label(ctx, P, "REDUCED-ORDER MODEL · CYCLE TIME −70 %", 10, h - 6);
    },
    seismic(ctx, w, h, t, P, st) {
      const pw = (w - 40) / 3; const draw = (x0, k, amp) => { for (let i = 0; i < 20; i++) for (let j = 0; j < 14; j++) { let v = fbm(i * .2, j * .2, 91 + k); if (k === 2) v = (fbm(i * .2, j * .2, 92) - fbm(i * .2, j * .2, 91)) * amp + .5; ctx.fillStyle = k === 2 ? mix(P.water, P.gas, v) : alpha(P.ink, .15 + v * .6); ctx.fillRect(x0 + i * pw / 20, 24 + j * (h - 40) / 14, pw / 20 + .5, (h - 40) / 14 + .5); } };
      draw(10, 0, 0); draw(20 + pw, 1, 0); draw(30 + 2 * pw, 2, 2 + Math.sin(t) * .5);
      label(ctx, P, "BASE", 10, 18); label(ctx, P, "MONITOR", 20 + pw, 18); label(ctx, P, "4D DIFFERENCE → MATCH", 30 + 2 * pw, 18); label(ctx, P, "SIMULATION-TO-SEISMIC AHM", 10, h - 6);
    },
    tornado(ctx, w, h, t, P, st) {
      const names = ["perm", "OWC", "aquifer", "kr", "porosity", "PVT", "faults", "skin"]; const mid = w * .55, rowh = (h - 30) / names.length; const prog = reduced() ? 1 : clamp((t % 6) / 2.5, 0, 1);
      names.forEach((n, i) => { const lo = (.45 - i * .05) * prog, hi = (.4 - i * .045) * prog; const y = 22 + i * rowh; ctx.fillStyle = alpha(P.gas, .7); ctx.fillRect(mid - lo * w * .4, y, lo * w * .4, rowh - 4); ctx.fillStyle = alpha(P.blue, .7); ctx.fillRect(mid, y, hi * w * .4, rowh - 4); ctx.fillStyle = P.mut; ctx.font = font(8.5); ctx.textAlign = "right"; ctx.fillText(n, mid - lo * w * .4 - 6, y + rowh / 2 + 2); });
      ctx.textAlign = "left"; ctx.strokeStyle = P.ink; ctx.beginPath(); ctx.moveTo(mid, 18); ctx.lineTo(mid, h - 8); ctx.stroke(); label(ctx, P, "100+ UNCERTAINTIES · TORNADO · P10 P50 P90");
    },
    heat(ctx, w, h, t, P, st) {
      const procs = ["polymer", "ASP", "steam", "WAG", "CO2"], crit = ["μ oil", "T", "k", "depth", "salinity", "clay"]; const cw = (w - 70) / crit.length, rh = (h - 36) / procs.length;
      procs.forEach((p, i) => crit.forEach((c, j) => { const v = fbm(i * .9, j * .9, 17); const on = Math.floor(t * .7) % procs.length === i; ctx.fillStyle = alpha(mix(P.gas, P.green, v), on ? .9 : .45); ctx.fillRect(62 + j * cw, 22 + i * rh, cw - 2, rh - 2); }));
      procs.forEach((p, i) => label(ctx, P, p, 10, 22 + i * rh + rh / 2 + 3)); crit.forEach((c, j) => label(ctx, P, c, 62 + j * cw + 2, 16)); label(ctx, P, "EOR SCREENING · PROCESS × CRITERIA · ANALOGUES", 10, h - 4);
    },
    fingers(ctx, w, h, t, P, st) {
      if (!st.f) { const r = rand(29); st.f = []; for (let i = 0; i < 9; i++) st.f.push({ y: .12 + i * .095, sp: .6 + r() * .9, wob: r() * 6.28 }); }
      ctx.fillStyle = alpha(P.oil, .35); ctx.fillRect(10, 20, w - 20, h - 30); const front = ((t * .08) % 1.2);
      st.f.forEach((f) => { const len = clamp(front * f.sp, 0, 1) * (w - 30); ctx.strokeStyle = P.water; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.shadowColor = P.water; ctx.shadowBlur = 6; ctx.beginPath(); for (let x = 0; x <= len; x += 4) ctx.lineTo(10 + x, 20 + f.y * (h - 30) + Math.sin(x * .05 + f.wob) * 4); ctx.stroke(); ctx.shadowBlur = 0; });
      ctx.lineCap = "butt"; label(ctx, P, "VISCOUS FINGERING · POLYMER RAISES M · SWEEP");
    },
    pta(ctx, w, h, t, P, st) {
      const x0 = 26, y0 = 20, x1 = w - 14, y1 = h - 22; ctx.strokeStyle = P.grid; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); for (let g = 1; g < 5; g++) { ctx.beginPath(); ctx.moveTo(x0 + g * (x1 - x0) / 5, y0); ctx.lineTo(x0 + g * (x1 - x0) / 5, y1); ctx.stroke(); }
      const dp = (u) => .25 + u * .55, der = (u) => u < .3 ? .2 + u * .5 : u < .6 ? .35 + (u - .3) * .15 : .4 - (u - .6) * .2 + .05 * Math.sin(u * 30 + t * 3) * (u > .75 ? 1 : 0);
      const draw = (fn, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.shadowColor = col; ctx.shadowBlur = 6; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .01) ctx.lineTo(x0 + u * (x1 - x0), y1 - fn(u) * (y1 - y0)); ctx.stroke(); ctx.shadowBlur = 0; };
      draw(dp, P.ink); draw(der, P.green); ctx.fillStyle = P.amber; ctx.fillRect(x0 + .3 * (x1 - x0), y0, .3 * (x1 - x0), 3); label(ctx, P, "½ slope · fracture flow", x0 + .3 * (x1 - x0) + 4, y0 + 14);
      label(ctx, P, "LOG-LOG Δp AND DERIVATIVE · DYNAMIC FRACTURE"); label(ctx, P, "log Δt →", x1 - 40, y1 + 12);
    },
    condensate(ctx, w, h, t, P, st) {
      const cx = w * .5, cy = h * .55; const R = Math.min(w, h) * .42; const bank = .25 + .15 * (.5 + .5 * Math.sin(t * .5));
      for (let r = R; r > 4; r -= 3) { const u = r / R; const s = u < bank ? .7 - u : .1; ctx.fillStyle = alpha(mix(P.cyan, P.amber, clamp(s * 1.5, 0, 1)), .8); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.28); ctx.fill(); }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 6.28); ctx.stroke(); ctx.strokeStyle = alpha(P.ink, .6); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, R * bank, 0, 6.28); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, P, "RADIAL COMPOSITIONAL · CONDENSATE BANK · NON-DARCY SKIN"); label(ctx, P, "p < p_dew", cx + R * bank + 6, cy - 4);
    },
    wag(ctx, w, h, t, P, st) {
      const y = h * .5, hh = h * .22; ctx.fillStyle = alpha(P.oil, .3); ctx.fillRect(10, y - hh, w - 20, hh * 2); const n = 7; const off = (t * 40) % ((w - 20) / n * 2);
      for (let k = -2; k < n; k++) { const x = 10 + k * (w - 20) / n + off; const col = k % 2 ? P.gas : P.water; ctx.fillStyle = alpha(col, .75); ctx.beginPath(); ctx.roundRect(clamp(x, 10, w - 10), y - hh + 4, clamp(Math.min(x + (w - 20) / n - 6, w - 10) - clamp(x, 10, w - 10), 0, 999), hh * 2 - 8, 6); ctx.fill(); }
      ctx.fillStyle = P.card; ctx.fillRect(0, y - hh, 10, hh * 2); ctx.fillRect(w - 10, y - hh, 10, hh * 2);
      stickArrow(ctx, P, 10, y - hh - 8, "injector", P.water); stickArrow(ctx, P, w - 10, y - hh - 8, "producer", P.oil, true);
      label(ctx, P, "WATER-ALTERNATING-GAS · HYSTERESIS · BREAKTHROUGH", 10, h - 6);
    }
  };
  const stickArrow = (ctx, P, x, y, name, col, right) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.28); ctx.fill(); ctx.fillStyle = P.mut; ctx.font = font(8.5); ctx.textAlign = right ? "right" : "left"; ctx.fillText(name, x + (right ? -8 : 8), y + 3); ctx.textAlign = "left"; };

  /* ---------- globe ---------- */
  function drawGlobe(ctx, w, h, t, P, st, mini) {
    const S = window.SITE || {}; const fields = S.fields || []; const land = window.LAND || [];
    if (st.rot === undefined) { st.rot = -.9; st.tilt = .35; st.vel = 0; }
    if (!st.drag) st.rot += (reduced() ? 0 : .0035 + st.vel); st.vel *= .95;
    const R = Math.min(w, h) * (mini ? .40 : .44); const cx = w / 2, cy = h / 2 + (mini ? 6 : 0);
    const toXYZ = (lat, lon) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180 + st.rot; const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo); const y2 = y * Math.cos(st.tilt) - z * Math.sin(st.tilt), z2 = y * Math.sin(st.tilt) + z * Math.cos(st.tilt); return { x: cx + x * R, y: cy - y2 * R, z: z2 }; };
    const g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R); g.addColorStop(0, alpha(P.acc, P.dark ? .18 : .10)); g.addColorStop(1, alpha(P.bg, .0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill();
    ctx.strokeStyle = alpha(P.acc, .35); ctx.lineWidth = 1; ctx.shadowColor = P.acc; ctx.shadowBlur = mini ? 10 : 22; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.stroke(); ctx.shadowBlur = 0;
    const step = mini ? 2 : 1; ctx.fillStyle = alpha(P.ink, P.dark ? .55 : .45);
    for (let i = 0; i < land.length; i += step) { const p = toXYZ(land[i][0], land[i][1]); if (p.z < 0) continue; const s = (mini ? 1.0 : 1.5) * (.4 + .6 * p.z); ctx.globalAlpha = .25 + .75 * p.z; ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); }
    ctx.globalAlpha = 1;
    const hub = fields.find((f) => f.hub) || fields[0]; st.hits = [];
    if (hub) fields.forEach((f, i) => { if (f === hub) return; const A = toXYZ(hub.lat, hub.lon), B = toXYZ(f.lat, f.lon); if (A.z < -.2 && B.z < -.2) return; const n = 24; ctx.beginPath(); let vis = false; for (let k = 0; k <= n; k++) { const u = k / n; const la = lerp(hub.lat, f.lat, u), lo = lerp(hub.lon, f.lon, u); const p = toXYZ(la, lo); const lift = Math.sin(u * Math.PI) * R * .18; const dx = p.x - cx, dy = p.y - cy; const d = Math.hypot(dx, dy) || 1; const q = { x: p.x + dx / d * lift, y: p.y + dy / d * lift, z: p.z }; if (q.z < -.05) { ctx.stroke(); ctx.beginPath(); continue; } vis = true; ctx.lineTo(q.x, q.y); } ctx.strokeStyle = alpha(P.acc, .45); ctx.lineWidth = 1; ctx.setLineDash([2, 6]); ctx.lineDashOffset = -t * 12 - i * 3; ctx.stroke(); ctx.setLineDash([]); });
    fields.forEach((f, i) => { const p = toXYZ(f.lat, f.lon); if (p.z < -.02) return; const on = st.sel === i; const r = (f.hub ? 4.5 : 3.5) * (mini ? .7 : 1); ctx.fillStyle = f.hub ? P.amber : on ? P.ink : P.acc; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12 + Math.sin(t * 2 + i) * 4; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0; if (on || (st.hover === i)) { ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, r + 5 + Math.sin(t * 4) * 1.5, 0, 6.28); ctx.stroke(); } st.hits.push({ i, x: p.x, y: p.y }); if (!mini && p.z > .25) { ctx.fillStyle = P.ink; ctx.font = font(10, 700); ctx.textAlign = "left"; ctx.shadowColor = P.bg; ctx.shadowBlur = 4; ctx.fillText(f.name.split(" ·")[0], p.x + 8, p.y + 3); ctx.shadowBlur = 0; } });
    if (mini) label(ctx, P, "11+ DEPLOYMENTS · 4 CONTINENTS"); else label(ctx, P, "DRAG TO ROTATE · CLICK A POINT · HUB: THE HAGUE", 10, h - 8);
  }

  /* ---------- runtime ---------- */
  const inst = new Set(); const visible = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); }), { rootMargin: "80px" });
  function mount(canvas, kind, opts = {}) {
    const o = { canvas, kind, st: {}, P: pal(), ctx: canvas.getContext("2d"), t0: performance.now() + Math.random() * 1000, drawn: false, opts };
    inst.add(o); io.observe(canvas);
    const host = canvas.parentElement;
    if (kind === "hero") host.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); o.st.mx = (e.clientX - r.left) / r.width - .5; o.st.my = (e.clientY - r.top) / r.height - .5; });
    if (kind === "globe") {
      let last = null; canvas.style.cursor = "grab"; canvas.style.touchAction = "none";
      canvas.addEventListener("pointerdown", (e) => { o.st.drag = true; last = e.clientX; o.st.down = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
      canvas.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top; if (o.st.drag && last !== null) { const dx = e.clientX - last; o.st.rot += dx * .006; o.st.vel = dx * .0004; last = e.clientX; } const hit = (o.st.hits || []).find((q) => Math.hypot(q.x - mx, q.y - my) < 10); o.st.hover = hit ? hit.i : undefined; if (!o.st.drag) canvas.style.cursor = hit ? "pointer" : "grab"; });
      const up = (e) => { if (o.st.drag && o.st.down && Math.hypot(e.clientX - o.st.down.x, e.clientY - o.st.down.y) < 4) { const r = canvas.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top; const hit = (o.st.hits || []).find((q) => Math.hypot(q.x - mx, q.y - my) < 12); if (hit) { o.st.sel = hit.i; opts.onPick && opts.onPick(hit.i); } } o.st.drag = false; last = null; canvas.style.cursor = "grab"; };
      canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
      o.select = (i) => { o.st.sel = i; const f = (window.SITE.fields || [])[i]; if (f) { o.st.rot = -f.lon * Math.PI / 180; o.st.tilt = clamp(f.lat * Math.PI / 180 * .7, -.6, .9); } };
    }
    return o;
  }
  function draw(o, now) {
    const { canvas, ctx } = o; const dpr = Math.min(devicePixelRatio || 1, 2); const w = canvas.clientWidth, hg = canvas.clientHeight; if (!w || !hg) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(hg * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hg * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hg); kinds[o.kind](ctx, w, hg, (now - o.t0) / 1000, o.P, o.st); o.drawn = true;
  }
  function loop(now) {
    if (!document.hidden) inst.forEach((o) => { if (!document.body.contains(o.canvas)) { inst.delete(o); return; } if (visible.has(o.canvas) || !o.drawn) { if (reduced() && o.drawn && o.kind !== "globe") return; draw(o, now); } });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return { mount, kinds: Object.keys(kinds), recolorAll: () => { const P = pal(); inst.forEach((o) => { o.P = P; o.drawn = false; }); }, unmount: (c) => inst.forEach((o) => { if (o.canvas === c) { inst.delete(o); io.unobserve(c); } }) };
})();
