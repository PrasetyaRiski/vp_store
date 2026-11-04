"use client";

import { useSearchParams, useRouter, notFound } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Terminal,
  Building2,
  ArrowRight,
  Sparkles,
  Info,
  Clock,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";

function SimulatorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get("order_id") || "ord_simulated";
  const invoiceId = searchParams.get("invoice_id") || `INV-${Date.now().toString().slice(-6)}`;
  const productId = searchParams.get("product_id") || "";
  const rawAmount = searchParams.get("amount") || "349000";
  const amount = parseInt(rawAmount, 10) || 349000;
  const buyerEmail = searchParams.get("email") || "pembeli@gmail.com";
  const desc = searchParams.get("desc") || "Pembelian Software Aplikasi VPstore";

  const [paymentMethod, setPaymentMethod] = useState<"qris" | "va">("qris");
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleSimulatePayment = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    setLogs([]);

    addLog("Memulai simulasi event pembayaran...");

    try {
      // 1. Send simulated payment event to backend endpoint
      const webhookPayload = {
        event: "payment.received",
        status: "PAID",
        data: {
          id: invoiceId,
          invoiceId: invoiceId,
          status: "PAID",
          amount: amount,
          customerEmail: buyerEmail,
          customerName: buyerEmail.split("@")[0],
          description: desc,
          metadata: {
            orderId: orderId,
            productId: productId,
            buyerEmail: buyerEmail,
          },
        },
      };

      addLog(`Mengirim event pembayaran ke backend...`);

      const res = await fetch("/api/webhook/mayar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-mayar-token": "simulator-secret-token",
        },
        body: JSON.stringify(webhookPayload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mengeksekusi simulasi pembayaran.");
      }

      addLog("✅ Pembayaran diverifikasi dan diterima server.");
      addLog("✅ Database Supabase: Status transaksi diperbarui ke 'PAID'.");

      if (data.driveAccessGranted) {
        addLog("✅ Google Drive API: Akses 'Viewer' berhasil diberikan ke Gmail pembeli.");
      } else {
        addLog("ℹ️ Google Drive API: Izin diproses (mode simulasi/kredensial lokal).");
      }

      addLog(`✅ Email Resend: Dispatching email konfirmasi ke ${buyerEmail}.`);
      addLog("🎉 Transaksi selesai! Mengalihkan ke Halaman Sukses VPstore...");

      setIsSuccess(true);

      // Redirect after 2.5 seconds to success page
      setTimeout(() => {
        router.push(`/success?order_id=${orderId}&invoice_id=${invoiceId}`);
      }, 2500);
    } catch (err: any) {
      console.error("Simulation error:", err);
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses simulasi.");
      addLog(`❌ Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Top Test Banner */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:p-4 text-xs text-amber-200">
        <div className="flex items-start sm:items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <span className="font-bold text-amber-300">VPstore • Simulator Pembayaran (Sandbox Mode)</span>
            <p className="mt-0.5 text-[10px] sm:text-[11px] text-slate-300 leading-relaxed">
              Halaman ini aktif untuk menguji seluruh alur backend (Supabase, Google Drive API, dan Resend) secara langsung di sini.
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="self-start sm:self-auto shrink-0 rounded-lg border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
        >
          Kembali ke Toko
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Simulated Payment UI */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-surface-200 bg-surface-100 shadow-xl">
            {/* Header */}
            <div className="border-b border-surface-200 bg-surface-50/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Simulasi Pembayaran VPstore
                  </span>
                  <h2 className="text-base font-bold text-white">Selesaikan Pembayaran</h2>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
                  <Clock className="h-3 w-3" />
                  <span>Menunggu Pembayaran</span>
                </div>
              </div>
            </div>

            {/* Payment Method Switcher */}
            <div className="p-5 border-b border-surface-200">
              <label className="text-xs font-semibold text-slate-300">Pilih Metode Pembayaran</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("qris")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-all ${
                    paymentMethod === "qris"
                      ? "border-brand-500 bg-brand-500/10 text-white"
                      : "border-surface-200 bg-surface-50 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  <QrCode className="h-4 w-4" />
                  <span>QRIS (Gopay/OVO/BCA)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("va")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-all ${
                    paymentMethod === "va"
                      ? "border-brand-500 bg-brand-500/10 text-white"
                      : "border-surface-200 bg-surface-50 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  <span>Virtual Account</span>
                </button>
              </div>

              {/* QRIS Dummy Container */}
              {paymentMethod === "qris" ? (
                <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-surface-200 bg-surface-50 p-6 text-center">
                  <div className="relative flex h-48 w-48 items-center justify-center rounded-2xl bg-white p-4 shadow-md">
                    <div className="grid h-full w-full grid-cols-6 grid-rows-6 gap-1 bg-slate-100 p-2 rounded-lg">
                      {Array.from({ length: 36 }).map((_, i) => (
                        <div
                          key={i}
                          className={`rounded-sm ${
                            i % 2 === 0 || i % 7 === 0 ? "bg-slate-900" : "bg-transparent"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="rounded bg-black px-2 py-0.5 text-[10px] font-mono font-bold text-white">
                        QRIS SIMULATOR
                      </span>
                    </div>
                  </div>
                  <span className="mt-3 text-xs font-medium text-slate-400">
                    Scan via BCA Mobile, GoPay, OVO, ShopeePay, atau DANA
                  </span>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50 p-5 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Bank Tujuan:</span>
                    <span className="font-bold text-white">BCA Virtual Account</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Nomor VA:</span>
                    <span className="font-mono font-bold text-brand-400 text-sm">
                      8077 0812 3456 7890
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Nama Penerima:</span>
                    <span className="font-bold text-white">VPstore</span>
                  </div>
                </div>
              )}
            </div>

            {/* Action Simulator Button */}
            <div className="p-5 bg-surface-50/50">
              <button
                onClick={handleSimulatePayment}
                disabled={isProcessing || isSuccess}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:shadow-emerald-500/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mengeksekusi Izin Drive & Email...</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Berhasil! Mengalihkan...</span>
                  </>
                ) : (
                  <>
                    <span>Simulasikan Bayar Berhasil</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="mt-2 text-center text-[11px] text-slate-400">
                Tombol ini memicu proses otomatisasi verifikasi pembayaran dan pemberian hak akses Google Drive.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Order Details & Live Simulator Log */}
        <div className="space-y-6 lg:col-span-5">
          {/* Order Details Card */}
          <div className="rounded-2xl border border-surface-200 bg-surface-100 p-5 shadow-lg">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ringkasan Pembelian VPstore
            </h3>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between border-b border-surface-200/80 pb-2">
                <dt className="text-slate-400">Invoice ID</dt>
                <dd className="font-mono font-medium text-slate-300 text-[11px]">{invoiceId}</dd>
              </div>

              <div className="flex justify-between border-b border-surface-200/80 pb-2">
                <dt className="text-slate-400">Akun Gmail</dt>
                <dd className="font-mono font-medium text-brand-400">{buyerEmail}</dd>
              </div>

              <div className="flex justify-between border-b border-surface-200/80 pb-2">
                <dt className="text-slate-400">Software</dt>
                <dd className="font-medium text-white text-right line-clamp-1">{desc}</dd>
              </div>

              <div className="flex justify-between pt-1">
                <dt className="text-sm font-bold text-white">Total Tagihan</dt>
                <dd className="text-base font-extrabold text-emerald-400">
                  {formatIDR(amount)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Real-time Server Log Console */}
          <div className="overflow-hidden rounded-2xl border border-surface-200 bg-surface-50 shadow-lg">
            <div className="flex items-center justify-between border-b border-surface-200 bg-surface-100 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-brand-400" />
                <span className="text-xs font-mono font-semibold text-slate-300">
                  Live Execution Console
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-slate-400 font-mono">READY</span>
              </div>
            </div>

            <div className="p-4 font-mono text-[11px] leading-relaxed text-slate-300 max-h-56 overflow-y-auto space-y-1.5 bg-black/40">
              {logs.length === 0 ? (
                <div className="text-slate-500 italic">
                  Klik tombol &quot;Simulasikan Bayar Berhasil&quot; di sebelah kiri untuk melihat proses eksekusi database, Google Drive, dan Resend secara langsung.
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="text-emerald-300">
                    {log}
                  </div>
                ))
              )}

              {errorMsg && (
                <div className="text-rose-400 mt-2 font-semibold">
                  [ERROR] {errorMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SimulatorPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      }
    >
      <SimulatorContent />
    </Suspense>
  );
}
