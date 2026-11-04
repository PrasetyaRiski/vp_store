"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Lock, ArrowRight, Loader2, AlertCircle, ShieldCheck, KeyRound, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg("Masukkan password admin.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Password salah.");
      }

      // Redirect to main admin dashboard
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal masuk ke dashboard admin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-surface-200 bg-surface-100 p-8 shadow-2xl">
        {/* Glow accent */}
        <div className="pointer-events-none absolute -top-20 -right-20 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />

        {/* Brand header */}
        <div className="text-center">
          <div className="mx-auto relative h-16 w-16 overflow-hidden rounded-2xl shadow-xl shadow-brand-500/25">
            <Image
              src="/logo.png"
              alt="VPstore Logo"
              width={64}
              height={64}
              className="h-full w-full object-contain"
              priority
            />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
            VPstore Admin Cockpit
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Masukkan kode sandi otorisasi untuk mengelola pesanan & software
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-slate-300">
              Password Akses Admin
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <KeyRound className="h-4 w-4" />
              </div>
              <input
                id="admin-pass"
                type={showPassword ? "text" : "password"}
                inputMode="numeric"
                pattern="[0-9]*"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                disabled={isLoading}
                placeholder="Masukkan PIN / Password"
                autoComplete="current-password"
                className="w-full rounded-xl border border-surface-200 bg-surface-50 py-3.5 pl-10 pr-11 font-mono text-base tracking-widest text-white placeholder-slate-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition-all hover:bg-brand-500 hover:shadow-brand-500/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memverifikasi Otorisasi...</span>
              </>
            ) : (
              <>
                <span>Buka Dashboard Admin</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-surface-200/60 pt-4 text-center">
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            &larr; Kembali ke Katalog Toko VPstore
          </Link>
        </div>
      </div>
    </div>
  );
}
