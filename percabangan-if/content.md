---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
title: Percabangan dengan `if`
lead: "Membuat program yang bisa mengambil keputusan: melakukan hal berbeda tergantung pada keadaan."
footer: Pemrograman Dasar · Materi belajar mandiri, tidak dinilai. Kode Java dijalankan di browsermu dengan CheerpJ.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- menulis kondisi dengan operator perbandingan dan operator logika (`&&`, `||`, `!`),
- menggunakan `if`, `else`, dan `else if` untuk memilih di antara beberapa kemungkinan,
- membandingkan `String` dengan benar dan memeriksa nilai batas dalam soal cerita.
:::

:::howto title="Cara memakai halaman ini"
- Semua kode bisa **diubah dan dijalankan**. Tekan *▶ Jalankan* atau `Ctrl` + `Enter`. Tombol *↺ Reset* mengembalikan kode awal.
- Kode cukup ditulis sebagai baris-baris perintah. Halaman ini otomatis menambahkan `public class Main` dan `main(...)`, serta mengimpor `java.util.*`.
- Hasil program tampil di terminal di bawah kode, seperti jendela *Run* di IntelliJ. Jika program meminta input, ketik langsung di terminal lalu tekan `Enter`. Tombol *■ Stop* menghentikan program.
- **Bantuan mengetik**, seperti di IntelliJ: ketik `sout` lalu tekan `Tab` untuk menulis `System.out.println();` (ada juga `fori` untuk perulangan `for`). Kurung dan tanda kutip ditutup otomatis, dan `{` lalu `Enter` langsung menaruh `}` di baris sendiri. Saran nama muncul saat mengetik: pilih dengan `Enter`, tutup dengan `Esc`, atau buka sendiri dengan `Ctrl` + `Spasi`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
- Saat pertama dibuka, Java perlu dimuat beberapa detik. Tunggu sampai penanda di kanan atas menunjukkan **Java siap**.
:::

## 1. Program yang bisa memilih

Sejauh ini program kita selalu menjalankan semua baris dari atas ke bawah. Padahal di dunia nyata, banyak keputusan bergantung pada keadaan: *kalau hujan, bawa payung*; *kalau nilainya 70 atau lebih, mahasiswa lulus*.

Di Java, keputusan seperti itu ditulis dengan `if`. Jalankan program di bawah, lalu ketik nilainya langsung di terminal dan tekan `Enter`. Coba beberapa kali dengan nilai berbeda, misalnya `85` lalu `55`, dan perhatikan outputnya.

```java playground title="Lulus atau tidak?" stdin="85"
Scanner input = new Scanner(System.in);
System.out.print("Masukkan nilai: ");
int nilai = input.nextInt();

if (nilai >= 70) {
    System.out.println("Selamat, kamu lulus!");
} else {
    System.out.println("Belum lulus, tetap semangat.");
}
System.out.println("Terima kasih sudah mengecek nilai.");
```

Hanya **satu** dari dua pesan pertama yang dicetak, tergantung nilai yang dimasukkan. Baris terakhir berada di luar kurung kurawal `if`/`else`, jadi selalu dicetak.

## 2. Operator perbandingan

Kondisi dalam `if` adalah pertanyaan yang jawabannya hanya `true` (benar) atau `false` (salah). Hasilnya bertipe `boolean`. Pertanyaan itu biasanya dibuat dengan operator perbandingan.

| Operator | Arti | Contoh | Hasil |
|---|---|---|---|
| `==` | sama dengan | `5 == 5` | `true` |
| `!=` | tidak sama dengan | `5 != 3` | `true` |
| `>` | lebih dari | `2 > 7` | `false` |
| `<` | kurang dari | `2 < 7` | `true` |
| `>=` | lebih dari atau sama dengan | `70 >= 70` | `true` |
| `<=` | kurang dari atau sama dengan | `71 <= 70` | `false` |

:::tip
**Jangan tertukar:** satu tanda sama dengan (`=`) berarti *menyimpan nilai* ke variabel. Dua tanda sama dengan (`==`) berarti *membandingkan*.
:::

```java playground title="Mencoba perbandingan"
int umur = 19;
System.out.println(umur >= 17);
System.out.println(umur == 20);
System.out.println(umur != 20);

boolean dewasa = umur >= 17;
System.out.println("Dewasa? " + dewasa);
```

