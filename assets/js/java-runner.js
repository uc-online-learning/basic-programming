/*
 * java-runner.js: runs Java code for the course pages, in the browser.
 *
 * Uses CheerpJ (a Java runtime for the browser, https://cheerpj.com) to run
 * the real Java compiler (javac; built into the runtime from Java 11, from
 * tools.jar for Java 8) and then the program, via
 * PgRunner (pgrunner.jar), which handles input, output capture, timeouts
 * and System.exit(). Both jars live in assets/java/.
 *
 * playground.js uses this runner when a page sets `language: java`.
 *
 * Short snippets without a class are wrapped automatically in
 *   public class Main { public static void main(String[] args) { ... } }
 * with java.util.* imported, so beginners can start with plain statements.
 * From Java 25, a file with "void main() { ... }" and no class (a compact
 * source file) is compiled as it is.
 */
(function () {
  "use strict";

  const SCRIPT_URL = document.currentScript.src;
  const JAVA_DIR = "/app" + new URL("../java/", SCRIPT_URL).pathname;
  const TOOLS_JAR = JAVA_DIR + "tools.jar";
  const RUNNER_JAR = JAVA_DIR + "pgrunner.jar";
  const CHEERPJ_LOADER = window.CHEERPJ_LOADER || "https://cjrtnc.leaningtech.com/5.0/loader.js";
  const RUN_TIMEOUT_MS = window.PY_TIMEOUT_MS || 5000;
  // Java version for the browser runtime: 25 (default), 21, 17, 11 or 8.
  // A page can choose another one with `java_version:` in its front matter.
  const JAVA_VERSION = Number(window.PYPLAY_JAVA_VERSION) || 25;
  // From Java 11, the compiler is part of the CheerpJ runtime. Java 8 needs tools.jar.
  const JAVAC_CLASSPATH = JAVA_VERSION === 8 ? TOOLS_JAR : "";
  const HARD_TIMEOUT_MS = RUN_TIMEOUT_MS + 20000; // safety net if the JVM stops responding

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Gagal memuat " + src));
      document.head.append(s);
    });
  }

  function withTimeout(promise, ms) {
    let timer;
    return Promise.race([
      promise,
      new Promise((resolve) => { timer = setTimeout(() => resolve("__hard_timeout__"), ms); }),
    ]).finally(() => clearTimeout(timer));
  }

  function stripComments(code) {
    return code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/\/\/[^\n]*/g, "");
  }

  /* ------------------------------------------------------------------ */
  /* Snippet or full class?                                              */
  /* ------------------------------------------------------------------ */

  function prepare(code) {
    const bare = stripComments(code);
    if (/\bclass\s+[A-Za-z_]\w*/.test(bare)) {
      const m = bare.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/) || bare.match(/\bclass\s+([A-Za-z_]\w*)/);
      return { source: code, className: m[1], offset: 0, wrapped: false };
    }
    // Java 25 compact source file: methods (including main) without a class.
    if (/(^|\n)[ \t]*(?:(?:public|static|private|protected|final)\s+)*void\s+main\s*\(/.test(bare)) {
      return { source: code, className: "Main", offset: 0, wrapped: false, compact: true };
    }
    // Snippet: move import lines to the header (keeping line numbers), then wrap.
    const imports = [];
    const body = code.split("\n").map((line) => {
      if (/^\s*import\s+[\w.*]+\s*;\s*$/.test(line)) { imports.push(line.trim()); return ""; }
      return line;
    });
    const header = ["import java.util.*;"].concat(imports).join(" ") +
      " public class Main { public static void main(String[] args) throws Exception {";
    return { source: header + "\n" + body.join("\n") + "\n}}", className: "Main", offset: 1, wrapped: true };
  }

  // Make compiler and runtime messages refer to the student's own lines.
  function fixMessages(text, prep) {
    return text
      .replace(/\/str\/(run-[\d-]+\/)?/g, "")
      .replace(new RegExp(prep.className + "\\.java:(\\d+)", "g"), (m, n) => prep.className + ".java:" + Math.max(1, Number(n) - prep.offset))
      .trim();
  }


  /* ------------------------------------------------------------------ */
  /* Loop guard                                                          */
  /* In the browser, Java runs on the same thread as the page, so a loop */
  /* that never ends would freeze the page. Before compiling, every loop */
  /* body gets a call to PgGuard.tick() (in pgrunner.jar), which stops   */
  /* the program after the time limit. Calls are added on the same line, */
  /* so line numbers in error messages do not change.                    */
  /* ------------------------------------------------------------------ */

  const GUARD = "PgGuard.tick();";

  function tokenize(src) {
    const toks = [];
    let i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; continue; }
      if (src.startsWith('"""', i)) {
        const start = i;
        const e = src.indexOf('"""', i + 3);
        i = e < 0 ? n : e + 3;
        toks.push({ t: "str", s: start, e: i });
        continue;
      }
      if (c === '"' || c === "'") {
        const start = i++;
        while (i < n && src[i] !== c) { if (src[i] === "\\") i++; if (src[i] === "\n") break; i++; }
        i++;
        toks.push({ t: "str", s: start, e: i });
        continue;
      }
      if (/[A-Za-z_$]/.test(c)) {
        const start = i;
        while (i < n && /[\w$]/.test(src[i])) i++;
        toks.push({ t: src.slice(start, i), s: start, e: i, word: true });
        continue;
      }
      if (/[0-9]/.test(c)) {
        const start = i;
        while (i < n && /[\w.]/.test(src[i])) i++;
        toks.push({ t: "num", s: start, e: i });
        continue;
      }
      toks.push({ t: c, s: i, e: i + 1 });
      i++;
    }
    return toks;
  }

  function instrument(src, withLines) {
    try {
      const T = tokenize(src);
      const OPEN = { "(": ")", "{": "}", "[": "]" };
      const match = (i) => {
        const open = T[i].t;
        const close = OPEN[open];
        if (!close) throw new Error("expected group at " + i);
        let depth = 0;
        for (let k = i; k < T.length; k++) {
          if (T[k].t === open) depth++;
          else if (T[k].t === close && --depth === 0) return k;
        }
        throw new Error("unbalanced");
      };
      const stmtEnd = (i) => {
        const t = T[i].t;
        if (t === "{") return match(i);
        if (t === ";") return i;
        if (t === "if") {
          const k = stmtEnd(match(i + 1) + 1);
          if (T[k + 1] && T[k + 1].t === "else") return stmtEnd(k + 2);
          return k;
        }
        if (t === "for" || t === "while") return stmtEnd(match(i + 1) + 1);
        if (t === "do") { const k = stmtEnd(i + 1); return match(k + 2) + 1; }
        if (t === "switch" || t === "synchronized") return match(match(i + 1) + 1);
        if (t === "try") {
          let k = T[i + 1].t === "(" ? match(match(i + 1) + 1) : match(i + 1);
          while (T[k + 1] && T[k + 1].t === "catch") k = match(match(k + 2) + 1);
          if (T[k + 1] && T[k + 1].t === "finally") k = match(k + 2);
          return k;
        }
        if (T[i].word && T[i + 1] && T[i + 1].t === ":") return stmtEnd(i + 2);
        let depth = 0;
        for (let k = i; k < T.length; k++) {
          const x = T[k].t;
          if (x === "(" || x === "[" || x === "{") depth++;
          else if (x === ")" || x === "]" || x === "}") depth--;
          else if (x === ";" && depth === 0) return k;
        }
        throw new Error("no end of statement");
      };

      const edits = []; // { pos, del, text }
      const doTails = new Set();
      const addBody = (b) => {
        const tok = T[b];
        if (tok.t === "{") edits.push({ pos: tok.e, del: 0, text: " " + GUARD });
        else if (tok.t === ";") edits.push({ pos: tok.s, del: 1, text: "{ " + GUARD + " }" });
        else {
          const e = stmtEnd(b);
          edits.push({ pos: tok.s, del: 0, text: "{ " + GUARD + " " });
          edits.push({ pos: T[e].e, del: 0, text: " }" });
        }
      };
      for (let i = 0; i < T.length; i++) {
        const t = T[i].t;
        // System.exit(...) would end the whole Java runtime in the browser; end only the program.
        if (t === "System" && T[i + 1] && T[i + 1].t === "." && T[i + 2] && T[i + 2].t === "exit" && T[i + 3] && T[i + 3].t === "(") {
          edits.push({ pos: T[i].s, del: T[i + 2].e - T[i].s, text: "PgGuard.exit" });
          continue;
        }
        if ((t === "for" || t === "while") && !doTails.has(i) && T[i + 1] && T[i + 1].t === "(") {
          addBody(match(i + 1) + 1);
        } else if (t === "do") {
          addBody(i + 1);
          doTails.add(stmtEnd(i + 1) + 1);
        }
      }
      if (withLines) for (const ed of lineMarks(src, T, stmtEnd)) edits.push(ed);
      if (!edits.length) return src;
      // Back to front; at the same spot, a replacement goes before an insertion.
      edits.sort((a, b) => b.pos - a.pos || b.del - a.del);
      let out = src;
      for (const ed of edits) out = out.slice(0, ed.pos) + ed.text + out.slice(ed.pos + ed.del);
      return out;
    } catch (e) {
      console.warn("Loop guard skipped:", e.message);
      return src;
    }
  }


  /* ------------------------------------------------------------------ */
  /* Line markers                                                        */
  /* In the browser, Java stack traces have no line numbers ("Unknown   */
  /* Source"). Before compiling, the start of each statement line gets  */
  /* "PgGuard.ln=N;" on the same line, so PgRunner can say which line   */
  /* was running when an error happened. Markers are only added where a */
  /* statement can surely start; if they still break compiling, the    */
  /* code is compiled again without them.                                */
  /* ------------------------------------------------------------------ */

  const NO_MARK_FIRST = new Set(["else", "catch", "finally", "case", "default", "instanceof", "extends",
    "implements", "throws", "permits", "when"]);
  const TYPE_CHAIN = new Set([".", ",", "<", ">", "?", "[", "]", "&"]);

  function lineMarks(src, T, stmtEnd) {
    // Pair brackets.
    const pair = new Array(T.length).fill(-1);
    const st = [];
    for (let i = 0; i < T.length; i++) {
      const t = T[i].t;
      if (t === "(" || t === "{" || t === "[") st.push(i);
      else if (t === ")" || t === "}" || t === "]") {
        const o = st.pop();
        if (o === undefined) return [];
        pair[o] = i;
        pair[i] = o;
      }
    }
    if (st.length) return [];

    // Walk back over a type name like "Foo", "a.b.Foo<T>", "List<int[]>".
    const backOverType = (j) => {
      while (j >= 0 && (T[j].word || TYPE_CHAIN.has(T[j].t))) {
        if (T[j].t === "new" || T[j].t === "record" || T[j].t === "throws") return j;
        j--;
      }
      return j;
    };
    // Is the "{" at i a block of statements (true) or a class body / array initializer (false)?
    const isBlock = (i) => {
      const p = T[i - 1];
      if (!p) return false;
      if (p.t === ";" || p.t === "{" || p.t === "}" || p.t === ":") return true;
      if (p.t === ">" && T[i - 2] && T[i - 2].t === "-" && T[i - 2].e === p.s) return true; // -> {
      if (p.t === ")") {
        const j = backOverType(pair[i - 1] - 1);
        return !(j >= 0 && (T[j].t === "new" || T[j].t === "record"));
      }
      if (p.t === "else" || p.t === "try" || p.t === "finally" || p.t === "do" || p.t === "static") return true;
      if (p.word) {
        // Record compact constructor: "Titik {" right after a modifier or another member.
        const q = T[i - 2];
        if (q && (q.t === "{" || q.t === ";" || q.t === "}" || q.t === "public" || q.t === "private" || q.t === "protected"))
          return true;
      }
      if (p.word || p.t === ">" || p.t === "]") {
        const j = backOverType(i - 1);
        return j >= 0 && T[j].t === "throws";
      }
      return false;
    };

    const lineOf = [];
    let line = 1;
    let pos = 0;
    for (const tok of T) {
      while (pos < tok.s) { if (src[pos] === "\n") line++; pos++; }
      lineOf.push(line);
    }

    const edits = [];
    const stack = []; // kinds of open brackets: "block", "other", "(", "["
    const doClose = new Set();
    for (let i = 0; i < T.length; i++) {
      const t = T[i].t;
      const first = i > 0 && lineOf[i] !== lineOf[i - 1];
      if (first && stack[stack.length - 1] === "block") {
        const p = T[i - 1].t;
        const next = T[i + 1] ? T[i + 1].t : "";
        const ok = (p === ";" || p === "{" || p === "}") && !doClose.has(i - 1) &&
          T[i].word && !NO_MARK_FIRST.has(t) &&
          !((t === "super" || t === "this") && next === "(");
        if (ok) edits.push({ pos: T[i].s, del: 0, text: "PgGuard.ln=" + lineOf[i] + ";" });
      }
      // A body without braces on its own line ("if (x)\n    y = 1;"): wrap it with a marker.
      let body = -1;
      if ((t === "if" || t === "for" || t === "while") && T[i + 1] && T[i + 1].t === "(" && stack[stack.length - 1] === "block")
        body = pair[i + 1] + 1;
      else if ((t === "else" || t === "do") && stack[stack.length - 1] === "block") body = i + 1;
      // "do x++; while (...)": no marker before that "while".
      if (t === "do" && T[i + 1] && T[i + 1].t !== "{") doClose.add(stmtEnd(i + 1));
      if (body > 0 && T[body] && lineOf[body] !== lineOf[body - 1] && T[body].word &&
          T[body].t !== "if" && !NO_MARK_FIRST.has(T[body].t)) {
        const end = stmtEnd(body);
        edits.push({ pos: T[body].s, del: 0, text: "{PgGuard.ln=" + lineOf[body] + ";" });
        edits.push({ pos: T[end].e, del: 0, text: "}" });
      }
      if (t === "{") {
        stack.push(isBlock(i) ? "block" : "other");
        if (T[i - 1] && T[i - 1].t === "do") doClose.add(pair[i]);
      } else if (t === "(" || t === "[") stack.push(t);
      else if (t === "}" || t === ")" || t === "]") stack.pop();
    }
    return edits;
  }

  /* ------------------------------------------------------------------ */
  /* Hints (Bahasa Indonesia)                                            */
  /* ------------------------------------------------------------------ */

  function hintFor(error, code) {
    if (!error) return "";
    const [type, ...rest] = error.split("|");
    const m = rest.join("|");
    if (type === "Timeout")
      return "Program dihentikan karena berjalan lebih dari " + RUN_TIMEOUT_MS / 1000 +
        " detik. Kemungkinan ada perulangan yang tidak pernah berhenti (infinite loop). Periksa kondisi perulanganmu.";
    if (type === "OutputLimit") return "Output terlalu panjang, jadi program dihentikan. Kemungkinan ada perulangan yang mencetak tanpa henti.";
    if (type === "Stopped") return "";
    if (type === "LoadError") return "Java gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.";
    if (type === "Broken") return "Java berhenti merespons. Muat ulang halaman, lalu jalankan lagi.";
    if (type === "CompileError") {
      if (/compact source files? (is|are) a preview feature|class, interface, enum,? or record expected/.test(m) && /\bvoid\s+main\s*\(/.test(code || "") && JAVA_VERSION < 25)
        return "Menulis void main() tanpa class baru bisa di Java 25. Halaman ini memakai Java " + JAVA_VERSION + ", jadi tulis program di dalam class, atau tulis perintahnya saja tanpa main.";
      if (/';' expected/.test(m)) return "Sepertinya ada titik koma (;) yang terlupa di akhir pernyataan, di baris yang ditunjuk atau baris sebelumnya.";
      // Method mistakes (Session 9)
      if (/'void' type not allowed here/.test(m))
        return "Method void tidak menghasilkan nilai, jadi hasilnya tidak bisa dicetak atau disimpan. Panggil method itu langsung, atau ubah method agar mengembalikan nilai dengan return.";
      if (/unexpected return value/.test(m))
        return "Method bertipe void tidak boleh mengembalikan nilai. Ganti void dengan tipe hasilnya, misalnya int atau double.";
      if (/cannot be applied to given types/.test(m))
        return "Jumlah atau tipe argumen saat memanggil method tidak sama dengan parameter yang ditulis di method. Bandingkan keduanya satu per satu.";
      if (/non-static (method|variable) .* cannot be referenced from a static context/.test(m))
        return "main ditulis dengan static, jadi method lain yang dipanggilnya juga harus static, misalnya static int luas(...). Cara lain: tulis main sebagai void main() saja.";
      if (/illegal start of expression/.test(m) && /\bvoid\s+main\s*\(/.test(code || ""))
        return "Kemungkinan ada method yang ditulis di dalam method lain. Setiap method harus ditulis di luar kurung kurawal main. Periksa juga kurung kurawal yang belum ditutup.";
      if (/cannot find symbol/.test(m) && /\bvoid\s+main\s*\(/.test(code || ""))
        return "Ada nama yang belum dikenal. Jika itu method, pastikan method sudah ditulis dan namanya sama persis (huruf besar dan kecil dibedakan). Jika itu variabel dari method lain, ingat bahwa variabel hanya berlaku di dalam method tempat ia dibuat. Kirim nilainya lewat parameter atau return.";
      if (/cannot find symbol/.test(m))
        return "Ada nama variabel, method, atau class yang belum dibuat, atau salah ketik. Java membedakan huruf besar dan kecil: System, String, dan Scanner diawali huruf besar.";
      if (/package (System|Sistem|system)\b.* does not exist|package \w+ does not exist/.test(m))
        return "Ada nama yang salah ketik, misalnya Sistem atau system. Penulisan yang benar: System.out.println(...).";
      if (/incompatible types: String cannot be converted to (int|double)/.test(m))
        return "Teks (String) tidak bisa langsung disimpan ke variabel angka. Gunakan nextInt() atau nextDouble() dari Scanner, atau Integer.parseInt(...).";
      if (/possible lossy conversion/.test(m)) return "Nilai desimal (double) tidak bisa disimpan ke variabel int tanpa diubah. Gunakan (int) di depannya, atau ubah tipe variabelnya menjadi double.";
      if (/incompatible types/.test(m)) return "Tipe data tidak cocok. Periksa tipe variabel dan nilai yang disimpan ke dalamnya.";
      if (/might not have been initialized/.test(m)) return "Ada variabel yang dipakai sebelum diberi nilai awal.";
      if (/reached end of file while parsing/.test(m)) return "Ada kurung kurawal { yang belum ditutup dengan }.";
      if (/'else' without 'if'/.test(m)) return "Ada else tanpa if yang sesuai. Periksa kurung kurawal, dan pastikan tidak ada titik koma tepat setelah if (...).";
      if (/unclosed string literal/.test(m)) return "Ada tanda kutip (\") yang belum ditutup.";
      if (/not a statement/.test(m)) return "Ada baris yang bukan perintah Java yang lengkap. Periksa operator, tanda kurung, dan titik koma.";
      if (/is already defined/.test(m)) return "Variabel dengan nama yang sama sudah dibuat sebelumnya. Hapus tipe datanya (int, String, …) jika hanya ingin mengubah nilainya.";
      if (/bad operand types for binary operator/.test(m)) return "Operator dipakai pada tipe data yang tidak cocok, misalnya membandingkan String dengan angka.";
      if (/class, interface, enum,? or record expected|class, interface, or enum expected/.test(m)) return "Ada kode di luar class, atau kurung kurawal } yang berlebih.";
      if (/'\)' expected|'\(' expected/.test(m)) return "Ada tanda kurung yang kurang atau berlebih.";
      if (/missing return statement/.test(m)) return "Method ini harus mengembalikan nilai dengan return di setiap kemungkinan jalur.";
      return "Kode belum bisa di-compile. Baca pesan error di atas dan periksa baris yang ditunjuk.";
    }
    if (/InputMismatchException$/.test(type)) return "Scanner membaca input yang tipenya tidak sesuai, misalnya teks saat memanggil nextInt(). Periksa isi kotak Input.";
    if (/NoSuchElementException$/.test(type)) return "Program membaca input lebih banyak daripada isi kotak Input. Tambahkan baris input, satu untuk setiap nilai yang dibaca.";
    if (/ArithmeticException$/.test(type)) return "Ada pembagian bilangan bulat dengan nol.";
    if (/IndexOutOfBoundsException$/.test(type)) return "Indeks yang diakses berada di luar panjang array atau String. Ingat, indeks dimulai dari 0.";
    if (/NumberFormatException$/.test(type)) return "Teks yang diubah menjadi angka tidak berisi angka yang valid.";
    if (/NullPointerException$/.test(type)) return "Ada objek bernilai null yang dipakai, misalnya String atau array yang belum diisi.";
    if (/StackOverflowError$/.test(type)) return "Method memanggil dirinya sendiri tanpa henti (rekursi tanpa kondisi berhenti).";
    if (type === "NoMainMethod") return "Tidak ditemukan method public static void main(String[] args).";
    return "";
  }

  /* ------------------------------------------------------------------ */
  /* Runner                                                              */
  /* ------------------------------------------------------------------ */

  class JavaRunner {
    constructor(setStatus) {
      this.setStatus = setStatus || (() => {});
      this.seq = 0;
      this.javaVersion = JAVA_VERSION;
      this.queue = Promise.resolve();
      this.timing = {};
      this.lastTiming = {};
      this.broken = false;
      // Live terminal (typing input while the program runs), when the CheerpJ
      // console can be connected. Otherwise input comes from the Input box.
      this.interactive = false;
      this._capture = null;
      this._sink = null;
      this._active = false;
      this._pendingRead = null;
      this._queued = new Uint8Array(0);
      this._eof = false;
      this._onInputRequest = null;
      this.ready = this._init();
    }

    async _init() {
      try {
        const t0 = performance.now();
        this.setStatus("loading", "Memuat Java " + JAVA_VERSION + "…");
        if (!window.cheerpjInit) await loadScript(CHEERPJ_LOADER);
        let c = document.getElementById("console");
        if (!c) {
          c = document.createElement("pre");
          c.id = "console";
          c.hidden = true;
          document.body.append(c);
        }
        this.consoleEl = c;
        await window.cheerpjInit({
          status: "none",
          version: JAVA_VERSION,
          // PgGuard.jsStop(): lets a running program see the Stop button.
          natives: { Java_PgGuard_jsStop: async () => (this._stopFlag ? 1 : 0) },
        });
        this._connectConsole();
        this.timing.init = performance.now() - t0;

        this.setStatus("loading", "Menyiapkan compiler Java…");
        const t1 = performance.now();
        const warm = await this._run('System.out.print("ok");', "", {});
        this.timing.warmup = performance.now() - t1;
        if (warm.stdout !== "ok") throw new Error("Uji awal gagal: " + (warm.stderr || warm.error));

        this.setStatus("ready", "Java " + JAVA_VERSION + " siap");
        document.dispatchEvent(new CustomEvent("pyplay:runner-ready"));
        return true;
      } catch (e) {
        console.error("Java failed to load:", e);
        this.loadError = String(e && e.message ? e.message : e);
        this.setStatus("error", "Java gagal dimuat");
        return false;
      }
    }

    /* ---------------- Console connection (live terminal) ---------------- */

    // CheerpJ sends all console reads and writes through the global ConInodeOps.
    // Taking it over lets output appear as it is printed, and lets the program
    // wait for the student to type, as in an IDE.
    _connectConsole() {
      const ops = window.ConInodeOps;
      if (!ops || typeof ops !== "object" || window.PYPLAY_NO_INTERACTIVE) return;
      try {
        const decoder = new TextDecoder();
        ops.writeAsync = (fileData, offset, buf, off, len, cb) => {
          try {
            this._console(decoder.decode(new Uint8Array(buf.buffer, buf.byteOffset + off, len), { stream: true }));
          } catch (e) {
            console.warn(e);
          }
          cb(len);
        };
        ops.readAsync = (fileData, offset, buf, off, len, flags, cb) => {
          this._pendingRead = { target: new Uint8Array(buf.buffer, buf.byteOffset + off, len), cb };
          this._serveRead();
        };
        this.interactive = true;
      } catch (e) {
        console.warn("Live terminal not available:", e);
      }
    }

    _console(text) {
      if (this._capture !== null) this._capture += text;
      else if (this._sink) this._sink(text);
    }

    _beginCapture() {
      if (this.interactive) this._capture = "";
      else this.consoleEl.textContent = "";
    }

    _endCapture() {
      if (this.interactive) {
        const text = this._capture || "";
        this._capture = null;
        return text;
      }
      return this.consoleEl.textContent || "";
    }

    _serveRead() {
      const read = this._pendingRead;
      if (!read) return;
      if (!this._active) {
        // Nobody is typing: end of input.
        this._pendingRead = null;
        read.cb(0);
        return;
      }
      if (this._queued.length) {
        const n = Math.min(read.target.length, this._queued.length);
        read.target.set(this._queued.subarray(0, n));
        this._queued = this._queued.subarray(n);
        this._pendingRead = null;
        read.cb(n);
        return;
      }
      if (this._stopFlag && !this._stopWoke) {
        // Stop pressed while waiting: hand over one Enter so the read returns
        // and the program notices the stop right away.
        this._stopWoke = true;
        read.target[0] = 10;
        this._pendingRead = null;
        read.cb(1);
        return;
      }
      if (this._eof) {
        this._pendingRead = null;
        read.cb(0);
        return;
      }
      if (this._onInputRequest) this._onInputRequest();
    }

    /** Text typed in the terminal (include the "\n"). */
    sendInput(text) {
      const bytes = new TextEncoder().encode(text);
      const next = new Uint8Array(this._queued.length + bytes.length);
      next.set(this._queued);
      next.set(bytes, this._queued.length);
      this._queued = next;
      this._serveRead();
    }

    /** Stop button. */
    stop() {
      if (!this._active) {
        // Stop pressed while the code is still compiling: do not run it.
        if (this._busy) this._stopPending = true;
        return;
      }
      this._stopFlag = true;
      window.cheerpOSAddStringFile("/str/pg-stop", "1");
      this._eof = true;
      this._serveRead();
    }

    get running() {
      return this._active;
    }

    /* ---------------- Public API used by playground.js ---------------- */

    usesInput(code) {
      return /\bScanner\b|System\.in\b|BufferedReader|IO\.readln/.test(stripComments(code));
    }

    stripComments(code) {
      return stripComments(code);
    }

    hintFor(error, code) {
      return hintFor(error, code);
    }

    run(code, stdin, opts) {
      // A new run ends a program that is still waiting for input.
      if (this._active) this.stop();
      const job = this.queue.then(async () => {
        const ok = await this.ready;
        if (!ok) return { stdout: "", stderr: this.loadError || "", error: "LoadError|" };
        if (this.broken) return { stdout: "", stderr: "", error: "Broken|" };
        return this._run(code, stdin, opts || {});
      });
      this.queue = job.catch(() => {});
      return job;
    }

    async _readText(path) {
      try {
        return await (await window.cjFileBlob(path)).text();
      } catch (e) {
        return "";
      }
    }

    _broken(result, timing, opts) {
      this.broken = true;
      this.setStatus("error", "Java berhenti merespons, muat ulang halaman");
      result.error = "Broken|";
      return this._finish(result, timing, opts);
    }

    async _run(code, stdin, opts) {
      const prep = prepare(code);
      const id = ++this.seq;
      const runName = "run-" + Date.now() + "-" + id;
      // /str/ has no sub-folders, so source and input use fixed names there.
      // Runs are queued one at a time, so overwriting them is safe.
      const strDir = "/str/";
      const outDir = "/files/pg/" + runName + "/";
      const result = { stdout: "", stderr: "", error: null, exitCode: null, live: false, className: prep.className };
      const timing = {};
      const live = !!opts.interactive && this.interactive;
      this._busy = true;
      this._stopPending = false;
      try {
        return await this._compileAndRun(prep, stdin, opts, result, timing, live, outDir, strDir);
      } finally {
        this._busy = false;
        this._stopPending = false;
      }
    }

    async _compileAndRun(prep, stdin, opts, result, timing, live, outDir, strDir) {
      if (opts.onStart) opts.onStart({ className: prep.className, live });

      // Full version: loop guard + line markers. Fallbacks: loop guard only, then the code as written.
      const guarded = instrument(prep.source, true);
      const guardOnly = instrument(prep.source, false);
      window.cheerpOSAddStringFile(strDir + prep.className + ".java", guarded);
      window.cheerpOSAddStringFile(strDir + "pg-input.txt", (stdin || "").replace(/\r\n?/g, "\n") + ((stdin || "").endsWith("\n") || !stdin ? "" : "\n"));

      // 1. Prepare the output folder (javac from JDK 8 does not create it), then compile.
      this._beginCapture();
      const prepRc = await withTimeout(window.cheerpjRunMain("PgRunner", RUNNER_JAR, "--mkdir", outDir), HARD_TIMEOUT_MS);
      this._endCapture();
      if (prepRc === "__hard_timeout__") return this._broken(result, timing, opts);

      const javac = () => withTimeout(
        window.cheerpjRunMain("com.sun.tools.javac.Main", JAVAC_CLASSPATH, strDir + prep.className + ".java",
          "-d", outDir, "-cp", RUNNER_JAR, "-encoding", "UTF-8", "-nowarn"),
        HARD_TIMEOUT_MS
      );
      const t0 = performance.now();
      this._beginCapture();
      let rc = await javac();
      let compileOutput = this._endCapture();
      if (rc !== 0 && rc !== "__hard_timeout__" && guarded !== prep.source) {
        // Compile the student's own code again, so error messages show their code as written.
        window.cheerpOSAddStringFile(strDir + prep.className + ".java", prep.source);
        this._beginCapture();
        rc = await javac();
        compileOutput = this._endCapture();
        if (rc === 0 && guardOnly !== prep.source && guardOnly !== guarded) {
          // The student's code is fine, so the line markers caused the error: keep the loop guard.
          console.warn("Line markers caused a compile error; compiling without them.");
          window.cheerpOSAddStringFile(strDir + prep.className + ".java", guardOnly);
          this._beginCapture();
          const rc3 = await javac();
          this._endCapture();
          if (rc3 !== 0) {
            console.warn("Loop guard caused a compile error; running without it.");
            window.cheerpOSAddStringFile(strDir + prep.className + ".java", prep.source);
            this._beginCapture();
            rc = await javac();
            compileOutput = this._endCapture();
          }
        } else if (rc === 0) console.warn("Loop guard caused a compile error; running without it.");
      }
      timing.compile = performance.now() - t0;
      if (rc === "__hard_timeout__") return this._broken(result, timing, opts);
      const compileText = fixMessages(compileOutput, prep);
      if (rc !== 0) {
        const first = (compileText.match(/error: ([^\n]*)/) || [, "compile error"])[1];
        result.stderr = compileText;
        result.error = "CompileError|" + first;
        return this._finish(result, timing, opts);
      }

      // 2. Run (skipped when Stop was pressed during compiling)
      if (this._stopPending) {
        result.error = "Stopped|";
        result.exitCode = 130;
        return this._finish(result, timing, opts);
      }
      const t1 = performance.now();
      let rc2;
      if (live) {
        window.cheerpOSAddStringFile("/str/pg-stop", "0");
        this._stopFlag = false;
        this._stopWoke = false;
        this._queued = new Uint8Array(0);
        this._eof = false;
        let shown = "";
        this._sink = (text) => {
          shown += text;
          if (opts.onOutput) opts.onOutput("live", text);
        };
        this._onInputRequest = () => opts.onInputRequest && opts.onInputRequest();
        this._active = true;
        if (opts.onRunStart) opts.onRunStart();
        try {
          rc2 = await window.cheerpjRunMain("PgRunner", RUNNER_JAR, outDir, prep.className, strDir + "pg-input.txt",
            outDir + "result/", String(RUN_TIMEOUT_MS), "interactive", "/str/pg-stop");
        } finally {
          this._active = false;
          this._sink = null;
          this._onInputRequest = null;
          if (this._pendingRead) this._serveRead(); // ends a read left waiting
        }
        result.live = true;
        result.stdout = shown.replace(/\x1b\[\d+m/g, "");
      } else {
        rc2 = await withTimeout(
          window.cheerpjRunMain("PgRunner", RUNNER_JAR, outDir, prep.className, strDir + "pg-input.txt", outDir + "result/",
            String(RUN_TIMEOUT_MS), opts.echo ? "echo" : "noecho"),
          HARD_TIMEOUT_MS
        );
      }
      timing.run = performance.now() - t1;
      if (rc2 === "__hard_timeout__") return this._broken(result, timing, opts);

      if (!live) {
        result.stdout = await this._readText(outDir + "result/out.txt");
        result.stderr = fixMessages(await this._readText(outDir + "result/err.txt"), prep);
      }
      const status = (await this._readText(outDir + "result/status.txt")).trim();
      result.exitCode = 0;
      if (status === "timeout") { result.error = "Timeout|"; result.exitCode = 130; }
      else if (status === "stopped") { result.error = "Stopped|"; result.exitCode = 130; }
      else if (status === "outputlimit") { result.error = "OutputLimit|"; result.exitCode = 1; }
      else if (status.startsWith("exit|")) result.exitCode = Number(status.split("|")[1]) || 0;
      else if (status.startsWith("exception|")) {
        const [, cls, ...msg] = status.split("|");
        result.error = cls.split(".").pop() + "|" + msg.join("|");
        result.exitCode = 1;
      } else if (status !== "ok") {
        result.error = "Broken|";
        result.exitCode = null;
        result.stderr = result.stderr || "Program tidak memberikan hasil (" + (rc2 === 0 ? "tanpa status" : "kode " + rc2) + ").";
      }
      return this._finish(result, timing, opts);
    }

    _finish(result, timing, opts) {
      this.lastTiming = timing;
      if (opts.onOutput && !result.live) {
        if (result.stdout) opts.onOutput("stdout", result.stdout);
        if (result.stderr) opts.onOutput("stderr", result.stderr);
      } else if (opts.onOutput && result.live && result.stderr) {
        opts.onOutput("stderr", result.stderr);
      }
      return result;
    }
  }

  window.PYPLAY_LANG = "java";
  window.JavaLoopGuard = instrument; // for testing
  window.JavaPrepare = prepare; // for testing
  window.PYPLAY_RUNNER_FACTORY = (setStatus) => {
    window.JavaRunnerInstance = new JavaRunner(setStatus);
    return window.JavaRunnerInstance;
  };
})();
