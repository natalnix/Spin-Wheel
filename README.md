# Spin Wheel Undian

Aplikasi roda putar undian berbasis web dengan arsitektur modular (HTML, CSS, dan Vanilla JavaScript terpisah) untuk pembagian hadiah secara acak, cepat, dan transparan langsung dari browser—tanpa perlu server atau *build step*.

## Live Demo

Jika GitHub Pages sudah diaktifkan:
`https://natal69.github.io/spin-wheel-undian/`

## Fitur Utama

- **Pengacakan kriptografis tanpa *modulo bias*** — Pemilihan pemenang menggunakan `crypto.getRandomValues()` dengan teknik *rejection sampling* sehingga probabilitas setiap peserta tetap merata secara matematis.
- **Multi-pemenang per putaran** — Atur nama hadiah dan kuota pemenang. Setiap kali tombol **Putar** ditekan, seluruh sisa kuota untuk hadiah yang aktif akan diundi sekaligus.
- **Manajemen peserta otomatis** — Mendukung daftar peserta *bulk* (satu nama per baris) dengan opsi menghapus pemenang secara otomatis dari daftar agar tidak terpilih ulang. Statistik **Total peserta**, **Sudah keluar**, dan **Sisa peserta** terhitung secara *real-time*.
- **Ekspor kartu pemenang (PNG)** — Otomatis membuat gambar hasil beresolusi lebar `1080 px` (tinggi dinamis, otomatis terbagi menjadi 2 kolom bila pemenang lebih dari 8 orang) lengkap dengan stempel waktu lokal Indonesia. Tersedia opsi *auto-save* tiap putaran maupun tombol simpan daftar seluruh pemenang.
- **Penyimpanan lokal (`localStorage`)** — Seluruh data peserta, daftar hadiah, riwayat pemenang, dan preferensi centang tersimpan otomatis di browser (`spinwheel-v1`), sehingga tidak hilang saat halaman di-*refresh*.
- **Responsif & ramah aksesibilitas** — Menyesuaikan mode terang/gelap sistem (`prefers-color-scheme`) dan memperpendek durasi animasi dari 5 detik menjadi 300 ms jika perangkat mengaktifkan `prefers-reduced-motion`.
- **Proteksi klik ganda** — Tombol **Ulangi undian** dan **Hapus riwayat pemenang** memerlukan konfirmasi klik kedua dalam 3 detik untuk mencegah reset tidak sengaja.

## Cara Menggunakan

1. Buka `index.html` langsung di browser modern (atau akses melalui URL GitHub Pages). Pastikan `index.html`, `style.css`, dan `script.js` berada di folder yang sama.
2. Isi kolom **Peserta** dengan satu nama per baris.
3. Sesuaikan daftar **Hadiah dan jumlah pemenang** (klik **Tambah hadiah** bila perlu).
   > *Catatan: tombol **Hapus** pada daftar hadiah akan terkunci selama masih ada riwayat pemenang agar urutan indeks pemenang tetap konsisten.*
4. Centang opsi sesuai kebutuhan:
   - **Hapus pemenang dari daftar peserta** — mengeluarkan nama pemenang dari putaran berikutnya.
   - **Langsung simpan gambar setiap ada pemenang** — mengunduh PNG hasil undian secara otomatis tiap kali roda berhenti.
5. Klik **Putar**. Jika peserta berjumlah lebih dari 80 orang, teks pada irisan roda otomatis disembunyikan agar tampilan tetap bersih, tetapi seluruh nama tetap ikut diundi secara normal.
6. Gunakan **Simpan gambar semua pemenang** setelah acara selesai untuk merekap seluruh pemenang dalam satu file PNG.

## Perbedaan Tombol Reset

- **Ulangi undian**: Mengosongkan daftar pemenang sekaligus mengembalikan nama pemenang (yang sebelumnya otomatis terhapus) kembali ke daftar peserta.
- **Hapus riwayat pemenang**: Mengosongkan daftar pemenang tanpa mengembalikan nama ke daftar peserta.

## Catatan Teknis

- Tanpa *library* eksternal atau *bundler*; murni HTML, CSS, dan Vanilla JavaScript.
- Tipografi memakai font **Bricolage Grotesque** dari Google Fonts dengan *fallback* font sistem saat dijalankan *offline*.
- Format file unduhan gambar: `pemenang-<jumlah_total_pemenang>.png`.

## Struktur File

```text
.
├── index.html   # Struktur halaman dan elemen antarmuka
├── style.css    # Tata letak, tema terang/gelap, dan styling komponen
├── script.js    # Logika undian, animasi canvas, localStorage, dan ekspor PNG
└── README.md    # Dokumentasi proyek
```