:::predict title="true atau false?"
```java
int stok = 0;
int harga = 15000;
System.out.println(stok > 0);
System.out.println(harga <= 15000);
System.out.println(stok == 0);
```
`stok > 0` salah karena stok bernilai 0. `harga <= 15000` benar karena 15000 sama dengan 15000, dan `<=` menerima "sama dengan". `stok == 0` benar.
:::

### Membandingkan `String`

Untuk teks (`String`), **jangan** memakai `==`. Gunakan `.equals(...)`. Operator `==` pada `String` memeriksa apakah keduanya *objek yang sama*, bukan apakah *isinya* sama.

:::predict title="== atau equals?" stdin="Sabtu"
```java
Scanner input = new Scanner(System.in);
String hari = input.next();

if (hari == "Sabtu") {
    System.out.println("Menurut ==: libur");
} else {
    System.out.println("Menurut ==: masuk kuliah");
}

if (hari.equals("Sabtu")) {
    System.out.println("Menurut equals: libur");
}
```
Input-nya `Sabtu`, tetapi `==` mengatakan *masuk kuliah*. Teks yang dibaca Scanner adalah objek baru, sehingga `==` menganggapnya berbeda dari `"Sabtu"` yang ditulis di kode, walaupun isinya sama. Selalu gunakan `hari.equals("Sabtu")` untuk membandingkan isi teks.
:::

## 3. Anatomi `if` dan `else`

<div class="anatomy">
  <div class="line"><span class="part p1">if</span> <span class="part p2">(nilai &gt;= 70)</span> <span class="part p3">{</span></div>
  <div class="line"><span class="part p4">    System.out.println("Lulus");</span></div>
  <div class="line"><span class="part p3">}</span> <span class="part p1">else</span> <span class="part p3">{</span></div>
  <div class="line"><span class="part p4">    System.out.println("Belum lulus");</span></div>
  <div class="line"><span class="part p3">}</span></div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong><code>if</code> / <code>else</code></strong>: kata kunci. <code>else</code> artinya "jika tidak", dan tidak memiliki kondisi sendiri.</li>
    <li style="--c:#c2741a"><strong>Kondisi</strong>: wajib ditulis di dalam tanda kurung <code>( )</code>, hasilnya <code>true</code> atau <code>false</code>.</li>
    <li style="--c:#1f7a4d"><strong>Kurung kurawal <code>{ }</code></strong>: menandai awal dan akhir setiap blok.</li>
    <li style="--c:#8a3fa0"><strong>Blok</strong>: perintah di dalam kurung kurawal hanya dijalankan jika cabangnya terpilih. Agar mudah dibaca, isinya ditulis menjorok 4 spasi.</li>
  </ul>
</div>

`else` boleh tidak ditulis. Tanpa `else`, program tidak melakukan apa-apa ketika kondisinya salah.

:::predict title="Mana yang dicetak?"
```java
int saldo = 20000;
int harga = 25000;
if (saldo >= harga) {
    System.out.println("Pembayaran berhasil");
    saldo = saldo - harga;
} else {
    System.out.println("Saldo tidak cukup");
}
System.out.println("Sisa saldo: " + saldo);
```
20000 tidak lebih dari atau sama dengan 25000, jadi kondisinya `false` dan blok `else` yang dijalankan. Kedua perintah di dalam blok `if` dilewati, termasuk pengurangan saldo, sehingga saldo tetap 20000.
:::

:::predict title="Titik koma yang menjebak"
```java
int suhu = 25;
if (suhu > 30); {
    System.out.println("Panas sekali!");
}
System.out.println("Selesai");
```
Hasilnya tetap mencetak `Panas sekali!`, padahal suhu hanya 25. Titik koma tepat setelah `if (suhu > 30)` dianggap Java sebagai perintah kosong, jadi `if` itu tidak melakukan apa-apa. Blok `{ ... }` sesudahnya menjadi blok biasa yang **selalu** dijalankan. Jangan pernah menulis titik koma tepat setelah `if (...)`.
:::

## 4. Banyak pilihan dengan `else if`

Kalau ada lebih dari dua kemungkinan, gunakan `else if`. Java memeriksa kondisi **dari atas ke bawah** dan hanya menjalankan cabang **pertama** yang benar. Cabang lain dilewati.

