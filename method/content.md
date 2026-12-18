---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
title: Method
lead: Memecah program yang panjang menjadi bagian-bagian kecil yang punya nama, bisa dipakai berulang kali, dan mudah diperbaiki.
footer: Materi belajar mandiri, tidak dinilai. Kode Java dijalankan di browsermu dengan CheerpJ.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- membuat method `void` untuk mengelompokkan perintah yang dipakai berulang kali,
- membuat method dengan parameter dan nilai balik (`return`), lalu memakai hasilnya,
- memecah program menu menjadi satu method untuk setiap pilihan.
:::

:::howto title="Cara memakai halaman ini"
- Di halaman ini, kode ditulis sebagai **program lengkap**. Program selalu mulai berjalan dari `void main() { ... }`. Method lain ditulis **di luar** kurung kurawal `main`, di atas atau di bawahnya.
- Cara menulis seperti ini adalah fitur Java 25, jadi kita tidak perlu menulis `public class Main`. `Scanner` juga bisa langsung dipakai tanpa `import`.
- Tekan *▶ Jalankan* atau `Ctrl` + `Enter` untuk menjalankan kode. Tombol *↺ Reset* mengembalikan kode awal.
- Jika program meminta input, ketik langsung di terminal lalu tekan `Enter`. Tombol *■ Stop* menghentikan program.
- **Bantuan mengetik**, seperti di IntelliJ: ketik `sout` lalu tekan `Tab` untuk menulis `System.out.println();` (ada juga `fori` untuk perulangan `for`). Kurung dan tanda kutip ditutup otomatis, dan `{` lalu `Enter` langsung menaruh `}` di baris sendiri. Saran nama muncul saat mengetik: pilih dengan `Enter`, tutup dengan `Esc`, atau buka sendiri dengan `Ctrl` + `Spasi`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
:::

## 1. Mengapa program perlu dipecah?

Program di bawah mencetak struk sederhana. Perhatikan bahwa tiga baris garis yang sama ditulis berulang kali. Jalankan programnya.

```java playground title="Struk tanpa method"
void main() {
    System.out.println("==============================");
    System.out.println("        WARUNG BU SARI");
    System.out.println("==============================");
    System.out.println("Nasi goreng x2        30000");
    System.out.println("Es teh x2              8000");
    System.out.println("==============================");
    System.out.println("Total                 38000");
    System.out.println("==============================");
}
```

Sekarang bayangkan pemilik warung ingin garisnya diganti dari `=` menjadi `-`. Kamu harus mengubah empat baris, dan mudah sekali ada yang terlewat.

**Method** adalah kumpulan perintah yang diberi nama. Setelah dibuat, method bisa dipanggil berkali-kali hanya dengan menyebut namanya. Kalau ada yang perlu diubah, cukup ubah di satu tempat.

```java playground title="Struk dengan method"
void main() {
    cetakGaris();
    System.out.println("        WARUNG BU SARI");
    cetakGaris();
    System.out.println("Nasi goreng x2        30000");
    System.out.println("Es teh x2              8000");
    cetakGaris();
    System.out.println("Total                 38000");
    cetakGaris();
}

void cetakGaris() {
    System.out.println("==============================");
}
```

:::tip
**Coba sendiri:** ganti `=` di dalam `cetakGaris()` menjadi `-`, lalu jalankan lagi. Keempat garis berubah sekaligus.
:::

Selain menghindari kode berulang, method juga membuat program lebih mudah dibaca. Nama seperti `cetakGaris()` atau `hitungTotal()` langsung menjelaskan apa yang dikerjakan bagian itu.

## 2. Method `void`: menjalankan perintah

Method yang hanya **mengerjakan sesuatu** (misalnya mencetak) dan tidak menghasilkan nilai disebut method `void`. Kata `void` berarti "kosong": method ini tidak mengembalikan apa pun.

