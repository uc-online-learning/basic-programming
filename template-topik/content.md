---
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Python
title: Judul Topik dengan `kode`
lead: Satu kalimat pembuka yang menjelaskan apa yang dipelajari di topik ini.
---

<!--
  TEMPLATE TOPIK
  1. Salin seluruh folder ini, lalu ganti namanya (huruf kecil, pakai tanda -, tanpa spasi).
     Contoh: string-dasar
  2. Ubah isi file content.md ini. File index.html TIDAK perlu diubah.
  3. Tambahkan topik baru ke daftar di content.md pada folder utama.
  Panduan lengkap: PANDUAN-MATERI.md
-->

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- tujuan belajar pertama,
- tujuan belajar kedua.
:::

:::howto title="Cara memakai halaman ini"
- Semua kode bisa **diubah dan dijalankan**. Tekan *▶ Jalankan* atau `Ctrl` + `Enter`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
:::

## 1. Judul bagian pertama

Paragraf biasa ditulis seperti ini. Bisa memakai **tebal**, *miring*, `kode`, dan [tautan](https://www.python.org).

Kode statis (hanya ditampilkan, tidak bisa dijalankan):

```python
print("Contoh kode statis")
```

Kode yang bisa diubah dan dijalankan:

```python playground title="Contoh blok Coba"
nama = "Python"
print("Halo,", nama)
```

Blok Coba dengan input awal (pisahkan beberapa baris input dengan `\n`):

```python playground title="Contoh dengan input" stdin="Budi\n20"
nama = input("Nama: ")
umur = int(input("Umur: "))
print(nama, "berumur", umur, "tahun")
```

:::tip
**Tips:** kotak seperti ini cocok untuk catatan penting atau ajakan mencoba sendiri.
:::

| Kolom 1 | Kolom 2 |
|---|---|
| isi | isi |

## 2. Judul bagian kedua

:::predict title="Contoh blok Tebak"
```python
x = 3
print(x * 2)
```
Penjelasan ini baru muncul **setelah** mahasiswa menebak dan menjalankan kode. Hasilnya 6 karena 3 × 2 = 6.
:::

:::exercise id=contoh-latihan title="Contoh latihan" require=if
Tulis cerita soal di sini. Jelaskan input dan output dengan jelas.

| Input | Output |
|---|---|
| `7` | `Ganjil` |

```python starter
angka = int(input("Masukkan angka: "))
```

```tests
- input: 7
  output: Ganjil
- input: 4
  output: Genap
- input: 0
  output: Genap
  hidden: true
```

```hint
Petunjuk untuk mahasiswa yang kesulitan.
```

```solution
angka = int(input("Masukkan angka: "))
if angka % 2 == 0:
    print("Genap")
else:
    print("Ganjil")
```
:::

## Ringkasan

- Poin penting pertama.
- Poin penting kedua.
