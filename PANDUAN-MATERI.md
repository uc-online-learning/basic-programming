# Panduan Menulis Materi Interaktif

Panduan ini untuk dosen yang ingin menambah atau mengubah materi di halaman interaktif Pemrograman Dasar. Materi ditulis dalam file **Markdown** (`.md`), jadi tidak perlu menulis HTML, CSS, atau JavaScript. Kode di materi adalah **Java**, dan dijalankan langsung di browser mahasiswa.

---

## 1. Cara kerjanya

Setiap topik adalah satu folder yang berisi dua file:

```
nama-topik/
├── index.html    ← sama untuk semua topik, JANGAN diubah
└── content.md    ← isi materi, ini yang Anda tulis
```

Saat mahasiswa membuka halaman, `index.html` membaca `content.md` lalu menampilkannya sebagai halaman interaktif. Kode yang bisa dijalankan, latihan dengan pemeriksaan otomatis, daftar isi di kiri, dan progres latihan semuanya dibuat otomatis.

Struktur lengkap repositori:

```
basic-programming/
├── .nojekyll             ← wajib ada (lihat bagian 9)
├── index.html            ← beranda mata kuliah
├── content.md            ← daftar topik di beranda
├── PANDUAN-MATERI.md     ← panduan ini
├── template-topik/       ← contoh semua jenis blok, untuk disalin
├── percabangan-if/
├── perulangan-for/
└── assets/               ← tampilan dan mesin Java, jangan diubah
```

---

## 2. Membuat topik baru

1. **Salin folder `template-topik`**, lalu ganti namanya. Gunakan huruf kecil dan tanda `-`, tanpa spasi, misalnya `string-dasar`. Nama folder menjadi bagian dari alamat halaman, jadi jangan diganti lagi setelah dipasang di Moodle.
2. **Ubah `content.md`** di folder baru. `index.html` tidak perlu disentuh.
3. **Hubungkan topik ke peta materi.** Buka `content.md` di folder utama, cari sesi yang sesuai di blok `:::course`, lalu tambahkan `folder:` (lihat bagian 7).
4. **Periksa hasilnya** di komputer Anda (lihat bagian 8).
5. **Unggah ke GitHub** (lihat bagian 9).

Alamat halaman topik baru: `https://uc-online-learning.github.io/basic-programming/string-dasar/`

---

## 3. Bagian atas file (identitas halaman)

Setiap `content.md` diawali blok di antara dua garis `---`:

```yaml
---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
title: Perulangan dengan `for`
lead: Satu kalimat pembuka di bawah judul.
---
```

| Kunci | Fungsi |
|---|---|
| `language` | Bahasa pemrograman halaman. Tulis `language: java`. **Wajib** untuk halaman Java; tanpa baris ini, kode dijalankan sebagai Python. |
| `java_version` | Versi Java untuk halaman ini (opsional). Bawaannya 25. |
| `title` | Judul besar halaman. Boleh memakai `kode`. |
| `eyebrow` | Teks kecil di atas judul. |
| `lead` | Kalimat pembuka di bawah judul. |
| `course` | Nama mata kuliah, ditampilkan di judul tab browser. |
| `footer` | Teks di bagian bawah halaman (opsional). |
| `progress` | Tulis `progress: false` jika tidak ingin ada bilah progres latihan (opsional). |

Jika teksnya mengandung titik dua diikuti spasi (`: `), beri tanda kutip, misalnya `lead: "Materi interaktif: baca dan coba."`.

---

## 4. Menulis teks biasa

| Tulis | Hasil |
|---|---|
| `## Judul bagian` | Judul bagian. Setiap `##` otomatis muncul di daftar isi kiri. |
| `### Sub judul` | Sub judul (tidak muncul di daftar isi). |
| `**tebal**` | **tebal** |
| `*miring*` | *miring* |
| `` `kode` `` | `kode` |
| `[teks](https://alamat)` | tautan |
| `- butir` | daftar berbutir |
| `1. butir` | daftar bernomor |

Tabel ditulis seperti ini:

```
| Operator | Arti |
|---|---|
| `==` | sama dengan |
| `!=` | tidak sama dengan |
```

Di dalam sel tabel, gunakan `<br>` untuk pindah baris.

**Kode statis** (hanya ditampilkan, tidak bisa dijalankan) ditulis dengan tiga backtick dan kata `java`:

````
```java
System.out.println("Halo");
```
````

---

## 5. Blok interaktif

### 5.1 Blok Coba (kode yang bisa diubah dan dijalankan)

Tambahkan kata `playground` setelah `java`:

