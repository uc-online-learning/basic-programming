---
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Python
title: Perulangan dengan `for`
lead: Membuat komputer mengerjakan hal yang sama berulang kali, tanpa menulis kode yang sama berulang kali.
footer: Pemrograman Dasar · Materi belajar mandiri, tidak dinilai. Kode dijalankan di browsermu dengan Pyodide.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- menulis perulangan `for` dengan `range()` dalam tiga bentuknya,
- menggunakan variabel akumulator untuk menjumlahkan atau menghitung sesuatu di dalam perulangan,
- menggabungkan `for` dengan `if` untuk menyelesaikan soal cerita.
:::

:::howto title="Cara memakai halaman ini"
- Semua kode di halaman ini bisa **diubah dan dijalankan**. Tekan *▶ Jalankan* atau `Ctrl` + `Enter`.
- Jangan takut merusak kode. Tombol *↺ Reset* selalu mengembalikan kode awal.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode. Menebak dulu membuatmu benar-benar membaca kode.
- Python berjalan langsung di browsermu. Saat pertama kali dibuka, Python perlu dimuat beberapa detik (lihat penanda di pojok kanan bawah).
:::

## 1. Mengapa perlu perulangan?

Bayangkan kamu diminta mencetak "Selamat pagi!" sebanyak 5 kali. Tanpa perulangan, kodenya seperti ini:

```python playground title="Tanpa perulangan"
print("Selamat pagi!")
print("Selamat pagi!")
print("Selamat pagi!")
print("Selamat pagi!")
print("Selamat pagi!")
```

Bagaimana kalau 100 kali? Atau sebanyak angka yang dimasukkan pengguna? Menyalin baris yang sama tidak lagi masuk akal. Dengan `for`, kodenya cukup dua baris:

```python playground title="Dengan perulangan for"
for i in range(5):
    print("Selamat pagi!")
```

:::tip
**Coba sendiri:** ubah angka `5` menjadi `100`, lalu jalankan lagi. Kemudian ubah isi `print` menjadi `print("Selamat pagi ke-", i)`. Apa yang kamu perhatikan tentang nilai `i`?
:::

## 2. Anatomi perulangan `for`

<div class="anatomy">
  <div class="line"><span class="part p1">for i in</span> <span class="part p2">range(5)</span><span class="part p3">:</span></div>
  <div class="line"><span class="part p4">    print(i)</span></div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong><code>for i in</code></strong>: <code>i</code> adalah variabel yang berganti nilai di setiap putaran. Namanya bebas, misalnya <code>angka</code> atau <code>minggu</code>.</li>
    <li style="--c:#c2741a"><strong><code>range(5)</code></strong>: deret nilai yang akan dilalui, yaitu 0, 1, 2, 3, 4.</li>
    <li style="--c:#1f7a4d"><strong>Titik dua <code>:</code></strong> wajib ada di akhir baris <code>for</code>.</li>
    <li style="--c:#8a3fa0"><strong>Badan perulangan</strong>: semua baris yang menjorok ke dalam (4 spasi) akan diulang.</li>
  </ul>
</div>

Perhatikan indentasi. Baris yang menjorok ikut diulang, sedangkan baris yang tidak menjorok dijalankan *setelah* perulangan selesai.

:::predict title="Di dalam atau di luar perulangan?"
```python
for i in range(3):
    print("Halo")
print("Selesai")
```
`print("Halo")` menjorok ke dalam, jadi diulang 3 kali. `print("Selesai")` tidak menjorok, jadi hanya dijalankan sekali setelah perulangan selesai.
:::

## 3. Tiga bentuk `range()`

| Bentuk | Arti | Contoh | Menghasilkan |
|---|---|---|---|
| `range(stop)` | dari 0 sampai sebelum *stop* | `range(5)` | 0, 1, 2, 3, 4 |
| `range(start, stop)` | dari *start* sampai sebelum *stop* | `range(1, 6)` | 1, 2, 3, 4, 5 |
| `range(start, stop, step)` | dari *start*, bertambah *step*, sampai sebelum *stop* | `range(0, 10, 2)` | 0, 2, 4, 6, 8 |

Satu aturan yang sering terlupa: **nilai *stop* tidak pernah ikut**. Untuk menghitung 1 sampai 10, tulis `range(1, 11)`.

```python playground title="Eksperimen dengan range()"
# list(...) dipakai agar isi range terlihat sekaligus
print(list(range(5)))
print(list(range(1, 6)))
print(list(range(0, 10, 2)))

# Ubah angka-angka di bawah ini dan lihat hasilnya
print(list(range(3, 8)))
```

:::predict title="Langkah 3"
```python
for i in range(2, 11, 3):
    print(i)
```
Mulai dari 2, lalu bertambah 3: 2, 5, 8. Langkah berikutnya adalah 11, tetapi 11 adalah nilai *stop*, jadi tidak ikut.
:::

