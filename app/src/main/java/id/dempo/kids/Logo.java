package id.dempo.kids;

import java.io.IOException;
import java.io.InputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Mencari alamat logo di halaman kanal, dari penanda pratinjau tautan (Open Graph) yang dipasang YouTube sendiri. */
public class Logo {
    private static final Pattern POLA = Pattern.compile(
        "(?:<meta property=\"og:image\" content=\"|<link rel=\"image_src\" href=\"|<link itemprop=\"thumbnailUrl\" href=\")(https://yt3\\.(?:googleusercontent|ggpht)\\.com/[^\"]{10,300})\"");

    static String cari(InputStream in) throws IOException {
        try {
            StringBuilder b = new StringBuilder();
            byte[] p = new byte[32768];
            int total = 0;
            for (int r; total < 3000000 && (r = in.read(p)) > 0; ) {
                total += r;
                b.append(new String(p, 0, r, "ISO-8859-1"));
                Matcher m = POLA.matcher(b);
                if (m.find()) return m.group(1).replace("&amp;", "&").replaceAll("=s\\d+", "=s240");
                // Cukup ekornya yang disimpan, untuk penanda yang terpotong di antara dua bacaan.
                if (b.length() > 1000) b.delete(0, b.length() - 1000);
            }
            throw new IOException("logo tidak ada");
        } finally { in.close(); }
    }
}