````
```java playground title="Jumlah 1 sampai n" stdin="10"
Scanner input = new Scanner(System.in);
System.out.print("Sampai angka berapa? ");
int n = input.nextInt();
System.out.println(n * (n + 1) / 2);
```
````

- `title`: judul blok (opsional).
- `stdin`: input cadangan (opsional). Biasanya tidak perlu, karena mahasiswa mengetik input langsung di terminal. Nilai ini hanya dipakai jika browser tidak mendukung terminal interaktif; pisahkan beberapa baris dengan `\n`, misalnya `stdin="3.6\n85"`.
- Jika kodenya membaca input, mahasiswa mengetiknya langsung di terminal saat program berjalan, seperti di IntelliJ.

### 5.2 Blok Tebak (tebak output dulu, baru jalankan)

````
:::predict title="Hitung mundur"
```java
for (int i = 5; i > 0; i--) {
    System.out.println(i);
}
```
Penjelasan di sini baru muncul **setelah** mahasiswa menebak dan menjalankan kode.
Boleh beberapa paragraf, daftar, atau tabel.
:::
````

Jika tidak perlu penjelasan, cara singkatnya:

````
```java predict title="Hitung mundur"
for (int i = 5; i > 0; i--) {
    System.out.println(i);
}
```
````

### 5.3 Blok Latihan (dengan pemeriksaan otomatis)

````
:::exercise id=tabungan-rina title="Tabungan Rina" require=for
Cerita soal ditulis di sini, seperti teks biasa (boleh ada tabel contoh input/output).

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
Petunjuk untuk mahasiswa. Boleh memakai **format** seperti teks biasa.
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
````

**Pengaturan di baris `:::exercise`:**

| Pengaturan | Fungsi |
|---|---|
| `id` | Nama unik latihan di halaman itu (huruf kecil dan `-`). Browser memakainya untuk mengingat latihan yang sudah selesai, jadi **jangan diganti** setelah materi dipakai mahasiswa. |
| `title` | Judul latihan. Juga muncul di daftar isi. |
| `require` | Kata kunci yang wajib ada di jawaban, misalnya `require=for` atau `require=if,for`. Untuk kata kunci dengan spasi, beri tanda kutip: `require="else if"`. Gunanya agar mahasiswa tidak sekadar mencetak jawabannya langsung. Opsional. |

**Bagian di dalam latihan:**

| Blok | Isi |
|---|---|
| `java starter` | Kode awal yang muncul di editor. Boleh kosong. |
| `tests` | Daftar uji. **Wajib.** |
| `hint` | Petunjuk. Boleh lebih dari satu blok `hint`; akan menjadi Petunjuk 1, Petunjuk 2, dan seterusnya. Opsional. |
| `solution` | Kode jawaban, ditampilkan di "Lihat jawaban". Opsional. |
| Teks lainnya | Menjadi cerita soal, ditampilkan di atas editor. |

### 5.4 Menulis blok `tests`

Setiap uji diawali tanda `-` dan berisi `input` dan `output`:

```yaml
- input: 3
  output: "Total tabungan: 45000"
```

- **Input atau output lebih dari satu baris** ditulis dengan `|`, lalu isinya menjorok 4 spasi:

  ```yaml
  - input: |
      4
      80
      65
    output: |
      Lulus: 1
      Tidak lulus: 2
  ```

- `hidden: true` membuat nilai uji itu tidak terlihat oleh mahasiswa. Mereka hanya melihat lulus atau tidak. Pakai untuk nilai batas, misalnya tepat 70.
- `label: nilai tepat 70` memberi nama pada uji (opsional).
- Program tanpa input: tulis `input: ""` atau hilangkan baris `input`.
- Output dibandingkan **persis**, kecuali spasi di akhir baris dan baris kosong di akhir output.
- **Semua yang dicetak program ikut diperiksa**, termasuk pesan seperti `System.out.print("Masukkan nilai: ")`. Karena itu, kode `starter` dan `solution` sebaiknya **tidak** mencetak pesan input, dan cerita soal perlu menyebut format output dengan jelas. (Saat pemeriksaan, nilai input tidak ditampilkan di output.)

**Kapan output harus diberi tanda kutip?** Jika output mengandung `: ` (titik dua dan spasi), atau diawali `*`, `-`, `#`, `[`, `{`, `>`, `!`, `&`, atau `%`. Contoh: `output: "Total tabungan: 45000"` dan `output: "*"`. Jika ragu, beri tanda kutip saja, atau pakai `|`.

