/*
 * java-assist.js: typing help in the Java code editors, similar to IntelliJ.
 *
 * - Live templates: type a short name, then press Tab.
 *     sout  -> System.out.println();
 *     souf  -> System.out.printf("%n");
 *     serr  -> System.err.println();
 *     fori  -> for (int i = 0; i < ...; i++) { }
 *     iter  -> for (var item : ...) { }
 *     main  -> void main() { }
 *     psvm  -> public static void main(String[] args) { }
 * - Suggestions while typing: keywords, names used in the code, and the
 *   methods of System.out, Math, Scanner, String, arrays and ArrayList after
 *   a dot. Enter or Tab picks a suggestion, Esc closes the list, and
 *   Ctrl+Space opens it on demand.
 *
 * Brackets and quotes are closed automatically by CodeMirror's closebrackets
 * addon (set up in playground.js). This file needs the show-hint addon.
 */
(function () {
  "use strict";

  const TEMPLATES = {
    sout: { text: "System.out.println($0);", desc: "System.out.println()" },
    souf: { text: 'System.out.printf("$0%n");', desc: "System.out.printf()" },
    serr: { text: "System.err.println($0);", desc: "System.err.println()" },
    fori: { text: "for (int i = 0; i < $0; i++) {\n    \n}", desc: "for (int i = 0; i < …; i++)" },
    iter: { text: "for (var item : $0) {\n    \n}", desc: "for (var item : …)" },
    main: { text: "void main() {\n    $0\n}", desc: "void main() { }" },
    psvm: { text: "public static void main(String[] args) {\n    $0\n}", desc: "public static void main(String[] args)" },
  };

  const KEYWORDS = [
    "int", "double", "boolean", "char", "long", "float", "String", "void", "var", "final", "static", "public",
    "if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue", "return",
    "new", "true", "false", "null", "try", "catch", "finally", "throw",
    "Scanner", "System", "Math", "Integer", "Double", "Arrays", "ArrayList", "List", "IO", "Character",
  ];

  // [name, parameters]. An empty parameter list puts the cursor after "()".
  const METHODS = {
    "System": [["out", null], ["in", null], ["err", null]],
    "System.out": [["println", "…"], ["print", "…"], ["printf", "format, …"]],
    "System.err": [["println", "…"], ["print", "…"]],
    "IO": [["println", "…"], ["print", "…"], ["readln", "prompt"]],
    "Math": [["max", "a, b"], ["min", "a, b"], ["abs", "x"], ["pow", "basis, pangkat"], ["sqrt", "x"], ["round", "x"], ["ceil", "x"], ["floor", "x"], ["random", ""], ["PI", null]],
    "Integer": [["parseInt", "teks"], ["MAX_VALUE", null], ["MIN_VALUE", null], ["toString", "angka"]],
    "Double": [["parseDouble", "teks"]],
    "String": [["valueOf", "nilai"], ["format", "format, …"], ["join", "pemisah, …"]],
    "Character": [["isDigit", "c"], ["isLetter", "c"], ["isUpperCase", "c"], ["toUpperCase", "c"], ["toLowerCase", "c"]],
    "Arrays": [["sort", "array"], ["toString", "array"], ["fill", "array, nilai"]],
    "@Scanner": [["nextInt", ""], ["nextDouble", ""], ["nextLine", ""], ["next", ""], ["nextBoolean", ""], ["hasNextInt", ""], ["hasNext", ""], ["close", ""]],
    "@String": [["length", ""], ["charAt", "index"], ["equals", "teks"], ["equalsIgnoreCase", "teks"], ["substring", "awal, akhir"], ["indexOf", "teks"], ["contains", "teks"], ["toUpperCase", ""], ["toLowerCase", ""], ["trim", ""], ["replace", "lama, baru"], ["split", "pemisah"], ["isEmpty", ""], ["startsWith", "awalan"], ["endsWith", "akhiran"], ["compareTo", "teks"]],
    "@array": [["length", null]],
    "@ArrayList": [["add", "nilai"], ["get", "index"], ["set", "index, nilai"], ["remove", "index"], ["size", ""], ["contains", "nilai"], ["indexOf", "nilai"], ["isEmpty", ""], ["clear", ""]],
  };

  /* ---------------- Live templates ---------------- */

  // Replaces a template name before the cursor with its code. Returns true if it did.
  function expand(cm) {
    if (cm.somethingSelected()) return false;
    const cur = cm.getCursor();
    const line = cm.getLine(cur.line);
    const m = line.slice(0, cur.ch).match(/(^|[^\w.$])([a-z]+)$/);
    if (!m || !TEMPLATES[m[2]] || /^\w/.test(line.slice(cur.ch))) return false;
    const type = cm.getTokenTypeAt(cur);
    if (type && /string|comment/.test(type)) return false;
    insertTemplate(cm, m[2], { line: cur.line, ch: cur.ch - m[2].length }, cur);
    return true;
  }

  function insertTemplate(cm, name, from, to) {
    const indent = cm.getLine(from.line).match(/^\s*/)[0];
    const text = TEMPLATES[name].text.replace(/\n/g, "\n" + indent);
    const at = text.indexOf("$0");
    const clean = text.replace("$0", "");
    cm.operation(() => {
      cm.replaceRange(clean, from, to);
      const before = clean.slice(0, at).split("\n");
      const line = from.line + before.length - 1;
      const ch = (before.length === 1 ? from.ch : 0) + before[before.length - 1].length;
      cm.setCursor({ line, ch });
    });
  }

  /* ---------------- Suggestions ---------------- */

  // Very small type guess: "Scanner input", "String nama", "int[] nilai", "ArrayList<String> daftar".
  function variableTypes(code) {
    const types = {};
    const re = /\b(Scanner|String|StringBuilder|ArrayList\s*<[^>]*>|List\s*<[^>]*>|(?:int|double|char|boolean|String|long)\s*\[\s*\])\s+([A-Za-z_]\w*)/g;
    let m;
    while ((m = re.exec(code))) {
      const t = m[1];
      types[m[2]] = /\[/.test(t) ? "@array" : /List/.test(t) ? "@ArrayList" : t === "Scanner" ? "@Scanner" : t === "String" ? "@String" : null;
    }
    return types;
  }

  function methodItems(list, prefix) {
    return list
      .filter(([name]) => name.toLowerCase().startsWith(prefix.toLowerCase()))
      .map(([name, params]) => ({
        text: params === null ? name : name + "()",
        displayText: params === null ? name : name + "(" + params + ")",
        params,
        hint(cm, data, item) {
          cm.replaceRange(item.text, data.from, data.to);
          if (item.params) {
            const c = cm.getCursor();
            cm.setCursor({ line: c.line, ch: c.ch - 1 }); // inside the brackets
          }
        },
      }));
  }

  function hint(cm, options) {
    const cur = cm.getCursor();
    const before = cm.getLine(cur.line).slice(0, cur.ch);
    const auto = options && options.auto;

    // After a dot: members of a class or a variable.
    const dot = before.match(/([A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)?)\.(\w*)$/);
    if (dot) {
      let key = dot[1];
      if (!METHODS[key]) key = variableTypes(cm.getValue())[dot[1]];
      if (!key || !METHODS[key]) return null;
      const list = methodItems(METHODS[key], dot[2]);
      if (!list.length) return null;
      return { list, from: { line: cur.line, ch: cur.ch - dot[2].length }, to: cur };
    }

    // A word: templates, keywords, and names already used in the code.
    const w = before.match(/(^|[^\w.$])([A-Za-z_]\w*)$/);
    if (!w) return null;
    const word = w[2];
    if (auto && word.length < 2) return null;
    const lower = word.toLowerCase();
    const names = new Set(KEYWORDS);
    (cm.getValue().match(/[A-Za-z_]\w+/g) || []).forEach((n) => names.add(n));
    const counted = (cm.getValue().match(new RegExp("\\b" + word + "\\b", "g")) || []).length;
    if (counted < 2) names.delete(word); // the word being typed is not a suggestion

    // When the word is already complete, stay quiet so Enter starts a new line.
    // Template names (sout, fori, ...) still show, so students see what Tab will write.
    if (auto && names.has(word) && !TEMPLATES[word]) return null;

    const list = [];
    Object.keys(TEMPLATES).forEach((t) => {
      if (t.startsWith(lower)) {
        list.push({
          text: t,
          displayText: t,
          desc: TEMPLATES[t].desc,
          render(el, self, item) {
            el.append(document.createTextNode(item.displayText));
            const d = document.createElement("span");
            d.className = "hint-desc";
            d.textContent = item.desc;
            el.append(d);
          },
          hint(cm, data) { insertTemplate(cm, t, data.from, data.to); },
        });
      }
    });
    [...names]
      .filter((n) => n !== word && n.toLowerCase().startsWith(lower))
      .sort((a, b) => (a.startsWith(word) === b.startsWith(word) ? a.length - b.length : a.startsWith(word) ? -1 : 1))
      .slice(0, 12)
      .forEach((n) => list.push(n));
    if (!list.length) return null;
    return { list, from: { line: cur.line, ch: cur.ch - word.length }, to: cur };
  }

  function show(cm, auto) {
    if (!cm.showHint) return;
    cm.showHint({
      hint: (c) => hint(c, { auto }),
      completeSingle: false,
      closeCharacters: /[\s()\[\]{};:>,=+\-*\/!<&|"']/,
    });
  }

  // Called by playground.js for every editable editor.
  function attach(cm) {
    cm.on("inputRead", (c, change) => {
      if (change.origin !== "+input" || c.state.completionActive) return;
      const ch = change.text[change.text.length - 1].slice(-1);
      if (!/[\w.]/.test(ch)) return;
      const type = c.getTokenTypeAt(c.getCursor());
      if (type && /string|comment/.test(type)) return;
      show(c, true);
    });
  }

  window.PYPLAY_ASSIST = { expand, attach, show: (cm) => show(cm, false), templates: TEMPLATES };
})();
