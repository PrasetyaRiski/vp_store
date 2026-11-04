import { drive as driveFactory, auth as authFactory } from "@googleapis/drive";

/**
 * Returns an authenticated Google Drive client using a Service Account.
 * Supports:
 * 1. GOOGLE_SERVICE_ACCOUNT_JSON (full JSON string)
 * 2. Individual vars: GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY
 * 3. File path: GOOGLE_APPLICATION_CREDENTIALS
 */
function getGoogleDriveClient() {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(serviceAccountJson);
      const auth = new authFactory.GoogleAuth({
        credentials: {
          client_email: parsed.client_email,
          private_key: parsed.private_key,
        },
        scopes: ["https://www.googleapis.com/auth/drive"],
      });
      return driveFactory({ version: "v3", auth });
    } catch (err) {
      console.error("[GoogleDrive] Failed to parse GOOGLE_SERVICE_ACCOUNT_JSON:", err);
    }
  }

  if (clientEmail && privateKeyRaw) {
    // Replace escaped newlines if passed through environment variables
    const privateKey = privateKeyRaw.replace(/\\n/g, "\n");
    const auth = new authFactory.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
      scopes: ["https://www.googleapis.com/auth/drive"],
    });
    return driveFactory({ version: "v3", auth });
  }

  // Fallback to default application credentials if GOOGLE_APPLICATION_CREDENTIALS exists
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    const auth = new authFactory.GoogleAuth({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ["https://www.googleapis.com/auth/drive"],
    });
    return driveFactory({ version: "v3", auth });
  }

  return null;
}

export interface GrantDriveAccessParams {
  driveFileId: string;
  buyerEmail: string;
  role?: "reader" | "commenter" | "writer";
}

export interface GrantDriveAccessResult {
  success: boolean;
  permissionId?: string;
  error?: string;
  simulated?: boolean;
}

/**
 * Grants access to a Google Drive folder or file to the buyer's Gmail
 * using Google Drive API (drive.permissions.create).
 */
export async function grantGoogleDriveAccess({
  driveFileId,
  buyerEmail,
  role = "reader",
}: GrantDriveAccessParams): Promise<GrantDriveAccessResult> {
  const drive = getGoogleDriveClient();

  if (!drive) {
    console.warn(
      `[GoogleDrive] Service account credentials not found in environment. Simulating permission grant for ${buyerEmail} on file ${driveFileId}.`
    );
    // In dev or demo mode without Google keys, safely simulate success
    return {
      success: true,
      permissionId: `simulated-perm-${Date.now()}`,
      simulated: true,
    };
  }

  try {
    console.log(
      `[GoogleDrive] Granting '${role}' access to ${buyerEmail} on Drive ID: ${driveFileId}`
    );

    const res = await drive.permissions.create({
      fileId: driveFileId,
      requestBody: {
        role,
        type: "user",
        emailAddress: buyerEmail,
      },
      // sendNotificationEmail: false avoids spamming user with default Google alert
      // since our system sends a custom styled Resend transactional email
      sendNotificationEmail: false,
      supportsAllDrives: true,
      fields: "id, role, type, emailAddress",
    });

    console.log(
      `[GoogleDrive] Successfully granted permission ID: ${res.data.id} to ${buyerEmail}`
    );

    return {
      success: true,
      permissionId: res.data.id || undefined,
    };
  } catch (error: any) {
    console.error("[GoogleDrive] Error granting permission:", error?.response?.data || error);

    // If permission already exists, treat as success
    if (
      error?.response?.data?.error?.errors?.[0]?.reason === "alreadyExists" ||
      error?.message?.includes("already exists")
    ) {
      console.log(`[GoogleDrive] Permission already existed for ${buyerEmail}.`);
      return { success: true };
    }

    return {
      success: false,
      error: error?.response?.data?.error?.message || error?.message || "Failed to grant Drive access",
    };
  }
}
