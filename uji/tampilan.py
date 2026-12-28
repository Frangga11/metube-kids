"""Uji tampilan TV dan HP di Chromium, dengan YouTube dan Android tiruan. Gambar disimpan di build/uji."""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright
A = pathlib.Path(__file__).resolve().parent.parent; F = A / 'build/uji'; F.mkdir(parents=True, exist_ok=True)
gagal = []; jumlah = 0
def ok(c, n):
    global jumlah; jumlah += 1; print('ok' if c else 'GAGAL', n)
    if not c: gagal.append(n)
RUMAH = r"""(()=>{const kv=window.__kv=JSON.parse(localStorage.getItem('kv')||'{}');window.__c={layar:0,keluar:0,putus:0,ganti:{}};
const J=['Belajar Jujur Bersama Teman','Kisah Semut yang Rajin','Lagu Mencuci Tangan','Mengenal Hewan Laut','Ayo Berbagi Bekal','Cara Menanam Biji Kacang','Doa Sebelum Tidur','Berhitung dengan Apel','Petualangan ke Gunung','Prank Kakak Heboh','Official Trailer Musim Baru','Kenapa Langit Biru?','Naik Sepeda Pertama','Membantu Ibu di Dapur','Warna Pelangi'];
const umpan=(id)=>{const n=(__c.ganti[id]||'Kanal '+id.slice(-4));return '<feed><title>Videos</title><author><name>'+n+'</name></author>'+J.map((j,i)=>'<entry><yt:videoId>'+(id.slice(-7).replace(/[^\w]/g,'_')+'v'+('00'+i).slice(-3))+'</yt:videoId><title>'+j+'</title><published>'+new Date(Date.now()-(i+1)*864e5).toISOString()+'</published></entry>').join('')+'</feed>'};
window.Rumah={panggil(k,c,a,b){if(k!=='__KUNCI__')return'';if(c==='baca')return kv[a]||'';if(c==='tulis'){kv[a]=b;localStorage.setItem('kv',JSON.stringify(kv));return''}if(c==='sidik')return'S'+a+b;if(c==='layar'){__c.layar=+a;return''}if(c==='keluar'){__c.keluar++;return''}if(c==='hpMulai')return __c.wifi===0?'':'http://192.168.1.23:8787';if(c==='hpHenti'){__c.henti=1;return''}if(c==='hpJawab'){(window.__j=window.__j||{})[a]=JSON.parse(b);return''}
if(c==='ambil'){setTimeout(()=>{let m;if(__c.putus)return Tv0.hasil(a,false,'putus');if((m=/playlist_id=(?:UULF)?([\w-]+)/.exec(b)))return Tv0.hasil(a,true,umpan(m[1]));if(/@tidakada/.test(b))return Tv0.hasil(a,false,'404');if(/\/@/.test(b))return Tv0.hasil(a,true,'<link rel="alternate" href="https://www.youtube.com/feeds/videos.xml?channel_id=UCbaru5678901234567890aa">');if(/oembed/.test(b))return Tv0.hasil(a,true,'{"title":"Video satu"}');Tv0.hasil(a,false,'?')},15);return''}}};})();"""
YT = r"""window.YT={Player:function(id,o){window.__p=this;this.o=o;this.id=o.videoId;this.t=o.playerVars.start||0;this.s=-1;this.log=[];document.getElementById(id).outerHTML='<iframe id="yt"></iframe>';const P=this,g=s=>{P.s=s;o.events.onStateChange({data:s})};
this.playVideo=()=>g(1);this.pauseVideo=()=>g(2);this.getPlayerState=()=>P.s;this.getCurrentTime=()=>P.t;this.getDuration=()=>300;this.setVolume=v=>P.v=v;this.mute=()=>{};this.unMute=()=>{};this.seekTo=t=>{P.t=t};this.destroy=()=>{P.mati=1};this.getVideoData=()=>({video_id:P.lain||P.id});this.loadVideoById=x=>{P.id=x.videoId;P.t=x.startSeconds;P.log.push(x.videoId);setTimeout(()=>g(1),30)};this.habis=()=>{P.t=300;g(0)};this.rusak=k=>o.events.onError({data:k});setTimeout(()=>o.events.onReady(),30)}};onYouTubeIframeAPIReady();"""
def svg(u):
    h = sum(ord(c) * (i + 3) for i, c in enumerate(u)) % 360
    return '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="hsl(%d,65%%,72%%)"/><circle cx="%d" cy="100" r="46" fill="hsl(%d,70%%,58%%)"/><rect y="140" width="320" height="40" fill="hsl(%d,45%%,48%%)"/></svg>' % (h, 90 + h % 140, (h + 70) % 360, (h + 140) % 360)
