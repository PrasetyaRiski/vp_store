"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  ShieldAlert,
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Lock,
  QrCode,
  Download,
  MessageCircle,
  CheckCircle2,
  Copy,
  Check,
} from "lucide-react";
import { Product } from "@/types";
import { formatIDR, validateEmail } from "@/lib/utils";

interface CheckoutModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CheckoutModal({ product, isOpen, onClose }: CheckoutModalProps) {
  const [step, setStep] = useState<"input" | "qris">("input");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<{ orderId: string; invoiceId: string } | null>(null);
  const [copiedPrice, setCopiedPrice] = useState(false);

  if (!isOpen || !product) return null;

  const emailValidation = validateEmail(email, true);
  const isEmailValid = emailValidation.isValid;

  const adminWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285133239079";

  const handleProceedToQRIS = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    if (!isEmailValid) {
      setErrorMessage(emailValidation.message || "Masukkan alamat Gmail yang valid.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Create pending order in database so it shows up in /admin
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status >= 400 && response.status < 500) {
          setErrorMessage(data.error || "Data pesanan tidak valid.");
          return;
        }
        throw new Error(data.error || "Gagal mempersiapkan tagihan pesanan.");
      }

      setOrderInfo({
        orderId: data.orderId || `ord_${Date.now()}`,
        invoiceId: data.invoiceId || `INV-${Date.now().toString().slice(-6)}`,
      });

