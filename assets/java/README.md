# Java di browser

File di folder ini dipakai oleh halaman dengan `language: java` (lihat `assets/js/java-runner.js`).

| File | Isi |
|---|---|
| `tools.jar` | Compiler Java 8 (`javac`) dari OpenJDK. Hanya dipakai jika sebuah halaman memilih `java_version: 8`. Untuk Java 11 ke atas (bawaan: Java 25), compiler sudah ada di dalam [CheerpJ](https://cheerpj.com). Lisensi OpenJDK: GPL v2 dengan Classpath Exception. |
| `pgrunner.jar` | Program kecil yang menjalankan kode mahasiswa: input dari kotak Input, menangkap output, batas waktu, dan `System.exit()`. |
| `src/PgRunner.java`, `src/PgGuard.java` | Kode sumber `pgrunner.jar`. `PgGuard` menghentikan perulangan tanpa henti dan menggantikan `System.exit()`. |

Membuat ulang `pgrunner.jar` (butuh JDK 9 atau lebih baru):

```
javac --release 8 -d build src/PgRunner.java src/PgGuard.java
cd build && jar cf ../pgrunner.jar *.class
```

Jangan ubah atau hapus file ini kecuali paham dampaknya.
