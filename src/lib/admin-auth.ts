import { cookies } from "next/headers";
import crypto from "crypto";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "2535";
const COOKIE_NAME = "vpstore_admin_token";

// Cryptographically secure HMAC-SHA256 signature
const SALT = "vpstore_secure_salt_auth_2026";
const VALID_TOKEN = crypto
  .createHmac("sha256", SALT)
  .update(ADMIN_PASSWORD.trim())
  .digest("hex");

export async function verifyAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const a = Buffer.from(token);
  const b = Buffer.from(VALID_TOKEN);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getExpectedToken(): string {
  return VALID_TOKEN;
}

export function getCookieName(): string {
  return COOKIE_NAME;
}

export function checkPassword(password: string): boolean {
  const a = Buffer.from(password.trim());
  const b = Buffer.from(ADMIN_PASSWORD.trim());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
