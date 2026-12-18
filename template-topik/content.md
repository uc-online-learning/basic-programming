---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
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
- Kode cukup ditulis sebagai baris-baris perintah. Halaman ini otomatis menambahkan `public class Main` dan `main(...)`, serta mengimpor `java.util.*`.
- Jika program meminta input, ketik langsung di terminal di bawah kode lalu tekan `Enter`.
- **Bantuan mengetik**, seperti di IntelliJ: ketik `sout` lalu tekan `Tab` untuk menulis `System.out.println();` (ada juga `fori` untuk perulangan `for`). Kurung dan tanda kutip ditutup otomatis, dan `{` lalu `Enter` langsung menaruh `}` di baris sendiri. Saran nama muncul saat mengetik: pilih dengan `Enter`, tutup dengan `Esc`, atau buka sendiri dengan `Ctrl` + `Spasi`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
:::

## 1. Judul bagian pertama

Paragraf biasa ditulis seperti ini. Bisa memakai **tebal**, *miring*, `kode`, dan [tautan](https://dev.java/learn/).

Kode statis (hanya ditampilkan, tidak bisa dijalankan):

```java
System.out.println("Contoh kode statis");
```

Kode yang bisa diubah dan dijalankan. Cukup tulis perintahnya:

```java playground title="Contoh blok Coba"
String nama = "Java";
System.out.println("Halo, " + nama);
```

Blok Coba yang membaca input. Saat dijalankan, mahasiswa mengetik inputnya langsung di terminal:

```java playground title="Contoh dengan input" stdin="Budi\n20"
Scanner input = new Scanner(System.in);
System.out.print("Nama: ");
String nama = input.next();
System.out.print("Umur: ");
int umur = input.nextInt();
System.out.println(nama + " berumur " + umur + " tahun");
```

Di Java 25, program juga boleh ditulis sebagai `void main()` tanpa class:

```java playground title="Contoh gaya Java 25"
void main() {
    IO.println("Halo dari Java 25!");
}
```

Program lengkap dengan class sendiri juga boleh:

```java playground title="Contoh program lengkap"
public class Salam {
    public static void main(String[] args) {
        System.out.println("Selamat pagi!");
    }
}
```

:::tip
**Tips:** kotak seperti ini cocok untuk catatan penting atau ajakan mencoba sendiri.
:::

| Kolom 1 | Kolom 2 |
|---|---|
| isi | isi |

## 2. Judul bagian kedua

:::predict title="Contoh blok Tebak"
```java
int x = 7;
System.out.println(x / 2);
```
Penjelasan ini baru muncul **setelah** mahasiswa menebak dan menjalankan kode. Hasilnya 3, karena pembagian dua bilangan bulat di Java membuang sisanya.
:::

:::exercise id=contoh-latihan title="Contoh latihan" require=if
Tulis cerita soal di sini. Jelaskan input dan output dengan jelas.

| Input | Output |
|---|---|
| `7` | `Ganjil` |

```java starter
Scanner input = new Scanner(System.in);
int angka = input.nextInt();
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
Scanner input = new Scanner(System.in);
int angka = input.nextInt();
if (angka % 2 == 0) {
    System.out.println("Genap");
} else {
    System.out.println("Ganjil");
}
```
:::

## Ringkasan

- Poin penting pertama.
- Poin penting kedua.
