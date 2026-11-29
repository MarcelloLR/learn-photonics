const store = {
  get: () => JSON.parse(localStorage.getItem("cpo-progress") || '{"done":{},"quiz":{}}'),
  set: (s) => localStorage.setItem("cpo-progress", JSON.stringify(s)),
};
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mod = (id) => MODULES.find((m) => m.id === id);
const tree = (id) => TREES.find((t) => t.id === id);
const chaptersOf = (t) => t.sections.flatMap((s) => s.chapters);
const homeTreeOf = (mid) => TREES.find((t) => chaptersOf(t).includes(mid));
const treeDone = (t, s) => chaptersOf(t).filter((c) => s.done[c]).length;

// Which tree the reader is in: from the route, else the last one visited.
function currentTree(route) {
  const [a, b, c] = route.split("/");
  let id = a === "t" || a === "exam" ? b : a === "m" ? c || localStorage.getItem("cpo-tree") : localStorage.getItem("cpo-tree");
  if (a === "m" && (!id || !tree(id) || !chaptersOf(tree(id)).includes(b))) id = homeTreeOf(b)?.id;
  if (a === "" || a === undefined || a === "resources" || a === "glossary" || a === "flashcards") id = a === "" ? null : id;
  if (id && tree(id)) localStorage.setItem("cpo-tree", id);
  return id ? tree(id) : null;
}

function sidebar(route, t) {
  const s = store.get();
  let html = `<a class="brand" href="#/"><span class="brand-mark">λ</span>Photonics Academy</a>
    <div class="brand-sub">Controlling and sensing with light</div><nav class="nav">`;
  if (t) {
    const ch = chaptersOf(t), done = treeDone(t, s);
    html += `<a href="#/" class="back">← All trees</a>
      <a href="#/t/${t.id}" class="tree-title ${route === "t/" + t.id ? "active" : ""}">${t.title}</a>
      <div class="progress"><div style="width:${(100 * done) / ch.length}%"></div></div>
      <div class="progress-label">${done} of ${ch.length} chapters complete</div>`;
    let n = 0;
    t.sections.forEach((sec) => {
      if (sec.title) html += `<div class="nav-group">${sec.title}</div>`;
      sec.chapters.forEach((cid) => {
        n++;
        const m = mod(cid);
        html += m
          ? `<a href="#/m/${cid}/${t.id}" class="${route.startsWith("m/" + cid) ? "active" : ""} ${s.done[cid] ? "done" : ""}"><span class="num">${s.done[cid] ? "✓" : n}</span>${m.title}</a>`
          : `<a class="soon"><span class="num">${n}</span>In preparation</a>`;
      });
    });
  } else {
    html += `<a href="#/" class="${route === "" ? "active" : ""}">All trees</a>`;
    Object.entries(STAGES).forEach(([st, label]) => {
      html += `<div class="nav-group">${label}</div>`;
      TREES.filter((x) => x.stage == st).forEach((x) => { html += `<a href="#/t/${x.id}"><span class="num">${treeDone(x, s)}</span>${x.title}</a>`; });
    });
  }
  html += `<div class="nav-group">Practice</div>
    <a href="#/labs" class="${route.startsWith("labs") ? "active" : ""}">Labs</a>
    ${t ? `<a href="#/exam/${t.id}" class="${route.startsWith("exam") ? "active" : ""}">Tree exam</a>` : ""}
    ${t?.id === "cpo" ? `<a href="#/timeline" class="${route === "timeline" ? "active" : ""}">CPO timeline</a>` : ""}
    <a href="#/glossary" class="${route === "glossary" ? "active" : ""}">Glossary</a>
    <a href="#/flashcards" class="${route === "flashcards" ? "active" : ""}">Flashcards</a>
    <a href="#/resources" class="${route === "resources" ? "active" : ""}">Resources</a></nav>
    <button class="btn theme-btn" id="theme">Toggle light / dark</button>`;
  $("#sidebar").innerHTML = html;
  $("#theme").onclick = () => {
    document.documentElement.classList.toggle("light");
    localStorage.setItem("cpo-theme", document.documentElement.classList.contains("light") ? "light" : "dark");
    render();
  };
}

