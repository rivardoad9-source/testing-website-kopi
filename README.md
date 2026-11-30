# Testing Website Kopi

Landing page mobile first untuk kedai fiktif **Kopi Senja Teduh**, dipakai sebagai pengganti Linktree di bio Instagram.

Halaman statis (`index.html` + `js/` + `img/` + `fonts/`), tanpa build step. Isi: hero biru muda dengan kerumunan berjalan dan deretan pohon di horizon (`js/walkers.js`) dan status buka live, promo dengan hitung mundur, menu 3 kategori (24 menu) dengan pencarian, filter, dan panel detail dan keranjang (`js/menu.js`, nonaktif di mode katalog bawaan) yang checkout ke WhatsApp, ulasan, jam buka, lokasi, Instagram, TikTok, dan tombol WhatsApp sticky. Di desktop halaman tergulir biasa: hero penuh, menu dua kolom, ulasan tiga kolom, jam buka dan lokasi berdampingan.

## Ganti konten sebelum dipakai untuk bisnis nyata

| Yang diganti | Cari di `index.html` |
|---|---|
| Nomor WhatsApp | `6281298723887` (format 62 tanpa angka 0 di depan, ada di beberapa tempat) |
| Menu dan harga | `data-item` dan `data-price` di tiap item, plus teks nama, deskripsi, dan harga |
| Label filter per menu | atribut `data-attr` di tiap item (`panas`, `dingin`, `manis`, `pedas`). Label Best Seller otomatis dari `<span class="badge">` |
| Best seller | `<span class="badge">Best Seller</span>` |
| Promo | section `<!-- PROMO`: teks, harga, `data-days` (0 Minggu sampai 6 Sabtu), `data-start` dan `data-end` (jam), dan pesan `promo:` di script |
| Ulasan | section `<!-- REVIEWS`: isinya **contoh**, ganti dengan ulasan asli pelanggan (dengan izin) dan rating asli |
| Jam buka | teks di section `#hours` dan angka jam di script (`8 * 60`, `22 * 60`, dst) |
| Alamat | `Jl. Contoh Senja` dan `Kecamatan Teduh` |
| Peta | komentar `Placeholder peta`, ganti SVG dengan iframe embed Google Maps |
| Link Maps | `maps/search/?api=1&query=` |
| Navigasi atas | `<nav class="sitenav">`. Tombol untuk bagian yang dihapus otomatis disembunyikan (`js/section-nav.js`) |
| Pesan online | link merchant GoFood di `<section id="order">` (`href` tombol "Pesan lewat GoFood"). Saat ini masih link beranda GoFood, ganti dengan link merchant kedai |
| Instagram | `kopisenjateduh` |
| TikTok | `tiktok.com/@kopisenjateduh` dan `@kopisenjateduh` di section `<!-- TIKTOK -->`. Hapus section itu bila kedai tidak punya TikTok |
| Foto Instagram | 3 tile persegi 600x600 di `img/ig-*.webp`, format WebP |
| Kartu menu bergilir | dibuat otomatis dari daftar menu (`js/menu-deck.js`), memakai foto `data-img` tiap menu. Urutannya diselang-seling antar kategori, ganti kartu tiap 3,8 detik (`INTERVAL`) |
| Galeri suasana | `img/gallery/g1.webp` sampai `g9.webp` (560x700, rasio 4:5) dan teks `alt` di section `<!-- GALERI -->` |
| Coretan judul | atribut `data-scribble="Kata"` di `<h2>`, atau `<span class="scribble" data-draw>` untuk teks biasa |
| Foto per menu | `data-img` (detail, 960x720) dan `data-thumb` (160x160) di `<li class="item">`, file di `img/menu/`. Sekarang memakai foto Pexels; ganti dengan foto produk asli kedai |
| Detail menu | objek `INFO` di `js/menu.js`: deskripsi panjang, label, jenis ilustrasi |

## Mode katalog dan mode pesan

Bawaan sekarang adalah **mode katalog**, dipakai di semua paket Zemiz. Pelanggan scan QR di meja, melihat menu, foto, dan detail, lalu memesan di kasir. Tidak ada tombol tambah, keranjang, atau checkout. Tombol WhatsApp tetap ada tapi hanya untuk menghubungi kedai ("Hubungi via WhatsApp", pesan awal "saya mau bertanya"): di hero, di bagian Find Us, dan sebagai tombol melayang. Tombol utama hero menjadi "Petunjuk Arah" (membuka Google Maps), kartu promo menampilkan "Sebutkan promo ini saat memesan di kedai", dan panel detail menu menampilkan "Tersedia di kedai".

1. Mode pesan (keranjang dan checkout WhatsApp) masih ada di kode untuk keperluan internal. Untuk mengaktifkannya, ubah `data-mode="katalog"` menjadi `data-mode="order"` di tag `<html>` pada `index.html`.
2. Mode pesan tidak dijual di paket mana pun saat ini. Jangan dijanjikan ke klien.

## Tracking klik

Event yang dikirim ke Vercel Web Analytics: klik tombol (`wa_hero`, `wa_sticky`, `wa_promo`, `wa_checkout`, `wa_contact_hero`, `wa_contact_location`, `wa_contact_sticky`, `maps`, `instagram`, `tiktok`) dan alur belanja (`view_item`, `add_to_cart`, `open_cart`, `checkout`).

1. Di dashboard project Vercel, buka tab Analytics, klik Enable.
2. Di `index.html`, hapus tanda komentar pada baris `<script defer src="/_vercel/insights/script.js">` di bagian bawah. Saat ini baris itu masih dikomentari, jadi analitik belum aktif.
3. Push. Pageview gratis di paket Hobby; custom event (klik per tombol) butuh paket Pro.

## Deploy gratis ke Vercel

1. Login ke vercel.com pakai akun GitHub.
2. Add New, Project, pilih repo `testing-website-kopi`, Import.
3. Framework Preset: Other. Build command dan output directory dikosongkan.
4. Deploy. Setiap push ke `main` otomatis deploy ulang.

## Kredit

Foto produk dan galeri: Pexels (Pexels License, daftar link di footer situs). Foto suasana: Unsplash via Wikimedia Commons, CC0. Font: Calistoga dan Inter (SIL Open Font License, lisensi di `fonts/`). Smooth scroll: Lenis (MIT, `js/LICENSE-lenis.txt`). Ilustrasi menu dan karakter berjalan dibuat khusus untuk proyek ini.
