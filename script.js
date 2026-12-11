/* =====================================================================
   script.js — how everything WORKS
   ---------------------------------------------------------------------
   Reads the content from data.js (the PORTFOLIO object) and turns it
   into the desktop, the folders and the windows.

   Map of this file (search for the CAPITAL headings):
     1. HELPERS          small tools used everywhere
     2. TODO COUNTER     counts the [placeholders] left in data.js
     3. DESKTOP          menu bar, chip, folder icons, note, links
     4. WINDOW CONTENT   one function per folder (projects, degree...)
     5. WINDOW MANAGER   open / close / drag / minimise windows
     6. WALLPAPER        draws the circuit board + moving pulses
     7. BOOT SCREEN      the short start-up animation
     8. START            runs everything in the right order
   ===================================================================== */

(function () {
  "use strict";

  /* If data.js has a typo, PORTFOLIO won't exist. Show a helpful
     message instead of a blank page. */
  if (typeof PORTFOLIO === "undefined") {
    document.body.style.overflow = "auto";
    document.body.innerHTML =
      '<div style="font-family:monospace;color:#ffcf66;padding:32px;max-width:640px;line-height:1.6">' +
      "<h1>data.js didn't load</h1>" +
      "<p>There is probably a small typo in <b>data.js</b> (a missing comma, quote or bracket).</p>" +
      "<p>Press <b>F12</b>, open the <b>Console</b> tab, and look for the red error — it tells you the line number.</p>" +
      "</div>";
    return;
  }

  const D = PORTFOLIO;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isPhone = window.matchMedia("(max-width: 720px)");

  /* =====================================================================
     1. HELPERS
     ===================================================================== */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Makes text safe to put inside HTML (so a "<" in your text can't break the page)
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  // Finds [things in square brackets] — those are placeholders
  const PLACEHOLDER = /\[[^\]]+\]/g;
  const hasPlaceholder = (s) => typeof s === "string" && /\[[^\]]+\]/.test(s);

  // Escapes text AND highlights placeholders with a yellow outline
  function fmt(value) {
    return esc(value).replace(PLACEHOLDER,
      (m) => `<mark class="ph" title="Placeholder — replace it in data.js">${m}</mark>`);
  }

  // Only allow normal web links (blocks things like "javascript:")
  function safeUrl(url) {
    const u = String(url || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return "";   // some other scheme → refuse
    return u;                                          // a relative path like "resume.pdf"
  }

  // "about me" → "about-me"
  const slug = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, "-");

  // Initials for the avatar ("Ada Lovelace" → "AL")
  function initials(name) {
    if (!name || hasPlaceholder(name)) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  }

  // Shows a little message at the bottom of the screen for a few seconds
  let toastTimer;
  function toast(html) {
    const t = $("#toast");
    t.innerHTML = html;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 4200);
  }

  // A link button. Empty url → a dashed "placeholder" button instead.
  function linkBtn(link) {
    const url = safeUrl(link.url);
    if (!url) {
      return `<button type="button" class="link-btn ph-link" data-missing="${esc(link.label)}"
                title="No link yet — add the url in data.js">${esc(link.label)}</button>`;
    }
    const external = /^https?:/i.test(url);
    return `<a class="link-btn" href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ""}>
              ${esc(link.label)} <span aria-hidden="true">↗</span></a>`;
  }

  // A coloured "done / in progress / planned" pill
  function statusPill(status) {
    if (!status) return "";
    const known = ["done", "in-progress", "planned"];
    const cls = slug(status);
    return `<span class="status ${known.includes(cls) ? cls : "planned"}">${esc(status)}</span>`;
  }

  function bulletList(items) {
    const list = (items || []).filter(Boolean);
    if (!list.length) return "";
    return `<ul class="bullets">${list.map((x) => `<li>${fmt(x)}</li>`).join("")}</ul>`;
  }

  function tagList(tags) {
    const list = (tags || []).filter(Boolean);
    if (!list.length) return "";
    return `<div class="tags">${list.map((t) => `<span class="tag">${fmt(t)}</span>`).join("")}</div>`;
  }

  function linkRow(links) {
    const list = (links || []).filter((l) => l && l.label);
    if (!list.length) return "";
    return `<div class="btn-row">${list.map(linkBtn).join("")}</div>`;
  }

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  /* =====================================================================
     2. TODO COUNTER
     Walks through everything in data.js and counts:
       - every [placeholder] in a piece of text
       - every link whose url is still empty ("")
     ===================================================================== */

  function countTodos(node, key) {
    if (typeof node === "string") {
      if (key === "url" && node.trim() === "") return 1;
      return (node.match(PLACEHOLDER) || []).length;
    }
    if (Array.isArray(node)) return node.reduce((n, x) => n + countTodos(x), 0);
    if (node && typeof node === "object") {
      return Object.keys(node).reduce((n, k) => n + countTodos(node[k], k), 0);
    }
    return 0;
  }

  function renderTodoChip() {
    const chip = $("#todo-chip");
    const n = countTodos(D);
    if (n === 0) { chip.hidden = true; return; }
    chip.hidden = false;
    chip.textContent = `${n} TODO${n === 1 ? "" : "s"}`;
    chip.title = "Placeholders left to fill in data.js";
    chip.onclick = () => toast(
      `<b>${plural(n, "placeholder")} left.</b> They're the yellow dashed bits — ` +
      `replace them in <code>data.js</code>. This badge disappears when you're done.`);
  }

  /* =====================================================================
     3. DESKTOP
     ===================================================================== */

  function folderSvg(glyph) {
    return `
      <svg viewBox="0 0 66 54" aria-hidden="true">
        <path class="f-back"  d="M2 8a4 4 0 0 1 4-4h17l6 6h31a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/>
        <rect class="f-paper" x="7" y="11" width="52" height="20" rx="2"/>
        <path class="f-front" d="M2 19a4 4 0 0 1 4-4h54a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/>
        <rect class="f-shine" x="2" y="15" width="62" height="3" rx="1.5"/>
        <text class="f-glyph" x="33" y="41" text-anchor="middle">${esc(glyph || "")}</text>
      </svg>`;
  }

  function renderDesktop() {
    // Page title in the browser tab
    const cleanName = hasPlaceholder(D.name) ? "" : D.name;
    document.title = cleanName ? `${cleanName} — ${D.title}` : `Portfolio — ${D.title}`;

    // Menu bar + chip
    $("#menu-name").innerHTML = fmt(D.name);
    $("#menu-title").textContent = D.title || "";
    $("#hero-name").innerHTML = fmt(D.name);
    $("#hero-title").textContent = D.title || "";
    $("#hero-tagline").innerHTML = fmt(D.tagline);
    $("#hero-tagline").hidden = !D.tagline;

    // Resume buttons (one in the menu bar, one on the chip)
    const label = (D.resume && D.resume.label) || "Resume";
    $$(".js-resume-label").forEach((el) => (el.textContent = label));
    $$(".js-resume").forEach((btn) => btn.addEventListener("click", openResume));

    // Folder icons
    const icons = $("#icons");
    icons.innerHTML = (D.folders || []).map((f, i) => `
      <button class="icon" type="button" data-open="${esc(f.id)}" style="--i:${i}"
              aria-label="Open ${esc(f.label)} folder">
        ${folderSvg(f.glyph)}
        <span class="icon-label">${esc(f.label)}</span>
      </button>`).join("");
    icons.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open]");
      if (btn) openWindow(btn.dataset.open, btn);
    });

    const firstFolder = (D.folders || [])[0];
    const heroOpen = $("#hero-open");
    if (firstFolder) {
      heroOpen.textContent = `open ${slug(firstFolder.label)}/`;
      heroOpen.addEventListener("click", () => openWindow(firstFolder.id, heroOpen));
    } else {
      heroOpen.hidden = true;
    }

    // The note
    const note = D.note;
    if (note && (note.lines || []).length) {
      $("#note").innerHTML =
        `<h2>${esc(note.title || "note.txt")}</h2>` +
        `<ul>${note.lines.map((l) => `<li>${fmt(l)}</li>`).join("")}</ul>`;
    } else {
      $("#note").hidden = true;
    }

    // Links in the taskbar
    $("#links").innerHTML = (D.links || []).map(linkBtn).join("");

    renderTodoChip();
  }

  function openResume() {
    const url = safeUrl(D.resume && D.resume.url);
    if (url) {
      window.open(url, "_blank", "noopener");
    } else {
      toast(`<b>Resume coming soon.</b> Put your PDF next to <code>index.html</code> ` +
            `and set <code>resume.url</code> in <code>data.js</code>.`);
    }
  }

  // Clicking a link that has no url yet explains what to do
  document.addEventListener("click", (e) => {
    const missing = e.target.closest("[data-missing]");
    if (missing) {
      toast(`No link for <b>${esc(missing.dataset.missing)}</b> yet — add its <code>url</code> in <code>data.js</code>.`);
    }
  });

  function startClock() {
    const clock = $("#clock");
    const tick = () => {
      const now = new Date();
      clock.textContent = now.toLocaleDateString([], { weekday: "short" }) + " " +
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      clock.dateTime = now.toISOString();
    };
    tick();
    setInterval(tick, 10000);
  }

  /* =====================================================================
     4. WINDOW CONTENT
     Each folder id has a render() that returns HTML, a status() for the
     little bar at the bottom of the window, and a starting width.
     ===================================================================== */

  const SECTIONS = {

    projects: {
      width: 720,
      render() {
        const P = D.projects || {};
        const items = P.items || [];
        const cards = items.map((p) => `
          <article class="card">
            <div class="card-head">
              <h3 class="card-title">${fmt(p.title)}</h3>
              ${statusPill(p.status)}
              ${p.date ? `<span class="card-date">${fmt(p.date)}</span>` : ""}
            </div>
            ${p.summary ? `<p class="card-summary">${fmt(p.summary)}</p>` : ""}
            ${safeUrl(p.image) ? `<img class="card-img" src="${esc(safeUrl(p.image))}" alt="${esc(p.title)}" loading="lazy">` : ""}
            ${bulletList(p.details)}
            ${tagList(p.tags)}
            ${linkRow(p.links)}
          </article>`).join("");
        return `
          ${P.intro ? `<p class="lead">${fmt(P.intro)}</p>` : ""}
          <div class="cards">${cards || '<p class="muted">No projects yet.</p>'}</div>`;
      },
      status() { return plural(((D.projects || {}).items || []).length, "item"); },
    },

    degree: {
      width: 640,
      render() {
        const g = D.degree || {};
        const rows = [
          ["program", g.program], ["school", g.school], ["years", g.years],
          ["now in", g.currentYear], ["focus", g.focus],
        ].filter((r) => r[1]);
        // code and status columns only appear if at least one course has them
        const list = g.courses || [];
        const showCode = list.some((c) => c.code);
        const showStatus = list.some((c) => c.status);
        const courses = list.map((c, i) => `
          <tr>
            <td><span class="pin">${i + 1}</span></td>
            ${showCode ? `<td class="mono">${fmt(c.code)}</td>` : ""}
            <td>${fmt(c.name)}</td>
            ${showStatus ? `<td>${statusPill(c.status)}</td>` : ""}
          </tr>`).join("");
        const head = `<th>pin</th>${showCode ? "<th>code</th>" : ""}<th>course</th>${showStatus ? "<th>status</th>" : ""}`;
        return `
          <h3 class="sec">// overview</h3>
          <dl class="spec">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${fmt(v)}</dd>`).join("")}</dl>
          ${courses ? `
            <h3 class="sec">// courses</h3>
            <div class="table-wrap">
              <table class="table">
                <thead><tr>${head}</tr></thead>
                <tbody>${courses}</tbody>
              </table>
            </div>` : ""}
          ${(g.notes || []).length ? `<h3 class="sec">// notes</h3>${bulletList(g.notes)}` : ""}`;
      },
      status() { return plural(((D.degree || {}).courses || []).length, "course"); },
    },

    about: {
      width: 680,
      render() {
        const a = D.about || {};
        const photo = safeUrl(a.photo);
        const avatar = photo
          ? `<img class="avatar" src="${esc(photo)}" alt="Photo of ${esc(D.name)}">`
          : `<div class="avatar" aria-hidden="true">${esc(initials(D.name))}</div>`;
        const sub = [D.title, (D.degree || {}).currentYear].filter(Boolean).map(fmt).join(" · ");

        const exp = (a.experience || []).map((x) => `
          <li>
            <div class="tl-role">${fmt(x.role)}${x.org ? ` <span class="muted">@ ${fmt(x.org)}</span>` : ""}</div>
            ${x.when ? `<div class="tl-meta">${fmt(x.when)}</div>` : ""}
            ${bulletList(x.points)}
          </li>`).join("");

        const tools = (a.toolbox || []).map((t, i) => `
          <tr>
            <td><span class="pin">${i + 1}</span></td>
            <td><b>${fmt(t.name)}</b></td>
            <td class="mono muted">${fmt(t.level)}</td>
          </tr>`).join("");

        return `
          <div class="about-head">
            ${avatar}
            <div>
              <h2>${fmt(a.greeting || D.name)}</h2>
              <div class="tl-meta">${sub}</div>
            </div>
          </div>
          <div class="prose">${(a.paragraphs || []).map((p) => `<p>${fmt(p)}</p>`).join("")}</div>
          ${exp ? `<h3 class="sec">// experience</h3><ul class="timeline">${exp}</ul>` : ""}
          ${tools ? `
            <h3 class="sec">// toolbox pinout</h3>
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>pin</th><th>tool</th><th>where I'm at</th></tr></thead>
                <tbody>${tools}</tbody>
              </table>
            </div>` : ""}
          ${(D.links || []).length ? `<h3 class="sec">// contact</h3>${linkRow(D.links)}` : ""}`;
      },
      status() { return "about me"; },
    },

    hobbies: {
      width: 620,
      render() { return renderTiles(D.hobbies); },
      status() { return plural(((D.hobbies || {}).items || []).length, "hobby").replace("hobbys", "hobbies"); },
    },
  };

  /* Any NEW folder you add in data.js (e.g. { id: "music", ... }) with a
     matching section { intro: "...", items: [{ name, blurb }] } is shown
     with this generic "tiles" layout automatically. */
  function renderTiles(section) {
    const s = section || {};
    const items = s.items || [];
    const tiles = items.map((h, i) => `
      <div class="tile">
        <div class="tile-num">0x${(i + 1).toString(16).toUpperCase().padStart(2, "0")}</div>
        <h3>${fmt(h.name || h.title)}</h3>
        ${h.blurb || h.summary ? `<p>${fmt(h.blurb || h.summary)}</p>` : ""}
      </div>`).join("");
    return `
      ${s.intro ? `<p class="lead">${fmt(s.intro)}</p>` : ""}
      <div class="grid">${tiles || '<p class="muted">Nothing here yet.</p>'}</div>`;
  }

  function sectionFor(id) {
    return SECTIONS[id] || {
      width: 620,
      render: () => renderTiles(D[id]),
      status: () => plural(((D[id] || {}).items || []).length, "item"),
    };
  }

  /* =====================================================================
     5. WINDOW MANAGER
     ===================================================================== */

  const wins = {};     // open windows, by folder id
  let zTop = 600;      // the next window brought to front gets a higher z-index
                       // (starts above the menu bar's 500 so phone windows cover it)
  let cascade = 0;     // so new windows don't open exactly on top of each other

  function openWindow(id, opener) {
    const existing = wins[id];
    if (existing && existing.closing) {        // re-opened mid close-animation:
      existing.el.remove();                    // drop the old one right away
      delete wins[id];
    } else if (existing) {
      if (existing.minimized) restoreWindow(id);
      focusWindow(id);
      return;
    }

    const folder = (D.folders || []).find((f) => f.id === id) || { id, label: id, glyph: "" };
    const section = sectionFor(id);

    const el = document.createElement("section");
    el.className = "win";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-labelledby", `wt-${id}`);
    el.innerHTML = `
      <header class="win-head">
        <span class="win-led" aria-hidden="true"></span>
        <h2 class="win-title" id="wt-${esc(id)}"><span class="tilde">~/</span>${esc(slug(folder.label))}</h2>
        <div class="win-btns">
          <button type="button" class="win-btn min"   data-act="min"   aria-label="Minimise">&#x2013;</button>
          <button type="button" class="win-btn max"   data-act="max"   aria-label="Maximise">&#x25A1;</button>
          <button type="button" class="win-btn close" data-act="close" aria-label="Close">&#x2715;</button>
        </div>
      </header>
      <div class="win-body" tabindex="-1">${section.render()}</div>
      <footer class="win-status">
        <span>${esc(section.status())}</span>
        <span>${esc(folder.glyph || "")}</span>
      </footer>`;

    placeWindow(el, section.width);
    $("#windows").appendChild(el);
    shrinkToFit(el);

    // Taskbar button
    const task = document.createElement("button");
    task.type = "button";
    task.className = "task";
    task.innerHTML = `<span class="g" aria-hidden="true">${esc(folder.glyph || "▪")}</span>${esc(folder.label)}`;
    task.addEventListener("click", () => {
      const w = wins[id];
      if (!w) return;
      if (w.minimized) { restoreWindow(id); focusWindow(id); }
      else if (w.el.classList.contains("active")) minimiseWindow(id);
      else focusWindow(id);
    });
    $("#tasks").appendChild(task);

    wins[id] = { id, el, task, opener, minimized: false };

    // Buttons in the title bar
    el.querySelector(".win-btns").addEventListener("click", (e) => {
      const act = e.target.closest("[data-act]");
      if (!act) return;
      if (act.dataset.act === "close") closeWindow(id);
      if (act.dataset.act === "min") minimiseWindow(id);
      if (act.dataset.act === "max") toggleMax(id);
    });
    // Clicking anywhere in a window brings it to the front
    el.addEventListener("pointerdown", () => focusWindow(id), true);
    // Double-click the title bar to maximise
    el.querySelector(".win-head").addEventListener("dblclick", (e) => {
      if (!e.target.closest(".win-btn")) toggleMax(id);
    });
    makeDraggable(el, id);

    focusWindow(id);
    el.querySelector(".win-body").focus({ preventScroll: true });
    syncUi();
  }

  // Choose a starting position/size (big screens only — phones use CSS full screen)
  function placeWindow(el, preferredWidth) {
    const desk = $("#desktop");
    const dw = desk.clientWidth;
    const dh = desk.clientHeight;
    const w = Math.max(300, Math.min(preferredWidth || 640, dw - 32));
    const h = Math.max(220, Math.min(560, dh - 32));
    const step = cascade++ % 5;
    let left = Math.round((dw - w) / 2) + step * 30 - 60;
    let top = Math.round((dh - h) / 2) + step * 26 - 40;
    left = Math.max(12, Math.min(left, dw - w - 12));
    top = Math.max(12, Math.min(top, dh - h - 12));
    Object.assign(el.style, { width: w + "px", height: h + "px", left: left + "px", top: top + "px" });
  }

  // If the content is short, make the window shorter too (big screens only)
  function shrinkToFit(el) {
    if (isPhone.matches) return;
    const planned = el.offsetHeight;
    el.style.height = "auto";                 // let the window take its natural height...
    const natural = el.offsetHeight;
    el.style.height = Math.max(220, Math.min(planned, natural)) + "px";   // ...but no taller than planned
  }

  function focusWindow(id) {
    const w = wins[id];
    if (!w) return;
    w.el.style.zIndex = ++zTop;
    Object.values(wins).forEach((o) => {
      const on = o === w;
      o.el.classList.toggle("active", on);
      o.task.classList.toggle("active", on);
    });
  }

  // The window that is visible and on top (or null)
  function topWindow() {
    return Object.values(wins)
      .filter((w) => !w.minimized && !w.closing)
      .sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex))[0] || null;
  }

  function closeWindow(id) {
    const w = wins[id];
    if (!w || w.closing) return;
    w.closing = true;
    w.task.remove();
    const finish = () => {
      if (wins[id] !== w) return;               // already finished
      w.el.remove();
      delete wins[id];
      const next = topWindow();
      if (next) focusWindow(next.id);
      if (w.opener && document.body.contains(w.opener) && w.opener.offsetParent !== null) {
        w.opener.focus({ preventScroll: true });
      }
      syncUi();
    };
    if (reduceMotion) { finish(); return; }
    w.el.classList.add("closing");
    w.el.addEventListener("animationend", function onEnd(e) {
      if (e.target !== w.el) return;            // ignore animations of things inside
      w.el.removeEventListener("animationend", onEnd);
      finish();
    });
    setTimeout(finish, 400);                    // safety net if the animation never ends
  }

  function minimiseWindow(id) {
    const w = wins[id];
    if (!w) return;
    w.minimized = true;
    w.el.hidden = true;
    w.el.classList.remove("active");
    w.task.classList.remove("active");
    w.task.classList.add("minimized");
    const next = topWindow();
    if (next) focusWindow(next.id);
    syncUi();
  }

  function restoreWindow(id) {
    const w = wins[id];
    if (!w) return;
    w.minimized = false;
    w.el.hidden = false;
    w.task.classList.remove("minimized");
    syncUi();
  }

  function toggleMax(id) {
    const w = wins[id];
    if (!w) return;
    const isMax = w.el.classList.toggle("max");
    const btn = w.el.querySelector('[data-act="max"]');
    btn.setAttribute("aria-label", isMax ? "Restore size" : "Maximise");
    btn.innerHTML = isMax ? "&#x2750;" : "&#x25A1;";
  }

  // Drag a window by its title bar (mouse, pen or touch)
  function makeDraggable(el, id) {
    const head = el.querySelector(".win-head");
    head.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest(".win-btn")) return;
      if (isPhone.matches || el.classList.contains("max")) return;
      e.preventDefault();
      focusWindow(id);

      const desk = $("#desktop");
      const startX = e.clientX, startY = e.clientY;
      const startLeft = el.offsetLeft, startTop = el.offsetTop;
      head.setPointerCapture(e.pointerId);

      const move = (ev) => {
        const maxLeft = desk.clientWidth - 90;         // keep at least 90px on screen
        const minLeft = 90 - el.offsetWidth;
        const maxTop = desk.clientHeight - 42;         // title bar stays reachable
        const left = Math.min(maxLeft, Math.max(minLeft, startLeft + ev.clientX - startX));
        const top = Math.min(maxTop, Math.max(0, startTop + ev.clientY - startY));
        el.style.left = left + "px";
        el.style.top = top + "px";
      };
      const up = () => {
        head.removeEventListener("pointermove", move);
        head.removeEventListener("pointerup", up);
        head.removeEventListener("pointercancel", up);
      };
      head.addEventListener("pointermove", move);
      head.addEventListener("pointerup", up);
      head.addEventListener("pointercancel", up);
    });
  }

  // Keep the icons, empty-taskbar hint and phone scroll-lock in sync
  function syncUi() {
    $$(".icon").forEach((icon) => icon.classList.toggle("is-open", !!wins[icon.dataset.open]));
    const tasks = $("#tasks");
    const anyOpen = Object.keys(wins).length > 0;
    let hint = $(".empty-hint", tasks);
    if (!anyOpen && !hint) {
      tasks.insertAdjacentHTML("beforeend", '<span class="empty-hint">no windows open</span>');
    } else if (anyOpen && hint) {
      hint.remove();
    }
    document.body.classList.toggle("has-sheet", isPhone.matches && !!topWindow());
  }

  // Esc closes the window on top
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || booting) return;
    const w = topWindow();
    if (w) closeWindow(w.id);
  });

  // When the browser window gets smaller, pull windows back into view
  window.addEventListener("resize", () => {
    const desk = $("#desktop");
    Object.values(wins).forEach(({ el }) => {
      if (el.offsetLeft > desk.clientWidth - 90) el.style.left = Math.max(0, desk.clientWidth - el.offsetWidth - 12) + "px";
      if (el.offsetTop > desk.clientHeight - 42) el.style.top = Math.max(0, desk.clientHeight - el.offsetHeight - 12) + "px";
    });
    syncUi();
  });

  /* =====================================================================
     6. WALLPAPER — a randomly "routed" circuit board
     Traces wander across a grid, turning 45° now and then, and never
     cross each other. Small glowing "signals" travel along them.
     ===================================================================== */

  function startWallpaper() {
    const board = $("#pcb");
    const glow = $("#pulses");
    const bctx = board.getContext("2d");
    const gctx = glow.getContext("2d");
    const GRID = 26;
    const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    let traces = [];
    let W = 0, H = 0;

    // A random-number generator with a fixed seed → same board every visit
    function seeded(seed) {
      return () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    }

    function route() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      [board, glow].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(W / GRID) + 1;
      const rows = Math.ceil(H / GRID) + 1;
      const used = new Uint8Array(cols * rows);
      const isUsed = (x, y) => x < 0 || y < 0 || x >= cols || y >= rows || used[y * cols + x];
      const rand = seeded(20261010);
      traces = [];

      const attempts = Math.floor((cols * rows) / 6);
      for (let a = 0; a < attempts; a++) {
        let x = Math.floor(rand() * cols);
        let y = Math.floor(rand() * rows);
        if (isUsed(x, y)) continue;
        let d = Math.floor(rand() * 4) * 2;          // start straight (0, 2, 4, 6)
        let run = 0;
        const pts = [[x, y]];
        used[y * cols + x] = 1;
        const maxLen = 5 + Math.floor(rand() * 28);

        for (let step = 0; step < maxLen; step++) {
          const diagonal = d % 2 === 1;
          const turnChance = diagonal ? (run >= 2 ? 0.6 : 0) : (run >= 3 ? 0.16 : 0);
          if (rand() < turnChance) { d = (d + (rand() < 0.5 ? 1 : 7)) % 8; run = 0; }
          const [dx, dy] = DIRS[d];
          const nx = x + dx, ny = y + dy;
          if (isUsed(nx, ny)) break;
          if (dx && dy && isUsed(x + dx, y) && isUsed(x, y + dy)) break;   // would cross a diagonal
          x = nx; y = ny; run++;
          used[y * cols + x] = 1;
          pts.push([x, y]);
        }
        if (pts.length < 4) continue;

        // grid → pixels, plus running length (used by the pulses)
        const p = pts.map(([gx, gy]) => [gx * GRID + 0.5, gy * GRID + 0.5]);
        const cum = [0];
        for (let i = 1; i < p.length; i++) {
          cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        }
        traces.push({ p, cum, len: cum[cum.length - 1], pad: rand() < 0.5 });
      }
      draw();
    }

    function draw() {
      bctx.clearRect(0, 0, W, H);
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.lineWidth = 2;
      bctx.strokeStyle = "rgba(224, 149, 92, 0.13)";
      traces.forEach(({ p }) => {
        bctx.beginPath();
        bctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length; i++) bctx.lineTo(p[i][0], p[i][1]);
        bctx.stroke();
      });
      // pads and vias at the ends
      traces.forEach(({ p, pad }) => {
        const [sx, sy] = p[0];
        const [ex, ey] = p[p.length - 1];
        bctx.fillStyle = "rgba(224, 149, 92, 0.16)";
        if (pad) bctx.fillRect(sx - 4, sy - 4, 8, 8);
        else { bctx.beginPath(); bctx.arc(sx, sy, 3, 0, Math.PI * 2); bctx.fill(); }
        bctx.beginPath();
        bctx.arc(ex, ey, 4, 0, Math.PI * 2);
        bctx.fillStyle = "#0a1210";
        bctx.fill();
        bctx.strokeStyle = "rgba(224, 149, 92, 0.28)";
        bctx.lineWidth = 1.5;
        bctx.stroke();
        bctx.lineWidth = 2;
        bctx.strokeStyle = "rgba(224, 149, 92, 0.13)";
      });
    }

    // Where along a trace is "distance d"?
    function pointAt(t, d) {
      const { p, cum } = t;
      if (d <= 0) return p[0];
      for (let i = 1; i < p.length; i++) {
        if (cum[i] >= d) {
          const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
          return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
        }
      }
      return p[p.length - 1];
    }

    // Moving signals
    const pulses = [];
    let lastSpawn = 0, lastTime = 0;
    function frame(time) {
      const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
      lastTime = time;
      if (time - lastSpawn > 650 && pulses.length < 8 && traces.length) {
        const long = traces.filter((t) => t.len > GRID * 10);
        const pool = long.length ? long : traces;
        pulses.push({
          t: pool[Math.floor(Math.random() * pool.length)],
          d: 0,
          speed: 90 + Math.random() * 110,
          green: Math.random() < 0.35,
        });
        lastSpawn = time;
      }
      gctx.clearRect(0, 0, W, H);
      for (let i = pulses.length - 1; i >= 0; i--) {
        const s = pulses[i];
        s.d += s.speed * dt;
        if (s.d > s.t.len + 60) { pulses.splice(i, 1); continue; }
        const rgb = s.green ? "99, 242, 154" : "255, 178, 120";
        // a short fading tail
        for (let k = 0; k < 10; k++) {
          const along = s.d - k * 5;
          if (along < 0 || along > s.t.len) continue;
          const [x, y] = pointAt(s.t, along);
          gctx.fillStyle = `rgba(${rgb}, ${0.55 * (1 - k / 10)})`;
          gctx.beginPath();
          gctx.arc(x, y, 2.2 - k * 0.12, 0, Math.PI * 2);
          gctx.fill();
        }
        // the bright head
        if (s.d <= s.t.len) {
          const [x, y] = pointAt(s.t, s.d);
          const g = gctx.createRadialGradient(x, y, 0, x, y, 14);
          g.addColorStop(0, `rgba(${rgb}, 0.5)`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          gctx.fillStyle = g;
          gctx.beginPath();
          gctx.arc(x, y, 14, 0, Math.PI * 2);
          gctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }

    route();
    if (!reduceMotion) requestAnimationFrame(frame);

    // Re-route when the screen size really changes (ignore tiny phone toolbar wiggles)
    let timer;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Math.abs(window.innerWidth - W) > 2 || Math.abs(window.innerHeight - H) > 140) route();
      }, 200);
    });
  }

  /* =====================================================================
     7. BOOT SCREEN
     Prints a fake microcontroller start-up log. Any key, click or the
     "skip" button ends it. It only plays once per browser tab (until
     you press "reboot" in the menu bar).
     ===================================================================== */

  function bootLines() {
    const now = new Date();
    const stamp = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    const year = (D.degree || {}).currentYear || "";
    const lines = [
      `<span class="dim">ets ${esc(stamp)}  rst:0x1 (POWERON_RESET), boot:0x13</span>`,
      `<span class="dim">clk_drv:0x00, q_drv:0x00, d_drv:0x00</span>`,
      `loading <span class="hi">portfolio.bin</span> v0.1 ...`,
      `owner   : ${esc(D.name)}`,
      `program : ${esc(D.title)}${year ? " · " + esc(year) : ""}`,
    ];
    (D.folders || []).forEach((f) => {
      lines.push(`mount /${esc(slug(f.label)).padEnd(10, " ")} <span class="ok">[ ok ]</span>`);
    });
    lines.push(`starting desktop <span class="cursor"></span>`);
    return lines;
  }

  let booting = false;

  function runBoot() {
    if (booting) return Promise.resolve();
    booting = true;
    return new Promise((resolve) => {
      const box = $("#boot");
      const log = $("#boot-log");
      const bar = $("#boot-bar-fill");
      const lines = bootLines();
      let i = 0, timer = null, finished = false;

      box.hidden = false;
      box.classList.remove("done");
      log.innerHTML = "";
      bar.style.width = "0";

      const finish = () => {
        if (finished) return;
        finished = true;
        booting = false;
        clearTimeout(timer);
        document.removeEventListener("keydown", onKey, true);
        box.removeEventListener("click", finish);
        try { sessionStorage.setItem("booted", "1"); } catch (err) { /* storage blocked — fine */ }
        bar.style.width = "100%";
        box.classList.add("done");
        setTimeout(() => { box.hidden = true; }, 460);
        resolve();
      };
      const onKey = (e) => {
        if (e.key === "Tab") return;
        e.preventDefault();
        finish();
      };

      const next = () => {
        if (i < lines.length) {
          log.innerHTML += (i ? "\n" : "") + lines[i];
          i++;
          bar.style.width = Math.round((i / lines.length) * 100) + "%";
          timer = setTimeout(next, i < 3 ? 110 : 150);
        } else {
          timer = setTimeout(finish, 420);
        }
      };

      document.addEventListener("keydown", onKey, true);
      box.addEventListener("click", finish);   // the skip button is inside the box
      next();
    });
  }

  function shouldBoot() {
    if (D.bootScreen === false || reduceMotion) return false;
    try { return !sessionStorage.getItem("booted"); } catch (err) { return true; }
  }

  /* =====================================================================
     8. START
     ===================================================================== */

  function revealDesktop() {
    document.body.classList.add("ready");
    // Open a folder straight away if the address ends in e.g. #projects
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && (D.folders || []).some((f) => f.id === id)) openWindow(id);
  }

  renderDesktop();
  startClock();
  syncUi();
  startWallpaper();

  $("#reboot").addEventListener("click", () => runBoot());

  if (shouldBoot()) {
    runBoot().then(revealDesktop);
  } else {
    $("#boot").hidden = true;
    revealDesktop();
  }
})();