function quizHTML(qs, key) {
  return `<div class="quiz" data-key="${key}">${qs.map((q, i) => `
    <div class="q" data-i="${i}"><div class="qt">${i + 1}. ${q.q}</div>
    ${q.o.map((o, j) => `<label><input type="radio" name="${key}-${i}" value="${j}"> ${o}</label>`).join("")}
    <div class="why">${q.why}</div></div>`).join("")}
    <div class="score"></div></div>`;
}

function wireQuiz(root, qs, key, onScore) {
  const answers = {};
  root.querySelectorAll(".q").forEach((qel) => {
    const i = +qel.dataset.i;
    qel.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => {
      if (qel.classList.contains("answered")) return;
      qel.classList.add("answered");
      const j = +inp.value;
      answers[i] = j === qs[i].a;
      qel.querySelectorAll("label")[qs[i].a].classList.add("right");
      if (j !== qs[i].a) inp.parentElement.classList.add("wrong");
      qel.querySelectorAll("input").forEach((x) => (x.disabled = true));
      const n = Object.keys(answers).length;
      const right = Object.values(answers).filter(Boolean).length;
      root.querySelector(".score").textContent = `${right} of ${n} correct${n === qs.length ? "" : ` (${qs.length - n} left)`}`;
      if (n === qs.length) onScore(right, qs.length);
    }));
  });
}

// Home: the map of trees, by stage, with prerequisite arrows drawn after layout.
function home() {
  const s = store.get();
  const card = (t) => {
    const ch = chaptersOf(t), done = treeDone(t, s), ready = ch.filter((c) => mod(c)).length;
    return `<a class="tree-card ${done === ch.length ? "done" : ""}" href="#/t/${t.id}" data-tree="${t.id}">
      <h3>${t.title}</h3><div class="tree-meta">${ch.length} chapters${ready < ch.length ? ` · ${ready} ready` : ""}${done ? ` · ${done} done` : ""}</div>
      <div class="progress"><div style="width:${(100 * done) / ch.length}%"></div></div></a>`;
  };
  return `<div class="content wide"><h1>Controlling and sensing with light</h1>
  <p class="lede">A curriculum in photonics, organized as trees. Start with the electrical and optical foundations, build up through devices, integration and instrumentation, then take an application tree. Arrows show which trees build on which.</p>
  <div class="tree-map" id="treemap"><svg class="tree-arrows" id="treearrows"></svg>
  ${Object.entries(STAGES).map(([st, label]) => `<div class="stage"><div class="stage-label">${label}</div>${TREES.filter((t) => t.stage == st).map(card).join("")}</div>`).join("")}</div>
  <p class="terms">Electro-optics, the narrowest term, covers an electric field changing light: modulators, electro-optic switches, some beam steering. Optoelectronics covers converting between light and electricity: lasers and photodetectors. Photonics, the broadest, adds fibres, passive optics, imaging and spectroscopy.</p>
  ${Object.keys(s.done).length ? '<div class="row"><button class="btn" id="reset">Reset progress</button></div>' : ""}</div>`;
}

function drawTreeArrows() {
  const map = $("#treemap"), svg = $("#treearrows");
  if (!map || !svg) return;
  const box = map.getBoundingClientRect();
  svg.setAttribute("width", box.width); svg.setAttribute("height", box.height);
  const col = getComputedStyle(document.documentElement).getPropertyValue("--line").trim();
  let paths = `<defs><marker id="tm" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="${col}"/></marker></defs>`;
  TREES.forEach((t) => t.prereqs.forEach((p) => {
    const a = map.querySelector(`[data-tree="${p}"]`)?.getBoundingClientRect(), b = map.querySelector(`[data-tree="${t.id}"]`)?.getBoundingClientRect();
    if (!a || !b) return;
    const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left - 4, y2 = b.top + b.height / 2 - box.top;
    if (x2 <= x1) return;
    const mx = (x1 + x2) / 2;
    paths += `<path d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="1.5" marker-end="url(#tm)"/>`;
  }));
  svg.innerHTML = paths;
}

