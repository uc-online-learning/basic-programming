---
course: Pemrograman Dasar
eyebrow: Pemrograman Dasar · Python
title: Percabangan dengan `if`
lead: "Membuat program yang bisa mengambil keputusan: melakukan hal berbeda tergantung pada keadaan."
footer: Pemrograman Dasar · Materi belajar mandiri, tidak dinilai. Kode dijalankan di browsermu dengan Pyodide.
---

:::goals title="Setelah mempelajari halaman ini, kamu dapat:"
- menulis kondisi dengan operator perbandingan dan operator logika (`and`, `or`, `not`),
- menggunakan `if`, `else`, dan `elif` untuk memilih di antara beberapa kemungkinan,
- menyusun urutan kondisi `elif` dengan benar dan memeriksa nilai batas dalam soal cerita.
:::

:::howto title="Cara memakai halaman ini"
- Semua kode bisa **diubah dan dijalankan**. Tekan *▶ Jalankan* atau `Ctrl` + `Enter`. Tombol *↺ Reset* mengembalikan kode awal.
- Pada blok *Tebak*, tulis dulu tebakan outputmu sebelum menjalankan kode.
- Gunakan *Daftar isi* untuk berpindah antarbagian. Latihan yang sudah selesai diberi tanda ✓.
:::

## 1. Program yang bisa memilih

Sejauh ini program kita selalu menjalankan semua baris dari atas ke bawah. Padahal di dunia nyata, banyak keputusan bergantung pada keadaan: *kalau hujan, bawa payung*; *kalau nilainya 70 atau lebih, mahasiswa lulus*.

Di Python, keputusan seperti itu ditulis dengan `if`. Isi kotak *Input* dengan nilai yang berbeda, misalnya `85` lalu `55`, dan perhatikan outputnya.

```python playground title="Lulus atau tidak?" stdin="85"
nilai = int(input("Masukkan nilai: "))
if nilai >= 70:
    print("Selamat, kamu lulus!")
else:
    print("Belum lulus, tetap semangat.")
print("Terima kasih sudah mengecek nilai.")
```

Hanya **satu** dari dua pesan pertama yang dicetak, tergantung nilai yang dimasukkan. Baris terakhir tidak menjorok, jadi selalu dicetak.

## 2. Operator perbandingan

Kondisi dalam `if` adalah pertanyaan yang jawabannya hanya `True` (benar) atau `False` (salah). Pertanyaan itu biasanya dibuat dengan operator perbandingan.

| Operator | Arti | Contoh | Hasil |
|---|---|---|---|
| `==` | sama dengan | `5 == 5` | `True` |
| `!=` | tidak sama dengan | `5 != 3` | `True` |
| `>` | lebih dari | `2 > 7` | `False` |
| `<` | kurang dari | `2 < 7` | `True` |
| `>=` | lebih dari atau sama dengan | `70 >= 70` | `True` |
| `<=` | kurang dari atau sama dengan | `71 <= 70` | `False` |

:::tip
**Jangan tertukar:** satu tanda sama dengan (`=`) berarti *menyimpan nilai* ke variabel. Dua tanda sama dengan (`==`) berarti *membandingkan*.
:::

```python playground title="Mencoba perbandingan"
umur = 19
print(umur >= 17)
print(umur == 20)
print(umur != 20)

# Teks juga bisa dibandingkan. Huruf besar dan kecil dianggap berbeda.
print("python" == "Python")
```

:::predict title="True atau False?"
```python
stok = 0
harga = 15000
print(stok > 0)
print(harga <= 15000)
print(stok == 0)
```
`stok > 0` salah karena stok bernilai 0. `harga <= 15000` benar karena 15000 sama dengan 15000, dan `<=` menerima "sama dengan". `stok == 0` benar.
:::

## 3. Anatomi `if` dan `else`

<div class="anatomy">
  <div class="line"><span class="part p1">if</span> <span class="part p2">nilai &gt;= 70</span><span class="part p3">:</span></div>
  <div class="line"><span class="part p4">    print("Lulus")</span></div>
  <div class="line"><span class="part p1">else</span><span class="part p3">:</span></div>
  <div class="line"><span class="part p4">    print("Belum lulus")</span></div>
  <ul class="legend">
    <li style="--c:#1d5c8f"><strong><code>if</code> / <code>else</code></strong>: kata kunci. <code>else</code> artinya "jika tidak", dan tidak memiliki kondisi sendiri.</li>
    <li style="--c:#c2741a"><strong>Kondisi</strong>: pertanyaan yang hasilnya <code>True</code> atau <code>False</code>.</li>
    <li style="--c:#1f7a4d"><strong>Titik dua <code>:</code></strong> wajib ada di akhir baris <code>if</code> dan <code>else</code>.</li>
    <li style="--c:#8a3fa0"><strong>Blok</strong>: baris yang menjorok 4 spasi hanya dijalankan jika cabangnya terpilih.</li>
  </ul>
</div>

`else` boleh tidak ditulis. Tanpa `else`, program tidak melakukan apa-apa ketika kondisinya salah.