```java playground title="Kategori suhu" stdin="31"
Scanner input = new Scanner(System.in);
System.out.print("Suhu hari ini (°C): ");
int suhu = input.nextInt();

if (suhu >= 35) {
    System.out.println("Sangat panas, minum yang banyak!");
} else if (suhu >= 28) {
    System.out.println("Panas");
} else if (suhu >= 20) {
    System.out.println("Sejuk");
} else {
    System.out.println("Dingin");
}
```

Karena hanya cabang pertama yang benar yang dijalankan, **urutan kondisi sangat penting**. Coba tebak output program berikut, yang urutannya keliru.

:::predict title="Urutan yang keliru"
```java
int nilai = 92;
if (nilai >= 60) {
    System.out.println("C");
} else if (nilai >= 75) {
    System.out.println("B");
} else if (nilai >= 85) {
    System.out.println("A");
}
```
Hasilnya `C`, padahal 92 seharusnya mendapat A. Kondisi pertama, `92 >= 60`, sudah benar, jadi Java langsung mencetak C dan melewati semua `else if`. Untuk kondisi "lebih dari atau sama dengan", periksa batas yang **paling tinggi dulu**.
:::

## 5. Menggabungkan kondisi: `&&`, `||`, `!`

| Operator | Dibaca | Benar jika… | Contoh |
|---|---|---|---|
| `&&` | dan | **kedua** kondisi benar | `umur >= 17 && punyaKtp` |
| `\|\|` | atau | **salah satu** (atau keduanya) benar | `hari.equals("Sabtu") \|\| hari.equals("Minggu")` |
| `!` | tidak | kondisinya salah (membalik hasil) | `!sudahBayar` |

```java playground title="Syarat beasiswa" stdin="3.6\n85"
Scanner input = new Scanner(System.in);
System.out.print("IPK: ");
double ipk = input.nextDouble();
System.out.print("Kehadiran (%): ");
int kehadiran = input.nextInt();

if (ipk >= 3.5 && kehadiran >= 80) {
    System.out.println("Memenuhi syarat beasiswa");
} else {
    System.out.println("Belum memenuhi syarat beasiswa");
}
```

:::tip
**Coba sendiri:** jalankan lagi dengan IPK `3.8` dan kehadiran `70`. Lalu ganti `&&` menjadi `||` dan jalankan sekali lagi dengan input yang sama. Apa bedanya?
:::

## 6. Kesalahan yang sering terjadi

| Kesalahan | Contoh | Perbaikan |
|---|---|---|
| Kondisi tanpa tanda kurung | `if nilai >= 70 {` | `if (nilai >= 70) {` |
| Memakai `=` untuk membandingkan | `if (nilai = 100)` | `if (nilai == 100)` |
| Operator tertukar urutannya | `=>` atau `=<` | `>=` dan `<=` |
| Titik koma setelah `if` | `if (x > 10);` | `if (x > 10) {` |
| Membandingkan `String` dengan `==` | `if (jawab == "ya")` | `if (jawab.equals("ya"))` |
| Lupa titik koma di akhir perintah | `System.out.println("Lulus")` | `System.out.println("Lulus");` |
| Urutan `else if` keliru | batas rendah diperiksa lebih dulu | periksa batas tertinggi dulu |

:::exercise id=perbaiki-ujian title="Perbaiki kode" require=if
Mahasiswa boleh mengikuti ujian akhir jika kehadirannya **75% atau lebih**. Program di bawah seharusnya membaca persentase kehadiran dan mencetak `Boleh ikut ujian` atau `Tidak boleh ikut ujian`. Ada **empat** kesalahan. Temukan dan perbaiki semuanya.

```java starter
Scanner input = new Scanner(System.in);
int kehadiran = input.nextLine();
if kehadiran => 75 {
    System.out.println("Boleh ikut ujian")
} else {
    System.out.println("Tidak boleh ikut ujian");
}
```

```tests
- input: 80
  output: Boleh ikut ujian
- input: 60
  output: Tidak boleh ikut ujian
- input: 75
  output: Boleh ikut ujian
  hidden: true
```

```hint
Perbaiki satu per satu, lalu jalankan ulang setiap kali. Periksa method Scanner yang dipakai untuk membaca angka, tanda kurung di sekitar kondisi, penulisan operator, dan titik koma.
```