:::predict title="Hitung mundur"
```python
for i in range(5, 0, -1):
    print(i)
print("Mulai!")
```
Dengan *step* negatif, nilainya berkurang: 5, 4, 3, 2, 1. Nilai 0 adalah *stop*, jadi tidak dicetak.
:::

## 4. Akumulator: menjumlahkan di dalam perulangan

Banyak soal meminta kita menjumlahkan atau menghitung sesuatu. Polanya selalu sama:

1. Siapkan variabel penampung **sebelum** perulangan, biasanya bernilai `0`.
2. Tambahkan nilainya **di dalam** perulangan.
3. Cetak hasilnya **setelah** perulangan selesai.

:::predict title="Berapa nilai total?"
```python
total = 0
for angka in range(1, 5):
    total = total + angka
print(total)
```
Telusuri setiap putaran:

| Putaran | `angka` | `total` sesudah putaran |
|---|---|---|
| 1 | 1 | 0 + 1 = 1 |
| 2 | 2 | 1 + 2 = 3 |
| 3 | 3 | 3 + 3 = 6 |
| 4 | 4 | 6 + 4 = 10 |

`range(1, 5)` berhenti sebelum 5, jadi hasilnya 10, bukan 15.
:::

Program di bawah meminta input dari pengguna. Isi kotak *Input* dengan angka lain, lalu jalankan ulang.

```python playground title="Jumlah 1 sampai n" stdin="10"
n = int(input("Sampai angka berapa? "))
total = 0
for i in range(1, n + 1):
    total = total + i
print("Jumlah 1 sampai", n, "adalah", total)
```

:::tip
**Mengapa `int(input())`?** `input()` selalu menghasilkan teks. Teks `"10"` tidak bisa dipakai di `range()` atau dijumlahkan, jadi kita ubah dulu menjadi bilangan bulat dengan `int()`.
:::

## 5. Perulangan pada teks dan daftar

`for` tidak hanya untuk angka. Perulangan bisa melewati setiap huruf dalam teks, atau setiap isi dalam daftar (list).

```python playground title="Melewati huruf dan isi daftar"
for huruf in "Python":
    print(huruf)

daftar_menu = ["nasi goreng", "mie ayam", "soto"]
for menu in daftar_menu:
    print("Menu hari ini:", menu)
```

### Menggabungkan `for` dan `if`

Di setiap putaran, kita bisa memeriksa sebuah kondisi. Contoh: menghitung bilangan genap dari 1 sampai 20.

```python playground title="Menghitung bilangan genap"
banyak_genap = 0
for angka in range(1, 21):
    if angka % 2 == 0:
        banyak_genap = banyak_genap + 1
print("Banyak bilangan genap:", banyak_genap)
```

:::predict title="Berapa huruf a?"
```python
jumlah = 0
for huruf in "banana":
    if huruf == "a":
        jumlah += 1
print(jumlah)
```
Perulangan memeriksa setiap huruf: b, a, n, a, n, a. Huruf "a" muncul 3 kali, jadi `jumlah` bernilai 3. `jumlah += 1` adalah cara singkat menulis `jumlah = jumlah + 1`.
:::

## 6. Kesalahan yang sering terjadi

| Kesalahan | Contoh | Perbaikan |
|---|---|---|
| Lupa titik dua | `for i in range(5)` | `for i in range(5):` |
| Badan perulangan tidak menjorok | baris `print` sejajar dengan `for` | beri 4 spasi di awal baris |
| Lupa bahwa *stop* tidak ikut | `range(1, 10)` untuk 1 sampai 10 | `range(1, 11)` |
| `print` hasil di dalam perulangan | total tercetak berkali-kali | pindahkan `print` ke luar perulangan |
| Akumulator dibuat di dalam perulangan | `total = 0` di dalam `for` | buat `total = 0` sebelum `for` |

:::exercise id=perbaiki-jumlah title="Perbaiki kode" require=for
Program di bawah seharusnya membaca angka `n`, lalu mencetak jumlah 1 sampai `n` **satu kali saja**. Ada **empat** kesalahan di dalamnya. Temukan dan perbaiki semuanya.

Contoh: jika input `5`, output harus `Jumlah: 15`.

```python starter
n = int(input())
total = 0
for i in range(1, n)
total = total + i
    print("Jumlah:", total)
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
Jalankan dulu kodenya dan baca pesan errornya. Setelah satu error diperbaiki, jalankan lagi untuk menemukan error berikutnya. Dua kesalahan terakhir tidak memunculkan error, tetapi hasilnya salah: periksa batas `range` dan posisi `print`.
```

```solution
n = int(input())
total = 0
for i in range(1, n + 1):
    total = total + i
print("Jumlah:", total)
```
:::

## 7. Latihan soal cerita

