# Changelog

Semua perubahan penting pada proyek ini akan didokumentasikan dalam file ini.

Format berdasarkan [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
dan proyek ini mengikuti [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v1.15.0-live] - 2026-12-11

### Fitur Baru

- Pilih data yang tampil di portofolio lewat sakelar per data (foto, nomor HP, email, lokasi, tautan, posisi, ringkasan, pengalaman, pendidikan, skill, sertifikat, bahasa). Data yang dimatikan disaring server sebelum dikirim ke pengunjung; nama selalu tampil.
- "Tampilkan di Google" per portofolio, mati secara default sesuai UU Pelindungan Data Pribadi. Tanpa izin halaman memakai noindex dan tidak masuk sitemap; waktu perubahan izin dicatat.

### Peningkatan

- Link portofolio memakai slug nama (`/portfolio/<token>/<nama>`); link lama diarahkan otomatis.
- SEO portofolio yang diizinkan: judul, deskripsi, canonical, og:profile, JSON-LD ProfilePage, dan masuk sitemap.xml.
- Hero semua desain portofolio: foto di kiri, teks di kanan, pas satu layar; logo CV Pintar di bar atas.
- Dashboard: navigasi antarbagian (rail kanan di desktop, baris chip di tablet & HP), banner ringkas yang berganti otomatis setiap 5 detik.
- AI Saran memberi 5 opsi (pengalaman minimal 5 poin); prompt AI Saran dan Perbaiki Teks diperkuat.

### Perbaikan

- "Buat ulang" di AI Saran tetap memakai konteks isi dan item yang sedang diisi.

## [v1.14.0-live] - 2026-12-09

### Fitur Baru

- 6 desain situs portofolio yang bisa dipilih: Hutan, Kertas, Senja, Malam, Pop, dan Retro (neobrutalism).
- Template CV baru: Solo (ATS-friendly, satu kolom), Lombok (kreatif, header berwarna), Kupang (neobrutalism), dan Cirebon (Retro UI), termasuk ekspor PDF dan Word.
- Penjelajah Formasi CPNS 2026 dengan filter, rasio formasi dibanding pelamar, dan tingkat persaingan.

### Peningkatan

- Portofolio punya halaman sendiri: simpan otomatis, urutan karya, urungkan hapus, peran/tahun/tag per karya, dan panel kesiapan situs.
- Hero situs portofolio menampilkan foto profil, bio singkat, no. HP, email, dan total pengalaman kerja yang dihitung otomatis.
- Publikasi portofolio tersedia mulai paket Starter.

### Perbaikan

- Skor review CV dengan AI lebih konsisten.
- Pemisah kosong di CV disembunyikan; header desktop tidak terpotong.

## [v1.6.0-live] - 2026-06-20

### Fitur Baru

- Penambahan fitur upload foto profil (opsional) di CV.
- Penyimpanan foto profil yang aman untuk menjaga privasi data pengguna.
- Integrasi tampilan foto profil yang ATS-friendly pada seluruh template CV (Jakarta, Bandung, Bali, Surabaya, Yogya, Medan, Makassar, Semarang).

## [v1.5.0-live] - 2026-06-15

### Fitur Baru

- Sign in dan Sign Up dengan Google, sekarang daftar dan login jadi lebih mudah!
