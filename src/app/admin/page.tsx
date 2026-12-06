"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Store,
  DollarSign,
  ShoppingBag,
  CheckCircle2,
  Clock,
  XCircle,
  FolderDown,
  RefreshCw,
  Search,
  Plus,
  Trash2,
  Edit2,
  LogOut,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Loader2,
  AppWindow,
  Mail,
  HardDrive,
  Copy,
  Check,
  Zap,
  QrCode,
  UploadCloud,
  ImageIcon,
  Link as LinkIcon,
  X,
  Smartphone,
  Download,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { Product, Order } from "@/types";

interface StatsData {
  totalRevenue: number;
  totalOrders: number;
  paidCount: number;
  pendingCount: number;
  failedCount: number;
  driveGrantedCount: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "diagnostics">("orders");

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<StatsData>({
    totalRevenue: 0,
    totalOrders: 0,
    paidCount: 0,
    pendingCount: 0,
    failedCount: 0,
    driveGrantedCount: 0,
  });
  const [orderFilter, setOrderFilter] = useState<"ALL" | "PAID" | "PENDING" | "FAILED">("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [reshareLoadingId, setReshareLoadingId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);

  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imageUploadMethod, setImageUploadMethod] = useState<"local" | "url">("local");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [productForm, setProductForm] = useState({
    title: "",
    category: "Kasir & Retail",
    price: "",
    drive_file_id: "",
    description: "",
    thumbnail_url: "",
  });
  const [isProductSaving, setIsProductSaving] = useState(false);
  const [productModalError, setProductModalError] = useState<string | null>(null);

