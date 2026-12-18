---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
title: Perulangan dengan `for`
lead: Membuat komputer mengerjakan hal yang sama berulang kali, tanpa menulis kode yang sama berulang kali.
footer: Pemrograman Dasar · Materi belajar mandiri, tidak dinilai. Kode Java dijalankan di browsermu dengan CheerpJ.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- menulis perulangan `for` dan menjelaskan tiga bagian di kepalanya,
- menggunakan variabel akumulator untuk menjumlahkan atau menghitung sesuatu di dalam perulangan,
- menggabungkan `for` dengan `if` untuk menyelesaikan soal cerita.
:::

:::howto title="Cara memakai halaman ini"
- Semua kode di halaman ini bisa **diubah dan dijalankan**. Tekan *▶ Jalankan* atau `Ctrl` + `Enter`.
- Jangan takut merusak kode. Tombol *↺ Reset* selalu mengembalikan kode awal.
- Kode cukup ditulis sebagai baris-baris perintah. Halaman ini otomatis menambahkan `public class Main` dan `main(...)`, serta mengimpor `java.util.*`.
- Hasil program tampil di terminal di bawah kode, seperti jendela *Run* di IntelliJ. Jika program meminta input, ketik langsung di terminal lalu tekan `Enter`. Tombol *■ Stop* menghentikan program.
- **Bantuan mengetik**, seperti di IntelliJ: ketik `sout` lalu tekan `Tab` untuk menulis `System.out.println();` (ada juga `fori` untuk perulangan `for`). Kurung dan tanda kutip ditutup otomatis, dan `{` lalu `Enter` langsung menaruh `}` di baris sendiri. Saran nama muncul saat mengetik: pilih dengan `Enter`, tutup dengan `Esc`, atau buka sendiri dengan `Ctrl` + `Spasi`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode. Menebak dulu membuatmu benar-benar membaca kode.
- Program yang berjalan lebih dari 5 detik, misalnya karena perulangannya tidak pernah berhenti, dihentikan otomatis.
:::

## 1. Mengapa perlu perulangan?

Bayangkan kamu diminta mencetak "Selamat pagi!" sebanyak 5 kali. Tanpa perulangan, kodenya seperti ini:

```java playground title="Tanpa perulangan"
System.out.println("Selamat pagi!");
System.out.println("Selamat pagi!");
System.out.println("Selamat pagi!");
System.out.println("Selamat pagi!");
System.out.println("Selamat pagi!");
```

Bagaimana kalau 100 kali? Atau sebanyak angka yang dimasukkan pengguna? Menyalin baris yang sama tidak lagi masuk akal. Dengan `for`, kodenya cukup tiga baris:

```java playground title="Dengan perulangan for"
for (int i = 0; i < 5; i++) {
    System.out.println("Selamat pagi!");
}
```

:::tip
**Coba sendiri:** ubah angka `5` menjadi `100`, lalu jalankan lagi. Kemudian ubah isi `println` menjadi `System.out.println("Selamat pagi ke-" + i);`. Apa yang kamu perhatikan tentang nilai `i`?
:::

## 2. Anatomi perulangan `for`

<div class="anatomy">
  <div class="line"><span class="part p1">for</span> (<span class="part p2">int i = 0</span>; <span class="part p3">i &lt; 5</span>; <span class="part p4">i++</span>) {</div>
  <div class="line">    System.out.println(i);</div>
  <div class="line">}</div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong><code>for</code></strong>: kata kunci perulangan. Kepalanya berisi tiga bagian di dalam tanda kurung, dipisahkan titik koma.</li>
    <li style="--c:#c2741a"><strong>Inisialisasi <code>int i = 0</code></strong>: dijalankan <strong>sekali</strong> di awal. Membuat variabel penghitung.</li>
    <li style="--c:#1f7a4d"><strong>Kondisi <code>i &lt; 5</code></strong>: diperiksa <strong>sebelum setiap putaran</strong>. Selama benar, badan perulangan dijalankan.</li>
    <li style="--c:#8a3fa0"><strong>Perubahan <code>i++</code></strong>: dijalankan <strong>setelah setiap putaran</strong>. <code>i++</code> artinya <code>i = i + 1</code>.</li>
  </ul>
