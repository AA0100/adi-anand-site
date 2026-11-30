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

  const Art = window.Art;

  /* ---------- render: hero ---------- */
  function renderHero() {
    const p = S.profile;
    $("#heroEyebrow").textContent = p.eyebrow; $("#heroClaim").textContent = p.claim; $("#heroRole").textContent = p.role; $("#heroLead").textContent = p.lead;
    $("#kpis").replaceChildren(...S.kpis.map((k) => h("div", { class: "kpi reveal" }, h("div", { class: "eyebrow" }, k.label), h("div", { class: "v num" }, k.value, h("span", { class: "unit" }, k.unit)), h("div", { class: "s" }, k.sub), h("span", { class: "src", "data-src": k.src }, k.src))));
    $("#personaRow").replaceChildren(...S.personas.map((ps) => h("button", { class: "persona-card", "aria-pressed": prefs.persona === ps.id, "data-id": ps.id, onclick: () => setPersona(ps.id) }, h("b", {}, ps.title), h("span", {}, ps.desc), h("i", {}, `Start as ${ps.title.toLowerCase()} →`))));
    $("#heroChips").replaceChildren(...S.heroChips.map((c) => h("span", { class: "hchip" }, c)));
    Art.mount($("#heroField"), "hero");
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
  let curGroup = "agentic";
  function applyGroup() { $$(".pcard").forEach((card) => { card.hidden = card.dataset.group !== curGroup; }); $$("#groupTabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === curGroup)); $("#groupCount").textContent = `${S.products.filter((p) => p.group === curGroup).length} systems`; $("#grid").classList.toggle("compact", curGroup === "shell"); }
  function renderPortfolio() {
    $("#flow").replaceChildren(...S.flow.map((f) => h("button", { class: "flow-step", onclick: () => openProduct(f.id) }, h("b", {}, f.label), h("span", {}, f.sub))));
    $("#groupTabs").replaceChildren(...S.groups.map((g) => h("button", { "data-g": g.id, "aria-pressed": g.id === curGroup, onclick: () => { curGroup = g.id; applyGroup(); } }, g.label)));
    $("#grid").replaceChildren(...S.products.map((p) => {
      const cv = h("canvas", { "aria-hidden": true });
      const card = h("article", { class: "pcard reveal", "data-id": p.id, "data-group": p.group, "data-accent": p.accent, tabindex: 0, role: "button", "aria-label": `${p.name}: ${p.claim}`, onclick: () => openProduct(p.id), onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProduct(p.id); } } },
        h("div", { class: "art" }, cv, h("div", { class: "glow" }), h("div", { class: "head" }, h("span", { class: "cat" }, p.category), h("span", { class: "status", "data-s": p.status }, p.status))),
        h("div", { class: "body" }, h("h3", {}, p.name), h("div", { class: "bk" }, p.backronym), h("p", { class: "claim" }, p.claim),
          h("div", { class: "tech" }, ...p.techniques.slice(0, 3).map((e) => h("span", { class: "chip" }, e.split(",")[0].split(" with ")[0]))),
          h("div", { class: "scale" }, h("span", { class: "src", "data-src": "CV" }, "scale"), p.scale),
          h("div", { class: "verbs" }, ...["Open", "Techniques", "Value", "Clients", "Ask about this"].map((v) => h("span", {}, v)))));
      Art.mount(cv, p.art);
      tilt(card);
      return card;
    }));
    applyGroup();
  }
  function tilt(card) {
    if (matchMedia("(hover: none)").matches) return;
    card.addEventListener("pointermove", (e) => { if (reduced()) return; const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-3px)`; card.style.setProperty("--gx", (x + .5) * 100 + "%"); card.style.setProperty("--gy", (y + .5) * 100 + "%"); });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }

  /* ---------- render: research ---------- */
  function renderResearch() {
    $("#doctrine").replaceChildren(...S.doctrine.map((d) => h("div", { class: "doc reveal" }, h("b", {}, d.t), h("p", {}, d.d))));
    $("#techGrid").replaceChildren(...S.techniques.map((g, gi) => h("div", { class: "tg reveal", style: `--i:${gi}` }, h("h4", {}, g.t), h("div", { class: "chips" }, ...g.items.map((i) => h("span", { class: "chip" }, i))))));
    $("#papers").replaceChildren(...S.papers.map((n) => h("span", { class: "chip" }, "SPE " + n)));
    $("#paperVenues").textContent = S.paperVenues; $("#patent").textContent = S.patent;
    $("#inPrep").replaceChildren(...S.inPrep.map((x) => h("li", {}, x)));
  }

  /* ---------- render: fields globe ---------- */
  let globeInst = null;
  function renderFields() {
    const list = $("#fieldList");
    const pick = (i) => { $$(".fl", list).forEach((el, k) => el.classList.toggle("on", k === i)); const el = $$(".fl", list)[i]; if (el) el.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); if (globeInst) globeInst.st.sel = i; };
    list.replaceChildren(...S.fields.map((f, i) => h("div", { class: "fl" + (f.hub ? " hub" : ""), tabindex: 0, role: "button", onclick: () => { pick(i); globeInst && globeInst.select(i); }, onkeydown: (e) => { if (e.key === "Enter") { pick(i); globeInst && globeInst.select(i); } } }, h("b", {}, f.name), h("span", {}, f.country), h("small", {}, f.role))));
    globeInst = Art.mount($("#globe"), "globe", { onPick: pick });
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
  const lanes = [{ id: "role", label: "Role", y: 34, hgt: 46 }, { id: "education", label: "Learn", y: 96, hgt: 28 }, { id: "focus", label: "Ladder", y: 140, hgt: 22 }];
  const toneCol = { re: "var(--teal)", mba: "var(--green)", ds: "var(--amber)", hyb: "var(--violet)", swe: "var(--blue)" };
  function renderTimeline() {
    const svg = $("#tl"); svg.setAttribute("viewBox", `0 0 ${TL.W} ${TL.H}`);
    let out = "";
    for (let y = 2004; y <= 2027; y++) { const x = X(y); const big = y % 2 === 0; out += `<line x1="${x}" y1="18" x2="${x}" y2="${TL.H - 44}" stroke="var(--chart-grid)" stroke-width="1"/>`; if (big) out += `<text x="${x}" y="12" text-anchor="middle" font-size="9.5" fill="var(--chart-axis)" font-family="var(--mono)">${y}</text>`; }
    lanes.forEach((l) => { out += `<text x="2" y="${l.y + l.hgt / 2 + 3}" font-size="7.5" fill="var(--mut)" font-weight="700" letter-spacing=".06em" transform="rotate(-90 ${8} ${l.y + l.hgt / 2 + 3})" text-anchor="middle">${l.label.toUpperCase()}</text>`; });
    const fit = (s, px) => { const max = Math.floor((px - 10) / 5.3); return s.length > max ? s.slice(0, Math.max(0, max - 1)).trimEnd() + "…" : s; };
    S.focusPhases.forEach((f, i) => { const x0 = X(ym(f.start)), x1 = X(ym(f.end)); const l = lanes[2]; out += `<g class="tl-block" data-kind="focus" data-i="${i}"><rect x="${x0}" y="${l.y}" width="${x1 - x0}" height="${l.hgt}" rx="4" fill="${toneCol[f.tone]}" fill-opacity=".55" style="color:${toneCol[f.tone]}"/>${x1 - x0 > 70 ? `<text x="${x0 + 6}" y="${l.y + l.hgt / 2 + 3}" font-size="8.5" fill="var(--ink)" font-weight="600">${esc(fit(f.label, x1 - x0))}</text>` : ""}</g>`; });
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
      h("p", { class: "scale-line" }, h("span", { class: "eyebrow" }, "Scale · "), p.scale),
      secH("What it is", "d-what"), h("p", {}, p.what),
      secH("Techniques inside", "d-eng"), h("ul", {}, ...p.techniques.map((e) => h("li", {}, e))),
      secH("Value", "d-val"), h("p", {}, p.value),
      secH("Evidence", "d-ev"), h("div", { class: "metrics" }, ...p.evidence.map((e) => h("div", { class: "metric" }, h("b", { class: "num" }, e.v), h("span", {}, e.k, " ", h("span", { class: "src", "data-src": e.src }, e.src))))),
      h("p", { style: "font-size:11.5px;color:var(--mut);margin-top:8px" }, "R&D figures are internal validation on synthetic or public benchmark data. SoW figures are stated targets, not measured outcomes. CV figures come from the October 2026 CV."),
      secH("Clients and context", "d-cl"), h("ul", {}, ...p.clients.map((c) => h("li", {}, c)))
    ];
    const go = (sel) => () => $(sel).scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    openDrawer(p.name, `PORTFOLIO · ${p.category.toUpperCase()} · ${p.backronym}`, body, [
      { label: "Techniques", fn: go("#d-eng") }, { label: "Value", fn: go("#d-val") }, { label: "Clients", fn: go("#d-cl") },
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
  const sections = [["hero", "Start here"], ["portfolio", "Systems"], ["research", "Techniques"], ["fields", "Fields worldwide"], ["fusion", "Disciplines"], ["clients", "Clients"], ["timeline", "Career"], ["education", "Education and awards"], ["contact", "Contact"]];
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
    else if (e.key >= "1" && e.key <= "9") $("#" + sections[+e.key - 1][0]).scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- scroll spy, reveal ---------- */
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$(".nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach(([id]) => spy.observe($("#" + id)));
  const rev = new IntersectionObserver((es) => es.forEach((e, i) => { if (e.isIntersecting) { e.target.style.transitionDelay = (Math.min(i, 8) * 40) + "ms"; e.target.classList.add("in"); rev.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });

  /* ---------- boot ---------- */
  renderHero(); renderPortfolio(); renderResearch(); renderFields(); renderFusion(); renderClients(); renderTimeline(); renderTail(); renderNavSugg(); applyPrefs();
  $$(".reveal").forEach((el) => rev.observe(el));
  $("#personaPill").textContent = prefs.persona ? `Viewing as ${S.personas.find((x) => x.id === prefs.persona).title.toLowerCase()}` : "Viewing as guest";
  if (prefs.persona) setTimeout(() => { const ps = S.personas.find((x) => x.id === prefs.persona); $$(".pcard").forEach((c) => c.classList.toggle("focus-dim", !!ps && !ps.focus.includes(c.dataset.id) && ps.focus.some((f) => byId(f)))); }, 0);
  if (location.hash.startsWith("#p=")) { const id = location.hash.slice(3); if (byId(id)) setTimeout(() => openProduct(id), 300); }
  else if (!prefs.tourSeen && !sessionStorage.getItem("adi-tour-offered")) { sessionStorage.setItem("adi-tour-offered", "1"); setTimeout(() => toast("Press T to start the tour · Ctrl+K to search"), 1200); }
})();