**Cara aman mendapatkan output yang benar:** tulis jawabannya dulu, jalankan di blok Coba dengan setiap input uji, lalu salin outputnya.

### 5.5 Kotak informasi

```
:::tip
**Coba sendiri:** ubah angka 5 menjadi 100.
:::
```

| Jenis | Tampilan |
|---|---|
| `:::goals` | Target belajar. Setiap butir tampil dengan kotak centang yang bisa dicentang mahasiswa. |
| `:::howto` | Cara memakai halaman (latar biru muda). Terbuka saat kunjungan pertama, lalu terlipat. |
| `:::tip` | Tips atau catatan penting (latar kuning) |
| `:::note` | Kotak biasa |

Kotak bisa diberi judul: `:::goals title="Setelah mempelajari halaman ini, kamu dapat:"`.

### 5.6 Bilah progres latihan

Bilah "x dari y latihan selesai" muncul otomatis di atas latihan pertama jika ada dua latihan atau lebih. Untuk memindahkannya ke tempat lain, tulis di posisi yang diinginkan:

```
:::progress
:::
```

Bilah ini juga memuat tombol **Ulangi latihan dari awal** (ada juga di daftar isi). Tombol ini mengosongkan latihan yang sudah selesai, kode yang tersimpan, dan centang target di halaman itu, setelah mahasiswa mengonfirmasi. Di bagian bawah beranda ada tombol **Hapus semua progres** untuk semua topik sekaligus. Progres hanya disimpan di browser mahasiswa, jadi tombol ini tidak memengaruhi mahasiswa lain.

### 5.7 Menulis kode Java di halaman ini

- **Cukup tulis perintahnya.** Jika kode tidak berisi `class`, halaman otomatis membungkusnya dengan `public class Main { public static void main(String[] args) { ... } }` dan mengimpor `java.util.*`. Jadi `Scanner` bisa langsung dipakai. Baris `import` di awal kode tetap boleh ditulis.
- **Program lengkap juga boleh.** Jika kode berisi `class` dengan method `main`, kode dijalankan apa adanya. Nama class bebas.
- **Versi Java: 25 (LTS).** Fitur Java modern bisa dipakai, misalnya `var`, `String.repeat()`, `switch` dengan tanda panah (`case 1 ->`), text block (`"""`), dan `record`.
- **`void main()` tanpa class (Java 25).** Program juga boleh ditulis seperti ini; method lain boleh ditulis di sampingnya, dan `Scanner` bisa dipakai tanpa `import`:

  ```java
  void main() {
      IO.println("Halo!");
  }
  ```

- **Versi lain untuk satu halaman:** tambahkan `java_version: 21` (atau 17, 11, 8) di bagian atas `content.md`. Biasanya tidak perlu.
- **Batas waktu 5 detik.** Program yang berjalan lebih lama, misalnya karena perulangan tanpa henti, dihentikan otomatis dan mahasiswa mendapat petunjuk.
- **Terminal seperti IntelliJ.** Hasil blok Coba dan tombol *Jalankan* di latihan tampil di terminal gelap di bawah kode: baris `java Main`, output, input yang diketik (hijau), error (merah), dan `Process finished with exit code …`. Jika program membaca input dengan `Scanner` atau `IO.readln`, terminal menunggu mahasiswa mengetik lalu menekan `Enter`. Tombol *■ Stop* menghentikan program. Waktu menunggu input tidak dihitung dalam batas 5 detik.
- **Input saat pemeriksaan latihan** diambil dari `input` di blok `tests`, bukan diketik.
- **Pemuatan pertama** memerlukan beberapa detik, karena browser perlu mengunduh Java dan menyiapkan compiler. Setelah itu, setiap compile dan run biasanya kurang dari 2 detik.

### 5.8 Bantuan mengetik di editor Java

Di halaman Java, editor kode membantu mahasiswa mengetik seperti di IntelliJ. Tidak ada yang perlu diatur di `content.md`.

| Ketik | Lalu tekan | Hasilnya |
|---|---|---|
| `sout` | `Tab` | `System.out.println();` |
| `souf` | `Tab` | `System.out.printf("%n");` |
| `serr` | `Tab` | `System.err.println();` |
| `fori` | `Tab` | `for (int i = 0; i < ; i++) { }` |
| `iter` | `Tab` | `for (var item : ) { }` |
| `main` | `Tab` | `void main() { }` |
| `psvm` | `Tab` | `public static void main(String[] args) { }` |

