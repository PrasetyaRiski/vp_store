# ⚡ VPstore - Toko Software & Aplikasi Digital Siap Pakai

Sistem web toko online penyedia software dan aplikasi komputer maupun mobile siap pakai dengan alur **frictionless checkout** (tanpa perlu registrasi akun), pembayaran langsung via **QRIS GoPay Merchant** dan konfirmasi bukti bayar ke **WhatsApp (`085133239079`)**, pengiriman file aplikasi otomatis ke **Google Drive API** secara real-time via Google Service Account, dan pengiriman invoice email transaksional via **Resend**.

---

## 🚀 Fitur Utama & Model Bisnis VPstore

1. **Software & Aplikasi Siap Pakai:**
   - Menyediakan software aplikasi jadi yang siap diinstal dan digunakan untuk operasional bisnis, toko, klinik, maupun perusahaan.
   - Tanpa embel-embel teknis/tech stack yang membingungkan pembeli awam; fokus pada fungsi nyata dan manfaat operasional.
2. **Frictionless Checkout Flow (Nol Registrasi):**
   - Pembeli tidak perlu membuat akun, username, atau mengingat password.
   - Hanya memasukkan alamat Gmail aktif (dengan validasi regex format email).
   - Langsung menampilkan kode QRIS dan tombol konfirmasi otomatis ke WhatsApp.
3. **Ketentuan Beli Lepas (Tanpa Live Demo & Tanpa Garansi):**
   - Tidak tersedia live demo (fitur dan tampilan antarmuka dijabarkan lengkap di deskripsi & screenshot).
   - Seluruh transaksi bersifat beli lepas (*as-is*) dan final tanpa garansi refund (*non-refundable*), karena akses folder Google Drive langsung diterima seketika setelah pembayaran.
4. **Pembayaran QRIS Statis GoPay Merchant & WhatsApp:**
   - Tampilan kode QRIS GoPay Merchant (`public/qris.png`) dengan nominal pembayaran yang tepat.
   - Tombol hijau WhatsApp yang otomatis membuka chat ke nomor admin (**`085133239079`**) dengan draf pesan terisi otomatis (nama software, nominal, akun Gmail, nomor invoice).
5. **Dashboard Admin (`/admin` - Password: `2535`):**
   - Memantau omzet penjualan, daftar pesanan, dan status pengiriman file Google Drive.
   - Tombol **"Reshare & Email"** 1-klik untuk membagikan akses folder Google Drive dan mengirim bukti transaksi ke email pembeli saat bukti transfer diterima di WhatsApp.
   - Manajemen katalog software (Tambah software baru, upload foto dari lokal, edit harga/deskripsi, dan hapus permanen).
6. **Otomatisasi Google Drive API (`@googleapis/drive`):**
   - Server-side Google Service Account langsung memanggil `drive.permissions.create` dengan role `reader` ke alamat Gmail pembeli.
7. **Email Dispatcher Transaksional (Resend):**
   - Mengirimkan email bukti transaksi berisi rincian pesanan, nomor invoice, tombol direct link Google Drive, serta petunjuk beralih multi-akun Google.

---

## 📁 Struktur Direktori Proyek

