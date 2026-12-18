---
language: java
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Java
title: String
lead: Mengolah teks dengan method bawaan String. Kamu akan mengambil sebagian kata, mengubah huruf, membandingkan isian pengguna, memecah data, dan membuat output yang rapi.
footer: Materi belajar mandiri, tidak dinilai. Kode Java dijalankan di browsermu dengan CheerpJ.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- mengambil karakter dan potongan teks dengan `charAt`, `substring`, dan `indexOf`,
- mengubah dan membandingkan teks dengan `toUpperCase`, `trim`, `replace`, `equals`, dan `contains`,
- memecah satu baris data dengan `split` dan merapikan output dengan `String.format`.
:::

:::howto title="Cara memakai halaman ini"
- Seperti di Sesi 9, kode ditulis sebagai program lengkap yang mulai berjalan dari `void main() { ... }`. Method lain ditulis di luar `main`.
- Tekan *▶ Jalankan* atau `Ctrl` + `Enter` untuk menjalankan kode. Tombol *↺ Reset* mengembalikan kode awal.
- Jika program meminta input, ketik langsung di terminal lalu tekan `Enter`. Tombol *■ Stop* menghentikan program.
- **Bantuan mengetik**, seperti di IntelliJ: ketik `sout` lalu tekan `Tab` untuk menulis `System.out.println();`. Setelah nama variabel `String` diikuti titik, misalnya `nama.`, muncul daftar method String yang bisa dipilih dengan `Enter`.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
:::

## 1. Teks adalah deretan karakter

`String` menyimpan teks: nama, alamat, kata sandi, atau satu baris data. Java melihat String sebagai **deretan karakter** yang masing-masing punya nomor urut, disebut **indeks**. Seperti indeks array di Sesi 10, indeks String **dimulai dari 0**. Spasi juga dihitung sebagai karakter.

<div class="str-index">
  <div class="cells"><span class="cell on"><b>B</b><i>0</i></span><span class="cell"><b>u</b><i>1</i></span><span class="cell"><b>d</b><i>2</i></span><span class="cell"><b>i</b><i>3</i></span><span class="cell sp"><b>␣</b><i>4</i></span><span class="cell on"><b>S</b><i>5</i></span><span class="cell"><b>a</b><i>6</i></span><span class="cell"><b>n</b><i>7</i></span><span class="cell"><b>t</b><i>8</i></span><span class="cell"><b>o</b><i>9</i></span><span class="cell"><b>s</b><i>10</i></span><span class="cell"><b>o</b><i>11</i></span></div>
  <p class="cap"><code>"Budi Santoso"</code> berisi 12 karakter, dengan indeks 0 sampai 11. <code>charAt(0)</code> adalah <code>'B'</code> dan <code>charAt(5)</code> adalah <code>'S'</code>. Indeks terakhir selalu <code>length() - 1</code>.</p>
</div>

Tiga method untuk mengenal isi sebuah String:

| Method | Hasil | Contoh untuk `"Budi Santoso"` |
|---|---|---|
| `length()` | jumlah karakter | `12` |
| `charAt(i)` | karakter (`char`) pada indeks `i` | `charAt(5)` → `'S'` |
| `indexOf(teks)` | indeks tempat `teks` pertama kali ditemukan, atau `-1` jika tidak ada | `indexOf(" ")` → `4` |

```java playground title="Mengenal isi nama"
void main() {
    Scanner input = new Scanner(System.in);
    System.out.print("Nama lengkap: ");
    String nama = input.nextLine();

    System.out.println("Jumlah karakter: " + nama.length());
    System.out.println("Huruf pertama: " + nama.charAt(0));
    System.out.println("Huruf terakhir: " + nama.charAt(nama.length() - 1));
    System.out.println("Spasi pertama di indeks: " + nama.indexOf(" "));
}
```

Karena setiap karakter punya indeks, kita bisa memeriksa satu per satu dengan perulangan `for`, sama seperti membaca isi array:

