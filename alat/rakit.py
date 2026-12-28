"""Merakit web/ menjadi dua halaman di assets, dan menggambar ikon bila diminta (--ikon, butuh Playwright)."""
import base64, json, pathlib, re, sys
A = pathlib.Path(__file__).resolve().parent.parent
W, O = A / 'web', A / 'app/src/main/assets'
b = lambda p: (W / p).read_text(encoding='utf-8')
NAMA = re.search(r'name="nama">([^<]+)<', (A / 'app/src/main/res/values/nilai.xml').read_text()).group(1)
VERSI = re.search(r'^VERSI_NAMA=(.+)$', (A / 'gradle.properties').read_text(), re.M).group(1)
G = lambda d: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'
IKON = dict(
    cari=G('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>'),
    gembok=G('<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    putar=G('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), jeda=G('<path d="M8.5 6v12M15.5 6v12" stroke-width="4"/>'),
    mundur=G('<path d="M18 6v12L9 12zM6 6v12" fill="currentColor"/>'), maju=G('<path d="M6 6v12l9-6zM18 6v12" fill="currentColor"/>'),
    kecil=G('<path d="M4 9.5v5h3l5 4v-13l-5 4zM16 12h5"/>'), besar=G('<path d="M4 9.5v5h3l5 4v-13l-5 4zM16 12h5M18.5 9.5v5"/>'),
    cc=G('<rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="M7 14.5h5M15 14.5h2"/>'),
    ringkas=G('<rect x="3.5" y="3.5" width="7.5" height="9" rx="2"/><rect x="14" y="3.5" width="6.5" height="5.5" rx="2"/><rect x="3.5" y="15.5" width="7.5" height="5" rx="2"/><rect x="14" y="12" width="6.5" height="8.5" rx="2"/>'),
    kanal=G('<rect x="3" y="5" width="18" height="12.5" rx="3"/><path d="M8.5 21h7"/>'), waktu=G('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>'),
    saring=G('<path d="M4 5.5h16l-6.2 7.2V19l-3.6-1.8v-4.5z"/>'), lapor=G('<path d="M5 20v-6M12 20V5M19 20v-9" stroke-width="3.4"/>'), hp=G('<rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M11 18h2"/>'),
    lain=G('<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/>'), keluar=G('<path d="M14 4.5H7.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14M11 12h9.5M17 8.5l3.5 3.5-3.5 3.5"/>'),
    suka=G('<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z"/>'), sukaan=G('<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z" fill="currentColor"/>'),
    kado=G('<rect x="3.5" y="8" width="17" height="4.5" rx="1.4"/><path d="M5.5 12.5V20h13v-7.5M12 8v12M12 8S7 8 7 5.4C7 3 11 3.2 12 8zM12 8s5 0 5-2.6C17 3 13 3.2 12 8z"/>'),
    panah=G('<path d="M9 5.5l6.5 6.5L9 18.5"/>'), cek=G('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>'), tambah=G('<path d="M12 5v14M5 12h14" stroke-width="3"/>'), stop=G('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'), tanya=G('<path d="M12 4l9 15.5H3zM12 10v4M12 16.8v.1"/>'),
    mata=G('<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>'))
huruf = ''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}" % (n, w, base64.b64encode((W / 'huruf' / f).read_bytes()).decode())
                for n, w, f in [('Baloo 2', 700, 'baloo2-700.woff2'), ('Lexend', 400, 'lexend-400.woff2'), ('Lexend', 600, 'lexend-600.woff2')])
h = b('index.html')
for k, v in [('HURUF', huruf), ('GAYA', b('gaya.css')), ('ANGKASA', b('angkasa.html')), ('LOGO', b('logo.svg')), ('MATAHARI', b('matahari.svg').strip()), ('QR', b('qrcode.js')), ('INTI', b('inti.js')), ('SUMBER', b('sumber.js')), ('LAYAR', b('layar.js')),
             ('I_CARI', IKON['cari']), ('I_GEMBOK', IKON['gembok']), ('IKON', json.dumps(IKON)), ('NAMA', NAMA), ('VERSI', VERSI)]:
    h = h.replace('__' + k + '__', v)
O.mkdir(parents=True, exist_ok=True)
(O / 'index.html').write_text(h, encoding='utf-8')
(O / 'hp.html').write_text(b('hp.html').replace('__NAMA__', NAMA), encoding='utf-8')
print('halaman dirakit:', NAMA, VERSI, len(h) // 1024, 'KB')

if '--ikon' in sys.argv:
    from playwright.sync_api import sync_playwright
    H, L = b('helm.svg'), b('logo.svg')
    langit = lambda w, h, r=0: '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1A2A7A"/><stop offset=".55" stop-color="#3B3AA8"/><stop offset="1" stop-color="#8A4FC9"/></linearGradient><clipPath id="c"><rect width="%d" height="%d" rx="%d"/></clipPath></defs><g clip-path="url(#c)"><rect width="%d" height="%d" fill="url(#g)"/>' % (w, h, r, w, h)
    bintang = lambda t: ''.join('<circle cx="%d" cy="%d" r="%s" fill="#fff"/>' % x for x in t)
    def ikon(r): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%%" height="100%%">%s%s<circle cx="256" cy="640" r="260" fill="#4CC3FF"/><path d="M60 470q90-70 170-20t150-20q60 0 90 50v60H60z" fill="#8EE04E"/><svg x="64" y="52" width="384" height="384" viewBox="-17 -17 174 174">%s</svg></g></svg>' % (langit(512, 512, r), bintang([(66, 92, 7), (120, 46, 4), (440, 78, 8), (468, 180, 4), (40, 210, 5), (400, 40, 4)]), H)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def foto(html, w, t, ke, skala=1):
            g = br.new_page(viewport={'width': w, 'height': t}, device_scale_factor=skala); g.set_content('<style>%s*{margin:0}body{background:transparent;overflow:hidden}</style>%s' % (huruf, html)); g.wait_for_timeout(300)
            (A / ke).parent.mkdir(parents=True, exist_ok=True); g.screenshot(path=str(A / ke), omit_background=True); g.close()
        for d, n in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]: foto('<div style="width:%dpx;height:%dpx">%s</div>' % (n, n, ikon(112)), n, n, 'app/src/main/res/drawable-%s/ikon.png' % d)
        foto('<div style="width:512px;height:512px">%s</div>' % ikon(112), 512, 512, 'docs/ikon.png')
        ban = '<div style="position:relative;width:320px;height:180px;overflow:hidden"><svg width="320" height="180">%s%s<circle cx="296" cy="172" r="52" fill="#6F4FD0"/><circle cx="282" cy="150" r="9" fill="#8A6BE6"/><circle cx="10" cy="160" r="34" fill="#4CC3FF"/><path d="M-20 150q30-16 60 4" stroke="#8EE04E" stroke-width="10" fill="none"/></g></svg><div style="position:absolute;left:42px;top:3px;width:236px">%s</div></div>' % (langit(320, 180), bintang([(30, 26, 1.6), (60, 70, 1), (292, 30, 1.8), (270, 84, 1), (18, 84, 1.2), (304, 96, 1.3)]), L)
        foto(ban, 320, 180, 'app/src/main/res/drawable-xhdpi/banner.png', 2)
        br.close()
    print('ikon digambar')
