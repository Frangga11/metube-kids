const t = require('node:test'), a = require('node:assert/strict'), I = require('../web/inti.js'), Sumber = require('../web/sumber.js');
const kini = Date.parse('2026-12-28T10:00:00+07:00'), hari = 864e5, S = () => I.setelanAwal(), v = (judul, x) => Object.assign({ id: 'abcdefghijk', judul, t: kini - 30 * hari }, x);
const jam = h => { const d = new Date(kini); d.setHours(h, 0, 0, 0); return +d; };

t('saringan kata: kata utuh, bukan potongan', () => {
  const ok = j => I.nilai(v(j), null, S(), kini).ok;
  for (const j of ['Belajar Huruf Hijaiyah', 'Nilai 100 atau Jujur?', 'Begini Cara Wudhu', 'Kisah Nabi Yunus', 'Guntur dan Hujan', 'Kiki Bermain Pasir']) a.ok(ok(j), j);
  for (const j of ['PRANK Adik!!', 'Rumah Hantu Seram', '𝐩𝐫𝐚𝐧𝐤 𝐀𝐲𝐚𝐡', 'Elsa & Spiderman', 'Main Free-Fire', 'Pócong lucu', 'Lagu Anak #shorts', 'Official Trailer Riko']) a.ok(!ok(j), j);
});
t('saringan: durasi, tanda, usia video, izin, blokir', () => {
  const s = S(), n = (x, k) => I.nilai(v('Lagu Anak', x), k, s, kini);
  a.equal(n({ dur: 50 }).alasan, 'Shorts'); a.equal(n({ dur: 0 }).alasan, 'Siaran langsung'); a.match(n({ dur: 3600 }).alasan, /45 menit/); a.ok(n({ dur: 600 }).ok);
  a.match(n({ t: kini - hari }).alasan, /1 hari lagi/); a.ok(n({ t: kini - 3 * hari }).ok);
  a.ok(!n({ anak: false }, { sendiri: true }).ok); a.ok(n({ anak: false }, {}).ok); a.ok(n({}, { sendiri: true }).ok);
  s.izin.abcdefghijk = 1; a.ok(n({ dur: 9000 }).ok); a.ok(!n({ dewasa: 1 }).ok, 'khusus dewasa tidak bisa diizinkan'); a.ok(!n({ mati: 1 }).ok);
  s.blokir.abcdefghijk = {}; a.ok(!n({}).ok);
  const k = S(); k.kata = ['dinosaurus']; a.ok(!I.nilai(v('Dinosaurus Besar'), null, k, kini).ok);
});
t('waktu: batas, matahari, hari baru, jam TV salah', () => {
  const s = S(); let w = I.segarkan(null, kini); a.equal(I.sisa(w, s, kini), 3600); a.equal(I.matahari(w, s, kini), 1);
  I.pakai(w, 1800); a.equal(I.matahari(w, s, kini), .5); I.pakai(w, 1900); a.equal(I.status(w, s, kini), 'habis'); a.equal(I.matahari(w, s, kini), 0);
  I.tambahWaktu(w, s, 15, kini); a.equal(I.sisa(w, s, kini), 900); a.equal(I.status(w, s, kini), 'boleh');
  a.equal(I.segarkan(w, Date.parse('2015-01-01')).pakai, 3700, 'jam mundur tidak mengulang jatah'); a.equal(I.segarkan(w, kini + hari).pakai, 0);
  s.biasa = 0; a.equal(I.sisa(w, s, kini), Infinity); a.equal(I.matahari(w, s, kini), 1); a.equal(I.batas(s, Date.parse('2026-12-27T10:00:00+07:00')), 75 * 60);
});
t('jam tidur melewati tengah malam dan bisa dibuka orang tua', () => {
  const s = S(), w = I.waktuBaru('x'); a.ok(I.jamTidur(w, s, jam(20)) && I.jamTidur(w, s, jam(23)) && I.jamTidur(w, s, jam(4))); a.ok(!I.jamTidur(w, s, jam(5)) && !I.jamTidur(w, s, jam(19)));
  I.tambahWaktu(w, s, 15, jam(20)); a.ok(!I.jamTidur(w, s, jam(20) + 6e5)); a.ok(I.jamTidur(w, s, jam(20) + 16 * 6e4)); s.tidur = 0; a.ok(!I.jamTidur(I.waktuBaru('x'), s, jam(23)));
});
t('istirahat mata', () => { const s = S(), w = I.waktuBaru('x'); I.pakai(w, 1199); a.ok(!I.perluJeda(w, s)); I.pakai(w, 1); a.ok(I.perluJeda(w, s)); I.mulaiJeda(w, kini); a.equal(I.status(w, s, kini), 'jeda'); a.equal(I.status(w, s, kini + 120001), 'boleh'); a.equal(w.urut, 0); });
t('PIN terkunci makin lama', () => { const p = {}; for (let i = 0; i < 4; i++) a.ok(!I.cobaPin(p, false, kini).tunggu); a.equal(I.cobaPin(p, false, kini).tunggu, 60); a.ok(!I.cobaPin(p, true, kini + 1000).ok); a.ok(I.cobaPin(p, true, kini + 61000).ok); });
t('pilihan harian seimbang, tetap, tanpa ganda', () => {
  const K = I.kanalAwal(1).filter(k => k.usia.includes('1')), isi = k => Array.from({ length: 15 }, (_, i) => ({ id: k.id.slice(2, 10) + ('00' + i).slice(-3) })), p = I.pilihan(K, isi, '2026-12-28', 12, {});
  a.equal(p.length, 12); a.equal(new Set(p.map(x => x.v.id)).size, 12); const n = {}; p.forEach(x => n[x.k.kat] = (n[x.k.kat] || 0) + 1); a.deepEqual(Object.values(n), [3, 3, 3, 3]);
  a.deepEqual(I.pilihan(K, isi, '2026-12-28', 12, {}).map(x => x.v.id), p.map(x => x.v.id)); a.notDeepEqual(I.pilihan(K, isi, '2026-12-29', 12, {}).map(x => x.v.id), p.map(x => x.v.id));
  a.equal(I.pilihan(K, () => [], 'x', 12, {}).length, 0); a.equal(I.pilihan(K.slice(0, 1), k => isi(k).slice(0, 2), 'x', 12, {}).length, 2);
});
t('tautan', () => {
  const u = x => I.uraiTautan(x); a.equal(u('https://youtube.com/@nussa?si=1').url, 'https://www.youtube.com/@nussa'); a.equal(u('@nussa').jenis, 'halaman'); a.equal(u('https://youtu.be/abcdefghijk?si=x').id, 'abcdefghijk');
  a.equal(u('https://www.youtube.com/channel/UCHzkGRP2y-3QJQWzVkHNGgg').id, 'UCHzkGRP2y-3QJQWzVkHNGgg'); a.equal(u('https://www.youtube.com/playlist?list=PL1234567890ab').jenis, 'playlist');
  for (const x of ['https://youtube.com/shorts/abcdefghijk', 'https://youtube.com.jahat.id/@a', 'https://www.youtube.com/watch?list=RDabcdefghijk', '', 'halo']) a.ok(u(x).salah, x);
});
t('kanal bawaan unik dan sah', () => { a.equal(new Set(I.KANAL.map(k => k.id)).size, I.KANAL.length); I.KANAL.forEach(k => { a.match(k.id, /^UC[\w-]{22}$/); a.ok(I.KATEGORI[k.kat]); }); [0, 1, 2].forEach(u => a.ok([6, 10].includes(I.kanalAwal(u).filter(k => k.tampil).length))); });
t('kanal bawaan baru masuk ke pemasangan lama tanpa mengubah pilihan', () => { const l = I.kanalAwal(1).slice(0, 21); l[0].tampil = false; l.push({ id: 'PLx', nama: 'x', kat: 'lagu', sendiri: true, tampil: true }); const b = I.lengkapi(l, 1); a.equal(I.KANAL.length, 30); a.equal(b.length, 31); a.equal(b[0].tampil, false); a.equal(I.lengkapi(b, 1).length, 31); });
t('laporan', () => { const r = {}; I.catat(r, 'h1', { id: 'a', judul: 'A' }, { id: 'k', kat: 'iman' }, 5, kini); I.catat(r, 'h1', { id: 'a', judul: 'A' }, { id: 'k', kat: 'iman' }, 5, kini + 5000); a.equal(r.isi.length, 1); a.equal(r.hari.h1.kat.iman, 10); });