```java playground title="Menghitung huruf vokal"
void main() {
    String kalimat = "belajar java itu seru";
    int vokal = 0;
    for (int i = 0; i < kalimat.length(); i++) {
        char c = kalimat.charAt(i);
        if (c == 'a' || c == 'i' || c == 'u' || c == 'e' || c == 'o') {
            vokal++;
        }
    }
    System.out.println("Jumlah vokal: " + vokal);
}
```

:::tip
`charAt` menghasilkan `char`, jadi dibandingkan dengan tanda kutip tunggal: `c == 'a'`. Teks lengkap (`String`) memakai tanda kutip ganda: `"a"`.
:::

## 2. Mengambil potongan teks: `substring`

`substring(awal, akhir)` mengambil sebagian teks, **mulai** dari indeks `awal` **sampai sebelum** indeks `akhir`. Karakter pada indeks `akhir` tidak ikut diambil.

<div class="str-index">
  <div class="cells"><span class="cell"><b>B</b><i>0</i></span><span class="cell"><b>u</b><i>1</i></span><span class="cell"><b>d</b><i>2</i></span><span class="cell"><b>i</b><i>3</i></span><span class="cell sp"><b>␣</b><i>4</i></span><span class="cell on"><b>S</b><i>5</i></span><span class="cell on"><b>a</b><i>6</i></span><span class="cell on"><b>n</b><i>7</i></span><span class="cell on"><b>t</b><i>8</i></span><span class="cell end"><b>o</b><i>9</i></span><span class="cell"><b>s</b><i>10</i></span><span class="cell"><b>o</b><i>11</i></span></div>
  <p class="cap"><code>"Budi Santoso".substring(5, 9)</code> menghasilkan <code>"Sant"</code>: indeks 5, 6, 7, dan 8. Indeks 9 (bergaris putus-putus) adalah batas akhir dan <strong>tidak ikut</strong>. Panjang hasilnya selalu <code>akhir - awal</code>, di sini 9 - 5 = 4 karakter.</p>
</div>

Jika hanya diberi satu angka, `substring(awal)` mengambil semuanya mulai dari `awal` sampai karakter terakhir.

:::predict title="Potongan-potongan teks"
```java
void main() {
    String kota = "Surabaya";
    System.out.println(kota.substring(0, 4));
    System.out.println(kota.substring(4));
    System.out.println(kota.substring(2, 3));
    System.out.println(kota.indexOf("ra"));
    System.out.println(kota.indexOf("x"));
}
```
`substring(0, 4)` mengambil indeks 0 sampai 3: `Sura`. `substring(4)` mengambil dari indeks 4 sampai habis: `baya`. `substring(2, 3)` hanya mengambil satu karakter, indeks 2: `r`. `"ra"` pertama kali muncul di indeks 2. Karena `"x"` tidak ada di `"Surabaya"`, `indexOf` menghasilkan `-1`.
:::

`indexOf` dan `substring` sering dipakai bersama. Contohnya, nama depan adalah potongan dari awal sampai **sebelum** spasi pertama:

```java playground title="Nama depan dan nama belakang"
void main() {
    String nama = "Budi Santoso";
    int spasi = nama.indexOf(" ");
    String depan = nama.substring(0, spasi);
    String belakang = nama.substring(spasi + 1);
    System.out.println("Nama depan: " + depan);
    System.out.println("Nama belakang: " + belakang);
}
```

## 3. Mengubah teks, dan hasilnya harus disimpan

| Method | Hasil | Contoh |
|---|---|---|
| `toUpperCase()` | semua huruf menjadi kapital | `"Budi"` → `"BUDI"` |
| `toLowerCase()` | semua huruf menjadi kecil | `"Budi"` → `"budi"` |
| `trim()` | spasi di awal dan akhir dibuang | `"  budi "` → `"budi"` |
| `replace(lama, baru)` | setiap `lama` diganti `baru` | `"08-123".replace("-", "")` → `"08123"` |

