# Mengaktifkan login Hadverse

Buka Studio di [komputer lokal](http://localhost:3000/studio) atau [situs publik](https://www.nurhadiimamuddin.my.id/studio) setelah konfigurasi selesai. Saat belum masuk, `/studio` mengarahkan ke `/studio/{code}` dengan 250 karakter acak dan cookie HttpOnly yang berlaku 10 menit. Gunakan tab yang sama. Membuka `/studio` lagi akan memulai verifikasi baru. URL saja tidak memberikan akses. Isi enam kotak dengan kode Google Authenticator. Studio memeriksa kode otomatis setelah Cloudflare Turnstile selesai. Selanjutnya, pilih **Sign in with Google**. Gunakan akun yang dipasangkan dengan OTP tadi.

Hanya **nurhadiimamuddin@gmail.com** yang mendapat akses awal sebagai pemilik. Tidak ada pendaftaran publik. Pemilik dapat menambah dan mencabut akses melalui **Security**. Akun tambahan bisa mengubah konten dan CV, mengunggah media, membaca pesan, serta mengelola Sampah. Tambahkan hanya orang yang Anda percayai.

### Kunci yang perlu disiapkan

| Sumber | Yang disalin | Nama variabel |
| --- | --- | --- |
| [Google Auth Platform](https://console.cloud.google.com/auth/clients) | Client ID dari aplikasi web | `GOOGLE_CLIENT_ID` |
| [Cloudflare Turnstile](https://dash.cloudflare.com/) | Sitekey dari widget | `TURNSTILE_SITE_KEY` |
| Widget Cloudflare yang sama | Secret key untuk verifikasi di server | `TURNSTILE_SECRET_KEY` |
| Terminal pribadi saat menjalankan `npm run cms:setup` | Skrip membuat kunci OTP dan sesi bila belum ada | `CMS_TOTP_SECRET` dan `CMS_SESSION_SECRET` |

Google Authenticator menghasilkan kode sekali pakai dari kunci OTP milik Studio. Google Auth Platform menangani pemilihan akun setelah kode diterima. Keduanya memakai pengaturan berbeda. Anda tidak memerlukan Google API Key, OAuth Client Secret, ataupun Cloudflare Global API Key.

Contoh produksi di bawah memakai `www.nurhadiimamuddin.my.id`. Periksa alamat akhir di browser setelah pengalihan domain. Bila situs menetap di domain tanpa `www`, gunakan domain tersebut secara konsisten di Google, Cloudflare, dan Vercel.

## 1. Siapkan akses pemilik

1. Jalankan perintah berikut dari folder proyek. Jika dependensi sudah terpasang, lewati `npm ci`.

   ```powershell
   npm ci
   npm run cms:setup
   ```

2. Skrip melengkapi `CMS_SESSION_SECRET`, `CMS_TOTP_SECRET`, dan `CRON_SECRET` yang belum ada di `.env.local`. Nilai lama tetap dipakai. Simpan salinan aman di pengelola kata sandi.
3. Jika Google Authenticator sudah terpasang untuk kunci yang sama, gunakan entri lama tanpa perlu memindai ulang. Untuk ponsel baru jalankan `npm run cms:qr` di terminal pribadi. Di aplikasi Google Authenticator tekan **+ → Pindai kode QR**. Pilihan manual memakai nilai Base32 `CMS_TOTP_SECRET` dengan jenis berdasarkan waktu. Aktifkan pengaturan waktu otomatis ponsel.
4. Untuk server publik, pertahankan kunci produksi yang sudah dipasangkan. Jika belum ada, buat kunci terpisah di salinan lokal privat tanpa `.env.local` menggunakan dua perintah di atas. Pindai QR di salinan tersebut dan beri nama **Hadverse Produksi** agar mudah dibedakan dari akun lokal. Simpan kuncinya untuk langkah 5.

Jangan kirimkan QR, OTP, token, atau isi `.env.local` lewat chat. Hindari membagikan layar saat QR tampil. Jangan menaruh rahasia di variabel berawalan `NEXT_PUBLIC_`.

## 2. Buat Client ID Google

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dengan akun pemilik. Pilih proyek yang akan digunakan atau buat proyek baru.
2. Buka **Google Auth Platform → Branding**. Bila diminta, pilih **Get started**. Isi nama aplikasi **Hadverse**, alamat dukungan dan kontak pengembang. Jika perlu, cantumkan domain resmi `nurhadiimamuddin.my.id`. Lengkapi informasi yang diminta konsol dan simpan.
3. Pada **Audience**, pilih **External** agar akun Gmail pribadi bisa digunakan. Saat aplikasi masih dalam mode **Testing**, tambahkan email pemilik dan akun penguji melalui **Test users** bila tersedia. Daftar pengguna Google ini terpisah dari izin yang dikelola Studio. Lihat [petunjuk penyiapan layar persetujuan](https://developers.google.com/workspace/guides/configure-oauth-consent).
4. Di **Clients → Create client**, pilih **Web application**. Beri nama misalnya **Hadverse Web**.
5. Masukkan alamat berikut di **Authorized JavaScript origins**. Buat satu entri per baris, tanpa `/studio` dan tanpa garis miring di akhir.

   ```text
   http://localhost
   http://localhost:3000
   https://www.nurhadiimamuddin.my.id
   ```

6. Simpan dengan **Create** dan salin **Client ID** yang berakhiran `.apps.googleusercontent.com`. Studio memakai tombol resmi Google dengan popup dan callback JavaScript. Biarkan **Authorized redirect URIs** kosong untuk integrasi ini. Client Secret tidak diperlukan.
7. Bila akan memakai origin lain seperti domain Preview tetap, daftarkan origin itu juga dan sesuaikan konfigurasi Cloudflare serta `STUDIO_ORIGIN` di lingkungan tersebut. Pisahkan klien produksi dan lokal jika menginginkan konfigurasi terpisah.

Ikuti [petunjuk Google Identity Services](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) untuk pengaturan origin. Studio menggunakan [tombol Google](https://developers.google.com/identity/gsi/web/reference/js-reference) dan [verifikasi ID token di server](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Server mencocokkan tanda tangan, penerbit, Client ID, masa berlaku, nonce, dan email terverifikasi. Saat login pertama yang berhasil, Studio menyimpan ID akun Google untuk login berikutnya.

## 3. Buat widget Cloudflare Turnstile

1. Masuk ke [Cloudflare Dashboard](https://dash.cloudflare.com/) lalu cari **Turnstile** di akun Anda. Pilih **Add widget**.
2. Beri nama **Hadverse Production**. Di **Hostname management** tambahkan `www.nurhadiimamuddin.my.id`. Masukkan nama host saja. Hilangkan protokol, port dan path.
3. Pilih **Managed**. Biarkan **Pre-clearance** nonaktif. Buat widget dan simpan **Sitekey** serta **Secret key** sebagai satu pasangan.
4. Buat widget kedua bernama **Hadverse Local** untuk hostname `localhost`. Gunakan pasangan lokal di `.env.local`. Cloudflare mendukung [hostname lokal untuk pengembangan](https://developers.cloudflare.com/turnstile/troubleshooting/testing/). Kunci contoh pengujian otomatis dari Cloudflare sengaja ditolak oleh aplikasi ini.
5. Jika halaman punya aturan CSP atau pemblokir konten, pastikan skrip dan frame dari `https://challenges.cloudflare.com` serta Google Identity Services dapat dimuat. Widget Managed dapat menyelesaikan pemeriksaan otomatis tanpa kotak centang.

Rujuk [pembuatan widget](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/) dan [pengaturan hostname](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/). Studio memeriksa token melalui [Siteverify di server](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) dengan hostname yang sesuai dan aksi `studio_otp`. Token sekali pakai berlaku hingga lima menit.

## 4. Aktifkan dan uji di komputer

Buka `.env.local` di akar proyek. Tambahkan atau perbarui empat baris berikut, tanpa menduplikasi nama variabel. Ganti contoh di dalam tanda kurung siku dengan nilai dari konsol.

```dotenv
STUDIO_ORIGIN=http://localhost:3000
GOOGLE_CLIENT_ID=[Client ID Google]
TURNSTILE_SITE_KEY=[Sitekey lokal]
TURNSTILE_SECRET_KEY=[Secret key lokal]
```

Pertahankan `CMS_SESSION_SECRET` acak minimal 32 karakter dan `CMS_TOTP_SECRET` sepanjang 32 karakter Base32 dari langkah 1. Hindari memakai token Blob produksi di komputer lokal. Tanpa token Blob, data lokal berada di `.blog/`.

1. Hentikan server lama dengan Ctrl+C jika masih berjalan. Jalankan `npm run dev` dan buka [http://localhost:3000/studio](http://localhost:3000/studio). Gunakan hostname dan port yang sama di browser, Google dan konfigurasi aplikasi.
2. Ketik enam digit dari Google Authenticator atau tempel seluruh kode di salah satu kotak. Selesaikan verifikasi Cloudflare bila diminta. Saat keduanya lengkap, Studio memeriksa kode secara otomatis.
3. Tombol Google baru muncul setelah kedua pemeriksaan berhasil. Selesaikan pemilihan akun dalam lima menit. Gunakan **nurhadiimamuddin@gmail.com** untuk login pertama.
4. Pastikan Overview tampil. Buka **Security** untuk memeriksa akun pemilik. Uji **Sign out** dan muat ulang halaman untuk memastikan sesi sudah berakhir.

Jika tombol Google tidak muncul, periksa pesan di bawah enam kotak. Jika waktu masuk habis, muat ulang halaman dan masukkan kode terbaru. Kode yang sudah diterima tidak dapat dipakai kembali.

## 5. Aktifkan di Vercel

Lengkapi pengaturan produksi sebelum menerbitkan kode baru agar Studio dapat diakses setelah deployment.

1. Di proyek Vercel, buka **Storage** dan hubungkan [Vercel Blob dengan akses Private](https://vercel.com/docs/vercel-blob/private-storage) ke Production. Pertahankan penyimpanan yang sudah berisi konten Anda. Pastikan variabelnya bernama `BLOB_READ_WRITE_TOKEN`.
2. Di **Settings → Environment Variables** pilih **Production** dan periksa variabel berikut. Gunakan nilai asli tanpa tanda kurung siku.

| Variabel | Nilai produksi |
| --- | --- |
| `STUDIO_ORIGIN` | `https://www.nurhadiimamuddin.my.id` |
| `GOOGLE_CLIENT_ID` | Client ID yang mengizinkan origin produksi |
| `TURNSTILE_SITE_KEY` | Sitekey widget produksi |
| `TURNSTILE_SECRET_KEY` | Secret key widget produksi |
| `CMS_SESSION_SECRET` | Kunci sesi privat dari langkah 1 |
| `CMS_TOTP_SECRET` | Kunci Authenticator pemilik untuk produksi |
| `BLOB_READ_WRITE_TOKEN` | Token Blob privat yang terhubung |
| `CRON_SECRET` | Kunci terpisah untuk pembersihan Sampah |
| `SITE_URL` | Alamat publik untuk metadata dan sitemap |

3. Biarkan `CMS_LOCAL_PROFILE` kosong. Pertahankan konfigurasi notifikasi email yang sudah ada. Untuk Preview, gunakan penyimpanan dan kunci terpisah. Akses Studio dibatasi pada satu origin yang ditentukan untuk tiap lingkungan.
4. Simpan variabel dan buat deployment baru dengan kode pembaruan ini. Jika kode sudah terpasang, pilih **Deployments → Redeploy**. Lihat [pengaturan variabel Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables).
5. Buka [Studio produksi](https://www.nurhadiimamuddin.my.id/studio) di jendela privat, masuk dengan akun pemilik dan pastikan label Local tidak muncul. Tambahkan akun pengelola di Studio produksi bila diperlukan. Perubahan akun lokal tidak tersinkron otomatis.

### Migrasi dari login lama

Sesi lama tidak berlaku. Kode baru mengabaikan `CMS_PASSWORD`, `credentials.json`, dan `otp.json`. Setelah login baru teruji, Anda dapat menghapus variabel kata sandi lama dari pengaturan lokal dan Vercel. Jangan hapus kunci Authenticator yang masih dipakai. Data akses berada di `.blog/access.json` atau `portfolio/blog/access.json` di Blob privat. File ini berisi data sensitif termasuk kunci Authenticator pengelola. Jangan memasukkannya ke repositori atau penyimpanan publik. Skrip `cms:export` hanya mengekspor konten dan media aktif.

## 6. Menambah dan mencabut akun

1. Masuk sebagai pemilik. Pilih **Security → Google email address**. Di ponsel, ketuk nama bagian di bawah Hadverse untuk membuka menu.
2. Isi alamat akun Google yang ingin diberi akses, lalu pilih **Add account**. Jika Google masih membatasi pengguna uji, periksa **Audience** di Google Auth Platform.
3. Minta pengelola memindai QR yang muncul dengan Google Authenticator pada perangkatnya sendiri. Pastikan hanya orang tersebut yang melihatnya. Pilih **Close QR code** setelah selesai. Studio tidak mengirim email undangan otomatis.
4. Pengelola membuka `/studio`, menggunakan kode OTP pribadinya, lalu masuk dengan email yang didaftarkan. Setiap orang memiliki QR terpisah. Sesi aktif selama delapan jam.
5. Untuk mengakhiri semua sesi pengelola, pilih **Revoke access** dan konfirmasi. Jika QR terlewat atau ponsel pengelola hilang, cabut lalu tambahkan kembali akun tersebut untuk menerbitkan QR baru. Akun pemilik tidak bisa dicabut dari Studio.

## 7. Mengganti kunci yang terekspos

Jika sebuah rahasia muncul di tangkapan layar, chat, atau tempat publik, segera ganti melalui konsol penyedia. Hindari mengirim rahasia pengganti lewat chat.

- **Google** — Buka **Google Auth Platform → Clients** dan pilih aplikasi web Anda. Pilih **Add secret**. Perbarui layanan lain yang memerlukan rahasia tersebut, lalu pilih **Disable** pada rahasia lama. Untuk Studio ini, pertahankan Client ID saja. Lihat [rotasi rahasia OAuth Google](https://support.google.com/googleapi/answer/6158849?hl=en).
- **Cloudflare** — Pilih widget di **Turnstile → Settings → Rotate Secret Key**. Perbarui `TURNSTILE_SECRET_KEY` di lingkungan yang memakai widget tersebut. Mulai ulang server lokal atau deploy ulang di Vercel. Cloudflare menjelaskan bahwa kedua kunci bisa sama-sama berlaku selama dua jam saat [rotasi Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/rotate-secret-key/).

## 8. Pemecahan masalah

| Gejala | Tindakan |
| --- | --- |
| Sign-in unavailable | Periksa origin, pasangan kunci Cloudflare, Client ID, kunci sesi, dan kunci OTP. Di Vercel periksa Blob privat. Mulai ulang server atau deploy ulang. |
| This sign-in link is no longer active | Aktifkan cookie dan buka ulang `/studio` dari browser yang sama. Gunakan tautan terbaru. |
| Formulir masih menunggu | Lengkapi enam digit dan tunggu Cloudflare. Jika widget kosong, periksa host, izin skrip, jaringan dan pemblokir konten. |
| Kode ditolak | Aktifkan waktu otomatis, periksa entri lingkungan yang dipilih dan tunggu kode berikutnya. Kode berubah tiap 30 detik. Lima kegagalan berturut-turut dari sumber yang sama dapat memicu jeda lima menit. |
| Google menampilkan origin_mismatch | Cocokkan protokol, subdomain www, hostname dan port dengan Authorized JavaScript origins dan STUDIO_ORIGIN. Pastikan popup diizinkan. |
| Akun ditolak | Gunakan email terdaftar dan OTP milik akun itu. Periksa Client ID dan akses server ke kunci publik Google. Ulangi dari OTP jika tantangan sudah kedaluwarsa. |
| Pemilik berganti ponsel | Pindai ulang QR dari kunci pemilik yang disimpan aman. Jika perangkat hilang atau rahasia bocor, buat kunci baru di salinan privat, pasangkan ulang dan perbarui CMS_TOTP_SECRET pada lingkungan terdampak. Ganti CMS_SESSION_SECRET bila semua sesi perlu dihentikan. |
| Penyimpanan gagal | Periksa koneksi ke Blob privat dan token baca/tulis. Saat terjadi konflik penyimpanan, muat ulang dan ulangi dengan kode OTP yang masih berlaku. |