const xml = '<?xml version="1.0"?><feed xmlns:yt="x"><title>Videos</title><author><name>Riko &amp; Kawan</name></author><entry><yt:videoId>abcdefghijk</yt:videoId><title>Ayo &quot;Jujur&quot;</title><published>2026-08-21T09:00:06+00:00</published></entry></feed>';
t('umpan RSS, simpanan, dan putus internet', async () => {
  const kv = {}; let hidup = true, n = 0; const s = Sumber(k => kv[k] || '', (k, x) => kv[k] = x, u => { n++; return hidup ? Promise.resolve(xml) : Promise.reject(Error('x')); }, () => ({}));
  const r = await s.muat('UCHzkGRP2y-3QJQWzVkHNGgg'); a.equal(r.nama, 'Riko & Kawan'); a.equal(r.isi[0].judul, 'Ayo "Jujur"'); await s.muat('UCHzkGRP2y-3QJQWzVkHNGgg'); a.equal(n, 1, 'simpanan dipakai');
  hidup = false; const b = await s.muat('UCHzkGRP2y-3QJQWzVkHNGgg', true); a.ok(b.basi && b.isi.length === 1); a.ok((await s.muat('UCxxxxxxxxxxxxxxxxxxxxxx')).basi);
});
t('kunci API: durasi dan tanda anak terbaca; bila ditolak kembali ke umpan', async () => {
  const kv = {}; let tolak = false; const s = Sumber(k => kv[k] || '', (k, x) => kv[k] = x, u => {
    if (u.includes('googleapis')) { if (tolak) return Promise.reject(Error('403')); return Promise.resolve(JSON.stringify(u.includes('playlistItems') ? { items: ['abcdefghijk', 'hilang_hilang'.slice(0, 11)].map(id => ({ snippet: { title: 'x', publishedAt: '2026-01-01T00:00:00Z' }, contentDetails: { videoId: id } })) } : { items: [{ id: 'abcdefghijk', snippet: { title: 'Judul', channelTitle: 'Riko' }, status: { madeForKids: true, embeddable: true }, contentDetails: { duration: 'PT1H2M3S' } }] })); } return Promise.resolve(xml);
  }, () => ({ kunci: 'k' }));
  const r = await s.muat('UCHzkGRP2y-3QJQWzVkHNGgg'); const x = r.isi.find(v => v.id === 'abcdefghijk'); a.equal(x.dur, 3723); a.equal(x.anak, true); a.equal(r.nama, 'Riko'); a.equal(r.isi.filter(v => v.mati).length, 1);
  tolak = true; a.equal((await s.muat('UCHzkGRP2y-3QJQWzVkHNGgg', true)).nama, 'Riko & Kawan');
});
t('gabung membuang yang lama tidak terlihat', () => { const g = I.gabung([{ id: 'a', t: 1, lihat: kini - 40 * hari }, { id: 'b', t: 2, lihat: kini - 2 * hari }], [{ id: 'c', t: 3 }], kini); a.deepEqual(g.map(x => x.id), ['c', 'b']); });