Ada satu aturan penting: **String tidak pernah berubah**. Method di atas tidak mengubah String aslinya. Method itu membuat String **baru** dan mengembalikannya, persis seperti method dengan `return` di Sesi 9. Jika hasilnya tidak disimpan, hasilnya terbuang.

:::predict title="Mengapa namanya tidak berubah?"
```java
void main() {
    String nama = "budi";
    nama.toUpperCase();
    System.out.println(nama);

    String kapital = nama.toUpperCase();
    System.out.println(kapital);

    nama = nama.toUpperCase();
    System.out.println(nama);
}
```
Baris `nama.toUpperCase();` membuat `"BUDI"`, tetapi hasilnya tidak disimpan, jadi `nama` tetap `budi`. Hasil kedua disimpan ke variabel baru, `kapital`. Pada bagian ketiga, hasilnya disimpan kembali ke `nama` sendiri, sehingga `nama` sekarang berisi `BUDI`.
:::

Method String juga bisa **dirangkai**. Setiap titik bekerja pada hasil dari method sebelumnya, dari kiri ke kanan:

```java playground title="Merapikan isian pengguna"
void main() {
    Scanner input = new Scanner(System.in);
    System.out.print("Nomor HP (boleh pakai spasi atau tanda -): ");
    String hp = input.nextLine();

    String rapi = hp.trim().replace(" ", "").replace("-", "");
    System.out.println("Disimpan sebagai: " + rapi);
    System.out.println("Jumlah digit: " + rapi.length());
}
```

## 4. Membandingkan teks: `equals`, bukan `==`

Untuk membandingkan **isi** dua String, selalu gunakan `equals`. Operator `==` pada String tidak memeriksa isinya, tetapi memeriksa apakah keduanya objek yang sama di memori. Hasilnya bisa `false` walaupun tulisannya sama persis.

Jalankan program di bawah dan ketik `admin`:

```java playground title="== dan equals"
void main() {
    Scanner input = new Scanner(System.in);
    System.out.print("Username: ");
    String user = input.nextLine();

    System.out.println("Dengan == : " + (user == "admin"));
    System.out.println("Dengan equals : " + user.equals("admin"));
    System.out.println("Dengan equalsIgnoreCase : " + user.equalsIgnoreCase("ADMIN"));
}
```

Teks yang diketik pengguna adalah objek baru, jadi `==` menghasilkan `false` walaupun isinya `admin`. `equals` membandingkan isinya, jadi hasilnya `true`.

| Method | Hasil `true` jika |
|---|---|
| `a.equals(b)` | isi `a` dan `b` sama persis, termasuk huruf besar dan kecil |
| `a.equalsIgnoreCase(b)` | isinya sama, huruf besar dan kecil tidak dibedakan |
| `a.contains(b)` | `b` ada di dalam `a` |
| `a.isEmpty()` | `a` tidak berisi karakter apa pun (`""`) |

```java playground title="Menu dengan jawaban teks"
void main() {
    Scanner input = new Scanner(System.in);
    System.out.print("Mau lanjut? (ya/tidak): ");
    String jawab = input.nextLine().trim();

    if (jawab.equalsIgnoreCase("ya")) {
        System.out.println("Oke, kita lanjut.");
    } else if (jawab.equalsIgnoreCase("tidak")) {
        System.out.println("Sampai jumpa.");
    } else {
        System.out.println("Jawab dengan ya atau tidak.");
    }
}
```

:::tip
**Coba sendiri:** jalankan lagi dan ketik `  YA ` (dengan spasi dan huruf kapital). Program tetap paham, karena `trim()` membuang spasinya dan `equalsIgnoreCase` tidak membedakan huruf besar dan kecil.
:::

## 5. Memecah satu baris data: `split`

Data sering disimpan sebagai satu baris teks dengan pemisah, misalnya koma: `"Roti,5000,3"` berarti nama barang, harga, dan jumlah. Di Sesi 14 kamu akan membaca baris seperti ini dari file.

