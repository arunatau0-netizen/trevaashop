# Trevaashop — Fashion Wanita & Pria

Website e-commerce statis Trevaashop, siap di-hosting **gratis** di GitHub Pages
dengan database **gratis** di Supabase. Domain: **trevaa.my.id**.

Tanpa build step — cukup push file-file ini ke repo GitHub, aktifkan Pages.

## Fitur (semuanya berfungsi, bukan mock)

- Homepage dengan banner promosi, koleksi paling laris, dan info gratis ongkir
- Katalog 14 produk (Wanita / Pria / Aksesoris) — dress, blouse, batik, kemeja linen, hoodie, tas, sneakers, dll.
- Kategori & filter harga, urutan (termurah / termahal / nama / rating), dan pencarian
- Detail produk: pilihan ukuran & jumlah, info stok
- Keranjang belanja (tersimpan di `localStorage`, tetap ada setelah refresh)
- Checkout: formulir data pelanggan lengkap, pilihan pengiriman (Reguler / Express / Instan),
  pembayaran (Transfer / QRIS / COD), kode diskon `TREVA20` (diskon 20%),
  gratis ongkir Reguler untuk subtotal ≥ Rp500.000
- Halaman sukses dengan kode pesanan format `TRV-XXXX`
- Riwayat pesanan: cari via email / nomor HP / kode pesanan
- Dashboard Admin (kata sandi demo: `admin123`): statistik omzet, grafik penjualan
  7 hari, produk terlaris, peringatan stok menipis, CRUD produk, ubah status
  pesanan (Diproses → Dikirim → Selesai / Dibatalkan), daftar pelanggan

Mode default memakai `localStorage` di browser, jadi toko langsung berfungsi
penuh tanpa Supabase. Setelah Supabase dikonfigurasi, produk dibaca dari
Supabase dan pesanan/pelanggan juga dikirim ke Supabase (dengan fallback
localStorage bila Supabase gagal).

## Struktur file

```
index.html                  Halaman utama (Beranda / Katalog / Riwayat / Admin)
style.css                   Desain premium, responsif
app.js                      Semua logika toko + integrasi Supabase (opsional)
CNAME                       trevaa.my.id (untuk GitHub Pages)
.nojekyll                   Supaya GitHub Pages tidak memproses Jekyll
supabase/schema.sql         Tabel products, customers, orders, order_items + RLS + seed 14 produk
supabase/config.example.js  Contoh konfigurasi Supabase (salin ke config.js)
```

## 1. Buat repo GitHub (manual — lakukan sekali)

Pembuatan repo otomatis via API ditolak GitHub (403) untuk akun ini, jadi:

1. Buka https://github.com/new
2. Repository name: `trevaashop`
3. Pilih **Public**, centang **Add a README file**
4. Klik **Create repository**
5. Upload semua file di folder ini ke repo tersebut
   (GitHub web: Add file → Upload files, atau `git push` dari komputer).
   Jangan upload file `supabase/config.js` yang berisi kunci asli sebelum
   membaca catatan keamanan di bawah — anon key aman untuk browser, tapi
   **jangan pernah** upload `service_role` key.

## 2. Aktifkan GitHub Pages (gratis)

1. Di repo `trevaashop`, buka **Settings → Pages**
2. **Build and deployment → Source:** Deploy from a branch
3. **Branch:** `main`, folder `/ (root)`, lalu **Save**
4. Tunggu 1–3 menit. Situs akan tampil di `https://arunatau0-netizen.github.io/trevaashop/`
5. Di bagian **Custom domain**, isi `trevaa.my.id`, lalu **Save**.
   GitHub akan membuat/memeriksa file `CNAME` (sudah ada di repo ini).

## 3. DNS domain trevaa.my.id

Atur di tempat domain dibeli (registrar `.my.id`), tambahkan record ini:

| Type  | Host / Name | Value |
|-------|-------------|-------|
| CNAME | `www`       | `arunatau0-netizen.github.io.` |
| A     | `@`         | `185.199.108.153` |
| A     | `@`         | `185.199.109.153` |
| A     | `@`         | `185.199.110.153` |
| A     | `@`         | `185.199.111.153` |

> Empat IP A di atas adalah IP resmi GitHub Pages. Propagasi DNS bisa
> memakan waktu 10 menit – 24 jam. Setelah itu centang **Enforce HTTPS**
> di Settings → Pages.

## 4. Supabase (gratis, opsional tapi disarankan)

1. Buat akun & project gratis di https://supabase.com (Free tier).
2. Di project tersebut, buka **SQL Editor → New query**, salin seluruh isi
   `supabase/schema.sql`, lalu **Run**. Ini membuat tabel `products`,
   `customers`, `orders`, `order_items`, RLS, dan seed 14 produk.
3. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**.
4. Salin `supabase/config.example.js` menjadi `supabase/config.js` dan isi:
   ```js
   window.TREVA_SUPABASE = {
     url: 'https://xxxx.supabase.co',
     anonKey: 'eyJhbGciOi...'
   };
   ```
5. Push `supabase/config.js` ke repo. Situs akan memakai Supabase; bila
   Supabase belum siap / gagal, toko otomatis kembali ke `localStorage`.

**Keamanan:** `anonKey` memang untuk browser dan dibatasi RLS di
`schema.sql` (hanya baca produk + insert pesanan/pelanggan). Jangan pernah
memakai `service_role` key di website publik.

## Uji cepat (lokal, sebelum push)

```bash
node --check app.js
python3 -m http.server 8000
# buka http://localhost:8000 — coba: cari produk, tambah ke keranjang,
# checkout dengan kode TREVA20, lacak pesanan, masuk Admin (admin123)
```

## Catatan

- Belum ada repo GitHub dan belum ada project/kredensial Supabase saat
  file ini dibuat — langkah 1 dan 4 di atas masih menunggu user.
- Situs ini **belum deploy** dan **belum terhubung** ke `trevaa.my.id`
  sampai langkah 1–3 selesai.