```text
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── checkout/
│   │   │   │   └── route.ts         # Inisialisasi order & invoice ID
│   │   │   ├── orders/[id]/
│   │   │   │   └── route.ts         # Query detail order untuk halaman sukses
│   │   │   └── admin/
│   │   │       ├── auth/route.ts    # Autentikasi admin password 2535
│   │   │       ├── orders/route.ts  # List & reshare akses pesanan
│   │   │       ├── products/route.ts# CRUD software katalog
│   │   │       └── upload/route.ts  # Upload foto produk lokal
│   │   ├── admin/
│   │   │   ├── login/page.tsx       # Halaman login admin (Password: 2535)
│   │   │   └── page.tsx             # Dashboard admin VPstore
│   │   ├── success/
│   │   │   └── page.tsx             # Halaman sukses setelah pembayaran
│   │   ├── not-found.tsx            # Fallback 404 Next.js 15
│   │   ├── globals.css              # Custom styling Tailwind CSS & tema VPstore
│   │   ├── layout.tsx               # Root layout shell, SEO metadata, Navbar & Footer
│   │   └── page.tsx                 # Halaman katalog software & alur pembelian
│   ├── components/
│   │   ├── Navbar.tsx               # Header navigasi VPstore & status indikator
│   │   ├── Footer.tsx               # Footer & ringkasan jaminan VPstore
│   │   ├── ProductCard.tsx          # Card produk software (screenshot, deskripsi, harga, CTA)
│   │   ├── ProductGrid.tsx          # Grid filter kategori & pencarian software
│   │   ├── CheckoutModal.tsx        # Modal checkout 2-langkah (Gmail + QRIS + WhatsApp)
│   │   └── SuccessView.tsx          # UI halaman sukses & instruksi multi-akun Google
│   ├── lib/
│   │   ├── products-store.ts        # Engine CRUD & store produk hybrid (lokal & Supabase)
│   │   ├── admin-auth.ts            # Kriptografi HMAC session admin
│   │   ├── supabase.ts              # Supabase client & fallback data
│   │   ├── google-drive.ts          # Integrasi Google Drive API & Service Account
│   │   ├── email.ts                 # Email dispatcher Resend dengan template HTML
│   │   └── utils.ts                 # Formatter mata uang IDR, regex email, helper class
│   └── types/
│       └── index.ts                 # Definisi tipe TypeScript untuk Product, Order, dsb.
├── public/
│   ├── logo.png                     # Logo resmi VPstore monogram biru
│   ├── logo.svg                     # Logo vektor VPstore
│   ├── qris.png                     # Gambar QRIS GoPay Merchant
│   └── uploads/                     # Folder penyimpanan foto produk lokal
├── data/
│   ├── products.json                # Database katalog software lokal
│   └── deleted_ids.json             # Blacklist ID software yang dihapus
├── supabase/
│   └── schema.sql                   # Skema database PostgreSQL & RLS
├── .env.example                     # Template konfigurasi environment variables
├── .env.local                       # File konfigurasi lokal
├── next.config.ts                   # Konfigurasi Next.js
├── tailwind.config.ts               # Konfigurasi Tailwind CSS
├── tsconfig.json                    # Konfigurasi TypeScript
└── package.json
```

---

## ⚙️ Panduan Setup Konfigurasi (`.env.local`)

Salin `.env.example` ke `.env.local`:

```bash
cp .env.example .env.local
```

Isi variabel kredensial berikut:

```env
# URL Aplikasi
NEXT_PUBLIC_APP_URL=http://localhost:3000

# 1. Supabase (Project Settings -> API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# 2. WhatsApp Admin & QRIS
NEXT_PUBLIC_WHATSAPP_NUMBER=6285133239079
ADMIN_PASSWORD=2535

# 3. Google Drive API Service Account
GOOGLE_CLIENT_EMAIL=app-store@app-store-xxxx.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"

# 4. Resend Email Service (resend.com)
RESEND_API_KEY=re_your_resend_api_key
EMAIL_FROM="VPstore <orders@domainanda.com>"
```

> **Langkah Wajib Google Drive:** Buka folder Google Drive yang berisi file software Anda, klik **Bagikan (Share)**, lalu masukkan email Service Account (`GOOGLE_CLIENT_EMAIL`) dengan role **Editor**. Hal ini wajib agar Service Account berwenang membagikan folder tersebut kepada Gmail pembeli.

---

## 💻 Menjalankan Aplikasi

### Mode Development
```bash
npm run dev
```
Buka browser pada [http://localhost:3000](http://localhost:3000).

### Build Production
```bash
npm run build
npm run start
```
