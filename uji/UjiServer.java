import id.dempo.kids.ServerHp;
import java.io.*;
import java.net.*;

/** Menguji server HP lewat sambungan sungguhan, tanpa Android. */
public class UjiServer {
    static int gagal;
    static void ok(boolean b, String n) { System.out.println((b ? "ok " : "GAGAL ") + n); if (!b) gagal++; }
    static String[] minta(int p, String cara, String jalan, String isi, boolean kita) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL("http://127.0.0.1:" + p + jalan).openConnection(Proxy.NO_PROXY);
        h.setRequestMethod(cara);
        if (kita) h.setRequestProperty("X-Kebun", "1");
        if (isi != null) { h.setDoOutput(true); h.getOutputStream().write(isi.getBytes("UTF-8")); }
        int r = h.getResponseCode();
        InputStream in = r < 400 ? h.getInputStream() : h.getErrorStream();
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        if (in != null) for (int c; (c = in.read()) >= 0; ) o.write(c);
        return new String[]{String.valueOf(r), o.toString("UTF-8")};
    }
    public static void main(String[] x) throws Exception {
        ServerHp s = new ServerHp("halaman é".getBytes("UTF-8"), new ServerHp.Penjawab() { public String jawab(String i) { return "{\"gema\":" + i + "}"; } });
        int p = s.mulai();
        ok(p == s.mulai(), "mulai dua kali memakai pintu yang sama");
        ok(minta(p, "GET", "/", null, false)[1].equals("halaman é"), "halaman terbuka");
        ok(minta(p, "POST", "/api", "{\"a\":\"é\"}", true)[1].equals("{\"gema\":{\"a\":\"é\"}}"), "perintah dijawab");
        ok(minta(p, "POST", "/api", "{}", false)[0].equals("404"), "tanpa tajuk khusus ditolak");
        ok(minta(p, "GET", "/api", null, true)[0].equals("404") && minta(p, "GET", "/../x", null, true)[0].equals("404"), "alamat lain ditolak");
        Socket k = new Socket("127.0.0.1", p);
        k.getOutputStream().write("POST /api HTTP/1.1\r\nX-Kebun: 1\r\nContent-Length: 99999999\r\n\r\n".getBytes());
        ok(new BufferedReader(new InputStreamReader(k.getInputStream())).readLine().contains("413"), "berkas raksasa ditolak");
        s.henti();
        Thread.sleep(300);
        boolean tutup = false;
        try { minta(p, "GET", "/", null, false); } catch (IOException e) { tutup = true; }
        ok(tutup, "pintu tertutup setelah selesai");
        System.exit(gagal);
    }
}