JAM = "(()=>{const D=Date,g=new D(2026,11,28,%d,0).getTime()-D.now();window.__geser=0;window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+g+window.__geser)}static now(){return D.now()+g+window.__geser}}})();"
with sync_playwright() as p:
    br = p.chromium.launch(); err = []
    def buka(w=1280, h=720, jam=10, sentuh=False):
        c = br.new_context(viewport={'width': w, 'height': h}, has_touch=sentuh); g = c.new_page(); g.on('pageerror', lambda e: err.append(str(e)))
        g.add_init_script(JAM % jam); g.add_init_script(RUMAH)
        def r(x):
            u = x.request.url
            if u == 'https://id.dempo.kids/': x.fulfill(body=(A / 'app/src/main/assets/index.html').read_text(), content_type='text/html')
            elif 'iframe_api' in u: x.fulfill(body=YT, content_type='text/javascript')
            elif 'ytimg' in u: x.fulfill(body=svg(u), content_type='image/svg+xml')
            else: x.abort()
        c.route('**/*', r); g.goto('https://id.dempo.kids/'); g.wait_for_timeout(200); return g
    g = buka()
    cur = lambda: g.evaluate("document.querySelector('.lyr.on').id"); fk = lambda: g.evaluate("(document.querySelector('.f')||{}).textContent||''"); atr = lambda a: g.evaluate("a=>document.querySelector('.f').getAttribute(a)", a)
    def k(*a):
        for x in a: g.evaluate("x=>{Tv0.tombol(x,true,false);Tv0.tombol(x,false,false)}", x); g.wait_for_timeout(60)
    foto = lambda n: (g.wait_for_timeout(1700), g.screenshot(path=str(F / (n + '.png'))))
    # Pertama dibuka
    ok(cur() == 'awal' and 'setuju' in fk(), 'pertama dibuka: persetujuan'); foto('01-setuju'); k('ok'); ok(cur() == 'pin', 'lalu membuat PIN'); foto('02-pin')
    k(*'1234'); g.wait_for_timeout(200); k(*'1235'); g.wait_for_timeout(200); ok('tidak sama' in g.inner_text('#pps'), 'PIN tidak sama diulang'); k(*'1234'); g.wait_for_timeout(200); k(*'1234'); g.wait_for_timeout(200)
    ok(cur() == 'awal' and '2-4' in fk(), 'lalu usia anak'); foto('03-usia'); k('kanan', 'ok'); g.wait_for_timeout(900)
    # Beranda
    ok(cur() == 'beranda' and g.locator('#bwh .brs').count() == 2, 'beranda siap'); ok(atr('data-f') == 'v', 'fokus awal di video pertama'); ok(g.locator('[data-q=pil]').count() == 12, '12 pilihan hari ini'); teks = g.inner_text('#bwh'); ok('Prank' not in teks and 'Trailer' not in teks, 'prank dan trailer tidak lolos')
    ok('Belajar Jujur' not in g.inner_text('#beranda'), 'video umur 1 hari masih ditunda'); foto('04-beranda')
    ok(g.evaluate("[].every.call(document.querySelectorAll('.brs'),e=>e.getBoundingClientRect().bottom<=innerHeight+12)&&document.querySelector('#beranda .gulung').scrollTop===0"), 'dua baris muat tanpa digulir')
    k('bawah'); ok(atr('data-f') == 'k', 'bawah menuju teman'); [k('kanan') for _ in range(20)]; r = g.evaluate("(()=>{const r=document.querySelector('.f').getBoundingClientRect();return [r.left,r.right,innerWidth]})()"); ok(r[0] > 0 and r[1] < r[2], 'fokus tidak keluar layar %s' % r); ok(atr('data-f') == 'k', 'kanan di ujung baris tidak melompat')
    k('atas', 'atas'); ok(atr('data-f') in ('cari', 'pinortu'), 'atas sampai ke tombol'); k('bawah')
    # Pemutar
    while atr('data-a') != '0': k('kiri')
    k('ok'); g.wait_for_timeout(300); ok(cur() == 'putar' and g.evaluate("__p.o.host") == 'https://www.youtube-nocookie.com' and g.evaluate("__p.o.playerVars.rel") == 0, 'memutar dengan mode privasi'); ok(g.evaluate('__c.layar') == 1, 'layar dijaga menyala saat memutar')
    k('ok'); g.wait_for_timeout(300); ok(g.evaluate('__p.s') == 2 and g.evaluate("document.querySelector('#bks').getBoundingClientRect().bottom<=document.querySelector('#bil').getBoundingClientRect().top+1"), 'jeda, bilah tidak menutupi video')
    ok(g.evaluate("(()=>{const a=document.querySelector('#bjd').getBoundingClientRect(),b=document.querySelector('#btb .t').getBoundingClientRect();return b.left-a.right})()") > 5, 'judul tidak bertabrakan dengan tombol'); g.evaluate("document.getElementById('bks').style.background='linear-gradient(#7CC8F2,#A9DB6B)'"); foto('05-pemutar')
    k('kanan', 'ok'); g.wait_for_timeout(300); ok(g.evaluate("__p.log.length") == 1, 'tombol berikutnya'); v = g.evaluate('__p.id'); g.evaluate('__p.t=100'); k('kembali'); k('kembali') if cur() == 'putar' else 0; ok(cur() == 'beranda' and g.evaluate('__c.layar') == 0, 'kembali, layar boleh mati'); ok(g.evaluate("v=>JSON.parse(__kv.r).pos[v]", v) == 100, 'posisi terakhir disimpan')
    k('ok'); g.wait_for_timeout(200); [(g.evaluate('__p.habis()'), g.wait_for_timeout(200)) for _ in range(3)]; ok(cur() == 'pesan' and 'nonton lagi' in g.inner_text('#psi'), 'setelah 3 video anak ditanya'); foto('06-lagi'); k('kembali'); ok(cur() == 'beranda', 'sudah dulu')
    k('ok'); g.wait_for_timeout(200); g.evaluate("__p.lain='orang_lain1';__geser=7000"); g.wait_for_timeout(2200); ok(cur() == 'beranda', 'video di luar pilihan langsung dihentikan'); g.evaluate('__geser=0')
    k('ok'); g.wait_for_timeout(200); g.evaluate('__p.rusak(150)'); g.wait_for_timeout(200); ok(cur() == 'putar' and g.evaluate('__p.log.length') == 1, 'video rusak dilewati'); k('kembali'); k('kembali') if cur() == 'putar' else 0
    # Kanal, acak, tahan, cari
    k('bawah', 'ok'); ok(cur() == 'kanal' and g.locator('#kis .v').count() == 12, 'isi kanal: 15 dikurangi prank, trailer, dan 1 video baru'); foto('07-kanal')
    j = g.inner_text('.f .nm'); g.evaluate("Tv0.tombol('ok',true,false)"); g.wait_for_timeout(800); ok(g.locator('.thn').count() == 1, 'tahan: petunjuk muncul'); g.screenshot(path=str(F / '08-tahan.png')); g.wait_for_timeout(800); g.evaluate("Tv0.tombol('ok',false,false)"); ok(g.locator('#kis .v').count() == 11 and j not in g.inner_text('#kis') and cur() == 'kanal', 'video disembunyikan, tidak terputar')
    k('atas'); k('kanan') if 'acak' not in atr('data-f') else 0; k('ok'); g.wait_for_timeout(200); ok(cur() == 'putar', 'putar acak'); k('kembali'); k('kembali') if cur() == 'putar' else 0; ok(cur() == 'kanal', 'kembali ke kanal'); k('kembali'); ok(cur() == 'beranda' and atr('data-f') == 'k', 'fokus kembali ke kanal tadi')
    g.evaluate("document.querySelector('[data-f=cari]').click()"); ok(cur() == 'cari', 'cari'); [g.click('#ckb [data-a="%s"]' % c) for c in 'semut']; ok(g.locator('#chs .v').count() > 5 and all('Semut' in x for x in g.locator('#chs .nm').all_inner_texts()), 'hasil cari'); k('kanan', 'kanan', 'kanan', 'kanan', 'kanan', 'kanan'); ok(atr('data-f') == 'v', 'remote masuk ke hasil'); foto('09-cari'); k('kiri', 'kiri', 'kiri'); ok(atr('data-f') == 'ch', 'remote kembali ke huruf'); k('kembali')
    # Waktu
    g.evaluate("document.querySelector('[data-f=v]').click()"); g.wait_for_timeout(200)
    masuk = lambda: (g.evaluate("document.querySelector('.lyr.on [data-f=pinortu]').click()"), k(*'1234'), g.wait_for_timeout(250))
    k('kembali'); k('kembali') if cur() == 'putar' else 0
    def atur(js): g.evaluate("js=>{const w=JSON.parse(__kv.w||'null')||{hari:'2026-12-28',tambah:0,urut:0,jeda:0,bebas:0};Object.assign(w,js);localStorage.setItem('kv',JSON.stringify(Object.assign(__kv,{w:JSON.stringify(w)})))}", js); g.reload(); g.wait_for_timeout(900)
    atur({'pakai': 2500, 'urut': 0}); ok(g.evaluate("document.body.dataset.w") == '1' and 'Sisa 19 menit' in g.inner_text('#ssa'), 'matahari mulai turun'); foto('10-siang'); atur({'pakai': 3200}); ok(g.evaluate("document.body.dataset.w") == '2', 'langit senja'); foto('11-senja')
    atur({'pakai': 3598}); k('ok'); g.wait_for_timeout(3400); ok(cur() == 'putar' and 'terbenam' in g.inner_text('#tst'), 'boleh menamatkan video'); g.evaluate('__p.habis()'); g.wait_for_timeout(200); ok(cur() == 'pesan' and 'selesai' in g.inner_text('#psi'), 'lalu selesai'); foto('12-selesai'); g.reload(); g.wait_for_timeout(300); ok(cur() == 'pesan', 'buka ulang tidak mengakali batas')
    k('ok'); ok(cur() == 'pin', 'tambah waktu perlu PIN'); k(*'9999'); g.wait_for_timeout(200); ok('Sisa 4' in g.inner_text('#pps'), 'PIN salah'); k(*'1234'); g.wait_for_timeout(250); ok(cur() == 'ortu' and 'Waktu nonton' in g.inner_text('#is'), 'langsung ke waktu'); foto('13-waktu'); g.click('[data-f=tambah][data-a="15"]'); k('kembali'); ok(cur() == 'beranda' and 'Sisa 15 menit' in g.inner_text('#ssa'), 'waktu bertambah 15 menit')
    atur({'pakai': 1200, 'urut': 1200, 'tambah': 0}); k('ok'); g.wait_for_timeout(200); g.evaluate('__p.habis()'); g.wait_for_timeout(200); ok('Istirahatkan mata' in g.inner_text('#psi') and 'Lanjut lagi dalam' in g.inner_text('#psi'), 'istirahat mata'); foto('14-istirahat'); g.evaluate('__geser=121000'); g.wait_for_timeout(1300); ok(cur() == 'beranda', 'lanjut setelah 2 menit'); g.evaluate('__geser=0')
    # Area Ayah Bunda
    g.evaluate("()=>{const s=JSON.parse(__kv.s),r=JSON.parse(__kv.r||'{}'),v=k=>JSON.parse(__kv['v:'+k.id]).isi[4];r.hari={};[42,55,0,61,38,70,20].forEach((m,i)=>{const d=new Date(Date.now()-(6-i)*864e5);r.hari['2026-12-'+('0'+d.getDate()).slice(-2)]={total:m*60,kat:{iman:m*24,cerita:m*18,belajar:m*12,lagu:m*6}}});r.isi=s.kanal.filter(k=>k.tampil).slice(0,6).map((k,i)=>({id:v(k).id,judul:v(k).judul,kanal:k.id,detik:200+i*60,t:Date.now()-i*36e5}));localStorage.setItem('kv',JSON.stringify(Object.assign(__kv,{r:JSON.stringify(r)})))}"); g.reload(); g.wait_for_timeout(900); ok(g.locator('[data-q=lagi]').count() == 6, 'tonton lagi'); k('bawah', 'bawah'); g.wait_for_timeout(700); ok(g.evaluate("(()=>{const r=document.querySelector('.f').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()") and atr('data-q') == 'lagi', 'baris ketiga bergulir masuk layar'); foto('14b-lagi'); k('atas'); g.wait_for_timeout(700); ok(g.evaluate("document.querySelector('#beranda .gulung').scrollTop") < 5, 'naik lagi, langit tampil utuh')
    masuk(); ok(cur() == 'ortu' and g.locator('.kt').count() == 30, '30 kanal bawaan'); foto('15-kanal'); k('kanan'); ok(atr('data-f') in ('ketikk', 'kt'), 'remote masuk ke isi'); n = g.locator('.kt.on').count(); g.click('.kt.on >> nth=0'); ok(g.locator('.kt.on').count() == n - 1, 'kanal dimatikan'); g.click('.kt >> nth=0')
    g.click('[data-f=ketikk]'); foto('16-ketik'); [g.click('#ktb [data-a="%s"]' % c) for c in 'tidakada']; g.click('[data-f=thc]'); g.wait_for_timeout(200); ok('tidak ditemukan' in g.inner_text('#thp'), 'kanal salah dijelaskan'); [g.click('#ktb [data-a="<"]') for _ in range(8)]; [g.click('#ktb [data-a="%s"]' % c) for c in 'baru']; g.click('[data-f=thc]'); g.wait_for_timeout(250); ok('ditambahkan' in g.inner_text('#thp') and 'prank' in g.inner_text('#thp').lower(), 'rapor kanal: ' + g.inner_text('#thp')); k('kembali'); ok(g.locator('.kt').count() == 31, 'kanal baru masuk daftar')
    g.click('#mn [data-a=saring]'); ok('sedang ditahan' in g.inner_text('#is') and 'Disembunyikan' in g.inner_text('#is'), 'saringan'); foto('17-saringan'); n = g.locator('[data-f=izin]').count(); g.click('[data-f=izin] >> nth=0'); ok(g.locator('[data-f=izin]').count() <= n, 'izinkan'); g.click('[data-f=kembali]'); ok(g.locator('[data-f=kembali]').count() == 0, 'kembalikan')
    g.click('#mn [data-a=lapor]'); ok('Laporan' in g.inner_text('#is') and g.locator('.br').count() >= 1, 'laporan'); foto('18-laporan'); g.click('#mn [data-a=lain]'); foto('19-lain')
    for _ in range(12): k('bawah')
    ok(cur() == 'ortu', 'menu bisa dilalui remote'); g.click('#mn [data-a=hp]'); ok(g.locator('#qr svg').count() == 1, 'kode QR'); foto('20-hp-tv')
    # HP: perintah langsung
    def hp(o): g.evaluate("o=>{window.__j={};Tv0.hp('n',JSON.stringify(o))}", o); g.wait_for_function('window.__j.n'); return g.evaluate('window.__j.n')
    ok(hp({'aksi': 'isi'}).get('masuk'), 'HP tanpa PIN ditolak'); ok('salah' in hp({'aksi': 'masuk', 'pin': '0000'}), 'HP PIN salah'); r = hp({'aksi': 'masuk', 'pin': '1234'}); tk = r['token']; ok(len(r['kanal']) == 31, 'HP masuk')
    ok('Shorts' in hp({'aksi': 'tambah', 'token': tk, 'url': 'https://youtube.com/shorts/abcdefghijk'})['salah'], 'HP: Shorts ditolak'); r = hp({'aksi': 'tambah', 'token': tk, 'url': 'https://youtu.be/abcdefghijk'}); ok(r['kanal'][0]['nama'] == 'Pilihan Ayah Bunda', 'HP: video tunggal')
    r = hp({'aksi': 'anak', 'token': tk, 'nama': 'Aisyah', 'pesan': 'Jangan lupa minum, ya. Bunda sayang kamu.<b>'}); ok(r['pesanAnak'].startswith('Jangan'), 'HP: pesan'); hp({'aksi': 'kata', 'token': tk, 'kata': 'semut, balon'}); cd = hp({'aksi': 'cadang', 'token': tk})['berkas']; ok('kunci' not in cd['setelan'] and 'sidik' not in json.dumps(cd), 'cadangan tanpa kunci dan PIN'); ok('salah' in hp({'aksi': 'pulih', 'token': tk, 'berkas': {'a': 1}}), 'cadangan palsu ditolak'); ok(hp({'aksi': 'pulih', 'token': tk, 'berkas': cd}).get('ok'), 'cadangan dipulihkan')
    k('kembali'); ok(cur() == 'beranda' and 'Aisyah' in g.inner_text('#slm') and '<b>' in g.inner_text('#psn') and 'Semut' not in g.inner_text('#bwh'), 'nama, pesan, dan kata terlarang berlaku'); ok('salah' in hp({'aksi': 'isi', 'token': tk}), 'token mati setelah layar HP ditutup'); foto('21-beranda-nama')
    k('kembali'); ok('Tutup' in g.inner_text('#psi'), 'tanya sebelum tutup'); k('ok'); ok(cur() == 'beranda', 'batal tutup')
    # Nama kanal berubah
    g.evaluate("()=>{const s=JSON.parse(__kv.s);s.kanal.find(k=>k.nama==='Nussa').asli='Nama Lama';localStorage.setItem('kv',JSON.stringify(Object.assign(__kv,{s:JSON.stringify(s),'v:UCV2jNjJEtO0Hr3b1Es3xPJg':''})))}"); g.reload(); g.wait_for_timeout(900); ok('Nussa' not in g.inner_text('#bwh'), 'kanal yang berganti nama ditahan'); masuk(); ok('Nussa ditahan' in g.inner_text('#is'), 'orang tua diberi tahu'); g.click('[data-f=sah]'); k('kembali'); ok('Nussa' in g.inner_text('#bwh'), 'diizinkan lagi')
    # Internet putus
    g.evaluate("localStorage.setItem('kv',JSON.stringify(Object.fromEntries(Object.entries(__kv).filter(x=>x[0].indexOf('v:')&&x[0]!=='pil'))))"); g.add_init_script("__c.putus=1"); g.reload(); g.wait_for_timeout(900); ok('Periksa internet TV' in g.inner_text('#tst'), 'internet putus dijelaskan'); foto('22-putus')
    kv = g.evaluate('__kv')
    # Malam dan ukuran layar lain
    def lain(w, h, jam, nama, sentuh=False):
        global g0; x = buka(w, h, jam, sentuh); x.evaluate("kv=>localStorage.setItem('kv',JSON.stringify(Object.assign(kv,{w:''})))", kv); x.reload(); x.wait_for_timeout(2600); x.screenshot(path=str(F / (nama + '.png'))); return x
    x = lain(1280, 720, 21, '23-tidur'); ok('tidur' in x.inner_text('#psi'), 'jam tidur'); lain(1920, 1080, 10, '24-1080'); x = lain(800, 360, 10, '25-hp', True); ok(x.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'muat di HP')
    # Halaman HP sungguhan
    h = br.new_page(viewport={'width': 390, 'height': 844}); h.on('pageerror', lambda e: err.append(str(e)))
    def api(x):
        o = json.loads(x.request.post_data); z = {'ok': True, 'pesan': '', 'nama': 'Aisyah', 'pesanAnak': 'Bunda sayang kamu', 'kata': ['balon'], 'kunci': False, 'versi': '0.1.0', 'kategori': [['iman', 'Iman & akhlak']], 'kanal': [{'id': 'a', 'nama': 'Riko <b>', 'tampil': True, 'sendiri': True}]}
        if o['aksi'] == 'masuk': z['token'] = 't'
        if o['aksi'] == 'tambah': z['pesan'] = 'Kanal ditambahkan.'
        x.fulfill(body=json.dumps({'salah': 'PIN belum tepat.'} if o.get('pin') == '0000' else z), content_type='application/json')
    h.route('**/*', lambda x: x.fulfill(body=(A / 'app/src/main/assets/hp.html').read_text(), content_type='text/html') if x.request.url.endswith('8787/') else api(x) if x.request.url.endswith('/api') else x.abort())
    h.goto('http://192.168.1.23:8787/'); h.fill('#ip', '0000'); h.click('#fp button'); h.wait_for_timeout(150); ok('belum tepat' in h.inner_text('#m') and h.is_hidden('#isi'), 'halaman HP: PIN salah'); h.fill('#ip', '1234'); h.click('#fp button'); h.wait_for_timeout(150); ok(h.is_visible('#isi') and h.input_value('#ps') == 'Bunda sayang kamu' and 'Riko <b>' in h.inner_text('#dk'), 'halaman HP: masuk'); h.fill('#u', '@nussa'); h.click('#bt'); h.wait_for_timeout(150); ok(h.input_value('#u') == '' and 'ditambahkan' in h.inner_text('#m'), 'halaman HP: tambah'); h.screenshot(path=str(F / '26-hp-halaman.png'))
    ok(err == [], 'tanpa galat JavaScript %s' % err[:3])
print('%d uji, %d gagal' % (jumlah, len(gagal))); sys.exit(1 if gagal else 0)
