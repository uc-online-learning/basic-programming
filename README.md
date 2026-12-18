# Pemrograman Dasar: Materi Interaktif

Materi belajar mandiri Pemrograman Dasar (Java) untuk kelas daring UC Online. Mahasiswa membaca penjelasan, menjalankan contoh kode, dan mengerjakan latihan dengan pemeriksaan otomatis, langsung di browser. Latihan tidak dinilai.

🔗 **Situs:** https://uc-online-learning.github.io/basic-programming/

Panduan ini menjelaskan cara **memakai dan mengelola** repositori. Cara **menulis isi materi** (blok kode, latihan, tes) ada di **[PANDUAN-MATERI.md](PANDUAN-MATERI.md)**.

---

## Daftar isi

1. [Gambaran singkat](#1-gambaran-singkat)
2. [Alur kerja: pull, ubah, push](#2-alur-kerja-pull-ubah-push)
3. [Membuat topik baru](#3-membuat-topik-baru)
4. [Memasang materi di Moodle](#4-memasang-materi-di-moodle)
5. [Aturan aman](#5-aturan-aman)
6. [Jika ada masalah](#6-jika-ada-masalah)

---

## 1. Gambaran singkat

- Setiap **topik** adalah satu folder, misalnya `perulangan-for/`.
- Di dalam setiap folder topik ada dua file:
  - `index.html`: sama untuk semua topik. **Jangan diubah.**
  - `content.md`: isi materi. **Hanya file ini yang Anda tulis.**
- Peta materi (16 sesi) di beranda ada di `content.md` pada folder utama.
- Setiap perubahan yang disimpan ke GitHub otomatis tampil di situs dalam 1–2 menit.

```
basic-programming/
├── README.md             ← panduan ini
├── PANDUAN-MATERI.md     ← cara menulis materi
├── content.md            ← peta materi di beranda
├── index.html            ← beranda (jangan diubah)
├── template-topik/       ← contoh untuk topik baru
├── percabangan-if/
│   ├── index.html        ← jangan diubah
│   └── content.md        ← isi materi
├── perulangan-for/
├── assets/               ← tampilan dan mesin Java (jangan diubah)
└── .nojekyll             ← jangan dihapus
```

---

## 2. Alur kerja: pull, ubah, push

Setiap kali mengubah materi, ikuti urutan ini:

1. **Pull:** ambil versi terbaru sebelum mulai, agar tidak menimpa perubahan dosen lain.
   ```
   git pull
   ```
2. **Ubah** file `content.md` yang diperlukan.
3. **Periksa hasilnya** dengan Live Server di VS Code: klik kanan `index.html` → **Open with Live Server**. Jalankan beberapa blok kode dan coba **Cek Jawaban** dengan jawabannya.
4. **Push:** simpan ke GitHub.
   ```
   git add .
   git commit -m "Perbaiki soal tabungan"
   git push
   ```
5. Tunggu 1–2 menit, lalu buka halamannya di situs dan tekan `Ctrl` + `F5`.

Jika memakai GitHub Desktop, langkah 1 adalah **Fetch origin** → **Pull origin**, dan langkah 4 adalah **Commit to main** → **Push origin**.

**Perubahan kecil tanpa komputer sendiri:** buka `content.md` di situs GitHub, klik ikon pensil (✏️), ubah, lalu klik **Commit changes**. Hasil interaktifnya baru terlihat setelah disimpan.

---

## 3. Membuat topik baru

1. **Salin folder `template-topik`**, lalu ganti namanya dengan huruf kecil, tanda `-`, dan tanpa spasi. Contoh: `string-dasar`.
2. **Buka `content.md`** di folder baru dan ganti isinya dengan materi Anda. Template sudah berisi contoh semua jenis blok, jadi cukup ubah atau hapus bagian yang tidak diperlukan. Rincian penulisannya ada di [PANDUAN-MATERI.md](PANDUAN-MATERI.md).
3. **Hubungkan ke peta materi.** Buka `content.md` di folder utama, cari sesinya di blok `:::course`, lalu tambahkan baris `folder:`:

   ```yaml
       - no: 12
         title: String
         folder: string-dasar
   ```

   Nilai `folder` harus sama persis dengan nama folder. Rincian peta materi ada di bagian 7 [PANDUAN-MATERI.md](PANDUAN-MATERI.md).
4. **Periksa** dengan Live Server, lalu **push** (lihat [bagian 2](#2-alur-kerja-pull-ubah-push)).

Alamat topik baru: `https://uc-online-learning.github.io/basic-programming/string-dasar/`

---

## 4. Memasang materi di Moodle

Pilih salah satu cara:

**Resource URL (disarankan, tampilan paling lega)**
1. **Add an activity or resource** → **URL**.
2. Isi *External URL* dengan alamat topik.
3. Di *Appearance* → *Display*, pilih **Open** atau **New window**.
4. Nyalakan *Activity completion* agar mahasiswa mendapat tanda centang.

**Halaman Moodle dengan iframe (tetap di dalam Moodle)**
1. **Add an activity or resource** → **Page**.
2. Di editor, buka tampilan kode HTML (tombol `<>` atau **Source code**), lalu tempel:
   ```html
   <iframe src="https://uc-online-learning.github.io/basic-programming/string-dasar/"
           width="100%" height="700" style="border:0; height:85vh;"
           title="Dasar-dasar String"></iframe>
   ```
3. Simpan. Jika iframe hilang setelah disimpan, Moodle memblokirnya. Gunakan cara Resource URL.

Satu topik sebaiknya dipasang sebagai satu aktivitas tersendiri, bukan ditempel langsung di halaman utama kursus.

---

## 5. Aturan aman

| ✅ Lakukan | ❌ Jangan |
|---|---|
| Ambil versi terbaru (**Pull**) sebelum mulai bekerja | Mengubah `index.html` atau folder `assets/` |
| Periksa hasil dengan Live Server sebelum push | Menghapus file `.nojekyll` |
| Tulis keterangan commit yang jelas | Mengganti nama folder topik yang sudah dipasang di Moodle (tautannya akan rusak) |
| Kabari rekan jika sedang mengubah topik yang sama | Mengganti `id` latihan yang sudah dipakai mahasiswa (progres mereka hilang) |
| Simpan kunci jawaban atau draf di luar repositori | Mengunggah file rahasia. Repositori ini **publik**, jadi siapa pun bisa melihat isinya. |

Semua perubahan tercatat di GitHub. Jika ada yang salah, versi sebelumnya bisa dikembalikan: buka file di GitHub → **History**, atau minta bantuan pengelola.

---

## 6. Jika ada masalah

| Masalah | Penyebab dan solusi |
|---|---|
| Kotak merah **"Kesalahan format materi"** | Ada kesalahan penulisan di `content.md`. Pesannya menyebutkan blok mana yang salah. Lihat [PANDUAN-MATERI.md](PANDUAN-MATERI.md), bagian 5.4 dan 6. |
| **"File materi tidak bisa dibuka"** | Halaman dibuka dengan klik dua kali. Gunakan Live Server. Jika terjadi di situs, pastikan nama file tepat `content.md` dan berada di folder topik. |
| Perubahan belum tampil di situs | Tunggu 1–2 menit, lalu tekan `Ctrl` + `F5`. Status unggahan bisa dilihat di tab **Actions** di GitHub. |
| **"Java gagal dimuat"** | Koneksi internet lambat atau terblokir. Muat ulang halaman. Pemuatan pertama memang memerlukan beberapa detik. |
| **"Java berhenti merespons"** | Muat ulang halaman. Jika terjadi berulang pada kode yang sama, laporkan ke pengelola beserta kodenya. |
| **Push** ditolak | Ada perubahan baru dari dosen lain. Jalankan `git pull` dulu, lalu `git push` lagi. |
| Semua halaman topik tidak bisa dibuka | Kemungkinan file `.nojekyll` terhapus. Kembalikan file kosong bernama `.nojekyll` di folder utama. |
| Topik baru tidak bisa diklik di beranda | Periksa baris `folder:` di blok `:::course` pada `content.md` folder utama. Nilainya harus sama persis dengan nama folder. |

---

## Teknologi

Java berjalan di browser dengan [CheerpJ](https://cheerpj.com): kode di-compile oleh compiler Java 25 asli yang sudah ada di dalam CheerpJ, lalu dijalankan oleh `assets/java/pgrunner.jar`, yang menangani input, output, dan batas waktu (lihat `assets/java/README.md`). Editor kode memakai [CodeMirror 5](https://codemirror.net/5/), Markdown dibaca dengan [marked](https://marked.js.org), dan blok tes dengan [js-yaml](https://github.com/nodeca/js-yaml). Pustaka-pustaka ini dimuat dari internet (CheerpJ dan jsDelivr), jadi tidak ada server atau proses build.

**Versi Python** dari materi ini diarsipkan di branch `arsip-python` (buka repositori di GitHub, lalu pilih branch tersebut).

**Pengelola:** Gentha Wibhi Miasa, UC Online
