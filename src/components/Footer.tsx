import Image from "next/image";
import { Shield, Zap, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-surface-200 bg-surface-50 text-slate-400">
      {/* Guarantees & Value props */}
      <div className="border-b border-surface-200/60 bg-surface-100/40 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-500/20 bg-brand-500/10 text-brand-400">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Instan & Tanpa Ribet</h4>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  Tidak perlu registrasi akun atau buat password. Checkout praktis hanya dengan memasukkan akun Gmail dan scan kode QRIS.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Garansi Tukar Unit</h4>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  Tidak ada garansi uang kembali (non-refundable). Namun pembelian Anda dilindungi secara penuh dengan garansi tukar unit jika file software mengalami kendala teknis.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Auto-Share Drive &amp; WhatsApp</h4>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  Google Drive API otomatis membagikan hak akses folder software ke Gmail Anda, didukung konfirmasi cepat melalui WhatsApp admin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Info */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg shadow-md shadow-brand-500/20">
              <Image
                src="/logo.png"
                alt="VPstore Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-white">VPstore • Toko Software & Aplikasi Digital</p>
              <p className="text-xs text-slate-500">
                Pusat Penyedia Software & Aplikasi Siap Pakai untuk Bisnis dan Operasional Anda
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-slate-400">
            <a href="#katalog" className="hover:text-white transition-colors">
              Katalog
            </a>
            <a href="#cara-beli" className="hover:text-white transition-colors">
              Cara Beli
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <a
              href="https://viapremium.my-studio.my.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-300 font-semibold transition-colors"
            >
              <span>ViaPremium (Akun AI &amp; Premium)</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-surface-200/50 pt-6 text-center text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} VPstore. Hak Cipta Dilindungi. Sistem Penjualan Software & Aplikasi Digital Otomatis.
          </p>
        </div>
      </div>
    </footer>
  );
}
