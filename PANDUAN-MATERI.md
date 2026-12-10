# Panduan Menulis Materi Interaktif

Panduan ini untuk dosen yang ingin menambah atau mengubah materi di halaman interaktif Pemrograman Dasar. Materi ditulis dalam file **Markdown** (`.md`), jadi tidak perlu menulis HTML, CSS, atau JavaScript.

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
└── assets/               ← tampilan dan mesin Python, jangan diubah
```

---

## 2. Membuat topik baru

1. **Salin folder `template-topik`**, lalu ganti namanya. Gunakan huruf kecil dan tanda `-`, tanpa spasi, misalnya `string-dasar`. Nama folder menjadi bagian dari alamat halaman, jadi jangan diganti lagi setelah dipasang di Moodle.
2. **Ubah `content.md`** di folder baru. `index.html` tidak perlu disentuh.
3. **Tambahkan topik ke beranda.** Buka `content.md` di folder utama dan tambahkan satu entri di daftar `:::topics` (lihat bagian 7).
4. **Periksa hasilnya** di komputer Anda (lihat bagian 8).
5. **Unggah ke GitHub** (lihat bagian 9).

Alamat halaman topik baru: `https://uc-online-learning.github.io/basic-programming/string-dasar/`

---

## 3. Bagian atas file (identitas halaman)

Setiap `content.md` diawali blok di antara dua garis `---`:

```yaml
---
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Python
title: Perulangan dengan `for`
lead: Satu kalimat pembuka di bawah judul.
---
```

| Kunci | Fungsi |
|---|---|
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

**Kode statis** (hanya ditampilkan, tidak bisa dijalankan) ditulis dengan tiga backtick dan kata `python`:

````
```python
print("Halo")
```
````

---

## 5. Blok interaktif

### 5.1 Blok Coba (kode yang bisa diubah dan dijalankan)

Tambahkan kata `playground` setelah `python`:

````
```python playground title="Jumlah 1 sampai n" stdin="10"
n = int(input("Sampai angka berapa? "))
print(n * (n + 1) // 2)
```
````

- `title`: judul blok (opsional).
- `stdin`: isi awal kotak Input (opsional). Untuk beberapa baris input, pisahkan dengan `\n`, misalnya `stdin="3.6\n85"`.
- Kotak Input muncul otomatis jika kodenya memakai `input()`.

### 5.2 Blok Tebak (tebak output dulu, baru jalankan)

````
:::predict title="Hitung mundur"
```python
for i in range(5, 0, -1):
    print(i)
```
Penjelasan di sini baru muncul **setelah** mahasiswa menebak dan menjalankan kode.
Boleh beberapa paragraf, daftar, atau tabel.
:::
````

Jika tidak perlu penjelasan, cara singkatnya:

````
```python predict title="Hitung mundur"
for i in range(5, 0, -1):
    print(i)
```
````

### 5.3 Blok Latihan (dengan pemeriksaan otomatis)

````
:::exercise id=tabungan-rina title="Tabungan Rina" require=for
Cerita soal ditulis di sini, seperti teks biasa (boleh ada tabel contoh input/output).

```python starter
minggu = int(input("Berapa minggu? "))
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
minggu = int(input("Berapa minggu? "))
setoran = 10000
total = 0
for m in range(minggu):
    total = total + setoran
    setoran = setoran + 5000
print("Total tabungan:", total)
```
:::
````

**Pengaturan di baris `:::exercise`:**

| Pengaturan | Fungsi |
|---|---|
| `id` | Nama unik latihan di halaman itu (huruf kecil dan `-`). Browser memakainya untuk mengingat latihan yang sudah selesai, jadi **jangan diganti** setelah materi dipakai mahasiswa. |
| `title` | Judul latihan. Juga muncul di daftar isi. |
| `require` | Kata kunci yang wajib ada di jawaban, misalnya `require=for` atau `require=if,for`. Gunanya agar mahasiswa tidak sekadar mencetak jawabannya langsung. Opsional. |

**Bagian di dalam latihan:**

| Blok | Isi |
|---|---|
| `python starter` | Kode awal yang muncul di editor. Boleh kosong. |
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
- Teks di dalam `input("...")` tidak ikut diperiksa, jadi mahasiswa boleh menulis pesan input apa saja.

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
| `:::goals` | Tujuan belajar (garis biru di kiri) |
| `:::howto` | Cara memakai halaman (latar biru muda) |
| `:::tip` | Tips atau catatan penting (latar kuning) |
| `:::note` | Kotak biasa |

Kotak bisa diberi judul: `:::goals title="Setelah mempelajari halaman ini, kamu dapat:"`.

### 5.6 Bilah progres latihan

Bilah "Latihan selesai x / y" muncul otomatis di atas latihan pertama jika ada dua latihan atau lebih. Untuk memindahkannya ke tempat lain, tulis di posisi yang diinginkan:

```
:::progress
:::
```

---

## 6. Aturan penting

- Baris pembuka (`:::exercise`, `:::predict`, `:::tip`, dan lainnya) dan penutup `:::` masing-masing harus **berdiri sendiri di satu baris**.
- Blok `:::` **tidak bisa bersarang**. Misalnya, tidak bisa membuat `:::tip` di dalam `:::exercise`.
- Di blok `tests`, gunakan **spasi**, bukan Tab, dan jaga jorokan tetap rata.
- Kode Python harus memakai indentasi yang konsisten (4 spasi).
- **HTML tetap boleh dipakai** untuk tata letak khusus. Contohnya diagram "anatomi" di topik percabangan dan perulangan. Salin saja dari sana jika perlu.

Jika ada kesalahan format, halaman menampilkan kotak merah **"Kesalahan format materi"** yang menjelaskan masalahnya dan di mana letaknya. Bagian lain halaman tetap tampil.

---

## 7. Menambahkan topik ke beranda

Buka `content.md` di folder utama. Daftar topik ditulis di dalam blok `:::topics`:

```yaml
:::topics
- folder: percabangan-if
  title: Percabangan dengan if
  desc: operator perbandingan, if/elif/else, and/or/not, soal cerita
- folder: perulangan-for
  title: Perulangan dengan for
  desc: range(), akumulator, for + if, soal cerita
- folder: string-dasar
  title: Dasar-dasar String
  desc: indeks, slicing, metode string
- title: Topik berikutnya
:::
```

- `folder` harus sama persis dengan nama folder topik.
- Entri tanpa `folder` ditampilkan sebagai "Segera" (belum bisa diklik).
- Urutan di daftar ini adalah urutan yang dilihat mahasiswa.

---

## 8. Memeriksa di komputer sendiri

Halaman **tidak bisa** dibuka dengan klik dua kali pada `index.html`, karena browser memblokir pembacaan `content.md` dari folder lokal. Gunakan salah satu cara berikut:

- **VS Code:** pasang ekstensi **Live Server**, klik kanan `index.html`, lalu pilih *Open with Live Server*. Halaman memuat ulang sendiri setiap kali Anda menyimpan.
- **Terminal:** di folder `basic-programming`, jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000/nama-topik/`.

Koneksi internet tetap diperlukan, karena Python dan beberapa komponen dimuat dari internet.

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