function treeView(id) {
  const t = tree(id);
  if (!t) return "<p>Not found.</p>";
  const s = store.get();
  const ch = chaptersOf(t), next = ch.find((c) => mod(c) && !s.done[c]) || ch.find((c) => mod(c));
  const pre = t.prereqs.map((p) => `<a href="#/t/${p}">${tree(p).title}</a>`).join(", ");
  const used = TREES.filter((x) => x.prereqs.includes(t.id)).map((x) => `<a href="#/t/${x.id}">${x.title}</a>`).join(", ");
  let n = 0;
  return `<div class="content"><div class="meta"><span>${STAGES[t.stage]}</span><span>${ch.length} chapters</span></div>
  <h1>${t.title}</h1><p class="lede">${t.summary}</p>
  ${pre ? `<p>Builds on: ${pre}.</p>` : ""}${used ? `<p>Leads to: ${used}.</p>` : ""}
  ${t.sections.map((sec) => `${sec.title ? `<h2>${sec.title}</h2>` : ""}<ol class="chapter-list" start="${n + 1}">${sec.chapters.map((c) => { n++; const m = mod(c); const other = m ? TREES.filter((x) => x.id !== t.id && chaptersOf(x).includes(c)).map((x) => x.title) : [];
    return m ? `<li class="${s.done[c] ? "done" : ""}"><a href="#/m/${c}/${t.id}">${m.title}</a>${other.length ? `<span class="also">also in ${other.join(", ")}</span>` : ""}</li>` : `<li class="soon">In preparation</li>`; }).join("")}</ol>`).join("")}
  ${next ? `<div class="row" style="margin-top:20px"><a class="btn primary" href="#/m/${next}/${t.id}">${treeDone(t, s) ? "Continue: " : "Start: "}${mod(next).title}</a></div>` : ""}</div>`;
}

function resourcesView() {
  const ext = (u) => (u.startsWith("http") ? ' target="_blank" rel="noopener"' : "");
  return `<div class="content"><h1>Resources</h1>
  ${RESOURCES.map((g) => `<h2>${g.section}</h2><table class="res"><tbody>${g.items.map((r) => `
    <tr><td><a href="${r.url}"${ext(r.url)}>${r.t}</a><div class="res-by">${r.by}</div></td><td class="res-for">${r.for}</td></tr>`).join("")}</tbody></table>`).join("")}</div>`;
}

function moduleView(id, t) {
  const m = mod(id);
  if (!m) return "<p>Not found.</p>";
  t = t || homeTreeOf(id);
  const ch = chaptersOf(t).filter((c) => mod(c)), i = ch.indexOf(id);
  const s = store.get();
  const rest = LABS.filter((l) => l.module === id && !m.body.includes(`data-lab="${l.id}"`));
  const prev = mod(ch[i - 1]), next = mod(ch[i + 1]);
  return `<div class="content">
    <div class="meta"><span><a href="#/t/${t.id}">${t.title}</a></span><span>Chapter ${chaptersOf(t).indexOf(id) + 1} of ${chaptersOf(t).length}</span><span>${m.minutes} min</span></div>
    <h1>${m.title}</h1><p class="lede">${m.summary}</p>
    <div class="objectives"><h3>Learning objectives</h3><ul>${m.objectives.map((o) => `<li>${o}</li>`).join("")}</ul></div>
    ${m.body.replace(/<div class="lab-slot" data-lab="([\w-]+)"><\/div>/g, (_, lid) => labBlock(LABS.find((l) => l.id === lid)))}
    ${rest.length ? `<h2>Labs</h2>${rest.map((l) => labBlock(l)).join("")}` : ""}
    <h2>Exercises</h2>${quizHTML(m.quiz, id)}
    <div class="row" style="margin-top:14px"><button class="btn ${s.done[id] ? "" : "good"}" id="done">${s.done[id] ? "Marked complete (undo)" : "Mark chapter complete"}</button></div>
    <div class="pager">${prev ? `<a href="#/m/${prev.id}/${t.id}">← ${prev.title}</a>` : `<a href="#/t/${t.id}">← ${t.title}</a>`}${next ? `<a href="#/m/${next.id}/${t.id}">${next.title} →</a>` : `<a href="#/exam/${t.id}">Tree exam →</a>`}</div></div>`;
}

function labBlock(l) {
  if (!l) return "";
  const g = LAB_GUIDES[l.id];
  return `<div class="lab" data-labwrap="${l.id}"><div class="lab-head"><span class="lab-tag">Lab</span><h3>${l.title}</h3></div>
    ${g ? `<p class="lab-goal">${g.goal}</p>` : ""}
    <div class="lab-grid"><div class="lab-body" data-lab="${l.id}"></div>${g ? `<div class="tasks" data-tasks="${l.id}"></div>` : ""}</div>
    <details class="lab-about"><summary>About this model</summary><p>${l.desc}</p></details></div>`;
}

