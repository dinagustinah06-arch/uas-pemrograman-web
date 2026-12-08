"use strict";

/* =========================================================
   script.js  -  JavaScript murni (vanilla)
   Berisi: variabel, tipe data, percabangan, fungsi, array,
   perulangan (for, for...of, break, continue), DOM,
   addEventListener, validasi form, dan localStorage.
   ========================================================= */

// ---------- Variabel & tipe data ----------
const KUNCI_STORAGE = "beasiswaku_pendaftar";   // string
const MAKS_ALASAN = 300;                          // number
let daftarBeasiswa = [];                          // array (diisi dari AJAX)
let pendaftar = [];                               // array data pendaftar
let timerToast = null;

// ---------- Fungsi bantu ----------
function hitungSisaHari(tanggal) {
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  const batas = new Date(tanggal + "T00:00:00");
  return Math.ceil((batas - hariIni) / 86400000);
}

function formatTanggal(tanggal) {
  return new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  });
}

function tampilToast(pesan, tipe) {
  const toast = document.getElementById("toast");
  toast.textContent = pesan;
  toast.className = "toast " + (tipe || "info") + " tampil";
  clearTimeout(timerToast);
  timerToast = setTimeout(function () {
    toast.classList.remove("tampil");
  }, 4000);
}

// Dibuat global agar bisa dipakai jquery-app.js
window.hitungSisaHari = hitungSisaHari;
window.formatTanggal = formatTanggal;
window.tampilToast = tampilToast;

// ---------- localStorage ----------
function muatPendaftar() {
  try {
    const teks = localStorage.getItem(KUNCI_STORAGE);
    const data = teks ? JSON.parse(teks) : [];
    pendaftar = Array.isArray(data) ? data : [];
  } catch (e) {
    pendaftar = [];
  }
}

function simpanPendaftar() {
  try {
    localStorage.setItem(KUNCI_STORAGE, JSON.stringify(pendaftar));
  } catch (e) {
    tampilToast("Data tidak bisa disimpan permanen di browser ini.", "galat");
  }
}

// ---------- Ringkasan beranda (array + perulangan) ----------
function hitungRingkasan() {
  let totalDibuka = 0;
  let totalKuota = 0;

  // for...of + continue: lewati beasiswa yang sudah ditutup
  for (const b of daftarBeasiswa) {
    if (hitungSisaHari(b.deadline) < 0) {
      continue;
    }
    totalDibuka++;
    totalKuota += b.kuota;
  }

  document.getElementById("statTotal").textContent = daftarBeasiswa.length;
  document.getElementById("statBuka").textContent = totalDibuka;
  document.getElementById("statKuota").textContent = totalKuota;

  // Cari deadline terdekat: urutkan, lalu break saat ketemu yang masih dibuka
  const urut = daftarBeasiswa.slice().sort(function (a, b) {
    return a.deadline.localeCompare(b.deadline);
  });

  let terdekat = null;
  for (let i = 0; i < urut.length; i++) {
    if (hitungSisaHari(urut[i].deadline) >= 0) {
      terdekat = urut[i];
      break;
    }
  }

  const elNama = document.getElementById("deadlineNama");
  const elSisa = document.getElementById("deadlineSisa");
  const elTgl = document.getElementById("deadlineTgl");

  if (terdekat) {
    const sisa = hitungSisaHari(terdekat.deadline);
    elNama.textContent = terdekat.nama;
    elSisa.textContent = sisa === 0 ? "Ditutup hari ini" : "Sisa " + sisa + " hari";
    elSisa.style.color = sisa <= 7 ? "#B3382A" : "#14325A"; // ubah gaya lewat DOM
    elTgl.textContent = "Batas pendaftaran: " + formatTanggal(terdekat.deadline);
  } else {
    elNama.textContent = "Semua pendaftaran sudah ditutup";
    elSisa.textContent = "";
    elTgl.textContent = "";
  }
}

