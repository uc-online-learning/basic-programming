/*
 * playground.js — interactive Python blocks for course pages.
 *
 * Components (write them in plain HTML, see README.md):
 *   <div class="py-playground">  editable, runnable example
 *   <div class="py-predict">     "guess the output first, then run"
 *   <div class="py-exercise">    exercise with automatic checks (ungraded)
 *
 * Python runs in the student's browser with Pyodide, inside a Web Worker.
 */
(function () {
  "use strict";

  const SCRIPT_URL = document.currentScript.src;
  const ASSET_BASE = new URL(".", SCRIPT_URL).href;
  const PYODIDE_BASE = window.PYODIDE_BASE || "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
  const TIMEOUT_MS = window.PY_TIMEOUT_MS || 5000;
  const STORAGE_KEY = "pyplay:" + location.pathname.replace(/index\.html$/, "");

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      }
    }
    (children || []).forEach((c) => c && node.append(c));
    return node;
  }

  // Remove common indentation and blank first/last lines, so code can be
  // written indented inside the HTML.
  function dedent(text) {
    const lines = text.replace(/\r\n/g, "\n").replace(/\t/g, "    ").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join("\n");
  }

  function normalizeOutput(text) {
    return (text || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .replace(/\n+$/, "");
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {
      /* storage unavailable: progress is just not remembered */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Friendly error hints (Bahasa Indonesia)                             */
  /* ------------------------------------------------------------------ */

  // Language of the page: "python" (default) or "java" (set by java-runner.js).
  function lang() {
    return window.PYPLAY_LANG || "python";
  }
  function langLabel() {
    return lang() === "java" ? "Java" : "Python";
  }

  function hintFor(error, code) {
    if (!error) return "";
    if (runner && runner.hintFor) return runner.hintFor(error, code);
    code = code || "";
    const [type, ...rest] = error.split("|");
    const m = rest.join("|");
    if (type === "Timeout")
      return "Program dihentikan karena berjalan lebih dari " + TIMEOUT_MS / 1000 +
        " detik. Kemungkinan ada perulangan yang tidak pernah berhenti (infinite loop). Periksa kondisi perulanganmu.";
    if (type === "OutputLimit")
      return "Output terlalu panjang, jadi program dihentikan. Kemungkinan ada perulangan yang mencetak tanpa henti.";
    if (type === "IndentationError" || type === "TabError")
      return "Periksa indentasi (spasi di awal baris). Baris di dalam blok for/if harus menjorok ke dalam dengan jumlah spasi yang sama, biasanya 4 spasi.";
    if (type === "SyntaxError") {
      if (/=>|=</.test(code)) return "Operator perbandingan ditulis >= dan <= (tanda sama dengan di belakang), bukan => atau =<.";
      if (/Maybe you meant '=='/.test(m)) return "Untuk membandingkan, gunakan dua tanda sama dengan (==). Satu tanda (=) dipakai untuk menyimpan nilai ke variabel.";
      if (/expected ':'/.test(m)) return "Sepertinya ada titik dua (:) yang terlupa di akhir baris for, if, else, atau def.";
      if (/never closed|unterminated|EOL|EOF/.test(m)) return "Ada tanda kurung atau tanda kutip yang belum ditutup.";
      return "Ada penulisan yang tidak sesuai aturan Python. Periksa titik dua, tanda kurung, dan tanda kutip di sekitar baris yang ditunjuk.";
    }
    if (type === "NameError")
      return "Ada nama variabel atau fungsi yang belum dibuat, atau salah ketik. Ingat: Python membedakan huruf besar dan kecil (Total berbeda dengan total).";
    if (type === "TypeError") {
      if (/not supported between instances of 'str' and '(int|float)'|not supported between instances of '(int|float)' and 'str'/.test(m))
        return "Kamu membandingkan teks (str) dengan angka. Hasil input() selalu berupa teks, jadi ubah dulu dengan int(...) atau float(...).";
      if (/interpreted as an integer/.test(m)) return "range() hanya menerima bilangan bulat. Jika nilainya dari input(), ubah dulu dengan int(...).";
      if (/concatenate|unsupported operand|must be str/.test(m))
        return "Kamu mencampur teks (str) dan angka (int/float). Ubah input menjadi angka dengan int(...), atau gunakan f-string untuk menggabungkan teks dan angka.";
      return "Ada operasi yang dipakai pada tipe data yang tidak cocok. Periksa tipe setiap variabel.";
    }
    if (type === "ValueError" && /invalid literal for int/.test(m))
      return "int() hanya bisa mengubah teks yang berisi bilangan bulat. Periksa isi kotak Input.";
    if (type === "EOFError")
      return "Program memanggil input() lebih banyak daripada jumlah baris di kotak Input. Tambahkan baris input, satu baris untuk setiap input().";
    if (type === "ZeroDivisionError") return "Ada pembagian dengan nol.";
    if (type === "IndexError") return "Indeks yang diakses berada di luar panjang list atau string. Ingat, indeks dimulai dari 0.";
    if (type === "LoadError") return "Python gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.";
    return "";
  }

  /* ------------------------------------------------------------------ */
  /* Python runner (one shared worker, runs queued one at a time)        */
  /* ------------------------------------------------------------------ */

  const statusPill = el("div", { class: "py-status loading", role: "status", text: "Memuat…" });

  function setStatus(kind, text) {
    statusPill.className = "py-status " + kind + (statusPill.parentNode && statusPill.parentNode.classList.contains("tb-status") ? " in-bar" : "");
    statusPill.textContent = text;
  }

  class Runner {
    constructor() {
      this.seq = 0;
      this.queue = Promise.resolve();
      this.firstLoad = true;
      this.start();
    }

    start() {
      this.loadFailed = false;
      this.worker = new Worker(ASSET_BASE + "py-worker.js", { type: "module" });
      this.listeners = new Map();
      this.ready = new Promise((resolve) => {
        this.worker.addEventListener("message", (e) => {
          const msg = e.data;
          if (msg.type === "ready") {
            setStatus("ready", "Python " + msg.pyVersion + " siap");
            this.firstLoad = false;
            resolve(true);
          } else if (msg.type === "load-error") {
            this.loadFailed = true;
            console.error("Pyodide failed to load:", msg.message);
            setStatus("error", "Python gagal dimuat");
            resolve(false);
          } else if (this.listeners.has(msg.id)) {
            this.listeners.get(msg.id)(msg);
          }
        });
      });
      if (!this.firstLoad) setStatus("loading", "Menyiapkan ulang Python…");
      this.worker.postMessage({ type: "init", base: PYODIDE_BASE });
    }

    run(code, stdin, opts) {
      const job = this.queue.then(() => this._run(code, stdin, opts || {}));
      this.queue = job.catch(() => {});
      return job;
    }

    async _run(code, stdin, opts) {
      const ok = await this.ready;
      if (!ok) return { stdout: "", stderr: "", error: "LoadError|" };
      const id = ++this.seq;
      const result = { stdout: "", stderr: "", error: null };
      return new Promise((resolve) => {
        const finish = () => {
          clearTimeout(timer);
          this.listeners.delete(id);
          resolve(result);
        };
        const timer = setTimeout(() => {
          this.worker.terminate();
          result.error = "Timeout|";
          finish();
          this.start(); // fresh Python for the next run
        }, TIMEOUT_MS);
        this.listeners.set(id, (msg) => {
          if (msg.type === "out") {
            result[msg.stream] += msg.text;
            if (opts.onOutput) opts.onOutput(msg.stream, msg.text);
          } else if (msg.type === "done") {
            result.error = msg.error;
            finish();
          }
        });
        this.worker.postMessage({ type: "run", id, code, stdin, echo: !!opts.echo });
      });
    }
  }

  let runner = null;
  function getRunner() {
    if (!runner) runner = window.PYPLAY_RUNNER_FACTORY ? window.PYPLAY_RUNNER_FACTORY(setStatus) : new Runner();
    return runner;
  }

  /* ------------------------------------------------------------------ */
  /* Keep editors measured correctly                                     */
  /* CodeMirror measures the line-number column when it is created. If   */
  /* the page is still hidden at that moment (for example inside a       */
  /* Moodle iframe in a collapsed section or tab), the column is         */
  /* measured as zero and the numbers overlap the code. Re-measure when  */
  /* the editor becomes visible, changes width, or fonts finish loading. */
  /* ------------------------------------------------------------------ */

  const editorsToRefresh = new Set();
  let refreshQueued = false;
  function queueRefresh(cm) {
    editorsToRefresh.add(cm);
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {
      refreshQueued = false;
      editorsToRefresh.forEach((c) => c.refresh());
      editorsToRefresh.clear();
    });
  }
  const allEditors = [];
  const resizeObserver = window.ResizeObserver
    ? new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const width = Math.round(entry.contentRect.width);
          const item = entry.target.__pgEditor;
          if (item && width > 0 && width !== item.width) {
            item.width = width;
            queueRefresh(item.cm);
          }
        });
      })
    : null;
  const visibilityObserver = window.IntersectionObserver
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.__pgEditor) queueRefresh(entry.target.__pgEditor.cm);
        });
      })
    : null;
  function refreshAll() {
    allEditors.forEach((cm) => queueRefresh(cm));
  }
  window.addEventListener("load", refreshAll);
  window.addEventListener("resize", refreshAll);
  window.addEventListener("pageshow", refreshAll);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshAll);

  function watchLayout(wrap, cm) {
    allEditors.push(cm);
    wrap.__pgEditor = { cm, width: 0 };
    if (resizeObserver) resizeObserver.observe(wrap);
    if (visibilityObserver) visibilityObserver.observe(wrap);
  }

  /* ------------------------------------------------------------------ */
  /* Code editor (CodeMirror 5 if available, plain textarea otherwise)   */
  /* ------------------------------------------------------------------ */

  function makeEditor(container, code, options) {
    const readOnly = !!(options && options.readOnly);
    const onRun = options && options.onRun;
    const onChange = options && options.onChange;
    const wrap = el("div", { class: "pg-editor" });
    container.append(wrap);

    const assist = window.PYPLAY_ASSIST;
    if (window.CodeMirror) {
      const cm = window.CodeMirror(wrap, {
        value: code,
        mode: lang() === "java" ? "text/x-java" : "python",
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        readOnly: readOnly ? "nocursor" : false,
        viewportMargin: Infinity,
        // Typing help (addons loaded for Java pages): { + Enter puts } on its own line.
        autoCloseBrackets: readOnly ? false : { pairs: "()[]{}''\"\"", explode: "[]{}" },
        matchBrackets: true,
        extraKeys: {
          Tab: (c) => {
            if (c.somethingSelected()) return c.indentSelection("add");
            if (assist && assist.expand(c)) return; // sout + Tab, fori + Tab, ...
            c.replaceSelection("    ", "end");
          },
          "Ctrl-Space": (c) => assist && assist.show(c),
          "Shift-Tab": (c) => c.indentSelection("subtract"),
          "Ctrl-Enter": () => onRun && onRun(),
          "Cmd-Enter": () => onRun && onRun(),
        },
      });
      if (onChange) cm.on("change", () => onChange(cm.getValue()));
      if (assist && !readOnly) assist.attach(cm);
      watchLayout(wrap, cm);
      return { getValue: () => cm.getValue(), setValue: (v) => cm.setValue(v), refresh: () => cm.refresh() };
    }

    const ta = el("textarea", { class: "pg-plain", spellcheck: "false", rows: "1" });
    ta.value = code;
    ta.readOnly = readOnly;
    const resize = () => {
      ta.style.height = "auto";
      ta.style.height = ta.scrollHeight + 4 + "px";
    };
    ta.addEventListener("input", () => {
      resize();
      if (onChange) onChange(ta.value);
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !readOnly) {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.setRangeText("    ", s, ta.selectionEnd, "end");
        resize();
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (onRun) onRun();
      }
    });
    wrap.append(ta);
    requestAnimationFrame(resize);
    return { getValue: () => ta.value, setValue: (v) => { ta.value = v; resize(); }, refresh: resize };
  }

  /* ------------------------------------------------------------------ */
  /* Shared UI pieces                                                    */
  /* ------------------------------------------------------------------ */

  function button(label, cls, onclick, title) {
    return el("button", { type: "button", class: "pg-btn " + (cls || ""), onclick, title }, [document.createTextNode(label)]);
  }

  function outputPanel() {
    const pre = el("pre", { class: "pg-out-text" });
    const hint = el("div", { class: "pg-hint", hidden: true });
    const panel = el("div", { class: "pg-out", hidden: true }, [el("div", { class: "pg-label", text: "Output" }), pre, hint]);
    return {
      panel,
      clear() {
        panel.hidden = false;
        pre.textContent = "";
        pre.classList.remove("empty");
        hint.hidden = true;
      },
      append(stream, text) {
        const sofar = pre.textContent;
        if (stream === "stderr" && sofar && !sofar.endsWith("\n")) text = "\n" + text;
        const span = el("span", { class: stream === "stderr" ? "err" : "" });
        span.textContent = text;
        pre.append(span);
      },
      start() {},
      requestInput() {},
      setRunning() {},
      finish(result, code) {
        if (!result.stdout && !result.stderr && !result.error) {
          pre.textContent = "(program selesai tanpa output)";
          pre.classList.add("empty");
        }
        const h = hintFor(result.error, code);
        if (result.error && result.error.startsWith("Timeout")) pre.append(el("span", { class: "err", text: (pre.textContent && !pre.textContent.endsWith("\n") ? "\n" : "") + "[Dihentikan: melewati batas waktu]" }));
        hint.hidden = !h;
        hint.textContent = h ? "Petunjuk: " + h : "";
      },
    };
  }

  /* ------------------------------------------------------------------ */
  /* IDE-style terminal for Java (looks like IntelliJ's Run window)      */
  /* ------------------------------------------------------------------ */

  function terminalPanel() {
    const body = el("pre", { class: "term-body", tabindex: "-1" });
    const name = el("span", { class: "term-name", text: "Main" });
    const state = el("span", { class: "term-state" });
    const stopBtn = el("button", { type: "button", class: "term-stop", title: "Hentikan program", hidden: true }, [document.createTextNode("■ Stop")]);
    const head = el("div", { class: "term-head" }, [el("span", { class: "term-tab", text: "Run" }), name, state, stopBtn]);
    const hint = el("div", { class: "pg-hint", hidden: true });
    const panel = el("div", { class: "pg-term-wrap", hidden: true }, [el("div", { class: "pg-term" }, [head, body]), hint]);
    let style = "";
    let input = null;
    let onStop = null;

    const scroll = () => { body.scrollTop = body.scrollHeight; };
    const add = (text, cls) => {
      if (!text) return;
      const span = el("span", { class: cls || null });
      span.textContent = text;
      if (input) input.before(span);
      else body.append(span);
    };
    const endsWithNewline = () => {
      const t = body.textContent;
      return !t || t.endsWith("\n");
    };
    // Renders text with the colour codes the Java runner adds (31 red, 32 green, 0 reset).
    const addAnsi = (text) => {
      const parts = text.split(/\x1b\[(\d+)m/);
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 1) {
          const code = parts[i];
          style = code === "31" ? "err" : code === "32" ? "in" : "";
        } else add(parts[i], style);
      }
    };
    const removeInput = () => {
      if (input) {
        input.remove();
        input = null;
      }
    };
    stopBtn.addEventListener("click", () => onStop && onStop());
    body.addEventListener("click", () => { if (input) input.focus(); });

    return {
      panel,
      clear() {
        panel.hidden = false;
        body.textContent = "";
        style = "";
        input = null;
        hint.hidden = true;
        state.textContent = "";
      },
      start(info) {
        name.textContent = info.className;
        add("java " + info.className + "\n", "cmd");
      },
      append(stream, text) {
        if (stream === "stderr") {
          if (!endsWithNewline()) add("\n");
          add(text.replace(/\n?$/, "\n"), "err");
        } else addAnsi(text);
        scroll();
      },
      setRunning(running, stopHandler) {
        onStop = stopHandler || null;
        stopBtn.hidden = !running || !stopHandler;
        state.textContent = running ? "berjalan…" : "";
      },
      requestInput(send) {
        if (input) return;
        state.textContent = "menunggu input…";
        input = el("input", { class: "term-input", type: "text", spellcheck: "false", autocomplete: "off", "aria-label": "Ketik input untuk program, lalu tekan Enter" });
        body.append(input);
        input.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const line = input.value;
          removeInput();
          add(line + "\n", "in");
          state.textContent = "berjalan…";
          scroll();
          send(line + "\n");
        });
        scroll();
        input.focus({ preventScroll: true });
      },
      finish(result, code) {
        removeInput();
        state.textContent = "";
        const nl = () => (endsWithNewline() ? "" : "\n");
        if (result.error && result.error.startsWith("CompileError")) {
          add(nl() + "\nKompilasi gagal. Program tidak dijalankan.\n", "cmd");
        } else if (result.exitCode !== null && result.exitCode !== undefined) {
          if (result.error && result.error.startsWith("Timeout")) add(nl() + "[Program dihentikan: berjalan lebih dari batas waktu]\n", "err");
          else if (result.error && result.error.startsWith("OutputLimit")) add(nl() + "[Program dihentikan: output terlalu panjang]\n", "err");
          add(nl() + "\nProcess finished with exit code " + result.exitCode + "\n", "cmd");
        } else if (result.error) {
          add(nl() + "\n[Program tidak bisa dijalankan]\n", "err");
        }
        scroll();
        const h = hintFor(result.error, code);
        hint.hidden = !h;
        hint.textContent = h ? "Petunjuk: " + h : "";
      },
    };
  }

  function makeOutput() {
    return lang() === "java" ? terminalPanel() : outputPanel();
  }

  // Options for an interactive run: output appears live and the program waits for typed input.
  function liveOptions(out) {
    return {
      echo: true,
      interactive: true,
      onStart: (info) => {
        out.start(info);
        if (info.live) out.setRunning(true, () => runner && runner.stop && runner.stop());
      },
      onOutput: (s, t) => out.append(s, t),
      onInputRequest: () => out.requestInput((line) => runner.sendInput(line)),
    };
  }

  function stdinBox(initial) {
    const ta = el("textarea", { class: "pg-stdin-text", rows: "2", spellcheck: "false", placeholder: "Contoh:\n5" });
    ta.value = initial || "";
    const box = el("div", { class: "pg-stdin", hidden: true }, [
      el("label", { class: "pg-label", text: lang() === "java" ? "Input untuk program (dibaca oleh Scanner, satu nilai per baris)" : "Input untuk program (satu baris untuk setiap input())" }),
      ta,
    ]);
    const api = {
      box,
      lastCode: "",
      get value() { return ta.value; },
      set value(v) { ta.value = v; },
      update(code) { api.lastCode = code; box.hidden = !usesInput(code); },
    };
    stdinBoxes.push(api);
    return api;
  }

  // When the Java terminal turns out to be interactive, the Input boxes are not needed.
  const stdinBoxes = [];
  document.addEventListener("pyplay:runner-ready", () => stdinBoxes.forEach((b) => b.update(b.lastCode)));

  function header(title, kind, actions) {
    return el("div", { class: "pg-head" }, [
      el("span", { class: "pg-kind k-" + kind, text: kind === "pg" ? "Coba" : kind === "predict" ? "Tebak" : "Latihan" }),
      el("span", { class: "pg-title" }, [el("span", { class: "pg-title-text", text: title || "" })]),
      el("span", { class: "pg-actions" }, actions),
    ]);
  }

  function takeCode(root) {
    const ta = root.querySelector(":scope > textarea, :scope > .code");
    if (!ta) return "";
    const code = dedent(ta.value !== undefined && ta.tagName === "TEXTAREA" ? ta.value : ta.textContent);
    ta.remove();
    return code;
  }

  /* ------------------------------------------------------------------ */
  /* <div class="py-playground">                                         */
  /* ------------------------------------------------------------------ */

  // Expected and actual output side by side; lines that differ are marked,
  // and the first differing character is highlighted.
  function diffView(input, expected, actual, labels) {
    const names = labels || ["Seharusnya", "Output programmu"];
    const exp = normalizeOutput(expected) === "" ? [] : normalizeOutput(expected).split("\n");
    const act = normalizeOutput(actual) === "" ? [] : normalizeOutput(actual).split("\n");
    const rows = Math.max(exp.length, act.length);
    const col = (lines, other, label, cls) => {
      const pre = el("pre", { class: "diff-pre " + cls });
      if (!lines.length) pre.append(el("span", { class: "diff-empty", text: "(tidak ada output sama sekali)" }));
      for (let i = 0; i < rows && lines.length; i++) {
        const line = lines[i];
        const differs = line !== other[i];
        const row = el("span", { class: "diff-line" + (differs ? " differs" : "") });
        if (line === undefined) {
          row.classList.add("missing");
          row.textContent = "(tidak ada baris ini)";
        } else if (differs && other[i] !== undefined) {
          let c = 0;
          while (c < line.length && line[c] === other[i][c]) c++;
          row.append(document.createTextNode(line.slice(0, c)));
          row.append(el("mark", { text: line.slice(c) || " " }));
        } else {
          row.textContent = line || " ";
        }
        pre.append(row);
      }
      return el("div", { class: "diff-col" }, [el("div", { class: "pg-label", text: label }), pre]);
    };
    const box = el("div", { class: "diff" });
    if (input !== null) box.append(el("div", { class: "diff-input" }, [
      el("span", { class: "pg-label", text: "Input" }),
      el("code", { text: input ? input.replace(/\n/g, " ⏎ ") : "(tanpa input)" }),
    ]));
    box.append(el("div", { class: "diff-cols" }, [
      col(exp, act, names[0], "expected"),
      col(act, exp, names[1], "actual"),
    ]));
    return box;
  }

  function setupPlayground(root) {
    const original = takeCode(root);
    const rest = Array.from(root.childNodes);
    root.textContent = "";
    root.classList.add("pg");

    let editor;
    const out = makeOutput();
    const stdin = stdinBox(root.dataset.stdin ? root.dataset.stdin.replace(/\\n/g, "\n") : "");
    const runBtn = button("▶ Jalankan", "primary", () => run(), "Ctrl+Enter");

    async function run() {
      runBtn.disabled = true;
      runBtn.textContent = "Menjalankan…";
      out.clear();
      const result = await getRunner().run(editor.getValue(), stdin.value, liveOptions(out));
      out.setRunning(false);
      out.finish(result, editor.getValue());
      runBtn.disabled = false;
      runBtn.textContent = "▶ Jalankan";
    }

    root.append(header(root.dataset.title, "pg", [
      button("↺ Reset", "", () => { editor.setValue(original); out.panel.hidden = true; stdin.update(original); }, "Kembalikan kode awal"),
      runBtn,
    ]));
    rest.forEach((n) => root.append(n));
    editor = makeEditor(root, original, { onRun: run, onChange: (c) => stdin.update(c) });
    root.append(stdin.box, out.panel);
    stdin.update(original);
  }

  /* ------------------------------------------------------------------ */
  /* <div class="py-predict">                                            */
  /* ------------------------------------------------------------------ */

  function setupPredict(root) {
    const code = takeCode(root);
    const explain = root.querySelector(":scope > .explain");
    if (explain) explain.remove();
    const rest = Array.from(root.childNodes);
    root.textContent = "";
    root.classList.add("pg", "predict");

    const guess = el("textarea", { class: "pg-guess", rows: "3", spellcheck: "false", placeholder: "Tulis tebakan output di sini, persis seperti yang akan dicetak…" });
    const verdict = el("div", { class: "pg-verdict", hidden: true });
    let compare = null;
    const out = makeOutput();
    const runBtn = button("▶ Jalankan & cek tebakan", "primary", () => run());

    async function run() {
      if (!guess.value.trim()) {
        guess.focus();
        guess.classList.add("shake");
        setTimeout(() => guess.classList.remove("shake"), 400);
        return;
      }
      runBtn.disabled = true;
      out.clear();
      // No input echo here: the guess is compared with the program's own output.
      const result = await getRunner().run(code, root.dataset.stdin || "", {
        echo: false,
        onStart: (info) => out.start(info),
        onOutput: (s, t) => out.append(s, t),
      });
      out.finish(result, code);
      const ok = normalizeOutput(guess.value) === normalizeOutput(result.stdout);
      verdict.hidden = false;
      verdict.className = "pg-verdict " + (ok ? "ok" : "no");
      verdict.textContent = ok ? "Tebakanmu tepat!" : "Belum tepat. Bagian yang berbeda ditandai di bawah. Cari baris kode yang membuat hasilnya berbeda dari dugaanmu.";
      if (compare) compare.remove();
      compare = ok || result.error ? null : diffView(null, result.stdout || "", guess.value, ["Output sebenarnya", "Tebakanmu"]);
      if (compare) verdict.after(compare);
      if (explain) explain.hidden = false;
      runBtn.disabled = false;
    }

    root.append(header(root.dataset.title, "predict", [runBtn]));
    rest.forEach((n) => root.append(n));
    makeEditor(root, code, { readOnly: true });
    root.append(el("label", { class: "pg-label", text: "Tebakan output kamu" }), guess, verdict, out.panel);
    if (explain) {
      explain.hidden = true;
      explain.classList.add("pg-explain");
      root.append(explain);
    }
  }

  /* ------------------------------------------------------------------ */
  /* <div class="py-exercise">                                           */
  /* ------------------------------------------------------------------ */

  const exercises = [];
  const progressBar = { node: null };

  function updateProgress() {
    const done = exercises.filter((e) => e.done).length;
    document.querySelectorAll(".toc-progress").forEach((n) => { n.textContent = done + " dari " + exercises.length + " latihan selesai"; });
    if (!progressBar.node) return;
    progressBar.node.querySelector(".pp-count").textContent = done + " dari " + exercises.length + " latihan selesai";
    progressBar.node.querySelector(".pp-dots").innerHTML = exercises.map((e) => '<i class="' + (e.done ? "on" : "") + '"></i>').join("");
  }

  function usesInput(code) {
    if (runner && runner.interactive) return false; // typed directly into the terminal
    if (runner && runner.usesInput) return runner.usesInput(code);
    if (lang() === "java") return /\bScanner\b|System\.in\b/.test(code);
    return /\binput\s*\(/.test(code);
  }

  function stripComments(code) {
    if (runner && runner.stripComments) return runner.stripComments(code);
    return code.split("\n").map((l) => l.replace(/#.*$/, "")).join("\n");
  }

  function setupExercise(root, index) {
    const key = root.id || "latihan-" + (index + 1);
    root.id = key;
    const starter = takeCode(root);
    const specNode = root.querySelector(':scope > script[type="application/json"]');
    let spec = { tests: [] };
    try {
      spec = JSON.parse(specNode ? specNode.textContent : "{}");
    } catch (e) {
      console.error("Invalid exercise JSON in", key, e);
    }
    if (specNode) specNode.remove();
    const tests = spec.tests || [];
    const requirements = spec.require || [];

    const extras = Array.from(root.querySelectorAll(":scope > details"));
    extras.forEach((d) => d.remove());
    // Hints open one at a time; the answer appears after the first check.
    let attempts = 0;
    const hintList = extras.filter((d) => !/jawaban/i.test(d.querySelector("summary").textContent));
    const solution = extras.find((d) => /jawaban/i.test(d.querySelector("summary").textContent));
    hintList.forEach((d, i) => {
      d.classList.add("hint");
      if (i > 0) d.hidden = true;
      d.addEventListener("toggle", () => { if (d.open && hintList[i + 1]) hintList[i + 1].hidden = false; });
    });
    if (solution) solution.classList.add("solution");
    const solutionNote = el("p", { class: "solution-note", text: "Kunci jawaban muncul setelah kamu menekan Cek Jawaban sekali." });
    function revealSolution() {
      if (!solution) return;
      solution.hidden = false;
      solutionNote.hidden = true;
    }
    const rest = Array.from(root.childNodes);
    root.textContent = "";
    root.classList.add("pg", "exercise");

    const progress = loadProgress();
    const state = { done: !!(progress[key] && progress[key].done) };
    exercises.push(state);
    root.classList.toggle("is-done", state.done);

    const badge = el("span", { class: "pg-done", text: "Selesai ✓", hidden: !state.done });
    const out = makeOutput();
    const stdin = stdinBox(tests[0] ? tests[0].input || "" : "");
    const results = el("div", { class: "pg-results", hidden: true });
    let editor;

    const runBtn = button("▶ Jalankan", "", () => runOnce(), "Ctrl+Enter");
    const checkBtn = button("✓ Cek Jawaban", "primary", () => check());

    async function runOnce() {
      runBtn.disabled = true;
      out.clear();
      results.hidden = true;
      const result = await getRunner().run(editor.getValue(), stdin.value, liveOptions(out));
      out.setRunning(false);
      out.finish(result, editor.getValue());
      runBtn.disabled = false;
    }

    async function check() {
      checkBtn.disabled = true;
      checkBtn.textContent = "Memeriksa…";
      out.panel.hidden = true;
      results.hidden = false;
      results.textContent = "";
      const code = editor.getValue();
      let allPass = true;

      const bare = stripComments(code);
      for (const req of requirements) {
        if (!new RegExp(req.pattern).test(bare)) {
          allPass = false;
          results.append(el("div", { class: "res fail" }, [el("strong", { text: "✗ Syarat: " }), document.createTextNode(req.message)]));
        }
      }

      for (let i = 0; i < tests.length; i++) {
        const t = tests[i];
        const r = await getRunner().run(code, t.input || "", { echo: false });
        const pass = !r.error && normalizeOutput(r.stdout) === normalizeOutput(t.output);
        if (!pass) allPass = false;
        const row = el("div", { class: "res " + (pass ? "pass" : "fail") }, [
          el("strong", { class: "res-name" }, [
            el("span", { class: "res-icon", "aria-hidden": "true", text: pass ? "✓" : "✗" }),
            document.createTextNode("Uji " + (i + 1) + (t.label ? ": " + t.label : "") + (pass ? "" : " belum lolos")),
          ]),
        ]);
        if (!pass && !t.hidden) {
          row.append(diffView(t.input || "", t.output, r.stdout || ""));
          if (r.stderr) row.append(el("pre", { class: "err-block", text: r.stderr.trim() }));
          const h = hintFor(r.error, code);
          if (h) row.append(el("div", { class: "pg-hint", text: "Petunjuk: " + h }));
        } else if (!pass && t.hidden) {
          row.append(el("div", { class: "muted", text: "Ini uji tersembunyi. Coba pikirkan kasus lain yang mungkin belum ditangani programmu." }));
        }
        results.append(row);
        if (r.error && /^(SyntaxError|IndentationError|TabError)\|/.test(r.error)) {
          if (i < tests.length - 1)
            results.append(el("div", { class: "res fail" }, [
              el("strong", { text: "Uji berikutnya dilewati" }),
              el("div", { class: "muted", text: "Perbaiki dulu kesalahan penulisan kode di atas, lalu cek lagi." }),
            ]));
          break;
        }
      }

      const passed = results.querySelectorAll(".res.pass").length;
      const summary = el("div", { class: "res-summary " + (allPass ? "pass" : "fail") }, [
        document.createTextNode(allPass ? "Semua uji lolos. Kerja bagus!" :
          passed + " dari " + tests.length + " uji lolos. Lihat bagian yang ditandai, perbaiki programmu, lalu cek lagi."),
      ]);
      results.prepend(summary);
      attempts++;
      revealSolution();

      if (allPass) {
        const firstTime = !state.done;
        state.done = true;
        root.classList.add("is-done");
        if (firstTime) {
          root.classList.add("just-done");
          setTimeout(() => root.classList.remove("just-done"), 1600);
        }
        document.dispatchEvent(new CustomEvent("pyplay:progress"));
        badge.hidden = false;
        const p = loadProgress();
        p[key] = { done: true, code };
        saveProgress(p);
        updateProgress();
      }
      checkBtn.disabled = false;
      checkBtn.textContent = "✓ Cek Jawaban";
    }

    const saved = progress[key] && progress[key].code;
    root.append(header(root.dataset.title, "ex", [
      button("↺ Reset", "", () => { editor.setValue(starter); stdin.update(starter); }, "Kembalikan kode awal"),
      runBtn,
      checkBtn,
    ]));
    root.querySelector(".pg-title").append(badge);
    rest.forEach((n) => root.append(n));
    editor = makeEditor(root, saved || starter, { onRun: runOnce, onChange: (c) => stdin.update(c) });
    root.append(stdin.box, out.panel, results);
    extras.forEach((d) => root.append(d));
    if (solution) {
      solution.before(solutionNote);
      if (state.done) revealSolution();
      else solution.hidden = true;
    }
    stdin.update(saved || starter);
  }


  /* ------------------------------------------------------------------ */
  /* "Start over": clears this page's finished exercises, saved code and */
  /* ticked goals, so students can practise again.                        */
  /* ------------------------------------------------------------------ */

  function resetControl() {
    const wrap = el("span", { class: "reset-wrap" });
    const ask = el("button", { type: "button", class: "reset-link", text: "Ulangi latihan dari awal" });
    const confirmBox = el("span", { class: "reset-confirm", hidden: true, role: "group", "aria-label": "Konfirmasi ulangi latihan" }, [
      el("span", { class: "reset-q", text: "Semua latihan, kode yang tersimpan, dan centang target di halaman ini akan dikosongkan." }),
      el("button", { type: "button", class: "pg-btn reset-yes", text: "Ya, ulangi" }),
      el("button", { type: "button", class: "pg-btn reset-no", text: "Batal" }),
    ]);
    ask.addEventListener("click", () => {
      ask.hidden = true;
      confirmBox.hidden = false;
      confirmBox.querySelector(".reset-no").focus();
    });
    confirmBox.querySelector(".reset-no").addEventListener("click", () => {
      confirmBox.hidden = true;
      ask.hidden = false;
      ask.focus();
    });
    confirmBox.querySelector(".reset-yes").addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + ":goals");
        sessionStorage.setItem("pyplay:just-reset", "1");
      } catch (e) { /* storage unavailable: nothing was saved anyway */ }
      location.reload();
    });
    wrap.append(ask, confirmBox);
    return wrap;
  }

  // After a reset, start at the top and say what happened.
  function announceReset() {
    let flag = null;
    try {
      flag = sessionStorage.getItem("pyplay:just-reset");
      sessionStorage.removeItem("pyplay:just-reset");
    } catch (e) { /* ignore */ }
    if (!flag) return;
    window.scrollTo(0, 0);
    const note = el("div", { class: "reset-note", role: "status", text: "Latihan di halaman ini sudah dikosongkan. Selamat mencoba lagi!" });
    const head = document.querySelector(".page-head") || document.querySelector("main > :first-child");
    if (head) head.after(note);
    setTimeout(() => note.remove(), 6000);
  }

  /* ------------------------------------------------------------------ */
  /* Left navigator (table of contents), built from the page's <h2>s     */
  /* Turn off per page with <body data-toc="off">.                       */
  /* ------------------------------------------------------------------ */

  function buildToc() {
    if (document.body.dataset.toc === "off") return;
    const main = document.querySelector("main");
    if (!main) return;
    const heads = Array.from(main.querySelectorAll("h2"));
    if (heads.length < 2) return;

    const h1 = main.querySelector("h1");
    const list = el("ol", { class: "toc-list" });
    const items = [];
    const exLinks = [];

    heads.forEach((h, i) => {
      if (!h.id) h.id = "bagian-" + (i + 1);
      const a = el("a", { href: "#" + h.id, text: h.textContent.trim() });
      const li = el("li", {}, [a]);
      const subs = [];
      for (let n = h.nextElementSibling; n && n.tagName !== "H2"; n = n.nextElementSibling) {
        if (n.classList.contains("exercise")) subs.push(n);
      }
      if (subs.length) {
        const ul = el("ul", { class: "toc-sub" });
        subs.forEach((ex) => {
          const sa = el("a", { href: "#" + ex.id, class: "toc-ex", text: ex.dataset.title || "Latihan" });
          exLinks.push({ ex, sa });
          ul.append(el("li", {}, [sa]));
        });
        li.append(ul);
      }
      list.append(li);
      items.push({ h, a });
    });

    const hideBtn = el("button", { type: "button", class: "toc-hide", title: "Sembunyikan daftar isi", "aria-label": "Sembunyikan daftar isi" }, [
      document.createTextNode("«"),
    ]);
    const nav = el("nav", { class: "toc", id: "toc", "aria-label": "Daftar isi" }, [
      el("div", { class: "toc-top" }, [el("div", { class: "toc-label", text: "Daftar isi" }), hideBtn]),
      el("a", { class: "toc-title", href: "#", text: h1 ? h1.textContent.trim() : document.title }),
      exercises.length ? el("p", { class: "toc-progress" }) : null,
      exercises.length ? el("div", { class: "toc-reset" }, [resetControl()]) : null,
      list,
    ]);
    const toggle = el("button", { type: "button", class: "toc-toggle", "aria-controls": "toc", "aria-expanded": "false" }, [
      document.createTextNode("☰ Daftar isi"),
    ]);
    const backdrop = el("div", { class: "toc-backdrop" });

    // Wide screens: the navigator is docked and can be collapsed (remembered).
    // Narrow screens: the navigator is a drawer that opens over the page.
    const wideQuery = window.matchMedia("(min-width: 1100px)");
    const COLLAPSE_KEY = "pyplay:toc-collapsed";
    const setOpen = (open) => {
      document.body.classList.toggle("toc-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    const setCollapsed = (collapsed) => {
      document.body.classList.toggle("toc-collapsed", collapsed);
      try { localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0"); } catch (e) { /* ignore */ }
    };
    try { if (localStorage.getItem(COLLAPSE_KEY) === "1") document.body.classList.add("toc-collapsed"); } catch (e) { /* ignore */ }

    toggle.addEventListener("click", () => (wideQuery.matches ? setCollapsed(false) : setOpen(true)));
    hideBtn.addEventListener("click", () => (wideQuery.matches ? setCollapsed(true) : setOpen(false)));
    backdrop.addEventListener("click", () => setOpen(false));
    nav.addEventListener("click", (e) => { if (e.target.closest("a") && !wideQuery.matches) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

    document.body.classList.add("has-toc");
    const bar = document.querySelector(".topbar");
    document.body.append(nav, backdrop);
    if (bar) {
      toggle.classList.add("in-bar");
      bar.prepend(toggle);
    } else document.body.append(toggle);

    // Highlight the section being read.
    let ticking = false;
    const update = () => {
      ticking = false;
      let current = null;
      for (const it of items) {
        if (it.h.getBoundingClientRect().top <= 140) current = it;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = items[items.length - 1];
      items.forEach((it) => it.a.classList.toggle("active", it === current));
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    // Show which exercises are finished.
    const refresh = () => exLinks.forEach(({ ex, sa }) => sa.classList.toggle("done", ex.classList.contains("is-done")));
    document.addEventListener("pyplay:progress", refresh);
    refresh();
  }

  /* ------------------------------------------------------------------ */
  /* Page boot                                                           */
  /* ------------------------------------------------------------------ */

  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;

    const hasBlocks = document.querySelector(".py-playground, .py-predict, .py-exercise");
    const slot = document.querySelector(".tb-status");
    if (hasBlocks) {
      statusPill.textContent = "Memuat " + langLabel() + "…";
      if (slot) {
        statusPill.classList.add("in-bar");
        slot.append(statusPill);
      } else document.body.append(statusPill);
    }

    // When the page is shown inside Moodle (iframe), offer a full-screen link.
    if (window.self !== window.top) {
      document.body.classList.add("in-frame");
      const link = el("a", { class: "open-full", href: location.href, target: "_blank", rel: "noopener", text: "Buka di tab baru" });
      const bar = document.querySelector(".topbar");
      if (bar) bar.append(link);
      else document.body.append(link);
    }

    document.querySelectorAll(".py-playground").forEach(setupPlayground);
    document.querySelectorAll(".py-predict").forEach(setupPredict);
    document.querySelectorAll(".py-exercise").forEach(setupExercise);

    progressBar.node = document.querySelector(".practice-progress");
    if (progressBar.node) {
      progressBar.node.innerHTML =
        '<span class="pp-dots" aria-hidden="true"></span><span class="pp-count"></span>';
      progressBar.node.append(resetControl());
      updateProgress();
    }

    buildToc();
    updateProgress();
    announceReset();
    if (hasBlocks) getRunner(); // start loading Python right away
  }

  // Pages built from content.md (md-loader.js) call PyPlay.boot() once the
  // content is on the page. Hand-written HTML pages boot on their own.
  window.PyPlay = { boot };
  function start() {
    if (window.PYPLAY_MANUAL && !window.PYPLAY_CONTENT_READY) return;
    boot();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
