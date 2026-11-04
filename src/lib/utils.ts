/**
 * Zero-dependency class merger helper to ensure 100% stable Webpack bundling
 */
export function cn(...inputs: (string | boolean | undefined | null)[]): string {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Format number into Indonesian Rupiah (IDR)
 * Example: 250000 -> "Rp 250.000"
 */
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Validates standard email address format
 */
export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/**
 * Validates whether the email is specifically a Gmail / Google account format
 * e.g. user@gmail.com, user@googlemail.com
 */
export const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@(gmail\.com|googlemail\.com)$/i;

export function validateEmail(email: string, requireGmail: boolean = true): {
  isValid: boolean;
  message?: string;
} {
  const trimmed = email.trim();
  if (!trimmed) {
    return { isValid: false, message: "Email wajib diisi." };
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return { isValid: false, message: "Format email tidak valid." };
  }

  if (requireGmail && !GMAIL_REGEX.test(trimmed)) {
    return {
      isValid: false,
      message: "Harap gunakan alamat Gmail aktif (@gmail.com) untuk akses Google Drive.",
    };
  }

  return { isValid: true };
}

/**
 * Generates direct Google Drive URL for file or folder
 */
export function getDriveUrl(driveId: string): string {
  return `https://drive.google.com/drive/folders/${driveId}`;
}