      // Advance to QRIS payment step
      setStep("qris");
    } catch (err: any) {
      console.error("[CheckoutModal Error]", err);
      // Fallback: still advance to QRIS step even if DB had an issue so user can pay
      setOrderInfo({
        orderId: `ord_${Date.now()}`,
        invoiceId: `INV-${Date.now().toString().slice(-6)}`,
      });
      setStep("qris");
    } finally {
      setIsLoading(false);
    }
  };

  const handleModalClose = () => {
    if (isLoading) return;
    setStep("input");
    setErrorMessage(null);
    onClose();
  };

  const copyPrice = () => {
    navigator.clipboard.writeText(String(product.price));
    setCopiedPrice(true);
    setTimeout(() => setCopiedPrice(false), 2000);
  };

  // WhatsApp Message Formatter
  const waMessage = `Halo Admin VPstore, saya sudah bayar via QRIS untuk software berikut:

📦 Software: ${product.title}
💰 Total: ${formatIDR(product.price)}
📧 Gmail Akun Drive: ${email.trim()}
🧾 Invoice ID: ${orderInfo?.invoiceId || "INV-VPSTORE"}

Berikut saya lampirkan bukti transfernya. Mohon bantuannya untuk kirim akses Google Drive ya!`;

  const waUrl = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={handleModalClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-surface-200 bg-surface-100 shadow-2xl transition-all">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-surface-200/80 px-4 sm:px-6 py-3.5 sm:py-4 bg-surface-50/95 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
              {step === "input" ? <Lock className="h-4 w-4" /> : <QrCode className="h-4 w-4" />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {step === "input" ? "VPstore • Checkout Cepat" : "Pembayaran QRIS GoPay Merchant"}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-slate-400">
                {step === "input" ? "Tanpa registrasi akun & tanpa password" : "Scan kode & kirim bukti ke WhatsApp"}
              </p>
            </div>
          </div>
          <button
            onClick={handleModalClose}
            disabled={isLoading}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-surface-200 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6">
          {/* STEP 1: INPUT GMAIL */}
          {step === "input" && (
            <div className="space-y-4">
              {/* Order Summary Item */}
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    Software yang Dibeli
                  </span>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    Sekali Bayar (Beli Lepas)
                  </span>
                </div>

                <div className="mt-2 flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">{product.title}</h4>
                    <p className="mt-1 text-xs text-slate-400 line-clamp-2">{product.description}</p>
                  </div>
                  <span className="shrink-0 text-base font-extrabold text-brand-400">
                    {formatIDR(product.price)}
                  </span>
                </div>
              </div>

              {/* Form Input Gmail */}
              <form onSubmit={handleProceedToQRIS} className="space-y-4">
                <div>
                  <label htmlFor="gmail" className="block text-xs font-semibold text-slate-200">
                    Alamat Gmail Aktif Pembeli <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      id="gmail"
                      type="email"
                      value={email}
                      disabled={isLoading}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      onBlur={() => setTouched(true)}
                      placeholder="nama.anda@gmail.com"
                      autoComplete="email"
                      className={`w-full rounded-xl border bg-surface-50 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 transition-colors focus:outline-none focus:ring-1 ${
                        touched && !isEmailValid
                          ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/30"
                          : isEmailValid
                          ? "border-emerald-500/80 focus:border-emerald-500 focus:ring-emerald-500/30"
                          : "border-surface-200 focus:border-brand-500 focus:ring-brand-500/30"
                      }`}
                    />
                  </div>

                  {/* Realtime Validation Error / Hint */}
                  {touched && !isEmailValid && email.length > 0 ? (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-rose-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {emailValidation.message}
                    </p>
                  ) : isEmailValid ? (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-400">
                      Email valid. Hak akses Google Drive akan langsung dibagikan ke <strong>{email}</strong>.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      Wajib akun Google (<strong>@gmail.com</strong>) untuk menerima hak akses folder Google Drive aplikasi.
                    </p>
                  )}
                </div>

                {errorMessage && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Ketentuan Garansi Tukar Unit & Tanpa Uang Kembali */}
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 text-xs text-slate-300">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <div>
                    <span className="font-semibold text-amber-300">Ketentuan Garansi Pembelian:</span>
                    <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                      <strong>Tidak berlaku garansi uang kembali (non-refundable)</strong> setelah transaksi diproses. <strong>Garansi yang tersedia adalah Garansi Tukar Unit</strong>: jika file software mengalami kendala teknis atau tidak dapat diinstal sesuai panduan, kami siap memberikan unit/file pengganti baru hingga dapat digunakan dengan lancar.
                    </p>
                  </div>
                </div>

                {/* Price Total & Submit CTA */}
                <div className="pt-2">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                    <span>Total yang dibayar:</span>
                    <span className="text-base font-extrabold text-white">{formatIDR(product.price)}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || (touched && !isEmailValid)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition-all hover:bg-brand-500 hover:shadow-brand-500/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Mempersiapkan QRIS...</span>
                      </>
                    ) : (
                      <>
                        <span>Lanjut ke Pembayaran QRIS</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2: SCAN QRIS & SEND WHATSAPP CONFIRMATION */}
          {step === "qris" && (
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Back to Step 1 & Target Gmail */}
              <div className="flex items-center justify-between border-b border-surface-200/80 pb-3 text-xs">
                <button
                  type="button"
                  onClick={() => setStep("input")}
                  className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Ubah Email</span>
                </button>
                <div className="font-mono text-[11px] text-slate-300">
                  Gmail: <strong className="text-brand-400">{email}</strong>
                </div>
              </div>

              {/* Price Callout Banner */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Total Pembayaran Pas
                  </span>
                  <div className="text-xl sm:text-2xl font-extrabold text-white">
                    {formatIDR(product.price)}
                  </div>
                </div>

                <button
                  onClick={copyPrice}
                  className="flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  title="Salin nominal harga"
                >
                  {copiedPrice ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Nominal</span>
                    </>
                  )}
                </button>
              </div>

              {/* QRIS Code Image Container */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-surface-200 bg-white p-3.5 sm:p-4 shadow-xl">
                <div className="relative aspect-[1129/1600] w-full max-w-[290px] overflow-hidden rounded-xl">
                  <Image
                    src="/qris-bayarsini.jpg?v=20261206"
                    alt="QRIS Standar Pembayaran Nasional - BAYARSINI, DIGITAL & KREATIF"
                    fill
                    sizes="(max-width: 768px) 290px, 290px"
                    className="object-contain"
                    unoptimized
                    priority
                  />
                </div>

                <div className="mt-2 text-center">
                  <p className="text-[11px] font-bold text-slate-800">
                    Merchant: BAYARSINI, DIGITAL & KREATIF
                  </p>
                  <p className="text-[10px] font-mono text-slate-500">
                    NMID: ID1026618141687
                  </p>
                </div>

                <a
                  href="/qris-bayarsini.jpg?v=20261206"
                  download="QRIS-BAYARSINI-VPstore.jpg"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh Gambar QRIS (Bayar dari Galeri HP)</span>
                </a>
              </div>

              {/* Instructions */}
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-4 text-xs text-slate-300 space-y-2">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Petunjuk Selesaikan Pembayaran:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px] sm:text-xs pl-1">
                  <li>Scan QRIS di atas melalui <strong>GoPay, BCA, OVO, Dana, ShopeePay</strong>, atau mobile banking apa saja.</li>
                  <li>Masukkan nominal pas sebesar <strong className="text-white">{formatIDR(product.price)}</strong>.</li>
                  <li>Simpan tangkapan layar (screenshot) bukti transfer Anda.</li>
                  <li>Klik tombol hijau di bawah untuk mengirim bukti transfer ke WhatsApp admin.</li>
                </ol>
              </div>

              {/* BIG GREEN WHATSAPP BUTTON */}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 py-3.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xl shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:shadow-emerald-500/40 active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5 fill-current" />
                <span>Kirim Bukti Pembayaran via WhatsApp</span>
              </a>

              <p className="text-center text-[10px] text-slate-400 leading-relaxed">
                Setelah bukti bayar Anda terkirim di WhatsApp, admin akan segera memverifikasi dan membagikan hak akses folder Google Drive ke <strong>{email}</strong>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
