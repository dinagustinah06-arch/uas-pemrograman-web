/* =========================================================
   jquery-app.js  -  Bagian jQuery & AJAX
   - AJAX: $.ajax() mengambil data/beasiswa.json
   - Selector: ID (#), class (.), tag (article, li)
   - Metode: .text() .html() .val() .append() .remove() .empty()
   - Efek: fadeIn, fadeOut, slideToggle, slideDown, slideUp
   - Event: click, keyup, change, mouseenter, mouseleave, focus, blur
   - .on() delegasi untuk elemen yang dibuat dinamis
   ========================================================= */
$(function () {
  "use strict";

  var URL_DATA = "data/beasiswa.json";
  var semua = [];   // array beasiswa hasil AJAX

  // ---------- Fungsi pembuat elemen ----------
  function fakta(label, nilai) {
    return $("<div>").append($("<dt>").text(label), $("<dd>").text(nilai));
  }

  function daftarItem(items) {
    var $ul = $("<ul>");
    $.each(items, function (i, teks) {
      $ul.append($("<li>").text(teks));
    });
    return $ul;
  }

  function buatKartu(b) {
    var sisa = window.hitungSisaHari(b.deadline);
    var buka = sisa >= 0;

    var $kartu = $("<article>", {
      "class": "kartu jenis-" + b.jenis.toLowerCase() + (buka ? "" : " tutup"),
      "data-id": b.id
    });

    $kartu.append($("<span>", { "class": "label" }).text(b.jenis));
    $kartu.append($("<h3>").text(b.nama));
    $kartu.append($("<p>", { "class": "penyelenggara" }).text(b.penyelenggara));
    $kartu.append($("<p>").text(b.deskripsi));

    $kartu.append(
      $("<dl>", { "class": "fakta" }).append(
        fakta("Kuota", b.kuota + " orang"),
        fakta("IPK minimal", b.ipk_min.toFixed(2)),
        fakta("Batas daftar", window.formatTanggal(b.deadline))
      )
    );

    var teksStatus;
    if (!buka) {
      teksStatus = "Pendaftaran ditutup";
    } else if (sisa === 0) {
      teksStatus = "Ditutup hari ini";
    } else {
      teksStatus = "Dibuka, sisa " + sisa + " hari";
    }
    $kartu.append($("<p>", { "class": "status " + (buka ? "buka" : "tutup") }).text(teksStatus));

    // Rincian (disembunyikan, dibuka dengan slideToggle)
    var $detail = $("<div>", { "class": "detail" }).hide();
    $detail.append($("<h4>").text("Tunjangan"), $("<p>").text(b.tunjangan));
    $detail.append($("<h4>").text("Persyaratan"), daftarItem(b.persyaratan));
    $detail.append($("<h4>").text("Dokumen"), daftarItem(b.dokumen));
    $kartu.append($detail);

    var $aksi = $("<div>", { "class": "kartu-aksi" });
    $aksi.append($("<button>", {
      type: "button",
      "class": "btn btn-kecil btn-biru btn-detail",
      "aria-expanded": "false",
      text: "Lihat persyaratan"
    }));
    if (buka) {
      $aksi.append($("<a>", {
        href: "#daftar",
        "class": "btn btn-kecil btn-emas btn-pilih",
        "data-id": b.id,
        text: "Pilih beasiswa ini"
      }));
    }
    $kartu.append($aksi);

    return $kartu;
  }

  // ---------- Render daftar + filter ----------
  function render() {
    var kata = $("#cariBeasiswa").val().trim().toLowerCase();
    var jenis = $("#filterJenis").val();
    var $daftar = $("#daftarBeasiswa").empty();
    var tampil = 0;

    $.each(semua, function (i, b) {
      if (jenis && b.jenis !== jenis) {
        return true; // continue
      }
      var gabungan = (b.nama + " " + b.penyelenggara + " " + b.deskripsi).toLowerCase();
      if (kata && gabungan.indexOf(kata) === -1) {
        return true; // continue
      }
      $daftar.append(buatKartu(b));
      tampil++;
    });

    $("#jumlahTampil").text("Menampilkan " + tampil + " dari " + semua.length + " beasiswa");

    if (tampil === 0) {
      $daftar.html('<p class="kosong">Tidak ada beasiswa yang cocok. Coba kata kunci lain atau ubah jenis beasiswa.</p>');
    }
  }

  // ---------- Jadwal (urut deadline) ----------
  function renderJadwal() {
    var urut = semua.slice().sort(function (a, b) {
      return a.deadline.localeCompare(b.deadline);
    });
    var $ol = $("#jadwalBeasiswa").empty();

    $.each(urut, function (i, b) {
      var sisa = window.hitungSisaHari(b.deadline);
      var buka = sisa >= 0;
      var $li = $("<li>", { "class": buka ? "buka" : "tutup" });
      $li.append($("<time>", { datetime: b.deadline }).text(window.formatTanggal(b.deadline)));
      $li.append($("<strong>").text(b.nama));
      $li.append($("<span>", { "class": "chip " + (buka ? "buka" : "tutup") })
        .text(buka ? "Dibuka" : "Ditutup"));
      $li.append($("<small>").text("Mulai daftar: " + window.formatTanggal(b.mulai)));
      $ol.append($li);
    });
  }

  // ---------- AJAX ----------
  function setStatus(tipe, pesan) {
    $("#statusAjax")
      .stop(true, true)
      .removeClass("memuat sukses galat")
      .addClass(tipe)
      .text(pesan)
      .fadeIn(200);
  }

  function muatData() {
    setStatus("memuat", "Memuat data beasiswa...");
    $("#muatUlang").prop("disabled", true);

    $.ajax({
      url: URL_DATA,
      method: "GET",
      dataType: "json",
      cache: false,
      success: function (data) {
        if (!$.isArray(data) || data.length === 0) {
          setStatus("galat", "Data beasiswa kosong atau formatnya tidak sesuai.");
          return;
        }
        semua = data;

        // beri tahu script.js bahwa data sudah siap
        document.dispatchEvent(new CustomEvent("beasiswa:dimuat", { detail: semua }));

        $(".memuat-awal").remove();
        render();
        renderJadwal();

        setStatus("sukses", "Berhasil memuat " + semua.length + " beasiswa dari file JSON.");
        $("#statusAjax").delay(3000).fadeOut(400);
      },
      error: function (xhr, status) {
        $(".memuat-awal").remove();
        setStatus("galat",
          "Gagal memuat data (" + status + "). Jalankan website lewat Live Server atau GitHub Pages, " +
          "bukan dengan membuka file index.html langsung.");
        $("#daftarBeasiswa").html('<p class="kosong">Data beasiswa belum bisa ditampilkan. Klik "Muat ulang data" setelah masalah diperbaiki.</p>');
      },
      complete: function () {
        $("#muatUlang").prop("disabled", false);
      }
    });
  }

  // ---------- Event jQuery ----------
  // Delegasi .on() untuk elemen dinamis (kartu dibuat ulang setiap render)
  $("#daftarBeasiswa")
    .on("click", ".btn-detail", function () {
      var $tombol = $(this);
      var terbuka = $tombol.attr("aria-expanded") === "true";
      $tombol.closest(".kartu").find(".detail").slideToggle(250);
      $tombol.attr("aria-expanded", String(!terbuka))
             .text(terbuka ? "Lihat persyaratan" : "Tutup persyaratan");
    })
    .on("click", ".btn-pilih", function () {
      $("#beasiswa-pilih").val($(this).data("id")).trigger("change");
    })
    .on("mouseenter", ".kartu", function () {
      $(this).addClass("sorot");
    })
    .on("mouseleave", ".kartu", function () {
      $(this).removeClass("sorot");
    });

  // Pencarian: keyup, focus, blur
  $("#cariBeasiswa")
    .on("keyup", render)
    .on("focus", function () { $("#petunjukCari").slideDown(150); })
    .on("blur", function () { $("#petunjukCari").slideUp(150); });

  $("#filterJenis").on("change", render);
  $("#muatUlang").on("click", muatData);

  // Mulai
  muatData();
});