```solution
Scanner input = new Scanner(System.in);
int kehadiran = input.nextInt();
if (kehadiran >= 75) {
    System.out.println("Boleh ikut ujian");
} else {
    System.out.println("Tidak boleh ikut ujian");
}
```
:::

## 7. Latihan soal cerita

Sebelum menulis kode, garis bawahi kata-kata penting dalam cerita: *"atau lebih"*, *"lebih dari"*, *"dan"*, *"atau"*. Kata-kata ini menentukan operator yang tepat. Pikirkan juga **nilai batas**: apa yang terjadi tepat pada angka batasnya?

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input, termasuk beberapa uji tersembunyi untuk nilai batas. Teks yang kamu cetak dengan `System.out.print(...)` sebelum membaca input (misalnya `"Masukkan nilai: "`) ikut diperiksa, jadi **cetak hanya output yang diminta**, persis seperti contoh. Latihan ini tidak dinilai.
:::

:::progress
:::

:::exercise id=ganjil-genap title="Nomor antrean" require=if
Sebuah klinik membagi pasien ke dua ruang tunggu berdasarkan nomor antrean: nomor **genap** ke Ruang A, nomor **ganjil** ke Ruang B. Sebagai langkah pertama, buat program yang membaca sebuah bilangan bulat dan mencetak `Genap` atau `Ganjil`.

| Input | Output |
|---|---|
| `4` | `Genap` |
| `7` | `Ganjil` |

```java starter
Scanner input = new Scanner(System.in);
int nomor = input.nextInt();
```

```tests
- input: 4
  output: Genap
- input: 7
  output: Ganjil
- input: 0
  output: Genap
  hidden: true
- input: -3
  output: Ganjil
  hidden: true
```

```hint
Operator `%` menghasilkan sisa pembagian. Bilangan genap adalah bilangan yang sisa pembagiannya dengan 2 sama dengan 0. Hati-hati dengan bilangan negatif: di Java, `-3 % 2` hasilnya `-1`, bukan `1`. Memeriksa `== 0` aman untuk semua bilangan.
```

```solution
Scanner input = new Scanner(System.in);
int nomor = input.nextInt();
if (nomor % 2 == 0) {
    System.out.println("Genap");
} else {
    System.out.println("Ganjil");
}
```
:::

:::exercise id=tarif-parkir title="Tarif parkir" require=if
Tarif parkir mobil di sebuah mal adalah **Rp5.000 untuk 2 jam pertama**. Untuk setiap jam **setelah** 2 jam pertama, dikenakan tambahan Rp2.000 per jam. Lama parkir selalu berupa bilangan bulat dan paling sedikit 1 jam.

Buat program yang membaca lama parkir (dalam jam), lalu mencetak biayanya.

| Input | Output | Penjelasan |
|---|---|---|
| `1` | `Biaya parkir: 5000` | masih dalam 2 jam pertama |
| `5` | `Biaya parkir: 11000` | 5000 + 3 jam × 2000 |

```java starter
Scanner input = new Scanner(System.in);
int jam = input.nextInt();
```

```tests
- input: 1
  output: "Biaya parkir: 5000"
- input: 5
  output: "Biaya parkir: 11000"
- input: 2
  output: "Biaya parkir: 5000"
  hidden: true
- input: 3
  output: "Biaya parkir: 7000"
  hidden: true
```

```hint
Ada dua keadaan: lama parkir paling lama 2 jam, atau lebih dari 2 jam. Pada keadaan kedua, jumlah jam tambahan adalah `jam - 2`. Periksa juga hasilnya untuk tepat 2 jam.
```

```solution
Scanner input = new Scanner(System.in);
int jam = input.nextInt();
int biaya;
if (jam <= 2) {
    biaya = 5000;
} else {
    biaya = 5000 + (jam - 2) * 2000;
}
System.out.println("Biaya parkir: " + biaya);
```
:::

:::exercise id=nilai-huruf title="Nilai huruf" require="else if"
Program studi mengubah nilai angka menjadi nilai huruf dengan aturan berikut:

| Nilai angka | Nilai huruf |
|---|---|
| 85 atau lebih | A |
| 70 sampai 84 | B |
| 60 sampai 69 | C |
| 50 sampai 59 | D |
| di bawah 50 | E |

Buat program yang membaca nilai angka (bilangan bulat 0–100), lalu mencetak nilai hurufnya. Contoh: input `72` menghasilkan `Nilai huruf: B`.

