package id.dempo.kids;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.URL;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

/** Cangkang Android: simpanan, internet, remote, dan server HP. Semua aturan dan tampilan ada di folder web/. */
public class LayarUtama extends Activity {
    /** YouTube meminta pemutar menyebut identitas aplikasinya lewat alamat asal. */
    private static final String ASAL = "https://id.dempo.kids";
    private static final String PENGENAL = "Mozilla/5.0 (compatible; meTubeKids)";
    private final String kunci = UUID.randomUUID().toString();
    private final ExecutorService kerja = Executors.newFixedThreadPool(4);
    private final Map<String, BlockingQueue<String>> tunggu = new ConcurrentHashMap<String, BlockingQueue<String>>();
    private SharedPreferences simpan;
    private WebView web;
    private ServerHp server;
    private String sidikApk = "";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        simpan = getSharedPreferences("kebun", MODE_PRIVATE);
        try { web = new WebView(this); } catch (RuntimeException e) {
            TextView t = new TextView(this);
            t.setPadding(80, 80, 80, 80);
            t.setTextSize(22);
            t.setText("Android System WebView belum ada di perangkat ini. Pasang atau perbarui lewat Play Store, lalu buka lagi aplikasinya.");
            setContentView(t);
            return;
        }
        web.setBackgroundColor(0xFF17795A);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            // Tidak ada tautan yang boleh membawa anak keluar dari aplikasi. Hanya bingkai pemutar YouTube yang boleh dimuat.
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !u.startsWith("https://www.youtube-nocookie.com/embed/"); }
        });
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
        web.addJavascriptInterface(new Jembatan(), "Rumah");
        setContentView(web);
        try { web.loadDataWithBaseURL(ASAL + "/", new String(aset("index.html"), "UTF-8").replace("__KUNCI__", kunci), "text/html", "UTF-8", null); }
        catch (IOException e) { throw new RuntimeException(e); }
    }

    private byte[] aset(String n) throws IOException { return habiskan(getAssets().open(n), 4000000); }

    private static byte[] habiskan(InputStream in, int maks) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int r; o.size() < maks && (r = in.read(b)) > 0; ) o.write(b, 0, r);
            return o.toByteArray();
        } finally { in.close(); }
    }

    private static String petik(String t) { return JSONObject.quote(t).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"); }

    private void js(final String kode) {
        runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript("window.Tv0&&(" + kode + ")", null); } });
    }

    /** Bingkai YouTube juga bisa melihat objek ini, jadi setiap panggilan harus membawa kunci yang hanya diketahui halaman kita. */
    class Jembatan {
        @JavascriptInterface public String panggil(String k, String c, String a, String b) {
            if (!kunci.equals(k)) return "";
            try { return jalankan(c, a, b); } catch (Exception e) { return ""; }
        }
    }

    private String jalankan(String c, final String a, final String b) throws Exception {
        if (c.equals("baca")) return simpan.getString(a, "");
        if (c.equals("tulis")) { simpan.edit().putString(a, b).apply(); return ""; }
        if (c.equals("ambil") || c.equals("logo")) {
            final boolean logo = c.equals("logo");
            kerja.execute(new Runnable() { public void run() {
                boolean ok = true;
                String t;
                try { t = logo ? Logo.cari(unduhHalaman(b)) : unduh(b); } catch (Exception e) { ok = false; t = String.valueOf(e.getMessage()); }
                js("Tv0.hasil(" + petik(a) + "," + ok + "," + petik(t) + ")");
            }});
            return "";
        }
        if (c.equals("sidik")) {
            byte[] s = javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1").generateSecret(new javax.crypto.spec.PBEKeySpec(b.toCharArray(), a.getBytes("UTF-8"), 12000, 256)).getEncoded();
            return heks(s);
        }
        if (c.equals("layar")) {
            runOnUiThread(new Runnable() { public void run() {
                // Layar hanya dijaga menyala saat video diputar, jadi screensaver dan mati otomatis tetap bekerja.
                if (a.equals("1")) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }});
            return "";
        }
        if (c.equals("hpMulai")) return hpMulai();
        if (c.equals("hpHenti")) { hpHenti(); return ""; }
        if (c.equals("hpJawab")) { BlockingQueue<String> q = tunggu.get(a); if (q != null) q.offer(b); return ""; }
        if (c.equals("keluar")) { runOnUiThread(new Runnable() { public void run() { finish(); } }); return ""; }
        return "";
    }

    private static String heks(byte[] d) {
        StringBuilder s = new StringBuilder();
        for (byte x : d) s.append(String.format("%02X", x & 255));
        return s.toString();
    }

    /** Halaman kanal dibaca hanya sampai logonya ketemu, supaya hemat data. */
    private InputStream unduhHalaman(String id) throws Exception {
        if (!id.matches("UC[A-Za-z0-9_-]{22}")) throw new IOException("kanal ditolak");
        HttpURLConnection h = (HttpURLConnection) new URL("https://www.youtube.com/channel/" + id).openConnection();
        h.setConnectTimeout(10000);
        h.setReadTimeout(12000);
        h.setRequestProperty("User-Agent", PENGENAL);
        if (h.getResponseCode() != 200) { h.disconnect(); throw new IOException("halaman"); }
        return h.getInputStream();
    }

    /** Hanya dua alamat yang boleh dihubungi: YouTube dan API resminya. */
    private String unduh(String alamat) throws Exception {
        URL u = new URL(alamat);
        boolean api = u.getHost().equals("www.googleapis.com");
        if (!u.getProtocol().equals("https") || !(api || u.getHost().equals("www.youtube.com"))) throw new IOException("alamat ditolak");
        HttpURLConnection h = (HttpURLConnection) u.openConnection();
        try {
            h.setConnectTimeout(10000);
            h.setReadTimeout(12000);
            h.setRequestProperty("Accept-Language", "id,en;q=0.8");
            if (!api) h.setRequestProperty("User-Agent", PENGENAL);
            if (api) { h.setRequestProperty("X-Android-Package", getPackageName()); h.setRequestProperty("X-Android-Cert", sidikApk()); }
            int r = h.getResponseCode();
            if (r != 200) throw new IOException(String.valueOf(r));
            return new String(habiskan(h.getInputStream(), 4000000), "UTF-8");
        } finally { h.disconnect(); }
    }

    @SuppressWarnings("deprecation")
    private synchronized String sidikApk() throws Exception {
        if (sidikApk.isEmpty()) sidikApk = heks(java.security.MessageDigest.getInstance("SHA-1").digest(getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES).signatures[0].toByteArray()));
        return sidikApk;
    }

    // ---- Halaman HP ----
    private static String alamatWifi() throws IOException {
        for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces()))
            if (n.isUp() && !n.isLoopback()) for (InetAddress i : Collections.list(n.getInetAddresses()))
                if (i instanceof Inet4Address && i.isSiteLocalAddress()) return i.getHostAddress();
        return "";
    }

    private synchronized String hpMulai() throws IOException {
        String ip = alamatWifi();
        if (ip.isEmpty()) return "";
        if (server == null) server = new ServerHp(aset("hp.html"), new ServerHp.Penjawab() {
            public String jawab(String isi) throws Exception {
                String n = UUID.randomUUID().toString();
                BlockingQueue<String> q = new ArrayBlockingQueue<String>(1);
                tunggu.put(n, q);
                try {
                    js("Tv0.hp(" + petik(n) + "," + petik(isi) + ")");
                    String r = q.poll(40, TimeUnit.SECONDS);
                    return r == null ? "{\"salah\":\"TV terlalu lama menjawab. Coba lagi.\"}" : r;
                } finally { tunggu.remove(n); }
            }
        });
        return "http://" + ip + ":" + server.mulai();
    }

    private synchronized void hpHenti() { if (server != null) server.henti(); server = null; }

    // ---- Remote ----
    private static String nama(int c) {
        switch (c) {
            case KeyEvent.KEYCODE_DPAD_UP: return "atas";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "bawah";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "kiri";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "kanan";
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: case KeyEvent.KEYCODE_BUTTON_A: return "ok";
            case KeyEvent.KEYCODE_BACK: case KeyEvent.KEYCODE_ESCAPE: case KeyEvent.KEYCODE_BUTTON_B: return "kembali";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE: return "main";
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return "maju";
            case KeyEvent.KEYCODE_MEDIA_REWIND: return "mundur";
            default: return c >= KeyEvent.KEYCODE_0 && c <= KeyEvent.KEYCODE_9 ? String.valueOf(c - KeyEvent.KEYCODE_0) : null;
        }
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        String n = nama(e.getKeyCode());
        if (n == null || web == null) return super.dispatchKeyEvent(e);
        js("Tv0.tombol('" + n + "'," + (e.getAction() == KeyEvent.ACTION_DOWN) + "," + (e.getRepeatCount() > 0) + ")");
        return true;
    }

    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    // Tombol Home: video berhenti dan area Ayah Bunda terkunci lagi.
    @Override protected void onStop() {
        super.onStop();
        if (web == null) return;
        js("Tv0.jeda()");
        hpHenti();
        web.onPause();
    }

    @Override protected void onStart() {
        super.onStart();
        if (web == null) return;
        web.onResume();
        js("Tv0.lanjut()");
    }

    @Override protected void onDestroy() {
        kerja.shutdownNow();
        hpHenti();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