`split(pemisah)` memecah teks di setiap pemisah dan menghasilkan **array String**:

| Indeks | 0 | 1 | 2 |
|---|---|---|---|
| `"Roti,5000,3".split(",")` | `"Roti"` | `"5000"` | `"3"` |

Hasil `split` selalu berupa teks. Agar bisa dihitung, ubah dulu dengan `Integer.parseInt` atau `Double.parseDouble`, seperti saat membaca input di Sesi 5.

```java playground title="Satu baris menjadi tiga data"
void main() {
    String baris = "Roti,5000,3";
    String[] bagian = baris.split(",");

    String barang = bagian[0];
    int harga = Integer.parseInt(bagian[1]);
    int jumlah = Integer.parseInt(bagian[2]);

    System.out.println("Barang: " + barang);
    System.out.println("Subtotal: " + (harga * jumlah));
    System.out.println("Banyak bagian: " + bagian.length);
}
```

:::predict title="split dan tanda +"
```java
void main() {
    String data = "Ani,85,90";
    String[] d = data.split(",");
    System.out.println(d[1] + d[2]);
    System.out.println(Integer.parseInt(d[1]) + Integer.parseInt(d[2]));
    System.out.println(d.length);
}
```
`d[1]` dan `d[2]` masih berupa teks, jadi `+` **menggabungkan**: `"85" + "90"` menjadi `8590`. Setelah diubah dengan `Integer.parseInt`, `+` **menjumlahkan**: 85 + 90 = `175`. Array hasil `split` berisi 3 bagian.
:::

## 6. Output yang rapi: `String.format`

Struk atau tabel terlihat berantakan jika panjang nama barang berbeda-beda. `String.format` menyusun teks sesuai **format**, termasuk lebar kolom:

| Penanda | Artinya |
|---|---|
| `%s` | teks |
| `%d` | bilangan bulat |
| `%10s` | teks selebar 10 karakter, **rata kanan** |
| `%-10s` | teks selebar 10 karakter, **rata kiri** |
| `%6d` | bilangan selebar 6 karakter, rata kanan |
| `%n` | pindah baris (untuk `printf`) |

```java playground title="Struk dengan kolom rata"
void main() {
    System.out.println(String.format("%-12s%4s%9s", "Barang", "Qty", "Subtotal"));
    System.out.println(String.format("%-12s%4d%9d", "Roti", 3, 15000));
    System.out.println(String.format("%-12s%4d%9d", "Susu Kotak", 2, 15000));
    System.out.println(String.format("%-12s%4d%9d", "Teh", 10, 30000));
}
```

`%-12s` membuat kolom nama selebar 12 karakter dan rata kiri, sehingga kolom angka di sebelahnya selalu dimulai di posisi yang sama. Angka rata kanan, sehingga satuan, puluhan, dan ribuan tersusun lurus.

`System.out.printf(...)` sama dengan `System.out.println(String.format(...))`, tetapi tidak pindah baris otomatis, jadi tambahkan `%n` di akhir format. Ketik `souf` lalu `Tab` untuk menuliskannya.

## 7. Kesalahan yang sering terjadi

| Kesalahan | Akibatnya |
|---|---|
| Hasil `toUpperCase()`, `trim()`, atau `replace()` tidak disimpan | String tetap seperti semula. Tulis `nama = nama.trim();`. |
| Mengira karakter di indeks `akhir` ikut diambil `substring` | Hasilnya kurang satu karakter. Ingat: sampai **sebelum** `akhir`. |
| Membandingkan teks dengan `==` | Hasilnya `false` walaupun isinya sama. Gunakan `equals`. |
| Indeks melewati batas, misalnya `charAt(length())` | Error *StringIndexOutOfBoundsException*. Indeks terakhir adalah `length() - 1`. |
| Langsung menjumlahkan hasil `split` | Angkanya tergabung sebagai teks. Ubah dulu dengan `Integer.parseInt`. |

