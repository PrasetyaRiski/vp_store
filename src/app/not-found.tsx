import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-surface-200 bg-surface-100 text-brand-400">
        <FileQuestion className="h-8 w-8" />
      </div>

      <h1 className="mt-6 text-2xl font-extrabold text-white sm:text-3xl">
        404 - Halaman Tidak Ditemukan
      </h1>

      <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-400">
        Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>

      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-600/30 transition-all hover:bg-brand-500 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog Utama</span>
        </Link>
      </div>
    </div>
  );
}