<div class="anatomy">
  <div class="line"><span class="part p1">void</span> <span class="part p2">cetakGaris</span><span class="part p3">()</span> {</div>
  <div class="line"><span class="part p4">    System.out.println("====================");</span></div>
  <div class="line">}</div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong><code>void</code></strong>: method ini tidak menghasilkan nilai.</li>
    <li style="--c:#c2741a"><strong>Nama method</strong>: ditulis dengan camelCase dan sebaiknya berupa kata kerja, misalnya <code>cetakGaris</code> atau <code>tampilkanMenu</code>.</li>
    <li style="--c:#1f7a4d"><strong>Tanda kurung <code>( )</code></strong>: tempat parameter. Kosong jika method tidak butuh data dari luar.</li>
    <li style="--c:#8a3fa0"><strong>Badan method</strong>: perintah yang dijalankan setiap kali method dipanggil.</li>
  </ul>
</div>

Untuk **memanggil** method, tulis namanya diikuti tanda kurung dan titik koma: `cetakGaris();`. Saat dipanggil, program "melompat" ke dalam method, menjalankan isinya, lalu kembali ke baris setelah pemanggilan.

:::predict title="Urutan yang dicetak"
```java
void main() {
    System.out.println("1. Mulai");
    sapa();
    System.out.println("3. Selesai");
    sapa();
}

void sapa() {
    System.out.println("2. Halo!");
}
```
Program selalu mulai dari `main`. Setiap kali `sapa()` dipanggil, isinya dijalankan, lalu program kembali ke baris berikutnya di `main`. Karena `sapa()` dipanggil dua kali, `2. Halo!` dicetak dua kali, termasuk sekali lagi setelah `3. Selesai`. Urutan method di dalam file tidak menentukan urutan jalannya program; yang menentukan adalah urutan pemanggilan.
:::

## 3. Parameter: memberi data ke method

Method `cetakGaris()` selalu mencetak garis dengan panjang yang sama. Agar panjangnya bisa diatur, kita beri method sebuah **parameter**: variabel yang nilainya dikirim saat method dipanggil.

```java playground title="Garis dengan panjang berbeda"
void main() {
    cetakGaris(10);
    cetakGaris(20);
    cetakGaris(5);
}

void cetakGaris(int panjang) {
    for (int i = 0; i < panjang; i++) {
        System.out.print("=");
    }
    System.out.println();
}
```

- `int panjang` di dalam `cetakGaris(int panjang)` adalah **parameter**: wadah yang menunggu nilai.
- `10`, `20`, dan `5` saat pemanggilan adalah **argumen**: nilai yang dikirim ke wadah itu.

Method boleh punya lebih dari satu parameter. Pisahkan dengan koma, dan setiap parameter ditulis lengkap dengan tipenya. Saat dipanggil, argumen dicocokkan **sesuai urutan**.

```java playground title="Dua parameter"
void main() {
    Scanner input = new Scanner(System.in);
    System.out.print("Nama: ");
    String nama = input.nextLine();
    System.out.print("Jumlah sapaan: ");
    int kali = input.nextInt();
    sapa(nama, kali);
}

void sapa(String nama, int kali) {
    for (int i = 1; i <= kali; i++) {
        System.out.println(i + ". Halo, " + nama + "!");
    }
}
```

:::predict title="Nilai di dalam dan di luar method"
```java
void main() {
    int angka = 10;
    tambahSatu(angka);
    System.out.println("Di main: " + angka);
}

void tambahSatu(int angka) {
    angka = angka + 1;
    System.out.println("Di dalam method: " + angka);
}
```
Walaupun namanya sama, `angka` di `main` dan `angka` di `tambahSatu` adalah **dua variabel berbeda**. Saat dipanggil, method menerima *salinan* nilai 10. Mengubah salinannya menjadi 11 tidak mengubah `angka` di `main`, yang tetap 10. Jika ingin hasil dari method dipakai di `main`, method harus **mengembalikan** hasilnya. Itu bahasan bagian berikutnya.
:::

## 4. Method dengan nilai balik: `return`

Banyak method bertugas **menghitung** sesuatu, lalu memberikan hasilnya kembali ke bagian program yang memanggilnya. Method seperti ini tidak memakai `void`, tetapi tipe data hasilnya, dan diakhiri dengan `return`.