:::exercise id=perbaiki-singkatan title="Perbaiki kode" require=toUpperCase
Program di bawah seharusnya membaca nama kota, lalu mencetak namanya dalam huruf kapital dan kode tiga huruf pertamanya, juga kapital. Untuk input `Surabaya`, output yang benar:

```
SURABAYA
SUR
```

Ada dua kesalahan. Temukan dan perbaiki.

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    String kota = input.nextLine();
    kota.toUpperCase();
    System.out.println(kota);
    System.out.println(kota.substring(0, 2));
}
```

```tests
- input: "Surabaya"
  output: |
    SURABAYA
    SUR
- input: "malang"
  output: |
    MALANG
    MAL
- input: "Bandung"
  output: |
    BANDUNG
    BAN
  hidden: true
```

```hint
Jalankan dulu dan lihat outputnya. Apakah nama kota sudah kapital? Ingat bahwa `toUpperCase()` membuat String baru. Hasilnya perlu disimpan, misalnya kembali ke `kota`.
```

```hint
Untuk tiga huruf pertama, `substring` mengambil sampai **sebelum** indeks akhir. Indeks 0, 1, dan 2 berarti batas akhirnya 3.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    String kota = input.nextLine();
    kota = kota.toUpperCase();
    System.out.println(kota);
    System.out.println(kota.substring(0, 3));
}
```
:::

## 8. Latihan soal cerita

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input, termasuk uji tersembunyi. Pada latihan String, spasi dan huruf besar kecil ikut diperiksa. Jika ada uji yang belum lolos, bagian yang berbeda ditandai pada kolom "Output programmu". Latihan ini tidak dinilai.
:::

:::progress
:::

:::exercise id=username-kampus title="Username kampus" require="buatUsername, return"
Bagian IT kampus membuat username mahasiswa dari nama lengkap dengan aturan:

- huruf pertama nama depan, diikuti seluruh **kata terakhir** dari nama,
- semuanya huruf kecil,
- spasi di awal dan akhir input diabaikan,
- jika nama hanya satu kata, username adalah kata itu sendiri.

`main` sudah disediakan. Tulis method `buatUsername` yang menerima nama lengkap dan **mengembalikan** username-nya.

| Input | Output |
|---|---|
| `Budi Santoso` | `bsantoso` |
| `Siti Nur Aisyah` | `saisyah` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    String nama = input.nextLine();
    System.out.println(buatUsername(nama));
}

// Tulis method buatUsername di sini.
```

```tests
- input: "Budi Santoso"
  output: bsantoso
- input: "Siti Nur Aisyah"
  output: saisyah
- input: "   Rina Wijaya  "
  output: rwijaya
  hidden: true
  label: ada spasi di awal dan akhir
- input: "Andi"
  output: andi
  hidden: true
  label: nama satu kata
- input: "DEWI LESTARI"
  output: dlestari
  hidden: true
  label: huruf kapital
```

```hint
Bersihkan dulu namanya: `nama = nama.trim().toLowerCase();`. Lalu pecah dengan `split(" ")`. Kata terakhir ada di indeks `panjang array - 1`.
```

```hint
Jika hasil `split` hanya berisi satu kata (`kata.length == 1`), kembalikan kata itu. Jika tidak, gabungkan `kata[0].charAt(0)` dengan kata terakhir. Agar hasilnya String, mulai penggabungan dengan teks kosong: `"" + kata[0].charAt(0) + ...`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    String nama = input.nextLine();
    System.out.println(buatUsername(nama));
}

String buatUsername(String nama) {
    String[] kata = nama.trim().toLowerCase().split(" ");
    if (kata.length == 1) {
        return kata[0];
    }
    return "" + kata[0].charAt(0) + kata[kata.length - 1];
}
```
:::

:::exercise id=pecah-data title="Data barang dari satu baris" require="split, parseInt"
Kasir toko menyimpan data barang dalam satu baris: nama, harga, dan jumlah, dipisah koma. Kadang ada spasi di sekitar koma. Baca satu baris data, lalu cetak rinciannya.