:::predict title="Mana yang dicetak?"
```python
saldo = 20000
harga = 25000
if saldo >= harga:
    print("Pembayaran berhasil")
    saldo = saldo - harga
else:
    print("Saldo tidak cukup")
print("Sisa saldo:", saldo)
```
20000 tidak lebih dari atau sama dengan 25000, jadi kondisinya `False` dan cabang `else` yang dijalankan. Kedua baris di dalam cabang `if` dilewati, termasuk pengurangan saldo, sehingga saldo tetap 20000.
:::

## 4. Banyak pilihan dengan `elif`

Kalau ada lebih dari dua kemungkinan, gunakan `elif` (singkatan dari *else if*). Python memeriksa kondisi **dari atas ke bawah** dan hanya menjalankan cabang **pertama** yang benar. Cabang lain dilewati.

```python playground title="Kategori suhu" stdin="31"
suhu = int(input("Suhu hari ini (°C): "))
if suhu >= 35:
    print("Sangat panas, minum yang banyak!")
elif suhu >= 28:
    print("Panas")
elif suhu >= 20:
    print("Sejuk")
else:
    print("Dingin")
```

Karena hanya cabang pertama yang benar yang dijalankan, **urutan kondisi sangat penting**. Coba tebak output program berikut, yang urutannya keliru.

:::predict title="Urutan yang keliru"
```python
nilai = 92
if nilai >= 60:
    print("C")
elif nilai >= 75:
    print("B")
elif nilai >= 85:
    print("A")
```
Hasilnya `C`, padahal 92 seharusnya mendapat A. Kondisi pertama, `92 >= 60`, sudah benar, jadi Python langsung mencetak C dan melewati semua `elif`. Untuk kondisi "lebih dari atau sama dengan", periksa batas yang **paling tinggi dulu**.
:::

## 5. Menggabungkan kondisi: `and`, `or`, `not`

| Operator | Benar jika… | Contoh |
|---|---|---|
| `and` | **kedua** kondisi benar | `umur >= 17 and punya_ktp` |
| `or` | **salah satu** (atau keduanya) benar | `hari == "Sabtu" or hari == "Minggu"` |
| `not` | kondisinya salah (membalik hasil) | `not sudah_bayar` |

```python playground title="Syarat beasiswa" stdin="3.6\n85"
ipk = float(input("IPK: "))
kehadiran = int(input("Kehadiran (%): "))

if ipk >= 3.5 and kehadiran >= 80:
    print("Memenuhi syarat beasiswa")
else:
    print("Belum memenuhi syarat beasiswa")
```

:::tip
**Coba sendiri:** ubah input menjadi IPK `3.8` dan kehadiran `70`. Lalu ganti `and` menjadi `or` dan jalankan lagi. Apa bedanya?
:::

:::predict title="Jebakan or"
```python
hari = "Selasa"
if hari == "Sabtu" or "Minggu":
    print("Libur")
else:
    print("Masuk kuliah")
```
Hasilnya `Libur`, padahal hari Selasa. Python membaca kondisi ini sebagai `(hari == "Sabtu") or ("Minggu")`. Teks yang tidak kosong seperti `"Minggu"` selalu dianggap benar, sehingga seluruh kondisi selalu benar.

Cara yang benar adalah menulis perbandingannya lengkap di kedua sisi: `hari == "Sabtu" or hari == "Minggu"`.
:::

## 6. Kesalahan yang sering terjadi

| Kesalahan | Contoh | Perbaikan |
|---|---|---|
| Memakai `=` untuk membandingkan | `if nilai = 100:` | `if nilai == 100:` |
| Operator tertukar urutannya | `=>` atau `=<` | `>=` dan `<=` |
| Lupa titik dua | `else` | `else:` |
| Membandingkan teks dengan angka | `input()` langsung dibandingkan dengan `75` | ubah dulu dengan `int(input())` |
| Urutan `elif` keliru | batas rendah diperiksa lebih dulu | periksa batas tertinggi dulu |
| Jebakan `or` | `x == 1 or 2` | `x == 1 or x == 2` |

:::exercise id=perbaiki-ujian title="Perbaiki kode" require=if
Mahasiswa boleh mengikuti ujian akhir jika kehadirannya **75% atau lebih**. Program di bawah seharusnya membaca persentase kehadiran dan mencetak `Boleh ikut ujian` atau `Tidak boleh ikut ujian`. Ada **empat** kesalahan. Temukan dan perbaiki semuanya.

```python starter
kehadiran = input()
if kehadiran => 75
    print("Boleh ikut ujian")
else:
print("Tidak boleh ikut ujian")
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
Perbaiki satu per satu, lalu jalankan ulang setiap kali. Periksa penulisan operator, titik dua, indentasi di bawah `else`, dan tipe data hasil `input()`.
```

```solution
kehadiran = int(input())
if kehadiran >= 75:
    print("Boleh ikut ujian")
else:
    print("Tidak boleh ikut ujian")
```
:::

## 7. Latihan soal cerita

Sebelum menulis kode, garis bawahi kata-kata penting dalam cerita: *"atau lebih"*, *"lebih dari"*, *"dan"*, *"atau"*. Kata-kata ini menentukan operator yang tepat. Pikirkan juga **nilai batas**: apa yang terjadi tepat pada angka batasnya?

