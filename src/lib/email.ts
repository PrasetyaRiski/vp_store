import { Resend } from "resend";
import { formatIDR, getDriveUrl } from "./utils";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || "VPstore <noreply@resend.dev>";

export interface SendOrderEmailParams {
  buyerEmail: string;
  productTitle: string;
  amount: number;
  orderId: string;
  invoiceId: string;
  driveFileId: string;
}

export async function sendOrderConfirmationEmail({
  buyerEmail,
  productTitle,
  amount,
  orderId,
  invoiceId,
  driveFileId,
}: SendOrderEmailParams) {
  if (!RESEND_API_KEY || RESEND_API_KEY.includes("your-resend-api-key")) {
    console.warn(
      `[Resend] RESEND_API_KEY is not configured. Simulating email dispatch to: ${buyerEmail}`
    );
    return {
      success: true,
      id: `simulated-email-${Date.now()}`,
      simulated: true,
    };
  }

  const resend = new Resend(RESEND_API_KEY);
  const driveUrl = getDriveUrl(driveFileId);
  const formattedPrice = formatIDR(amount);
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const emailHtml = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Akses Software Aplikasi VPstore</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #0b0f19;
      color: #e2e8f0;
      margin: 0;
      padding: 24px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #111827;
      border: 1px solid #1f2937;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
    }
    .header {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      padding: 32px 28px;
      text-align: center;
      border-bottom: 1px solid #1f2937;
    }
    .brand {
      display: inline-block;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #3b82f6;
      text-decoration: none;
      margin-bottom: 8px;
    }
    .badge {
      display: inline-block;
      background-color: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      margin-top: 10px;
    }
    .content {
      padding: 32px 28px;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #f8fafc;
      margin-top: 0;
      margin-bottom: 12px;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #94a3b8;
      margin: 0 0 16px 0;
    }
    .invoice-card {
      background-color: #1a2234;
      border: 1px solid #283548;
      border-radius: 8px;
      padding: 18px;
      margin: 24px 0;
    }
    .invoice-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
      border-bottom: 1px solid #232d3f;
    }
    .invoice-row:last-child {
      border-bottom: none;
      font-weight: 700;
      color: #f8fafc;
      padding-top: 12px;
    }
    .invoice-label {
      color: #94a3b8;
    }
    .invoice-value {
      color: #f1f5f9;
      text-align: right;
    }
    .cta-container {
      text-align: center;
      margin: 32px 0 24px;
    }
    .cta-btn {
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff !important;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 15px;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
    }
    .warning-box {
      background-color: rgba(245, 158, 11, 0.1);
      border-left: 4px solid #f59e0b;
      padding: 14px 16px;
      border-radius: 4px;
      margin: 24px 0;
    }
    .warning-box strong {
      color: #fbbf24;
      display: block;
      margin-bottom: 4px;
      font-size: 13px;
    }
    .warning-box p {
      font-size: 12px;
      color: #cbd5e1;
      margin: 0;
      line-height: 1.5;
    }
    .footer {
      background-color: #0d131f;
      padding: 24px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid #1f2937;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">VPstore</div>
      <br/>
      <span class="badge">Pembayaran Terverifikasi</span>
    </div>

    <div class="content">
      <h1>Halo, Akses File Software Anda Siap Digunakan!</h1>
      <p>
        Terima kasih telah berbelanja di <strong>VPstore</strong>. Pembayaran Anda telah kami terima dan izin akses langsung (Viewer) ke folder Google Drive software aplikasi terkait telah berhasil dibagikan ke akun Gmail Anda.
      </p>

      <div class="invoice-card">
        <div class="invoice-row">
          <span class="invoice-label">Software Aplikasi</span>
          <span class="invoice-value">${productTitle}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Order ID</span>
          <span class="invoice-value" style="font-family: monospace;">${orderId.slice(0, 8)}...</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Nomor Invoice</span>
          <span class="invoice-value" style="font-family: monospace;">${invoiceId}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Tanggal Transaksi</span>
          <span class="invoice-value">${dateFormatted}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Akun Gmail Terdaftar</span>
          <span class="invoice-value">${buyerEmail}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Total Dibayar</span>
          <span class="invoice-value" style="color: #10b981;">${formattedPrice}</span>
        </div>
      </div>

      <div class="cta-container">
        <a href="${driveUrl}" class="cta-btn" target="_blank" rel="noopener noreferrer">
          Buka Folder Google Drive Sekarang &rarr;
        </a>
      </div>

      <div class="warning-box">
        <strong>⚠️ PENTING: Petunjuk Beralih Akun Google</strong>
        <p>
          Folder Google Drive hanya dapat diakses melalui akun Gmail yang Anda daftarkan saat checkout (<strong>${buyerEmail}</strong>). Jika browser Anda login dengan beberapa akun Google, pastikan untuk beralih profil akun ke <strong>${buyerEmail}</strong> di Google Drive agar tidak muncul pesan "Akses Ditolak".
        </p>
      </div>

      <div class="warning-box" style="background-color: rgba(59, 130, 246, 0.08); border-left: 4px solid #3b82f6;">
        <strong style="color: #60a5fa;">🛡️ Ketentuan Garansi Layanan</strong>
        <p>
          Tidak berlaku garansi uang kembali (non-refundable). Seluruh transaksi dilindungi dengan <strong>Garansi Tukar Unit</strong>: apabila file software mengalami kendala teknis atau tidak dapat diinstal sesuai spesifikasi panduan, kami akan memberikan unit/file pengganti baru hingga dapat beroperasi dengan baik.
        </p>
      </div>

      <p style="font-size: 13px; color: #64748b; margin-top: 24px;">
        Jika Anda membutuhkan bantuan, silakan balas email ini untuk menghubungi tim support kami.
      </p>
    </div>

    <div class="footer">
      &copy; ${new Date().getFullYear()} VPstore. Hak Cipta Dilindungi.<br/>
      Toko Software & Aplikasi Digital Siap Pakai.
    </div>
  </div>
</body>
</html>
  `;

  try {
    const data = await resend.emails.send({
      from: EMAIL_FROM,
      to: [buyerEmail],
      subject: `[VPstore] Akses Software Aplikasi Siap Digunakan: ${productTitle} (${invoiceId})`,
      html: emailHtml,
    });

    if (data.error) {
      console.warn(
        `[Resend Notice] Gagal mengirim ke ${buyerEmail}: ${data.error.message}`
      );
      return { success: false, error: data.error.message };
    }

    console.log(`[Resend] Email successfully dispatched to ${buyerEmail}, response:`, data);
    return { success: true, id: data.data?.id };
  } catch (error: any) {
    console.error("[Resend] Failed to send email:", error);
    return { success: false, error: error.message };
  }
}