</div>

Semua perintah di dalam kurung kurawal `{ }` adalah **badan perulangan** dan diulang di setiap putaran. Perintah setelah `}` dijalankan *setelah* perulangan selesai.

:::predict title="Di dalam atau di luar perulangan?"
```java
for (int i = 0; i < 3; i++) {
    System.out.println("Halo");
}
System.out.println("Selesai");
```
`System.out.println("Halo")` berada di dalam kurung kurawal, jadi diulang 3 kali (untuk `i` = 0, 1, 2). `System.out.println("Selesai")` berada setelah `}`, jadi hanya dijalankan sekali setelah perulangan selesai.
:::

## 3. Mengatur awal, akhir, dan langkah

Dengan mengubah tiga bagian di kepala `for`, kita bisa menghitung dari mana saja, sampai mana saja, dengan langkah berapa saja.

| Kepala `for` | Nilai `i` yang dilalui |
|---|---|
| `for (int i = 0; i < 5; i++)` | 0, 1, 2, 3, 4 |
| `for (int i = 1; i <= 5; i++)` | 1, 2, 3, 4, 5 |
| `for (int i = 0; i < 10; i += 2)` | 0, 2, 4, 6, 8 |
| `for (int i = 5; i > 0; i--)` | 5, 4, 3, 2, 1 |

Perhatikan bedanya `<` dan `<=`. Untuk menghitung 1 sampai 10, tulis `i = 1; i <= 10` atau `i = 1; i < 11`.

```java playground title="Eksperimen dengan kepala for"
// Ubah angka-angka di kepala for dan lihat hasilnya
for (int i = 1; i <= 5; i++) {
    System.out.print(i + " ");
}
System.out.println();

for (int i = 0; i < 10; i += 2) {
    System.out.print(i + " ");
}
System.out.println();
```

:::predict title="Langkah 3"
```java
for (int i = 2; i < 11; i += 3) {
    System.out.println(i);
}
```
Mulai dari 2, lalu bertambah 3: 2, 5, 8. Langkah berikutnya adalah 11, tetapi kondisi `11 < 11` salah, jadi perulangan berhenti dan 11 tidak dicetak.
:::

:::predict title="Hitung mundur"
```java
for (int i = 5; i > 0; i--) {
    System.out.println(i);
}
System.out.println("Mulai!");
```
`i--` artinya `i = i - 1`, jadi nilainya berkurang: 5, 4, 3, 2, 1. Saat `i` menjadi 0, kondisi `0 > 0` salah, jadi 0 tidak dicetak.
:::

## 4. Akumulator: menjumlahkan di dalam perulangan

Banyak soal meminta kita menjumlahkan atau menghitung sesuatu. Polanya selalu sama:

1. Siapkan variabel penampung **sebelum** perulangan, biasanya bernilai `0`.
2. Tambahkan nilainya **di dalam** perulangan.
3. Cetak hasilnya **setelah** perulangan selesai.

:::predict title="Berapa nilai total?"
```java
int total = 0;
for (int angka = 1; angka < 5; angka++) {
    total = total + angka;
}
System.out.println(total);
```
Telusuri setiap putaran:

| Putaran | `angka` | `total` sesudah putaran |
|---|---|---|
| 1 | 1 | 0 + 1 = 1 |
| 2 | 2 | 1 + 2 = 3 |
| 3 | 3 | 3 + 3 = 6 |
| 4 | 4 | 6 + 4 = 10 |

Kondisinya `angka < 5`, jadi perulangan berhenti sebelum 5. Hasilnya 10, bukan 15.
:::

Program di bawah membaca input dengan `Scanner`. Jalankan, lalu ketik angkanya di terminal dan tekan `Enter`. Coba lagi dengan angka lain.

```java playground title="Jumlah 1 sampai n" stdin="10"
Scanner input = new Scanner(System.in);
System.out.print("Sampai angka berapa? ");
int n = input.nextInt();

int total = 0;
for (int i = 1; i <= n; i++) {
    total = total + i;
}
System.out.println("Jumlah 1 sampai " + n + " adalah " + total);
```