t('jeda magrib dan akhiri hari ini', () => { const s = S(), w = I.waktuBaru('x'); s.sore = '1800-1930'; a.equal(I.status(w, s, jam(18)), 'sore'); a.equal(I.status(w, s, jam(17)), 'boleh'); a.equal(I.status(w, s, jam(19) + 31 * 6e4), 'boleh'); I.tambahWaktu(w, s, 15, jam(18)); a.equal(I.status(w, s, jam(18) + 6e4), 'boleh'); const x = I.waktuBaru('x'); x.stop = 1; a.equal(I.status(x, s, jam(10)), 'habis'); I.tambahWaktu(x, s, 15, jam(10)); a.equal(I.status(x, s, jam(10) + 6e4), 'boleh'); });
t('perlu ditinjau', () => { const s = S(), k = { id: 'A', tampil: true }, isi = n => () => Array.from({ length: 10 }, (_, i) => ({ id: 'vvvvvvvvvv' + i, judul: i < n ? 'prank' : 'lagu', t: kini - 9 * hari })); a.equal(I.tinjau([k], isi(2), s, kini).length, 0); a.equal(I.tinjau([k], isi(3), s, kini).length, 1); k.abai = kini - hari; a.equal(I.tinjau([k], isi(3), s, kini).length, 0); a.equal(I.tinjau([{ id: 'B', coba: true }], isi(0), s, kini).length, 1); a.equal(I.contoh([1, 2, 3, 4, 5]).join(), '1,3,5'); });
