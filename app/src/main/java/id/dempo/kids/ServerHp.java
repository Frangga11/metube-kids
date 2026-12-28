package id.dempo.kids;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;

/** Server kecil untuk halaman HP. Hanya hidup selama layar "Atur lewat HP" terbuka. Tidak memakai kelas Android, jadi bisa diuji di komputer. */
public class ServerHp {
    /** Menerima isi JSON dari HP dan mengembalikan jawaban JSON. */
    public interface Penjawab { String jawab(String isi) throws Exception; }

    private static final int MAKS = 1000000, SERENTAK = 8;
    private final byte[] halaman;
    private final Penjawab penjawab;
    private final java.util.concurrent.Semaphore jatah = new java.util.concurrent.Semaphore(SERENTAK);
    private volatile ServerSocket pintu;

    public ServerHp(byte[] halaman, Penjawab penjawab) { this.halaman = halaman; this.penjawab = penjawab; }

    public synchronized int mulai() throws IOException {
        if (pintu != null) return pintu.getLocalPort();
        ServerSocket s;
        try { s = new ServerSocket(8787); } catch (IOException e) { s = new ServerSocket(0); }
        pintu = s;
        final ServerSocket ini = s;
        Thread t = new Thread(new Runnable() { public void run() {
            while (!ini.isClosed()) try {
                final Socket k = ini.accept();
                if (!jatah.tryAcquire()) { k.close(); continue; }
                new Thread(new Runnable() { public void run() {
                    try { k.setSoTimeout(10000); layani(k); } catch (Exception e) { /* sambungan putus */ }
                    finally { jatah.release(); try { k.close(); } catch (IOException e) { /* sudah tertutup */ } }
                }}).start();
            } catch (IOException e) { /* pintu ditutup */ }
        }});
        t.setDaemon(true);
        t.start();
        return s.getLocalPort();
    }

    public synchronized void henti() {
        if (pintu != null) try { pintu.close(); } catch (IOException e) { /* abaikan */ }
        pintu = null;
    }

    private static String baris(InputStream in) throws IOException {
        StringBuilder b = new StringBuilder();
        for (int c; (c = in.read()) != -1 && c != '\n'; ) {
            if (c != '\r') b.append((char) c);
            if (b.length() > 4096) throw new IOException("baris terlalu panjang");
        }
        return b.toString();
    }

    private void layani(Socket k) throws Exception {
        InputStream in = k.getInputStream();
        String[] minta = baris(in).split(" ");
        int panjang = 0;
        boolean kita = false;
        String h;
        for (int n = 0; !(h = baris(in)).isEmpty(); n++) {
            if (n > 80) return;
            String l = h.toLowerCase(java.util.Locale.US);
            if (l.startsWith("content-length:")) try { panjang = Integer.parseInt(l.substring(15).trim()); } catch (NumberFormatException e) { return; }
            // Tajuk ini tidak bisa dikirim situs lain tanpa izin, jadi tab lain di HP tidak bisa memerintah TV.
            if (l.startsWith("x-kebun:")) kita = true;
        }
        if (minta.length > 1 && minta[0].equals("GET") && minta[1].equals("/")) { kirim(k, "200 OK", "text/html", halaman); return; }
        if (minta.length < 2 || !minta[0].equals("POST") || !minta[1].equals("/api") || !kita) { kirim(k, "404 Not Found", "text/plain", new byte[0]); return; }
        if (panjang <= 0 || panjang > MAKS) { kirim(k, "413 Too Large", "application/json", "{\"salah\":\"Berkasnya terlalu besar.\"}".getBytes("UTF-8")); return; }
        ByteArrayOutputStream b = new ByteArrayOutputStream(panjang);
        byte[] p = new byte[8192];
        for (int r; panjang > 0 && (r = in.read(p, 0, Math.min(p.length, panjang))) > 0; panjang -= r) b.write(p, 0, r);
        if (panjang > 0) return;
        kirim(k, "200 OK", "application/json", penjawab.jawab(b.toString("UTF-8")).getBytes("UTF-8"));
    }

    private static void kirim(Socket k, String kode, String jenis, byte[] isi) throws IOException {
        OutputStream o = k.getOutputStream();
        o.write(("HTTP/1.1 " + kode + "\r\nContent-Type: " + jenis + "; charset=utf-8\r\nContent-Length: " + isi.length
            + "\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
        o.write(isi);
        o.flush();
    }
}