<div class="anatomy">
  <div class="line"><span class="part p1">int</span> <span class="part p2">luas</span><span class="part p3">(int panjang, int lebar)</span> {</div>
  <div class="line"><span class="part p4">    return panjang * lebar;</span></div>
  <div class="line">}</div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong>Tipe hasil</strong>: tipe data nilai yang dikembalikan, misalnya <code>int</code>, <code>double</code>, <code>String</code>, atau <code>boolean</code>.</li>
    <li style="--c:#c2741a"><strong>Nama method</strong>: menjelaskan nilai yang dihasilkan.</li>
    <li style="--c:#1f7a4d"><strong>Parameter</strong>: data yang dibutuhkan untuk menghitung.</li>
    <li style="--c:#8a3fa0"><strong><code>return</code></strong>: mengirim hasil kembali ke pemanggil, lalu method langsung selesai.</li>
  </ul>
</div>

Hasil dari method yang mengembalikan nilai bisa **disimpan** ke variabel, **dicetak**, atau langsung **dipakai dalam perhitungan**:

```java playground title="Tiga cara memakai hasil method"
void main() {
    int ruangTamu = luas(4, 5);
    System.out.println("Ruang tamu: " + ruangTamu + " m2");

    System.out.println("Kamar: " + luas(3, 3) + " m2");

    int totalLuas = ruangTamu + luas(3, 3) + luas(2, 2);
    System.out.println("Total: " + totalLuas + " m2");
}

int luas(int panjang, int lebar) {
    return panjang * lebar;
}
```

:::note
**`void` atau `return`?** Tanyakan: *apakah bagian program lain butuh hasil dari method ini?*
- Jika method hanya mencetak atau menampilkan sesuatu (misalnya `tampilkanMenu()`), gunakan `void`.
- Jika method menghitung nilai yang akan dipakai lagi (misalnya `hitungTotal()`), gunakan tipe hasil dan `return`.
:::

:::predict title="Hasil yang terbuang"
```java
void main() {
    int x = 5;
    kuadrat(x);
    System.out.println(x);
    int y = kuadrat(x);
    System.out.println(y);
}

int kuadrat(int n) {
    return n * n;
}
```
Baris `kuadrat(x);` memang menghitung 25, tetapi hasilnya tidak disimpan ke mana pun, jadi hasilnya terbuang. `x` tetap 5. Baru pada `int y = kuadrat(x);` hasilnya disimpan ke `y`, sehingga yang dicetak 25.
:::

Method yang mengembalikan nilai juga bisa berisi percabangan. Pastikan **setiap jalur** diakhiri `return`. Jika ada jalur yang tidak mengembalikan nilai, Java menolak meng-compile programnya.

```java playground title="return di dalam if"
void main() {
    System.out.println(status(80));
    System.out.println(status(45));
}

String status(int nilai) {
    if (nilai >= 60) {
        return "Lulus";
    } else {
        return "Tidak lulus";
    }
}
```

## 5. Variabel lokal hanya berlaku di method-nya

Variabel yang dibuat di dalam sebuah method disebut **variabel lokal**. Variabel ini hanya dikenal di dalam method itu, dan hilang setelah method selesai. Jalankan program di bawah dan baca pesan error-nya.

```java playground title="Variabel dari method lain"
void main() {
    hitung();
    System.out.println(total);
}

void hitung() {
    int total = 5 + 7;
}
```

Java tidak mengenal `total` di `main`, karena `total` dibuat di dalam `hitung()`. Cara yang benar adalah **mengembalikan** nilainya:

```java playground title="Diperbaiki dengan return"
void main() {
    int total = hitung();
    System.out.println(total);
}

int hitung() {
    int total = 5 + 7;
    return total;
}
```

Ingat aturannya: data **masuk** ke method lewat parameter, dan **keluar** dari method lewat `return`.

## 6. Satu method untuk setiap pilihan menu

