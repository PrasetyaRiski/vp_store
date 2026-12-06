import { createClient } from "@supabase/supabase-js";
import { Product } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isSupabaseConfigured(): boolean {
  if (process.env.DISABLE_SUPABASE === "true") return false;
  if (!supabaseUrl || supabaseUrl.includes("placeholder-url")) return false;
  return Boolean(supabaseServiceRoleKey && supabaseServiceRoleKey !== supabaseAnonKey);
}

// Public client for client-side or anonymous reads
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side admin client with service_role key to bypass RLS for webhook & order creation
export function getAdminClient() {
  if (!supabaseServiceRoleKey) {
    console.warn(
      "[Supabase] SUPABASE_SERVICE_ROLE_KEY is not defined. Falling back to anon key. Some admin updates may fail if RLS is enabled."
    );
    return supabase;
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// Fallback software catalog for VPstore (Aplikasi Siap Pakai, tanpa tech stack)
export const DEMO_PRODUCTS: Product[] = [
  {
    id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    title: "Software Kasir & POS Toko Modern",
    slug: "software-kasir-pos-toko",
    description:
      "Aplikasi kasir penjualan lengkap untuk toko retail, kafe, dan minimarket. Mendukung cetak struk nota printer Bluetooth thermal, scanner barcode, pencatatan transaksi kasir harian, manajemen stok barang otomatis, dan laporan omzet laba-rugi.",
    price: 349000,
    drive_file_id: "1IygDf49X0RRVRRape-60gTAlFuVZjlNO",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1556742049-0a67e557224f?auto=format&fit=crop&w=1200&q=80",
    category: "Kasir & Retail",
  },
  {
    id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22",
    title: "Aplikasi Toko Online Mobile (Android & iOS)",
    slug: "aplikasi-toko-online-mobile",
    description:
      "Aplikasi belanja online untuk smartphone dengan antarmuka modern yang cepat dan mudah digunakan pelanggan. Dilengkapi katalog produk, keranjang belanja, integrasi pembayaran digital otomatis, pengecekan ongkos kirim ekspedisi, dan notifikasi status pesanan.",
    price: 389000,
    drive_file_id: "1U2V3W4X5Y6Z7A8B9C0D-DEMO-FLUTTER",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=1200&q=80",
    category: "Toko Online",
  },
  {
    id: "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33",
    title: "Sistem Manajemen Klinik & Rekam Medis Dokter",
    slug: "sistem-manajemen-klinik-dokter",
    description:
      "Software administrasi klinik dan praktek dokter terpadu. Mempermudah pencatatan rekam medis elektronik pasien, sistem nomor antrean pasien berobat, jadwal operasional dokter, kasir apotek, dan cetak lembar resep obat otomatis.",
    price: 599000,
    drive_file_id: "1O2P3Q4R5S6T7U8V9W0X-DEMO-CLINIC",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    category: "Kesehatan & Medis",
  },
  {
    id: "d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44",
    title: "Platform Kursus & Belajar Online",
    slug: "platform-kursus-belajar-online",
    description:
      "Software portal edukasi dan pembelajaran daring siap pakai. Menyediakan pemutar materi video belajar terproteksi, kuis latihan dan ujian online berwaktu, generate otomatis sertifikat kelulusan digital ber-barcode verifikasi, serta sistem diskon kupon.",
    price: 369000,
    drive_file_id: "1Y2Z3A4B5C6D7E8F9G0H-DEMO-LMS",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80",
    category: "Pendidikan & Kursus",
  },
  {
    id: "e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55",
    title: "Software Chatbot Asisten AI & Tanya-Jawab Dokumen",
    slug: "software-chatbot-ai-asisten",
    description:
      "Aplikasi chatbot otomatis cerdas untuk layanan pelanggan 24 jam nonstop. Mampu memahami dan menjawab pertanyaan pelanggan secara akurat berdasarkan file dokumen SOP perusahaan, panduan produk, atau daftar tanya-jawab yang diunggah ke sistem.",
    price: 429000,
    drive_file_id: "1E2F3G4H5I6J7K8L9M0N-DEMO-AI",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    category: "Otomasi Bisnis",
  },
  {
    id: "f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66",
    title: "Sistem Manajemen Keanggotaan & Member Berlangganan",
    slug: "sistem-manajemen-keanggotaan-member",
    description:
      "Software web untuk mengelola pendaftaran komunitas atau member berbayar secara otomatis. Dilengkapi fitur pembagian hak akses konten eksklusif, tagihan pembayaran otomatis pelanggan, dan dashboard manajemen laporan data member terpusat.",
    price: 349000,
    drive_file_id: "1K2L3M4N5O6P7Q8R9S0T-DEMO-POS",
    is_active: true,
    thumbnail_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    category: "Manajemen Bisnis",
  },
];
