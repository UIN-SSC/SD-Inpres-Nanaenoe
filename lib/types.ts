export interface SchoolStats {
  students: number;
  teachers: number;
  classrooms: number;
  accreditation: string;
}

export type OrgLevel =
  | "komite"
  | "staf"
  | "perpus"
  | "wali"
  | "mapel"
  | "bawah";

export interface OrgUnit {
  id: string;
  level?: OrgLevel;
  title: string;
  personName?: string;
  photoDataUrl?: string;
  desc: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  desc: string;
}

export interface AgendaItem {
  id: string;
  period: string;
  event: string;
  note: string;
}

export interface CurriculumPhase {
  id: string;
  label: string;
  desc: string;
}

export interface HeroSlideItem {
  src: string;
  title?: string;
}

export interface SchoolProfile {
  schoolName: string;
  npsn?: string;
  address: string;
  whatsapp: string;
  email: string;
  operatingHours?: string;
  mapsEmbedUrl?: string;
  principalName: string;
  principalWelcome: string;
  principalPhotoDriveId: string;
  vision: string;
  mission: string[];
  history?: string[];
  committeeLabel?: string;
  orgUnits?: OrgUnit[];
  orgFooterTitle?: string;
  orgFooterDesc?: string;
  facilities?: FacilityItem[];
  academicAgenda?: AgendaItem[];
  curriculumTitle?: string;
  curriculumSubtitle?: string;
  curriculumPhases?: CurriculumPhase[];
  curriculumSubjects?: string;
  schoolRules?: string[];
  schoolScheduleNote?: string;
  heroSlides?: string[];
  backupDriveFolderId?: string;
  backupAppsScriptUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  fbPageId?: string;
  fbPageAccessToken?: string;
  runningTextMode?: "auto" | "manual" | "both";
  runningTextItems?: string[];
  stats: SchoolStats;
}

export interface Teacher {
  id: string;
  name: string;
  nipOptional: string;
  role: string;
  classAssigned: string;
  photoDriveId: string;
  order: number;
}

export type PostCategory = "pengumuman" | "kegiatan" | "artikel";

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  excerpt: string;
  content: string;
  coverDriveId: string;
  publishedAt: string; // ISO string
  authorUid: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  category?: string;
  eventDate: string;
  driveFolderId: string;
  type: "photo" | "video";
  featured: boolean;
  description?: string;
  photos?: string[];
}

export interface SchoolDocument {
  id: string;
  title: string;
  category: "kalender" | "kurikulum" | "ppdb" | "umum";
  driveFileId: string;
  updatedAt: string;
}

export type PpdbStatus = "pending" | "verified" | "accepted";

export interface PpdbRegistration {
  id: string;
  studentName: string;
  nik: string;
  birthDate: string;
  parentName: string;
  phone: string;
  address: string;
  status: PpdbStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  contact: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  createdTime?: string;
  size?: string;
}

export interface Achievement {
  id: string;
  year: string;
  title: string;
  category: string;
  level: string;
}

export interface Extracurricular {
  id: string;
  name: string;
  schedule: string;
  coach: string;
  desc: string;
}
