"use client";

import { useState } from "react";
import { Terminal, FolderGit2, Check, Copy, HardDrive, ShieldCheck, Zap } from "lucide-react";

export default function HeroCodeVault() {
  const [activeTab, setActiveTab] = useState<"tree" | "terminal" | "sla">("tree");
  const [copied, setCopied] = useState(false);

  const command = "git clone https://drive.google.com/drive/folders/devstore-vault";

  const handleCopy = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none overflow-hidden rounded-2xl border border-surface-200/90 bg-[#0c1017] shadow-2xl">
      {/* Top Window Bar */}
      <div className="flex items-center justify-between border-b border-surface-200/80 bg-surface-50/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-500/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 font-mono text-xs font-semibold text-slate-300">
            devstore-repo-vault v2.5
          </span>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center rounded-lg border border-surface-200 bg-surface-200/50 p-0.5">
          <button
            onClick={() => setActiveTab("tree")}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
              activeTab === "tree"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Arsitektur
          </button>
          <button
            onClick={() => setActiveTab("terminal")}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
              activeTab === "terminal"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Terminal
          </button>
          <button
            onClick={() => setActiveTab("sla")}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
              activeTab === "sla"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            SLA Akses
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="p-5 font-mono text-xs">
        {activeTab === "tree" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-[11px] pb-2 border-b border-surface-200/60">
              <span className="flex items-center gap-1.5 text-slate-300">
                <FolderGit2 className="h-3.5 w-3.5 text-brand-400" />
                google-drive-vault/saas-starter-kit/
              </span>
              <span className="text-emerald-400 font-bold">● Siap Diunduh</span>
            </div>

            <div className="space-y-1.5 text-slate-300 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-brand-300">📁 src/app/(dashboard)/</span>
                <span className="text-slate-500 text-[10px]">App Router v15</span>
              </div>
              <div className="flex items-center justify-between pl-4">
                <span className="text-slate-300">📄 workspace/page.tsx</span>
                <span className="text-slate-500 text-[10px]">SSR + Streaming</span>
              </div>
              <div className="flex items-center justify-between pl-4">
                <span className="text-slate-300">📄 settings/billing/page.tsx</span>
                <span className="text-slate-500 text-[10px]">Billing Portal</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-amber-300">📁 prisma/</span>
                <span className="text-slate-500 text-[10px]">PostgreSQL</span>
              </div>
              <div className="flex items-center justify-between pl-4">
                <span className="text-slate-300">📄 schema.prisma</span>
                <span className="text-slate-500 text-[10px]">Multi-Tenant RLS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-300">📁 docs/</span>
                <span className="text-slate-500 text-[10px]">Panduan Video HD</span>
              </div>
              <div className="flex items-center justify-between pl-4">
                <span className="text-slate-300">📄 01-setup-env.md</span>
                <span className="text-slate-500 text-[10px]">3 Menit Setup</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50/80 p-3 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Total Asset:</span>
              <span className="text-white font-bold">84 Files • 18.4 MB • Node 20+ LTS</span>
            </div>
          </div>
        )}

        {activeTab === "terminal" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-400 text-[11px]">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              <span>bash - devstore-quick-start</span>
            </div>

            <div className="rounded-xl bg-black/60 p-3.5 space-y-2 border border-surface-200/50">
              <p className="text-slate-400"># 1. Buka folder Drive yang otomatis di-share ke Gmail</p>
              <div className="flex items-center justify-between text-emerald-400">
                <code>cd ~/projects/saas-starter-kit</code>
                <button
                  onClick={handleCopy}
                  className="rounded p-1 text-slate-400 hover:text-white"
                  title="Copy command"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>

              <p className="text-slate-400 pt-1"># 2. Pasang dependensi & jalankan database</p>
              <p className="text-emerald-300">pnpm install && npx prisma db push</p>

              <p className="text-slate-400 pt-1"># 3. Jalankan server lokal</p>
              <p className="text-indigo-400">pnpm dev ➔ http://localhost:3000</p>
            </div>

            <p className="text-[11px] text-slate-400">
              Setiap template menyertakan file <code className="text-white">.env.example</code> lengkap dan instruksi step-by-step.
            </p>
          </div>
        )}

        {activeTab === "sla" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-400 text-[11px]">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>Otomatisasi Serverless Google Drive API</span>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-2.5 text-[11px] text-slate-300">
                <span className="font-bold text-emerald-400 mt-0.5">01</span>
                <div>
                  <span className="font-semibold text-white">Waktu Aktivasi Rata-rata</span>
                  <p className="text-slate-400">&lt; 3.2 Detik setelah pembayaran terkonfirmasi.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-brand-500/20 bg-brand-950/20 p-2.5 text-[11px] text-slate-300">
                <span className="font-bold text-brand-400 mt-0.5">02</span>
                <div>
                  <span className="font-semibold text-white">Hak Akses Viewer Permanen</span>
                  <p className="text-slate-400">Tidak ada masa kedaluwarsa. Akses tersimpan di tab &quot;Dibagikan dengan Saya&quot;.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-2.5 text-[11px] text-slate-300">
                <span className="font-bold text-indigo-400 mt-0.5">03</span>
                <div>
                  <span className="font-semibold text-white">Multi-Akun Google Guard</span>
                  <p className="text-slate-400">Dilengkapi deteksi profil Gmail agar terhindar dari error 403 Access Denied.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between border-t border-surface-200/80 bg-surface-50/60 px-4 py-2.5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Google Service Account: Connected
        </span>
        <span className="font-mono text-slate-400">Pembayaran QRIS Ready</span>
      </div>
    </div>
  );
}