:::tip
**Cara singkat:** `total = total + i;` bisa ditulis `total += i;`. Keduanya sama persis.
:::

## 5. Perulangan pada teks dan daftar

Perulangan juga bisa dipakai untuk memeriksa setiap huruf dalam teks. `kata.length()` adalah panjang teks, dan `kata.charAt(i)` adalah huruf pada posisi `i`. Posisi pertama adalah 0.

```java playground title="Melewati huruf dan isi daftar"
String kata = "Java";
for (int i = 0; i < kata.length(); i++) {
    System.out.println("Huruf ke-" + i + ": " + kata.charAt(i));
}

// Untuk melewati setiap isi array, ada bentuk for yang lebih ringkas
String[] daftarMenu = {"nasi goreng", "mie ayam", "soto"};
for (String menu : daftarMenu) {
    System.out.println("Menu hari ini: " + menu);
}
```

### Menggabungkan `for` dan `if`

Di setiap putaran, kita bisa memeriksa sebuah kondisi. Contoh: menghitung bilangan genap dari 1 sampai 20.

```java playground title="Menghitung bilangan genap"
int banyakGenap = 0;
for (int angka = 1; angka <= 20; angka++) {
    if (angka % 2 == 0) {
        banyakGenap++;
    }
}
System.out.println("Banyak bilangan genap: " + banyakGenap);
```

:::predict title="Berapa huruf a?"
```java
String kata = "banana";
int jumlah = 0;
for (int i = 0; i < kata.length(); i++) {
    if (kata.charAt(i) == 'a') {
        jumlah++;
    }
}
System.out.println(jumlah);
```
Perulangan memeriksa setiap huruf: b, a, n, a, n, a. Huruf `'a'` muncul 3 kali, jadi `jumlah` bernilai 3. Perhatikan tanda kutip tunggal: `'a'` adalah satu karakter (`char`), dan karakter boleh dibandingkan dengan `==`.
:::

## 6. Kesalahan yang sering terjadi

| Kesalahan | Contoh | Perbaikan |
|---|---|---|
| Koma di kepala `for` | `for (int i = 0, i < 5, i++)` | pisahkan dengan titik koma: `for (int i = 0; i < 5; i++)` |
| Titik koma setelah kepala `for` | `for (int i = 0; i < 5; i++);` | hapus titik koma sebelum `{` |
| Salah batas akhir | `i < 10` untuk 1 sampai 10 | `i <= 10` |
| Mencetak hasil di dalam perulangan | total tercetak berkali-kali | pindahkan `println` ke luar `}` |
| Akumulator dibuat di dalam perulangan | `int total = 0;` di dalam `for` | buat `int total = 0;` sebelum `for` |
| Perulangan tidak pernah berhenti | `for (int i = 0; i < 5; i--)` | pastikan `i` bergerak menuju batasnya |

:::predict title="Titik koma yang menjebak"
```java
int jumlah = 0;
for (int i = 0; i < 5; i++); {
    jumlah++;
}
System.out.println(jumlah);
```
Hasilnya `1`, bukan `5`. Titik koma setelah kepala `for` dianggap Java sebagai badan perulangan yang kosong. Perulangan itu berputar 5 kali tanpa melakukan apa-apa, lalu blok `{ jumlah++; }` dijalankan **sekali** sebagai blok biasa.
:::

:::exercise id=perbaiki-jumlah title="Perbaiki kode" require=for
Program di bawah seharusnya membaca angka `n`, lalu mencetak jumlah 1 sampai `n` **satu kali saja**. Ada **empat** kesalahan di dalamnya. Temukan dan perbaiki semuanya.

Contoh: jika input `5`, output harus `Jumlah: 15`.

```java starter
Scanner input = new Scanner(System.in);
int n = input.nextInt();
int total = 0
for (int i = 1, i < n, i++) {
    total = total + i;
    System.out.println("Jumlah: " + total);
}
```

```tests
- input: 5
  output: "Jumlah: 15"
- input: 1
  output: "Jumlah: 1"
- input: 100
  output: "Jumlah: 5050"
  hidden: true
```