Di Sesi 7, kamu membuat menu kalkulator yang berulang dengan `do-while`. Program menu cepat menjadi panjang, karena semua perintah untuk semua pilihan ditulis di dalam `main`. Dengan method, `main` cukup berisi alur besarnya: tampilkan menu, baca pilihan, panggil method yang sesuai.

Jalankan program di bawah dan coba beberapa pilihan. Ketik `0` untuk keluar.

```java playground title="Menu kalkulator dengan method"
void main() {
    Scanner input = new Scanner(System.in);
    int pilihan;
    do {
        tampilkanMenu();
        System.out.print("Pilihan: ");
        pilihan = input.nextInt();
        switch (pilihan) {
            case 1:
                menuTambah(input);
                break;
            case 2:
                menuLuas(input);
                break;
            case 0:
                System.out.println("Sampai jumpa!");
                break;
            default:
                System.out.println("Pilihan tidak tersedia.");
        }
    } while (pilihan != 0);
}

void tampilkanMenu() {
    System.out.println();
    System.out.println("=== KALKULATOR ===");
    System.out.println("1. Tambah dua angka");
    System.out.println("2. Luas persegi panjang");
    System.out.println("0. Keluar");
}

void menuTambah(Scanner input) {
    System.out.print("Angka pertama: ");
    int a = input.nextInt();
    System.out.print("Angka kedua: ");
    int b = input.nextInt();
    System.out.println("Hasil: " + (a + b));
}

void menuLuas(Scanner input) {
    System.out.print("Panjang: ");
    int p = input.nextInt();
    System.out.print("Lebar: ");
    int l = input.nextInt();
    System.out.println("Luas: " + luas(p, l));
}

int luas(int panjang, int lebar) {
    return panjang * lebar;
}
```

Perhatikan:

- `main` sekarang pendek dan mudah dibaca seperti daftar langkah.
- `Scanner` dibuat **sekali** di `main`, lalu dikirim ke method yang membutuhkannya sebagai parameter.
- `menuLuas` memanggil method lain, `luas`. Method boleh memanggil method lain.
- Untuk menambah pilihan baru, cukup tambahkan satu `case` dan satu method baru, tanpa mengubah bagian lain.

:::tip
**Coba sendiri:** tambahkan pilihan `3. Kali dua angka` ke program di atas. Kamu perlu mengubah tiga tempat: `tampilkanMenu()`, `switch` di `main`, dan satu method baru `menuKali`.
:::

## 7. Kesalahan yang sering terjadi

| Kesalahan | Akibatnya |
|---|---|
| Hasil `return` tidak disimpan atau dipakai | Nilainya terbuang. Tulis `int hasil = hitung(...);`. |
| Method mencetak hasil, padahal seharusnya `return` | Hasilnya tidak bisa dipakai untuk perhitungan berikutnya. |
| Memakai variabel lokal milik method lain | Error *cannot find symbol*. Kirim nilainya lewat parameter atau `return`. |
| Method ditulis di dalam `main` | Error saat compile. Setiap method ditulis di luar kurung kurawal method lain. |
| Jumlah atau urutan argumen tidak sesuai parameter | Error saat compile, atau hasil tertukar jika tipenya sama. |

:::exercise id=perbaiki-rata-rata title="Perbaiki kode" require=return
Program di bawah seharusnya membaca tiga nilai, lalu mencetak rata-ratanya dengan format `Rata-rata: 80.0`. Method `rataRata` sudah dibuat, tetapi programnya belum benar. Ada **tiga** kesalahan yang berkaitan dengan method. Temukan dan perbaiki.

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int a = input.nextInt();
    int b = input.nextInt();
    int c = input.nextInt();
    rataRata(a, b, c);
    System.out.println("Rata-rata: " + hasil);
}

double rataRata(int x, int y, int z) {
    double hasil = (x + y + z) / 3.0;
    System.out.println(hasil);
}
```

```tests
- input: "70\n80\n90"
  output: "Rata-rata: 80.0"
- input: "100\n90\n95"
  output: "Rata-rata: 95.0"
- input: "60\n61\n62"
  output: "Rata-rata: 61.0"
  hidden: true
