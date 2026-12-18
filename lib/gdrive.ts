import { google } from "googleapis";
import { Readable } from "stream";
import type { DriveFileItem } from "./types";

export const isGoogleDriveConfigured = Boolean(
  process.env.GOOGLE_DRIVE_CLIENT_EMAIL && process.env.GOOGLE_DRIVE_PRIVATE_KEY
);

function getDriveClient() {
  if (!isGoogleDriveConfigured) {
    return null;
  }

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_DRIVE_CLIENT_EMAIL,
    key: process.env.GOOGLE_DRIVE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/drive"],
  });

  return google.drive({ version: "v3", auth });
}

export async function listDriveFiles(folderId: string): Promise<DriveFileItem[]> {
  const drive = getDriveClient();
  if (!drive || !folderId) {
    return [];
  }

  const response = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields:
      "files(id, name, mimeType, thumbnailLink, webViewLink, webContentLink, createdTime, size)",
    orderBy: "createdTime desc",
    pageSize: 50,
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  const files = response.data.files ?? [];
  return files.map((file) => ({
    id: file.id ?? "",
    name: file.name ?? "Tanpa Nama",
    mimeType: file.mimeType ?? "application/octet-stream",
    thumbnailLink: file.thumbnailLink ?? undefined,
    webViewLink: file.webViewLink ?? undefined,
    webContentLink: file.webContentLink ?? undefined,
    createdTime: file.createdTime ?? undefined,
    size: file.size ?? undefined,
  }));
}

export async function uploadFileToDrive(params: {
  fileName: string;
  mimeType: string;
  buffer: Buffer;
  folderId: string;
  makePublic?: boolean;
}): Promise<DriveFileItem | null> {
  const drive = getDriveClient();
  if (!drive) {
    return null;
  }

  const mediaStream = Readable.from(params.buffer);

  const response = await drive.files.create({
    requestBody: {
      name: params.fileName,
      parents: params.folderId ? [params.folderId] : undefined,
    },
    media: {
      mimeType: params.mimeType,
      body: mediaStream,
    },
    fields: "id, name, mimeType, thumbnailLink, webViewLink, webContentLink, createdTime, size",
    supportsAllDrives: true,
  });

  const created = response.data;

  // Hanya buat publik jika memang untuk galeri/dokumen publik (bukan berkas sensitif PPDB)
  if (params.makePublic && created.id) {
    await drive.permissions.create({
      fileId: created.id,
      requestBody: {
        role: "reader",
        type: "anyone",
      },
      supportsAllDrives: true,
    });
  }

  return {
    id: created.id ?? "",
    name: created.name ?? params.fileName,
    mimeType: created.mimeType ?? params.mimeType,
    thumbnailLink: created.thumbnailLink ?? undefined,
    webViewLink: created.webViewLink ?? undefined,
    webContentLink: created.webContentLink ?? undefined,
    createdTime: created.createdTime ?? undefined,
    size: created.size ?? undefined,
  };
}

export function getDriveImageUrl(driveFileId: string): string {
  if (!driveFileId) return "";
  if (driveFileId.startsWith("http://") || driveFileId.startsWith("https://")) {
    return driveFileId;
  }
  return `https://lh3.googleusercontent.com/d/${driveFileId}`;
}

export function getDriveDownloadUrl(driveFileId: string): string {
  if (!driveFileId) return "#";
  if (driveFileId.startsWith("http://") || driveFileId.startsWith("https://")) {
    return driveFileId;
  }
  return `https://drive.google.com/uc?export=download&id=${driveFileId}`;
}