| Input | Output |
|---|---|
| `Roti,5000,3` | `Barang: Roti`<br>`Harga: 5000`<br>`Jumlah: 3`<br>`Subtotal: 15000` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    String baris = input.nextLine();
    // Pecah baris, ubah harga dan jumlah menjadi angka, lalu cetak rinciannya.
}
```

```tests
- input: "Roti,5000,3"
  output: |
    Barang: Roti
    Harga: 5000
    Jumlah: 3
    Subtotal: 15000
- input: "Susu Kotak,7500,2"
  output: |
    Barang: Susu Kotak
    Harga: 7500
    Jumlah: 2
    Subtotal: 15000
- input: "Kopi , 4000 , 5"
  output: |
    Barang: Kopi
    Harga: 4000
    Jumlah: 5
    Subtotal: 20000
  hidden: true
  label: ada spasi di sekitar koma
```

```hint
`String[] bagian = baris.split(",");` menghasilkan tiga bagian. Harga ada di `bagian[1]` dan jumlah di `bagian[2]`.
```

```hint
Untuk data dengan spasi, misalnya `"Kopi , 4000 , 5"`, setiap bagian perlu di-`trim()` dulu, baik sebelum dicetak maupun sebelum diubah dengan `Integer.parseInt`. Tanpa `trim()`, `Integer.parseInt(" 4000 ")` menghasilkan error.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    String baris = input.nextLine();
    String[] bagian = baris.split(",");
    String barang = bagian[0].trim();
    int harga = Integer.parseInt(bagian[1].trim());
    int jumlah = Integer.parseInt(bagian[2].trim());
    System.out.println("Barang: " + barang);
    System.out.println("Harga: " + harga);
    System.out.println("Jumlah: " + jumlah);
    System.out.println("Subtotal: " + (harga * jumlah));
}
```
:::

:::exercise id=cek-sandi title="Cek kata sandi" require="length, contains"
Aplikasi pendaftaran memeriksa kata sandi baru dengan urutan aturan berikut, dan mencetak **satu** pesan saja:

1. Jika kurang dari 8 karakter, cetak `Terlalu pendek`.
2. Jika mengandung kata `password` (huruf besar atau kecil, misalnya `PassWord`), cetak `Jangan memakai kata password`.
3. Jika sama dengan username, tanpa membedakan huruf besar dan kecil, cetak `Jangan sama dengan username`.
4. Jika lolos semua aturan, cetak `Kata sandi diterima`.

Input berisi username di baris pertama, lalu kata sandi di baris kedua.

| Input | Output |
|---|---|
| `budi`<br>`rahasia` | `Terlalu pendek` |
| `budi`<br>`myPassword1` | `Jangan memakai kata password` |
| `budi`<br>`kucing2024` | `Kata sandi diterima` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    String username = input.nextLine();
    String sandi = input.nextLine();
    // Periksa sandi sesuai urutan aturan.
}
```

```tests
- input: "budi\nrahasia"
  output: Terlalu pendek
- input: "budi\nmyPassword1"
  output: Jangan memakai kata password
- input: "budi\nkucing2024"
  output: Kata sandi diterima
- input: "budisantoso\nBudiSantoso"
  output: Jangan sama dengan username
  hidden: true
  label: sama dengan username, huruf berbeda
- input: "ani\n12345678"
  output: Kata sandi diterima
  hidden: true
  label: tepat 8 karakter
- input: "ani\nPASSWORD"
  output: Jangan memakai kata password
  hidden: true
```

```hint
Gunakan `if`, `else if`, dan `else` sesuai urutan aturan. Aturan pertama: `sandi.length() < 8`.
```

