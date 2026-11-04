"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { QrCode, Menu, X, Lock } from "lucide-react";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-surface-200 bg-surface-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        {/* Brand / Logo: VPstore */}
        <Link href="/" onClick={closeMenu} className="group flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative h-9 w-9 sm:h-10 sm:w-10 overflow-hidden rounded-xl shadow-lg shadow-brand-500/20 transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/logo.png"
              alt="VPstore Logo"
              width={40}
              height={40}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white leading-none">
              VPstore
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 mt-0.5 truncate max-w-[150px] sm:max-w-none">
              Toko Software Siap Pakai
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <a
            href="#katalog"
            className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Katalog Software
          </a>
          <a
            href="#cara-beli"
            className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Cara Pembelian
          </a>
          <a
            href="#faq"
            className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Ketentuan & FAQ
          </a>
        </nav>

        {/* Right CTA / QRIS Indicator + Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Payment QRIS Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium text-emerald-400">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            <QrCode className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Pembayaran QRIS</span>
            <span className="sm:hidden text-[10px]">QRIS</span>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Tutup Menu" : "Buka Menu"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-surface-200 bg-surface-100 text-slate-300 hover:text-white md:hidden transition-colors"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="border-b border-surface-200 bg-surface-100 px-4 py-4 md:hidden animate-in slide-in-from-top-2 duration-200 shadow-2xl">
          <nav className="flex flex-col gap-2">
            <a
              href="#katalog"
              onClick={closeMenu}
              className="flex items-center justify-between rounded-xl p-3 text-xs font-semibold text-slate-200 hover:bg-surface-200 hover:text-white transition-colors"
            >
              <span>Katalog Software</span>
              <span className="text-[10px] text-slate-500 font-mono">LIHAT</span>
            </a>
            <a
              href="#cara-beli"
              onClick={closeMenu}
              className="flex items-center justify-between rounded-xl p-3 text-xs font-semibold text-slate-200 hover:bg-surface-200 hover:text-white transition-colors"
            >
              <span>Cara Pembelian</span>
              <span className="text-[10px] text-slate-500 font-mono">3 LANGKAH</span>
            </a>
            <a
              href="#faq"
              onClick={closeMenu}
              className="flex items-center justify-between rounded-xl p-3 text-xs font-semibold text-slate-200 hover:bg-surface-200 hover:text-white transition-colors"
            >
              <span>Ketentuan & FAQ</span>
              <span className="text-[10px] text-slate-500 font-mono">INFO</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