- Kurung `( ) [ ] { }` dan tanda kutip ditutup otomatis. `{` lalu `Enter` menaruh `}` di baris sendiri.
- Saat mengetik, muncul saran berupa kata kunci, nama variabel yang sudah ada, dan template. Setelah titik, muncul method dari `System.out`, `Math`, `Integer`, `Scanner`, `String`, array, dan `ArrayList`. `Enter` atau `Tab` memilih saran, `Esc` menutupnya, dan `Ctrl` + `Spasi` membukanya kapan saja.
- Daftar template dan method ada di `assets/js/java-assist.js`.

---

## 6. Aturan penting

- Baris pembuka (`:::exercise`, `:::predict`, `:::tip`, dan lainnya) dan penutup `:::` masing-masing harus **berdiri sendiri di satu baris**.
- Blok `:::` **tidak bisa bersarang**. Misalnya, tidak bisa membuat `:::tip` di dalam `:::exercise`.
- Di blok `tests`, gunakan **spasi**, bukan Tab, dan jaga jorokan tetap rata.
- Agar mudah dibaca, isi blok `{ }` pada kode Java ditulis menjorok 4 spasi.
- **HTML tetap boleh dipakai** untuk tata letak khusus. Contohnya diagram "anatomi" di topik percabangan dan perulangan. Salin saja dari sana jika perlu.

Jika ada kesalahan format, halaman menampilkan kotak merah **"Kesalahan format materi"** yang menjelaskan masalahnya dan di mana letaknya. Bagian lain halaman tetap tampil.

---

## 7. Peta materi di beranda

Beranda menampilkan peta 16 sesi, dikelompokkan per modul. Isinya ditulis di `content.md` di folder utama, di dalam blok `:::course`:

```yaml
:::course
- module: Dasar Java
  tasks: AFL2
  sessions:
    - no: 4
      title: Program Java pertama, variabel, dan tipe data
      mode: sinkron
    - no: 6
      title: Percabangan dengan if
      folder: percabangan-if
:::
```

- `module`: nama modul. Modul diberi nomor otomatis sesuai urutan.
- `tasks`: tugas di akhir modul (boleh lebih dari satu: `[Proposal ALP, AFL3]`). Boleh dikosongkan.
- `no` dan `title`: nomor dan judul sesi.
- `mode: sinkron` menandai sesi sebagai **Pertemuan live**. Tanpa `mode`, sesi ditandai **Mandiri**.
- `folder`: nama folder halaman topik. Sesi tanpa `folder` tampil sebagai "Segera hadir" dan belum bisa diklik.

Peta ini juga dipakai halaman topik: nomor sesi dan nama modul di atas judul, serta tombol **Sebelumnya** dan **Berikutnya** di bagian bawah, diambil dari sini. Jadi cukup ubah satu tempat ini.

Daftar sederhana `:::topics` yang lama masih bisa dipakai, tetapi tidak menampilkan peta, nomor sesi, atau tombol sebelumnya dan berikutnya.

---

## 8. Memeriksa di komputer sendiri

Halaman **tidak bisa** dibuka dengan klik dua kali pada `index.html`, karena browser memblokir pembacaan `content.md` dari folder lokal. Gunakan salah satu cara berikut:

- **VS Code:** pasang ekstensi **Live Server**, klik kanan `index.html`, lalu pilih *Open with Live Server*. Halaman memuat ulang sendiri setiap kali Anda menyimpan.
- Server sederhana `python -m http.server` **tidak** bisa dipakai untuk halaman Java, karena Java di browser perlu server yang bisa mengirim file sebagian-sebagian (*range request*). Live Server dan GitHub Pages bisa.

Koneksi internet tetap diperlukan, karena Java dan beberapa komponen dimuat dari internet.

---

## 9. Mengunggah ke GitHub

**Dengan Git:**

```
git add .
git commit -m "Tambah topik string dasar"
git push
```

**Tanpa Git, lewat situs GitHub:**

- *Mengubah materi yang sudah ada:* buka file `content.md` di GitHub, klik ikon pensil, ubah, lalu klik **Commit changes**.
- *Menambah topik baru:* di halaman repositori, klik **Add file → Upload files**, lalu seret **folder** topik (bukan isinya saja) agar nama foldernya ikut. Jangan lupa ubah juga `content.md` di folder utama.

Perubahan biasanya tampil di situs dalam 1–2 menit. Tekan `Ctrl` + `F5` untuk memuat ulang tanpa cache.

**Penting:** file kosong bernama `.nojekyll` di folder utama **harus tetap ada**. Tanpa file itu, GitHub Pages mengubah semua file `.md` menjadi halaman HTML dan `content.md` tidak bisa dibaca, sehingga semua halaman topik gagal dimuat.
