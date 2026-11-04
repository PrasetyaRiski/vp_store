"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle,
  FolderDown,
  ExternalLink,
  AlertTriangle,
  Mail,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
  Users,
  Store,
} from "lucide-react";
import { Order } from "@/types";
import { formatIDR, getDriveUrl } from "@/lib/utils";

interface SuccessViewProps {
  orderId?: string;
  invoiceId?: string;
}

export default function SuccessView({ orderId, invoiceId }: SuccessViewProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      if (!orderId && !invoiceId) {
        setIsLoading(false);
        return;
      }

      try {
        const idToQuery = orderId || invoiceId;
        const res = await fetch(`/api/orders/${idToQuery}`);
        const data = await res.json();
        if (data.success && data.order) {
          setOrder(data.order);
        }
      } catch (err) {
        console.error("Failed to load order:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrder();
  }, [orderId, invoiceId]);

  const copyEmail = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentProduct = order?.product || order?.products;
  const buyerEmail = order?.buyer_email || "Akun Gmail Terdaftar";
  let driveFileId = currentProduct?.drive_file_id;
  if (!driveFileId || driveFileId.includes("DEMO-")) {
    driveFileId = "1IygDf49X0RRVRRape-60gTAlFuVZjlNO";
  }
  const driveUrl = getDriveUrl(driveFileId);

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Back to catalog button */}
      <div className="mb-4 sm:mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog Software VPstore</span>
        </Link>
      </div>

      {/* Main Success Container */}
      <div className="overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 shadow-2xl">
        {/* Top Banner */}
        <div className="relative border-b border-surface-200 bg-gradient-to-r from-emerald-950/70 via-surface-100 to-surface-100 p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Pembayaran Berhasil
                  </span>
                  <span className="text-[11px] sm:text-xs text-slate-400">VPstore Terverifikasi</span>
                </div>
                <h1 className="mt-1.5 sm:mt-2 text-lg font-extrabold text-white sm:text-2xl">
                  Akses File Software Anda Telah Aktif!
                </h1>
                <p className="mt-1 text-xs text-slate-300">
                  Folder Google Drive yang berisi file aplikasi dan panduan instalasi telah berhasil dibagikan ke Gmail Anda.
                </p>
              </div>
            </div>

            {/* Quick action button */}
            <a
              href={driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:shadow-emerald-500/40 active:scale-95 shrink-0"
            >
              <FolderDown className="h-4 w-4" />
              <span>Buka Google Drive</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-8 space-y-6 sm:space-y-8">
          {/* CRITICAL INSTRUCTION: Google Multi-Account Guide */}
          <div className="rounded-2xl border-2 border-amber-500/40 bg-amber-950/20 p-4 sm:p-6 shadow-sm">
            <div className="flex items-start gap-3 sm:gap-3.5">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs sm:text-base font-bold text-amber-300">
                  ⚠️ INSTRUKSI PENTING: Beralih Akun Google (Multi-Account)
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                  Pastikan membuka link Drive menggunakan akun Gmail yang didaftarkan saat checkout:{" "}
                  <span className="inline-block rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-amber-200 font-bold break-all">
                    {buyerEmail}
                  </span>
                </p>

                {/* Step-by-step switcher guide */}
                <div className="mt-3 sm:mt-4 rounded-xl border border-amber-500/20 bg-surface-50/70 p-3 sm:p-4 text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-white flex items-center gap-1.5 text-[11px] sm:text-xs">
                    <Users className="h-3.5 w-3.5 text-amber-400" />
                    Jika di layar muncul pesan &quot;Akses Ditolak (Access Denied)&quot;:
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-300 pl-1 text-[11px] sm:text-xs">
                    <li>Klik foto profil akun Google di pojok kanan atas browser Google Drive Anda.</li>
                    <li>
                      Pilih dan beralih ke akun <strong className="text-white break-all">{buyerEmail}</strong>.
                    </li>
                    <li>
                      Atau buka jendela browser <strong>Mode Incognito / Tab Penyamaran</strong> lalu login langsung ke akun Gmail di atas.
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Order Details & Summary Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Left: Transaction Info */}
            <div className="rounded-xl border border-surface-200 bg-surface-50 p-4 sm:p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Rincian Transaksi
              </h4>

              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between border-b border-surface-200/80 pb-2.5">
                  <dt className="text-slate-400">Status Pembayaran</dt>
                  <dd className="font-semibold text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    LUNAS (PAID)
                  </dd>
                </div>

                <div className="flex justify-between border-b border-surface-200/80 pb-2.5">
                  <dt className="text-slate-400">Software Aplikasi</dt>
                  <dd className="font-medium text-white text-right max-w-[180px] sm:max-w-none line-clamp-1">
                    {currentProduct?.title || "Aplikasi Software Siap Pakai"}
                  </dd>
                </div>

                <div className="flex justify-between border-b border-surface-200/80 pb-2.5">
                  <dt className="text-slate-400">Total Dibayar</dt>
                  <dd className="font-bold text-white text-right">
                    {order ? formatIDR(order.amount) : "Rp 349.000"}
                  </dd>
                </div>

                <div className="flex justify-between items-start border-b border-surface-200/80 pb-2.5">
                  <dt className="text-slate-400">Akun Terdaftar</dt>
                  <dd className="font-mono text-slate-200 flex items-center gap-1.5 text-right break-all">
                    <span className="truncate max-w-[150px] sm:max-w-[220px]">{buyerEmail}</span>
                    <button
                      onClick={() => copyEmail(buyerEmail)}
                      className="rounded p-1 text-slate-400 hover:text-white shrink-0"
                      title="Salin email"
                    >
                      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </dd>
                </div>

                <div className="flex justify-between items-center pt-1">
                  <dt className="text-slate-400">Nomor Invoice</dt>
                  <dd className="font-mono text-slate-400 text-[10px] sm:text-[11px] truncate max-w-[160px] sm:max-w-none">
                    {order?.mayar_invoice_id || invoiceId || "inv_auto_generated"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: Repository Access Card */}
            <div className="flex flex-col justify-between rounded-xl border border-surface-200 bg-surface-50 p-4 sm:p-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Folder File Software
                </h4>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Folder Google Drive ini berisi installer aplikasi, file database, serta panduan instalasi lengkap yang siap Anda unduh kapan saja.
                </p>

                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5 sm:p-3 text-[11px] text-emerald-400">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Folder privat siap diakses dengan akun Gmail terdaftar Anda.</span>
                </div>
              </div>

              <div className="mt-5 sm:mt-6">
                <a
                  href={driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-md shadow-brand-600/30 transition-all hover:bg-brand-500 active:scale-[0.99]"
                >
                  <FolderDown className="h-4 w-4" />
                  <span>Buka Folder & Download Software</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Email Notification Notice */}
          <div className="flex items-center gap-3 rounded-xl border border-surface-200/80 bg-surface-200/30 p-3.5 sm:p-4 text-xs text-slate-400">
            <Mail className="h-4 w-4 text-brand-400 shrink-0" />
            <span className="leading-relaxed">
              Bukti transaksi dan link akses permanen ke Google Drive juga telah dikirimkan ke kotak masuk email <strong className="text-white break-all">{buyerEmail}</strong> melalui Resend.
            </span>
          </div>

          {/* Kebijakan Garansi Tukar Unit */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 sm:p-4 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed text-[11px] sm:text-xs">
              <span className="font-bold text-amber-300">Ketentuan Garansi Layanan: </span>
              <span>
                Tidak berlaku garansi uang kembali (non-refundable). Namun pembelian Anda dilindungi secara penuh dengan <strong>Garansi Tukar Unit</strong> jika file software mengalami kendala teknis atau tidak dapat diinstal sesuai spesifikasi.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