```java starter
Scanner input = new Scanner(System.in);
int nilai = input.nextInt();
```

```tests
- input: 90
  output: "Nilai huruf: A"
- input: 72
  output: "Nilai huruf: B"
- input: 59
  output: "Nilai huruf: D"
- input: 85
  output: "Nilai huruf: A"
  hidden: true
- input: 49
  output: "Nilai huruf: E"
  hidden: true
- input: 60
  output: "Nilai huruf: C"
  hidden: true
```

```hint
Ingat contoh "Urutan yang keliru" di bagian 4. Mulailah dari batas tertinggi (85), lalu turun. Karena `else if` hanya diperiksa jika kondisi sebelumnya salah, kamu tidak perlu menulis batas atasnya, misalnya `nilai <= 84`.
```

```solution
Scanner input = new Scanner(System.in);
int nilai = input.nextInt();
String huruf;
if (nilai >= 85) {
    huruf = "A";
} else if (nilai >= 70) {
    huruf = "B";
} else if (nilai >= 60) {
    huruf = "C";
} else if (nilai >= 50) {
    huruf = "D";
} else {
    huruf = "E";
}
System.out.println("Nilai huruf: " + huruf);
```
:::

:::exercise id=diskon-kafe title="Diskon kafe" require=if
Kafe "Kopi Kampus" memberi diskon dengan aturan berikut:

- Pelanggan yang **member dan** belanjanya **Rp100.000 atau lebih** mendapat diskon **15%**.
- Pelanggan yang **hanya memenuhi salah satu** syarat itu (member, *atau* belanja Rp100.000 atau lebih) mendapat diskon **10%**.
- Selain itu, tidak ada diskon.

Program membaca dua baris input: total belanja (bilangan bulat), lalu status member (`ya` atau `tidak`, selalu huruf kecil). Cetak total yang harus dibayar sebagai **bilangan bulat**.

| Input | Output |
|---|---|
| `120000`<br>`tidak` | `Total bayar: 108000` |
| `200000`<br>`ya` | `Total bayar: 170000` |

```java starter
Scanner input = new Scanner(System.in);
int total = input.nextInt();
String member = input.next();
```

```tests
- input: |
    120000
    tidak
  output: "Total bayar: 108000"
- input: |
    50000
    ya
  output: "Total bayar: 45000"
- input: |
    200000
    ya
  output: "Total bayar: 170000"
- input: |
    80000
    tidak
  output: "Total bayar: 80000"
- input: |
    100000
    tidak
  output: "Total bayar: 90000"
  hidden: true
```

```hint
Tentukan dulu besar diskonnya (15, 10, atau 0) dengan `if`/`else if`/`else`. Kasus 15% harus diperiksa **lebih dulu**, karena pelanggan yang memenuhi kedua syarat juga memenuhi "salah satu syarat". Bandingkan status member dengan `member.equals("ya")`, bukan `==`. Agar hasilnya bilangan bulat, hitung dengan `total * (100 - diskon) / 100`.
```

```solution
Scanner input = new Scanner(System.in);
int total = input.nextInt();
String member = input.next();

int diskon;
if (member.equals("ya") && total >= 100000) {
    diskon = 15;
} else if (member.equals("ya") || total >= 100000) {
    diskon = 10;
} else {
    diskon = 0;
}

int bayar = total * (100 - diskon) / 100;
System.out.println("Total bayar: " + bayar);
```
:::

## Ringkasan

- Kondisi menghasilkan `true` atau `false` dan ditulis di dalam tanda kurung: `if (kondisi) { ... }`. Gunakan `==` untuk membandingkan angka, bukan `=`.
- `if` menjalankan bloknya hanya jika kondisinya benar. `else` menangani semua keadaan lainnya.
- `else if` diperiksa dari atas ke bawah, dan hanya cabang pertama yang benar yang dijalankan. Urutkan kondisi dengan hati-hati.
- `&&` butuh kedua kondisi benar, `||` cukup salah satu, dan `!` membalik hasilnya.
- Bandingkan `String` dengan `.equals(...)`, jangan dengan `==`. Jangan menulis titik koma tepat setelah `if (...)`.
- Selalu uji programmu pada nilai batas, misalnya tepat 70, tepat 2 jam, atau tepat Rp100.000.

Topik berikutnya: [Perulangan dengan for](../perulangan-for/).