```

```hint
Mulai dari method `rataRata`. Method ini bertipe `double`, jadi harus diakhiri dengan `return`. Mencetak hasil di dalam method juga membuat output kelebihan satu baris.
```

```hint
Di `main`, variabel `hasil` tidak dikenal, karena dibuat di dalam `rataRata`. Simpan nilai yang dikembalikan method ke variabel baru di `main`, misalnya `double hasil = rataRata(a, b, c);`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int a = input.nextInt();
    int b = input.nextInt();
    int c = input.nextInt();
    double hasil = rataRata(a, b, c);
    System.out.println("Rata-rata: " + hasil);
}

double rataRata(int x, int y, int z) {
    double hasil = (x + y + z) / 3.0;
    return hasil;
}
```
:::

## 8. Latihan soal cerita

Pada latihan di bawah, `main` sudah disediakan. Tugasmu menulis method yang dipanggil oleh `main`. Baca dulu cara method itu dipanggil: dari situ kamu tahu nama method, parameter yang diterimanya, dan tipe hasilnya.

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input, termasuk uji tersembunyi untuk nilai batas. Sebelum method ditulis, program belum bisa di-compile dan muncul error *cannot find symbol*. Itu wajar: Java memberi tahu bahwa method yang dipanggil `main` belum ada. Latihan ini tidak dinilai.
:::

:::progress
:::

:::exercise id=luas-lantai title="Keramik lantai" require=return
Pak Budi ingin memasang keramik di beberapa ruangan. Ia perlu tahu luas setiap ruangan. Tulis method `luas` yang menerima panjang dan lebar ruangan (bilangan bulat, dalam meter), lalu **mengembalikan** luasnya.

| Input | Output |
|---|---|
| `4`<br>`5` | `Luas: 20 m2` |
| `3`<br>`7` | `Luas: 21 m2` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int panjang = input.nextInt();
    int lebar = input.nextInt();
    System.out.println("Luas: " + luas(panjang, lebar) + " m2");
}

// Tulis method luas di sini.
```

```tests
- input: "4\n5"
  output: "Luas: 20 m2"
- input: "3\n7"
  output: "Luas: 21 m2"
- input: "1\n1"
  output: "Luas: 1 m2"
  hidden: true
```

```hint
Perhatikan pemanggilannya: `luas(panjang, lebar)` menerima dua `int`, dan hasilnya digabung ke teks, jadi method ini mengembalikan nilai. Bentuknya: `int luas(int panjang, int lebar) { ... }`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int panjang = input.nextInt();
    int lebar = input.nextInt();
    System.out.println("Luas: " + luas(panjang, lebar) + " m2");
}

int luas(int panjang, int lebar) {
    return panjang * lebar;
}
```
:::

:::exercise id=kasir-method title="Kasir dengan diskon" require="hitungTotal, hitungDiskon, return"
Ini program kasir dari Sesi 5, sekarang dipecah menjadi method. Toko memberi **diskon 10%** jika total belanja **Rp100.000 atau lebih**. Di bawah itu tidak ada diskon. Diskon dihitung dengan `total / 10` (pembagian bilangan bulat).

Tulis dua method:

- `hitungTotal(harga, jumlah)` mengembalikan harga dikali jumlah barang.
- `hitungDiskon(total)` mengembalikan besar diskon untuk total tersebut.

| Input (harga, lalu jumlah) | Output |
|---|---|
| `25000`<br>`3` | `Total: 75000`<br>`Diskon: 0`<br>`Bayar: 75000` |
| `60000`<br>`2` | `Total: 120000`<br>`Diskon: 12000`<br>`Bayar: 108000` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int harga = input.nextInt();
    int jumlah = input.nextInt();

    int total = hitungTotal(harga, jumlah);
    int diskon = hitungDiskon(total);

    System.out.println("Total: " + total);
    System.out.println("Diskon: " + diskon);
    System.out.println("Bayar: " + (total - diskon));
}

// Tulis method hitungTotal dan hitungDiskon di sini.
```

```tests
- input: "25000\n3"
  output: |
    Total: 75000
    Diskon: 0
    Bayar: 75000