function wireLab(wrap) {
  const id = wrap.dataset.labwrap, g = LAB_GUIDES[id], body = wrap.querySelector("[data-lab]");
  LABS.find((l) => l.id === id).render(body);
  if (!g) return;
  const key = "cpo-lab-" + id, box = wrap.querySelector(".tasks");
  let done = Math.min(+localStorage.getItem(key) || 0, g.tasks.length);
  const save = () => localStorage.setItem(key, done);
  const paint = () => {
    box.innerHTML = `<div class="tasks-head">Exercises <span>${done} of ${g.tasks.length}</span></div><ol class="task-list">${g.tasks.map((t, i) => i < done
      ? `<li class="task done"><span class="tick">✓</span><div><div class="task-do">${t.do}</div><div class="task-why">${t.why}</div></div></li>`
      : i === done ? `<li class="task current"><span class="tick">${i + 1}</span><div><div class="task-do">${t.do}</div><button class="linkbtn" data-show>Show answer</button></div></li>` : "").join("")}</ol>
      ${done < g.tasks.length - 1 ? `<div class="tasks-more">${g.tasks.length - done - 1} more after this</div>` : ""}
      ${done === g.tasks.length ? `<div class="tasks-more">All done. <button class="linkbtn" data-restart>Start again</button></div>` : ""}`;
    box.querySelector("[data-show]")?.addEventListener("click", () => { done++; save(); paint(); });
    box.querySelector("[data-restart]")?.addEventListener("click", () => { done = 0; save(); paint(); });
    if (window.renderMathInElement) renderMathInElement(box, { delimiters: [{ left: "\\(", right: "\\)", display: false }], throwOnError: false });
  };
  const check = () => { const st = body.state; if (st && done < g.tasks.length && g.tasks[done].check(st)) { done++; save(); paint(); } };
  ["input", "change", "click"].forEach((ev) => body.addEventListener(ev, () => setTimeout(check, 0)));
  paint();
}

function labsView(id, t) {
  if (id) {
    const l = LABS.find((x) => x.id === id);
    if (!l) return "<p>Not found.</p>";
    const ht = homeTreeOf(l.module), m = mod(l.module);
    return `<div class="content wide"><h1>Lab</h1>${labBlock(l)}<p>${m ? `<a href="#/m/${m.id}/${ht?.id ?? ""}">Read the chapter: ${m.title}</a> · ` : ""}<a href="#/labs">All labs</a></p></div>`;
  }
  const trees = t ? [t] : TREES;
  return `<div class="content wide"><h1>Labs</h1><p class="lede">Each lab poses a question and walks you through it with exercises that check themselves as you adjust the model. Labs also appear inside their chapters.</p>
    ${t ? `<p><a href="#/labs">Show labs from every tree</a></p>` : ""}
    ${trees.map((x) => { const ls = chaptersOf(x).flatMap((c) => LABS.filter((l) => l.module === c)); return ls.length ? `<h2>${x.title}</h2><div class="cards">${ls.map((l) => `<a class="card" href="#/labs/${l.id}"><span class="tag">${mod(l.module)?.title ?? ""}</span><h3>${l.title}</h3><p>${LAB_GUIDES[l.id]?.goal ?? l.desc}</p></a>`).join("")}</div>` : ""; }).join("")}</div>`;
}

function glossaryView() {
  return `<div class="content"><h1>Glossary</h1><input class="search" id="gq" placeholder="Search ${GLOSSARY.length} terms…" autofocus>
  <dl class="gloss" id="gl"></dl></div>`;
}
function timelineView() {
  return `<div class="content"><h1>CPO timeline</h1><p class="lede">From low-loss fibre to co-packaged switches.</p>
  <div class="timeline">${TIMELINE.map(([y, tx]) => `<div class="ev"><div class="yr">${y}</div>${tx}</div>`).join("")}</div></div>`;
}
function flashView() {
  return `<div class="content"><h1>Flashcards</h1><p class="lede">Click the card to flip it. Terms are shuffled.</p>
  <div class="flash" id="fc"></div><div class="row"><button class="btn" id="fprev">Previous</button><button class="btn primary" id="fnext">Next</button><span id="fcount" class="mono"></span></div></div>`;
}
function examView(t) {
  return `<div class="content"><h1>${t ? t.title + ": exam" : "Exam"}</h1><p class="lede">Twelve questions drawn from ${t ? "this tree's chapters" : "every chapter"}. Reload the page for a new set.</p><div id="exam"></div></div>`;
}

