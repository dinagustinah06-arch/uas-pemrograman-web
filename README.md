# BeasiswaKu - Website Informasi Beasiswa Mahasiswa

Project UAS Pemrograman Web 1 (Paket G)
Program Studi Sistem Informasi, Universitas Pamulang Kampus Serang, Semester Ganjil TA 2026/2027

## Identitas Mahasiswa
| Keterangan | Isi |
|---|---|
| Nama | **(isi nama lengkap)** |
| NIM | **(isi NIM)** |
| Nomor Absensi | 6 |
| Tema Proyek | Tema 6 - Website Informasi Beasiswa Mahasiswa |

## Deskripsi dan Tujuan
BeasiswaKu adalah website yang membantu mahasiswa mencari informasi beasiswa: jenis beasiswa, persyaratan, jadwal pendaftaran, dokumen yang dibutuhkan, dan formulir pendaftaran. Tujuannya agar mahasiswa tidak ketinggalan deadline dan tahu syarat sebelum mendaftar. Data beasiswa bersifat **simulasi** untuk keperluan tugas.

## Fitur Utama
- Halaman utama dengan ringkasan (total beasiswa, yang masih dibuka, total kuota) dan kartu deadline terdekat.
- Daftar beasiswa dari file JSON (AJAX), dengan pencarian, filter jenis, dan rincian persyaratan yang bisa dibuka-tutup.
- Jadwal pendaftaran yang diurutkan berdasarkan deadline, lengkap dengan status dibuka/ditutup.
- Checklist kesiapan dokumen dengan progress bar.
- Formulir pendaftaran dengan validasi (nama, NIM 12 digit, email, telepon, semester, IPK, beasiswa, alasan), pesan error spesifik, dan notifikasi berhasil.
- Cek syarat IPK minimal sesuai beasiswa yang dipilih dan pencegahan pendaftaran ganda (NIM + beasiswa yang sama).
- Tabel data pendaftar: tambah, hapus satu data, hapus semua, disimpan di `localStorage`.
- Tampilan responsif untuk komputer dan smartphone.

## Teknologi yang Digunakan
- **HTML5** (elemen semantik: header, nav, main, section, article, aside, footer)
- **CSS3** (variabel CSS, flexbox, grid, media query)
- **JavaScript** (variabel, tipe data, percabangan, fungsi, array, perulangan `for`/`for...of`/`break`/`continue`, DOM, `addEventListener`, `preventDefault()`, `localStorage`)
- **jQuery 3.7.1** (selector, `.text()`, `.html()`, `.val()`, `.append()`, `.remove()`, `fadeIn/fadeOut`, `slideToggle/slideDown/slideUp`, event `click`, `keyup`, `change`, `mouseenter`, `mouseleave`, `focus`, `blur`, serta `.on()` delegasi)
- **AJAX** (`$.ajax()` mengambil `data/beasiswa.json`)

## Struktur Folder
```
uas-pemrograman-web/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── script.js        (JavaScript murni: DOM, validasi, array, localStorage)
│   └── jquery-app.js    (jQuery + AJAX)
├── data/
│   └── beasiswa.json    (sumber data AJAX)
└── img/
    └── hero.svg
```

## Petunjuk Menjalankan
> Karena memakai AJAX, website **harus dijalankan lewat server**, bukan dengan klik dua kali `index.html` (browser memblokir pengambilan JSON dari `file://`).

1. Clone atau unduh repository ini.
2. Buka folder di VS Code, lalu klik kanan `index.html` dan pilih **Open with Live Server**.
   Alternatif: jalankan `python -m http.server 8000` di folder project, lalu buka `http://localhost:8000`.
3. Atau buka versi online lewat GitHub Pages (lihat di bawah).

## Tautan Website
- GitHub Pages: **(isi tautan setelah dipublikasikan)**

## Screenshot
| Tampilan komputer | Tampilan smartphone |
|---|---|
| ![Desktop](img/screenshot-desktop.png) | ![Mobile](img/screenshot-mobile.png) |

## Video Tutorial
- Tautan video: **(isi tautan YouTube Unlisted / Google Drive)**
