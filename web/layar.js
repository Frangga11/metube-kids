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
  const aktif = () => S.kanal.filter(k => k.tampil && !k.tanya && !k.coba);
  const kanalId = id => S.kanal.find(k => k.id === id);
  function terima(k, r) {
    isiK[k.id] = r.isi; k.basi = !!r.basi;
    // Nama kanal yang mendadak berubah bisa berarti kanalnya diretas atau dijual. Ditahan sampai orang tua memeriksa.
    if (r.nama && k.asli && r.nama !== k.asli && k.tanya !== r.nama) { k.tanya = r.nama; simpanS(); }
    else if (r.nama && !k.asli) { k.asli = r.nama; simpanS(); }
  }
  let memuat = 0;
  function muatSemua(paksa) {
    muatLogo(); const a = S.kanal.filter(k => (k.tampil || k.coba) && k.id !== 'pilihan'); let i = 0; const ini = ++memuat;
    const satu = () => { if (i >= a.length || ini !== memuat) return Promise.resolve(); const k = a[i++]; return sumber.muat(k.id, paksa).then(r => { terima(k, r); if (!logoK(k.id) && r.isi[0]) [].forEach.call(document.querySelectorAll('.lg[data-l="' + k.id + '"]'), e => { if (!e.querySelector('img')) e.insertAdjacentHTML('beforeend', img(gbr(r.isi[0].id))); }); return satu(); }); };
    return Promise.all([satu(), satu(), satu()]).then(() => { if (ini !== memuat) return; ini === memuat && (memuat = 0); siapkanPilihan(); if (cur === 'beranda') beranda(true); if (a.length && a.every(k => k.basi) && /^(beranda|ortu)$/.test(cur)) kabar('Daftar video belum bisa diperbarui. Periksa internet TV.'); });
  }

  // ---- Logo kanal ----
  let logo = urai(baca('logo'), {}), logoJalan = false;
  const logoK = id => (logo[id] || {}).u || '';
  function pasangLogo(id) { [].forEach.call(document.querySelectorAll('.lg[data-l="' + id + '"]'), e => { const i = e.querySelector('img'); if (i) i.parentNode.removeChild(i); e.insertAdjacentHTML('beforeend', img(logoK(id))); }); }
  /* Diambil sekali, lalu disimpan 25 hari. Dengan kunci API, semua logo datang dalam satu permintaan. */
  function muatLogo() {
    if (logoJalan) return; const a = S.kanal.map(k => k.id).filter(id => id.indexOf('UC') === 0 && !(logo[id] && kini() - logo[id].t < (logo[id].u ? 25 * 864e5 : 6 * 36e5))); if (!a.length) return; logoJalan = true;
    const simpan = (id, u) => { logo[id] = { u: u || logoK(id), t: kini() }; tulis('logo', JSON.stringify(logo)); if (u) pasangLogo(id); };
    const satu = () => { if (!a.length) return Promise.resolve(); const id = a.shift(); return new Promise((ya, tidak) => { const n = 'a' + ++nomor; nanti[n] = [ya, tidak]; rumah('logo', n, id); }).then(u => simpan(id, u), () => simpan(id, '')).then(satu); };
    const banyak = S.kunci ? sumber.logo(a.slice(0, 50)).then(m => { for (const id in m) { simpan(id, m[id]); a.splice(a.indexOf(id), 1); } }, () => 0) : Promise.resolve();
    banyak.then(() => Promise.all([satu(), satu(), satu()])).then(() => logoJalan = false);
  }
  function gbrLogo(k) { const u = logoK(k.id) || (isi(k)[0] ? gbr(isi(k)[0].id) : ''); return '<span class="lg" data-l="' + esc(k.id) + '">' + (k.ik ? IK[k.ik] : esc(k.nama.charAt(0))) + (u && !k.ik ? img(u) : '') + '</span>'; }
  const judulK = n => '<b><i>' + esc(n) + '</i></b>';
  const warnaK = i => ' c' + (i + Math.floor(i / 6) * 2) % 6;
  const kartuPilih = (k, i) => '<div class="kc' + warnaK(i) + (k.tampil ? '' : ' mt') + '" data-f="kt" data-a="' + esc(k.id) + '">' + gbrLogo(k) + judulK(k.nama) + '<span class="tnd">' + IK.cek + '</span></div>';

  // ---- Pindah layar dan fokus ----
  let cur = '', fok = null;
  const semua = () => [].filter.call($(cur).querySelectorAll('[data-f]'), e => e.offsetWidth);
  function layar(n) { if (cur && cur !== n) $(cur).classList.remove('on'); if (fok) fok.classList.remove('f'); if (n === 'pesan') $('tst').classList.remove('on'); cur = n; document.body.setAttribute('data-l', n); $(n).classList.add('on'); fok = null; lepasTahan(); }
  function gulir(w, x, y, halus) { try { w.scrollTo({ left: x, top: y, behavior: halus && S.gerak ? 'smooth' : 'auto' }); } catch (e) { w.scrollLeft = x; w.scrollTop = y; } }
  function fokus(e, halus) {
    if (fok) fok.classList.remove('f'); fok = e || null; if (!e) return; e.classList.add('f');
    const r = e.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const g = e.closest('.geser'), u = e.closest('.gulung');
    if (g) { const b = g.getBoundingClientRect(), m = 6 * rem; let x = g.scrollLeft; if (r.left < b.left + m) x += r.left - b.left - m; else if (r.right > b.right - m) x += r.right - b.right + m; if (Math.abs(x - g.scrollLeft) > 1) gulir(g, x, 0, halus); }
    if (u) { const b = u.getBoundingClientRect(), m = 3.2 * rem, pr = g ? g.parentNode.getBoundingClientRect() : r; let y = u.scrollTop; if (pr.top < b.top + m) y += pr.top - b.top - m; else if (pr.bottom > b.bottom - 2 * rem) y += pr.bottom - b.bottom + 2 * rem; if (cur === 'beranda' && r.bottom - b.top + u.scrollTop <= b.height) y = 0; if (e === u.querySelector('[data-f]')) y = 0; if (Math.abs(y - u.scrollTop) > 1) gulir(u, 0, Math.max(0, y), halus); }
  }
  const panel = e => e.closest('#mn,#is,#lbr,#ckb,#chs,.geser') || document.body;
  function pindah(a, ulang) {
    const L = cur === 'ortu' ? semua().filter(e => !fok || panel(e) === panel(fok)) : semua(); if (!L.length) return; if (!fok || L.indexOf(fok) < 0) return fokus(L[0]);
    const f = fok.getBoundingClientRect(), fx = (f.left + f.right) / 2, fy = (f.top + f.bottom) / 2, p = panel(fok), dtr = a === 'kiri' || a === 'kanan';
    let best = null, nl = 1e9;
    L.forEach(e => {
      if (e === fok) return; const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, sama = panel(e) === p; let s;
      if (dtr) {
        const d = a === 'kiri' ? fx - x : x - fx; if (d < 4) return;
        const tumpuk = Math.min(f.bottom, r.bottom) - Math.max(f.top, r.top) > 4;
        if (!tumpuk && (sama || cur !== 'cari')) return; if (!tumpuk && p.classList.contains('geser')) return;
        s = d + Math.abs(y - fy) * (sama ? 2 : .6) + (sama ? 0 : 5000);
      } else {
        const d = a === 'atas' ? f.top - r.bottom : r.top - f.bottom; if (d < -Math.min(f.height, r.height) * .35) return;
        if (!sama && cur === 'cari' && (p.id === 'chs' || panel(e).id === 'chs')) return;
        s = Math.max(0, d) * 6 + Math.abs(x - fx);
      }
      if (s < nl) { nl = s; best = e; }
    });
    if (best) fokus(best, !ulang); return !!best;
  }
  /* Menu kiri langsung mengganti halaman saat dilewati. Kanan masuk ke halaman, kiri kembali ke menu. */
  function pindahOrtu(a, ulang) {
    const di = fok ? panel(fok).id : '';
    if (di === 'lbr') { if (a === 'kiri') tutupLembar(); else if (a !== 'kanan') pindah(a, ulang); return; }
    if (di === 'mn') { if (a === 'kanan') { const e = $('is').querySelector('[data-f]'); if (e) fokus(e); return; } if (a === 'kiri') return; pindah(a, ulang); const t = fok.getAttribute('data-f') === 'tab' && fok.getAttribute('data-a'); if (t && t !== tab) ortu(t); return; }
    if (!pindah(a, ulang) && a === 'kiri') fokus($('mn').querySelector('.pl'));
  }
  function tutupLembar() { $('lbr').classList.remove('on'); fokus(cariE(asalL) || $('mn').querySelector('.pl')); }
  let tT = 0;
  function kabar(t) { $('tst').firstChild.textContent = t; $('tst').classList.add('on'); clearTimeout(tT); tT = setTimeout(() => $('tst').classList.remove('on'), 4200); }

  // ---- Langit ----
  function langit() {
    waktu(); const p = I.status(W, S, kini()) === 'boleh' || I.status(W, S, kini()) === 'jeda' ? I.matahari(W, S, kini()) : 0;
    document.body.setAttribute('data-w', p > .5 ? 0 : p > .22 ? 1 : p > 0 ? 2 : 3); document.body.setAttribute('data-t', S.tema || 0); document.body.classList.toggle('diam', !S.gerak);
    $('jlr').querySelector('i').style.width = 'calc((100% - 14.6rem) * ' + (1 - p) + ')'; $('rkt').firstChild.style.left = 'calc((100% - 7rem) * ' + (1 - p) + ')'; $('mth').style.transform = 'translateY(' + (p > 0 ? 9.2 + (1 - p) * 6 : 23) + 'rem)'; return p;
  }

  // Cerita penanda waktu mengikuti pemandangan: roket pulang ke rumah, atau matahari terbenam.
  const KISAH = [{ hampir: 'Roket hampir sampai di rumah. Sisa 5 menit lagi.', tamat: 'Roket sudah sampai di rumah. Tamatkan video ini, lalu selesai ya.', habis: 'Roket sudah sampai di rumah.', tidur: 'Roketnya sudah parkir dan tidur.' }, { hampir: 'Matahari hampir terbenam. Sisa 5 menit lagi.', tamat: 'Matahari sudah terbenam. Tamatkan video ini, lalu selesai ya.', habis: 'Matahari sudah terbenam.', tidur: 'Mataharinya sudah tidur.' }];
  const kisah = () => KISAH[S.tema ? 1 : 0];

  // ---- Ubin video dan kanal ----
  const gbr = id => 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
  const img = u => '<img alt="" loading="lazy" src="' + esc(u) + '" onerror="this.parentNode.removeChild(this)">';
  let antre = {};
  function ubin(q, nama) {
    antre[nama] = q;
    return q.map((x, i) => { const l = (R.pos || {})[x.v.id]; return '<div class="v" data-f="v" data-q="' + nama + '" data-a="' + i + '"><span class="bk">' + img(gbr(x.v.id)) + (l && x.v.dur ? '<span class="sd" style="width:' + Math.min(100, 100 * l / x.v.dur) + '%"></span>' : '') + '</span><span class="nm">' + esc(x.v.judul) + '</span></div>'; }).join('');
  }
  // ---- Beranda ----
  let pil = urai(baca('pil'), {}), ingat = null;
  function siapkanPilihan() {
    const h = I.hariKe(kini(), W.hari); if (pil.hari === h && pilihanSah().length >= 4) return;
    const sudah = {}; (R.isi || []).forEach(x => sudah[x.id] = 1);
    const a = I.pilihan(aktif(), lolos, h + S.kanal.length, 12, sudah); if (!a.length) return;
    pil = { hari: h, isi: a.map(x => [x.v.id, x.k.id]) }; tulis('pil', JSON.stringify(pil));
  }
  const cocok = (id, kid) => { const k = kanalId(kid); if (!k || !k.tampil || k.tanya || k.coba) return null; const v = isi(k).find(x => x.id === id); return v && I.nilai(v, k, S, kini()).ok ? { v: v, k: k } : null; };
  const pilihanSah = () => (pil.isi || []).map(x => cocok(x[0], x[1])).filter(Boolean);
  function salam() { const j = new Date().getHours(); return 'Selamat ' + (j < 4 ? 'malam' : j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam') + (S.nama ? ', ' + S.nama : ''); }
  /* Beranda hanya berisi kanal. Anak memilih mau menonton siapa dulu, baru memilih videonya. */
  const kejutan = () => ({ id: '*pil', nama: 'Kejutan hari ini', ik: 'kado', q: pilihanSah }), kesukaan = () => ({ id: '*suka', nama: 'Kesukaanku', ik: 'sukaan', q: () => Object.keys(R.suka || {}).reverse().map(id => cocok(id, R.suka[id])).filter(Boolean) });
  let isiB = '';
  function beranda(tetap) {
    if (!S.siap) return awal(); hentikan(); if (terhalang()) return;
    langit(); $('slm').textContent = 'Mau nonton apa hari ini?'; $('psn').textContent = S.pesan || salam() + '. Pilih dulu kanalnya, ya.'; const s = I.sisa(W, S, kini()); $('ssa').textContent = s === Infinity ? '' : 'Sisa ' + menit(s);
    const K = aktif(), L = K.concat(kesukaan().q().length ? kesukaan() : [], pilihanSah().length >= 4 ? kejutan() : []);
    const h = K.length ? '<div class="kks">' + L.map((k, i) => '<div class="kc' + warnaK(i) + (k.ik ? ' sp' : '') + '" data-f="k" data-a="' + esc(k.id) + '">' + gbrLogo(k) + judulK(k.nama) + '</div>').join('') + '</div>' : '<p class="ksg">Belum ada kanal yang dipilih. Minta Ayah atau Bunda memilihnya dulu.<br><br>' + tbl('pinortu', 'Ayah Bunda', null, 'u') + '</p>';
    if (tetap && cur === 'beranda' && h === isiB) return; const lama = tetap && cur === 'beranda' && fok ? [fok.getAttribute('data-f'), fok.getAttribute('data-a')] : ingat; isiB = h; $('bwh').innerHTML = h;
    if (cur !== 'beranda') layar('beranda'); fokus((lama && semua().find(e => e.getAttribute('data-f') === lama[0] && e.getAttribute('data-a') === lama[1])) || $('bwh').querySelector('[data-f]') || semua()[0]);
  }

  // ---- Isi kanal ----
  let kn = null;
  function kanal(k, id) {
    kn = k; const q = k.q ? k.q() : lolos(k).map(v => ({ v: v, k: k })); if (k.q && !q.length) return beranda(); $('kjd').textContent = k.nama; $('klg').innerHTML = gbrLogo(k);
    $('kis').innerHTML = q.length ? ubin(q, 'kanal') : '<p>' + (memuat ? 'Sebentar ya, videonya sedang disiapkan...' : k.basi || !isi(k).length ? 'Daftar video belum bisa diambil. Periksa internet TV, lalu coba lagi.' : 'Semua video di sini sedang ditahan saringan. Ayah Bunda bisa memeriksanya di menu Saringan.') + '</p>';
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
  function mainkan(a, i, dari) { if (dari !== 'ortu') { uji = false; if (terhalang()) return; } q = a; asal = dari; hitung = 1; gagalN = 0; tamatS = 0; mulaiVideo(i); }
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
  function simpanPos() { const x = q[qi]; if (!x || !pm || uji) return; const t = kini1(), d = panjang(); R.pos = R.pos || {}; if (t > 15 && (!d || t < d - 20)) R.pos[x.v.id] = Math.floor(t); else delete R.pos[x.v.id]; const a = Object.keys(R.pos); if (a.length > 200) delete R.pos[a[0]]; simpanR(); }
  function tiap() {
    if (cur !== 'putar') return; if (!main && kini() - mulaiT > 25000) return galat('Video belum bisa diputar', 'Periksa internet TV, lalu coba lagi.');
    if (bl) garis(); if (!berjalan()) return;
    // Penjaga: bila yang berputar bukan video pilihan kita (mis. saran YouTube tersentuh), langsung dihentikan.
    try { const d = pm.getVideoData(); if (main && d && d.video_id && d.video_id !== q[qi].v.id && kini() - mulaiT > 6000) { kabar('Kembali ke pilihan Ayah Bunda.'); return keluarPutar(); } } catch (e) { }
    if (uji) return; waktu(); I.pakai(W, 1); const x = q[qi]; if (++posT % 5 === 0) { simpanW(); I.catat(R, W.hari, x.v, x.k, 5, kini()); simpanPos(); langit(); }
    const st = I.status(W, S, kini()), s = I.sisa(W, S, kini());
    if (st === 'habis' || st === 'tidur' || st === 'sore') { if (S.tamat && tamatS < 300) { if (!tamatS++) { bilah(true); nantiTutup(8000); kabar(kisah().tamat); } } else { simpanPos(); terhalang(); } }
    else if (s <= 300 && !sadar) { sadar = true; bilah(true); nantiTutup(8000); kabar(kisah().hampir); } else if (s > 300) sadar = false;
  }
  function selesai() {
    if (uji) return qi + 1 < q.length ? mulaiVideo(qi + 1) : keluarPutar();
    simpanPos(); simpanW(); const st = I.status(W, S, kini()); if (st === 'habis' || st === 'tidur' || st === 'sore') { terhalang(); return; }
    if (I.perluJeda(W, S)) { I.mulaiJeda(W, kini()); simpanW(); terhalang(); return; }
    if (qi + 1 >= q.length) return keluarPutar();
    if (S.urut && hitung >= S.urut) return lanjutkah(); hitung++; mulaiVideo(qi + 1);
  }
  function hentikan() { clearInterval(detak); clearTimeout(hudT); clearTimeout(tujuT); if (pm) { try { pm.destroy(); } catch (e) { } pm = null; } $('bks').innerHTML = ''; bl = false; $('putar').classList.remove('bl'); rumah('layar', 0); }
  function keluarPutar() { if (cur === 'putar' && pm) simpanPos(); const x = q[qi]; hentikan(); if (asal === 'ortu') { uji = false; const u = ujiAsal || ['ringkas']; ortu(u[0], u[1]); if (u[1] && /^k[tr]$/.test(u[1][0])) lembarKanal(u[1][1]); return; } if (asal === 'kanal' && kn) kanal(kn, x && x.v.id); else if (asal === 'cari') cari({ i: qi }); else beranda(); }

  let bf = 'main';
  function bilah(on) { if (on === bl) { if (on) gbrBilah(); return; } bl = on; $('putar').classList.toggle('bl', on); clearTimeout(hudT); if (on) { bf = 'main'; gbrBilah(); garis(); } }
  function nantiTutup(ms) { clearTimeout(hudT); hudT = setTimeout(() => { if (berjalan()) bilah(false); }, ms || 5000); }
  function garis() { const d = panjang(), t = tuju >= 0 ? tuju : kini1(), p = d ? Math.min(100, 100 * t / d) : 0; $('grs').children[0].style.width = p + '%'; $('grs').children[1].style.left = p + '%'; $('bwk').textContent = d ? durasi(t) + ' dari ' + durasi(d) : ''; }
  const TB = [['mundur', 'Sebelumnya', IK.mundur], ['main', 'Putar', ''], ['maju', 'Berikutnya', IK.maju], ['cc', 'Subtitle', IK.cc], ['suka', 'Suka', IK.suka], ['tutup', 'Tidak cocok', '']];
  function gbrBilah() {
    if (!bl) return; $('bjd').textContent = q[qi].v.judul; const j = berjalan();
    $('btb').innerHTML = TB.map(x => '<span class="t' + (x[0] === 'cc' && S.cc ? ' hi' : '') + (x[0] === 'main' ? ' u' : '') + (x[0] === bf ? ' f' : '') + '" data-f="b" data-a="' + x[0] + '" aria-label="' + x[1] + '">' + (x[0] === 'main' ? j ? IK.jeda : IK.putar : x[0] === 'suka' && (R.suka || {})[q[qi].v.id] ? IK.sukaan : x[2] || x[1]) + '</span>').join('');
  }
  function jeda() { berjalan() ? pm.pauseVideo() : pm.playVideo(); setTimeout(gbrBilah, 250); }
  function geserWaktu(t) { const d = panjang(); if (!d) return; tuju = Math.max(0, Math.min(d - 2, t)); bilah(true); garis(); nantiTutup(); clearTimeout(tujuT); tujuT = setTimeout(() => { try { pm.seekTo(tuju, true); } catch (e) { } setTimeout(() => tuju = -1, 600); }, 220); }
  function tekanBilah(a) {
    bf = a; if (a === 'main') jeda();
    else if (a === 'maju' || a === 'mundur') { const i = qi + (a === 'maju' ? 1 : -1); simpanPos(); if (i >= 0 && i < q.length) mulaiVideo(i); }
    else if (a === 'suka') { const x = q[qi]; R.suka = R.suka || {}; if (R.suka[x.v.id]) delete R.suka[x.v.id]; else R.suka[x.v.id] = x.k.id; simpanR(); kabar(R.suka[x.v.id] ? 'Masuk Kesukaanku.' : 'Dikeluarkan dari Kesukaanku.'); }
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
    if (st === 'tidur') pesan('Waktunya tidur', S.pesan ? esc(S.pesan) : kisah().tidur + ' Sampai besok, ya.', o);
    else if (st === 'sore') pesan('Istirahat dulu, ya', 'Sekarang waktunya magrib dan mengaji. Nanti kita menonton lagi.', o);
    else if (st === 'habis') pesan('Nontonnya selesai', kisah().habis + ' Sekarang waktunya bermain. Coba ini:', o, ajak());
    else { pesan('Istirahatkan mata dulu', '<span id="jds"></span>', o, ajak()); const f = () => { const d = Math.ceil((W.jeda - kini()) / 1000); if (cur !== 'pesan' || !$('jds')) return clearInterval(jdT); if (d <= 0 || d > 130) { clearInterval(jdT); W.jeda = 0; simpanW(); keluarPutar(); return; } $('jds').textContent = 'Lanjut lagi dalam ' + durasi(d) + '.'; }; f(); jdT = setInterval(f, 1000); }
    return true;
  }
  function lanjutkah() { hentikan(); langit(); const x = q[qi + 1]; pesan('Mau nonton lagi?', 'Berikutnya: ' + esc(x.v.judul), tbl('sudah', 'Sudah dulu', null, 'u') + tbl('lagi', 'Satu lagi')); }
  function galat(j, t) { hentikan(); langit(); pesan(j, t, tbl('sudah', 'Pilih yang lain', null, 'u')); }

  // ---- Menyembunyikan video ----
  function sembunyikan(x) { S.blokir[x.v.id] = { judul: x.v.judul, kanal: x.k.id, t: kini() }; delete S.izin[x.v.id]; simpanS(); kabar('Video disembunyikan. Ayah Bunda bisa mengembalikannya.'); }
  let thT = 0, thE = null, thJadi = false;
  function tahan(e) { lepasTahan(); thE = e; thJadi = false; if (e.getAttribute('data-f') === 'kt') { thT = setTimeout(() => { thE = null; thJadi = true; if (cur === 'ortu') { fokus(e); lembarKanal(e.getAttribute('data-a')); } }, 600); return; } thT = setTimeout(() => { if (!thE) return; const b = thE.querySelector('.bk'); b.insertAdjacentHTML('beforeend', '<span class="thn">Tahan untuk<br>menyembunyikan<i></i></span>'); thT = setTimeout(() => { const x = antre[thE.getAttribute('data-q')][+thE.getAttribute('data-a')]; const n = thE.nextElementSibling || thE.previousElementSibling; const e = thE; thE = null; thJadi = true; sembunyikan(x); if (cur === 'kanal') kanal(kn, n && antre.kanal[+n.getAttribute('data-a')].v.id); else if (cur === 'cari') hasilCari(), fokus(semua()[1]); else beranda(); }, 1000); }, 350); }
  function lepasTahan() { clearTimeout(thT); const e = thE; thE = null; if (e) { const x = e.querySelector('.thn'); if (x) x.parentNode.removeChild(x); } return e; }

  // ---- PIN ----
  let pb = '', pf = null, buang = null;
  const sidik = p => rumah('sidik', P.garam, p);
  function mintaPin(j, t, f, batal) { pb = ''; pf = f; buang = batal; $('pjd').textContent = j; $('pkt').textContent = t; $('pps').textContent = ''; titik(); $('ppd').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', '<'].map(d => '<span class="kk' + (d > '9' || d === '<' ? ' s' : '') + '" data-f="d" data-a="' + (d === '<' ? '&lt;' : d) + '">' + (d === 'x' ? 'Batal' : d === '<' ? 'Hapus' : d) + '</span>').join(''); layar('pin'); langit(); fokus(semua()[4]); }
  function titik() { $('ptk').innerHTML = [0, 1, 2, 3].map(i => '<i class="' + (i < pb.length ? 'p' : '') + '"></i>').join(''); }
  function angka(d) { if (d === 'x') return buang(); if (d === '<') pb = pb.slice(0, -1); else if (pb.length < 4) { pb += d; $('pps').textContent = ''; } titik(); if (pb.length === 4 && d !== '<') { const p = pb; setTimeout(() => { pb = ''; if (cur === 'pin') { titik(); pf(p); } }, 140); } }
  function periksa(p) { const r = I.cobaPin(P, !!P.sidik && !(P.kunci > kini()) && sidik(p) === P.sidik, kini()); simpanP(); return r; }
  const pesanPin = r => r.tunggu ? 'Terlalu banyak salah. Coba lagi dalam ' + (r.tunggu > 90 ? Math.ceil(r.tunggu / 60) + ' menit.' : r.tunggu + ' detik.') : 'PIN belum tepat. Sisa ' + r.sisa + ' kali coba.';
  function pinOrtu() { hentikan(); mintaPin('Khusus Ayah Bunda', 'Masukkan 4 angka PIN dengan remote.', p => { const r = periksa(p); if (r.ok) ortu('ringkas', I.status(W, S, kini()) === 'boleh' ? null : ['tambah', 15]); else $('pps').textContent = pesanPin(r); }, () => beranda()); }
  function buatPin(sesudah, batal) { mintaPin('Buat PIN Ayah Bunda', 'Pilih 4 angka yang tidak mudah ditebak anak.', a => mintaPin('Ulangi PIN', 'Masukkan 4 angka yang sama.', b => { if (a !== b) { buatPin(sesudah, batal); $('pps').textContent = 'Angkanya tidak sama. Ulangi dari awal.'; return; } const g = []; for (let i = 0; i < 4; i++) g.push(crypto.getRandomValues(new Uint32Array(1))[0].toString(36)); P = { garam: g.join('') }; P.sidik = sidik(a); simpanP(); sesudah(); }, batal), batal); }

  // ---- Pertama dibuka ----
  function awal(l) {
    hentikan(); l = l || (S.setuju ? P.sidik ? 2 : 1 : 0);
    if (l === 1) return buatPin(() => awal(2), () => awal(S.setuju ? 0.5 : 0));
    layar('awal');
    if (l < 1) $('aws').innerHTML = '<div class="lga">' + $('lgo').innerHTML + '</div><h1 class="jdl">Halo, Ayah Bunda</h1><p>' + NAMA + ' hanya memutar kanal yang Anda pilih. Tiga hal ini perlu Anda tahu sebelum mulai:</p><ul><li>' + IK.gembok + 'Semua pengaturan dan riwayat tersimpan di TV ini saja. Tidak ada akun, pelacak, atau iklan dari aplikasi ini.</li><li>' + IK.putar + 'Videonya diputar oleh YouTube. YouTube menerima data pemutaran dan masih bisa menampilkan iklan, sesuai ketentuannya di youtube.com/t/terms dan policies.google.com/privacy.</li><li>' + IK.mata + 'Saringan membantu, tetapi tidak sempurna. Sesekali tetaplah menonton bersama anak.</li></ul>' + tbl('setuju', 'Saya mengerti dan setuju', null, 'u') + ' &nbsp; ' + tbl('keluar', 'Keluar');
    else $('aws').innerHTML = '<h1 class="jdl">Berapa usia anak?</h1><p>Kanal dan batas waktunya langsung disiapkan. Semuanya bisa diubah nanti. Kalau anaknya lebih dari satu, pilih usia yang paling kecil.</p>' + I.USIA.map((u, i) => '<div class="us t" data-f="usia" data-a="' + i + '"><div class="jdl">' + u.nama + '</div>' + I.kanalAwal(i).filter(k => k.tampil).length + ' kanal langsung aktif<br>' + u.biasa + ' menit di hari biasa<br>' + u.libur + ' menit di akhir pekan</div>').join('');
    fokus(semua()[0]);
  }
  function pilihUsia(i) { S.usia = i; S.biasa = I.USIA[i].biasa; S.libur = I.USIA[i].libur; S.kanal = I.kanalAwal(i).concat(S.kanal.filter(k => k.sendiri)); simpanS(); pil = {}; muatLogo(); pilihKanal(); }
  const urutPilih = () => S.kanal.filter(k => !k.coba && !k.tanya).sort((a, b) => (b.tampil ? 1 : 0) - (a.tampil ? 1 : 0));
  function hitungPilih() { const n = aktif().length; if ($('plk')) $('plk').textContent = n + ' kanal dipilih. Tekan OK untuk mencentang.' + (n > 12 ? ' Sekitar 10 lebih mudah dijaga.' : ''); if ($('jkl')) $('jkl').textContent = n; }
  function pilihKanal() { $('plg').innerHTML = urutPilih().map(kartuPilih).join(''); layar('plh'); hitungPilih(); fokus($('plg').querySelector('.kc')); }

  // ---- Area Ayah Bunda ----
  // Pola remote yang sama di mana-mana: atas-bawah memilih, OK mengubah, Kembali mundur satu langkah.
  const TAB = [['ringkas', 'Ringkasan'], ['kanal', 'Kanal'], ['waktu', 'Waktu'], ['saring', 'Saringan'], ['lapor', 'Laporan'], ['hp', 'Atur lewat HP'], ['lain', 'Lainnya']];
  const JAM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map(j => ('0' + j).slice(-2) + '.00');
  const PIL = {
    biasa: ['Senin sampai Jumat', 'Batas nonton per hari', [[30, '30 menit'], [45, '45 menit'], [60, '1 jam'], [90, '1 jam 30 menit'], [120, '2 jam'], [0, 'Tanpa batas']]],
    libur: ['Sabtu dan Minggu', 'Batas nonton per hari', [[30, '30 menit'], [45, '45 menit'], [60, '1 jam'], [75, '1 jam 15 menit'], [90, '1 jam 30 menit'], [120, '2 jam'], [0, 'Tanpa batas']]],
    tidur: ['Jam tidur', 'Setelah jam ini anak tidak bisa menonton', [18, 19, 20, 21, 22].map(j => [j, 'Mulai ' + JAM[j]]).concat([[0, 'Tidak dipakai']])],
    bangun: ['Boleh menonton lagi', 'Di pagi hari', [5, 6, 7, 8, 9].map(j => [j, 'Mulai ' + JAM[j]])],
    sore: ['Jeda magrib', 'Aplikasi beristirahat untuk salat dan mengaji', [['', 'Tidak dipakai'], ['1730-1830', '17.30 sampai 18.30'], ['1800-1900', '18.00 sampai 19.00'], ['1800-1930', '18.00 sampai 19.30']]],
    jeda: ['Istirahat mata', 'Berhenti 2 menit setelah menonton terus', [[15, 'Setiap 15 menit'], [20, 'Setiap 20 menit'], [30, 'Setiap 30 menit'], [0, 'Tidak dipakai']]],
    urut: ['Putar berurutan', 'Setelah itu anak ditanya mau lagi atau cukup', [[1, '1 video'], [3, '3 video'], [5, '5 video'], [0, 'Terus menerus']]],
    tunggu: ['Tunda video baru', 'Video bermasalah biasanya sudah dilaporkan orang lain lebih dulu', [[0, 'Langsung tampil'], [2, 'Tunda 2 hari'], [7, 'Tunda 7 hari']]],
    maks: ['Durasi paling panjang', 'Bekerja setelah kunci API dipasang', [[20, '20 menit'], [45, '45 menit'], [90, '1 jam 30 menit'], [0, 'Bebas']]],
    usia: ['Usia anak', 'Menyusun ulang kanal aktif dan batas waktu', I.USIA.map((u, i) => [i, u.nama])],
    tema: ['Pemandangan', 'Latar untuk halaman anak', [[0, 'Luar angkasa'], [1, 'Kebun teh Gunung Dempo'], [2, 'Laut dan pulau kecil']]],
    vol: ['Suara aplikasi', 'Suara TV tetap bisa diatur dengan remote', [[40, '40'], [60, '60'], [80, '80'], [100, '100']]]
  };
  const YA = { tamat: ['Boleh menamatkan video', 'Paling lama 5 menit setelah waktunya habis'], promo: ['Tahan promosi dan trailer', 'Termasuk unboxing dan giveaway'], ketat: ['Kanal tambahan harus bertanda anak', 'Bekerja setelah kunci API dipasang'], gerak: ['Gambar bergerak', 'Matikan bila TV terasa berat'] };
  let tab = 'ringkas', th = '', sibuk = false, asalL = null, uji = false, ujiAsal = null;
  const perlu = () => I.tinjau(S.kanal, isi, S, kini());
  const cariE = f => f && semua().find(x => x.getAttribute('data-f') === f[0] && x.getAttribute('data-a') === (f[1] == null ? null : String(f[1])));
  /* f = [aksi, isi] untuk mengembalikan fokus, 'isi' untuk masuk ke halaman, kosong untuk tetap di menu kiri. */
  function ortu(t, f) {
    if (t !== 'hp' && tab === 'hp') hpMati(); const baru = t !== tab || cur !== 'ortu', y = $('is').scrollTop; tab = t; waktu(); langit(); $('lbr').classList.remove('on'); if (baru) $('tst').classList.remove('on');
    const n = perlu().length, rail = t === 'ketik' || t === 'jenis' ? 'kanal' : t;
    $('mn').innerHTML = '<div class="jdl">Ayah Bunda</div>' + TAB.map(x => '<div class="rl' + (x[0] === rail ? ' pl' : '') + '" data-f="tab" data-a="' + x[0] + '">' + IK[x[0]] + x[1] + (x[0] === 'kanal' && n ? '<em>' + n + '</em>' : '') + '</div>').join('') + '<div class="rl" data-f="tutuport">' + IK.keluar + 'Layar anak</div><div class="tps">OK untuk memilih<br>Kembali untuk mundur</div>';
    $('is').innerHTML = HAL[t](); if (cur !== 'ortu') layar('ortu'); $('is').scrollTop = baru ? 0 : y;
    fokus((f === 'isi' ? $('is').querySelector('[data-f]') : cariE(f)) || (f && f !== 'isi' && $('is').querySelector('[data-f]')) || $('mn').querySelector('.pl'));
  }
  const baris = (f, a, j, t, o, c, g) => '<div class="br ' + (c || '') + (t ? '' : ' st') + (g ? ' gb' : '') + '" data-f="' + f + '" data-a="' + esc(a) + '">' + (g ? '<span class="gbr">' + img(gbr(g)) + '</span>' : '') + '<div class="l">' + j + (t ? '<small>' + t + '</small>' : '') + '</div><div class="o">' + (o || '') + '</div></div>';
  const pil1 = n => { const p = PIL[n], v = p[2].find(x => x[0] === S[n]); return baris('pil', n, p[0], p[1], (v ? v[1] : esc(S[n])) + IK.panah); };
  const ya1 = n => baris('gt', n, YA[n][0], YA[n][1], '<span class="sk' + (S[n] ? ' on' : '') + '"></span>');
  const ditahan = () => { const t = kini(), a = []; S.kanal.filter(k => k.tampil).forEach(k => isi(k).forEach(v => { const h = I.nilai(v, k, S, t); if (!h.ok && !h.tetap && !S.blokir[v.id] && !/^Video baru/.test(h.alasan)) a.push({ v: v, k: k, a: h.alasan }); })); return a; };
  const namaK = id => esc((kanalId(id) || {}).nama || '');
  function minggu() { const H = R.hari || {}, a = []; for (let i = 6; i >= 0; i--) { const d = new Date(kini() - i * 864e5), h = H[I.hariKe(+d)] || { total: 0, kat: {} }; a.push({ n: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()], m: Math.round(h.total / 60), kat: h.kat }); } return a; }
  const batang = (a, tg, dasar) => { const mx = Math.max(30, Math.max.apply(0, a.map(x => x.m))); return a.map(x => { const g = Math.max(x.m ? .8 : .3, x.m / mx * tg); return '<div>' + (dasar ? '<b style="bottom:' + (dasar + g + .4) + 'rem">' + (x.m || '') + '</b>' : '') + '<i style="height:' + g + 'rem"></i><span>' + x.n + '</span></div>'; }).join(''); };
  /* Busur: letak titiknya menunjukkan sisa waktu hari ini. */
  function busur(p) { const s = Math.PI * p, x = 120 - 92 * Math.cos(Math.PI - s) * -1, y = 124 - 92 * Math.sin(s), t = p > 0 && p < 1 ? '<path d="M28 124A92 92 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="#FFC53D" stroke-width="13" stroke-linecap="round"/>' : p >= 1 ? '<path d="M28 124A92 92 0 0 1 212 124" fill="none" stroke="#FFC53D" stroke-width="13" stroke-linecap="round"/>' : ''; return '<svg class="bsv" viewBox="0 0 240 180"><path d="M28 124A92 92 0 0 1 212 124" fill="none" stroke="#0D1335" stroke-width="13" stroke-linecap="round"/>' + t + (p > 0 ? '<circle cx="' + (p >= 1 ? 212 : x).toFixed(1) + '" cy="' + (p >= 1 ? 124 : y).toFixed(1) + '" r="17" fill="#FFD25E" stroke="#232F6B" stroke-width="5"/>' : '') + '<path d="M0 180a190 190 0 0 1 240 0z" fill="#4CC3FF"/><path d="M52 154q26-16 54-6t44-8q20 0 34 12l-10 14q-40-8-60 0t-54 4z" fill="#8EE04E"/></svg>'; }
  const HAL = {
    ringkas: () => {
      const st = I.status(W, S, kini()), s = I.sisa(W, S, kini()), b = I.batas(S, kini()) + W.tambah, T = perlu(), a = (R.isi || [])[0], M = minggu();
      const K = { boleh: s === Infinity ? ['Tanpa batas', 'Hari ini terpakai ' + menit(W.pakai) + '.'] : ['Sisa ' + menit(s), 'Terpakai ' + menit(W.pakai) + ' dari ' + menit(b) + '. Anak bisa menonton sekarang.'], jeda: ['Sedang istirahat', 'Jeda mata 2 menit, lalu lanjut sendiri. Sisa hari ini ' + (s === Infinity ? 'tanpa batas' : menit(s)) + '.'], tidur: ['Jam tidur', 'Anak tidak bisa menonton sampai ' + JAM[S.bangun] + '. Perlu sebentar? Tekan tambah waktu.'], sore: ['Jeda magrib', 'Anak tidak bisa menonton sampai ' + (S.sore || '').slice(5, 7) + '.' + (S.sore || '').slice(7) + '.'], habis: [W.stop ? 'Diakhiri hari ini' : 'Waktu habis', 'Terpakai ' + menit(W.pakai) + '. Besok jatahnya kembali penuh.'] }[st];
      return '<h1 class="jdl">Ringkasan</h1><p class="kt0">' + (S.nama ? 'Kabar menonton ' + esc(S.nama) + ' hari ini.' : 'Kabar menonton anak hari ini.') + '</p><div class="kgr"><div class="ks bsr">' + busur(st === 'tidur' || st === 'habis' || st === 'sore' ? 0 : I.matahari(W, S, kini())) + '<div class="kt1"><div class="jdl">' + K[0] + '</div><p>' + K[1] + '</p></div></div>' +
        '<div class="ks tnj' + (T.length ? ' ada' : '') + '" data-f="tinjau"><div class="ank">' + T.length + '</div><b>' + (T.length ? 'kanal perlu ditinjau' : 'yang perlu ditinjau') + '</b><small>' + (T.length ? esc(T[0].k.nama) + ': ' + esc(T[0].sebab) : 'Semua kanal aktif baik-baik saja. ' + aktif().length + ' kanal tampil untuk anak.') + '</small></div></div>' +
        '<div class="ubs">' + [['tambah', 15, 'tambah', '15 menit', 'Tambah waktu'], ['tambah', 30, 'tambah', '30 menit', 'Tambah waktu'], st === 'boleh' || st === 'jeda' ? ['akhiri', '', 'stop', 'Akhiri', 'Cukup hari ini'] : ['tab', 'waktu', 'waktu', 'Atur jam', 'Batas dan tidur'], ['tab', 'hp', 'hp', 'Lewat HP', 'Tambah kanal']].map(x => '<div class="ub" data-f="' + x[0] + '" data-a="' + x[1] + '">' + IK[x[2]] + x[3] + '<small>' + x[4] + '</small></div>').join('') + '</div>' +
        '<div class="kgr"><div class="ks mg" data-f="tab" data-a="lapor"><b>7 hari terakhir</b><div class="bts">' + batang(M, 5.4) + '</div></div><div class="ks mg" data-f="' + (a ? 'vr' : 'tab') + '" data-a="' + (a ? a.id : 'lapor') + '"><b>Terakhir ditonton</b>' + (a ? '<span class="gbr">' + img(gbr(a.id)) + '</span><div class="jv">' + esc(a.judul) + '<small><br>' + namaK(a.kanal) + '</small></div>' : '<br><small style="font-size:2rem">Belum ada yang ditonton.</small>') + '</div></div>';
    },
    kanal: () => {
      const T = perlu();
      return '<h1 class="jdl">Kanal</h1><p class="kt0"><span id="jkl">' + aktif().length + '</span> kanal tampil untuk anak. OK untuk mencentang, tahan OK untuk melihat contoh, mengganti jenis, atau menghapus.</p>' +
        (T.length ? '<h2 style="margin-top:0">Perlu ditinjau</h2>' + T.map(x => baris('kr', x.k.id, esc(x.k.nama), esc(x.sebab), 'Tinjau' + IK.panah, '', (isi(x.k)[0] || {}).id)).join('') + '<h2>Semua kanal</h2>' : '') +
        '<div class="kks">' + urutPilih().map(kartuPilih).join('') + '</div><h2>Tambah kanal</h2>' + baris('tab', 'hp', 'Tambah lewat HP', 'Paling mudah: tempel tautan dari aplikasi YouTube', IK.panah) + baris('ketikk', '', 'Ketik nama kanal di TV', 'Bila Anda tahu nama @ kanalnya', IK.panah);
    },
    waktu: () => '<h1 class="jdl">Waktu</h1><p class="kt0">Hari ini terpakai ' + menit(W.pakai) + (I.sisa(W, S, kini()) === Infinity ? ', tanpa batas.' : ', sisa ' + menit(I.sisa(W, S, kini())) + '.') + '</p>' + ['biasa', 'libur'].map(pil1).join('') + '<h2>Jam istirahat</h2>' + ['tidur', 'bangun', 'sore'].map(pil1).join('') + '<h2>Saat menonton</h2>' + ['jeda', 'urut'].map(pil1).join('') + ya1('tamat'),
    saring: () => { const a = ditahan(), b = Object.keys(S.blokir).reverse(); return '<h1 class="jdl">Saringan</h1><p class="kt0">Bekerja sendiri pada setiap video. ' + (a.length ? a.length + ' video sedang ditahan.' : 'Belum ada video yang ditahan.') + '</p>' + ['tunggu', 'maks'].map(pil1).join('') + ['promo', 'ketat'].map(ya1).join('') + baris('tab', 'hp', 'Kata terlarang', I.SEMUA_KATA.length + ' kata bawaan, ' + S.kata.length + ' kata Anda. Diubah lewat HP', IK.panah) + baris('tab', 'hp', 'Kunci API YouTube', S.kunci ? 'Terpasang. Durasi dan tanda anak ikut diperiksa' : 'Belum terpasang. Opsional, dipasang lewat HP', IK.panah) +
      (a.length ? '<h2>Ditahan saringan</h2>' + a.slice(0, 30).map(x => baris('vt', x.v.id, esc(x.v.judul), esc(x.k.nama + ': ' + x.a), IK.panah, '', x.v.id)).join('') : '') + (b.length ? '<h2>Disembunyikan</h2>' + b.slice(0, 30).map(id => baris('vb', id, esc(S.blokir[id].judul), namaK(S.blokir[id].kanal), IK.panah, '', id)).join('') : ''); },
    lapor: () => {
      const M = minggu(), jml = M.reduce((n, x) => n + x.m, 0), kat = {}; let tk = 0; M.forEach(x => { for (const k in x.kat) { kat[k] = (kat[k] || 0) + x.kat[k]; tk += x.kat[k]; } }); const hr = M.filter(x => x.m).length;
      return '<h1 class="jdl">Laporan 7 hari</h1><p class="kt0">' + (jml ? 'Total ' + menit(jml * 60) + ', rata-rata ' + menit(jml * 60 / hr) + ' di hari menonton.' : 'Belum ada catatan minggu ini.') + ' Hanya tersimpan di TV ini.</p><div class="lap">' + batang(M, 12, 5) + '</div><p class="ktr">Angka dalam menit</p>' + (tk ? '<h2>Isi tontonannya</h2><div class="pit">' + Object.keys(kat).map(k => '<i style="width:' + 100 * kat[k] / tk + '%;background:' + I.KATEGORI[k].warna + '"></i>').join('') + '</div><p class="ktr">' + Object.keys(kat).map(k => '<span><i style="background:' + I.KATEGORI[k].warna + '"></i>' + I.KATEGORI[k].nama + ' ' + Math.round(100 * kat[k] / tk) + '%</span>').join('') + '</p>' : '') +
        '<h2>Terakhir ditonton</h2>' + ((R.isi || []).slice(0, 25).map(x => baris('vr', x.id, esc(x.judul), namaK(x.kanal) + ', ' + menit(x.detik) + ', ' + new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + (S.blokir[x.id] ? ', sudah disembunyikan' : ''), IK.panah, '', x.id)).join('') || '<p class="kt0">Belum ada yang ditonton.</p>');
    },
    hp: () => { const u = hpHidup(); if (!u) return '<h1 class="jdl">Atur lewat HP</h1><p class="kt0">TV belum tersambung ke Wi-Fi. Sambungkan dulu lewat setelan TV, lalu buka lagi halaman ini.</p>'; const c = qrcode(0, 'M'); c.addData(u); c.make(); return '<h1 class="jdl">Atur lewat HP</h1><p class="kt0" id="hps">Tambah kanal, tulis pesan untuk anak, atur kata terlarang, dan cadangkan pengaturan.</p><div id="qr">' + c.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div><ol class="lgk"><li>Pakai Wi-Fi yang sama dengan TV.</li><li>Arahkan kamera HP ke kode ini, atau ketik <b>' + esc(u.replace('http://', '')) + '</b> di browser.</li><li>Masukkan PIN Ayah Bunda.</li><li>Biarkan layar ini terbuka sampai selesai.</li></ol>'; },
    lain: () => '<h1 class="jdl">Lainnya</h1><p class="kt0">' + NAMA + ' versi ' + VERSI + '</p>' + ['usia', 'tema', 'vol'].map(pil1).join('') + ya1('gerak') + baris('gantipin', '', 'Ganti PIN', 'PIN lama langsung tidak berlaku', IK.panah) + baris('segar', '', 'Perbarui daftar video', 'Biasanya diperbarui sendiri setiap 6 jam', IK.panah) + baris('privasi', '', 'Privasi', 'Data apa yang disimpan dan dikirim', IK.panah) + baris('keluar', '', 'Tutup aplikasi', '', IK.panah),
    ketik: () => '<h1 class="jdl">Ketik nama kanal</h1><p class="kt0">Persis seperti nama @ di YouTube. Contoh: nussaofficial</p><div id="ktb"><div class="ktk" id="ktt">@' + esc(th) + '</div>' + huruf('th', ['_', '.', '-'].map(c => '<span class="kk" data-f="th" data-a="' + c + '">' + c + '</span>').join('') + '<span class="kk l" data-f="th" data-a="&lt;">Hapus</span><span class="kk x" data-f="thc">Periksa kanal</span>') + '</div><p id="thp"></p>'
  };
  // Lembar pilihan. i = [aksi, isi, judul, keterangan, terpilih, berbahaya]
  function lembar(j, t, L) { if (!$('lbr').classList.contains('on')) asalL = fok ? [fok.getAttribute('data-f'), fok.getAttribute('data-a')] : null; $('lbr').innerHTML = '<div class="dlm"><div class="jdl">' + j + '</div>' + (t ? '<p>' + t + '</p>' : '') + '<div class="pls">' + L.filter(Boolean).map(x => '<div class="lb' + (x[5] ? ' bhy' : '') + '" data-f="' + x[0] + '" data-a="' + esc(x[1]) + '">' + x[2] + (x[3] ? '<small>' + x[3] + '</small>' : '') + (x[4] ? IK.cek : '') + '</div>').join('') + '</div></div>'; $('lbr').classList.add('on'); fokus($('lbr').querySelector('.lb svg') ? $('lbr').querySelector('.lb svg').parentNode : $('lbr').querySelector('.lb')); }
  const buka1 = () => $('lbr').classList.contains('on');
  const usai = () => ortu(tab, asalL || 'isi');
  function lembarKanal(id) {
    const k = kanalId(id); if (!k) return; const c = I.contoh(lolos(k)), nm = esc(k.nama), lihat = c.length ? ['contoh', id, 'Tonton ' + c.length + ' contoh', 'Yang terbaru, tengah, dan terlama. Tidak mengurangi waktu anak'] : null, jenis = ['jenis', id, 'Jenis tontonan', (I.KATEGORI[k.kat] || {}).nama];
    if (k.tanya) return lembar(nm, 'Nama kanalnya di YouTube berubah dari "' + esc(k.asli) + '" menjadi "' + esc(k.tanya) + '". Bisa jadi hanya berganti nama, bisa juga berpindah pemilik. Tonton dulu sebelum mengizinkan.', [lihat, ['sah', id, 'Izinkan lagi', 'Kanalnya masih sama'], ['hapus', id, 'Matikan kanal', '', 0, 1]]);
    if (k.coba) return lembar(nm, esc(k.rapor || 'Kanal ini belum terlihat oleh anak.'), [lihat, ['lolos', id, 'Loloskan', 'Tampilkan untuk anak'], jenis, ['hapus', id, 'Buang', '', 0, 1]]);
    const u = (k.usia || '').split('').map(i => I.USIA[i].nama).join(', '), p = perlu().find(x => x.k === k);
    lembar(nm, p ? esc(p.sebab) + '.' : (k.tampil ? lolos(k).length + ' video tampil untuk anak.' : 'Kanal ini tidak tampil untuk anak.') + (u ? ' Cocok untuk ' + u + '.' : ''), [['kton', id, k.tampil ? 'Jangan tampilkan' : 'Tampilkan untuk anak'], p && ['abai', id, 'Sudah saya periksa', 'Tidak diingatkan selama 30 hari'], lihat, k.id !== 'pilihan' && jenis, k.sendiri && ['hapus', id, 'Hapus dari daftar', '', 0, 1]]);
  }
  const cariV = id => { for (const k of S.kanal) { const v = isi(k).find(x => x.id === id); if (v) return { v: v, k: k }; } const x = (R.isi || []).find(y => y.id === id); return x ? { v: { id: id, judul: x.judul }, k: kanalId(x.kanal) || { id: x.kanal, kat: 'belajar', nama: '' } } : S.blokir[id] ? { v: { id: id, judul: S.blokir[id].judul }, k: { id: S.blokir[id].kanal, kat: 'belajar', nama: '' } } : null; };
  /* Orang tua melihat contoh: tanpa memotong waktu anak dan tanpa masuk laporan. */
  function lihat(a) { ujiAsal = [tab, asalL]; uji = true; mainkan(a, 0, 'ortu'); }
  function setel(n, v) {
    S[n] = v; if (n === 'usia') { const on = I.kanalAwal(v); S.kanal.forEach(k => { const x = on.find(y => y.id === k.id); if (x) k.tampil = x.tampil; }); S.biasa = I.USIA[v].biasa; S.libur = I.USIA[v].libur; muatSemua(); }
    pil = {}; simpanS();
  }

  // ---- Menambah kanal, dipakai TV dan HP ----
  function tambah(teks, kat) {
    const t = I.uraiTautan(teks); if (t.salah) return Promise.reject(Error(t.salah));
    if (t.jenis === 'video') return sumber.video(t.id).then(v => { if (v.mati || v.dewasa) throw Error('Video ini tidak bisa diputar di aplikasi.'); S.video = (S.video || []).filter(x => x.id !== v.id); S.video.unshift(v); S.izin[v.id] = 1; delete S.blokir[v.id]; let k = kanalId('pilihan'); if (!k) S.kanal.unshift(k = { id: 'pilihan', nama: 'Pilihan Ayah Bunda', kat: 'belajar', sendiri: true }); k.tampil = true; pil = {}; simpanS(); return 'Video "' + v.judul + '" ditambahkan.'; }, () => { throw Error('Video itu tidak bisa dibuka. Mungkin privat atau tidak boleh diputar di aplikasi lain.'); });
    return sumber.kenali(t).catch(() => { throw Error('Kanal itu tidak ditemukan. Periksa nama atau tautannya, dan internet TV.'); }).then(r => {
      const ada = kanalId(r.id); if (ada) { if (!ada.coba) ada.tampil = true; pil = {}; simpanS(); return sumber.muat(ada.id).then(x => (terima(ada, x), ada.nama + (ada.coba ? ' sudah ada di Ruang Coba.' : ' sudah ada di daftar dan sekarang ditampilkan.'))); }
      return sumber.muat(r.id, true).then(x => { if (x.basi || !x.isi.length) throw Error('Kanal ditemukan, tetapi tidak ada video biasa yang bisa diambil.'); const k = { id: r.id, nama: x.nama || 'Kanal', kat: I.KATEGORI[kat] ? kat : 'belajar', tampil: false, coba: true, sendiri: true }; terima(k, x); S.kanal.push(k); muatLogo(); pil = {}; const p = I.rapor(x.isi, k, S, kini()), curiga = x.isi.filter(v => /^Ada kata/.test(I.nilai(v, k, S, kini()).alasan || '')).slice(0, 2).map(v => '"' + v.judul + '"'); k.rapor = p.jumlah + ' video terbaru diperiksa, ' + (p.tahan ? p.tahan + ' ditahan (' + p.sebab.join('; ') + ').' : 'tidak ada yang ditahan.') + (p.anak != null ? ' ' + p.anak + '% bertanda untuk anak.' : '') + (curiga.length ? ' Perhatikan judul ini: ' + curiga.join(' dan ') + '.' : ''); simpanS(); return k.nama + ' masuk Ruang Coba dan belum terlihat oleh anak. ' + k.rapor; });
    });
  }
  function buangKanal(id) { const k = kanalId(id); if (!k) return; if (k.sendiri) { S.kanal = S.kanal.filter(x => x !== k); if (id === 'pilihan') S.video = []; } else { k.tampil = false; delete k.tanya; } pil = {}; simpanS(); }

  // ---- Halaman HP ----
  let hpKey = '', hpUrl = '';
  function hpHidup() { if (!hpUrl) hpUrl = rumah('hpMulai'); if (hpUrl && !hpKey) hpKey = [1, 2, 3, 4].map(() => crypto.getRandomValues(new Uint32Array(1))[0].toString(36)).join(''); return hpUrl; }
  function hpMati() { rumah('hpHenti'); hpUrl = hpKey = ''; }
  const hpIsi = () => ({ nama: S.nama, pesanAnak: S.pesan, kata: S.kata, kunci: !!S.kunci, versi: VERSI, kategori: Object.keys(I.KATEGORI).map(k => [k, I.KATEGORI[k].nama]), kanal: S.kanal.map(k => ({ id: k.id, nama: k.nama, tampil: !!k.tampil, coba: !!k.coba, sendiri: !!k.sendiri, logo: logoK(k.id) })) });
  function hp(n, teks) {
    const jawab = o => rumah('hpJawab', n, JSON.stringify(o)), r = urai(teks, {}), beres = m => { if (cur === 'ortu' && $('hps') && m) $('hps').textContent = m; jawab(Object.assign({ ok: true, pesan: m || '' }, hpIsi())); };
    if (!hpKey) return jawab({ salah: 'Buka lagi menu Atur lewat HP di TV.' });
    if (r.aksi === 'masuk') { const c = periksa(String(r.pin || '')); return c.ok ? jawab(Object.assign({ ok: true, token: hpKey }, hpIsi())) : jawab({ salah: pesanPin(c) }); }
    if (r.token !== hpKey) return jawab({ salah: 'Masukkan PIN lagi.', masuk: true });
    const kata = t => String(t || '').split(/[,\n]/).map(x => x.trim().slice(0, 40)).filter(Boolean).slice(0, 200);
    switch (r.aksi) {
      case 'isi': return beres();
      case 'tambah': return tambah(r.url, r.kat).then(beres, e => jawab({ salah: e.message }));
      case 'tampil': { const k = kanalId(r.id); if (k) { k.tampil = !!r.on; delete k.coba; pil = {}; simpanS(); if (k.tampil && k.id !== 'pilihan') sumber.muat(k.id).then(x => terima(k, x)); } return beres(); }
      case 'hapus': buangKanal(r.id); return beres('Kanal dihapus.');
      case 'anak': S.nama = String(r.nama || '').trim().slice(0, 20); S.pesan = String(r.pesan || '').trim().slice(0, 120); simpanS(); return beres('Pesan disimpan.');
      case 'kata': S.kata = kata(r.kata); pil = {}; simpanS(); return beres('Kata terlarang disimpan.');
      case 'kunci': { const k = String(r.kunci || '').trim(); if (!k) { S.kunci = ''; simpanS(); return beres('Kunci API dilepas.'); } if (!/^[\w-]{30,60}$/.test(k)) return jawab({ salah: 'Bentuk kuncinya tidak sesuai. Salin utuh dari Google Cloud.' }); return sumber.cekKunci(k).then(b => { if (!b) return jawab({ salah: 'YouTube menolak kunci ini. Pastikan YouTube Data API v3 sudah diaktifkan.' }); S.kunci = k; simpanS(); muatSemua(true); beres('Kunci API berfungsi. Saringan durasi dan tanda anak sekarang aktif.'); }); }
      case 'cadang': { const c = Object.assign({}, S); delete c.kunci; return jawab({ ok: true, berkas: { aplikasi: 'metube-kids', versi: 1, setelan: c } }); }
      case 'pulih': { const b = r.berkas, d = I.setelanAwal(); if (!b || b.aplikasi !== 'metube-kids' || !b.setelan || !Array.isArray(b.setelan.kanal)) return jawab({ salah: 'Itu bukan berkas cadangan aplikasi ini.' }); const z = b.setelan; Object.keys(d).forEach(n => { if (n !== 'kunci' && typeof z[n] === typeof d[n] && Array.isArray(z[n]) === Array.isArray(d[n])) d[n] = z[n]; }); d.kunci = S.kunci; d.siap = d.setuju = true; d.kanal = I.lengkapi(d.kanal, d.usia).filter(k => k && /^(UC[\w-]{22}|[\w-]{12,64}|pilihan)$/.test(k.id) && I.KATEGORI[k.kat]).map(k => ({ id: k.id, nama: String(k.nama).slice(0, 90), kat: k.kat, tampil: !!k.tampil, coba: !!k.coba, sendiri: !!k.sendiri, usia: /^[0-2]*$/.test(k.usia) ? k.usia : '', asli: k.asli })); d.video = (Array.isArray(z.video) ? z.video : []).filter(v => v && /^[\w-]{11}$/.test(v.id)); S = d; pil = {}; simpanS(); muatSemua(); return beres('Pengaturan dipulihkan.'); }
      default: return jawab({ salah: 'Perintah tidak dikenal.' });
    }
  }

  // ---- Semua tombol ----
  function aksi(e) {
    const f = e.getAttribute('data-f'), a = e.getAttribute('data-a'); if (cur === 'beranda') ingat = [f, a];
    switch (f) {
      case 'v': return mainkan(antre[e.getAttribute('data-q')], +a, { kanal: 'kanal', cari: 'cari' }[e.getAttribute('data-q')] || 'beranda');
      case 'k': return kanal(a === '*pil' ? kejutan() : a === '*suka' ? kesukaan() : kanalId(a)); case 'acak': return putarAcak(); case 'balik': return beranda(); case 'cari': return cari();
      case 'ch': ck = ketik(ck, a, 30); return hasilCari(); case 'b': return tekanBilah(a); case 'd': return angka(a);
      case 'pinortu': return pinOrtu(); case 'sudah': return keluarPutar(); case 'lagi': hitung = S.urut; return mulaiVideo(qi + 1);
      case 'setuju': S.setuju = true; simpanS(); return awal(); case 'usia': return pilihUsia(+a); case 'selesai': if (!aktif().length) return kabar('Pilih minimal satu kanal dulu.'); S.siap = true; simpanS(); ingat = null; beranda(); return muatSemua(); case 'keluar': return rumah('keluar');
      case 'tab': return ortu(a, 'isi'); case 'tutuport': return tutupOrtu(); case 'tinjau': return ortu('kanal', 'isi');
      case 'pil': { const p = PIL[a]; return lembar(p[0], p[1], p[2].map(x => ['set', a + '|' + JSON.stringify(x[0]), x[1], a === 'usia' ? I.kanalAwal(x[0]).filter(k => k.tampil).length + ' kanal aktif, ' + I.USIA[x[0]].biasa + ' menit sehari' : '', x[0] === S[a]])); }
      case 'set': { const i = a.indexOf('|'); setel(a.slice(0, i), JSON.parse(a.slice(i + 1))); return usai(); }
      case 'gt': S[a] = !S[a]; pil = {}; simpanS(); return ortu(tab, [f, a]);
      case 'kr': return lembarKanal(a);
      case 'kt': { const k = kanalId(a); k.tampil = !k.tampil; pil = {}; simpanS(); e.classList.toggle('mt', !k.tampil); hitungPilih(); if (k.tampil && k.id !== 'pilihan') sumber.muat(k.id).then(r => terima(k, r)); return; }
      case 'contoh': return lihat(I.contoh(lolos(kanalId(a))).map(v => ({ v: v, k: kanalId(a) })));
      case 'kton': case 'lolos': { const k = kanalId(a); k.tampil = f === 'lolos' || !k.tampil; delete k.coba; pil = {}; simpanS(); if (k.tampil && k.id !== 'pilihan') sumber.muat(k.id).then(r => { terima(k, r); if (cur === 'ortu' && tab === 'kanal' && !buka1() && fok) ortu('kanal', [fok.getAttribute('data-f'), fok.getAttribute('data-a')]); }); kabar(k.nama + (k.tampil ? ' sekarang tampil untuk anak.' : ' tidak tampil lagi.')); return usai(); }
      case 'jenis': return lembar('Jenis tontonan', 'Dipakai untuk menyeimbangkan Pilihan hari ini.', Object.keys(I.KATEGORI).map(c => ['jenisset', a + '|' + c, I.KATEGORI[c].nama, '', kanalId(a).kat === c]));
      case 'jenisset': { const x = a.split('|'); kanalId(x[0]).kat = x[1]; pil = {}; simpanS(); return usai(); }
      case 'sah': { const k = kanalId(a); k.asli = k.tanya; delete k.tanya; simpanS(); return usai(); } case 'abai': kanalId(a).abai = kini(); simpanS(); return usai();
      case 'hapus': buangKanal(a); return usai();
      case 'tambah': waktu(); I.tambahWaktu(W, S, +a, kini()); simpanW(); sadar = false; kabar('Ditambah ' + a + ' menit. Anak bisa menonton sekarang.'); return ortu(tab, [f, a]);
      case 'akhiri': return lembar('Akhiri menonton hari ini?', 'Layar anak langsung selesai. Bisa dibuka lagi dengan menambah waktu.', [['akhiri1', '', 'Ya, akhiri sekarang'], ['tutupl', '', 'Tidak jadi']]);
      case 'akhiri1': waktu(); W.stop = 1; W.bebas = 0; simpanW(); return usai(); case 'tutupl': return tutupLembar();
      case 'vt': { const x = cariV(a); return x && lembar(esc(x.v.judul), esc(x.k.nama + ': ' + I.nilai(x.v, x.k, S, kini()).alasan) + '.', [['lihat', a, 'Tonton dulu', 'Tidak mengurangi waktu anak'], ['izin', a, 'Izinkan video ini', 'Hanya video ini, saringan tetap bekerja'], ['tutupv', a, 'Sembunyikan selamanya', '', 0, 1]]); }
      case 'vb': return lembar(esc(S.blokir[a].judul), 'Disembunyikan dari anak.', [['kembali', a, 'Kembalikan'], ['lihat', a, 'Tonton dulu']]);
      case 'vr': { const x = cariV(a); return x && lembar(esc(x.v.judul), esc(x.k.nama || ''), [['lihat', a, 'Tonton videonya'], S.blokir[a] ? ['kembali', a, 'Kembalikan untuk anak'] : ['tutupv', a, 'Sembunyikan dari anak'], kanalId(x.k.id) && ['kr', x.k.id, 'Atur kanalnya']]); }
      case 'lihat': { const x = cariV(a); return x && lihat([x]); }
      case 'izin': S.izin[a] = 1; simpanS(); return usai(); case 'kembali': delete S.blokir[a]; simpanS(); return usai();
      case 'tutupv': sembunyikan(cariV(a)); return usai();
      case 'privasi': return lembar('Privasi', 'PIN, pengaturan, dan riwayat hanya ada di TV ini dan hilang saat aplikasi dihapus. Aplikasi hanya menghubungi YouTube untuk daftar video, gambar, dan pemutaran, sesuai policies.google.com/privacy. ' + NAMA + ' tidak terafiliasi dengan YouTube, Google, atau kanal mana pun.', [['tutupl', '', 'Mengerti']]);
      case 'gantipin': return buatPin(() => { ortu('lain', [f, '']); kabar('PIN baru tersimpan.'); }, () => ortu('lain', [f, ''])); case 'segar': kabar('Memperbarui daftar video...'); return muatSemua(true).then(() => kabar('Daftar video sudah diperbarui.'));
      case 'ketikk': th = ''; return ortu('ketik', ['th', 'a']); case 'th': th = ketik(th, a, 30).trim(); $('ktt').textContent = '@' + th; return;
      case 'thc': if (sibuk) return; if (th.length < 3) { $('thp').textContent = 'Ketik minimal 3 huruf.'; return; } sibuk = true; $('thp').textContent = 'Memeriksa kanal...'; return tambah('@' + th).then(m => m, x => x.message).then(m => { sibuk = false; if ($('thp')) $('thp').textContent = m; });
    }
  }
  function tutupOrtu() { hpMati(); tab = 'ringkas'; ingat = null; siapkanPilihan(); beranda(); if (!pilihanSah().length) muatSemua(); }
  function kembali() {
    if (cur === 'putar') return tombolPutar('kembali'); if (cur === 'pin') return buang();
    if (cur === 'ortu') { if (buka1()) return tutupLembar(); if (tab === 'ketik') return ortu('kanal', ['ketikk', '']); return panel(fok).id === 'is' ? fokus($('mn').querySelector('.pl')) : tutupOrtu(); } if (cur === 'awal') return rumah('keluar'); if (cur === 'plh') return awal(2);
    if (cur === 'pesan') return $('psi').querySelector('[data-f=sudah]') ? keluarPutar() : $('psi').querySelector('[data-f=balik]') ? beranda() : tanyaKeluar();
    if (cur === 'beranda') return tanyaKeluar(); beranda();
  }
  function tanyaKeluar() { langit(); pesan('Tutup ' + NAMA + '?', 'Sampai jumpa lagi, ya.', tbl('balik', 'Tidak jadi', null, 'u') + tbl('keluar', 'Tutup')); }
  let ulangT = 0;
  function tombol(k, turun, ulang) {
    if (k === 'ok') {
      if (turun) { if (ulang) return; if (cur === 'putar') return tombolPutar('ok'); if (fok && /^(v|kt)$/.test(fok.getAttribute('data-f'))) return tahan(fok); thJadi = true; if (fok) aksi(fok); }
      else { const e = lepasTahan(); if (e && !thJadi && e === fok) aksi(e); thJadi = false; } return;
    }
    if (!turun) return; if (k === 'kembali') { if (!ulang) kembali(); return; } if (cur === 'putar') return tombolPutar(k);
    if (/^\d$/.test(k)) { if (cur === 'pin') angka(k); else if (cur === 'cari') { ck = ketik(ck, k, 30); hasilCari(); } return; }
    if (/^(atas|bawah|kiri|kanan)$/.test(k)) { lepasTahan(); const t = kini(); if (ulang && t - ulangT < 70) return; const cepat = ulang || t - ulangT < 300; ulangT = t; if (cur === 'ortu') pindahOrtu(k, cepat); else pindah(k, cepat); } // Tekanan beruntun digulir seketika, supaya fokus tidak mendahului layar.
  }

  // ---- Sentuhan (HP dan tablet) ----
  function ukur() { document.documentElement.style.fontSize = Math.max(5, Math.min(innerWidth / 128, innerHeight / 72)) + 'px'; }
  const cariF = t => t && t.closest ? t.closest('[data-f]') : null; let sx = 0, sy = 0, sTahan = false;
  document.addEventListener('touchstart', e => { sTahan = false; const t = cariF(e.target); sx = e.touches[0].clientX; sy = e.touches[0].clientY; if (t && /^(v|kt)$/.test(t.getAttribute('data-f'))) tahan(t); }, { passive: true });
  document.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientX - sx) + Math.abs(e.touches[0].clientY - sy) > 12) lepasTahan(); }, { passive: true });
  document.addEventListener('touchend', () => { sTahan = thJadi; lepasTahan(); }, { passive: true });
  document.addEventListener('click', e => {
    if (sTahan) { sTahan = false; thJadi = false; return; } const t = cariF(e.target);
    if (cur === 'putar') { if (t) return aksi(t); if (e.target.closest('#grs')) { const r = $('grs').getBoundingClientRect(); return geserWaktu((e.clientX - r.left) / r.width * panjang()); } if (main && !e.target.closest('#bil')) { bilah(!bl); if (bl) nantiTutup(); } return; }
    if (cur === 'ortu' && buka1() && !e.target.closest('.dlm')) return tutupLembar(); if (t) { fokus(t); aksi(t); }
  });
  document.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => { ukur(); if (fok) fokus(fok); });
  ukur(); beranda(); if (S.siap) muatSemua();
  setInterval(() => { if (cur === 'beranda') { langit(); const s = I.sisa(W, S, kini()); $('ssa').textContent = s === Infinity ? '' : 'Sisa ' + menit(s); if (I.status(W, S, kini()) !== 'boleh') terhalang(); } else if (cur === 'pesan' && !$('psi').querySelector('[data-f=sudah],[data-f=balik],#jds') && I.status(W, S, kini()) === 'boleh') beranda(); }, 20000);
  // Daftar video diperiksa ulang sepanjang aplikasi hidup, jadi tidak basi walau TV tidak pernah dimatikan.
  setInterval(() => { if (S.siap && cur === 'beranda' && !memuat) muatSemua(); }, 30 * 60000);
  return { tombol, hasil, hp, jeda: () => { lepasTahan(); if (cur === 'putar') { keluarPutar(); if (cur === 'ortu') tutupOrtu(); } else if (cur === 'ortu' || cur === 'pin') { if (S.siap) tutupOrtu(); } }, lanjut: () => { if (cur === 'beranda' && !memuat) muatSemua(); } };
})();
