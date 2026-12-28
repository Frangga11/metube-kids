# Rancangan meTube Kids

## Kalau saya orang tuanya

Saya tidak akan bertanya "bagaimana memblokir semua yang buruk?", karena daftar keburukan tidak ada habisnya. Saya akan bertanya "apa saja yang saya izinkan?", lalu membuat sisanya bekerja sendiri. Dari situ lahir lima prinsip:

1. **Izinkan sedikit, bukan melarang banyak.** Anak hanya melihat kanal yang dipilih.
2. **Saringan bekerja tanpa ditunggui.** Orang tua cukup membaca laporan, bukan menonton semua video.
3. **Berhenti tanpa pertengkaran.** Anak melihat matahari turun, boleh menamatkan video, lalu diajak bermain.
4. **Layar mengajak kembali ke dunia nyata.** Tidak ada putar otomatis tanpa akhir.
5. **Keluarga pemilik datanya.** Tanpa akun, pelacak, server, atau sakelar jarak jauh.

## Peta saringan

Setiap video melewati lapisan ini berurutan. Yang gagal di satu lapisan tidak tampil.

| Lapisan | Yang diperiksa | Tanpa kunci API | Jenis keputusan |
| --- | --- | --- | --- |
| 1 | Kanal ada di daftar pilihan | Ya | 🟡 orang tua |
| 2 | Nama kanal tidak mendadak berubah (tanda diretas atau dijual) | Ya | 🟢 otomatis |
| 3 | Bukan video yang disembunyikan orang tua | Ya | 🟡 orang tua |
| 4 | Bukan khusus dewasa, privat, atau dilarang disematkan | Perlu kunci | 🟢 otomatis |
| 5 | Bukan Shorts | Ya | 🟢 otomatis |
| 6 | Bukan siaran langsung dan tidak terlalu panjang | Perlu kunci | 🟢 otomatis |
| 7 | Judul bebas kata seram, kekerasan, dewasa, tiruan, dan promosi | Ya | 🟢 otomatis |
| 8 | Kanal tambahan harus bertanda "untuk anak" | Perlu kunci | 🟢 otomatis |
| 9 | Sudah tayang minimal 2 hari | Ya | 🟢 otomatis |
| 10 | Video yang berputar memang yang dipilih, dicek setiap detik | Ya | 🟢 otomatis |

**Batasnya:** aplikasi membaca judul dan data video, bukan isi gambarnya. Video buruk berjudul manis dari kanal terpilih masih bisa lolos. Karena itu pemilihan kanal tetap keputusan terpenting.

## Alur

```mermaid
flowchart LR
  A[Kanal pilihan] --> B[Ambil daftar video tiap 6 jam] --> C{Lolos saringan?}
  C -- tidak --> D[Ditahan, terlihat di menu Saringan]
  C -- ya --> E[Pilihan hari ini, seimbang 4 jenis]
  E --> F[Anak menonton] --> G{Waktu masih ada?}
  G -- ya --> H[Istirahat mata tiap 20 menit] --> F
  G -- habis --> I[Tamatkan video, matahari terbenam, ajakan bermain]
  F --> J[Laporan 7 hari]
```

## Materi tontonan

Empat jenis yang digilir merata di "Pilihan hari ini": **iman & akhlak, cerita, belajar, lagu & gerak**. Ada 30 kanal bawaan, sama dengan daftar di KanalKu, yang otomatis disaring menurut usia. Penyusunannya 🟡 judgment berdasarkan reputasi dan jenis kanal, bukan hasil menonton seluruh isinya.

| Usia | Kanal tampil | Hari biasa | Akhir pekan |
| --- | --- | --- | --- |
| 2-4 tahun | 25 | 30 menit | 45 menit |
| 5-7 tahun | 22 | 60 menit | 75 menit |
| 8 tahun ke atas | 6 | 60 menit | 90 menit |

Batas usia 2-4 tahun berada di bawah anjuran WHO, yaitu paling lama 1 jam sehari dan lebih sedikit lebih baik. Angka usia lain adalah judgment dan bisa diubah.

## Tampilan

- **Satu gagasan utama:** langit di atas kebun teh Gunung Dempo. Tinggi matahari = sisa waktu nonton.
- **Warna:** kebun `#17795A`, tinta `#0E3B36`, kunyit `#FFC53D`, daun `#A9DB6B`, langit `#8FD6F2`, kabut `#EFF8F1`.
- **Huruf:** Baloo 2 untuk judul, Lexend untuk teks karena dirancang supaya mudah dibaca.
- **Remote:** satu cincin kuning, bergerak tanpa jeda, tidak pernah keluar layar.
- **Pemutar:** bilah kendali di bawah video, tidak menutupinya.

## Susunan kode

| Berkas | Tugas |
| --- | --- |
| `web/inti.js` | Semua aturan: saringan, waktu, PIN, pilihan harian. Bisa diuji tanpa TV |
| `web/sumber.js` | Mengambil daftar video lewat RSS resmi atau YouTube Data API |
| `web/layar.js`, `gaya.css`, `index.html` | Tampilan TV |
| `web/hp.html` | Halaman HP |
| `LayarUtama.java` | Cangkang Android: remote, simpanan, internet |
| `ServerHp.java` | Server kecil untuk HP, hidup hanya saat layarnya terbuka |

## Tahapan

| Tahap | Isi | Status |
| --- | --- | --- |
| 0.1 | Semua fitur di atas, APK uji | Selesai dibuat, menunggu uji di TV |
| 0.2 | Perbaikan dari hasil uji di Mi TV Stick dan Polytron | Berikutnya |
| 0.3 | Tombol pembaruan di dalam aplikasi, profil per anak | Direncanakan |
| 1.0 | Rilis bertanda tangan | Setelah semua uji TV lolos |
