/*
 * md-loader.js: turns a topic's content.md into an interactive page.
 *
 * Each topic folder has the same small index.html and its own content.md.
 * This script reads content.md, renders the Markdown, builds the special
 * blocks (playground, predict, exercise, boxes, topic list), and then starts
 * playground.js. The block syntax is explained in PANDUAN-MATERI.md.
 *
 * Needs (loaded before this file): marked (Markdown) and js-yaml (YAML).
 */
(function () {
  "use strict";

  // Tell playground.js to wait until the content is on the page.
  window.PYPLAY_MANUAL = true;

  const ASSET_BASE = new URL("../", document.currentScript.src).href; // .../assets/

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(src));
      document.head.append(s);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function md(text) {
    return window.marked.parse(text || "");
  }
  function mdInline(text) {
    return window.marked.parseInline(String(text || ""));
  }
  function el(tag, attrs, html) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v !== undefined && v !== null && v !== "") node.setAttribute(k, v);
    }
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  // Parses: key=value key="value with spaces" key='value'
  function parseAttrs(text) {
    const attrs = {};
    const re = /([a-zA-Z_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/g;
    let m;
    while ((m = re.exec(text || ""))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
    return attrs;
  }

  function authorError(message) {
    // Shown on the page so the lecturer sees formatting mistakes right away.
    return el("div", { class: "author-error" }, "<strong>Kesalahan format materi:</strong> " + message);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }

  /* ------------------------------------------------------------------ */
  /* Front matter (the --- block at the top of content.md)               */
  /* ------------------------------------------------------------------ */

  function splitFrontMatter(text) {
    text = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    const m = text.match(/^---\n([\s\S]*?)\n---\s*(\n|$)/);
    if (!m) return { meta: {}, body: text, error: null };
    try {
      return { meta: window.jsyaml.load(m[1]) || {}, body: text.slice(m[0].length), error: null };
    } catch (e) {
      return { meta: {}, body: text.slice(m[0].length), error: "bagian --- di awal file tidak bisa dibaca (" + e.reason + ")." };
    }
  }

  /* ------------------------------------------------------------------ */
  /* Split a block's inside into fenced code blocks and remaining text   */
  /* ------------------------------------------------------------------ */

  const FENCE_OPEN = /^(\s{0,3})(`{3,}|~{3,})\s*(.*)$/;
  const CODE_LANGS = ["python", "java"];

  function isFenceClose(line, marker) {
    const t = line.trim();
    return t.length >= marker.length && t[0] === marker[0] && /^(`+|~+)$/.test(t);
  }

  function splitFences(lines) {
    const fences = [];
    const rest = [];
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(FENCE_OPEN);
      if (!m) { rest.push(lines[i]); continue; }
      const marker = m[2];
      const info = m[3].trim();
      const body = [];
      i++;
      while (i < lines.length && !isFenceClose(lines[i], marker)) body.push(lines[i++]);
      const [lang, ...words] = info.split(/\s+/);
      fences.push({ lang: (lang || "").toLowerCase(), words: words.map((w) => w.toLowerCase()), info, text: body.join("\n") });
    }
    return { fences, rest: rest.join("\n").trim() };
  }

  /* ------------------------------------------------------------------ */
  /* Block builders                                                      */
  /* ------------------------------------------------------------------ */

  function buildPlayground(code, attrs) {
    const node = el("div", { class: "py-playground", "data-title": attrs.title, "data-stdin": attrs.stdin });
    const ta = document.createElement("textarea");
    ta.textContent = code;
    node.append(ta);
    return node;
  }

  function buildPredict(inner, attrs) {
    const { fences, rest } = splitFences(inner);
    const codeFence = fences.find((f) => CODE_LANGS.includes(f.lang)) || fences[0];
    if (!codeFence) return authorError("blok <code>:::predict</code> belum berisi kode.");
    const node = el("div", { class: "py-predict", "data-title": attrs.title, "data-stdin": attrs.stdin });
    const ta = document.createElement("textarea");
    ta.textContent = codeFence.text;
    node.append(ta);
    if (rest) node.append(el("div", { class: "explain" }, md(rest)));
    return node;
  }

  function normalizeTests(raw, where) {
    const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.tests) ? raw.tests : null;
    if (!list) throw new Error("isi blok tests harus berupa daftar (setiap uji diawali tanda -) di " + where + ".");
    return list.map((t, i) => {
      if (!t || typeof t !== "object" || !("output" in t))
        throw new Error("uji ke-" + (i + 1) + " di " + where + " belum punya output.");
      const s = (v) => (v === undefined || v === null ? "" : String(v)).replace(/\n$/, "");
      const test = { input: s(t.input), output: s(t.output) };
      if (t.hidden) test.hidden = true;
      if (t.label) test.label = String(t.label);
      return test;
    });
  }

  function buildExercise(inner, attrs, index) {
    const where = "latihan \"" + (attrs.title || attrs.id || "ke-" + (index + 1)) + "\"";
    const { fences, rest } = splitFences(inner);
    const starter = fences.find((f) => CODE_LANGS.includes(f.lang) && (f.words.includes("starter") || f.words.length === 0));
    const testsFence = fences.find((f) => f.lang === "tests");
    const hints = fences.filter((f) => f.lang === "hint" || f.lang === "petunjuk");
    const solution = fences.find((f) => f.lang === "solution" || f.lang === "jawaban" || (CODE_LANGS.includes(f.lang) && f.words.includes("solution")));

    let tests = [];
    try {
      if (!testsFence) throw new Error("blok <code>tests</code> belum ada di " + where + ".");
      tests = normalizeTests(window.jsyaml.load(testsFence.text), where);
    } catch (e) {
      return authorError(escapeHtml(e.reason ? "blok tests di " + where + " tidak bisa dibaca (" + e.reason + ")." : e.message).replace(/&lt;(\/?)code&gt;/g, "<$1code>"));
    }

    const require = (attrs.require || "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .map((k) => ({ pattern: "\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", message: "Gunakan " + k + " dalam jawabanmu." }));

    const id = attrs.id || "latihan-" + (index + 1);
    const node = el("div", { class: "py-exercise", id, "data-title": attrs.title });
    node.append(el("div", { class: "prompt" }, md(rest)));
    const ta = document.createElement("textarea");
    ta.textContent = starter ? starter.text : "";
    node.append(ta);
    const spec = document.createElement("script");
    spec.type = "application/json";
    spec.textContent = JSON.stringify({ require, tests });
    node.append(spec);
    hints.forEach((h, i) => {
      const d = el("details");
      d.append(el("summary", {}, hints.length > 1 ? "Petunjuk " + (i + 1) : "Petunjuk"));
      d.append(el("div", {}, md(h.text)));
      node.append(d);
    });
    if (solution) {
      const d = el("details");
      d.append(el("summary", {}, "Lihat jawaban"));
      const pre = document.createElement("pre");
      pre.textContent = solution.text;
      d.append(pre);
      node.append(d);
    }
    return node;
  }

  function buildBox(type, inner, attrs) {
    const node = el("div", { class: "box " + type });
    node.innerHTML = (attrs.title ? "<strong>" + mdInline(attrs.title) + "</strong>" : "") + md(inner.join("\n"));
    return node;
  }

  function buildTopics(inner) {
    let list;
    try {
      list = window.jsyaml.load(inner.join("\n")) || [];
      if (!Array.isArray(list)) throw new Error("isi :::topics harus berupa daftar.");
    } catch (e) {
      return authorError("daftar topik tidak bisa dibaca (" + escapeHtml(e.reason || e.message) + ").");
    }
    const ul = el("ul", { class: "topic-list" });
    list.forEach((t) => {
      if (t.folder) {
        const href = String(t.folder).replace(/\/?$/, "/");
        ul.append(el("li", {}, '<a href="' + escapeHtml(href) + '"><span class="t-num">' + escapeHtml(t.label || "Topik") +
          '</span><span class="t-name">' + mdInline(t.title || t.folder) + "</span>" + mdInline(t.desc || "") + "</a>"));
      } else {
        ul.append(el("li", { class: "soon" }, '<span class="t-num">' + escapeHtml(t.label || "Segera") +
          '</span><span class="t-name">' + mdInline(t.title || "") + "</span>" + mdInline(t.desc || "")));
      }
    });
    return ul;
  }


  /* ------------------------------------------------------------------ */
  /* Course map (home page) and the course context of topic pages        */
  /* ------------------------------------------------------------------ */

  const ROOT_URL = new URL("../", ASSET_BASE).href; // site root (the home page folder)
  const pathKey = (pathname) => "pyplay:" + pathname.replace(/index\.html$/, "");
  const readJSON = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; } catch (e) { return fallback; }
  };
  const writeJSON = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  };

  function parseCourse(inner) {
    const list = window.jsyaml.load(inner) || [];
    if (!Array.isArray(list)) throw new Error("isi :::course harus berupa daftar modul.");
    return list.map((m, i) => ({
      module: String(m.module || "Modul " + (i + 1)),
      number: i + 1,
      tasks: Array.isArray(m.tasks) ? m.tasks.map(String) : m.tasks ? [String(m.tasks)] : [],
      sessions: (Array.isArray(m.sessions) ? m.sessions : []).map((s) => ({
        no: s.no,
        title: String(s.title || ""),
        live: String(s.mode || "").toLowerCase().startsWith("sinkron") || s.live === true,
        folder: s.folder ? String(s.folder).replace(/\/?$/, "/") : null,
        module: String(m.module || ""),
        moduleNo: i + 1,
      })),
    }));
  }

  // Exercises on a topic page and how many of them this browser has finished.
  async function topicProgress(folder) {
    const url = new URL(folder, location.href);
    try {
      const text = await (await fetch(new URL("content.md", url), { cache: "no-cache" })).text();
      const ids = [];
      let n = 0;
      text.split("\n").forEach((line) => {
        const m = line.match(/^:::\s*(exercise|latihan)\b(.*)$/i);
        if (m) { n++; ids.push(parseAttrs(m[2]).id || "latihan-" + n); }
      });
      const saved = readJSON(pathKey(url.pathname), {});
      return { total: ids.length, done: ids.filter((id) => saved[id] && saved[id].done).length };
    } catch (e) {
      return { total: 0, done: 0 };
    }
  }

  function buildCourse(inner) {
    let modules;
    try {
      modules = parseCourse(inner.join("\n"));
    } catch (e) {
      return authorError("peta materi tidak bisa dibaca (" + escapeHtml(e.reason || e.message) + ").");
    }
    const wrap = el("section", { class: "course", "aria-label": "Peta materi" });
    const last = readJSON("pyplay:last", null);
    const open = modules.flatMap((m) => m.sessions).filter((s) => s.folder);

    // Where to continue: the topic opened last, or the first open topic.
    const target = (last && open.find((s) => new URL(s.folder, location.href).pathname === last.path)) || open[0];
    if (target) {
      const resume = el("div", { class: "resume" });
      resume.innerHTML =
        '<div class="resume-text"><p class="resume-kicker">' + (last && target ? "Terakhir kamu buka" : "Mulai dari sini") + "</p>" +
        '<p class="resume-title">Sesi ' + escapeHtml(String(target.no)) + ": " + mdInline(target.title) + "</p>" +
        '<p class="resume-meta" data-progress-for="' + escapeHtml(target.folder) + '"></p></div>' +
        '<a class="resume-btn" href="' + escapeHtml(target.folder) + '">' + (last ? "Lanjutkan belajar" : "Mulai belajar") + "</a>";
      wrap.append(resume);
    }

    modules.forEach((m) => {
      const mod = el("section", { class: "module" });
      const head = el("div", { class: "module-head" });
      head.innerHTML = '<span class="module-no">Modul ' + m.number + "</span>" +
        '<h2 class="module-name">' + mdInline(m.module) + "</h2>";
      mod.append(head);
      const track = el("ol", { class: "track", style: "--n:" + (m.sessions.length + (m.tasks.length ? 1 : 0)) });
      m.sessions.forEach((s) => {
        const li = el("li", { class: "stop" + (s.folder ? " is-open" : " is-soon") + (s.live ? " is-live" : "") });
        const mode = s.live ? '<span class="stop-mode live">Pertemuan live</span>' : '<span class="stop-mode">Mandiri</span>';
        const body = '<span class="stop-no" aria-hidden="true">' + escapeHtml(String(s.no)) + "</span>" +
          '<span class="stop-card"><span class="sr-only">Sesi ' + escapeHtml(String(s.no)) + ": </span>" +
          '<span class="stop-title">' + mdInline(s.title) + "</span>" + mode +
          (s.folder ? '<span class="stop-progress" data-progress-for="' + escapeHtml(s.folder) + '"></span>' : '<span class="stop-soon">Segera hadir</span>') +
          "</span>";
        li.innerHTML = s.folder ? '<a href="' + escapeHtml(s.folder) + '">' + body + "</a>" : '<div>' + body + "</div>";
        track.append(li);
      });
      if (m.tasks.length) {
        const li = el("li", { class: "stop is-task" });
        li.innerHTML = '<div><span class="stop-no" aria-hidden="true">✎</span><span class="stop-card"><span class="stop-session">Tugas</span>' +
          '<span class="stop-title">' + m.tasks.map(escapeHtml).join(", ") + "</span><span class=\"stop-mode\">Dikumpulkan di Moodle</span></span></div>";
        track.append(li);
      }
      mod.append(track);
      wrap.append(mod);
    });

    // Start the whole course over: clear every saved exercise, goal and the "continue" card.
    const reset = el("div", { class: "course-reset" });
    reset.innerHTML = '<button type="button" class="reset-link">Hapus semua progres</button>' +
      '<span class="reset-confirm" hidden><span class="reset-q">Semua latihan yang sudah selesai dan kode yang tersimpan di semua topik akan dihapus dari browser ini.</span>' +
      '<button type="button" class="pg-btn reset-yes">Ya, hapus semua</button><button type="button" class="pg-btn reset-no">Batal</button></span>';
    const ask = reset.querySelector(".reset-link");
    const box = reset.querySelector(".reset-confirm");
    ask.addEventListener("click", () => { ask.hidden = true; box.hidden = false; box.querySelector(".reset-no").focus(); });
    box.querySelector(".reset-no").addEventListener("click", () => { box.hidden = true; ask.hidden = false; ask.focus(); });
    box.querySelector(".reset-yes").addEventListener("click", () => {
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith("pyplay:") && k !== "pyplay:toc-collapsed")
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) { /* storage unavailable */ }
      location.reload();
    });
    wrap.append(reset);

    // Fill in progress once the counts are known.
    const folders = [...new Set(open.map((s) => s.folder))];
    folders.forEach(async (folder) => {
      const p = await topicProgress(folder);
      wrap.querySelectorAll('[data-progress-for="' + folder + '"]').forEach((node) => {
        if (!p.total) return;
        const finished = p.done === p.total;
        node.innerHTML = '<span class="dots" aria-hidden="true">' +
          Array.from({ length: p.total }, (_, i) => '<i class="' + (i < p.done ? "on" : "") + '"></i>').join("") + "</span>" +
          (finished ? "Semua latihan selesai" : p.done + " dari " + p.total + " latihan selesai");
        const stop = node.closest(".stop");
        if (stop) stop.classList.toggle("is-done", finished);
      });
    });
    return wrap;
  }

  // Topic pages read the course map on the home page to know their session
  // number and the previous and next topics.
  async function courseContext() {
    try {
      const text = await (await fetch(new URL("content.md", ROOT_URL), { cache: "no-cache" })).text();
      const m = text.match(/^:::\s*course[^\n]*\n([\s\S]*?)^:::\s*$/m);
      if (!m) return null;
      const sessions = parseCourse(m[1]).flatMap((mod) => mod.sessions);
      const here = new URL(".", location.href).href;
      const idx = sessions.findIndex((s) => s.folder && new URL(s.folder, ROOT_URL).href === here);
      if (idx < 0) return null;
      const after = sessions.slice(idx + 1);
      const before = sessions.slice(0, idx).reverse();
      return {
        session: sessions[idx],
        prev: before.find((s) => s.folder) || null,
        next: after.find((s) => s.folder) || after[0] || null,
      };
    } catch (e) {
      return null;
    }
  }

  function buildPager(ctx) {
    const nav = el("nav", { class: "pager", "aria-label": "Topik sebelum dan sesudah" });
    const card = (s, dir) => {
      if (!s) return el("span", { class: "pager-gap" });
      const label = dir === "prev" ? "Sebelumnya" : "Berikutnya";
      const inner = '<span class="pager-dir">' + label + "</span>" +
        '<span class="pager-title">Sesi ' + escapeHtml(String(s.no)) + ": " + mdInline(s.title) + "</span>" +
        (s.folder ? "" : '<span class="pager-soon">Segera hadir</span>');
      return s.folder
        ? el("a", { class: "pager-card " + dir, href: new URL(s.folder, ROOT_URL).href }, inner)
        : el("div", { class: "pager-card " + dir + " is-soon" }, inner);
    };
    nav.append(card(ctx.prev, "prev"), card(ctx.next, "next"));
    return nav;
  }

  // Learning goals become a checklist the student can tick (remembered).
  function enhanceGoals(box) {
    const key = pathKey(location.pathname) + ":goals";
    const saved = readJSON(key, {});
    box.querySelectorAll("li").forEach((li, i) => {
      const id = "goal-" + i;
      const cb = el("input", { type: "checkbox", id: pathKey(location.pathname) + id, class: "goal-check" });
      cb.checked = !!saved[id];
      cb.addEventListener("change", () => { saved[id] = cb.checked; writeJSON(key, saved); });
      const label = el("label", { for: cb.id });
      while (li.firstChild) label.append(li.firstChild);
      li.append(cb, label);
    });
    const note = el("p", { class: "goals-note" }, "Centang setiap target saat kamu sudah yakin bisa melakukannya.");
    box.append(note);
  }

  // "How to use this page" opens on the first visit only; later it stays folded.
  function foldHowto(box) {
    const d = el("details", { class: box.className });
    const strong = box.querySelector(":scope > strong");
    const summary = el("summary", {}, strong ? strong.innerHTML : "Cara memakai halaman ini");
    if (strong) strong.remove();
    d.append(summary);
    while (box.firstChild) d.append(box.firstChild);
    const seen = readJSON("pyplay:howto-seen", false);
    d.open = !seen;
    writeJSON("pyplay:howto-seen", true);
    box.replaceWith(d);
  }

  const BOX_TYPES = ["goals", "tip", "howto", "note"];

  /* ------------------------------------------------------------------ */
  /* Find the special blocks in the Markdown and replace them with       */
  /* placeholders; the rest is ordinary Markdown.                        */
  /* ------------------------------------------------------------------ */

  function extractBlocks(body) {
    const lines = body.split("\n");
    const out = [];
    const builders = [];
    let exerciseCount = 0;
    const placeholder = (fn) => {
      builders.push(fn);
      out.push("", '<div data-mdblock="' + (builders.length - 1) + '"></div>', "");
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // ::: containers
      const c = line.match(/^:::\s*([a-zA-Z-]+)(.*)$/);
      if (c) {
        const type = c[1].toLowerCase();
        const attrs = parseAttrs(c[2]);
        const inner = [];
        let fence = null;
        i++;
        for (; i < lines.length; i++) {
          const l = lines[i];
          if (fence) {
            if (isFenceClose(l, fence)) fence = null;
          } else {
            const fm = l.match(FENCE_OPEN);
            if (fm) fence = fm[2];
            else if (/^:::\s*$/.test(l)) break;
          }
          inner.push(l);
        }
        if (type === "exercise" || type === "latihan") {
          const idx = exerciseCount++;
          placeholder(() => buildExercise(inner, attrs, idx));
        } else if (type === "predict" || type === "tebak") {
          placeholder(() => buildPredict(inner, attrs));
        } else if (type === "topics") {
          placeholder(() => buildTopics(inner));
        } else if (type === "course") {
          placeholder(() => buildCourse(inner));
        } else if (type === "progress") {
          placeholder(() => el("div", { class: "practice-progress" }));
        } else {
          const boxType = BOX_TYPES.includes(type) ? type : "note";
          placeholder(() => buildBox(boxType, inner, attrs));
        }
        continue;
      }

      // ```python playground ...``` and ```python predict ...``` fences
      const f = line.match(FENCE_OPEN);
      if (f) {
        const marker = f[2];
        const info = f[3].trim();
        const words = info.split(/\s+/);
        const body = [];
        let j = i + 1;
        while (j < lines.length && !isFenceClose(lines[j], marker)) body.push(lines[j++]);
        const kind = (words[1] || "").toLowerCase();
        const fenceLang = words[0].toLowerCase();
        if (CODE_LANGS.includes(fenceLang) && (kind === "playground" || kind === "coba" || kind === "predict" || kind === "tebak")) {
          const attrs = parseAttrs(info);
          const code = body.join("\n");
          if (kind === "playground" || kind === "coba") placeholder(() => buildPlayground(code, attrs));
          else placeholder(() => buildPredict(["```" + fenceLang, code, "```"], attrs));
        } else {
          out.push(line, ...body, j < lines.length ? lines[j] : marker);
        }
        i = j;
        continue;
      }

      out.push(line);
    }
    return { markdown: out.join("\n"), builders };
  }

  /* ------------------------------------------------------------------ */
  /* Render the page                                                     */
  /* ------------------------------------------------------------------ */

  async function render() {
    const main = document.querySelector("main");
    const src = (main && main.dataset.src) || "content.md";

    if (!window.marked || !window.jsyaml) {
      main.innerHTML = '<div class="author-error"><strong>Materi gagal dimuat.</strong> Periksa koneksi internet, lalu muat ulang halaman.</div>';
      return;
    }

    let text;
    try {
      const res = await fetch(src, { cache: "no-cache" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      text = await res.text();
    } catch (e) {
      const local = location.protocol === "file:";
      main.innerHTML = '<div class="author-error"><strong>File materi (' + escapeHtml(src) + ") tidak bisa dibuka.</strong> " +
        (local ? "Halaman dibuka langsung dari folder. Jalankan lewat server lokal (misalnya Live Server di VS Code)." :
          "Pastikan file " + escapeHtml(src) + " ada di folder yang sama dengan index.html. (" + escapeHtml(e.message) + ")") + "</div>";
      return;
    }

    const { meta, body, error } = splitFrontMatter(text);
    const { markdown, builders } = extractBlocks(body);

    const isTopic = !/^:::\s*course\b/m.test(body);
    const ctx = isTopic ? await courseContext() : null;
    document.body.classList.add(isTopic ? "page-topic" : "page-home");
    if (!isTopic) document.body.dataset.toc = "off";

    let html = "";
    if (error) html += authorError(error).outerHTML;
    html += '<header class="page-head">';
    if (ctx) {
      html += '<p class="session-tag"><span class="st-no">Sesi ' + escapeHtml(String(ctx.session.no)) + "</span>" +
        "Modul " + ctx.session.moduleNo + ": " + mdInline(ctx.session.module) +
        (ctx.session.live ? '<span class="st-live">Pertemuan live</span>' : "") + "</p>";
    } else if (meta.eyebrow) {
      html += '<p class="eyebrow">' + mdInline(meta.eyebrow) + "</p>";
    }
    if (meta.title) html += '<h1><span class="hl">' + mdInline(meta.title) + "</span></h1>";
    if (meta.lead) html += '<p class="lead">' + mdInline(meta.lead) + "</p>";
    html += "</header>";
    html += md(markdown);
    html += '<div data-pager=""></div>';
    if (meta.footer !== false) html += '<footer class="page-foot">' + mdInline(meta.footer || "Materi belajar mandiri, tidak dinilai.") + "</footer>";
    main.innerHTML = html;

    const pagerSlot = main.querySelector("[data-pager]");
    if (ctx) pagerSlot.replaceWith(buildPager(ctx));
    else pagerSlot.remove();

    if (isTopic) {
      // Slim bar on top: back to the course map, page title, and Java status.
      const plain = (meta.title ? String(meta.title) : "").replace(/`/g, "");
      const bar = el("div", { class: "topbar" });
      bar.innerHTML = '<a class="tb-home" href="' + ROOT_URL + '">Peta materi</a>' +
        '<span class="tb-title">' + escapeHtml(plain) + "</span>" +
        '<span class="tb-status" aria-live="polite"></span>';
      document.body.prepend(bar);
      writeJSON("pyplay:last", { path: new URL(".", location.href).pathname, title: plain });
    }

    main.querySelectorAll("div[data-mdblock]").forEach((ph) => {
      let node;
      try {
        node = builders[Number(ph.dataset.mdblock)]();
      } catch (e) {
        node = authorError(escapeHtml(e.message));
      }
      ph.replaceWith(node);
    });

    main.querySelectorAll(".box.goals").forEach(enhanceGoals);
    main.querySelectorAll(".box.howto").forEach(foldHowto);
    main.querySelectorAll("table").forEach((t) => t.classList.add("simple"));
    main.querySelectorAll(":scope > pre").forEach((p) => p.classList.add("code"));

    // Progress bar before the first exercise, unless the author placed one
    // (:::progress) or turned it off (progress: false).
    const exercisesOnPage = main.querySelectorAll(".py-exercise");
    if (meta.progress !== false && exercisesOnPage.length >= 2 && !main.querySelector(".practice-progress")) {
      exercisesOnPage[0].before(el("div", { class: "practice-progress" }));
    }

    const plainTitle = (meta.title ? String(meta.title) : "Materi").replace(/`/g, "");
    document.title = meta.course ? plainTitle + " — " + meta.course : plainTitle;

    // Extra scripts: the Java runner for `language: java`, plus any listed
    // under `scripts:` in the front matter (paths relative to content.md).
    const extra = [];
    if (String(meta.language || "python").toLowerCase() === "java") {
      if (meta.java_version) window.PYPLAY_JAVA_VERSION = Number(meta.java_version);
      extra.push(ASSET_BASE + "js/java-runner.js");
      extra.push("https://cdn.jsdelivr.net/npm/codemirror@5.65.21/mode/clike/clike.js");
      // Typing help: closing brackets, bracket matching, suggestions, templates (sout + Tab).
      extra.push("https://cdn.jsdelivr.net/npm/codemirror@5.65.21/addon/edit/closebrackets.js");
      extra.push("https://cdn.jsdelivr.net/npm/codemirror@5.65.21/addon/edit/matchbrackets.js");
      extra.push("https://cdn.jsdelivr.net/npm/codemirror@5.65.21/addon/hint/show-hint.js");
      extra.push(ASSET_BASE + "js/java-assist.js");
    }
    (Array.isArray(meta.scripts) ? meta.scripts : meta.scripts ? [meta.scripts] : []).forEach((s) => extra.push(String(s)));
    for (const src of extra) {
      try {
        await loadScript(src);
      } catch (e) {
        main.prepend(authorError("skrip tambahan tidak bisa dimuat: " + escapeHtml(src)));
      }
    }

    window.PYPLAY_CONTENT_READY = true;
    if (window.PyPlay) window.PyPlay.boot();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