- input: "60000\n2"
  output: |
    Total: 120000
    Diskon: 12000
    Bayar: 108000
- input: "50000\n2"
  output: |
    Total: 100000
    Diskon: 10000
    Bayar: 90000
  hidden: true
  label: tepat Rp100.000
- input: "99999\n1"
  output: |
    Total: 99999
    Diskon: 0
    Bayar: 99999
  hidden: true
```

```hint
Kedua method mengembalikan `int`. `hitungTotal` butuh dua parameter, sedangkan `hitungDiskon` hanya butuh satu.
```

```hint
Di dalam `hitungDiskon`, gunakan `if`: jika `total >= 100000`, kembalikan `total / 10`. Selain itu, kembalikan `0`. Ingat, setiap jalur harus diakhiri `return`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int harga = input.nextInt();
    int jumlah = input.nextInt();

    int total = hitungTotal(harga, jumlah);
    int diskon = hitungDiskon(total);

    System.out.println("Total: " + total);
    System.out.println("Diskon: " + diskon);
    System.out.println("Bayar: " + (total - diskon));
}

int hitungTotal(int harga, int jumlah) {
    return harga * jumlah;
}

int hitungDiskon(int total) {
    if (total >= 100000) {
        return total / 10;
    }
    return 0;
}
```
:::

:::exercise id=grade-method title="Grade satu kelas" require="grade, return"
Dosen ingin mengubah nilai angka beberapa mahasiswa menjadi grade huruf. Programnya membaca jumlah mahasiswa `n`, lalu `n` nilai. Untuk setiap nilai, cetak grade-nya.

| Nilai | Grade |
|---|---|
| 85 ke atas | `A` |
| 70 sampai 84 | `B` |
| 55 sampai 69 | `C` |
| di bawah 55 | `D` |

Tulis method `grade` yang menerima satu nilai dan **mengembalikan** grade-nya sebagai `String`, lalu panggil method itu di dalam perulangan.

| Input | Output |
|---|---|
| `3`<br>`90`<br>`72`<br>`40` | `A`<br>`B`<br>`D` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int n = input.nextInt();
    for (int i = 0; i < n; i++) {
        int nilai = input.nextInt();
        // Cetak grade untuk nilai ini dengan memanggil method grade.
    }
}

// Tulis method grade di sini.
```

```tests
- input: "3\n90\n72\n40"
  output: |
    A
    B
    D
- input: "2\n60\n100"
  output: |
    C
    A
- input: "4\n85\n70\n55\n54"
  output: |
    A
    B
    C
    D
  hidden: true
  label: nilai batas
```

```hint
Bentuk method-nya: `String grade(int nilai) { ... }`. Di dalamnya, gunakan `if`, `else if`, dan `else`, dan setiap cabang diakhiri `return` dengan huruf grade-nya.
```

```hint
Di dalam perulangan, cetak hasil method: `System.out.println(grade(nilai));`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int n = input.nextInt();
    for (int i = 0; i < n; i++) {
        int nilai = input.nextInt();
        System.out.println(grade(nilai));
    }
}

String grade(int nilai) {
    if (nilai >= 85) {
        return "A";
    } else if (nilai >= 70) {
        return "B";
    } else if (nilai >= 55) {
        return "C";
    } else {
        return "D";
    }
}
```
:::

:::exercise id=menu-kalkulator title="Menu kalkulator" require="tambah, kurang, kali, bagi"
Menu kalkulator dari Sesi 7 sudah disiapkan di `main`. Setiap pilihan sekarang memanggil satu method. Tugasmu menulis keempat method itu:

- `tambah(a, b)`, `kurang(a, b)`, dan `kali(a, b)` **mengembalikan** hasilnya sebagai `int`.
- `bagi(a, b)` adalah method `void` yang **mencetak** sendiri hasilnya: `Hasil: ` diikuti hasil pembagian desimal. Jika `b` bernilai 0, cetak `Tidak bisa dibagi 0`.

