import { Metadata } from "next";
import SuccessView from "@/components/SuccessView";

export const metadata: Metadata = {
  title: "Pembayaran Berhasil & Akses Drive Aktif | DevStore",
  description: "Rincian pesanan dan instruksi akses folder Google Drive source code aplikasi Anda.",
};

interface SuccessPageProps {
  searchParams: Promise<{
    order_id?: string;
    invoice_id?: string;
    status?: string;
  }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const resolvedParams = await searchParams;

  return (
    <main className="min-h-[80vh] flex items-center justify-center py-10">
      <SuccessView
        orderId={resolvedParams.order_id}
        invoiceId={resolvedParams.invoice_id}
      />
    </main>
  );
}