```hint
Jalankan dulu kodenya dan baca pesan errornya. Setelah satu error diperbaiki, jalankan lagi untuk menemukan error berikutnya. Dua kesalahan terakhir tidak memunculkan error, tetapi hasilnya salah: periksa batas akhir perulangan dan posisi `println`.
```

```solution
Scanner input = new Scanner(System.in);
int n = input.nextInt();
int total = 0;
for (int i = 1; i <= n; i++) {
    total = total + i;
}
System.out.println("Jumlah: " + total);
```
:::

## 7. Latihan soal cerita

Baca setiap cerita dengan teliti. Sebelum menulis kode, tanyakan pada dirimu: *apa inputnya, apa yang diulang, dan apa outputnya?*

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input dan membandingkan outputnya. Teks yang kamu cetak sebelum membaca input (misalnya `"Masukkan angka: "`) ikut diperiksa, jadi **cetak hanya output yang diminta**, persis seperti contoh. Latihan ini tidak dinilai, jadi coba sebanyak yang kamu perlukan.
:::

:::progress
:::

:::exercise id=tabel-perkalian title="Tabel perkalian Bu Sari" require=for
Bu Sari, guru kelas 3 SD, ingin mencetak tabel perkalian untuk murid-muridnya. Ia cukup mengetik satu angka, lalu program mencetak perkalian angka itu dengan 1 sampai 10.

| Input | Output |
|---|---|
| `3` | `3 x 1 = 3`<br>`3 x 2 = 6`<br>…<br>`3 x 10 = 30` |

```java starter
Scanner input = new Scanner(System.in);
int angka = input.nextInt();
// Tulis perulanganmu di bawah ini
```

```tests
- input: 3
  output: |
    3 x 1 = 3
    3 x 2 = 6
    3 x 3 = 9
    3 x 4 = 12
    3 x 5 = 15
    3 x 6 = 18
    3 x 7 = 21
    3 x 8 = 24
    3 x 9 = 27
    3 x 10 = 30
- input: 7
  output: |
    7 x 1 = 7
    7 x 2 = 14
    7 x 3 = 21
    7 x 4 = 28
    7 x 5 = 35
    7 x 6 = 42
    7 x 7 = 49
    7 x 8 = 56
    7 x 9 = 63
    7 x 10 = 70
- input: 12
  hidden: true
  output: |
    12 x 1 = 12
    12 x 2 = 24
    12 x 3 = 36
    12 x 4 = 48
    12 x 5 = 60
    12 x 6 = 72
    12 x 7 = 84
    12 x 8 = 96
    12 x 9 = 108
    12 x 10 = 120
```

```hint
Yang berubah di setiap baris hanyalah pengalinya, dari 1 sampai 10. Untuk menggabungkan teks dan angka, gunakan `+`. Beri tanda kurung pada perkaliannya: `angka + " x " + i + " = " + (angka * i)`.
```

```solution
Scanner input = new Scanner(System.in);
int angka = input.nextInt();
for (int i = 1; i <= 10; i++) {
    System.out.println(angka + " x " + i + " = " + (angka * i));
}
```
:::

:::exercise id=tabungan-rina title="Tabungan Rina" require=for
Rina mulai menabung untuk membeli laptop. Pada minggu pertama ia menabung Rp10.000. Setiap minggu berikutnya, ia menabung Rp5.000 **lebih banyak** daripada minggu sebelumnya: minggu ke-2 Rp15.000, minggu ke-3 Rp20.000, dan seterusnya.

Buat program yang membaca jumlah minggu, lalu mencetak total tabungan Rina setelah minggu tersebut.

| Input | Output | Penjelasan |
|---|---|---|
| `3` | `Total tabungan: 45000` | 10000 + 15000 + 20000 |

```java starter
Scanner input = new Scanner(System.in);
int minggu = input.nextInt();
```

```tests
- input: 1
  output: "Total tabungan: 10000"
- input: 3
  output: "Total tabungan: 45000"
- input: 10
  output: "Total tabungan: 325000"
  hidden: true
```

```hint
Ada dua nilai yang berubah: *setoran minggu ini* (naik 5000 setiap putaran) dan *total tabungan* (bertambah sebesar setoran). Siapkan keduanya sebelum perulangan.
```