function render() {
  const route = location.hash.replace(/^#\/?/, "");
  const [a, b] = route.split("/");
  const t = currentTree(route);
  sidebar(route, t);
  $("#sidebar").classList.remove("open");
  const main = $("#main");
  main.innerHTML = a === "m" ? moduleView(b, t) : a === "t" ? treeView(b) : a === "labs" ? labsView(b, null) : a === "glossary" ? glossaryView()
    : a === "timeline" ? timelineView() : a === "flashcards" ? flashView() : a === "exam" ? examView(tree(b)) : a === "resources" ? resourcesView() : home();
  window.scrollTo(0, 0);
  main.querySelectorAll("[data-labwrap]").forEach(wireLab);
  if (window.renderMathInElement) renderMathInElement(main, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
  if (!a) { drawTreeArrows(); }

  if (a === "m") {
    const m = mod(b);
    if (!m) return;
    wireQuiz(main.querySelector(".quiz"), m.quiz, b, (r, n) => {
      const s = store.get(); s.quiz[b] = `${r}/${n}`; if (r / n >= 0.6) s.done[b] = true; store.set(s); sidebar(route, t);
    });
    $("#done").onclick = () => { const s = store.get(); s.done[b] ? delete s.done[b] : (s.done[b] = true); store.set(s); render(); };
  }
  if (!a && $("#reset")) $("#reset").onclick = () => { if (confirm("Clear all progress?")) { store.set({ done: {}, quiz: {} }); render(); } };
  if (a === "glossary") {
    const draw = () => {
      const q = $("#gq").value.toLowerCase();
      $("#gl").innerHTML = GLOSSARY.filter(([g, d]) => (g + d).toLowerCase().includes(q)).sort((x, y) => x[0].localeCompare(y[0]))
        .map(([g, d]) => `<dt>${esc(g)}</dt><dd>${esc(d)}</dd>`).join("") || "<p>No matching terms.</p>";
    };
    $("#gq").oninput = draw; draw();
  }
  if (a === "flashcards") {
    const deck = GLOSSARY.slice().sort(() => Math.random() - 0.5);
    let i = 0, flipped = false;
    const show = () => { const [g, d] = deck[i]; $("#fc").innerHTML = flipped ? `<div class="back">${esc(d)}</div>` : `<b>${esc(g)}</b>`; $("#fcount").textContent = `${i + 1} / ${deck.length}`; };
    $("#fc").onclick = () => { flipped = !flipped; show(); };
    $("#fnext").onclick = () => { i = (i + 1) % deck.length; flipped = false; show(); };
    $("#fprev").onclick = () => { i = (i - 1 + deck.length) % deck.length; flipped = false; show(); };
    show();
  }
  if (a === "exam") {
    const pool = (tree(b) ? chaptersOf(tree(b)) : MODULES.map((m) => m.id)).map(mod).filter(Boolean);
    const all = pool.flatMap((m) => m.quiz).sort(() => Math.random() - 0.5).slice(0, 12);
    $("#exam").innerHTML = quizHTML(all, "exam");
    if (window.renderMathInElement) renderMathInElement($("#exam"), { delimiters: [{ left: "\\(", right: "\\)", display: false }], throwOnError: false });
    wireQuiz($("#exam .quiz"), all, "exam", (r, n) => {
      $("#exam .score").textContent = `Score: ${r} of ${n}. ${r >= 10 ? "Excellent." : r >= 7 ? "Good. Revisit the chapters behind the ones you missed." : "Worth another pass through the chapters."}`;
    });
  }
}

if (localStorage.getItem("cpo-theme") === "light") document.documentElement.classList.add("light");
window.addEventListener("hashchange", render);
window.addEventListener("resize", () => { if (!location.hash.replace(/^#\/?/, "")) drawTreeArrows(); });
$("#menu").onclick = () => $("#sidebar").classList.toggle("open");
render();
