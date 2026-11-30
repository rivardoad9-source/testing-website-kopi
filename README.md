# Testing Website Kopi

Landing page mobile first untuk kedai fiktif **Kopi Senja Teduh**, dipakai sebagai pengganti Linktree di bio Instagram.

Satu file statis (`index.html`), tanpa build step. Isi: hero dengan status buka live, menu 3 kategori yang tiap itemnya bisa ditap untuk pesan via WhatsApp, jam buka weekday dan weekend, lokasi, Instagram, dan tombol WhatsApp sticky.

## Ganti placeholder

| Yang diganti | Cari di `index.html` |
|---|---|
| Nomor WhatsApp | `6281298723887` (format 62 tanpa angka 0 di depan) |
| Alamat | `Jl. Contoh Senja` dan `Kecamatan Teduh` |
| Peta | komentar `Placeholder peta`, ganti SVG dengan iframe embed Google Maps |
| Link Maps | `maps/search/?api=1&query=` |
| Instagram | `kopisenjateduh` |
| Jam buka | teks di section `#hours` dan angka jam di script (`8 * 60`, `22 * 60`, dst) |

## Deploy gratis ke Vercel

1. Login ke vercel.com pakai akun GitHub.
2. Add New, Project, pilih repo `testing-website-kopi`, Import.
3. Framework Preset: Other. Build command dan output directory dikosongkan.
4. Deploy. Setiap push ke `main` otomatis deploy ulang.