// ---------- Isi pilihan beasiswa pada form ----------
function isiPilihanBeasiswa() {
  const select = document.getElementById("beasiswa-pilih");
  select.length = 1; // sisakan opsi pertama

  for (const b of daftarBeasiswa) {
    if (hitungSisaHari(b.deadline) < 0) {
      continue; // beasiswa tutup tidak ditampilkan
    }
    const opsi = document.createElement("option");
    opsi.value = String(b.id);
    opsi.textContent = b.nama;
    select.appendChild(opsi);
  }
}

// Event kustom dari jquery-app.js setelah AJAX berhasil
document.addEventListener("beasiswa:dimuat", function (e) {
  daftarBeasiswa = e.detail;
  isiPilihanBeasiswa();
  hitungRingkasan();
});

// ---------- Validasi form ----------
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEPON = /^(\+62|62|0)8[1-9][0-9]{7,10}$/;
const REGEX_NAMA = /^[A-Za-z .'-]+$/;
const DAFTAR_FIELD = ["nama", "nim", "email", "telepon", "semester", "ipk", "beasiswa", "alasan"];

function ambilData() {
  return {
    nama: document.getElementById("nama").value.trim(),
    nim: document.getElementById("nim").value.trim(),
    email: document.getElementById("email").value.trim(),
    telepon: document.getElementById("telepon").value.replace(/[\s-]/g, ""),
    semester: document.getElementById("semester").value.trim(),
    ipk: document.getElementById("ipk").value.trim().replace(",", "."),
    beasiswaId: document.getElementById("beasiswa-pilih").value,
    alasan: document.getElementById("alasan").value.trim()
  };
}

function validasi(data) {
  const galat = {};

  // Nama
  if (data.nama === "") {
    galat.nama = "Nama lengkap wajib diisi.";
  } else if (data.nama.length < 3) {
    galat.nama = "Nama minimal 3 karakter.";
  } else if (!REGEX_NAMA.test(data.nama)) {
    galat.nama = "Nama hanya boleh berisi huruf dan spasi.";
  }

  // NIM
  if (data.nim === "") {
    galat.nim = "NIM wajib diisi.";
  } else if (!/^\d{12}$/.test(data.nim)) {
    galat.nim = "NIM harus 12 digit angka, tanpa spasi.";
  }

  // Email
  if (data.email === "") {
    galat.email = "Email wajib diisi.";
  } else if (!REGEX_EMAIL.test(data.email)) {
    galat.email = "Format email tidak valid. Contoh: nama@gmail.com";
  }

  // Telepon
  if (data.telepon === "") {
    galat.telepon = "Nomor telepon wajib diisi.";
  } else if (!REGEX_TELEPON.test(data.telepon)) {
    galat.telepon = "Nomor tidak valid. Awali dengan 08, 62, atau +62 dan gunakan 10-13 digit.";
  }

  // Semester
  const semester = Number(data.semester);
  if (data.semester === "") {
    galat.semester = "Semester wajib diisi.";
  } else if (!Number.isInteger(semester) || semester < 1 || semester > 14) {
    galat.semester = "Semester harus angka bulat antara 1 sampai 14.";
  }

  // IPK
  const ipk = parseFloat(data.ipk);
  if (data.ipk === "") {
    galat.ipk = "IPK wajib diisi.";
  } else if (isNaN(ipk) || ipk < 0 || ipk > 4) {
    galat.ipk = "IPK harus berupa angka antara 0,00 sampai 4,00.";
  }

  // Beasiswa
  let beasiswa = null;
  if (data.beasiswaId === "") {
    galat.beasiswa = "Pilih salah satu beasiswa.";
  } else {
    for (const b of daftarBeasiswa) {
      if (String(b.id) === data.beasiswaId) {
        beasiswa = b;
        break;
      }
    }
    if (beasiswa === null) {
      galat.beasiswa = "Beasiswa tidak ditemukan. Muat ulang data lalu coba lagi.";
    } else if (!galat.ipk && ipk < beasiswa.ipk_min) {
      galat.ipk = "IPK " + ipk.toFixed(2) + " belum memenuhi syarat minimal " +
        beasiswa.ipk_min.toFixed(2) + " untuk beasiswa ini.";
    } else {
      // cek pendaftaran ganda (NIM + beasiswa sama)
      for (let i = 0; i < pendaftar.length; i++) {
        if (pendaftar[i].nim === data.nim && String(pendaftar[i].beasiswaId) === data.beasiswaId) {
          galat.beasiswa = "NIM ini sudah terdaftar pada beasiswa tersebut.";
          break;
        }
      }
    }
  }

  // Alasan
  if (data.alasan === "") {
    galat.alasan = "Alasan mengajukan wajib diisi.";
  } else if (data.alasan.length < 20) {
    galat.alasan = "Alasan minimal 20 karakter agar jelas (sekarang " + data.alasan.length + ").";
  }

  return { galat: galat, beasiswa: beasiswa };
}

function tampilkanGalat(galat) {
  let pertama = null;

  for (const field of DAFTAR_FIELD) {
    const elGalat = document.getElementById("err-" + field);
    const elInput = document.getElementById(field === "beasiswa" ? "beasiswa-pilih" : field);
    const pesan = galat[field] || "";

    elGalat.textContent = pesan;
    if (pesan) {
      elInput.setAttribute("aria-invalid", "true");
      elInput.classList.add("tidak-valid");
      if (pertama === null) {
        pertama = elInput;
      }
    } else {
      elInput.removeAttribute("aria-invalid");
      elInput.classList.remove("tidak-valid");
    }
  }

  if (pertama) {
    pertama.focus();
  }
}

function bersihkanGalat(field) {
  const elGalat = document.getElementById("err-" + field);
  const elInput = document.getElementById(field === "beasiswa" ? "beasiswa-pilih" : field);
  elGalat.textContent = "";
  elInput.removeAttribute("aria-invalid");
  elInput.classList.remove("tidak-valid");
}

// ---------- Tabel pendaftar ----------
function buatBarisKosong() {
  const tr = document.createElement("tr");
  tr.className = "baris-kosong";
  const td = document.createElement("td");
  td.colSpan = 7;
  td.textContent = "Belum ada pendaftar. Isi formulir di atas untuk menambah data.";
  tr.appendChild(td);
  return tr;
}

function renderPendaftar() {
  const tbody = document.getElementById("isiTabel");
  while (tbody.firstChild) {
    tbody.removeChild(tbody.firstChild);
  }

  if (pendaftar.length === 0) {
    tbody.appendChild(buatBarisKosong());
  } else {
    for (let i = 0; i < pendaftar.length; i++) {
      const p = pendaftar[i];
      const tr = document.createElement("tr");
      const isi = [i + 1, p.nama, p.nim, p.beasiswaNama, Number(p.ipk).toFixed(2), p.tanggal];

      for (const nilai of isi) {
        const td = document.createElement("td");
        td.textContent = nilai;
        tr.appendChild(td);
      }

      const tdAksi = document.createElement("td");
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.className = "btn btn-kecil btn-bahaya";
      tombol.textContent = "Hapus";
      tombol.setAttribute("data-id", p.id);
      tombol.setAttribute("aria-label", "Hapus pendaftar " + p.nama);
      tdAksi.appendChild(tombol);
      tr.appendChild(tdAksi);

      tbody.appendChild(tr);
    }
  }

  document.getElementById("jumlahPendaftar").textContent = pendaftar.length;
}

function hapusPendaftar(id) {
  const sebelum = pendaftar.length;
  pendaftar = pendaftar.filter(function (p) {
    return String(p.id) !== String(id);
  });

  if (pendaftar.length < sebelum) {
    simpanPendaftar();
    renderPendaftar();
    tampilToast("Data pendaftar berhasil dihapus.", "sukses");
  }
}

// ---------- Event listener ----------
document.addEventListener("DOMContentLoaded", function () {
  muatPendaftar();
  renderPendaftar();

  const form = document.getElementById("formDaftar");

  // Submit form
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const data = ambilData();
    const hasil = validasi(data);
    tampilkanGalat(hasil.galat);

    if (Object.keys(hasil.galat).length > 0) {
      tampilToast("Pendaftaran belum terkirim. Periksa kolom yang ditandai merah.", "galat");
      return;
    }

    pendaftar.push({
      id: Date.now(),
      nama: data.nama,
      nim: data.nim,
      email: data.email,
      telepon: data.telepon,
      semester: Number(data.semester),
      ipk: parseFloat(data.ipk),
      beasiswaId: data.beasiswaId,
      beasiswaNama: hasil.beasiswa.nama,
      alasan: data.alasan,
      tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    });

    simpanPendaftar();
    renderPendaftar();
    form.reset();
    document.getElementById("hitung-alasan").textContent = "0 / " + MAKS_ALASAN + " karakter (minimal 20)";
    tampilToast("Pendaftaran " + data.nama + " berhasil dikirim.", "sukses");
  });

  // Hapus error saat pengguna mengetik / mengubah isian
  for (const field of DAFTAR_FIELD) {
    const elInput = document.getElementById(field === "beasiswa" ? "beasiswa-pilih" : field);
    const jenisEvent = elInput.tagName === "SELECT" ? "change" : "input";
    elInput.addEventListener(jenisEvent, function () {
      bersihkanGalat(field);
    });
  }

  // Reset form
  form.addEventListener("reset", function () {
    for (const field of DAFTAR_FIELD) {
      bersihkanGalat(field);
    }
    document.getElementById("hitung-alasan").textContent = "0 / " + MAKS_ALASAN + " karakter (minimal 20)";
  });

  // Penghitung karakter alasan (event input)
  document.getElementById("alasan").addEventListener("input", function () {
    document.getElementById("hitung-alasan").textContent =
      this.value.length + " / " + MAKS_ALASAN + " karakter (minimal 20)";
  });

  // Hapus satu data (event delegation pada tbody)
  document.getElementById("isiTabel").addEventListener("click", function (e) {
    const tombol = e.target.closest("button[data-id]");
    if (!tombol) {
      return;
    }
    if (confirm("Hapus data pendaftar ini?")) {
      hapusPendaftar(tombol.getAttribute("data-id"));
    }
  });

  // Hapus semua data
  document.getElementById("hapusSemua").addEventListener("click", function () {
    if (pendaftar.length === 0) {
      tampilToast("Belum ada data yang bisa dihapus.", "info");
      return;
    }
    if (confirm("Hapus SEMUA data pendaftar?")) {
      pendaftar = [];
      simpanPendaftar();
      renderPendaftar();
      tampilToast("Semua data pendaftar dihapus.", "sukses");
    }
  });

  // Menu mobile
  const tombolMenu = document.getElementById("tombolMenu");
  const nav = document.getElementById("navUtama");
  tombolMenu.addEventListener("click", function () {
    const terbuka = nav.classList.toggle("buka");
    tombolMenu.setAttribute("aria-expanded", String(terbuka));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("buka");
      tombolMenu.setAttribute("aria-expanded", "false");
    }
  });

  // Checklist dokumen -> ubah teks dan lebar progress bar (event change)
  const kotakCek = document.querySelectorAll("#daftarDokumen input[type='checkbox']");
  const bar = document.querySelector(".progres");
  function perbaruiProgres() {
    let siap = 0;
    for (const kotak of kotakCek) {
      if (kotak.checked) {
        siap++;
      }
    }
    const persen = Math.round((siap / kotakCek.length) * 100);
    document.getElementById("isiProgres").style.width = persen + "%";
    document.getElementById("teksProgres").textContent =
      siap + " dari " + kotakCek.length + " dokumen siap" + (siap === kotakCek.length ? " - lengkap!" : "");
    bar.setAttribute("aria-valuenow", persen);
  }
  for (const kotak of kotakCek) {
    kotak.addEventListener("change", perbaruiProgres);
  }
});
