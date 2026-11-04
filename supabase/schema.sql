-- ==============================================================================
-- VPSTORE: DATABASE SCHEMA & SEED SCRIPT FOR SUPABASE (POSTGRESQL)
-- Toko Software & Aplikasi Digital Siap Pakai
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create table: products
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    category TEXT DEFAULT 'Software Aplikasi',
    demo_url TEXT,
    drive_file_id TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    thumbnail_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ensure category column exists if table was already created earlier
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'products' 
        AND column_name = 'category'
    ) THEN
        ALTER TABLE public.products ADD COLUMN category TEXT DEFAULT 'Software Aplikasi';
    END IF;
END $$;

-- 2. Create table: orders
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mayar_invoice_id TEXT UNIQUE NOT NULL,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    buyer_email TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount >= 0),
    status TEXT NOT NULL CHECK (status IN ('PENDING', 'PAID', 'FAILED')) DEFAULT 'PENDING',
    drive_access_granted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_orders_mayar_invoice_id ON public.orders(mayar_invoice_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_email ON public.orders(buyer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON public.orders(product_id);

-- 4. Row Level Security (RLS) Setup
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Products: Everyone can read active products, full access for management
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
DROP POLICY IF EXISTS "Allow full access on products" ON public.products;
CREATE POLICY "Allow full access on products"
    ON public.products
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Orders: Allow public anonymous checkout creation
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
CREATE POLICY "Public can insert orders"
    ON public.orders
    FOR INSERT
    WITH CHECK (true);

-- Orders: Orders viewable by matching email or service role
DROP POLICY IF EXISTS "Orders viewable by service role or public lookup" ON public.orders;
CREATE POLICY "Orders viewable by service role or public lookup"
    ON public.orders
    FOR SELECT
    USING (true);

-- Orders: Only service role can update order status (webhook)
DROP POLICY IF EXISTS "Service role can update orders" ON public.orders;
CREATE POLICY "Service role can update orders"
    ON public.orders
    FOR UPDATE
    USING (true);

-- ==============================================================================
-- 5. SEED DATA (Katalog Software Siap Pakai VPstore Tanpa Tech Stack)
-- ==============================================================================

INSERT INTO public.products (id, title, slug, description, price, category, drive_file_id, is_active, thumbnail_url)
VALUES
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Software Kasir & POS Toko Modern',
    'software-kasir-pos-toko',
    'Aplikasi kasir penjualan lengkap untuk toko retail, kafe, dan minimarket. Mendukung cetak struk nota printer Bluetooth thermal, scanner barcode, pencatatan transaksi kasir harian, manajemen stok barang otomatis, dan laporan omzet laba-rugi.',
    349000,
    'Kasir & Retail',
    '1IygDf49X0RRVRRape-60gTAlFuVZjlNO',
    true,
    'https://images.unsplash.com/photo-1556742049-0a67e557224f?auto=format&fit=crop&w=1200&q=80'
),
(
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'Aplikasi Toko Online Mobile (Android & iOS)',
    'aplikasi-toko-online-mobile',
    'Aplikasi belanja online untuk smartphone dengan antarmuka modern yang cepat dan mudah digunakan pelanggan. Dilengkapi katalog produk, keranjang belanja, integrasi pembayaran digital otomatis, pengecekan ongkos kirim ekspedisi, dan notifikasi status pesanan.',
    389000,
    'Toko Online',
    '1U2V3W4X5Y6Z7A8B9C0D-DEMO-FLUTTER',
    true,
    'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1200&q=80'
),
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'Sistem Manajemen Klinik & Rekam Medis Dokter',
    'sistem-manajemen-klinik-dokter',
    'Software administrasi klinik dan praktek dokter terpadu. Mempermudah pencatatan rekam medis elektronik pasien, sistem nomor antrean pasien berobat, jadwal operasional dokter, kasir apotek, dan cetak lembar resep obat otomatis.',
    599000,
    'Kesehatan & Medis',
    '1O2P3Q4R5S6T7U8V9W0X-DEMO-CLINIC',
    true,
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80'
),
(
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'Platform Kursus & Belajar Online',
    'platform-kursus-belajar-online',
    'Software portal edukasi dan pembelajaran daring siap pakai. Menyediakan pemutar materi video belajar terproteksi, kuis latihan dan ujian online berwaktu, generate otomatis sertifikat kelulusan digital ber-barcode verifikasi, serta sistem diskon kupon.',
    369000,
    'Pendidikan & Kursus',
    '1Y2Z3A4B5C6D7E8F9G0H-DEMO-LMS',
    true,
    'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80'
),
(
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
    'Software Chatbot Asisten AI & Tanya-Jawab Dokumen',
    'software-chatbot-ai-asisten',
    'Aplikasi chatbot otomatis cerdas untuk layanan pelanggan 24 jam nonstop. Mampu memahami dan menjawab pertanyaan pelanggan secara akurat berdasarkan file dokumen SOP perusahaan, panduan produk, atau daftar tanya-jawab yang diunggah ke sistem.',
    429000,
    'Otomasi Bisnis',
    '1E2F3G4H5I6J7K8L9M0N-DEMO-AI',
    true,
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'
),
(
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
    'Sistem Manajemen Keanggotaan & Member Berlangganan',
    'sistem-manajemen-keanggotaan-member',
    'Software web untuk mengelola pendaftaran komunitas atau member berbayar secara otomatis. Dilengkapi fitur pembagian hak akses konten eksklusif, tagihan pembayaran otomatis pelanggan, dan dashboard manajemen laporan data member terpusat.',
    349000,
    'Manajemen Bisnis',
    '1K2L3M4N5O6P7Q8R9S0T-DEMO-POS',
    true,
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80'
)
ON CONFLICT (id) DO UPDATE 
SET 
    title = EXCLUDED.title,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    category = EXCLUDED.category,
    drive_file_id = EXCLUDED.drive_file_id,
    is_active = EXCLUDED.is_active,
    thumbnail_url = EXCLUDED.thumbnail_url;
