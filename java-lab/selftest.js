/*
 * Self-test for the Java prototype page. Checks the features the course
 * pages depend on and measures how long they take on this computer.
 * Put <div id="java-selftest"></div> in content.md and list this file under
 * `scripts:` in the front matter.
 */
(function () {
  "use strict";

  const TESTS = [
    {
      name: "Kompilasi dan menjalankan kode pertama",
      code: 'System.out.println("Halo, Java!");',
      check: (r) => r.stdout.trim() === "Halo, Java!",
    },
    {
      name: "Kode diubah, hasil ikut berubah (tidak memakai versi lama)",
      code: 'System.out.println("Versi kedua");',
      check: (r) => r.stdout.trim() === "Versi kedua",
    },
    {
      name: "Input dengan Scanner",
      code: "Scanner sc = new Scanner(System.in);\nint a = sc.nextInt();\nint b = sc.nextInt();\nSystem.out.println(a + b);",
      stdin: "4\n5",
      check: (r) => r.stdout.trim() === "9",
    },
    {
      name: "Program lengkap dengan class sendiri",
      code: 'public class Hitung {\n    public static void main(String[] args) {\n        int total = 0;\n        for (int i = 1; i <= 10; i++) total += i;\n        System.out.println("Total: " + total);\n    }\n}',
      check: (r) => r.stdout.trim() === "Total: 55",
    },
    {
      name: "Error kompilasi dilaporkan di baris yang benar",
      code: 'int x = 5;\nSystem.out.println(x)',
      check: (r) => r.error && r.error.startsWith("CompileError") && /Main\.java:2/.test(r.stderr),
    },
    {
      name: "Error saat program berjalan (pembagian dengan nol)",
      code: 'int a = 10;\nint b = 0;\nSystem.out.println("sebelum");\nSystem.out.println(a / b);',
      check: (r) => r.error && r.error.startsWith("ArithmeticException") && r.stdout.trim() === "sebelum",
      detail: true,
    },
    {
      name: "Infinite loop dihentikan",
      code: "while (true) { }",
      check: (r) => r.error && r.error.startsWith("Timeout"),
    },
    {
      name: "Infinite loop tanpa kurung kurawal dihentikan",
      code: "int x = 0;\nwhile (x >= 0) x = x * 1;",
      check: (r) => r.error && r.error.startsWith("Timeout"),
    },
    {
      name: "Perulangan panjang yang wajar tetap selesai",
      code: "long total = 0;\nfor (int i = 0; i < 3000000; i++) {\n    total += i % 7;\n}\nSystem.out.println(total);",
      check: (r) => r.stdout.trim() === "8999994",
    },
    {
      name: "Program berikutnya tetap jalan setelah infinite loop",
      code: 'System.out.println("masih hidup");',
      check: (r) => r.stdout.trim() === "masih hidup",
    },
    {
      name: "System.exit() tidak merusak halaman",
      code: 'System.out.println("keluar");\nSystem.exit(0);',
      check: (r) => r.stdout.trim() === "keluar" && !r.error,
    },
    {
      name: "Program sesudah System.exit() tetap jalan",
      code: 'System.out.println("lanjut");',
      check: (r) => r.stdout.trim() === "lanjut",
    },
  ];

  const fmt = (ms) => (ms === undefined ? "–" : (ms / 1000).toFixed(1) + " s");

  function waitForRunner() {
    return new Promise((resolve) => {
      const t = setInterval(() => {
        if (window.JavaRunnerInstance) { clearInterval(t); resolve(window.JavaRunnerInstance); }
      }, 100);
    });
  }

  async function runAll(box) {
    const btn = box.querySelector("button");
    const tbody = box.querySelector("tbody");
    const summary = box.querySelector(".st-summary");
    const report = box.querySelector("textarea");
    btn.disabled = true;
    tbody.innerHTML = "";
    summary.textContent = "Menunggu Java siap…";

    const runner = await waitForRunner();
    const ok = await runner.ready;
    const lines = [];
    lines.push("Browser: " + navigator.userAgent);
    lines.push("Halaman: " + location.href);
    if (!ok) {
      summary.textContent = "Java gagal dimuat: " + (runner.loadError || "tidak diketahui");
      lines.push("GAGAL MEMUAT: " + runner.loadError);
      report.value = lines.join("\n");
      btn.disabled = false;
      return;
    }
    lines.push("Memuat Java: " + fmt(runner.timing.init) + " | Kompilasi pertama (pemanasan): " + fmt(runner.timing.warmup));

    let passed = 0;
    for (const t of TESTS) {
      const row = document.createElement("tr");
      row.innerHTML = "<td></td><td>…</td><td></td><td></td>";
      row.children[0].textContent = t.name;
      tbody.append(row);
      summary.textContent = "Menjalankan: " + t.name;
      const r = await runner.run(t.code, t.stdin || "", {});
      const good = !!t.check(r);
      if (good) passed++;
      const tm = runner.lastTiming || {};
      row.children[1].textContent = good ? "✓ lulus" : "✗ gagal";
      row.children[1].className = good ? "st-ok" : "st-bad";
      row.children[2].textContent = fmt(tm.compile);
      row.children[3].textContent = fmt(tm.run);
      lines.push((good ? "LULUS " : "GAGAL ") + t.name + " | compile " + fmt(tm.compile) + " | run " + fmt(tm.run) +
        (good && !t.detail ? "" : " | error=" + r.error + " | out=" + JSON.stringify(r.stdout.slice(0, 200)) + " | err=" + JSON.stringify(r.stderr.slice(0, 300))));
    }
    summary.textContent = passed + " dari " + TESTS.length + " uji lulus. Memuat Java " + fmt(runner.timing.init) +
      ", kompilasi pertama " + fmt(runner.timing.warmup) + ".";
    lines.splice(3, 0, "Hasil: " + passed + "/" + TESTS.length);
    report.value = lines.join("\n");
    btn.disabled = false;
  }

  function setup() {
    const box = document.getElementById("java-selftest");
    if (!box) return;
    box.innerHTML =
      '<p><button type="button" class="pg-btn primary">▶ Jalankan uji otomatis</button> <span class="st-summary muted"></span></p>' +
      '<table class="simple"><thead><tr><th>Uji</th><th>Hasil</th><th>Compile</th><th>Run</th></tr></thead><tbody></tbody></table>' +
      '<label class="pg-label">Ringkasan untuk dikirim</label><textarea class="pg-guess" rows="6" readonly style="width:100%"></textarea>';
    box.querySelector("button").addEventListener("click", () => runAll(box));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
