# Testing Website Kopi

Landing page mobile first untuk kedai fiktif **Kopi Senja Teduh**, dipakai sebagai pengganti Linktree di bio Instagram.

Halaman statis (`index.html` + `img/` + `fonts/`), tanpa build step. Isi: hero biru muda dengan kerumunan berjalan (`js/walkers.js`) dan status buka live, promo dengan hitung mundur, menu 3 kategori dengan panel detail dan keranjang (`js/menu.js`) yang checkout ke WhatsApp, ulasan, jam buka, lokasi, Instagram, dan tombol WhatsApp sticky. Di desktop halaman tergulir biasa: hero penuh, menu dua kolom, ulasan tiga kolom, jam buka dan lokasi berdampingan.

## Ganti konten sebelum dipakai untuk bisnis nyata

| Yang diganti | Cari di `index.html` |
|---|---|
| Nomor WhatsApp | `6281298723887` (format 62 tanpa angka 0 di depan, ada di beberapa tempat) |
| Menu dan harga | `data-item` dan `data-price` di tiap item, plus teks nama, deskripsi, dan harga |
| Best seller | `<span class="badge">Best Seller</span>` |
| Promo | section `<!-- PROMO`: teks, harga, `data-days` (0 Minggu sampai 6 Sabtu), `data-start` dan `data-end` (jam), dan pesan `promo:` di script |
| Ulasan | section `<!-- REVIEWS`: isinya **contoh**, ganti dengan ulasan asli pelanggan (dengan izin) dan rating asli |
| Jam buka | teks di section `#hours` dan angka jam di script (`8 * 60`, `22 * 60`, dst) |
| Alamat | `Jl. Contoh Senja` dan `Kecamatan Teduh` |
| Peta | komentar `Placeholder peta`, ganti SVG dengan iframe embed Google Maps |
| Link Maps | `maps/search/?api=1&query=` |
| Instagram | `kopisenjateduh` |
| Foto | file di `img/` (latte banner, 3 tile persegi 600x600, format WebP) |
| Galeri suasana | `img/gallery/g1.webp` sampai `g9.webp` (560x700, rasio 4:5) dan teks `alt` di section `<!-- GALERI -->` |
| Coretan judul | atribut `data-scribble="Kata"` di `<h2>`, atau `<span class="scribble" data-draw>` untuk teks biasa |
| Foto per menu | `data-img` (detail, 960x720) dan `data-thumb` (160x160) di `<li class="item">`, file di `img/menu/`. Sekarang memakai foto Pexels; ganti dengan foto produk asli kedai |
| Detail menu | objek `INFO` di `js/menu.js`: deskripsi panjang, label, jenis ilustrasi |

## Mode katalog (tanpa fitur pesan)

Untuk kedai yang tidak mau menerima pesanan lewat website, atau yang belum siap dengan WhatsApp. Menu, foto, detail, jam buka, lokasi, galeri, dan Instagram tetap ada. Yang hilang: tombol tambah dan jumlah, keranjang, checkout, dan semua link WhatsApp.

1. Lihat contohnya dengan menambahkan `?mode=katalog` di link, misalnya `https://testing-website-kopi.vercel.app/?mode=katalog`.
2. Jadikan bawaan untuk satu klien dengan mengubah `data-mode="order"` menjadi `data-mode="katalog"` di tag `<html>` pada `index.html`.
3. Di mode ini tombol utama berubah menjadi "Petunjuk Arah" (membuka Google Maps), kartu promo menampilkan "Sebutkan promo ini saat memesan di kedai", dan panel detail menu menampilkan "Tersedia di kedai".

## Tracking klik

Event yang dikirim ke Vercel Web Analytics: klik tombol (`wa_hero`, `wa_sticky`, `wa_promo`, `wa_checkout`, `maps`, `instagram`) dan alur belanja (`view_item`, `add_to_cart`, `open_cart`, `checkout`).

1. Di dashboard project Vercel, buka tab Analytics, klik Enable.
2. Di `index.html`, hapus tanda komentar pada baris `<script defer src="/_vercel/insights/script.js">` di bagian bawah.
3. Push. Pageview gratis di paket Hobby; custom event (klik per tombol) butuh paket Pro.

## Deploy gratis ke Vercel

1. Login ke vercel.com pakai akun GitHub.
2. Add New, Project, pilih repo `testing-website-kopi`, Import.
3. Framework Preset: Other. Build command dan output directory dikosongkan.
4. Deploy. Setiap push ke `main` otomatis deploy ulang.

## Kredit

Foto produk dan galeri: Pexels (Pexels License, daftar link di footer situs). Foto suasana: Unsplash via Wikimedia Commons, CC0. Font: Calistoga dan Inter (SIL Open Font License, lisensi di `fonts/`). Smooth scroll: Lenis (MIT, `js/LICENSE-lenis.txt`). Ilustrasi menu dan karakter berjalan dibuat khusus untuk proyek ini.
