# Peluncuran pertama Hadi Studio

CMS ada di `/studio`. Satu proyek Next.js menjalankan situs, editor, unggahan dan API. Gunakan penyimpanan terpisah untuk uji coba dan situs publik.

## 1. Siapkan kode

- Pastikan commit yang akan dideploy menyertakan `src/app/studio/`, `src/app/api/`, `src/lib/`, `src/data/`, `src/components/`, `public/`, `scripts/`, `package.json`, `package-lock.json`, konfigurasi Next.js dan `vercel.json`. Periksa `git status --short` agar berkas baru tidak tertinggal.
- Rahasiakan `.env.local`, seluruh `.blog/`, QR, dan token. Periksa `git ls-files -- .env.local .blog`. Hasilnya harus kosong. Folder `out/` berasal dari ekspor statis lama.
- Gunakan preset **Next.js**, direktori proyek yang berisi `package.json`, Node.js **22.x** atau **24.x**, serta Build Command `npm run build`. Biarkan Output Directory, Install Command dan Development Command mengikuti bawaan. Hapus override lama yang mengarah ke `out/`. Lihat [pengaturan build](https://vercel.com/docs/builds/configure-a-build) dan [versi Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## 2. Hubungkan penyimpanan

Di proyek Vercel, buka **Storage** dan hubungkan [Blob privat](https://vercel.com/docs/vercel-blob/private-storage) ke Production. Pastikan variabel hasil koneksi bernama tepat `BLOB_READ_WRITE_TOKEN`. Untuk Preview gunakan store privat lain dan kredensial uji sendiri. Biarkan variabel sistem Vercel aktif.

## 3. Isi Environment Variables

Masukkan nilai tanpa tanda kutip dan tanpa awalan `NEXT_PUBLIC_`. Simpan cadangan rahasia di pengelola kata sandi. Perubahan baru berlaku pada [deployment berikutnya](https://vercel.com/docs/environment-variables/managing-environment-variables).

| Nama | Nilai yang diperlukan pada Production |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Token baca/tulis untuk Blob privat proyek. |
| `STUDIO_ORIGIN` | Alamat Studio tanpa path, misalnya `https://www.nurhadiimamuddin.my.id`. |
| `GOOGLE_CLIENT_ID` | Client ID aplikasi web dari Google Auth Platform. |
| `TURNSTILE_SITE_KEY` | Sitekey widget Cloudflare Turnstile. |
| `TURNSTILE_SECRET_KEY` | Secret key pasangannya, hanya untuk server. |
| `CMS_SESSION_SECRET` | Nilai acak minimal 32 karakter, berbeda dari semua kunci lain. |
| `CMS_TOTP_SECRET` | Kunci Base32 32 karakter sesuai entri Google Authenticator. Kode enam digit selalu berubah dan hanya dipakai di halaman login. |
| `CRON_SECRET` | Rahasia acak terpisah untuk pembersihan Sampah. Masukkan nilainya saja tanpa kata Bearer. |
| `SITE_URL` | Alamat HTTPS situs publik tanpa path, misalnya `https://www.nurhadiimamuddin.my.id`. Periksa domain pada sitemap setelah deploy. |
| `EMAIL_USER`, `EMAIL_PASS` | Opsional. Alamat Gmail pengirim dan sandi aplikasi. Tujuan email mengikuti Profil. Pesan tetap masuk ke CMS jika Blob berfungsi. |

Untuk menyiapkan kunci berbeda bagi Production, jalankan `npm run cms:setup` di salinan proyek pribadi yang bersih setelah `npm ci`. Skrip hanya mengisi variabel yang belum ada. Jalankan `npm run cms:qr` di terminal pribadi, pindai dengan Google Authenticator dan beri label yang membedakan akun Production. Pastikan kunci yang dipasang di Vercel persis sama dengan yang dipindai. Lihat [konfigurasi lengkap, migrasi login dan pemulihan perangkat](STUDIO-LOGIN.md).

Kosongkan `CMS_LOCAL_PROFILE` di Vercel. Gunakan `CONTACT_EMAIL_DISABLED=1` hanya jika memang ingin menonaktifkan pengiriman email, misalnya di Preview.

## 4. Pilih konten awal

**Mulai dari kode.** Dengan Blob kosong, situs memakai portofolio dan CV bawaan. Tiga artikel berbahasa Inggris langsung terbit. Jika Blob sudah memiliki `portfolio/blog/posts.json`, situs mengikuti data tersebut.

**Pertahankan suntingan lokal.** Sebelum penyimpanan Production pertama, hentikan penyuntingan sebentar lalu jalankan `npm run cms:export` di proyek lokal yang berisi data asli. Perintah membuat folder baru di `.blog/export-…/` tanpa menghubungi Vercel. Salinan hanya berisi versi aktif, termasuk draf, serta media lokal yang masih dirujuk. Pesan masuk, riwayat Sampah, sesi dan sandi tidak disalin.

1. Tinjau CV, data kontak dan artikel. Untuk mempertahankan versi publik yang hanya mencantumkan kota dan email pada baris kontak, lewati unggahan `cv.json` apabila CV lokal berisi alamat lengkap atau nomor HP. Artikel berstatus `published` langsung tampil setelah dipindahkan.
2. Gunakan **store privat kosong**. Di peramban berkas Blob, buat struktur folder yang sama. Unggah media dahulu, lalu JSON. Pertahankan nama persis tanpa tambahan acak. Jangan ikut mengunggah folder induk `export-…`.
3. Pastikan path akhirnya `portfolio/blog/portfolio.json`, `portfolio/blog/posts.json`, `portfolio/blog/cv.json` dan `portfolio/media/<nama asli>` untuk berkas yang tersedia. Berkas JSON yang belum ada akan memakai data awal kode. Jangan menimpa store berisi suntingan produksi. [Panduan folder Blob](https://vercel.com/docs/vercel-blob).
4. Hindari mengunggah dokumen rahasia. Situs menyajikan media lewat URL publik `/api/media/…` walaupun penyimpanannya privat. Batas aplikasi 4 MB per berkas. Lihat [batas Vercel Functions](https://vercel.com/docs/functions/limitations).

## 5. Periksa sesudah deploy

- Masuk ke `/studio` dengan OTP dan Turnstile. Tunggu pemeriksaan otomatis, lalu masuk dengan akun Google pemilik. Pastikan label Lokal tidak muncul.
- Simpan draf dan unggah gambar. Muat ulang editor. Di jendela privat, pastikan draf belum ada di blog dan sitemap. Di Preview, uji penerbitan, edit, hapus dan pulihkan.
- Periksa beranda, detail sertifikat, `/blog`, `/cv`, `/cv/pdf?download=1` dan `/sitemap.xml`. Periksa pesan uji di Studio sebelum mengandalkan notifikasi Gmail.
- Pastikan jadwal `/api/maintenance` pada `vercel.json` terdaftar di Cron Jobs Production. Jadwal `0 17 * * *` berarti sekitar pukul 00.00 WIB. Di Hobby, eksekusi bisa berlangsung sepanjang jam itu. Periksa status 200 pada log pemanggilan terjadwal. Permintaan biasa tanpa otorisasi menghasilkan 401. Lihat [pengelolaan cron](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) dan [ketepatan jadwal](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing).
- Hak pemulihan berakhir setelah 30 × 24 jam. Cron atau penyimpanan berikutnya membuang rekaman kedaluwarsa. Berkas media yang dapat digunakan bersama tetap tersimpan.
- Jika login terkunci, periksa variabel login dan token Blob di lingkungan yang benar dan deploy ulang. Jika semua perubahan gagal tersimpan, cek token Blob privat dan log fungsi. Jika terjadi konflik versi, salin pekerjaan yang belum tersimpan lalu muat ulang.
