"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ShoppingCart,
  CheckCircle2,
  AppWindow,
  ArrowRight,
  FileText,
  X,
  ShieldCheck,
  PackageCheck,
  Cpu,
} from "lucide-react";
import { Product } from "@/types";
import { formatIDR } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onBuy: (product: Product) => void;
}

export default function ProductCard({ product, onBuy }: ProductCardProps) {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Check if description is long enough to offer full view
  const isLongDescription =
    (product.description && product.description.length > 140) ||
    product.description?.includes("\n");

  return (
    <>
      <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 shadow-card transition-all duration-300 hover:border-brand-500/50 hover:shadow-glow">
        {/* Top Media / Thumbnail Screenshot Section */}
        <div
          onClick={() => setIsDetailModalOpen(true)}
          className="relative aspect-[16/9] w-full overflow-hidden bg-surface-200 cursor-pointer"
          title="Klik untuk melihat detail & foto lengkap"
        >
          {product.thumbnail_url ? (
            <Image
              src={product.thumbnail_url}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized={Boolean(product.thumbnail_url?.includes(".svg"))}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-200 text-slate-500">
              <AppWindow className="h-12 w-12" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-surface-100 via-transparent to-transparent opacity-90" />

          {/* Category & Status Badges */}
          <div className="absolute left-3 top-3 flex items-center gap-2">
            {product.category && (
              <span className="rounded-md border border-slate-700/60 bg-surface-50/90 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
                {product.category}
              </span>
            )}
            <span className="flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-950/85 px-2 py-1 text-[10px] font-semibold text-emerald-400 backdrop-blur-md">
              <CheckCircle2 className="h-3 w-3" />
              Aplikasi Siap Pakai
            </span>
          </div>

          {/* Quick Hover Peek Pill */}
          <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="inline-flex items-center gap-1 rounded-lg bg-surface-50/90 border border-surface-200 px-2 py-1 text-[10px] font-bold text-brand-300 backdrop-blur-md shadow-md">
              <FileText className="h-3 w-3" />
              Lihat Rincian
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          {/* Title */}
          <h3
            onClick={() => setIsDetailModalOpen(true)}
            className="text-base sm:text-lg font-bold text-white transition-colors group-hover:text-brand-400 cursor-pointer"
          >
            {product.title}
          </h3>

          {/* Clamped Description */}
          <div className="mt-2.5 flex-1">
            <p className="text-xs leading-relaxed text-slate-300 line-clamp-3">
              {product.description}
            </p>

            {/* "Lihat Deskripsi Lengkap" Action Link */}
            {isLongDescription && (
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(true)}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-400 hover:text-brand-300 transition-colors"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Lihat Deskripsi &amp; Spesifikasi Lengkap</span>
                <ArrowRight className="h-3 w-3 ml-0.5" />
              </button>
            )}
          </div>

          {/* Bottom Price & Dual CTAs */}
          <div className="mt-6 border-t border-surface-200/80 pt-4">
            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-xs font-medium text-slate-400">Sekali Bayar (Beli Lepas)</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold tracking-tight text-white">
                  {formatIDR(product.price)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {/* Secondary CTA: Detail Modal */}
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(true)}
                className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-xs font-bold text-slate-200 hover:bg-surface-200 hover:text-white transition-all active:scale-[0.98]"
                title="Buka rincian fitur dan deskripsi lengkap"
              >
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <span>Detail</span>
              </button>

              {/* Primary CTA: Beli Sekarang */}
              <button
                type="button"
                onClick={() => onBuy(product)}
                className="col-span-3 flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-600/30 transition-all hover:bg-brand-500 hover:shadow-brand-500/40 active:scale-[0.98]"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Beli Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP MODAL: DETAIL & DESKRIPSI LENGKAP PRODUK */}
      {isDetailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar with Thumbnail Header */}
            <div className="relative border-b border-surface-200 bg-surface-50/80 p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="absolute right-4 top-4 rounded-xl border border-surface-200 bg-surface-100 p-2 text-slate-400 hover:text-white hover:bg-surface-200 transition-colors"
                title="Tutup detail"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  <PackageCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    {product.category && (
                      <span className="rounded-md border border-slate-700 bg-surface-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        {product.category}
                      </span>
                    )}
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      Siap Pakai
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base sm:text-xl font-extrabold text-white leading-snug">
                    {product.title}
                  </h2>
                </div>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-slate-300">
              {/* Product Visual Banner Preview */}
              {product.thumbnail_url && (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-surface-200 bg-surface-200">
                  <Image
                    src={product.thumbnail_url}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    unoptimized={Boolean(product.thumbnail_url?.includes(".svg"))}
                    className="object-contain"
                  />
                </div>
              )}

              {/* Price & Delivery Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-surface-200/80 bg-surface-50 p-3.5">
                  <span className="text-[11px] font-semibold text-slate-400">Harga Beli Lepas</span>
                  <div className="text-xl font-extrabold text-white mt-0.5">
                    {formatIDR(product.price)}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    Sekali bayar tanpa biaya langganan
                  </span>
                </div>

                <div className="rounded-xl border border-surface-200/80 bg-surface-50 p-3.5 flex flex-col justify-center">
                  <span className="text-[11px] font-semibold text-slate-400">Pengiriman Akses</span>
                  <div className="text-xs font-bold text-white mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Auto-Share ke Google Drive</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    Langsung dibagikan ke akun Gmail Anda
                  </span>
                </div>
              </div>

              {/* Full Formatted Description (Preserves Line Breaks, Bullets, and Sections) */}
              <div className="rounded-xl border border-surface-200/80 bg-surface-50 p-4 sm:p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                  <FileText className="h-3.5 w-3.5 text-brand-400" />
                  <span>Rincian Fitur &amp; Spesifikasi Lengkap:</span>
                </h4>

                <div className="text-xs sm:text-[13px] leading-relaxed text-slate-200 whitespace-pre-line font-sans">
                  {product.description}
                </div>
              </div>

              {/* Guarantee Disclaimer Card */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 sm:p-4 text-xs text-slate-300 flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11px] sm:text-xs leading-relaxed">
                  <span className="font-bold text-amber-300">Jaminan Garansi VPstore: </span>
                  <span>
                    Tidak ada garansi uang kembali (non-refundable). Namun pembelian Anda dilindungi secara penuh dengan <strong>Garansi Tukar Unit</strong> jika file software mengalami kendala teknis atau tidak dapat diinstal sesuai panduan.
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="border-t border-surface-200 bg-surface-50/80 p-4 sm:p-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="rounded-xl border border-surface-200 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-surface-200 transition-colors"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDetailModalOpen(false);
                  onBuy(product);
                }}
                className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-brand-600/30 hover:bg-brand-500 hover:shadow-brand-500/40 transition-all active:scale-[0.98]"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Beli Sekarang ({formatIDR(product.price)})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
