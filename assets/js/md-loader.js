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

    let html = "";
    if (error) html += authorError(error).outerHTML;
    if (meta.eyebrow) html += '<p class="eyebrow">' + mdInline(meta.eyebrow) + "</p>";
    if (meta.title) html += "<h1>" + mdInline(meta.title) + "</h1>";
    if (meta.lead) html += '<p class="lead">' + mdInline(meta.lead) + "</p>";
    html += md(markdown);
    if (meta.footer !== false) html += '<footer class="page-foot">' + mdInline(meta.footer || "Materi belajar mandiri, tidak dinilai.") + "</footer>";
    main.innerHTML = html;

    main.querySelectorAll("div[data-mdblock]").forEach((ph) => {
      let node;
      try {
        node = builders[Number(ph.dataset.mdblock)]();
      } catch (e) {
        node = authorError(escapeHtml(e.message));
      }
      ph.replaceWith(node);
    });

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