```hint
Agar huruf besar dan kecil tidak dibedakan, ubah sandi menjadi huruf kecil sebelum memeriksa: `sandi.toLowerCase().contains("password")`. Untuk aturan ketiga, gunakan `equalsIgnoreCase`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    String username = input.nextLine();
    String sandi = input.nextLine();
    if (sandi.length() < 8) {
        System.out.println("Terlalu pendek");
    } else if (sandi.toLowerCase().contains("password")) {
        System.out.println("Jangan memakai kata password");
    } else if (sandi.equalsIgnoreCase(username)) {
        System.out.println("Jangan sama dengan username");
    } else {
        System.out.println("Kata sandi diterima");
    }
}
```
:::

:::exercise id=struk-rapi title="Struk belanja rapi" require="split, format"
Buat struk belanja dengan kolom yang rata. Input berisi jumlah barang `n`, lalu `n` baris data `nama,harga,jumlah`. Setiap baris struk berisi nama barang **rata kiri selebar 12 karakter**, lalu subtotal **rata kanan selebar 8 karakter**. Baris terakhir adalah `TOTAL` dengan format yang sama.

Gunakan format `"%-12s%8d"`.

| Input | Output |
|---|---|
| `2`<br>`Roti,5000,3`<br>`Susu Kotak,7500,2` | `Roti           15000`<br>`Susu Kotak     15000`<br>`TOTAL          30000` |

```java starter
void main() {
    Scanner input = new Scanner(System.in);
    int n = Integer.parseInt(input.nextLine());
    int total = 0;
    for (int i = 0; i < n; i++) {
        String baris = input.nextLine();
        // Pecah baris, hitung subtotal, cetak dengan String.format, dan tambahkan ke total.
    }
    // Cetak baris TOTAL.
}
```

```tests
- input: "2\nRoti,5000,3\nSusu Kotak,7500,2"
  output: |
    Roti           15000
    Susu Kotak     15000
    TOTAL          30000
- input: "3\nTeh,3000,10\nGula,14000,1\nMie Instan,3500,4"
  output: |
    Teh            30000
    Gula           14000
    Mie Instan     14000
    TOTAL          58000
- input: "1\nBeras Premium,75000,2"
  output: |
    Beras Premium  150000
    TOTAL         150000
  hidden: true
  label: nama dan angka yang panjang
```

```hint
Di dalam perulangan: `String[] b = baris.split(",");`, lalu `int subtotal = Integer.parseInt(b[1]) * Integer.parseInt(b[2]);`. Cetak dengan `System.out.println(String.format("%-12s%8d", b[0], subtotal));`.
```

```hint
Jangan lupa `total = total + subtotal;` di dalam perulangan. Setelah perulangan selesai, cetak `String.format("%-12s%8d", "TOTAL", total)`.
```

```solution
void main() {
    Scanner input = new Scanner(System.in);
    int n = Integer.parseInt(input.nextLine());
    int total = 0;
    for (int i = 0; i < n; i++) {
        String baris = input.nextLine();
        String[] b = baris.split(",");
        int subtotal = Integer.parseInt(b[1]) * Integer.parseInt(b[2]);
        System.out.println(String.format("%-12s%8d", b[0], subtotal));
        total = total + subtotal;
    }
    System.out.println(String.format("%-12s%8d", "TOTAL", total));
}
```
:::

## Ringkasan

- String adalah deretan karakter dengan indeks mulai dari 0. Indeks terakhir adalah `length() - 1`.
- `charAt(i)` mengambil satu karakter. `substring(awal, akhir)` mengambil potongan sampai **sebelum** `akhir`. `indexOf` mencari posisi teks, dan menghasilkan `-1` jika tidak ditemukan.
- String tidak pernah berubah. `toUpperCase`, `toLowerCase`, `trim`, dan `replace` menghasilkan String baru yang harus disimpan.
- Bandingkan isi teks dengan `equals` atau `equalsIgnoreCase`, bukan `==`.
- `split` memecah satu baris menjadi array String. Ubah bagian yang berupa angka dengan `Integer.parseInt`.
- `String.format` dengan `%-12s` dan `%8d` membuat kolom yang rata untuk struk dan tabel.
