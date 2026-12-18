export function getDriveImageUrl(driveFileId: string): string {
  if (!driveFileId) return "";
  if (
    driveFileId.startsWith("http://") ||
    driveFileId.startsWith("https://") ||
    driveFileId.startsWith("data:image/")
  ) {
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
