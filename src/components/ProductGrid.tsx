"use client";

import { useState, useMemo } from "react";
import { Search, Filter, Sparkles, AppWindow, MessageCircle, ArrowUpRight, Layers, Bot, ExternalLink } from "lucide-react";
import { Product } from "@/types";
import ProductCard from "./ProductCard";
import CheckoutModal from "./CheckoutModal";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("SEMUA");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Extract all unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["SEMUA", ...Array.from(set)];
  }, [products]);

  // Filter products by search and category
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === "SEMUA" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const handleBuy = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285133239079";
  const requestWaUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Halo Admin VPstore, saya ingin menanyakan ketersediaan software/aplikasi lainnya (seperti SmartPLS 3, SPSS, Office, atau software lainnya). Apakah bisa dibantu?"
  )}`;

  return (
    <section id="katalog" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Koleksi Software & Aplikasi Siap Pakai</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Pilihan Software & Aplikasi Jadi
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Pilih software yang sesuai untuk kebutuhan operasional usaha Anda. File installer dan panduan langsung dibagikan ke Google Drive Anda.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white">{filteredProducts.length}</span> aplikasi tersedia
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari software, aplikasi kasir, toko online, klinik..."
              className="w-full rounded-xl border border-surface-200 bg-surface-100 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30"
            />
          </div>

          {/* Categories Pills: Horizontal swipeable on mobile, wrapping on desktop */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 max-w-full -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-brand-600 text-white shadow-sm"
                    : "border border-surface-200 bg-surface-100 text-slate-400 hover:border-slate-600 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onBuy={handleBuy}
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-surface-200 bg-surface-100/50 p-12 text-center">
            <Filter className="h-10 w-10 text-slate-500" />
            <h3 className="mt-4 text-base font-semibold text-white">Tidak ada aplikasi yang cocok</h3>
            <p className="mt-1 text-xs text-slate-400">
              Coba sesuaikan kata kunci pencarian atau bersihkan filter kategori.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("SEMUA");
              }}
              className="mt-4 rounded-xl border border-surface-300 bg-surface-200 px-4 py-2 text-xs font-semibold text-white hover:bg-surface-300 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        )}

        {/* Banner: Aplikasi Lainnya Segera Hadir & Request Admin */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-brand-500/30 bg-gradient-to-br from-surface-100 via-surface-100 to-brand-950/20 p-6 sm:p-8 shadow-card">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400">
                <Layers className="h-3.5 w-3.5" />
                <span>Koleksi Akan Terus Bertambah</span>
              </div>

              <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                Mencari Software Lain? Akan Ada Banyak Aplikasi Baru Tersedia!
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Katalog kami terus diperbarui secara berkala. Akan segera hadir berbagai aplikasi dan software pendukung lainnya seperti <strong className="text-white">SmartPLS 3</strong>, <strong className="text-white">IBM SPSS Statistics</strong>, <strong className="text-white">Microsoft Office</strong>, serta software bisnis dan riset lainnya. Butuh software tertentu sekarang? Hubungi admin kami untuk request langsung.
              </p>

              {/* Tag Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-300">
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">SmartPLS 3</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">SPSS Statistics</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">Microsoft Office</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">Aplikasi Akuntansi &amp; POS</span>
                <span className="rounded-lg border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-brand-300">+ Dan Software Lainnya</span>
              </div>
            </div>

            {/* Right Action Button */}
            <div className="shrink-0 w-full lg:w-auto">
              <a
                href={requestWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:shadow-emerald-500/40 active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Hubungi Admin via WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <span className="block text-center lg:text-right text-[10px] text-slate-400 mt-2">
                Respon Cepat (0851-3323-9079)
              </span>
            </div>
          </div>
        </div>

        {/* Banner: Cross-Promotion ViaPremium (Akun AI & Aplikasi Premium) */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-surface-100 via-surface-100 to-purple-950/25 p-6 sm:p-8 shadow-card">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-400">
                <Bot className="h-3.5 w-3.5" />
                <span>ViaPremium Partner Store</span>
              </div>

              <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                Ingin Beli Aplikasi &amp; Akun Premium Seperti Gemini Pro, ChatGPT, dan Lainnya?
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Untuk kebutuhan langganan akun premium resmi seperti <strong className="text-white">Gemini Pro / Advanced</strong>, <strong className="text-white">ChatGPT Plus</strong>, <strong className="text-white">Canva Pro</strong>, <strong className="text-white">Turnitin No Repo</strong>, serta layanan streaming &amp; produktivitas lainnya, Anda dapat memesan langsung melalui platform resmi partner kami di <strong className="text-purple-300">ViaPremium</strong>.
              </p>

              {/* Tag Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-300">
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">Gemini Pro</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">ChatGPT Plus</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">Canva Pro</span>
                <span className="rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1">Turnitin</span>
                <span className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-purple-300">+ Dan Banyak Lainnya</span>
              </div>
            </div>

            {/* Right Action Button */}
            <div className="shrink-0 w-full lg:w-auto">
              <a
                href="https://viapremium.my-studio.my.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-purple-600/30 transition-all hover:bg-purple-500 hover:shadow-purple-500/40 active:scale-95"
              >
                <span>Akses ViaPremium</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <span className="block text-center lg:text-right text-[10px] text-slate-400 mt-2 font-mono">
                viapremium.my-studio.my.id
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Frictionless Checkout Modal */}
      <CheckoutModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </section>
  );
}