```solution
Scanner input = new Scanner(System.in);
int minggu = input.nextInt();
int setoran = 10000;
int total = 0;
for (int m = 1; m <= minggu; m++) {
    total = total + setoran;
    setoran = setoran + 5000;
}
System.out.println("Total tabungan: " + total);
```
:::

:::exercise id=segitiga-bintang title="Hiasan segitiga" require=for
Dimas sedang membuat hiasan teks untuk spanduk acara kampus. Ia ingin segitiga dari tanda bintang: baris pertama berisi 1 bintang, baris kedua 2 bintang, dan seterusnya sampai sebanyak angka yang dimasukkan.

| Input | Output |
|---|---|
| `3` | `*`<br>`**`<br>`***` |

```java starter
Scanner input = new Scanner(System.in);
int tinggi = input.nextInt();
```

```tests
- input: 3
  output: |
    *
    **
    ***
- input: 1
  output: "*"
- input: 5
  hidden: true
  output: |
    *
    **
    ***
    ****
    *****
```

```hint
Gunakan dua perulangan bersarang. Perulangan luar menghitung baris (1 sampai `tinggi`). Perulangan dalam mencetak bintang sebanyak nomor barisnya dengan `System.out.print("*")`, lalu pindah baris dengan `System.out.println()`.
```

```solution
Scanner input = new Scanner(System.in);
int tinggi = input.nextInt();
for (int baris = 1; baris <= tinggi; baris++) {
    for (int b = 1; b <= baris; b++) {
        System.out.print("*");
    }
    System.out.println();
}
```
:::

:::exercise id=rekap-kelulusan title="Rekap kelulusan" require=for
Pak Budi selesai memeriksa ujian. Mahasiswa dinyatakan **lulus jika nilainya 70 atau lebih**. Program menerima input berupa banyaknya mahasiswa, lalu nilai setiap mahasiswa satu per satu. Setelah semua nilai dimasukkan, program mencetak banyaknya mahasiswa yang lulus dan tidak lulus.

| Input | Output |
|---|---|
| `4`<br>`80`<br>`65`<br>`70`<br>`90` | `Lulus: 3`<br>`Tidak lulus: 1` |

Baris pertama input (`4`) adalah banyaknya mahasiswa, bukan nilai.

```java starter
Scanner input = new Scanner(System.in);
int banyak = input.nextInt();
```

```tests
- input: |
    4
    80
    65
    70
    90
  output: |
    Lulus: 3
    Tidak lulus: 1
- input: |
    3
    50
    60
    69
  output: |
    Lulus: 0
    Tidak lulus: 3
- input: |
    1
    70
  output: |
    Lulus: 1
    Tidak lulus: 0
  hidden: true
  label: nilai tepat 70
```

```hint
`input.nextInt()` untuk nilai harus berada **di dalam** perulangan, karena ada satu nilai untuk setiap mahasiswa. Perhatikan juga kata "70 atau lebih": operator mana yang tepat, `>` atau `>=`?
```

```solution
Scanner input = new Scanner(System.in);
int banyak = input.nextInt();
int lulus = 0;
for (int i = 0; i < banyak; i++) {
    int nilai = input.nextInt();
    if (nilai >= 70) {
        lulus++;
    }
}
System.out.println("Lulus: " + lulus);
System.out.println("Tidak lulus: " + (banyak - lulus));
```
:::

## Ringkasan

- `for (inisialisasi; kondisi; perubahan) { ... }` mengulang badan perulangan selama kondisinya benar.
- Inisialisasi dijalankan sekali, kondisi diperiksa sebelum setiap putaran, dan perubahan dijalankan setelah setiap putaran.
- Perhatikan batas akhir: `i < 10` berhenti di 9, `i <= 10` berhenti di 10.
- Pola akumulator: siapkan sebelum perulangan, ubah di dalam, cetak setelahnya.
- `kata.length()` dan `kata.charAt(i)` dipakai untuk melewati setiap huruf. `for (String x : array)` melewati setiap isi array.
- Jangan menulis titik koma tepat setelah kepala `for (...)`.

Topik sebelumnya: [Percabangan dengan if](../percabangan-if/).