:::tip
**Tentang pemeriksaan:** tombol *✓ Cek Jawaban* menjalankan programmu dengan beberapa input, termasuk beberapa uji tersembunyi untuk nilai batas. Teks di dalam `input("...")` bebas, tetapi **format output harus persis** seperti contoh. Latihan ini tidak dinilai.
:::

:::progress
:::

:::exercise id=ganjil-genap title="Nomor antrean" require=if
Sebuah klinik membagi pasien ke dua ruang tunggu berdasarkan nomor antrean: nomor **genap** ke Ruang A, nomor **ganjil** ke Ruang B. Sebagai langkah pertama, buat program yang membaca sebuah bilangan bulat dan mencetak `Genap` atau `Ganjil`.

| Input | Output |
|---|---|
| `4` | `Genap` |
| `7` | `Ganjil` |

```python starter
nomor = int(input("Nomor antrean: "))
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
Operator `%` menghasilkan sisa pembagian. Bilangan genap adalah bilangan yang sisa pembagiannya dengan 2 sama dengan 0.
```

```solution
nomor = int(input("Nomor antrean: "))
if nomor % 2 == 0:
    print("Genap")
else:
    print("Ganjil")
```
:::

:::exercise id=tarif-parkir title="Tarif parkir" require=if
Tarif parkir mobil di sebuah mal adalah **Rp5.000 untuk 2 jam pertama**. Untuk setiap jam **setelah** 2 jam pertama, dikenakan tambahan Rp2.000 per jam. Lama parkir selalu berupa bilangan bulat dan paling sedikit 1 jam.

Buat program yang membaca lama parkir (dalam jam), lalu mencetak biayanya.

| Input | Output | Penjelasan |
|---|---|---|
| `1` | `Biaya parkir: 5000` | masih dalam 2 jam pertama |
| `5` | `Biaya parkir: 11000` | 5000 + 3 jam × 2000 |

```python starter
jam = int(input("Lama parkir (jam): "))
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
jam = int(input("Lama parkir (jam): "))
if jam <= 2:
    biaya = 5000
else:
    biaya = 5000 + (jam - 2) * 2000
print("Biaya parkir:", biaya)
```
:::

:::exercise id=nilai-huruf title="Nilai huruf" require=elif
Program studi mengubah nilai angka menjadi nilai huruf dengan aturan berikut:

| Nilai angka | Nilai huruf |
|---|---|
| 85 atau lebih | A |
| 70 sampai 84 | B |
| 60 sampai 69 | C |
| 50 sampai 59 | D |
| di bawah 50 | E |

Buat program yang membaca nilai angka (bilangan bulat 0–100), lalu mencetak nilai hurufnya. Contoh: input `72` menghasilkan `Nilai huruf: B`.

```python starter
nilai = int(input("Nilai angka: "))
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
Ingat contoh "Urutan yang keliru" di bagian 4. Mulailah dari batas tertinggi (85), lalu turun. Karena `elif` hanya diperiksa jika kondisi sebelumnya salah, kamu tidak perlu menulis batas atasnya, misalnya `nilai <= 84`.
```

```solution
nilai = int(input("Nilai angka: "))
if nilai >= 85:
    huruf = "A"
elif nilai >= 70:
    huruf = "B"
elif nilai >= 60:
    huruf = "C"
elif nilai >= 50:
    huruf = "D"
else:
    huruf = "E"
print("Nilai huruf:", huruf)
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

```python starter
total = int(input("Total belanja: "))
member = input("Member? (ya/tidak): ")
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
Tentukan dulu besar diskonnya (15, 10, atau 0) dengan `if`/`elif`/`else`. Kasus 15% harus diperiksa **lebih dulu**, karena pelanggan yang memenuhi kedua syarat juga memenuhi "salah satu syarat". Agar hasilnya bilangan bulat, hitung dengan `total * (100 - diskon) // 100`.
```

```solution
total = int(input("Total belanja: "))
member = input("Member? (ya/tidak): ")

if member == "ya" and total >= 100000:
    diskon = 15
elif member == "ya" or total >= 100000:
    diskon = 10
else:
    diskon = 0

bayar = total * (100 - diskon) // 100
print("Total bayar:", bayar)
```
:::

## Ringkasan

- Kondisi menghasilkan `True` atau `False`. Gunakan `==` untuk membandingkan, bukan `=`.
- `if` menjalankan bloknya hanya jika kondisinya benar. `else` menangani semua keadaan lainnya.
- `elif` diperiksa dari atas ke bawah, dan hanya cabang pertama yang benar yang dijalankan. Urutkan kondisi dengan hati-hati.
- `and` butuh kedua kondisi benar, `or` cukup salah satu, dan `not` membalik hasilnya. Tulis perbandingan lengkap di kedua sisi `or`.
- Selalu uji programmu pada nilai batas, misalnya tepat 70, tepat 2 jam, atau tepat Rp100.000.

Topik berikutnya: [Perulangan dengan for](../perulangan-for/).
