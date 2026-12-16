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
      check: (r) => r.error && r.error.startsWith("ArithmeticException") && r.stdout.trim() === "sebelum" && /Main\.java:4\)/.test(r.stderr),
      detail: true,
    },
    {
      name: "Nomor baris error di dalam perulangan",
      code: 'int[] nilai = {80, 90, 70};\nint total = 0;\nfor (int i = 0; i <= nilai.length; i++) {\n    total += nilai[i];\n}\nSystem.out.println(total);',
      check: (r) => r.error && r.error.startsWith("ArrayIndexOutOfBounds") && /Main\.java:4\)/.test(r.stderr),
      detail: true,
    },
    {
      name: "Nomor baris error di dalam method lain",
      code: 'public class Main {\n    static int bagi(int a, int b) {\n        return a / b;\n    }\n\n    public static void main(String[] args) {\n        System.out.println("hasil:");\n        System.out.println(bagi(10, 0));\n    }\n}',
      check: (r) => r.error && r.error.startsWith("ArithmeticException") && /Main\.java:3\)/.test(r.stderr),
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
      name: "Java modern: var dan String.repeat()",
      minVersion: 11,
      code: 'var garis = "=-".repeat(3);\nSystem.out.println(garis);',
      check: (r) => r.stdout.trim() === "=-=-=-",
    },
    {
      name: "Java modern: switch dengan tanda panah",
      minVersion: 14,
      code: 'int hari = 3;\nString nama = switch (hari) {\n    case 1 -> "Senin";\n    case 3 -> "Rabu";\n    default -> "?";\n};\nSystem.out.println(nama);',
      check: (r) => r.stdout.trim() === "Rabu",
    },
    {
      name: "Java modern: text block dan record",
      minVersion: 16,
      code: 'record Titik(int x, int y) {}\nString teks = """\n    Halo\n    Dunia\n    """;\nSystem.out.print(teks);\nSystem.out.println(new Titik(1, 2));',
      check: (r) => r.stdout === "Halo\nDunia\nTitik[x=1, y=2]\n",
    },
    {
      name: "Java 25: void main() tanpa class",
      minVersion: 25,
      code: 'void main() {\n    IO.println("Halo dari Java 25");\n}',
      check: (r) => r.stdout.trim() === "Halo dari Java 25",
      detail: true,
    },
    {
      name: "Java 25: method lain di luar class dan Scanner tanpa import",
      minVersion: 25,
      code: 'int kuadrat(int x) {\n    return x * x;\n}\n\nvoid main() {\n    Scanner input = new Scanner(System.in);\n    int n = input.nextInt();\n    System.out.println(kuadrat(n));\n}',
      stdin: "7",
      check: (r) => r.stdout.trim() === "49",
      detail: true,
    },
    {
      name: "Java 25: IO.readln() membaca kotak Input",
      minVersion: 25,
      code: 'void main() {\n    String nama = IO.readln("Nama: ");\n    IO.println("Halo, " + nama);\n}',
      stdin: "Budi",
      check: (r) => r.stdout.includes("Halo, Budi"),
      detail: true,
    },
    {
      name: "Terminal interaktif: mengetik input saat program berjalan",
      interactive: true,
      code: 'Scanner in = new Scanner(System.in);\nSystem.out.print("A: ");\nint a = in.nextInt();\nSystem.out.print("B: ");\nint b = in.nextInt();\nSystem.out.println("Jumlah: " + (a + b));',
      typed: ["4", "5"],
      check: (r) => !r.error && r.stdout.includes("A: ") && r.stdout.includes("Jumlah: 9"),
      detail: true,
    },
    {
      name: "Terminal interaktif: menunggu input 6 detik tidak dihitung batas waktu",
      interactive: true,
      code: 'Scanner in = new Scanner(System.in);\nSystem.out.print("Nama: ");\nString n = in.next();\nSystem.out.println("Halo " + n);',
      typed: ["Rina"],
      typeDelay: 6000,
      check: (r) => !r.error && r.stdout.includes("Halo Rina"),
      detail: true,
    },
    {
      name: "Terminal interaktif: tombol Stop saat menunggu input",
      interactive: true,
      code: 'Scanner in = new Scanner(System.in);\nSystem.out.print("Angka: ");\nint x = in.nextInt();\nSystem.out.println(x);',
      stopAfter: 800,
      check: (r) => r.error && r.error.startsWith("Stopped"),
      detail: true,
    },
    {
      name: "Terminal interaktif: tombol Stop saat infinite loop",
      interactive: true,
      code: 'long i = 0;\nwhile (true) {\n    i++;\n}',
      stopAfter: 1500,
      check: (r) => r.error && r.error.startsWith("Stopped"),
      detail: true,
    },
    {
      name: "Terminal interaktif: tombol Stop saat kode masih dikompilasi",
      interactive: true,
      code: 'System.out.println("tidak boleh tampil");',
      stopEarly: 100,
      check: (r) => r.error && r.error.startsWith("Stopped") && !r.stdout,
      detail: true,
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
    lines.push("Versi Java: " + (runner.javaVersion || 8) + " | Terminal interaktif: " + (runner.interactive ? "ya" : "tidak (memakai kotak Input)"));
    lines.push("Memuat Java: " + fmt(runner.timing.init) + " | Kompilasi pertama (pemanasan): " + fmt(runner.timing.warmup));

    let passed = 0;
    for (const t of TESTS) {
      const row = document.createElement("tr");
      row.innerHTML = "<td></td><td>…</td><td></td><td></td>";
      row.children[0].textContent = t.name;
      tbody.append(row);
      summary.textContent = "Menjalankan: " + t.name;
      if (t.minVersion && (runner.javaVersion || 8) < t.minVersion) {
        row.children[1].textContent = "– dilewati (butuh Java " + t.minVersion + ")";
        lines.push("DILEWATI " + t.name + " (butuh Java " + t.minVersion + ")");
        continue;
      }
      if (t.interactive && !runner.interactive) {
        row.children[1].textContent = "– dilewati (terminal interaktif tidak tersedia)";
        lines.push("DILEWATI " + t.name + " (terminal interaktif tidak tersedia; memakai kotak Input)");
        continue;
      }
      let r;
      if (t.interactive) {
        const typed = (t.typed || []).slice();
        let stopTimer = null;
        r = await runner.run(t.code, "", {
          interactive: true,
          onStart: () => {
            if (t.stopEarly) stopTimer = setTimeout(() => runner.stop(), t.stopEarly);
          },
          onRunStart: () => {
            if (t.stopAfter) stopTimer = setTimeout(() => runner.stop(), t.stopAfter);
          },
          onInputRequest: () => {
            if (!typed.length) return;
            const next = typed.shift();
            setTimeout(() => runner.sendInput(next + "\n"), t.typeDelay || 200);
          },
        });
        clearTimeout(stopTimer);
      } else {
        r = await runner.run(t.code, t.stdin || "", {});
      }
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
    const ran = TESTS.filter((t) => (!t.minVersion || (runner.javaVersion || 8) >= t.minVersion) && (!t.interactive || runner.interactive)).length;
    summary.textContent = "Java " + (runner.javaVersion || 8) + ": " + passed + " dari " + ran + " uji lulus. Memuat Java " + fmt(runner.timing.init) +
      ", kompilasi pertama " + fmt(runner.timing.warmup) + ".";
    lines.splice(3, 0, "Hasil: " + passed + "/" + ran);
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