  // Toast notification
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // PWA State on Mobile
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showPwaBanner, setShowPwaBanner] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  // 1. Check Authentication on Mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        } else {
          router.push("/admin/login");
        }
      } catch (err) {
        router.push("/admin/login");
      }
    }
    checkAuth();

    // Check PWA Standalone Mode & Platform
    if (typeof window !== "undefined") {
      const isStandaloneMode =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as any).standalone === true;
      setIsStandalone(isStandaloneMode);

      const isApple = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      setIsIos(isApple);

      if (window.__pwaInstallPrompt) {
        setCanInstallPwa(true);
      }

      const handlePromptAvailable = () => {
        setCanInstallPwa(true);
      };
      window.addEventListener("pwa-prompt-available", handlePromptAvailable);

      const isDismissed = localStorage.getItem("vpstore_admin_pwa_dismissed");
      if (isDismissed) {
        setShowPwaBanner(false);
      }

      return () => {
        window.removeEventListener("pwa-prompt-available", handlePromptAvailable);
      };
    }
  }, [router]);

  const handleInstallPwa = async () => {
    if (window.__pwaInstallPrompt) {
      window.__pwaInstallPrompt.prompt();
      const choiceResult = await window.__pwaInstallPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        setCanInstallPwa(false);
        setShowPwaBanner(false);
        showToast("Aplikasi VPstore Admin berhasil dipasang!", "success");
      }
      window.__pwaInstallPrompt = null;
    } else if (isIos) {
      setShowIosGuide(true);
    } else {
      showToast("Buka menu browser (titik 3) lalu pilih 'Tambahkan ke Layar Utama'.", "success");
    }
  };

  const dismissPwaBanner = () => {
    setShowPwaBanner(false);
    try {
      localStorage.setItem("vpstore_admin_pwa_dismissed", "true");
    } catch (_) {}
  };

  // 2. Fetch Orders & Stats
  const fetchOrders = async () => {
    setIsOrdersLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
        if (data.stats) setStats(data.stats);
      } else if (res.status === 401) {
        router.push("/admin/login");
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  // 3. Fetch Products
  const fetchProducts = async () => {
    setIsProductsLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsProductsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
      fetchProducts();
    }
  }, [isAuthenticated]);

  // 4. Logout handler
  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      router.push("/admin/login");
    }
  };

  // 5. Reshare Drive Access & Email Trigger
  const handleReshare = async (orderId: string) => {
    setReshareLoadingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/reshare`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal memproses pengiriman ulang.");
      }

      showToast(data.message || "Akses Google Drive & email berhasil dikirimkan ulang!", "success");
      fetchOrders();
    } catch (err: any) {
      showToast(err.message || "Gagal mengirimkan akses.", "error");
    } finally {
      setReshareLoadingId(null);
    }
  };

  // 5b. Delete Order from History
  const handleDeleteOrder = async (orderId: string, email: string) => {
    if (
      !confirm(
        `Hapus pesanan untuk "${email}" secara permanen dari riwayat? Tindakan ini tidak dapat dibatalkan.`
      )
    ) {
      return;
    }

    setDeletingOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus pesanan.");
      }

      showToast("Pesanan berhasil dihapus dari riwayat!", "success");
      fetchOrders();
    } catch (err: any) {
      showToast(err.message || "Gagal menghapus pesanan.", "error");
    } finally {
      setDeletingOrderId(null);
    }
  };

  // 6. Handle Local File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setProductModalError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengunggah foto.");
      }

      // Update productForm with the local server URL
      setProductForm((prev) => ({ ...prev, thumbnail_url: data.url }));
      showToast("Foto produk dari lokal berhasil diunggah!", "success");
    } catch (err: any) {
      setProductModalError(err.message || "Gagal mengunggah foto dari lokal.");
    } finally {
      setIsUploadingImage(false);
      // Reset input value so user can upload the same file again if needed
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // 7. Product Form Submit
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title || !productForm.price || !productForm.drive_file_id || !productForm.description) {
      setProductModalError("Mohon lengkapi semua field yang wajib diisi.");
      return;
    }

    setIsProductSaving(true);
    setProductModalError(null);

    try {
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PUT" : "POST";

      // Clean price (strip dots or non-digits)
      const cleanPrice = parseInt(String(productForm.price).replace(/\D/g, ""), 10);
      if (isNaN(cleanPrice) || cleanPrice <= 0) {
        setProductModalError("Nominal harga tidak valid.");
        setIsProductSaving(false);
        return;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...productForm,
          price: cleanPrice,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyimpan data software.");
      }

      showToast(editingProduct ? "Software berhasil diperbarui!" : "Software baru berhasil ditambahkan!", "success");
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductForm({
        title: "",
        category: "Kasir & Retail",
        price: "",
        drive_file_id: "",
        description: "",
        thumbnail_url: "",
      });
      fetchProducts();
    } catch (err: any) {
      setProductModalError(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsProductSaving(false);
    }
  };

  // 8. Toggle / Deactivate Product
  const handleToggleProduct = async (product: Product) => {
    const action = product.is_active ? "menonaktifkan" : "mengaktifkan";
    if (!confirm(`Apakah Anda yakin ingin ${action} software "${product.title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengubah status.");
      }

      showToast(`Status software berhasil diubah.`, "success");
      fetchProducts();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 9. Permanently Delete Product
  const handlePermanentDelete = async (product: Product) => {
    if (!confirm(`Hapus permanen software "${product.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
      const res = await fetch(`/api/admin/products/${product.id}?permanent=true`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus software.");
      }

      showToast("Software berhasil dihapus permanen.", "success");
      fetchProducts();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        orderFilter === "ALL" || order.status === orderFilter;
      const matchesSearch =
        order.buyer_email.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.mayar_invoice_id.toLowerCase().includes(orderSearch.toLowerCase()) ||
        (order.product?.title && order.product.title.toLowerCase().includes(orderSearch.toLowerCase()));

      return matchesFilter && matchesSearch;
    });
  }, [orders, orderFilter, orderSearch]);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold shadow-2xl transition-all ${
            toastMsg.type === "success"
              ? "border border-emerald-500/40 bg-emerald-950/90 text-emerald-300"
              : "border border-rose-500/40 bg-rose-950/90 text-rose-300"
          }`}
        >
          {toastMsg.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Admin Cockpit Top Bar (Safe Area for PWA Standalone Mode) */}
      <div className="border-b border-surface-200 bg-surface-100/70 backdrop-blur-md sticky top-0 z-30 pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl shadow-lg shadow-brand-500/20">
              <Image
                src="/logo.png"
                alt="VPstore Logo"
                width={40}
                height={40}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-white">VPstore Admin</span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 font-mono">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Pusat Kendali Pesanan & Software</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-50 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <span>Lihat Toko</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-1.5 text-xs font-semibold text-rose-400 hover:border-rose-500/40 hover:bg-rose-950/20 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-4 sm:pt-8 space-y-4 sm:space-y-8">
        {/* PWA Mobile Install Banner */}
        {!isStandalone && showPwaBanner && (
          <div className="relative overflow-hidden rounded-2xl border border-brand-500/30 bg-gradient-to-r from-brand-950/40 via-surface-100 to-indigo-950/30 p-3.5 sm:p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                  <span>Pasang Aplikasi VPstore Admin di HP</span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                    PWA Ready
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Kelola pesanan dan akses Google Drive seperti aplikasi Android/iPhone tanpa perlu buka browser terus-menerus.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-brand-600/30 hover:bg-brand-500 active:scale-95 transition-all"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Pasang di HP</span>
              </button>
              <button
                type="button"
                onClick={dismissPwaBanner}
                className="rounded-xl border border-surface-200 bg-surface-50 p-2 text-slate-400 hover:text-white transition-colors"
                title="Tutup banner"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Bento Stat Metrics: 2-Cols on Mobile, 4-Cols on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {/* Revenue */}
          <div className="rounded-2xl border border-surface-200 bg-surface-100 p-3.5 sm:p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Total Omzet</span>
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
            </div>
            <p className="mt-1.5 sm:mt-3 text-lg sm:text-2xl font-extrabold text-white tracking-tight break-all">
              {formatIDR(stats.totalRevenue)}
            </p>
            <span className="mt-0.5 sm:mt-1 block text-[10px] sm:text-[11px] text-emerald-400 font-medium truncate">
              {stats.paidCount} transaksi berhasil
            </span>
          </div>

          {/* Total Orders */}
          <div className="rounded-2xl border border-surface-200 bg-surface-100 p-3.5 sm:p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Total Pesanan</span>
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
            </div>
            <p className="mt-1.5 sm:mt-3 text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              {stats.totalOrders}
            </p>
            <span className="mt-0.5 sm:mt-1 block text-[10px] sm:text-[11px] text-slate-400 truncate">
              {stats.pendingCount} pending
            </span>
          </div>

          {/* Drive Access Granted */}
          <div className="rounded-2xl border border-surface-200 bg-surface-100 p-3.5 sm:p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Akses Drive</span>
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                <FolderDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
            </div>
            <p className="mt-1.5 sm:mt-3 text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              {stats.driveGrantedCount}
            </p>
            <span className="mt-0.5 sm:mt-1 block text-[10px] sm:text-[11px] text-indigo-400 truncate">
              Otomatis via API
            </span>
          </div>

          {/* Software Catalog Count */}
          <div className="rounded-2xl border border-surface-200 bg-surface-100 p-3.5 sm:p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Katalog Aktif</span>
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                <AppWindow className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
            </div>
            <p className="mt-1.5 sm:mt-3 text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              {products.length}
            </p>
            <span className="mt-0.5 sm:mt-1 block text-[10px] sm:text-[11px] text-amber-400 truncate">
              {products.filter((p) => p.is_active).length} software aktif
            </span>
          </div>
        </div>

        {/* Tab Switcher: Horizontal touch-scroll on mobile */}
        <div className="flex items-center gap-2 border-b border-surface-200 pb-3 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0">
          <button
            onClick={() => setActiveTab("orders")}
            className={`shrink-0 flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "orders"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/30"
                : "border border-surface-200 bg-surface-100 text-slate-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Daftar Pesanan ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("products")}
            className={`shrink-0 flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "products"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/30"
                : "border border-surface-200 bg-surface-100 text-slate-400 hover:text-white"
            }`}
          >
            <AppWindow className="h-4 w-4" />
            <span>Katalog Software ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("diagnostics")}
            className={`shrink-0 flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "diagnostics"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/30"
                : "border border-surface-200 bg-surface-100 text-slate-400 hover:text-white"
            }`}
          >
            <HardDrive className="h-4 w-4" />
            <span>Diagnostik & Integrasi</span>
          </button>
        </div>

        {/* TAB 1: ORDERS MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {/* Filter and Search Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Status Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(["ALL", "PAID", "PENDING", "FAILED"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setOrderFilter(filter)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      orderFilter === filter
                        ? "bg-surface-200 text-white border border-slate-600"
                        : "border border-surface-200/60 bg-surface-100/50 text-slate-400 hover:text-white"
                    }`}
                  >
                    {filter === "ALL"
                      ? `Semua (${orders.length})`
                      : filter === "PAID"
                      ? `Lunas (${stats.paidCount})`
                      : filter === "PENDING"
                      ? `Menunggu (${stats.pendingCount})`
                      : `Gagal (${stats.failedCount})`}
                  </button>
                ))}
              </div>

              {/* Search & Refresh */}
              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Cari Gmail / Invoice..."
                    className="w-full rounded-xl border border-surface-200 bg-surface-100 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <button
                  onClick={fetchOrders}
                  disabled={isOrdersLoading}
                  className="flex items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-100 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors disabled:opacity-50"
                  title="Refresh data"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isOrdersLoading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Orders Display: Dual-View (Mobile Touch Cards vs Desktop Table) */}
            <div className="rounded-2xl border border-surface-200 bg-surface-100 shadow-xl overflow-hidden">
              {/* 1. Mobile Cards View (< 640px) */}
              <div className="block sm:hidden divide-y divide-surface-200/70">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const isResharing = reshareLoadingId === order.id;

                    return (
                      <div key={order.id} className="p-4 space-y-3 hover:bg-surface-50/40 transition-colors">
                        {/* Top: Email & Status Badge */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-bold text-white truncate max-w-[200px]">
                                {order.buyer_email}
                              </span>
                              <button
                                onClick={() => copyText(order.buyer_email, order.id)}
                                className="text-slate-400 hover:text-white p-1"
                                title="Salin email"
                                aria-label={`Salin email ${order.buyer_email}`}
                              >
                                {copiedId === order.id ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            <span className="block font-mono text-[10px] text-slate-500 truncate">
                              {order.mayar_invoice_id}
                            </span>
                          </div>

                          {/* Status Pill */}
                          <div className="shrink-0">
                            {order.status === "PAID" ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                                <CheckCircle2 className="h-3 w-3" />
                                LUNAS
                              </span>
                            ) : order.status === "PENDING" ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                                <Clock className="h-3 w-3" />
                                MENUNGGU
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/20">
                                <XCircle className="h-3 w-3" />
                                GAGAL
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Middle: Software Title & Meta */}
                        <div className="rounded-xl border border-surface-200/60 bg-surface-50/60 p-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-slate-200 line-clamp-1">
                              {order.product?.title || "Software Aplikasi"}
                            </span>
                            <span className="font-bold text-white shrink-0">
                              {formatIDR(order.amount)}
                            </span>
                          </div>

                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400 pt-1.5 border-t border-surface-200/40">
                            <span>
                              {new Date(order.created_at).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>

                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-500">Drive:</span>
                              {order.drive_access_granted ? (
                                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[10px]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Terkirim
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-slate-500 text-[10px]">
                                  <Clock className="h-3 w-3" />
                                  Belum
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bottom Action Buttons: Full touch-friendly targets */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => handleReshare(order.id)}
                            disabled={isResharing || deletingOrderId === order.id}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-950/20 py-2.5 px-3 text-xs font-bold text-brand-300 hover:bg-brand-900/30 transition-all disabled:opacity-50"
                          >
                            {isResharing ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-400" />
                                <span>Memproses...</span>
                              </>
                            ) : (
                              <>
                                <FolderDown className="h-3.5 w-3.5 text-brand-400" />
                                <span>Reshare &amp; Email</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteOrder(order.id, order.buyer_email)}
                            disabled={deletingOrderId === order.id || isResharing}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/20 py-2.5 px-3 text-xs font-bold text-rose-300 hover:bg-rose-900/40 transition-all disabled:opacity-50"
                          >
                            {deletingOrderId === order.id ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-400" />
                                <span>Menghapus...</span>
                              </>
                            ) : (
                              <>
                                <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                                <span>Hapus</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-xs text-slate-500">
                    {isOrdersLoading ? "Memuat data pesanan..." : "Belum ada data pesanan yang sesuai."}
                  </div>
                )}
              </div>

              {/* 2. Desktop Table View (>= 640px) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-surface-200 bg-surface-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Tanggal</th>
                      <th className="px-5 py-3.5">Akun Gmail Pembeli</th>
                      <th className="px-5 py-3.5">Software Aplikasi</th>
                      <th className="px-5 py-3.5">Nominal</th>
                      <th className="px-5 py-3.5">Status Pembayaran</th>
                      <th className="px-5 py-3.5">Akses Drive</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-200/60 text-slate-300">
                    {filteredOrders.length > 0 ? (
                      filteredOrders.map((order) => {
                        const isResharing = reshareLoadingId === order.id;

                        return (
                          <tr key={order.id} className="hover:bg-surface-50/50 transition-colors">
                            {/* Date */}
                            <td className="px-5 py-4 whitespace-nowrap text-slate-400 text-[11px]">
                              {new Date(order.created_at).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>

                            {/* Buyer Gmail */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-medium text-white">
                                  {order.buyer_email}
                                </span>
                                <button
                                  onClick={() => copyText(order.buyer_email, order.id)}
                                  className="text-slate-500 hover:text-white"
                                  title="Salin email"
                                >
                                  {copiedId === order.id ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                              </div>
                              <span className="block font-mono text-[10px] text-slate-500">
                                {order.mayar_invoice_id}
                              </span>
                            </td>

                            {/* Software */}
                            <td className="px-5 py-4">
                              <span className="font-semibold text-slate-200 line-clamp-1 max-w-[200px]">
                                {order.product?.title || "Software Aplikasi"}
                              </span>
                              {order.product?.category && (
                                <span className="text-[10px] text-slate-500">
                                  {order.product.category}
                                </span>
                              )}
                            </td>

                            {/* Amount */}
                            <td className="px-5 py-4 whitespace-nowrap font-bold text-white">
                              {formatIDR(order.amount)}
                            </td>

                            {/* Status Tagihan */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              {order.status === "PAID" ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400 border border-emerald-500/20">
                                  <CheckCircle2 className="h-3 w-3" />
                                  LUNAS
                                </span>
                              ) : order.status === "PENDING" ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-400 border border-amber-500/20">
                                  <Clock className="h-3 w-3" />
                                  MENUNGGU
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-400 border border-rose-500/20">
                                  <XCircle className="h-3 w-3" />
                                  GAGAL
                                </span>
                              )}
                            </td>

                            {/* Drive Access Status */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              {order.drive_access_granted ? (
                                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Terkirim
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-slate-500 text-[11px]">
                                  <Clock className="h-3.5 w-3.5" />
                                  Belum
                                </span>
                              )}
                            </td>

                            {/* Action: Manual Reshare & Delete */}
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleReshare(order.id)}
                                  disabled={isResharing || deletingOrderId === order.id}
                                  className="inline-flex items-center gap-1 rounded-xl border border-surface-200 bg-surface-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:border-brand-500 hover:text-white transition-all disabled:opacity-50"
                                  title="Beri hak akses Google Drive dan kirim email konfirmasi ulang"
                                >
                                  {isResharing ? (
                                    <>
                                      <Loader2 className="h-3 w-3 animate-spin text-brand-400" />
                                      <span>Memproses...</span>
                                    </>
                                  ) : (
                                    <>
                                      <FolderDown className="h-3 w-3 text-brand-400" />
                                      <span>Reshare & Email</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => handleDeleteOrder(order.id, order.buyer_email)}
                                  disabled={deletingOrderId === order.id || isResharing}
                                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/20 px-2.5 py-1.5 text-[11px] font-bold text-rose-300 hover:border-rose-500 hover:bg-rose-900/40 hover:text-white transition-all disabled:opacity-50"
                                  title="Hapus pesanan ini secara permanen dari riwayat transaksi"
                                >
                                  {deletingOrderId === order.id ? (
                                    <>
                                      <Loader2 className="h-3 w-3 animate-spin text-rose-400" />
                                      <span>Menghapus...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Trash2 className="h-3 w-3 text-rose-400" />
                                      <span>Hapus</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          {isOrdersLoading
                            ? "Memuat data pesanan..."
                            : "Belum ada data pesanan yang sesuai."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS CATALOG MANAGEMENT */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Daftar Software di VPstore</h3>
                <p className="text-xs text-slate-400">
                  Kelola software, harga sekali bayar, dan ID folder Google Drive yang dibagikan ke pembeli.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({
                    title: "",
                    category: "Kasir & Retail",
                    price: "",
                    drive_file_id: "",
                    description: "",
                    thumbnail_url: "",
                  });
                  setImageUploadMethod("local");
                  setProductModalError(null);
                  setIsProductModalOpen(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-600/30 hover:bg-brand-500 transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Software Baru</span>
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className={`rounded-2xl border bg-surface-100 p-5 shadow-card transition-all ${
                    product.is_active ? "border-surface-200" : "border-rose-500/30 opacity-60"
                  }`}
                >
                  {/* Thumbnail Preview in Card */}
                  {product.thumbnail_url && (
                    <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-xl bg-surface-200">
                      <Image
                        src={product.thumbnail_url}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded bg-surface-200 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        {product.category || "Software"}
                      </span>
                      <h4 className="mt-2 text-sm font-bold text-white line-clamp-1">{product.title}</h4>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        product.is_active
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-rose-500/10 text-rose-400"
                      }`}
                    >
                      {product.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {product.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-surface-200/60 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Harga:</span>
                      <span className="font-bold text-white">{formatIDR(product.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">ID Google Drive:</span>
                      <span className="font-mono text-slate-300 text-[11px] truncate max-w-[160px]">
                        {product.drive_file_id}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-surface-200/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setEditingProduct(product);
                        setProductForm({
                          title: product.title,
                          category: product.category || "Kasir & Retail",
                          price: Number(product.price).toLocaleString("id-ID"),
                          drive_file_id: product.drive_file_id,
                          description: product.description,
                          thumbnail_url: product.thumbnail_url || "",
                        });
                        setImageUploadMethod(
                          product.thumbnail_url?.startsWith("/uploads/") ? "local" : "url"
                        );
                        setProductModalError(null);
                        setIsProductModalOpen(true);
                      }}
                      className="flex items-center gap-1 rounded-lg border border-surface-200 bg-surface-50 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      <Edit2 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleProduct(product)}
                        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          product.is_active
                            ? "border-amber-500/30 text-amber-400 hover:bg-amber-950/20"
                            : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/20"
                        }`}
                        title={product.is_active ? "Sembunyikan dari katalog" : "Tayangkan di katalog"}
                      >
                        {product.is_active ? <span>Nonaktifkan</span> : <span>Aktifkan</span>}
                      </button>

                      <button
                        onClick={() => handlePermanentDelete(product)}
                        className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-1.5 text-rose-400 hover:bg-rose-900/40 transition-colors"
                        title="Hapus software permanen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: DIAGNOSTICS & SYSTEM STATUS */}
        {activeTab === "diagnostics" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Supabase Status */}
            <div className="rounded-2xl border border-surface-200 bg-surface-100 p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Database Supabase (PostgreSQL)</h4>
                    <span className="text-[11px] text-emerald-400 font-mono">STATUS: CONNECTED</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Menyimpan data pesanan (orders), katalog software (products), dan status pemberian hak akses Google Drive.
              </p>
            </div>

            {/* Google Drive API Status */}
            <div className="rounded-2xl border border-surface-200 bg-surface-100 p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <FolderDown className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Google Drive API Service Account</h4>
                    <span className="text-[11px] text-emerald-400 font-mono">STATUS: TERHUBUNG</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Service Account otomatis mengeksekusi <code className="text-white">drive.permissions.create</code> dengan role <strong>Viewer/Reader</strong> ke alamat Gmail pembeli.
              </p>
              <div className="rounded-lg bg-surface-50 p-2.5 text-[11px] font-mono text-slate-300 border border-surface-200">
                Kredensial: Service Account Terotentikasi (.env.local)
              </div>
            </div>

            {/* Resend Email Status */}
            <div className="rounded-2xl border border-surface-200 bg-surface-100 p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Resend Email Service</h4>
                    <span className="text-[11px] text-emerald-400 font-mono">STATUS: AKTIF</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Mengirimkan tanda terima transaksi dan direct link ke Google Drive otomatis ke kotak masuk Gmail pembeli.
              </p>
              <div className="rounded-lg bg-surface-50 p-2.5 text-[11px] font-mono text-slate-300 border border-surface-200">
                Pengirim: VPstore Transaksional (.env.local)
              </div>
            </div>

            {/* QRIS & WhatsApp Status */}
            <div className="rounded-2xl border border-surface-200 bg-surface-100 p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Pembayaran QRIS & WhatsApp</h4>
                    <span className="text-[11px] text-emerald-400 font-mono">STATUS: ACTIVE</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Pembeli melakukan scan QRIS GoPay Merchant (BAYARSINI, DIGITAL & KREATIF &bull; NMID: ID1026618141687) dan mengonfirmasi bukti bayar ke nomor WhatsApp admin. Tombol <strong>Reshare & Email</strong> siap memproses pengiriman akses Google Drive.
              </p>
              <div className="rounded-lg bg-surface-50 p-2.5 text-[11px] font-mono text-slate-300 border border-surface-200">
                WhatsApp Admin: 085133239079
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: TAMBAH / EDIT SOFTWARE DENGAN OPSI UPLOAD DARI LOKAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !isProductSaving && !isUploadingImage && setIsProductModalOpen(false)}
          />

          <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-surface-200 bg-surface-100 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-surface-200 px-4 sm:px-6 py-3.5 sm:py-4 bg-surface-50/90 backdrop-blur-md">
              <h3 className="text-sm font-bold text-white">
                {editingProduct ? "Edit Software Aplikasi" : "Tambah Software Baru ke Katalog"}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                disabled={isProductSaving || isUploadingImage}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Judul Software Aplikasi <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={productForm.title}
                  onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                  placeholder="Contoh: Software Kasir Minimarket Pro"
                  className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Kategori Usaha <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-xs text-white focus:border-brand-500 focus:outline-none"
                  >
                    <option value="Kasir & Retail">Kasir & Retail</option>
                    <option value="Toko Online">Toko Online</option>
                    <option value="Kesehatan & Medis">Kesehatan & Medis</option>
                    <option value="Pendidikan & Kursus">Pendidikan & Kursus</option>
                    <option value="Otomasi Bisnis">Otomasi Bisnis</option>
                    <option value="Manajemen Bisnis">Manajemen Bisnis</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Harga Beli Lepas (IDR) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={productForm.price}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, "");
                      const formatted = raw ? Number(raw).toLocaleString("id-ID") : "";
                      setProductForm({ ...productForm, price: formatted });
                    }}
                    placeholder="Contoh: 199.000 atau 350.000"
                    className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  ID Folder Google Drive Privat <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={productForm.drive_file_id}
                  onChange={(e) => setProductForm({ ...productForm, drive_file_id: e.target.value })}
                  placeholder="ID folder Drive (contoh: 1IygDf49X0RRVRRape-60gTAlFuVZjlNO)"
                  className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                  required
                />
                <span className="mt-1 block text-[10px] text-slate-400">
                  Pastikan folder ini sudah di-share ke email Service Account sebagai Editor.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Rincian Fitur & Fungsi Software <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={4}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Jelaskan fitur-fitur software, kegunaan untuk bisnis, apa saja yang ada di dalam aplikasi..."
                  className="mt-1.5 w-full rounded-xl border border-surface-200 bg-surface-50 p-3 text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                  required
                />
              </div>

              {/* FITUR: OPSI UPLOAD FOTO DARI LOKAL ATAU URL */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    Foto / Screenshot Antarmuka Software
                  </label>

                  {/* Switcher: Upload Lokal vs URL */}
                  <div className="flex items-center rounded-lg border border-surface-200 bg-surface-200/50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setImageUploadMethod("local")}
                      className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-all ${
                        imageUploadMethod === "local"
                          ? "bg-brand-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <UploadCloud className="h-3 w-3" />
                      <span>Upload Lokal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUploadMethod("url")}
                      className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-all ${
                        imageUploadMethod === "url"
                          ? "bg-brand-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <LinkIcon className="h-3 w-3" />
                      <span>Input URL</span>
                    </button>
                  </div>
                </div>

                {/* Option A: Upload Local File */}
                {imageUploadMethod === "local" ? (
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="local-file-input"
                    />

                    {productForm.thumbnail_url ? (
                      /* Image Preview Container */
                      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-surface-200 bg-surface-50">
                        <Image
                          src={productForm.thumbnail_url}
                          alt="Preview Gambar"
                          fill
                          unoptimized={Boolean(productForm.thumbnail_url?.includes(".svg"))}
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3">
                          <span className="text-[10px] text-white font-mono truncate max-w-[200px]">
                            {productForm.thumbnail_url}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="rounded-lg bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-brand-500"
                            >
                              Ganti Foto
                            </button>
                            <button
                              type="button"
                              onClick={() => setProductForm({ ...productForm, thumbnail_url: "" })}
                              className="rounded-lg bg-rose-600/80 p-1 text-white hover:bg-rose-500"
                              title="Hapus foto"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Drag & Drop / Click to Upload Box */
                      <div
                        onClick={() => !isUploadingImage && fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-200 bg-surface-50/60 p-6 text-center cursor-pointer hover:border-brand-500/60 hover:bg-surface-50 transition-all"
                      >
                        {isUploadingImage ? (
                          <>
                            <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
                            <span className="mt-2 text-xs font-semibold text-white">
                              Mengunggah foto ke server lokal...
                            </span>
                          </>
                        ) : (
                          <>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
                              <UploadCloud className="h-5 w-5" />
                            </div>
                            <span className="mt-2 text-xs font-bold text-white">
                              Klik untuk pilih foto dari komputer Anda
                            </span>
                            <span className="mt-1 text-[10px] text-slate-400">
                              Format: JPG, PNG, WEBP, SVG (Maksimal 10MB)
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Option B: Direct URL Input (Supports local paths like /products/... and external https://) */
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={productForm.thumbnail_url}
                      onChange={(e) => setProductForm({ ...productForm, thumbnail_url: e.target.value })}
                      placeholder="Contoh: /products/smartpls4.svg atau https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
                    />

                    {productForm.thumbnail_url && (
                      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-surface-200 bg-surface-50">
                        <Image
                          src={productForm.thumbnail_url}
                          alt="Preview URL"
                          fill
                          unoptimized={Boolean(productForm.thumbnail_url?.includes(".svg"))}
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {productModalError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{productModalError}</span>
                </div>
              )}

              <div className="sticky bottom-0 z-10 flex items-center justify-end gap-2.5 pt-3 pb-1 border-t border-surface-200 bg-surface-100/95 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  disabled={isProductSaving || isUploadingImage}
                  className="rounded-xl border border-surface-200 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isProductSaving || isUploadingImage}
                  className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-600/30 hover:bg-brand-500 disabled:opacity-50"
                >
                  {isProductSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>{editingProduct ? "Simpan Perubahan" : "Tambahkan ke Toko"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PANDUAN INSTALL PWA UNTUK IPHONE / IPAD (IOS SAFARI) */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-2xl border border-surface-200 bg-surface-100 p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Smartphone className="h-4 w-4 text-brand-400" />
                <span>Pasang di iPhone / iPad</span>
              </div>
              <button
                onClick={() => setShowIosGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-start gap-2.5 rounded-xl border border-surface-200/80 bg-surface-50 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 font-bold text-[11px]">
                  1
                </span>
                <span>Buka halaman panel admin ini di peramban <strong>Safari</strong> iPhone Anda.</span>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-surface-200/80 bg-surface-50 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 font-bold text-[11px]">
                  2
                </span>
                <span>Ketuk ikon <strong>Bagikan / Share</strong> (simbol kotak dengan panah ke atas) di bilah bawah layar.</span>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-surface-200/80 bg-surface-50 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 font-bold text-[11px]">
                  3
                </span>
                <span>Gulir menu ke bawah lalu ketuk <strong>"Tambahkan ke Layar Utama" (Add to Home Screen)</strong>.</span>
              </div>
            </div>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-600/30 hover:bg-brand-500"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
