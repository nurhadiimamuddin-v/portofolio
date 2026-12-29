# Portofolio Nur Hadi Imamuddin

## Blog dan CMS

- `/blog` menampilkan satu artikel perkenalan saat pertama dibuka. Pencarian judul atau ringkasan muncul ketika ada lebih dari satu artikel terbit.
- `/blog/[slug]` menampilkan artikel lengkap. Draf dan alamat yang tidak ditemukan menghasilkan 404.
- `/cv` menampilkan CV publik dengan pembaca PDF, kontrol zoom, dan mode teks. `/cv/pdf` menyajikan PDF dan `/cv/pdf?download=1` mengunduhnya.
- `/studio` adalah CMS untuk satu pengelola. Sesi berlaku delapan jam.
- [Panduan lengkap di dalam CMS](http://localhost:3000/studio?tab=guide) tersedia setelah masuk. Di ponsel, ketuk nama bagian di bawah logo H untuk membuka menu.

### Mengelola portofolio

Buka [Hadi Studio](http://localhost:3000/studio) dan masuk dengan kata sandi pengelola dan kode enam digit Google Authenticator. **Ringkasan** menampilkan jumlah proyek, sertifikasi, artikel terbit dan pesan belum dibaca.

- **Profil & tampilan** mengatur teks, logo, foto, navigasi, judul, informasi kontak, media sosial dan deskripsi saat tautan dibagikan. Perubahan mengikuti tata letak publik yang sudah ada.
- **Pendidikan**, **Proyek**, **Karier**, **Sertifikasi** dan **Teknologi** mendukung tambah, cari, edit, urutkan dan hapus. Setelah disimpan, perubahan terlihat di situs publik. Berkas JPG, PNG, WebP serta dokumen sertifikat PDF dibatasi 4 MB per berkas. Anda juga bisa menggunakan URL HTTPS. Berkas yang sudah diunggah dapat dibuka oleh siapa pun yang memiliki URL. Menghapus entri dari daftar tidak menghapus berkas yang mungkin digunakan entri lain.
- **Pesan** menerima kiriman dari formulir kontak. Buka untuk membaca, cari pesan, tandai belum dibaca, hapus, atau gunakan **Balas via email** untuk membuka aplikasi email. Bila `EMAIL_USER` dan `EMAIL_PASS` Gmail diatur, aplikasi mengirim pemberitahuan ke alamat email di profil. Setel `CONTACT_EMAIL_DISABLED=1` untuk menonaktifkan pemberitahuan selama pengujian.
- **Keamanan** menampilkan status verifikasi dua langkah. Untuk mengganti kata sandi, masukkan kata sandi sekarang, kata sandi baru 10–256 karakter dan konfirmasi. Perubahan menutup semua sesi. Hash scrypt di penyimpanan privat kemudian menggantikan kata sandi awal untuk login berikutnya. Simpan rahasia sesi di luar Git.

Konten beranda dan CV disunting terpisah. Misalnya, untuk memasukkan pendidikan ke PDF, buka **Curriculum Vitae**, lalu sunting bagian pendidikan.

### Mengubah Curriculum Vitae

Masuk ke `/studio` dan pilih **Curriculum Vitae**. Ubah identitas atau buka salah satu bagian untuk menyunting teks, periode, dan entri. **Buat CV baru** mengosongkan editor setelah konfirmasi. Versi publik tetap tersedia sampai penggantinya diterbitkan. Satu CV dapat terbit pada satu waktu.

Pilih **Pratinjau PDF** untuk memeriksa tata letak dan mengunduh contoh. Pilih **Terbitkan CV** untuk memperbarui halaman dan PDF publik. Isian yang belum diterbitkan hanya ada di tab editor. Semua kolom yang diisi, termasuk alamat, kontak, dan nomor sertifikat, akan terlihat oleh pengunjung.

Pilih jenis **Teks saja** untuk ringkasan atau keahlian. Pilih **Daftar entri** untuk menambahkan pengalaman, pendidikan atau sertifikasi. Untuk mengubah daftar menjadi teks, hapus entri di bagian tersebut terlebih dahulu. Maksimal 20 bagian dan 30 entri per bagian.

Data awal di `src/data/cv.json` ikut bersama kode proyek. Perubahan CMS tersimpan di `.blog/cv.json` untuk mode lokal atau `portfolio/blog/cv.json` untuk Vercel Blob privat. Perubahan lokal tidak otomatis tersalin ke Vercel. Setiap penerbitan menyimpan versi sebelumnya di Sampah. Hindari menyalin seluruh objek penyimpanan ke kode karena bisa berisi versi lama.

Pembuat PDF mengatur ulang baris dan halaman secara otomatis, dengan batas 12 halaman A4. Gunakan teks Latin yang didukung font Helvetica. Jika ada karakter yang tidak didukung, editor akan meminta penggantian karakter sebelum terbit. Jalankan `npm test` untuk memeriksa aturan CMS dan PDF.

### Menjalankan di komputer sendiri

1. Jalankan `npm ci` dan `npm run cms:setup`. Skrip menambahkan nilai acak ke `.env.local` untuk `CMS_PASSWORD`, `CMS_SESSION_SECRET`, `CMS_TOTP_SECRET` dan `CRON_SECRET` yang belum ada. Nilai lama dipertahankan. Simpan cadangan rahasia di pengelola kata sandi.
2. Jalankan `npm run cms:qr` di terminal pribadi. Script membaca kunci dari `.env.local` dan membuat QR secara lokal. Buka [Google Authenticator](https://support.google.com/accounts/answer/1066447?hl=id), pilih **+** lalu **Pindai kode QR**. Jika tampilan QR terpotong, perlebar terminal atau masukkan kunci `CMS_TOTP_SECRET` secara manual dengan jenis **Berdasarkan waktu**. Jangan bagikan QR, tangkapan layar, atau berkas rahasia. Tutup terminal setelah selesai.
3. Jalankan ulang `npm run dev`. Di [CMS lokal](http://localhost:3000/studio), masukkan kata sandi pengelola lalu kode enam digit **Hadi Studio**. Jika kata sandi awal diawali `scrypt:`, masukkan kata sandi asli yang dipilih saat penyiapan. Kode berganti tiap 30 detik. Satu kode hanya dapat dipakai satu kali.
4. Tahap verifikasi berlaku lima menit. Jika waktunya habis, ulangi dari kata sandi. Lima kode salah dalam lima menit memblokir login selama lima menit. Periksa waktu otomatis ponsel, akun yang dipilih dan kunci server bila kode baru selalu ditolak.

**Ganti perangkat atau kunci.** Jika masih punya kunci yang sama, jalankan kembali `npm run cms:qr` untuk memindai ulang. Jika perangkat hilang atau kunci bocor, hapus hanya baris `CMS_TOTP_SECRET` dari `.env.local`, jalankan `npm run cms:setup` lalu `npm run cms:qr`, pasangkan perangkat baru, dan mulai ulang server. Ganti juga kunci pada lingkungan Vercel yang terdampak dan deploy ulang. Pergantian kunci menutup sesi lama. Kunci tidak ditampilkan melalui halaman web.

Jika `posts.json` belum ada, blog memakai artikel terbit “Halo, saya Hadi” dari `src/data/posts.mjs`. Setelah disimpan, isi CMS menjadi acuan meskipun semua artikel ditarik atau dihapus. Data lokal tersimpan dalam folder `.blog/` yang diabaikan Git, termasuk `portfolio.json`, `posts.json`, `cv.json`, `messages.json`, `credentials.json`, `otp.json` dan folder `media/`. Untuk pengujian lokal terpisah, jalankan server dengan `CMS_LOCAL_PROFILE=qa` tanpa token Blob. Data lokal tidak disinkronkan ke Vercel. Untuk menghindari perubahan pada data produksi, jangan gunakan token penyimpanan produksi saat menguji di komputer sendiri.

### Mengaktifkan pada proyek Vercel

Untuk peluncuran pertama, ikuti [daftar periksa Vercel](DEPLOY-VERCEL.md). Ada dua pilihan, yaitu memakai konten awal dari kode atau memindahkan perubahan lokal dengan `npm run cms:export`. Ekspor menyimpan salinan lokal termasuk draf dan tidak mengunggah apa pun.

1. Hubungkan repositori ke proyek Vercel. Gunakan preset **Next.js**, perintah build `npm run build` dan direktori keluaran bawaan. Sertakan `vercel.json`, kode CMS, aset dan lockfile. Aplikasi memakai Server Actions dan Route Handlers. Folder statis `out/` tidak menjalankan CRUD.
2. Di **Storage**, buat atau hubungkan **Blob** dengan akses **Private** ke Production. Gunakan toko terpisah untuk Preview. [Panduan Blob privat](https://vercel.com/docs/vercel-blob/private-storage).
3. Buka [Environment Variables](https://vercel.com/docs/environment-variables/managing-environment-variables) proyek dan pilih Production. Isi nilai di bawah. Hindari awalan `NEXT_PUBLIC_` untuk rahasia. Untuk kunci sesi dan cron, buat nilai acak yang berbeda dengan pengelola kata sandi atau jalankan `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` sekali untuk setiap rahasia di terminal pribadi.

| Variabel | Penggunaan |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Wajib untuk CRUD, pesan dan unggahan. Pastikan token baca/tulis berasal dari Blob privat yang terhubung. Kode ini mengecek nama variabel tersebut secara eksplisit. |
| `CMS_PASSWORD` | Kata sandi awal 10–256 karakter atau hash scrypt dari penyiapan. Setelah diganti di CMS, hash di `credentials.json` berlaku. |
| `CMS_SESSION_SECRET` | Kunci sesi acak minimal 32 karakter, berbeda dari kata sandi. |
| `CMS_TOTP_SECRET` | Wajib. Kunci Base32 32 karakter dari `cms:setup` yang dipasangkan ke Google Authenticator. Gunakan kunci terpisah untuk Production dan Preview. Pindai QR yang sesuai dengan tiap lingkungan. Tanpa kunci yang valid, halaman login terkunci. |
| `CRON_SECRET` | Wajib untuk pembersihan otomatis. Gunakan 32 byte acak dalam format base64url tanpa spasi. Isi nilainya saja, tanpa kata Bearer. |
| `SITE_URL` | Isi URL utama HTTPS jika domain berbeda dari `https://nurhadiimamuddin.com`. Digunakan oleh metadata dan sitemap. |
| `EMAIL_USER`, `EMAIL_PASS` | Opsional untuk notifikasi Gmail. Gunakan alamat pengirim dan sandi aplikasi. Tujuan mengikuti email Profil. |
| `CONTACT_EMAIL_DISABLED` | Setel ke `1` untuk menguji kotak masuk tanpa mengirim email. |

4. Deploy ulang ke Production. Periksa `/blog/halo-saya-hadi` bila memakai penyimpanan baru. Data lokal tidak otomatis ikut pindah. Tanpa token Blob, CMS di Vercel tidak dapat menyimpan perubahan.
5. Buka **Schedules → Cron Jobs**. Pastikan `/api/maintenance` aktif sesuai `vercel.json` dengan jadwal `0 17 * * *` (17.00 UTC, sekitar 00.00 WIB). Gunakan **View Logs** untuk memastikan status 200. Pada Hobby eksekusi dapat terjadi kapan saja dalam jam terjadwal. Vercel mengirim token otorisasi otomatis. Akses langsung dari browser menghasilkan 401. Jika cron menghasilkan 401, periksa `CRON_SECRET` Production lalu deploy ulang. Status 503 menandakan penyimpanan belum terhubung. [Konfigurasi cron](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) dan [ketepatan jadwal](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing).
6. Uji satu draf, satu unggahan, perubahan proyek, pemulihan dan pesan pengujian. Muat ulang dan periksa hasil di tab privat. Pastikan draf tidak terlihat di blog atau sitemap, gambar termuat dan PDF CV bisa dibuka. Gunakan Preview dengan Blob terpisah untuk pengujian yang tidak boleh terlihat publik.

CMS menyimpan data dalam objek JSON privat di `portfolio/blog/` dengan nama berkas yang sama seperti mode lokal. Unggahan disimpan di `portfolio/media/`. Cadangkan data ini dengan aman, termasuk pesan pribadi dan kredensial. Artikel berada di `portfolio/blog/posts.json`. Format ini ditujukan untuk blog pribadi kecil. Cadangkan objek tersebut sebelum mengganti penyimpanan. Versi artikel dan ETag mencegah perubahan yang lebih baru tertimpa. Saat terjadi konflik, salin teks yang belum tersimpan dan buka kembali versi terbaru.

### Menulis dan mengelola artikel

Daftar artikel dan entri portofolio menampilkan sembilan entri per halaman. Gunakan ikon **Daftar** atau **Galeri** di sebelah pencarian untuk mengubah tampilan. Pencarian mencakup seluruh halaman.

Pilih **Tulis artikel**. Judul cukup untuk membuat draf. Sebelum menerbitkan, tambahkan ringkasan dan isi. Slug otomatis berasal dari judul jika dikosongkan. Mengubah slug artikel terbit akan mengganti tautannya. Gunakan Markdown untuk subjudul, daftar, kode, tautan, dan gambar. Untuk sampul, pilih ilustrasi, unggah gambar atau isi alamat HTTPS gambar yang sudah dihosting. Alamat gambar lokal di `/images/` juga didukung.

Blok teks lalu gunakan ikon format atau Ctrl/Cmd+B dan Ctrl/Cmd+I. Pilih warna lalu **Warnai pilihan** untuk frasa di isi artikel. Ikon spasi membuka jarak baris dan paragraf. Enter dua kali memulai paragraf baru. Periksa **Pratinjau** sebelum terbit.

Klik di antara dua bagian teks, pilih ikon gambar, unggah atau tempel alamat HTTPS, tentukan teks alternatif, posisi serta lebar, lalu pilih **Sisipkan foto**. Saat memilih berkas, geser dan perbesar gambar untuk memotongnya. Sampul memakai rasio 16:9. Foto isi punya beberapa pilihan rasio. **Terapkan** mengunggah hasil baru, **Gunakan asli** mempertahankan berkas. Untuk mengubah foto, klik baris Markdown gambar, buka ikon gambar lalu pilih **Potong**. Setelah selesai, pilih **Perbarui foto**. Jika pemotongan gambar eksternal dibatasi kebijakan CORS situs asal, unggah berkas dari komputer.

Di **Tampilan blog**, isi awal judul, kata yang disorot, akhir judul, warna dan deskripsi. Sorotan boleh kosong. Beranda menampilkan 3 artikel terbaru secara bawaan (0–12). **Read next** menawarkan 1 artikel lain secara bawaan (0–6), mengikuti urutan terbit dari baru ke lama lalu kembali ke yang terbaru. Angka 0 menyembunyikan bagian terkait. Arsip blog memuat semua artikel terbit.

### Pemulihan selama 30 hari

**Tarik ke draf** menyembunyikan tulisan dari blog dan sitemap. **Hapus** memindahkan artikel, entri portofolio atau pesan ke **Sampah**. Pilih **Pulihkan** sebelum tenggat WIB untuk mengembalikan data. Artikel terbit kembali terlihat. Jika slug bertabrakan, ubah slug artikel aktif dahulu. Pemulihan CV mengganti seluruh CV publik dan mengarsipkan versi yang diganti.

Hak pemulihan berakhir setelah 30 × 24 jam. Penulisan berikutnya pada berkas terkait atau cron harian menghapus rekaman kedaluwarsa dari JSON. Di komputer lokal, membuka Sampah juga menjalankan pembersihan. File media yang dapat dipakai bersama, salinan cadangan dan data awal dalam kode tidak ikut dihapus.

### Verifikasi

Jalankan `npm test`, `npm run lint` dan `npm run build` sebelum deploy.
