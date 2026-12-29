import Link from "next/link";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import styles from "./studio.module.css";

const topics = [
  ["awal", "Mulai dari ringkasan", "/studio", [
    "Pilih angka di Ringkasan untuk membuka proyek, sertifikasi, artikel terbit atau kotak masuk. Di ponsel, ketuk nama bagian di bawah Hadi Studio untuk membuka menu.",
    "Label Lokal berarti perubahan tersimpan di komputer ini. Versi di Vercel punya penyimpanan sendiri. Lihat situs membuka tab baru untuk memeriksa hasil setelah menyimpan.",
    "Ikon Daftar dan Galeri di samping pencarian mengubah tampilan artikel atau entri portofolio. Setiap halaman memuat hingga sembilan entri. Gunakan panah di bagian bawah untuk berpindah halaman.",
    "Pesan hijau menandakan berhasil. Jika ada pesan merah, perbaiki kolom yang disebutkan lalu coba lagi. Simpan perubahan sebelum berpindah menu.",
  ]],
  ["profil", "Profil, judul, menu dan kontak", "/studio?tab=profile", [
    "Gunakan tautan di atas formulir untuk berpindah bagian. Atur nama, sapaan, logo, perkenalan, judul, label menu dan deskripsi untuk mesin pencari. Nama dan kata sorotan pada beranda memakai latar biru.",
    "Isi email tujuan, foto dan tautan media sosial HTTPS. Periksa semua kolom bertanda bintang, lalu pilih Simpan perubahan. Batal mengembalikan isian ke versi tersimpan. Teks halaman blog diatur di Tampilan blog.",
  ]],
  ["portofolio", "Pendidikan, proyek, karier, sertifikasi dan teknologi", "/studio?tab=projects", [
    "Pilih menu sesuai konten dan tekan Tambah. Gunakan pensil untuk mengedit, panah untuk mengubah urutan, dan tempat sampah untuk menghapus. Pencarian hanya menyaring daftar di editor. Panah mengubah urutan daftar lengkap.",
    "Masukkan sekolah, program studi, periode dan logo untuk pendidikan. Pada karier, isi jabatan, organisasi dan periode. Untuk teknologi, pilih baris pertama atau kedua dan gunakan ikon persegi.",
    "Proyek memakai bingkai 4:3. Isi nama, tahun, deskripsi singkat dan tautan bila ada. Sertifikasi memakai gambar pratinjau dan bisa disertai PDF atau tautan kredensial. Teks yang panjang diringkas pada kartu, data lengkap tetap tersimpan.",
  ]],
  ["media", "Mengunggah gambar dan PDF", "/studio?tab=certifications", [
    "Pilih Unggah berkas atau tempel URL HTTPS langsung. Gunakan JPG, PNG atau WebP hingga 4 MB per berkas. PDF hanya untuk dokumen sertifikasi. Tunggu unggahan selesai, lalu simpan formulir.",
    "Gunakan gambar horizontal 16:9 untuk sampul blog agar bagian penting tidak terpotong. Gambar proyek, logo sekolah dan sertifikat ditampilkan utuh di dalam bingkai.",
    "Siapa pun yang memiliki URL dapat membuka unggahan, termasuk gambar draf. Hindari berkas rahasia. Menghapus entri tidak menghapus berkas yang mungkin dipakai di tempat lain.",
  ]],
  ["artikel", "Menulis, menyimpan dan menerbitkan artikel", "/studio?edit=new", [
    "Pilih Tulis artikel. Isi judul lalu Simpan draf untuk menyimpan secara privat. Slug adalah alamat di belakang /blog/. Kosongkan untuk membuatnya dari judul atau isi dengan huruf kecil, angka dan tanda hubung. Mengubah slug memutus tautan lama.",
    "Lengkapi ringkasan dan isi sebelum terbit. Pilih ilustrasi atau unggah sampul. Isi teks alternatif jika gambar menyampaikan informasi. Pratinjau menampilkan hasil dengan gaya artikel publik. Pilih Lanjut menulis untuk mengedit lagi.",
    "Terbitkan membuat artikel terlihat di blog dan sitemap. Perbarui menyimpan revisi. Tarik ke draf menyembunyikannya. Urutan mengikuti penerbitan pertama. Hapus artikel memindahkannya ke Sampah.",
  ]],
  ["format", "Format, warna, perataan dan spasi", "/studio?edit=new", [
    "Blok kata dalam isi artikel dan pilih Tebal (Ctrl+B), Miring (Ctrl+I), Garis bawah atau Coret. Di Mac gunakan tombol Command. Editor menampilkan penanda Markdown. Contohnya **penting** akan menjadi tebal di pratinjau.",
    "Arahkan penunjuk ke ikon untuk melihat fungsinya. Blok kata atau frasa, buka ikon warna dan tekan Warnai pilihan. Gunakan warna gelap di latar putih. Ikon perataan mengatur posisi paragraf. Ikon jarak baris membuka pengaturan spasi.",
    "Ikon H membuat subjudul. Gunakan daftar untuk beberapa baris. Ikon rantai menambahkan tautan ke teks terpilih. Menu tiga titik berisi kutipan, daftar bernomor, coretan, kode dan pemisah.",
    "Tekan Enter dua kali untuk paragraf baru. Dua spasi di akhir baris lalu Enter membuat baris baru. Jarak baris 1,5× berarti tinggi baris satu setengah kali ukuran huruf. Jarak paragraf 1 em menambah sela sebesar ukuran huruf. Keduanya berlaku untuk seluruh isi artikel.",
  ]],
  ["foto", "Menyisipkan foto di tengah tulisan", "/studio?edit=new", [
    "Letakkan kursor di dalam isi artikel, lalu pilih ikon gambar. Unggah gambar atau tempel URL HTTPS, isi deskripsi alternatif, pilih posisi dan lebar 25%, 50%, 75% atau 100% dari kolom tulisan.",
    "Saat memilih berkas, geser foto di bingkai dan gunakan Zoom. Sampul memakai rasio 16:9. Foto isi bisa memakai rasio asli, persegi, lanskap atau potret. Tekan Terapkan untuk mengunggah potongan baru atau Gunakan asli untuk mengunggah tanpa memotong.",
    "Untuk memotong ulang, tekan Potong di bawah alamat gambar. Pada foto yang sudah disisipkan, klik di baris Markdown gambar lalu buka ikon gambar dan pilih Perbarui foto setelah mengedit. Jika situs lain membatasi pemotongan, unggah berkas dari perangkat.",
    "Tekan Sisipkan foto. Gambar mendapat baris sendiri di antara teks sebelum dan sesudah kursor. Periksa Pratinjau. Untuk memindahkan foto, potong dan tempel seluruh baris gambar. Hapus baris itu untuk mengeluarkannya dari artikel.",
  ]],
  ["blog", "Tampilan blog dan arti Read next", "/studio?tab=blogSettings", [
    "Susun awal judul, kata yang disorot dan akhir judul. Misalnya isi masing-masing dengan Catatan, teknologi dan saya. Hanya teknologi yang memperoleh warna latar pilihan Anda. Kosongkan sorotan untuk judul polos. Deskripsi muncul di bawah judul.",
    "Beranda menampilkan hingga 3 artikel terbaru secara bawaan (0–12). Halaman /blog menampilkan semua artikel terbit. Pencarian muncul jika ada lebih dari satu artikel.",
    "Read next berarti bacaan berikutnya. Bawaannya 1 artikel lain (0–6). Setelah artikel paling lama, urutan kembali ke yang terbaru. Artikel aktif dan draf tidak ikut. Ubah label sesuai selera atau isi jumlah 0 untuk menyembunyikan bagian tersebut.",
  ]],
  ["cv", "Mengisi dan menerbitkan CV", "/studio?edit=cv", [
    "CV disunting terpisah dari beranda. Isi identitas lalu buka bagian yang ingin diubah. Gunakan Teks saja untuk ringkasan dan keahlian. Gunakan Daftar entri untuk pendidikan, pengalaman dan sertifikasi. Hanya jenis daftar yang memiliki tombol Tambah entri.",
    "Pindahkan urutan dengan panah. Untuk kembali ke teks saja, hapus entri di bagian tersebut. Maksimal 20 bagian, 30 entri per bagian dan 12 halaman PDF. Gunakan huruf Latin yang bisa ditampilkan Helvetica.",
    "Buat CV baru mengosongkan editor. Periksa Pratinjau PDF lalu pilih Terbitkan CV. Semua isian akan terlihat di /cv dan /cv/pdf. Perubahan yang belum terbit hanya ada di tab ini. Versi publik sebelumnya bisa dipulihkan dari Sampah.",
  ]],
  ["pesan", "Membaca dan membalas pesan", "/studio?tab=messages", [
    "Cari nama, email atau isi pesan. Buka pesan untuk menandainya dibaca. Pilih Tandai belum dibaca jika masih perlu ditindaklanjuti. Balas via email membuka aplikasi email dan Anda sendiri yang mengirim balasan.",
    "Notifikasi Gmail bersifat opsional. Pesan tetap tersimpan di kotak masuk jika penyimpanan terhubung meski notifikasi email gagal.",
  ]],
  ["sampah", "Memulihkan sebelum 30 hari", "/studio?tab=trash", [
    "Cari entri di Sampah dan pilih Pulihkan sebelum batas waktu WIB. Artikel kembali dengan status sebelumnya. Jika slug sudah terpakai, ubah slug artikel aktif lebih dahulu. Pemulihan CV mengganti seluruh CV publik dan menyimpan versi yang diganti.",
    "Setelah 30 hari data tidak bisa dipulihkan. Pembersihan harian menghapus rekaman kedaluwarsa dari penyimpanan. Berkas unggahan terpisah dan salinan cadangan tidak ikut dibersihkan.",
  ]],
  ["akun", "Kode OTP, Cloudflare dan akun Google", "/studio?tab=security", [
    "Masukkan enam digit dari Google Authenticator. Setelah verifikasi Cloudflare selesai, Studio memeriksa kode secara otomatis. Masuk dengan akun Google yang sesuai dalam lima menit.",
    "Kode berubah setiap 30 detik. Jika ditolak, periksa pengaturan waktu otomatis di ponsel. Setelah lima kesalahan, tunggu lima menit.",
    "Pemilik dapat membuka Keamanan, mengisi email Google, lalu memilih Tambah akun. Minta pengelola memindai QR dengan Google Authenticator secara pribadi. QR hanya muncul satu kali.",
    "Jika pengelola kehilangan perangkat atau melewatkan QR, cabut akses lalu tambahkan lagi. Pencabutan langsung menutup sesi akun tersebut. Pemulihan akun pemilik dijelaskan di STUDIO-LOGIN.md.",
    "Sesi berlaku delapan jam. Gunakan Keluar saat selesai. Bila sesi habis saat menyunting, masuk kembali di tab baru sebelum menyimpan perubahan.",
  ]],
];

export default function Guide() {
  return (
    <div className={styles.guide}>
      <h1>Panduan CMS</h1>
      <p>Pilih topik untuk melihat langkahnya. Tautan ke editor terbuka di tab baru.</p>
      {topics.map(([id, title, href, paragraphs]) => (
        <details key={id} id={id} open={id === "artikel"}>
          <summary>{title}<ChevronDownIcon aria-hidden /></summary>
          {paragraphs.map(text => <p key={text}>{text}</p>)}
          <Link href={href} prefetch={false} target="_blank" rel="noopener noreferrer">Buka di Studio ↗</Link>
        </details>
      ))}
    </div>
  );
}