Agar mudah diperiksa, program ini tidak mencetak daftar menu. Input berisi pilihan, lalu dua angka. Pilihan `0` mengakhiri program.

| Input | Output |
|---|---|
| `1`<br>`5`<br>`3`<br>`4`<br>`7`<br>`2`<br>`0` | `Hasil: 8`<br>`Hasil: 3.5`<br>`Selesai` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int pilihan;
    do {
        pilihan = input.nextInt();
        if (pilihan >= 1 && pilihan <= 4) {
            int a = input.nextInt();
            int b = input.nextInt();
            switch (pilihan) {
                case 1:
                    System.out.println("Hasil: " + tambah(a, b));
                    break;
                case 2:
                    System.out.println("Hasil: " + kurang(a, b));
                    break;
                case 3:
                    System.out.println("Hasil: " + kali(a, b));
                    break;
                case 4:
                    bagi(a, b);
                    break;
            }
        }
    } while (pilihan != 0);
    System.out.println("Selesai");
}

// Tulis method tambah, kurang, kali, dan bagi di sini.
```

```tests
- input: "1\n5\n3\n4\n7\n2\n0"
  output: |
    Hasil: 8
    Hasil: 3.5
    Selesai
- input: "2\n10\n4\n3\n6\n7\n0"
  output: |
    Hasil: 6
    Hasil: 42
    Selesai
- input: "4\n9\n0\n4\n6\n3\n0"
  output: |
    Tidak bisa dibagi 0
    Hasil: 2.0
    Selesai
  hidden: true
  label: pembagian dengan 0
- input: "0"
  output: Selesai
  hidden: true
```

```hint
Tiga method pertama bentuknya sama, misalnya `int tambah(int a, int b) { return a + b; }`. Perhatikan bahwa `bagi` dipanggil sendirian, tidak di dalam `println`, jadi method itu bertipe `void`.
```

```hint
Di dalam `bagi`, periksa dulu `if (b == 0)`. Untuk hasil desimal, ubah salah satu angka menjadi `double` sebelum membagi: `(double) a / b`. Tanpa itu, `7 / 2` menghasilkan `3`, bukan `3.5`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int pilihan;
    do {
        pilihan = input.nextInt();
        if (pilihan >= 1 && pilihan <= 4) {
            int a = input.nextInt();
            int b = input.nextInt();
            switch (pilihan) {
                case 1:
                    System.out.println("Hasil: " + tambah(a, b));
                    break;
                case 2:
                    System.out.println("Hasil: " + kurang(a, b));
                    break;
                case 3:
                    System.out.println("Hasil: " + kali(a, b));
                    break;
                case 4:
                    bagi(a, b);
                    break;
            }
        }
    } while (pilihan != 0);
    System.out.println("Selesai");
}

int tambah(int a, int b) {
    return a + b;
}

int kurang(int a, int b) {
    return a - b;
}

int kali(int a, int b) {
    return a * b;
}

void bagi(int a, int b) {
    if (b == 0) {
        System.out.println("Tidak bisa dibagi 0");
    } else {
        System.out.println("Hasil: " + ((double) a / b));
    }
}
```
:::

## Ringkasan

- **Method** adalah kumpulan perintah yang diberi nama. Method dibuat sekali dan bisa dipanggil berkali-kali.
- Program selalu mulai dari `main`. Method lain ditulis di luar `main` dan hanya berjalan saat dipanggil.
- Method `void` mengerjakan sesuatu tanpa menghasilkan nilai. Method dengan tipe hasil (`int`, `double`, `String`, …) mengembalikan nilai dengan `return`.
- **Parameter** adalah wadah di definisi method. **Argumen** adalah nilai yang dikirim saat memanggil. Keduanya dicocokkan sesuai urutan.
- Variabel lokal hanya berlaku di dalam method-nya. Data masuk lewat parameter, keluar lewat `return`.
- Hasil `return` harus disimpan atau dipakai, jika tidak, hasilnya terbuang.
- Pada program menu, buat satu method untuk setiap pilihan agar `main` tetap pendek dan mudah dibaca.
