import { getAllProducts } from "@/lib/products-store";
import ProductGrid from "@/components/ProductGrid";
import { Product } from "@/types";
import {
  Zap,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  PackageCheck,
  FolderDown,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0; // Dynamic revalidation so edits in admin appear immediately

async function getProducts(): Promise<Product[]> {
  try {
    return await getAllProducts(true);
  } catch (err) {
    console.warn("[Catalog] Menggunakan fallback data produk:", err);
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section VPstore */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-surface-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1 text-xs font-semibold text-brand-400 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Toko Software & Aplikasi Digital Siap Pakai</span>
            </div>

            {/* Headline */}
            <h1 className="mt-5 sm:mt-6 max-w-4xl text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Beli Software & Aplikasi Jadi{" "}
              <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Akses Langsung ke Google Drive
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="mt-4 sm:mt-6 max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed text-slate-300">
              Pusat penyedia software dan aplikasi komputer maupun mobile siap pakai untuk menunjang usaha dan operasional Anda. Beli praktis tanpa registrasi akun—cukup masukkan Gmail aktif, scan kode QRIS melalui e-wallet atau mobile banking Anda, dan file software otomatis dibagikan ke Google Drive Anda.
            </p>

            {/* 4 Value Badges */}
            <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 w-full max-w-4xl">
              <div className="flex items-center gap-2.5 rounded-xl border border-surface-200/80 bg-surface-100/60 p-3 text-left backdrop-blur-sm">
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="block text-xs font-bold text-white">Aplikasi Siap Pakai</span>
                  <span className="text-[10px] text-slate-400">Langsung pakai untuk bisnis</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-surface-200/80 bg-surface-100/60 p-3 text-left backdrop-blur-sm">
                <CheckCircle className="h-4 w-4 shrink-0 text-brand-400" />
                <div>
                  <span className="block text-xs font-bold text-white">Sekali Bayar (Beli Lepas)</span>
                  <span className="text-[10px] text-slate-400">Tanpa biaya langganan</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-surface-200/80 bg-surface-100/60 p-3 text-left backdrop-blur-sm">
                <CheckCircle className="h-4 w-4 shrink-0 text-indigo-400" />
                <div>
                  <span className="block text-xs font-bold text-white">Auto-Share Google Drive</span>
                  <span className="text-[10px] text-slate-400">File & panduan otomatis</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-surface-200/80 bg-surface-100/60 p-3 text-left backdrop-blur-sm">
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="block text-xs font-bold text-white">Pembayaran Cepat QRIS</span>
                  <span className="text-[10px] text-slate-400">GoPay, BCA, Dana, OVO, dll</span>
                </div>
              </div>
            </div>

            {/* Scroll CTA Button */}
            <div className="mt-8">
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition-all hover:bg-brand-500 hover:shadow-brand-500/40 active:scale-95"
              >
                <span>Lihat Katalog Software VPstore</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Alur 3 Langkah Pembelian */}
      <section id="cara-beli" className="border-b border-surface-200/70 bg-surface-100/40 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
              Alur Pembelian Praktis
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              3 Langkah Mudah Mendapatkan Software
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Transaksi instan tanpa perlu repot verifikasi akun atau login yang rumit.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Step 1 */}
            <div className="relative flex flex-col rounded-2xl border border-surface-200 bg-surface-50 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 font-bold text-sm border border-brand-500/20">
                  01
                </div>
                <PackageCheck className="h-5 w-5 text-slate-500" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">1. Pilih Software Sesuai Kebutuhan</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Pilih aplikasi yang sesuai dengan kebutuhan operasional usaha Anda dan pelajari rincian fitur yang telah dijabarkan di katalog.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative flex flex-col rounded-2xl border border-surface-200 bg-surface-50 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 font-bold text-sm border border-indigo-500/20">
                  02
                </div>
                <Zap className="h-5 w-5 text-slate-500" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">2. Masukkan Gmail &amp; Scan QRIS</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Klik tombol &quot;Beli Sekarang&quot;, masukkan alamat Gmail aktif Anda, lalu scan kode QRIS menggunakan GoPay, BCA, OVO, Dana, atau mobile banking apa saja.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative flex flex-col rounded-2xl border border-surface-200 bg-surface-50 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 font-bold text-sm border border-emerald-500/20">
                  03
                </div>
                <FolderDown className="h-5 w-5 text-slate-500" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">3. Konfirmasi WhatsApp &amp; Terima File</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Kirim bukti transfer ke WhatsApp admin dengan satu klik. Akses folder Google Drive berisi file software dan panduan langsung otomatis dibagikan ke Gmail Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Catalog Grid */}
      <ProductGrid products={products} />

      {/* 4. Ketentuan Pembelian & FAQ (Jujur: Tanpa Demo & Tanpa Garansi) */}
      <section id="faq" className="border-t border-surface-200/70 bg-surface-50/50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
              Ketentuan Pembelian & FAQ
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              Informasi Penting Sebelum Membeli di VPstore
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Transparansi penuh mengenai sistem pembelian software digital di toko kami.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            <div className="rounded-xl border border-surface-200 bg-surface-100 p-5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
                Bagaimana ketentuan garansi dan pengembalian dana (refund)?
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                <strong>Tidak ada garansi uang kembali (non-refundable).</strong> Mengingat produk berupa software aplikasi digital yang hak akses dan file instalasinya langsung dibagikan secara permanen ke akun Google Drive Anda, seluruh transaksi bersifat final. <strong>Garansi yang tersedia adalah Garansi Tukar Unit</strong>: apabila file software yang Anda terima mengalami kendala teknis atau tidak dapat diinstal sesuai panduan, kami akan memberikan unit/file pengganti baru hingga software dapat beroperasi dengan baik.
              </p>
            </div>

            <div className="rounded-xl border border-surface-200 bg-surface-100 p-5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderDown className="h-4 w-4 text-emerald-400 shrink-0" />
                Bagaimana cara mengakses file software di Google Drive?
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Setelah pembayaran terkonfirmasi, sistem otomatis menambahkan akun Gmail Anda sebagai penerima hak akses folder Google Drive. Tautan folder akan tampil di halaman sukses dan salinannya dikirimkan ke kotak masuk email Anda. Pastikan browser Google Drive Anda login menggunakan akun Gmail yang didaftarkan saat checkout.
              </p>
            </div>

            <div className="rounded-xl border border-surface-200 bg-surface-100 p-5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-400 shrink-0" />
                Metode pembayaran apa saja yang diterima?
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                VPstore menerima pembayaran instan melalui scan kode QRIS yang mendukung seluruh e-wallet dan mobile banking di Indonesia (BCA Mobile, GoPay, OVO, ShopeePay, DANA, Mandiri, BRI, dll).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
