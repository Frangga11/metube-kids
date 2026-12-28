/* Aturan meTube Kids. Tidak menyentuh layar maupun Android, jadi bisa diuji dengan Node. */
(function (g) {
  'use strict';

  const KATEGORI = {
    iman: { nama: 'Iman & akhlak', warna: '#7ED6A5' },
    cerita: { nama: 'Cerita', warna: '#FF9E8A' },
    belajar: { nama: 'Belajar', warna: '#7CC8F2' },
    lagu: { nama: 'Lagu & gerak', warna: '#C9A7F5' }
  };

  /* usia: 0 = 2-4 tahun, 1 = 5-7 tahun, 2 = 8 tahun ke atas. id tanpa awalan UC. */
  const KANAL = [
    ['HzkGRP2y-3QJQWzVkHNGgg', 'Riko The Series', 'iman', '12'],
    ['V2jNjJEtO0Hr3b1Es3xPJg', 'Nussa', 'iman', '12'],
    ['Fjhhxye7eGjWXHfvQIAH0Q', 'Omar & Hana', 'iman', '01'],
    ['aOx8yridM7ScMmdMKLxWGA', 'Hafiz & Hafizah', 'iman', '01'],
    ['wAvDg6rCh6LMNUh6cZSk8A', 'Yufid Kids', 'iman', '012'],
    ['G1ziXB8Sk-soy8wcx1kAGA', 'KABI', 'iman', '12'],
    ['RYSgpMg1QwAPIGcWps0kJw', 'Syamil Dodo', 'iman', '01'],
    ['G9eNeLwgczW2cI1X51y1fw', 'Diva The Series', 'cerita', '01'],
    ['qjySA1xjDeJXXFrFgOiihQ', 'Bing', 'cerita', '0'],
    ['C-Z1Qiy8F1HiEDfoH1hgHQ', 'Pocoyo', 'cerita', '0'],
    ['mWO8UBYtkmbUI_kQIduOQg', 'Pororo', 'cerita', '01'],
    ['UaZwCnn6Z-16BmkKngSs0g', 'Tayo', 'cerita', '01'],
    ['4aA3ynqA-96tIFzyx3SRZg', 'Robocar Poli', 'cerita', '01'],
    ['aMrqakJglh9VQItR50pQwA', 'Dongeng Kita', 'cerita', '12'],
    ['MTkiQTmwbAqZtUDpyXqs2A', 'Kastari Sentra', 'cerita', '01'],
    ['7GZguUCh8gdEs-VKhWqkWA', 'Riri', 'cerita', '01'],
    ['7YHMGElI5sFPtx4fW19pvA', 'Uwa and Friends', 'cerita', '01'],
    ['nImJ6VETEXrs7I6XANukGQ', 'Super Wings', 'cerita', '01'],
    ['6aqjgudZf5zpVx9-58SvDg', 'Polisi Labrador', 'cerita', '01'],
    ['dd9POu1PHwW7k8oiuWPweQ', 'Kinderflix', 'belajar', '01'],
    ['oYh-X5duMgdW9-Y_EMtujg', 'JunyTony', 'belajar', '01'],
    ['Tu0mh8zi8kb5V_9E1y2FCQ', 'Shimajiro', 'belajar', '0'],
    ['ThGxJL5WSueW8Y3kA2qBNA', 'Leo si Truk', 'belajar', '0'],
    ['XVCgDuD_QCkI7gTKU7-tpg', 'Nat Geo Kids', 'belajar', '2'],
    ['IOO268dRFA8Gae-ksXrpvw', 'Blippi', 'belajar', '01'],
    ['5v3gjCQLFeg8eBXO7ShdpQ', 'BabyBus', 'lagu', '01'],
    ['mPQg5UG8YpnkdeixjgwKsg', 'Domikado', 'lagu', '0'],
    ['XwsMF9YYVHiTaIDKyHV8bw', 'Baby Shark', 'lagu', '0'],
    ['KTVJSs20FKNkhEfvGumzuw', 'Cocobi', 'lagu', '0'],
    ['5Tg_aUYKBtpnGipTVqDDuQ', 'Baba Lili Tata', 'lagu', '01']
  ].map(function (x) { return { id: 'UC' + x[0], nama: x[1], kat: x[2], usia: x[3] }; });

  /* Kata yang menahan video. Dicocokkan sebagai kata utuh, bukan potongan kata. */
  /* Kanal yang langsung aktif, paling banyak 10 per usia, supaya anak tidak bingung dan orang tua tetap tahu isinya. */
  const UTAMA = [
    ['Omar & Hana', 'Hafiz & Hafizah', 'Diva The Series', 'Bing', 'Pocoyo', 'Tayo', 'Kinderflix', 'Shimajiro', 'BabyBus', 'Domikado'],
    ['Riko The Series', 'Nussa', 'Omar & Hana', 'Diva The Series', 'Pororo', 'Dongeng Kita', 'Riri', 'Kinderflix', 'JunyTony', 'BabyBus'],
    ['Riko The Series', 'Nussa', 'KABI', 'Yufid Kids', 'Dongeng Kita', 'Nat Geo Kids']
  ];

  const KATA = {
    seram: 'hantu,pocong,kuntilanak,tuyul,genderuwo,setan,iblis,santet,horor,horror,seram,menyeramkan,mistis,scary,creepy,spooky,ghost,jumpscare,zombie,zombi,haunted,exe,huggy wuggy,siren head,slenderman,momo',
    kekerasan: 'pembunuh,membunuh,dibunuh,bunuh,berdarah,darah,mutilasi,tembak,menembak,pistol,senapan,perang,tawuran,kill,killer,murder,blood,bloody,gun,shoot,shooting,knife,gta,free fire,pubg,mobile legends',
    dewasa: 'pacar,pacaran,ciuman,cium bibir,selingkuh,hamil,melahirkan,seksi,sexy,bikini,telanjang,mabuk,rokok,merokok,vape,judi,slot,gacor,kissing,kiss,girlfriend,boyfriend,pregnant,naked,drunk',
    tiruan: 'prank,ngeprank,nakal banget,bad baby,bad kids,challenge ekstrem,ekstrim,24 jam,24 hours,viral,gosip,settingan,elsa,spiderman,joker'
  };
  const PROMO = 'trailer,teaser,giveaway,promo,diskon,unboxing,merchandise,behind the scene,behind the scenes,press conference,meet greet,podcast,vlog';

  const USIA = [
    { nama: '2-4 tahun', biasa: 30, libur: 45 },
    { nama: '5-7 tahun', biasa: 60, libur: 75 },
    { nama: '8 tahun ke atas', biasa: 60, libur: 90 }
  ];

  function setelanAwal() {
    return {
      versi: 1, setuju: false, siap: false, usia: 1, nama: '', pesan: '',
      biasa: 60, libur: 75, tidur: 20, bangun: 5, jeda: 20, tamat: true, urut: 3,
      tunggu: 2, maks: 45, promo: true, ketat: true, kata: [],
      kanal: [], blokir: {}, izin: {}, gerak: true, vol: 100, cc: 0, kunci: '', tema: 0, sore: ''
    };
  }

  function kanalAwal(usia) {
    return KANAL.map(function (k) { return { id: k.id, nama: k.nama, kat: k.kat, usia: k.usia, tampil: UTAMA[usia].indexOf(k.nama) >= 0 }; });
  }

  /* Kanal bawaan yang baru ditambahkan di versi ini ikut masuk ke TV yang sudah terpasang. Pilihan lama tidak diubah. */
  function lengkapi(kanal, usia) {
    const ada = {}; kanal.forEach(function (k) { ada[k.id] = 1; });
    let n = kanal.filter(function (k) { return k.tampil; }).length;
    return kanal.concat(kanalAwal(usia).filter(function (k) { return !ada[k.id]; }).map(function (k) { k.tampil = k.tampil && n++ < 10; return k; }));
  }

  // ---- Judul ----
  /* Huruf hias (𝐩𝐫𝐚𝐧𝐤), aksen, dan tanda baca diratakan dulu supaya tidak bisa mengelabui saringan. */
  function ratakan(t) {
    t = String(t || '');
    if (t.normalize) t = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return t.toLowerCase().replace(/[^a-z0-9\u0400-\uffff]+/g, ' ').trim();
  }
  function kataKena(judul, daftar) {
    const j = ' ' + ratakan(judul) + ' ';
    for (let i = 0; i < daftar.length; i++) { const k = ratakan(daftar[i]); if (k && j.indexOf(' ' + k + ' ') >= 0) return daftar[i]; }
    return '';
  }
  const SEMUA_KATA = Object.keys(KATA).reduce(function (a, k) { return a.concat(KATA[k].split(',')); }, []);
  const KATA_PROMO = PROMO.split(',');

  // ---- Saringan ----
  /* Hasil: {ok, alasan, tetap}. tetap = orang tua pun tidak bisa meloloskannya. */
  function nilai(v, kanal, s, kini) {
    const tahan = function (alasan, tetap) { return { ok: false, alasan: alasan, tetap: !!tetap }; };
    if (s.blokir[v.id]) return tahan('Disembunyikan Ayah Bunda');
    if (v.mati) return tahan('Tidak bisa diputar di aplikasi', true);
    if (v.dewasa) return tahan('Khusus dewasa menurut YouTube', true);
    if (s.izin[v.id]) return { ok: true };
    if (v.dur != null) {
      if (v.dur === 0) return tahan('Siaran langsung');
      if (v.dur <= 60) return tahan('Shorts');
      if (s.maks && v.dur > s.maks * 60) return tahan('Lebih dari ' + s.maks + ' menit');
    }
    if (/#shorts?\b/i.test(v.judul)) return tahan('Shorts');
    let k = kataKena(v.judul, SEMUA_KATA.concat(s.kata || []));
    if (k) return tahan('Ada kata "' + k + '"');
    if (s.promo && (k = kataKena(v.judul, KATA_PROMO))) return tahan('Promosi: "' + k + '"');
    if (s.ketat && kanal && kanal.sendiri && v.anak === false) return tahan('Belum ditandai untuk anak');
    const umur = (kini - v.t) / 864e5;
    if (s.tunggu && v.t && umur < s.tunggu) return tahan('Video baru, tampil ' + Math.max(1, Math.ceil(s.tunggu - umur)) + ' hari lagi');
    return { ok: true };
  }

  /* Ringkasan untuk orang tua saat menambah kanal. */
  function rapor(isi, kanal, s, kini) {
    const tahan = {}; let n = 0, anak = 0, tahu = 0;
    isi.forEach(function (v) {
      if (v.anak != null) { tahu++; if (v.anak) anak++; }
      const h = nilai(v, kanal, s, kini);
      if (!h.ok) { n++; const a = h.alasan.replace(/tampil \d+ hari lagi/, 'masih ditunda'); tahan[a] = (tahan[a] || 0) + 1; }
    });
    const sebab = Object.keys(tahan).sort(function (a, b) { return tahan[b] - tahan[a]; });
    return { jumlah: isi.length, tahan: n, sebab: sebab.slice(0, 3), anak: tahu ? Math.round(100 * anak / tahu) : null };
  }

  // ---- Waktu nonton ----
  function hariKe(kini, lama) {
    const d = new Date(kini);
    // Jam TV sering kembali ke tahun lama saat baru menyala dan belum tersambung internet.
    if (d.getFullYear() < 2026 && lama) return lama;
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function waktuBaru(hari) { return { hari: hari, pakai: 0, tambah: 0, urut: 0, jeda: 0, bebas: 0 }; }
  function segarkan(w, kini) {
    const h = hariKe(kini, w && w.hari);
    if (!w || w.hari !== h) { const b = waktuBaru(h); if (w) b.bebas = w.bebas; return b; }
    return w;
  }
  function batas(s, kini) { const d = new Date(kini).getDay(); return (d === 0 || d === 6 ? s.libur : s.biasa) * 60; }
  /* Detik tersisa; Infinity bila tanpa batas. */
  function sisa(w, s, kini) { const b = batas(s, kini); return b ? Math.max(0, b + w.tambah - w.pakai) : Infinity; }
  /* 1 = matahari di puncak, 0 = terbenam. */
  function matahari(w, s, kini) { const b = batas(s, kini) + w.tambah; return b && batas(s, kini) ? Math.max(0, Math.min(1, 1 - w.pakai / b)) : 1; }
  function jamTidur(w, s, kini) {
    if (!s.tidur || kini < w.bebas) return false;
    const j = new Date(kini).getHours();
    return s.tidur > s.bangun ? j >= s.tidur || j < s.bangun : j >= s.tidur && j < s.bangun;
  }
  /* Jeda sore, misalnya untuk magrib dan mengaji: '1800-1930'. */
  function jamSore(w, s, kini) {
    if (!/^\d{4}-\d{4}$/.test(s.sore || '') || kini < w.bebas) return false;
    const d = new Date(kini), j = d.getHours() * 100 + d.getMinutes(); return j >= +s.sore.slice(0, 4) && j < +s.sore.slice(5);
  }
  function status(w, s, kini) {
    if (jamTidur(w, s, kini)) return 'tidur';
    if (jamSore(w, s, kini)) return 'sore';
    if (w.stop || sisa(w, s, kini) <= 0) return 'habis';
    if (w.jeda > kini && w.jeda - kini <= JEDA) return 'jeda';
    return 'boleh';
  }
  const JEDA = 120000;
  function pakai(w, detik) { w.pakai += detik; w.urut += detik; return w; }
  function perluJeda(w, s) { return !!s.jeda && w.urut >= s.jeda * 60; }
  function mulaiJeda(w, kini) { w.urut = 0; w.jeda = kini + JEDA; return w; }
  /* Tambahan dihitung dari sekarang, bukan dari batas yang sudah terlewat. */
  function tambahWaktu(w, s, menit, kini) {
    const b = batas(s, kini);
    if (b) w.tambah += menit * 60 + Math.max(0, w.pakai - b - w.tambah);
    w.bebas = kini + menit * 60000; w.stop = 0; w.jeda = 0; w.urut = 0;
    return w;
  }

  // ---- PIN ----
  function cobaPin(p, benar, kini) {
    if (p.kunci > kini) return { ok: false, tunggu: Math.ceil((p.kunci - kini) / 1000) };
    if (benar) { p.salah = 0; p.kali = 0; p.kunci = 0; return { ok: true }; }
    p.salah = (p.salah || 0) + 1;
    if (p.salah >= 5) { p.salah = 0; p.kali = (p.kali || 0) + 1; const t = [60, 300, 900][Math.min(2, p.kali - 1)]; p.kunci = kini + t * 1000; return { ok: false, tunggu: t }; }
    return { ok: false, sisa: 5 - p.salah };
  }

  // ---- Pilihan hari ini ----
  function acak(benih) { let x = 2166136261; for (let i = 0; i < benih.length; i++) { x ^= benih.charCodeAt(i); x = Math.imul(x, 16777619); }
    return function () { x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  function kocok(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* Seimbang: bergiliran antar kategori, lalu antar kanal. Urutannya tetap sepanjang hari itu. */
  function pilihan(kanal, isi, benih, n, sudah) {
    const r = acak(benih), per = {};
    kocok(kanal, r).forEach(function (k) {
      const a = isi(k); if (!a.length) return;
      const baru = a.filter(function (v) { return !sudah[v.id]; });
      (per[k.kat] = per[k.kat] || []).push({ k: k, a: kocok(baru.length ? baru : a, r) });
    });
    const kat = kocok(Object.keys(per).sort(), r), out = [], ada = {};
    for (let putar = 0; out.length < n && putar < 60; putar++) {
      let dapat = false;
      kat.forEach(function (c) {
        if (out.length >= n) return;
        const x = per[c].shift(); if (!x) return;
        const v = x.a.shift(); if (v) { dapat = true; if (!ada[v.id]) { ada[v.id] = 1; out.push({ v: v, k: x.k }); } }
        if (x.a.length) per[c].push(x);
      });
      if (!dapat && !kat.some(function (c) { return per[c].length; })) break;
    }
    return out;
  }

  /* Tiga contoh untuk Ruang Coba: terbaru, tengah, dan terlama. */
  function contoh(a) { if (a.length < 4) return a.slice(); return [a[0], a[Math.floor(a.length / 2)], a[a.length - 1]]; }
  /* Kanal yang perlu dilihat orang tua, beserta sebabnya. */
  function tinjau(kanal, isi, s, kini) {
    const bulan = 30 * 864e5, blok = {}, out = [];
    Object.keys(s.blokir).forEach(function (id) { const b = s.blokir[id]; if (kini - b.t < bulan) blok[b.kanal] = (blok[b.kanal] || 0) + 1; });
    kanal.forEach(function (k) {
      if (k.tanya) return out.push({ k: k, sebab: 'Namanya berubah menjadi "' + k.tanya + '"' });
      if (k.coba) return out.push({ k: k, sebab: 'Menunggu keputusan Anda di Ruang Coba' });
      if (!k.tampil || kini - (k.abai || 0) < bulan) return;
      if (blok[k.id] > 2) return out.push({ k: k, sebab: blok[k.id] + ' videonya Anda sembunyikan bulan ini' });
      const a = isi(k), n = a.filter(function (v) { return /^(Ada kata|Khusus dewasa|Belum ditandai)/.test(nilai(v, k, s, kini).alasan || ''); }).length;
      if (a.length > 9 && n / a.length >= .3) out.push({ k: k, sebab: n + ' dari ' + a.length + ' videonya ditahan saringan' });
    });
    return out;
  }

  // ---- Riwayat dan laporan ----
  function catat(r, hari, v, k, detik, kini) {
    r.hari = r.hari || {}; r.isi = r.isi || [];
    const h = r.hari[hari] = r.hari[hari] || { total: 0, kat: {} };
    h.total += detik; h.kat[k.kat] = (h.kat[k.kat] || 0) + detik;
    Object.keys(r.hari).sort().slice(0, -14).forEach(function (x) { delete r.hari[x]; });
    const a = r.isi[0];
    if (a && a.id === v.id && kini - a.t < 6 * 36e5) { a.detik += detik; a.t = kini; }
    else { r.isi = r.isi.filter(function (x) { return kini - x.t < 30 * 864e5; }); r.isi.unshift({ id: v.id, judul: v.judul, kanal: k.id, detik: detik, t: kini }); r.isi = r.isi.slice(0, 200); }
    return r;
  }

  // ---- Tautan dari HP ----
  function uraiTautan(u) {
    u = String(u || '').trim(); let m;
    if (/^@[\w.\-]{2,60}$/.test(u)) return { jenis: 'halaman', url: 'https://www.youtube.com/' + u };
    if (!/^(https?:\/\/)?([a-z]+\.)?(youtube\.com|youtu\.be|youtubekids\.com)\//i.test(u)) return { salah: 'Itu bukan tautan YouTube. Salin tautannya dari tombol Bagikan.' };
    if (/\/shorts\//i.test(u)) return { salah: 'Shorts tidak dipakai di sini. Pilih kanal atau video biasa.' };
    if ((m = /\/channel\/(UC[\w-]{22})/.exec(u))) return { jenis: 'kanal', id: m[1] };
    if ((m = /\/(@[\w.%\-]{2,120}|c\/[\w.%\-]+|user\/[\w.%\-]+)/.exec(u))) return { jenis: 'halaman', url: 'https://www.youtube.com/' + m[1] };
    if ((m = /[?&]list=([\w-]{12,64})/.exec(u))) {
      if (/^(RD|WL|LL)/.test(m[1])) return { salah: 'Daftar ini dibuat otomatis oleh YouTube, jadi isinya tidak bisa dipastikan.' };
      return /^UU/.test(m[1]) ? { jenis: 'kanal', id: 'UC' + m[1].slice(2) } : { jenis: 'playlist', id: m[1] };
    }
    if ((m = /(?:[?&]v=|youtu\.be\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/.exec(u))) return { jenis: 'video', id: m[1] };
    return { salah: 'Tautan ini belum dikenali. Coba tautan kanalnya.' };
  }

  // ---- Daftar video ----
  function buka(t) { return t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, function (_, n) { return String.fromCodePoint(+n); }).replace(/&amp;/g, '&'); }
  function bacaUmpan(x) {
    if (String(x).indexOf('<feed') < 0) return null;
    const ambil = function (t, n) { const m = new RegExp('<' + n + '>([\\s\\S]*?)</' + n + '>').exec(t); return m ? buka(m[1].trim()) : ''; };
    const b = String(x).split('<entry>');
    return { nama: ambil(b[0], 'name'), judul: ambil(b[0], 'title'), isi: b.slice(1).map(function (e) { return { id: ambil(e, 'yt:videoId'), judul: ambil(e, 'title'), t: Date.parse(ambil(e, 'published')) || 0 }; }).filter(function (v) { return /^[\w-]{11}$/.test(v.id); }) };
  }
  function detikIso(d) { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : null; }
  /* Daftar baru digabung dengan simpanan, jadi perpustakaan bertambah. Yang 30 hari tidak terlihat dibuang. */
  function gabung(lama, baru, kini) {
    const m = {}, out = [];
    baru.forEach(function (v) { v.lihat = kini; m[v.id] = 1; out.push(v); });
    (lama || []).forEach(function (v) { if (!m[v.id] && kini - (v.lihat || 0) < 30 * 864e5) out.push(v); });
    return out.sort(function (a, b) { return b.t - a.t; }).slice(0, 200);
  }

  const S = { KATEGORI, KANAL, KATA, SEMUA_KATA, USIA, JEDA, setelanAwal, kanalAwal, lengkapi, contoh, tinjau, jamSore, ratakan, kataKena, nilai, rapor, hariKe, waktuBaru, segarkan, batas, sisa, matahari, jamTidur, status, pakai, perluJeda, mulaiJeda, tambahWaktu, cobaPin, acak, kocok, pilihan, catat, uraiTautan, bacaUmpan, detikIso, gabung };
  if (typeof module !== 'undefined' && module.exports) module.exports = S; else g.Inti = S;
})(this);
