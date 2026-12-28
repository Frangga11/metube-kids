/* Mengambil daftar video. Tanpa kunci: umpan RSS resmi YouTube. Dengan kunci: YouTube Data API v3, lebih lengkap. */
function Sumber(baca, tulis, ambil, setelan) {
  'use strict';
  const I = typeof Inti !== 'undefined' ? Inti : require('./inti.js'), SEGAR = 6 * 36e5, jalan = {};
  const simpanan = id => { try { return JSON.parse(baca('v:' + id)) || null; } catch (e) { return null; } };
  const daftar = id => id.indexOf('UC') === 0 ? 'UULF' + id.slice(2) : id;
  const umpan = p => 'https://www.youtube.com/feeds/videos.xml?' + p;
  const api = q => ambil('https://www.googleapis.com/youtube/v3/' + q + '&key=' + encodeURIComponent(setelan().kunci)).then(JSON.parse);

  function lewatUmpan(id) {
    return ambil(umpan('playlist_id=' + daftar(id)))
      // Sebagian kanal belum punya daftar tanpa Shorts, jadi umpan kanalnya yang dipakai.
      .catch(e => { if (id.indexOf('UC')) throw e; return ambil(umpan('channel_id=' + id)); })
      .then(x => { const u = I.bacaUmpan(x); if (!u) throw Error('umpan'); return { nama: id.indexOf('UC') ? u.judul : u.nama, isi: u.isi }; });
  }
  function rincian(isi) {
    if (!isi.length) return Promise.resolve(isi);
    return api('videos?part=snippet,status,contentDetails&maxResults=50&id=' + isi.map(v => v.id).join(',')).then(r => {
      const m = {}; (r.items || []).forEach(x => m[x.id] = x);
      isi.forEach(v => {
        const x = m[v.id]; if (!x) { v.mati = 1; return; }
        const s = x.status || {}, c = x.contentDetails || {}, n = x.snippet || {};
        if (n.title) v.judul = n.title;
        v.nama = n.channelTitle; v.anak = !!s.madeForKids; v.dur = n.liveBroadcastContent && n.liveBroadcastContent !== 'none' ? 0 : I.detikIso(c.duration);
        if (s.embeddable === false || s.privacyStatus === 'private') v.mati = 1; else delete v.mati;
        if (c.contentRating && c.contentRating.ytRating === 'ytAgeRestricted') v.dewasa = 1;
      });
      return isi;
    });
  }
  function lewatApi(id) {
    const minta = d => api('playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=' + d);
    return minta(daftar(id)).catch(e => { if (id.indexOf('UC')) throw e; return minta('UU' + id.slice(2)); }).then(r => {
      const a = (r.items || []).map(x => ({ id: x.contentDetails.videoId, judul: x.snippet.title, t: Date.parse(x.contentDetails.videoPublishedAt || x.snippet.publishedAt) || 0 }));
      return rincian(a).then(isi => ({ nama: id.indexOf('UC') ? '' : (isi.find(v => v.nama) || {}).nama || '', isi: isi.map(v => { delete v.nama; return v; }) }));
    });
  }
  /* Selalu mengembalikan {isi, nama, basi}. Bila internet putus, simpanan terakhir yang dipakai. */
  function muat(id, paksa) {
    const s = simpanan(id), kini = Date.now();
    if (!paksa && s && kini - s.t < SEGAR && s.t <= kini) return Promise.resolve(s);
    if (jalan[id]) return jalan[id];
    const kunci = !!setelan().kunci;
    return jalan[id] = (kunci ? lewatApi(id).catch(() => lewatUmpan(id)) : lewatUmpan(id)).then(r => {
      const b = { t: kini, nama: r.nama || (s && s.nama) || '', isi: I.gabung(s && s.isi, r.isi, kini) };
      tulis('v:' + id, JSON.stringify(b)); return b;
    }).catch(() => Object.assign({ isi: [], nama: '' }, s, { basi: true })).then(r => { delete jalan[id]; return r; });
  }
  /* Tautan atau nama @kanal menjadi {id, nama}. Halaman kanal menyebut alamat umpannya sendiri. */
  function kenali(t) {
    if (t.jenis === 'kanal' || t.jenis === 'playlist') return Promise.resolve({ id: t.id });
    if (t.jenis === 'halaman') return ambil(t.url).then(h => {
      const m = /feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/.exec(h) || /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/.exec(h);
      if (!m) throw Error('kanal'); return { id: m[1] };
    });
    return Promise.reject(Error('jenis'));
  }
  function video(id) {
    return ambil('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then(x => {
      const v = [{ id: id, judul: JSON.parse(x).title || 'Video', t: 1 }];
      return setelan().kunci ? rincian(v).then(a => a[0]) : v[0];
    });
  }
  const logo = ids => api('channels?part=snippet&maxResults=50&id=' + ids.join(',')).then(r => { const m = {}; (r.items || []).forEach(x => { const t = x.snippet.thumbnails || {}, u = (t.medium || t.default || {}).url; if (u) m[x.id] = u; }); return m; });
  const cekKunci = k => ambil('https://www.googleapis.com/youtube/v3/videos?part=id&id=jNQXAC9IVRw&key=' + encodeURIComponent(k)).then(() => true, () => false);
  return { muat, simpanan, kenali, video, logo, cekKunci };
}
if (typeof module !== 'undefined' && module.exports) module.exports = Sumber;
