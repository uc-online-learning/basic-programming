---
language: java
scripts: selftest.js
course: Pemrograman Dasar
eyebrow: Prototipe · Java di browser
title: Uji Coba Java
lead: Halaman percobaan untuk memastikan Java bisa di-compile dan dijalankan langsung di browser, sebelum materi dipindahkan dari Python ke Java.
footer: Prototipe. Java dijalankan di browser dengan CheerpJ (cheerpj.com).
---

:::note title="Tentang halaman ini"
Halaman ini memakai sistem yang sama dengan materi Python (blok Coba, Tebak, dan Latihan), tetapi kodenya **Java**. Kode di-compile dengan compiler Java 25 asli (`javac`) dan dijalankan di browser, tanpa server.

Saat pertama dibuka, browser perlu mengunduh Java dan menyiapkan compiler. Proses ini lebih lama daripada Python. Lihat penanda di pojok kanan bawah.
:::

## 1. Uji otomatis

Tekan tombol di bawah setelah penanda di pojok kanan bawah menunjukkan **Java 25 siap**. Uji ini memeriksa semua fitur yang dibutuhkan materi dan mengukur waktunya di komputer ini.

<div id="java-selftest"></div>

## 2. Blok Coba

Untuk awal semester, kode cukup ditulis sebagai baris-baris perintah. Halaman ini otomatis membungkusnya dengan `public class Main` dan `main(...)`, serta mengimpor `java.util.*`.

```java playground title="Halo, Java"
System.out.println("Halo, Java!");
int a = 7;
int b = 3;
System.out.println("a + b = " + (a + b));
```

Input dibaca dengan `Scanner`. Jalankan, lalu ketik angkanya langsung di terminal dan tekan `Enter`, seperti di IntelliJ.

```java playground title="Jumlah 1 sampai n" stdin="10"
Scanner input = new Scanner(System.in);
System.out.print("Sampai angka berapa? ");
int n = input.nextInt();
int total = 0;
for (int i = 1; i <= n; i++) {
    total += i;
}
System.out.println("Jumlah 1 sampai " + n + " adalah " + total);
```

Program lengkap dengan class sendiri juga bisa dijalankan:

```java playground title="Program lengkap"
public class Salam {
    public static void main(String[] args) {
        String nama = "Rina";
        System.out.println("Selamat pagi, " + nama + "!");
    }
}
```

Sejak Java 25, program juga boleh ditulis sebagai `void main()` tanpa class. Method lain bisa ditulis di sampingnya, dan `Scanner` bisa dipakai tanpa `import`:

```java playground title="Java 25: void main()" stdin="7"
int kuadrat(int x) {
    return x * x;
}

void main() {
    Scanner input = new Scanner(System.in);
    IO.print("Angka: ");
    int n = input.nextInt();
    IO.println("Kuadratnya " + kuadrat(n));
}
```

Coba juga membuat kesalahan dengan sengaja, misalnya menghapus satu titik koma, lalu jalankan dan baca petunjuknya.

## 3. Blok Tebak

:::predict title="Pembagian bilangan bulat"
```java
System.out.println(7 / 2);
System.out.println(7 / 2.0);
System.out.println(7 % 2);
```
Di Java, pembagian dua bilangan bulat (`int`) menghasilkan bilangan bulat, dan sisanya dibuang: `7 / 2` adalah `3`. Jika salah satu bilangannya desimal, hasilnya desimal: `7 / 2.0` adalah `3.5`. Operator `%` menghasilkan sisa pembagian.
:::

:::predict title="Membandingkan String" stdin="ya"
```java
Scanner input = new Scanner(System.in);
String jawab = input.next();

if (jawab == "ya") {
    System.out.println("Sama menurut ==");
} else {
    System.out.println("Tidak sama menurut ==");
}

if (jawab.equals("ya")) {
    System.out.println("Sama menurut equals");
}
```
Input-nya adalah `ya`, tetapi `==` mengatakan *tidak sama*. Untuk `String`, `==` memeriksa apakah keduanya **objek yang sama**, bukan apakah isinya sama. Teks yang dibaca Scanner adalah objek baru. Untuk membandingkan isi teks, selalu gunakan `.equals(...)`.
:::

## 4. Latihan

:::exercise id=java-tarif-parkir title="Tarif parkir" require=if
Tarif parkir mobil di sebuah mal adalah **Rp5.000 untuk 2 jam pertama**. Untuk setiap jam **setelah** 2 jam pertama, dikenakan tambahan Rp2.000 per jam. Lama parkir selalu berupa bilangan bulat dan paling sedikit 1 jam.

| Input | Output |
|---|---|
| `1` | `Biaya parkir: 5000` |
| `5` | `Biaya parkir: 11000` |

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
Ada dua keadaan: paling lama 2 jam, atau lebih dari 2 jam. Jumlah jam tambahan adalah `jam - 2`.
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

:::exercise id=java-rekap-kelulusan title="Rekap kelulusan" require=for
Mahasiswa dinyatakan **lulus jika nilainya 70 atau lebih**. Program membaca banyaknya mahasiswa, lalu nilai setiap mahasiswa. Setelah itu, program mencetak banyaknya mahasiswa yang lulus dan tidak lulus.

| Input | Output |
|---|---|
| `4`<br>`80`<br>`65`<br>`70`<br>`90` | `Lulus: 3`<br>`Tidak lulus: 1` |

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
Baca setiap nilai **di dalam** perulangan `for`, karena ada satu nilai untuk setiap mahasiswa.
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
