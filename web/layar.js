/* Tampilan TV: beranda anak, pemutar, area Ayah Bunda, dan jawaban untuk halaman HP. */
const Tv0 = window.Tv0 = (function () {
  'use strict';
  const I = Inti, KUNCI = '__KUNCI__', VERSI = '__VERSI__', NAMA = '__NAMA__', IK = __IKON__;
  const $ = i => document.getElementById(i), kini = () => Date.now();
  const rumah = (c, a, b) => Rumah.panggil(KUNCI, c, a == null ? '' : String(a), b == null ? '' : String(b));
  const baca = k => rumah('baca', k), tulis = (k, v) => rumah('tulis', k, v);
  const urai = (t, d) => { try { return JSON.parse(t) || d; } catch (e) { return d; } };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const tbl = (f, t, a, c) => '<span class="t ' + (c || '') + '" data-f="' + f + '"' + (a != null ? ' data-a="' + esc(a) + '"' : '') + '>' + t + '</span>';
  const menit = d => { const m = Math.ceil(d / 60); return m >= 60 ? Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + m % 60 + ' menit' : '') : m + ' menit'; };
  const durasi = d => { d = Math.max(0, Math.floor(d)); const j = Math.floor(d / 3600), m = Math.floor(d / 60) % 60, s = d % 60; return (j ? j + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; };

  // ---- Simpanan ----
  let S = Object.assign(I.setelanAwal(), urai(baca('s'), {})), W = I.segarkan(urai(baca('w'), null), kini()), R = urai(baca('r'), {}), P = urai(baca('p'), {});
  const simpanS = () => tulis('s', JSON.stringify(S)), simpanW = () => tulis('w', JSON.stringify(W)), simpanR = () => tulis('r', JSON.stringify(R)), simpanP = () => tulis('p', JSON.stringify(P));
  if (S.siap) { const n = S.kanal.length; S.kanal = I.lengkapi(S.kanal, S.usia); if (S.kanal.length !== n) simpanS(); }
  const waktu = () => W = I.segarkan(W, kini());

  // ---- Internet lewat Android ----
  const nanti = {}; let nomor = 0;
  function ambil(u) { return new Promise((ya, tidak) => { const n = 'a' + ++nomor; nanti[n] = [ya, tidak]; rumah('ambil', n, u); }); }
  function hasil(n, ok, t) { const x = nanti[n]; delete nanti[n]; if (x) ok ? x[0](t) : x[1](Error(t)); }
  const sumber = Sumber(baca, tulis, ambil, () => S);

  // ---- Kanal ----
  const isiK = {};
  const isi = k => k.id === 'pilihan' ? S.video || [] : isiK[k.id] || (isiK[k.id] = (sumber.simpanan(k.id) || {}).isi || []);
  const lolos = k => { const t = kini(); return isi(k).filter(v => I.nilai(v, k, S, t).ok); };
  const aktif = () => S.kanal.filter(k => k.tampil && !k.tanya);
  const kanalId = id => S.kanal.find(k => k.id === id);
  function terima(k, r) {
    isiK[k.id] = r.isi; k.basi = !!r.basi;
    // Nama kanal yang mendadak berubah bisa berarti kanalnya diretas atau dijual. Ditahan sampai orang tua memeriksa.
    if (r.nama && k.asli && r.nama !== k.asli && k.tanya !== r.nama) { k.tanya = r.nama; simpanS(); }
    else if (r.nama && !k.asli) { k.asli = r.nama; simpanS(); }
  }
  let memuat = 0;
  function muatSemua(paksa) {
    const a = aktif().filter(k => k.id !== 'pilihan'); let i = 0; const ini = ++memuat;
    const satu = () => { if (i >= a.length || ini !== memuat) return Promise.resolve(); const k = a[i++]; return sumber.muat(k.id, paksa).then(r => { terima(k, r); if (cur === 'beranda') gambarKanal(k); return satu(); }); };
    return Promise.all([satu(), satu(), satu()]).then(() => { if (ini !== memuat) return; ini === memuat && (memuat = 0); siapkanPilihan(); if (cur === 'beranda') beranda(true); if (a.length && a.every(k => k.basi) && /^(beranda|ortu)$/.test(cur)) kabar('Daftar video belum bisa diperbarui. Periksa internet TV.'); });
  }

  // ---- Pindah layar dan fokus ----
  let cur = '', fok = null;
  const semua = () => [].filter.call($(cur).querySelectorAll('[data-f]'), e => e.offsetWidth);
  function layar(n) { if (cur && cur !== n) $(cur).classList.remove('on'); if (fok) fok.classList.remove('f'); if (n === 'pesan') $('tst').classList.remove('on'); cur = n; $(n).classList.add('on'); fok = null; lepasTahan(); }
  function gulir(w, x, y, halus) { try { w.scrollTo({ left: x, top: y, behavior: halus && S.gerak ? 'smooth' : 'auto' }); } catch (e) { w.scrollLeft = x; w.scrollTop = y; } }
  function fokus(e, halus) {
    if (fok) fok.classList.remove('f'); fok = e || null; if (!e) return; e.classList.add('f');
    const r = e.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const g = e.closest('.geser'), u = e.closest('.gulung');
    if (g) { const b = g.getBoundingClientRect(), m = 6 * rem; let x = g.scrollLeft; if (r.left < b.left + m) x += r.left - b.left - m; else if (r.right > b.right - m) x += r.right - b.right + m; if (Math.abs(x - g.scrollLeft) > 1) gulir(g, x, 0, halus); }
    if (u) { const b = u.getBoundingClientRect(), m = 3.2 * rem, pr = g ? g.parentNode.getBoundingClientRect() : r; let y = u.scrollTop; if (pr.top < b.top + m) y += pr.top - b.top - m; else if (pr.bottom > b.bottom - 2 * rem) y += pr.bottom - b.bottom + 2 * rem; if (cur === 'beranda' && (!g || pr.bottom - b.top + u.scrollTop <= b.height + 1.5 * rem)) y = 0; if (e === u.querySelector('[data-f]')) y = 0; if (Math.abs(y - u.scrollTop) > 1) gulir(u, 0, Math.max(0, y), halus); }
  }
  const panel = e => e.closest('#mn,#is,#ckb,#chs,.geser') || document.body;
  function pindah(a, ulang) {
    const L = semua(); if (!L.length) return; if (!fok || L.indexOf(fok) < 0) return fokus(L[0]);
    const f = fok.getBoundingClientRect(), fx = (f.left + f.right) / 2, fy = (f.top + f.bottom) / 2, p = panel(fok), dtr = a === 'kiri' || a === 'kanan';
    let best = null, nl = 1e9;
    L.forEach(e => {
      if (e === fok) return; const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, sama = panel(e) === p; let s;
      if (dtr) {
        const d = a === 'kiri' ? fx - x : x - fx; if (d < 4) return;
        const tumpuk = Math.min(f.bottom, r.bottom) - Math.max(f.top, r.top) > 4;
        if (!tumpuk && (sama || !/^(ortu|cari)$/.test(cur))) return; if (!tumpuk && p.classList.contains('geser')) return;
        s = d + Math.abs(y - fy) * (sama ? 2 : .6) + (sama ? 0 : 5000);
      } else {
        const d = a === 'atas' ? f.top - r.bottom : r.top - f.bottom; if (d < -Math.min(f.height, r.height) * .35) return;
        if (!sama && /^(ortu|cari)$/.test(cur) && (p.id === 'mn' || panel(e).id === 'mn' || p.id === 'chs' || panel(e).id === 'chs')) return;
        s = Math.max(0, d) * 6 + Math.abs(x - fx);
      }
      if (s < nl) { nl = s; best = e; }
    });
    if (best) fokus(best, !ulang);
  }
  let tT = 0;
  function kabar(t) { $('tst').firstChild.textContent = t; $('tst').classList.add('on'); clearTimeout(tT); tT = setTimeout(() => $('tst').classList.remove('on'), 4200); }

  // ---- Langit ----
  function langit() {
    waktu(); const p = I.status(W, S, kini()) === 'boleh' || I.status(W, S, kini()) === 'jeda' ? I.matahari(W, S, kini()) : 0;
    document.body.setAttribute('data-w', p > .5 ? 0 : p > .22 ? 1 : p > 0 ? 2 : 3); document.body.classList.toggle('diam', !S.gerak);
    $('mth').style.transform = 'translateY(' + (p > 0 ? .6 + (1 - p) * 12.4 : 23) + 'rem)'; return p;
  }

  // ---- Ubin video dan kanal ----
  const gbr = id => 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
  const img = u => '<img alt="" loading="lazy" src="' + esc(u) + '" onerror="this.parentNode.removeChild(this)">';
  let antre = {};
  function ubin(q, nama) {
    antre[nama] = q;
    return q.map((x, i) => { const l = (R.pos || {})[x.v.id]; return '<div class="v" data-f="v" data-q="' + nama + '" data-a="' + i + '"><span class="bk">' + img(gbr(x.v.id)) + (l && x.v.dur ? '<span class="sd" style="width:' + Math.min(100, 100 * l / x.v.dur) + '%"></span>' : '') + '</span><span class="nm">' + esc(x.v.judul) + '</span></div>'; }).join('');
  }
  function sampul(k) { const a = lolos(k)[0]; return '<span class="bk" style="border-color:' + (I.KATEGORI[k.kat] || I.KATEGORI.belajar).warna + '">' + esc(k.nama.charAt(0)) + (a ? img(gbr(a.id)) : '') + '</span>'; }
  function gambarKanal(k) { const e = [].find.call($('bwh').querySelectorAll('.k'), x => x.getAttribute('data-a') === k.id); if (e && !e.querySelector('img')) { e.firstChild.outerHTML = sampul(k); } }

  // ---- Beranda ----
  let pil = urai(baca('pil'), {}), ingat = null, disentuh = false;
  function siapkanPilihan() {
    const h = I.hariKe(kini(), W.hari); if (pil.hari === h && pilihanSah().length >= 4) return;
    const sudah = {}; (R.isi || []).forEach(x => sudah[x.id] = 1);
    const a = I.pilihan(aktif(), lolos, h + S.kanal.length, 12, sudah); if (!a.length) return;
    pil = { hari: h, isi: a.map(x => [x.v.id, x.k.id]) }; tulis('pil', JSON.stringify(pil));
  }
  const cocok = (id, kid) => { const k = kanalId(kid); if (!k || !k.tampil || k.tanya) return null; const v = isi(k).find(x => x.id === id); return v && I.nilai(v, k, S, kini()).ok ? { v: v, k: k } : null; };
  const pilihanSah = () => (pil.isi || []).map(x => cocok(x[0], x[1])).filter(Boolean);
  function salam() { const j = new Date().getHours(); return 'Selamat ' + (j < 4 ? 'malam' : j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam') + (S.nama ? ', ' + S.nama : ''); }
  function beranda(tetap) {
    if (!S.siap) return awal(); hentikan(); if (!tetap) disentuh = false; if (terhalang()) return;
    const lama = tetap && cur === 'beranda' && fok && disentuh ? [fok.getAttribute('data-f'), fok.getAttribute('data-q'), fok.getAttribute('data-a')] : ingat, gs = [].map.call($('bwh').querySelectorAll('.geser'), g => g.scrollLeft);
    langit(); $('slm').textContent = salam(); $('psn').textContent = S.pesan || 'Mau menonton apa hari ini?'; const s = I.sisa(W, S, kini()); $('ssa').textContent = s === Infinity ? '' : 'Sisa ' + menit(s);
    const p = pilihanSah().map(x => x), K = aktif(), ulang = {}, lagi = (R.isi || []).map(x => ulang[x.id] ? null : (ulang[x.id] = 1, cocok(x.id, x.kanal))).filter(Boolean).slice(0, 12);
    const putus = !p.length && !memuat;
    $('bwh').innerHTML = '<div class="brs"><h2>Pilihan hari ini</h2>' + (p.length ? '<div class="geser">' + ubin(p, 'pil') + '</div>' : '<p class="ksg">' + (putus ? 'Daftar video belum bisa diambil. Periksa internet TV, lalu tekan Coba lagi.<br><br>' + tbl('ulang', 'Coba lagi', null, 'u') : 'Menyiapkan tontonan...') + '</p>') + '</div>' +
      '<div class="brs"><h2>Teman nonton</h2><div class="geser">' + K.map(k => '<div class="k" data-f="k" data-a="' + esc(k.id) + '">' + sampul(k) + '<span class="nm">' + esc(k.nama) + '</span></div>').join('') + '</div></div>' +
      (lagi.length ? '<div class="brs"><h2>Tonton lagi</h2><div class="geser">' + ubin(lagi, 'lagi') + '</div></div>' : '');
    if (!(tetap && cur === 'beranda')) layar('beranda'); if (tetap) [].forEach.call($('bwh').querySelectorAll('.geser'), (g, i) => g.scrollLeft = gs[i] || 0);
    fokus((lama && semua().find(e => e.getAttribute('data-f') === lama[0] && e.getAttribute('data-q') === lama[1] && e.getAttribute('data-a') === lama[2])) || $('bwh').querySelector('[data-f]') || semua()[0]);
  }

  // ---- Isi kanal ----
  let kn = null;
  function kanal(k, id) {
    kn = k; const q = lolos(k).map(v => ({ v: v, k: k })); $('kjd').textContent = k.nama;
    $('kis').innerHTML = q.length ? ubin(q, 'kanal') : '<p>' + (k.basi || !isi(k).length ? 'Daftar video belum bisa diambil. Coba lagi sebentar lagi.' : 'Semua video di sini sedang ditahan saringan. Ayah Bunda bisa memeriksanya di menu Saringan.') + '</p>';
    layar('kanal'); const i = q.findIndex(x => x.v.id === id); fokus($('kis').querySelectorAll('.v')[Math.max(0, i)] || semua()[0]);
  }
  function putarAcak() { const q = I.kocok(antre.kanal || [], Math.random); if (q.length) mainkan(q, 0, 'kanal'); }

  // ---- Papan huruf dan cari ----
  const huruf = (aksi, ujung) => 'abcdefghijklmnopqrstuvwxyz1234567890'.split('').map(c => '<span class="kk" data-f="' + aksi + '" data-a="' + c + '">' + c.toUpperCase() + '</span>').join('') + ujung;
  let ck = '';
  function cari(balik) { if (!balik) ck = ''; $('ckb').innerHTML = huruf('ch', '<span class="kk l" data-f="ch" data-a=" ">Spasi</span><span class="kk l" data-f="ch" data-a="&lt;">Hapus</span>'); layar('cari'); hasilCari(); fokus((balik && $('chs').querySelector('[data-a="' + balik.i + '"]')) || semua()[1]); }
  function hasilCari() {
    $('ctk').textContent = ck ? ck.slice(-22) : 'Ketik judulnya'; const K = I.ratakan(ck).split(' ').filter(Boolean), q = [];
    if (ck.trim().length > 1) aktif().forEach(k => lolos(k).forEach(v => { const j = ' ' + I.ratakan(v.judul + ' ' + k.nama); if (q.length < 40 && K.every(x => j.indexOf(' ' + x) >= 0)) q.push({ v: v, k: k }); }));
    $('chs').innerHTML = q.length ? ubin(q, 'cari') : '<p>' + (ck.trim().length > 1 ? 'Tidak ada judul dengan kata itu.' : 'Hanya mencari di kanal yang dipilih Ayah Bunda.') + '</p>'; $('chs').scrollTop = 0;
  }
  const ketik = (t, a, n) => a === '<' ? t.slice(0, -1) : t.length < n && !(a === ' ' && (!t || t.slice(-1) === ' ')) ? t + a : t;

  // ---- Pemutar YouTube ----
  let pm = null, q = [], qi = 0, asal = '', hitung = 0, detak = 0, hudT = 0, bl = false, main = false, mulaiT = 0, posT = 0, tamatS = 0, sadar = false, tuju = -1, tujuT = 0, gagalN = 0, ytSiap = null;
  function muatYt() {
    if (window.YT && YT.Player) return Promise.resolve();
    return ytSiap || (ytSiap = new Promise((ya, tidak) => { window.onYouTubeIframeAPIReady = ya; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytSiap = null; s.parentNode.removeChild(s); tidak(); }; document.body.appendChild(s); }));
  }
  function mainkan(a, i, dari) { if (terhalang()) return; q = a; asal = dari; hitung = 1; gagalN = 0; tamatS = 0; mulaiVideo(i); }
  function mulaiVideo(i) {
    qi = i; const x = q[i], v = x.v; main = false; mulaiT = kini(); posT = 0; tuju = -1; if (cur !== 'putar') layar('putar'); bilah(false); $('tgu').style.display = ''; rumah('layar', 1);
    const at = (R.pos || {})[v.id] || 0; clearInterval(detak); detak = setInterval(tiap, 1000);
    muatYt().then(() => {
      if (cur !== 'putar' || q[qi] !== x) return;
      if (pm && pm.loadVideoById) { pm.loadVideoById({ videoId: v.id, startSeconds: at }); return; }
      $('bks').innerHTML = '<div id="yt"></div>';
      const o = { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, hl: 'id', start: at, origin: location.origin, widget_referrer: location.origin }; if (S.cc) { o.cc_load_policy = 1; o.cc_lang_pref = 'id'; }
      pm = new YT.Player('yt', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: v.id, playerVars: o, events: { onReady: () => { suara(); pm && pm.playVideo(); }, onStateChange: e => keadaan(e.data), onError: e => rusak(e.data) } });
    }, () => { if (cur === 'putar') galat('Internet belum tersambung', 'Periksa Wi-Fi TV, lalu coba lagi.'); });
  }
  const kini1 = () => { try { return pm.getCurrentTime() || 0; } catch (e) { return 0; } }, panjang = () => { try { return pm.getDuration() || 0; } catch (e) { return 0; } };
  const berjalan = () => { try { return pm.getPlayerState() === 1; } catch (e) { return false; } };
  function suara() { try { pm.setVolume(S.vol); S.vol ? pm.unMute() : pm.mute(); } catch (e) { } }
  function keadaan(k) {
    if (cur !== 'putar') return;
    if (k === 1) { $('tgu').style.display = 'none'; if (!main) { main = true; gagalN = 0; const d = panjang(); if (d) q[qi].v.dur = q[qi].v.dur || Math.round(d); } gbrBilah(); if (bl) nantiTutup(); }
    else if (k === 2) { bilah(true); }
    else if (k === 0) selesai();
  }
  function rusak(kode) { if (cur !== 'putar') return; if ([100, 101, 150].indexOf(kode) >= 0) q[qi].v.mati = 1; if (++gagalN < 4 && qi + 1 < q.length) return mulaiVideo(qi + 1); galat('Video ini tidak bisa diputar', 'Mungkin sudah dihapus pemiliknya, atau internet sedang lambat.'); }
  function simpanPos() { const x = q[qi]; if (!x || !pm) return; const t = kini1(), d = panjang(); R.pos = R.pos || {}; if (t > 15 && (!d || t < d - 20)) R.pos[x.v.id] = Math.floor(t); else delete R.pos[x.v.id]; const a = Object.keys(R.pos); if (a.length > 200) delete R.pos[a[0]]; simpanR(); }
  function tiap() {
    if (cur !== 'putar') return; if (!main && kini() - mulaiT > 25000) return galat('Video belum bisa diputar', 'Periksa internet TV, lalu coba lagi.');
    if (bl) garis(); if (!berjalan()) return;
    // Penjaga: bila yang berputar bukan video pilihan kita (mis. saran YouTube tersentuh), langsung dihentikan.
    try { const d = pm.getVideoData(); if (main && d && d.video_id && d.video_id !== q[qi].v.id && kini() - mulaiT > 6000) { kabar('Kembali ke pilihan Ayah Bunda.'); return keluarPutar(); } } catch (e) { }
    waktu(); I.pakai(W, 1); const x = q[qi]; if (++posT % 5 === 0) { simpanW(); I.catat(R, W.hari, x.v, x.k, 5, kini()); simpanPos(); langit(); }
    const st = I.status(W, S, kini()), s = I.sisa(W, S, kini());
    if (st === 'habis' || st === 'tidur') { if (S.tamat && tamatS < 300) { if (!tamatS++) { bilah(true); nantiTutup(8000); kabar('Matahari sudah terbenam. Tamatkan video ini, lalu selesai ya.'); } } else { simpanPos(); terhalang(); } }
    else if (s <= 300 && !sadar) { sadar = true; bilah(true); nantiTutup(8000); kabar('Matahari hampir terbenam. Sisa 5 menit lagi.'); } else if (s > 300) sadar = false;
  }
  function selesai() {
    simpanPos(); simpanW(); const st = I.status(W, S, kini()); if (st === 'habis' || st === 'tidur') { terhalang(); return; }
    if (I.perluJeda(W, S)) { I.mulaiJeda(W, kini()); simpanW(); terhalang(); return; }
    if (qi + 1 >= q.length) return keluarPutar();
    if (S.urut && hitung >= S.urut) return lanjutkah(); hitung++; mulaiVideo(qi + 1);
  }
  function hentikan() { clearInterval(detak); clearTimeout(hudT); clearTimeout(tujuT); if (pm) { try { pm.destroy(); } catch (e) { } pm = null; } $('bks').innerHTML = ''; bl = false; $('putar').classList.remove('bl'); rumah('layar', 0); }
  function keluarPutar() { if (cur === 'putar' && pm) simpanPos(); const x = q[qi]; hentikan(); if (asal === 'kanal' && kn) kanal(kn, x && x.v.id); else if (asal === 'cari') cari({ i: qi }); else beranda(); }

  let bf = 'main';
  function bilah(on) { if (on === bl) { if (on) gbrBilah(); return; } bl = on; $('putar').classList.toggle('bl', on); clearTimeout(hudT); if (on) { bf = 'main'; gbrBilah(); garis(); } }
  function nantiTutup(ms) { clearTimeout(hudT); hudT = setTimeout(() => { if (berjalan()) bilah(false); }, ms || 5000); }
  function garis() { const d = panjang(), t = tuju >= 0 ? tuju : kini1(), p = d ? Math.min(100, 100 * t / d) : 0; $('grs').children[0].style.width = p + '%'; $('grs').children[1].style.left = p + '%'; $('bwk').textContent = d ? durasi(t) + ' dari ' + durasi(d) : ''; }
  const TB = [['mundur', 'Sebelumnya', IK.mundur], ['main', 'Putar', ''], ['maju', 'Berikutnya', IK.maju], ['kecil', 'Kecilkan suara', IK.kecil], ['besar', 'Besarkan suara', IK.besar], ['cc', 'Subtitle', IK.cc], ['tutup', 'Tidak cocok', '']];
  function gbrBilah() {
    if (!bl) return; $('bjd').textContent = q[qi].v.judul; const j = berjalan();
    $('btb').innerHTML = TB.map(x => '<span class="t' + (x[0] === 'cc' && S.cc ? ' hi' : '') + (x[0] === 'main' ? ' u' : '') + (x[0] === bf ? ' f' : '') + '" data-f="b" data-a="' + x[0] + '" aria-label="' + x[1] + '">' + (x[0] === 'main' ? j ? IK.jeda : IK.putar : x[2] || x[1]) + '</span>').join('');
  }
  function jeda() { berjalan() ? pm.pauseVideo() : pm.playVideo(); setTimeout(gbrBilah, 250); }
  function geserWaktu(t) { const d = panjang(); if (!d) return; tuju = Math.max(0, Math.min(d - 2, t)); bilah(true); garis(); nantiTutup(); clearTimeout(tujuT); tujuT = setTimeout(() => { try { pm.seekTo(tuju, true); } catch (e) { } setTimeout(() => tuju = -1, 600); }, 220); }
  function tekanBilah(a) {
    bf = a; if (a === 'main') jeda();
    else if (a === 'maju' || a === 'mundur') { const i = qi + (a === 'maju' ? 1 : -1); simpanPos(); if (i >= 0 && i < q.length) mulaiVideo(i); }
    else if (a === 'kecil' || a === 'besar') { S.vol = Math.max(0, Math.min(100, S.vol + (a === 'besar' ? 10 : -10))); suara(); simpanS(); kabar('Suara ' + S.vol); }
    else if (a === 'cc') { S.cc = S.cc ? 0 : 1; simpanS(); simpanPos(); const i = qi; hentikan(); mulaiVideo(i); kabar(S.cc ? 'Subtitle dinyalakan bila videonya punya.' : 'Subtitle dimatikan.'); return; }
    else if (a === 'tutup') { sembunyikan(q[qi]); return keluarPutar(); }
    gbrBilah(); nantiTutup();
  }
  function tombolPutar(k) {
    if (k === 'kembali') { if (bl && berjalan()) return bilah(false); return keluarPutar(); } if (!pm || !main) return;
    if (k === 'main') return jeda(); if (k === 'maju' || k === 'mundur') return geserWaktu((tuju >= 0 ? tuju : kini1()) + (k === 'maju' ? 10 : -10));
    if (!bl) { if (k === 'ok') { jeda(); bilah(true); } else if (k === 'kiri' || k === 'kanan') geserWaktu((tuju >= 0 ? tuju : kini1()) + (k === 'kanan' ? 10 : -10)); else { bilah(true); nantiTutup(); } return; }
    if (k === 'ok') tekanBilah(bf); else if (k === 'kiri' || k === 'kanan') { const i = TB.findIndex(x => x[0] === bf) + (k === 'kanan' ? 1 : -1); bf = TB[Math.max(0, Math.min(TB.length - 1, i))][0]; gbrBilah(); nantiTutup(); } else if (k === 'bawah' && berjalan()) bilah(false);
  }

  // ---- Layar tengah: habis, tidur, istirahat, lanjut, galat ----
  const AJAKAN = ['Lompat di tempat 10 kali', 'Ambil minum, lalu minum pelan-pelan', 'Lihat ke luar jendela, cari 3 benda hijau', 'Regangkan tangan setinggi-tingginya', 'Ceritakan isi video tadi ke Ayah atau Bunda', 'Rapikan 5 mainan', 'Gambar tokoh yang tadi kamu lihat', 'Peluk Ayah atau Bunda', 'Bantu menyiram tanaman', 'Baca satu buku bersama'];
  const ajak = () => AJAKAN[Math.floor(Math.random() * AJAKAN.length)];
  let jdT = 0;
  function pesan(j, t, b, a) { $('psi').innerHTML = '<h1 class="jdl">' + j + '</h1><p>' + t + '</p>' + (a ? '<div class="ajk">' + esc(a) + '</div><br>' : '') + b; layar('pesan'); fokus(semua()[0]); }
  function terhalang() {
    waktu(); const st = I.status(W, S, kini()); clearInterval(jdT); if (st === 'boleh') return false; hentikan(); langit(); const o = tbl('pinortu', 'Ayah Bunda');
    if (st === 'tidur') pesan('Waktunya tidur', S.pesan ? esc(S.pesan) : 'Mataharinya sudah tidur. Sampai besok, ya.', o);
    else if (st === 'habis') pesan('Nontonnya selesai', 'Matahari sudah terbenam. Sekarang waktunya bermain. Coba ini:', o, ajak());
    else { pesan('Istirahatkan mata dulu', '<span id="jds"></span>', o, ajak()); const f = () => { const d = Math.ceil((W.jeda - kini()) / 1000); if (cur !== 'pesan' || !$('jds')) return clearInterval(jdT); if (d <= 0 || d > 130) { clearInterval(jdT); W.jeda = 0; simpanW(); keluarPutar(); return; } $('jds').textContent = 'Lanjut lagi dalam ' + durasi(d) + '.'; }; f(); jdT = setInterval(f, 1000); }
    return true;
  }
  function lanjutkah() { hentikan(); langit(); const x = q[qi + 1]; pesan('Mau nonton lagi?', 'Berikutnya: ' + esc(x.v.judul), tbl('sudah', 'Sudah dulu', null, 'u') + tbl('lagi', 'Satu lagi')); }
  function galat(j, t) { hentikan(); langit(); pesan(j, t, tbl('sudah', 'Pilih yang lain', null, 'u')); }

  // ---- Menyembunyikan video ----
  function sembunyikan(x) { S.blokir[x.v.id] = { judul: x.v.judul, kanal: x.k.id, t: kini() }; delete S.izin[x.v.id]; simpanS(); kabar('Video disembunyikan. Ayah Bunda bisa mengembalikannya.'); }
  let thT = 0, thE = null, thJadi = false;
  function tahan(e) { lepasTahan(); thE = e; thJadi = false; thT = setTimeout(() => { if (!thE) return; const b = thE.querySelector('.bk'); b.insertAdjacentHTML('beforeend', '<span class="thn">Tahan untuk<br>menyembunyikan<i></i></span>'); thT = setTimeout(() => { const x = antre[thE.getAttribute('data-q')][+thE.getAttribute('data-a')]; const n = thE.nextElementSibling || thE.previousElementSibling; const e = thE; thE = null; thJadi = true; sembunyikan(x); if (cur === 'kanal') kanal(kn, n && antre.kanal[+n.getAttribute('data-a')].v.id); else if (cur === 'cari') hasilCari(), fokus(semua()[1]); else { fok = n; if (n) n.classList.add('f'); beranda(true); } }, 1000); }, 350); }
  function lepasTahan() { clearTimeout(thT); const e = thE; thE = null; if (e) { const x = e.querySelector('.thn'); if (x) x.parentNode.removeChild(x); } return e; }

  // ---- PIN ----
  let pb = '', pf = null, buang = null;
  const sidik = p => rumah('sidik', P.garam, p);
  function mintaPin(j, t, f, batal) { pb = ''; pf = f; buang = batal; $('pjd').textContent = j; $('pkt').textContent = t; $('pps').textContent = ''; titik(); $('ppd').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', '<'].map(d => '<span class="kk' + (d > '9' || d === '<' ? ' s' : '') + '" data-f="d" data-a="' + (d === '<' ? '&lt;' : d) + '">' + (d === 'x' ? 'Batal' : d === '<' ? 'Hapus' : d) + '</span>').join(''); layar('pin'); langit(); fokus(semua()[4]); }
  function titik() { $('ptk').innerHTML = [0, 1, 2, 3].map(i => '<i class="' + (i < pb.length ? 'p' : '') + '"></i>').join(''); }
  function angka(d) { if (d === 'x') return buang(); if (d === '<') pb = pb.slice(0, -1); else if (pb.length < 4) { pb += d; $('pps').textContent = ''; } titik(); if (pb.length === 4 && d !== '<') { const p = pb; setTimeout(() => { pb = ''; if (cur === 'pin') { titik(); pf(p); } }, 140); } }
  function periksa(p) { const r = I.cobaPin(P, !!P.sidik && !(P.kunci > kini()) && sidik(p) === P.sidik, kini()); simpanP(); return r; }
  const pesanPin = r => r.tunggu ? 'Terlalu banyak salah. Coba lagi dalam ' + (r.tunggu > 90 ? Math.ceil(r.tunggu / 60) + ' menit.' : r.tunggu + ' detik.') : 'PIN belum tepat. Sisa ' + r.sisa + ' kali coba.';
  function pinOrtu() { hentikan(); mintaPin('Khusus Ayah Bunda', 'Masukkan 4 angka PIN dengan remote.', p => { const r = periksa(p); if (r.ok) ortu(I.status(W, S, kini()) === 'boleh' ? 'kanal' : 'waktu'); else $('pps').textContent = pesanPin(r); }, () => beranda()); }
  function buatPin(sesudah, batal) { mintaPin('Buat PIN Ayah Bunda', 'Pilih 4 angka yang tidak mudah ditebak anak.', a => mintaPin('Ulangi PIN', 'Masukkan 4 angka yang sama.', b => { if (a !== b) { buatPin(sesudah, batal); $('pps').textContent = 'Angkanya tidak sama. Ulangi dari awal.'; return; } const g = []; for (let i = 0; i < 4; i++) g.push(crypto.getRandomValues(new Uint32Array(1))[0].toString(36)); P = { garam: g.join('') }; P.sidik = sidik(a); simpanP(); sesudah(); }, batal), batal); }

  // ---- Pertama dibuka ----
  function awal(l) {
    hentikan(); l = l || (S.setuju ? P.sidik ? 2 : 1 : 0);
    if (l === 1) return buatPin(() => awal(2), () => awal(S.setuju ? 0.5 : 0));
    layar('awal');
    if (l < 1) $('aws').innerHTML = '<h1 class="jdl">Halo, Ayah Bunda</h1><p>' + NAMA + ' hanya memutar kanal yang Anda pilih. Tiga hal ini perlu Anda tahu sebelum mulai:</p><ul><li>' + IK.gembok + 'Semua pengaturan dan riwayat tersimpan di TV ini saja. Tidak ada akun, pelacak, atau iklan dari aplikasi ini.</li><li>' + IK.putar + 'Videonya diputar oleh YouTube. YouTube menerima data pemutaran dan masih bisa menampilkan iklan, sesuai ketentuannya di youtube.com/t/terms dan policies.google.com/privacy.</li><li>' + IK.mata + 'Saringan membantu, tetapi tidak sempurna. Sesekali tetaplah menonton bersama anak.</li></ul>' + tbl('setuju', 'Saya mengerti dan setuju', null, 'u') + ' &nbsp; ' + tbl('keluar', 'Keluar');
    else $('aws').innerHTML = '<h1 class="jdl">Berapa usia anak?</h1><p>Kanal dan batas waktunya langsung disiapkan. Semuanya bisa diubah nanti. Kalau anaknya lebih dari satu, pilih usia yang paling kecil.</p>' + I.USIA.map((u, i) => '<div class="us t" data-f="usia" data-a="' + i + '"><div class="jdl">' + u.nama + '</div>' + I.kanalAwal(i).filter(k => k.tampil).length + ' kanal disiapkan<br>' + u.biasa + ' menit di hari biasa<br>' + u.libur + ' menit di akhir pekan</div>').join('');
    fokus(semua()[0]);
  }
  function pilihUsia(i) { S.usia = i; S.biasa = I.USIA[i].biasa; S.libur = I.USIA[i].libur; const lain = S.kanal.filter(k => k.sendiri); S.kanal = I.kanalAwal(i).concat(lain); S.siap = true; simpanS(); pil = {}; muatSemua(); beranda(); }

  // ---- Area Ayah Bunda ----
  const TAB = [['kanal', 'Kanal'], ['waktu', 'Waktu nonton'], ['saring', 'Saringan'], ['lapor', 'Laporan'], ['hp', 'Atur lewat HP'], ['lain', 'Lainnya']];
  let tab = 'kanal', masuk = false, th = '', sibuk = false;
  function ortu(t, f) {
    masuk = true; if (t !== 'hp' && tab === 'hp') hpMati(); const pindahTab = t !== tab || cur !== 'ortu', y = $('is').scrollTop; tab = t; waktu();
    $('mn').innerHTML = '<div class="jdl">Ayah Bunda</div>' + TAB.map(x => tbl('tab', x[1] + (x[0] === 'kanal' && S.kanal.some(k => k.tanya) ? ' (1)' : ''), x[0], x[0] === t ? 'pl' : '')).join('') + tbl('tutuport', 'Kembali ke anak');
    $('is').innerHTML = HAL[t](); if (cur !== 'ortu') layar('ortu'); $('is').scrollTop = pindahTab ? 0 : y;
    const e = f && semua().find(x => x.getAttribute('data-f') === f[0] && x.getAttribute('data-a') === (f[1] == null ? null : String(f[1]))); fokus(e || $('mn').querySelector('.pl'));
  }
  const baris = (j, t, o, c) => '<div class="br ' + (c || '') + '"><div class="l">' + j + (t ? '<small>' + t + '</small>' : '') + '</div><div class="o">' + o + '</div></div>';
  const pilih = (nm, a) => a.map(x => tbl('set', x[1], nm + ':' + x[0], S[nm] === x[0] ? 'pl' : '')).join('');
  const ya = nm => pilih(nm, [[true, 'Ya'], [false, 'Tidak']]);
  const ditahan = () => { const t = kini(), a = []; S.kanal.filter(k => k.tampil).forEach(k => isi(k).forEach(v => { const h = I.nilai(v, k, S, t); if (!h.ok && !h.tetap && !S.blokir[v.id]) a.push({ v: v, k: k, a: h.alasan }); })); return a; };
  const HAL = {
    kanal: () => '<h1 class="jdl">Kanal</h1><p class="kt0">Yang dicentang tampil untuk anak. Daftar bawaan hanya titik awal, jadi sesuaikan dengan nilai di keluarga Anda.</p>' + S.kanal.filter(k => k.tanya).map(k => baris(esc(k.nama) + ' ditahan', 'Nama kanalnya berubah dari "' + esc(k.asli) + '" menjadi "' + esc(k.tanya) + '". Periksa dulu isinya di YouTube.', tbl('sah', 'Izinkan', k.id, 'u') + tbl('hapus', 'Buang', k.id), 'pj')).join('') +
      tbl('ketikk', 'Tambah dengan mengetik nama @') + ' &nbsp;' + tbl('tab', 'Tambah lewat HP', 'hp') +
      Object.keys(I.KATEGORI).map(c => { const a = S.kanal.filter(k => k.kat === c); return a.length ? '<h2>' + I.KATEGORI[c].nama + '</h2>' + a.map(k => '<div class="kt' + (k.tampil ? ' on' : '') + '" data-f="kt" data-a="' + esc(k.id) + '">' + esc(k.nama.length > 34 ? k.nama.slice(0, 33) + '…' : k.nama) + '<small>' + (isi(k).length ? lolos(k).length + ' video tampil' : k.tampil ? 'Menunggu daftar video' : 'Tidak ditampilkan') + '</small></div>').join('') : ''; }).join(''),
    waktu: () => { const s = I.sisa(W, S, kini()); return '<h1 class="jdl">Waktu nonton</h1><p class="kt0">Hari ini terpakai ' + menit(W.pakai) + '. ' + (s === Infinity ? 'Tanpa batas.' : s ? 'Sisa ' + menit(s) + '.' : 'Waktunya sudah habis.') + '</p>' +
      baris('Tambah waktu sekarang', 'Berlaku juga saat jam tidur', tbl('tambah', '15 menit', 15) + tbl('tambah', '30 menit', 30)) + baris('Senin sampai Jumat', '', pilih('biasa', [[30, '30'], [45, '45'], [60, '60'], [90, '90 menit'], [0, 'Bebas']])) + baris('Sabtu dan Minggu', '', pilih('libur', [[45, '45'], [60, '60'], [75, '75'], [90, '90'], [120, '120 menit']])) +
      baris('Jam tidur mulai', '', pilih('tidur', [[18, '18.00'], [19, '19.00'], [20, '20.00'], [21, '21.00'], [0, 'Mati']])) + baris('Boleh nonton lagi mulai', '', pilih('bangun', [[5, '05.00'], [6, '06.00'], [7, '07.00'], [9, '09.00']])) +
      baris('Istirahat mata', 'Jeda 2 menit setelah nonton terus', pilih('jeda', [[20, '20'], [30, '30 menit'], [0, 'Mati']])) + baris('Boleh menamatkan video', 'Paling lama 5 menit setelah habis', ya('tamat')) + baris('Putar berurutan', 'Setelah itu anak ditanya mau lagi atau tidak', pilih('urut', [[1, '1'], [3, '3'], [5, '5 video'], [0, 'Terus']])); },
    saring: () => { const a = ditahan(), b = Object.keys(S.blokir); return '<h1 class="jdl">Saringan</h1><p class="kt0">Bekerja sendiri pada setiap video baru. ' + a.length + ' video sedang ditahan.' + (S.kunci ? '' : ' Durasi dan tanda "untuk anak" baru ikut diperiksa bila kunci API dipasang lewat HP.') + '</p>' +
      baris('Tunda video baru', 'Memberi waktu sebelum sampai ke anak', pilih('tunggu', [[0, 'Tidak'], [2, '2 hari'], [7, '7 hari']])) + baris('Durasi paling panjang', 'Perlu kunci API', pilih('maks', [[20, '20'], [45, '45'], [90, '90 menit'], [0, 'Bebas']])) + baris('Tahan promosi dan trailer', '', ya('promo')) + baris('Kanal tambahan harus bertanda anak', 'Perlu kunci API', ya('ketat')) +
      baris('Kata terlarang', I.SEMUA_KATA.length + ' kata bawaan, ' + S.kata.length + ' kata Anda. Ubah lewat HP.', tbl('tab', 'Buka lewat HP', 'hp')) +
      (a.length ? '<h2>Ditahan saringan</h2>' + a.slice(0, 40).map(x => baris(esc(x.v.judul), esc(x.k.nama + ': ' + x.a), tbl('izin', 'Izinkan', x.v.id), 'pj')).join('') : '') +
      (b.length ? '<h2>Disembunyikan</h2>' + b.slice().reverse().slice(0, 40).map(id => baris(esc(S.blokir[id].judul), esc((kanalId(S.blokir[id].kanal) || {}).nama || ''), tbl('kembali', 'Kembalikan', id), 'pj')).join('') : ''); },
    lapor: () => {
      const H = R.hari || {}, h = []; for (let i = 6; i >= 0; i--) { const d = new Date(kini() - i * 864e5); h.push([I.hariKe(+d), ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()]]); }
      const t = h.map(x => Math.round(((H[x[0]] || {}).total || 0) / 60)), mx = Math.max(30, Math.max.apply(0, t)), kat = {}; let jml = 0; h.forEach(x => { const c = (H[x[0]] || {}).kat || {}; for (const k in c) { kat[k] = (kat[k] || 0) + c[k]; jml += c[k]; } });
      const sering = {}; Object.keys(S.blokir).forEach(id => { const b = S.blokir[id]; if (kini() - b.t < 30 * 864e5) sering[b.kanal] = (sering[b.kanal] || 0) + 1; });
      return '<h1 class="jdl">Laporan 7 hari</h1><p class="kt0">Total ' + (jml ? menit(jml) : 'belum ada') + '. Hanya tersimpan di TV ini.</p><div class="lap">' + t.map((m, i) => { const g = m / mx * 11.5; return '<div><b style="bottom:' + (3.8 + g) + 'rem">' + (m || '') + '</b><i style="height:' + Math.max(m ? .8 : .3, g) + 'rem"></i><span>' + h[i][1] + '</span></div>'; }).join('') + '</div><p class="ktr">Menit per hari</p>' +
        (jml ? '<h2>Isi tontonannya</h2><div class="pit">' + Object.keys(kat).map(k => '<i style="width:' + 100 * kat[k] / jml + '%;background:' + I.KATEGORI[k].warna + '"></i>').join('') + '</div><p class="ktr">' + Object.keys(kat).map(k => '<span><i style="background:' + I.KATEGORI[k].warna + '"></i>' + I.KATEGORI[k].nama + ' ' + Math.round(100 * kat[k] / jml) + '%</span>').join('') + '</p>' : '') +
        Object.keys(sering).filter(k => sering[k] > 2 && kanalId(k)).map(k => baris(esc(kanalId(k).nama) + ' perlu ditinjau', sering[k] + ' videonya Anda sembunyikan dalam 30 hari terakhir', tbl('hapus', 'Matikan kanal', k), 'pj')).join('') +
        '<h2>Terakhir ditonton</h2>' + ((R.isi || []).slice(0, 25).map(x => baris(esc(x.judul), esc((kanalId(x.kanal) || {}).nama || '') + ', ' + menit(x.detik) + ', ' + new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), S.blokir[x.id] ? '' : tbl('tutupv', 'Sembunyikan', x.id), 'pj')).join('') || '<p>Belum ada yang ditonton.</p>');
    },
    hp: () => { const u = hpHidup(); if (!u) return '<h1 class="jdl">Atur lewat HP</h1><p class="kt0">TV belum tersambung ke Wi-Fi. Sambungkan dulu lewat setelan TV, lalu buka lagi halaman ini.</p>'; const c = qrcode(0, 'M'); c.addData(u); c.make(); return '<h1 class="jdl">Atur lewat HP</h1><div id="qr">' + c.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div><ol class="lgk"><li>Pakai Wi-Fi yang sama dengan TV.</li><li>Arahkan kamera HP ke kode ini, atau ketik <b>' + esc(u.replace('http://', '')) + '</b> di browser.</li><li>Masukkan PIN Ayah Bunda.</li><li>Biarkan layar ini terbuka sampai selesai.</li></ol><p class="kt0" id="hps" style="clear:both">Di HP Anda bisa menambah kanal, playlist, atau video, menulis pesan untuk anak, mengatur kata terlarang, memasang kunci API, dan mencadangkan pengaturan.</p>'; },
    lain: () => '<h1 class="jdl">Lainnya</h1>' + baris('Usia anak', 'Mengganti usia menyusun ulang kanal bawaan dan batas waktu', pilih('usia', I.USIA.map((u, i) => [i, ['2-4', '5-7', '8+'][i]]))) + baris('Langit bergerak', 'Matikan bila TV terasa berat', ya('gerak')) + baris('Suara aplikasi', '', pilih('vol', [[40, '40'], [60, '60'], [80, '80'], [100, '100']])) + baris('PIN', '', tbl('gantipin', 'Ganti PIN')) + baris('Daftar video', 'Diperbarui sendiri setiap 6 jam', tbl('segar', 'Perbarui sekarang')) + baris('Tutup aplikasi', '', tbl('keluar', 'Tutup')) +
      '<h2>Privasi</h2><p class="kt0">Pengaturan, PIN, dan riwayat hanya ada di TV ini dan hilang saat aplikasi dihapus. Aplikasi hanya menghubungi YouTube untuk daftar video, gambar, dan pemutaran. Data YouTube mengikuti policies.google.com/privacy.</p><p class="kt0">' + NAMA + ' versi ' + VERSI + '. Tidak terafiliasi dengan YouTube, Google, atau kanal mana pun.</p>',
    ketik: () => '<h1 class="jdl">Tambah kanal</h1><p class="kt0">Ketik nama @ kanalnya, persis seperti di YouTube. Contoh: nussaofficial</p><div id="ktb"><div class="ktk" id="ktt">@' + esc(th) + '</div>' + huruf('th', ['_', '.', '-'].map(c => '<span class="kk" data-f="th" data-a="' + c + '">' + c + '</span>').join('') + '<span class="kk l" data-f="th" data-a="&lt;">Hapus</span><span class="kk x" data-f="thc">Tambahkan</span>') + '</div><p id="thp" style="margin-top:1.4rem"></p>'
  };
  function setel(a) {
    const n = a.split(':')[0]; let v = a.slice(n.length + 1); v = v === 'true' ? true : v === 'false' ? false : +v; S[n] = v;
    if (n === 'usia') { const lama = S.kanal.filter(k => k.sendiri); S.kanal = I.kanalAwal(v).concat(lama); S.biasa = I.USIA[v].biasa; S.libur = I.USIA[v].libur; muatSemua(); }
    pil = {}; simpanS(); langit(); ortu(tab, ['set', a]);
  }

  // ---- Menambah kanal, dipakai TV dan HP ----
  function tambah(teks, kat) {
    const t = I.uraiTautan(teks); if (t.salah) return Promise.reject(Error(t.salah));
    if (t.jenis === 'video') return sumber.video(t.id).then(v => { if (v.mati || v.dewasa) throw Error('Video ini tidak bisa diputar di aplikasi.'); S.video = (S.video || []).filter(x => x.id !== v.id); S.video.unshift(v); S.izin[v.id] = 1; delete S.blokir[v.id]; let k = kanalId('pilihan'); if (!k) S.kanal.unshift(k = { id: 'pilihan', nama: 'Pilihan Ayah Bunda', kat: 'belajar', sendiri: true }); k.tampil = true; pil = {}; simpanS(); return 'Video "' + v.judul + '" ditambahkan.'; }, () => { throw Error('Video itu tidak bisa dibuka. Mungkin privat atau tidak boleh diputar di aplikasi lain.'); });
    return sumber.kenali(t).catch(() => { throw Error('Kanal itu tidak ditemukan. Periksa nama atau tautannya, dan internet TV.'); }).then(r => {
      const ada = kanalId(r.id); if (ada) { ada.tampil = true; pil = {}; simpanS(); return sumber.muat(ada.id).then(x => (terima(ada, x), ada.nama + ' sudah ada di daftar dan sekarang ditampilkan.')); }
      return sumber.muat(r.id, true).then(x => { if (x.basi || !x.isi.length) throw Error('Kanal ditemukan, tetapi tidak ada video biasa yang bisa diambil.'); const k = { id: r.id, nama: x.nama || 'Kanal', kat: I.KATEGORI[kat] ? kat : 'belajar', tampil: true, sendiri: true }; terima(k, x); S.kanal.push(k); pil = {}; simpanS(); const p = I.rapor(x.isi, k, S, kini()); return k.nama + ' ditambahkan. ' + p.jumlah + ' video terbaru diperiksa, ' + (p.tahan ? p.tahan + ' ditahan (' + p.sebab.join('; ') + ').' : 'tidak ada yang ditahan.') + (p.anak != null ? ' ' + p.anak + '% bertanda untuk anak.' : '') + ' Tonton dulu 2 atau 3 videonya sebelum diberikan ke anak.'; });
    });
  }
  function buangKanal(id) { const k = kanalId(id); if (!k) return; if (k.sendiri) { S.kanal = S.kanal.filter(x => x !== k); if (id === 'pilihan') S.video = []; } else { k.tampil = false; delete k.tanya; } pil = {}; simpanS(); }

  // ---- Halaman HP ----
  let hpKey = '', hpUrl = '';
  function hpHidup() { if (!hpUrl) hpUrl = rumah('hpMulai'); if (hpUrl && !hpKey) hpKey = [1, 2, 3, 4].map(() => crypto.getRandomValues(new Uint32Array(1))[0].toString(36)).join(''); return hpUrl; }
  function hpMati() { rumah('hpHenti'); hpUrl = hpKey = ''; }
  const hpIsi = () => ({ nama: S.nama, pesanAnak: S.pesan, kata: S.kata, kunci: !!S.kunci, versi: VERSI, kategori: Object.keys(I.KATEGORI).map(k => [k, I.KATEGORI[k].nama]), kanal: S.kanal.map(k => ({ id: k.id, nama: k.nama, tampil: !!k.tampil, sendiri: !!k.sendiri })) });
  function hp(n, teks) {
    const jawab = o => rumah('hpJawab', n, JSON.stringify(o)), r = urai(teks, {}), beres = m => { if (cur === 'ortu' && $('hps') && m) $('hps').textContent = m; jawab(Object.assign({ ok: true, pesan: m || '' }, hpIsi())); };
    if (!hpKey) return jawab({ salah: 'Buka lagi menu Atur lewat HP di TV.' });
    if (r.aksi === 'masuk') { const c = periksa(String(r.pin || '')); return c.ok ? jawab(Object.assign({ ok: true, token: hpKey }, hpIsi())) : jawab({ salah: pesanPin(c) }); }
    if (r.token !== hpKey) return jawab({ salah: 'Masukkan PIN lagi.', masuk: true });
    const kata = t => String(t || '').split(/[,\n]/).map(x => x.trim().slice(0, 40)).filter(Boolean).slice(0, 200);
    switch (r.aksi) {
      case 'isi': return beres();
      case 'tambah': return tambah(r.url, r.kat).then(beres, e => jawab({ salah: e.message }));
      case 'tampil': { const k = kanalId(r.id); if (k) { k.tampil = !!r.on; pil = {}; simpanS(); if (k.tampil && k.id !== 'pilihan') sumber.muat(k.id).then(x => terima(k, x)); } return beres(); }
      case 'hapus': buangKanal(r.id); return beres('Kanal dihapus.');
      case 'anak': S.nama = String(r.nama || '').trim().slice(0, 20); S.pesan = String(r.pesan || '').trim().slice(0, 120); simpanS(); return beres('Pesan disimpan.');
      case 'kata': S.kata = kata(r.kata); pil = {}; simpanS(); return beres('Kata terlarang disimpan.');
      case 'kunci': { const k = String(r.kunci || '').trim(); if (!k) { S.kunci = ''; simpanS(); return beres('Kunci API dilepas.'); } if (!/^[\w-]{30,60}$/.test(k)) return jawab({ salah: 'Bentuk kuncinya tidak sesuai. Salin utuh dari Google Cloud.' }); return sumber.cekKunci(k).then(b => { if (!b) return jawab({ salah: 'YouTube menolak kunci ini. Pastikan YouTube Data API v3 sudah diaktifkan.' }); S.kunci = k; simpanS(); muatSemua(true); beres('Kunci API berfungsi. Saringan durasi dan tanda anak sekarang aktif.'); }); }
      case 'cadang': { const c = Object.assign({}, S); delete c.kunci; return jawab({ ok: true, berkas: { aplikasi: 'metube-kids', versi: 1, setelan: c } }); }
      case 'pulih': { const b = r.berkas, d = I.setelanAwal(); if (!b || b.aplikasi !== 'metube-kids' || !b.setelan || !Array.isArray(b.setelan.kanal)) return jawab({ salah: 'Itu bukan berkas cadangan aplikasi ini.' }); const z = b.setelan; Object.keys(d).forEach(n => { if (n !== 'kunci' && typeof z[n] === typeof d[n] && Array.isArray(z[n]) === Array.isArray(d[n])) d[n] = z[n]; }); d.kunci = S.kunci; d.siap = d.setuju = true; d.kanal = I.lengkapi(d.kanal, d.usia).filter(k => k && /^(UC[\w-]{22}|[\w-]{12,64}|pilihan)$/.test(k.id) && I.KATEGORI[k.kat]).map(k => ({ id: k.id, nama: String(k.nama).slice(0, 90), kat: k.kat, tampil: !!k.tampil, sendiri: !!k.sendiri, asli: k.asli })); d.video = (Array.isArray(z.video) ? z.video : []).filter(v => v && /^[\w-]{11}$/.test(v.id)); S = d; pil = {}; simpanS(); muatSemua(); return beres('Pengaturan dipulihkan.'); }
      default: return jawab({ salah: 'Perintah tidak dikenal.' });
    }
  }

  // ---- Semua tombol ----
  function aksi(e) {
    const f = e.getAttribute('data-f'), a = e.getAttribute('data-a'); if (cur === 'beranda') ingat = [f, e.getAttribute('data-q'), a];
    switch (f) {
      case 'v': return mainkan(antre[e.getAttribute('data-q')], +a, { kanal: 'kanal', cari: 'cari' }[e.getAttribute('data-q')] || 'beranda');
      case 'k': return kanal(kanalId(a)); case 'acak': return putarAcak(); case 'balik': return beranda(); case 'cari': return cari(); case 'ulang': muatSemua(true); return beranda(true);
      case 'ch': ck = ketik(ck, a, 30); return hasilCari(); case 'b': return tekanBilah(a); case 'd': return angka(a);
      case 'pinortu': return pinOrtu(); case 'sudah': return keluarPutar(); case 'lagi': hitung = S.urut; return mulaiVideo(qi + 1);
      case 'setuju': S.setuju = true; simpanS(); return awal(); case 'usia': return pilihUsia(+a); case 'keluar': return rumah('keluar');
      case 'tab': return ortu(a); case 'set': return setel(a); case 'tutuport': return tutupOrtu();
      case 'kt': { const k = kanalId(a); k.tampil = !k.tampil; pil = {}; simpanS(); if (k.tampil && k.id !== 'pilihan') sumber.muat(k.id).then(r => { terima(k, r); if (cur === 'ortu' && tab === 'kanal' && fok) ortu('kanal', [fok.getAttribute('data-f'), fok.getAttribute('data-a')]); }); return ortu('kanal', [f, a]); }
      case 'sah': { const k = kanalId(a); k.asli = k.tanya; delete k.tanya; simpanS(); return ortu('kanal'); }
      case 'hapus': buangKanal(a); return ortu(tab); case 'tambah': waktu(); I.tambahWaktu(W, S, +a, kini()); simpanW(); sadar = false; langit(); kabar('Ditambah ' + a + ' menit.'); return ortu('waktu', [f, a]);
      case 'izin': S.izin[a] = 1; simpanS(); return ortu('saring'); case 'kembali': delete S.blokir[a]; simpanS(); return ortu('saring');
      case 'tutupv': { const x = R.isi.find(v => v.id === a); sembunyikan({ v: x, k: { id: x.kanal } }); return ortu('lapor'); }
      case 'gantipin': return buatPin(() => { ortu('lain'); kabar('PIN baru tersimpan.'); }, () => ortu('lain')); case 'segar': kabar('Memperbarui daftar video...'); return muatSemua(true).then(() => kabar('Daftar video sudah terbaru.'));
      case 'ketikk': th = ''; return ortu('ketik', ['th', 'a']); case 'th': th = ketik(th, a, 30).trim(); $('ktt').textContent = '@' + th; return;
      case 'thc': if (sibuk) return; if (th.length < 3) { $('thp').textContent = 'Ketik minimal 3 huruf.'; return; } sibuk = true; $('thp').textContent = 'Memeriksa kanal...'; return tambah('@' + th).then(m => m, x => x.message).then(m => { sibuk = false; if ($('thp')) $('thp').textContent = m; });
    }
  }
  function tutupOrtu() { hpMati(); masuk = false; tab = 'kanal'; ingat = null; siapkanPilihan(); beranda(); if (!pilihanSah().length) muatSemua(); }
  function kembali() {
    if (cur === 'putar') return tombolPutar('kembali'); if (cur === 'pin') return buang();
    if (cur === 'ortu') return tab === 'ketik' ? ortu('kanal') : tutupOrtu(); if (cur === 'awal') return rumah('keluar');
    if (cur === 'pesan') return $('psi').querySelector('[data-f=sudah]') ? keluarPutar() : $('psi').querySelector('[data-f=balik]') ? beranda() : tanyaKeluar();
    if (cur === 'beranda') return tanyaKeluar(); beranda();
  }
  function tanyaKeluar() { langit(); pesan('Tutup ' + NAMA + '?', 'Sampai jumpa lagi, ya.', tbl('balik', 'Tidak jadi', null, 'u') + tbl('keluar', 'Tutup')); }
  let ulangT = 0;
  function tombol(k, turun, ulang) {
    if (k === 'ok') {
      if (turun) { if (ulang) return; if (cur === 'putar') return tombolPutar('ok'); if (fok && fok.getAttribute('data-f') === 'v') return tahan(fok); thJadi = true; if (fok) aksi(fok); }
      else { const e = lepasTahan(); if (e && !thJadi && e === fok) aksi(e); thJadi = false; } return;
    }
    if (!turun) return; disentuh = true; if (k === 'kembali') { if (!ulang) kembali(); return; } if (cur === 'putar') return tombolPutar(k);
    if (/^\d$/.test(k)) { if (cur === 'pin') angka(k); else if (cur === 'cari') { ck = ketik(ck, k, 30); hasilCari(); } return; }
    if (/^(atas|bawah|kiri|kanan)$/.test(k)) { lepasTahan(); const t = kini(); if (ulang && t - ulangT < 70) return; const cepat = ulang || t - ulangT < 300; ulangT = t; pindah(k, cepat); } // Tekanan beruntun digulir seketika, supaya fokus tidak mendahului layar.
  }

  // ---- Sentuhan (HP dan tablet) ----
  function ukur() { document.documentElement.style.fontSize = Math.max(5, Math.min(innerWidth / 128, innerHeight / 72)) + 'px'; }
  const cariF = t => t && t.closest ? t.closest('[data-f]') : null; let sx = 0, sy = 0, sTahan = false;
  document.addEventListener('touchstart', e => { sTahan = false; const t = cariF(e.target); sx = e.touches[0].clientX; sy = e.touches[0].clientY; if (t && t.getAttribute('data-f') === 'v') tahan(t); }, { passive: true });
  document.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientX - sx) + Math.abs(e.touches[0].clientY - sy) > 12) lepasTahan(); }, { passive: true });
  document.addEventListener('touchend', () => { sTahan = thJadi; lepasTahan(); }, { passive: true });
  document.addEventListener('click', e => {
    if (sTahan) { sTahan = false; thJadi = false; return; } const t = cariF(e.target);
    if (cur === 'putar') { if (t) return aksi(t); if (e.target.closest('#grs')) { const r = $('grs').getBoundingClientRect(); return geserWaktu((e.clientX - r.left) / r.width * panjang()); } if (main && !e.target.closest('#bil')) { bilah(!bl); if (bl) nantiTutup(); } return; }
    if (t) { fokus(t); aksi(t); }
  });
  document.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => { ukur(); if (fok) fokus(fok); });
  ukur(); beranda(); if (S.siap) muatSemua();
  setInterval(() => { if (cur === 'beranda') { langit(); const s = I.sisa(W, S, kini()); $('ssa').textContent = s === Infinity ? '' : 'Sisa ' + menit(s); if (I.status(W, S, kini()) !== 'boleh') terhalang(); } else if (cur === 'pesan' && !$('psi').querySelector('[data-f=sudah],[data-f=balik],#jds') && I.status(W, S, kini()) === 'boleh') beranda(); }, 20000);
  // Daftar video diperiksa ulang sepanjang aplikasi hidup, jadi tidak basi walau TV tidak pernah dimatikan.
  setInterval(() => { if (S.siap && cur === 'beranda' && !memuat) muatSemua(); }, 30 * 60000);
  return { tombol, hasil, hp, jeda: () => { lepasTahan(); if (cur === 'putar') keluarPutar(); else if (cur === 'ortu' || cur === 'pin') { if (S.siap) tutupOrtu(); } }, lanjut: () => { if (cur === 'beranda' && !memuat) muatSemua(); } };
})();
