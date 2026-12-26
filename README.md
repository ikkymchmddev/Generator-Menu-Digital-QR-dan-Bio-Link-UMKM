# MenuKita QR — Generator Menu Digital & Bio-Link UMKM

Aplikasi web multi-user berbasis **React (Vite) + Tailwind CSS + Supabase** untuk membantu pemilik UMKM login, membuat banyak toko/cabang, mengelola menu digital, mengunggah foto produk ke cloud, menerima pesanan via **WhatsApp**, serta mencetak **QR Code dengan link pendek** (`/s/nama-toko`).

## Fitur Utama

- **Autentikasi & Multi-Toko Cloud (Supabase)**
  - Login & daftar akun email/password dengan **Row Level Security (RLS)**: setiap pemilik akun hanya bisa mengubah dan menghapus tokonya sendiri.
  - Pelanggan **tidak perlu login** saat scan QR atau membuka link katalog `/s/:slug`.
  - Buat banyak toko/cabang, duplikat, pindah antar toko, dan hapus toko — tersinkron di HP & laptop.
  - Upload logo & foto produk otomatis dikompresi lalu disimpan ke **Supabase Storage** (`menu-images`) dalam folder per pengguna.
- **Editor / Builder UMKM**
  - Profil usaha lengkap: nama toko, **slug link pendek QR**, tagline, nomor WhatsApp (`628...`), alamat, link Google Maps, jam buka, Instagram & TikTok, logo, serta 6 tema warna aksen + warna kustom.
  - Manajemen kategori & menu: tambah, edit, hapus, toggle *Tersedia / Habis*, urutkan lewat drag-and-drop atau tombol panah, dan foto URL/upload cloud.
  - Data contoh bawaan (*Kopi Senja Nusantara* & *Warung Makan Bu Sari*) untuk onboarding cepat.
- **Halaman Katalog Publik `/s/:slug` & Checkout WhatsApp**
  - Header bio-link modern, pencarian cepat, chip filter kategori, keranjang mini sticky, dan checkout otomatis ke `https://wa.me/{nomorWA}?text=...`.
  - Tetap kompatibel dengan tautan lama `/katalog#m=...` (kompresi `lz-string`).
- **Generator QR Code & Kartu Meja Siap Cetak**
  - QR Code otomatis mengarah ke **link pendek permanen** (`/s/:slug`), sangat renggang dan mudah di-scan. Perubahan menu langsung tampil tanpa perlu mencetak ulang QR!
  - Download **QR (PNG)**, download **Kartu Meja (PNG)**, dan cetak via `window.print()` dengan stylesheet `@media print` rapi.

## Setup Supabase (Wajib untuk Login & Cloud)

1. Buat project gratis di [Supabase](https://supabase.com/).
2. Buka **SQL Editor** di dashboard Supabase, tempel seluruh isi [supabase/schema.sql](supabase/schema.sql), lalu klik **Run**.
   - Ini akan membuat tabel `public.stores`, trigger `updated_at`, kebijakan **RLS**, serta storage bucket `menu-images` dengan kebijakan folder per `auth.uid()`.
3. Buka **Project Settings → API**, salin **Project URL** dan **anon / publishable key**.
4. Salin `.env.example` menjadi `.env` dan isi:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-publishable-key
   ```
   *(Jangan pernah menaruh `service_role` key di frontend!)*
5. *(Opsional untuk pengujian cepat)* Di **Authentication → Providers → Email**, kamu bisa mematikan *Confirm email* jika ingin akun baru langsung masuk tanpa verifikasi email.
6. Untuk produksi, tambahkan domain Vercel kamu ke **Authentication → URL Configuration** (*Site URL* & *Redirect URLs*).

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Deploy ke Vercel

1. Push repositori ini ke GitHub / GitLab / Bitbucket (file `.env` otomatis diabaikan oleh `.gitignore`).
2. Impor proyek di [Vercel](https://vercel.com/) dengan preset **Vite** (`npm run build` → `dist`).
3. Tambahkan Environment Variables di Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Klik **Deploy**. File `vercel.json` sudah mengarahkan semua route SPA (termasuk `/s/:slug`) ke `/index.html`.