Baca setiap cerita dengan teliti. Sebelum menulis kode, tanyakan pada dirimu: *apa inputnya, apa yang diulang, dan apa outputnya?*

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input dan membandingkan outputnya. Teks di dalam `input("...")` bebas dan tidak ikut diperiksa, tetapi **format output harus persis** seperti contoh. Latihan ini tidak dinilai, jadi coba sebanyak yang kamu perlukan.
:::

:::progress
:::

:::exercise id=tabel-perkalian title="Tabel perkalian Bu Sari" require=for
Bu Sari, guru kelas 3 SD, ingin mencetak tabel perkalian untuk murid-muridnya. Ia cukup mengetik satu angka, lalu program mencetak perkalian angka itu dengan 1 sampai 10.

| Input | Output |
|---|---|
| `3` | `3 x 1 = 3`<br>`3 x 2 = 6`<br>…<br>`3 x 10 = 30` |

```python starter
angka = int(input("Masukkan angka: "))
# Tulis perulanganmu di bawah ini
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
Yang berubah di setiap baris hanyalah pengalinya, dari 1 sampai 10. Gunakan `range(1, 11)`. Untuk mencetak teks dan angka sekaligus, f-string sangat membantu: `print(f"{angka} x {i} = {angka * i}")`.
```

```solution
angka = int(input("Masukkan angka: "))
for i in range(1, 11):
    print(f"{angka} x {i} = {angka * i}")
```
:::

:::exercise id=tabungan-rina title="Tabungan Rina" require=for
Rina mulai menabung untuk membeli laptop. Pada minggu pertama ia menabung Rp10.000. Setiap minggu berikutnya, ia menabung Rp5.000 **lebih banyak** daripada minggu sebelumnya: minggu ke-2 Rp15.000, minggu ke-3 Rp20.000, dan seterusnya.

Buat program yang membaca jumlah minggu, lalu mencetak total tabungan Rina setelah minggu tersebut.

| Input | Output | Penjelasan |
|---|---|---|
| `3` | `Total tabungan: 45000` | 10000 + 15000 + 20000 |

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
Ada dua nilai yang berubah: *setoran minggu ini* (naik 5000 setiap putaran) dan *total tabungan* (bertambah sebesar setoran). Siapkan keduanya sebelum perulangan.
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

:::exercise id=segitiga-bintang title="Hiasan segitiga" require=for
Dimas sedang membuat hiasan teks untuk spanduk acara kampus. Ia ingin segitiga dari tanda bintang: baris pertama berisi 1 bintang, baris kedua 2 bintang, dan seterusnya sampai sebanyak angka yang dimasukkan.

| Input | Output |
|---|---|
| `3` | `*`<br>`**`<br>`***` |

```python starter
tinggi = int(input("Tinggi segitiga: "))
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
Di Python, teks bisa dikalikan dengan angka: `"*" * 3` menghasilkan `***`. Coba di blok Coba mana pun di atas.
```

```solution
tinggi = int(input("Tinggi segitiga: "))
for baris in range(1, tinggi + 1):
    print("*" * baris)
```
:::

:::exercise id=rekap-kelulusan title="Rekap kelulusan" require=for
Pak Budi selesai memeriksa ujian. Mahasiswa dinyatakan **lulus jika nilainya 70 atau lebih**. Program menerima input berupa banyaknya mahasiswa, lalu nilai setiap mahasiswa satu per satu. Setelah semua nilai dimasukkan, program mencetak banyaknya mahasiswa yang lulus dan tidak lulus.

| Input | Output |
|---|---|
| `4`<br>`80`<br>`65`<br>`70`<br>`90` | `Lulus: 3`<br>`Tidak lulus: 1` |

Baris pertama input (`4`) adalah banyaknya mahasiswa, bukan nilai.

```python starter
banyak = int(input("Banyak mahasiswa: "))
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
`input()` untuk nilai harus berada **di dalam** perulangan, karena ada satu nilai untuk setiap mahasiswa. Perhatikan juga kata "70 atau lebih": operator mana yang tepat, `>` atau `>=`?
```

```solution
banyak = int(input("Banyak mahasiswa: "))
lulus = 0
for i in range(banyak):
    nilai = int(input(f"Nilai mahasiswa ke-{i + 1}: "))
    if nilai >= 70:
        lulus = lulus + 1
print("Lulus:", lulus)
print("Tidak lulus:", banyak - lulus)
```
:::

## Ringkasan

- `for variabel in range(...):` mengulang badan perulangan untuk setiap nilai dalam deret.
- `range(stop)`, `range(start, stop)`, dan `range(start, stop, step)`. Nilai *stop* tidak pernah ikut.
- Baris yang menjorok ke dalam diulang. Baris yang tidak menjorok dijalankan setelah perulangan selesai.
- Pola akumulator: siapkan sebelum perulangan, ubah di dalam, cetak setelahnya.
- `for` juga bisa melewati setiap huruf dalam teks dan setiap isi list.

Topik sebelumnya: [Percabangan dengan if](../percabangan-if/).
