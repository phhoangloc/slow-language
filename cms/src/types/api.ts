/** Success envelope (functional-design.md §4.1). */
export interface SuccessEnvelope<T> {
  success: true;
  data: T;
}

/** Body of an error envelope (functional-design.md §4.2). */
export interface ErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

/** Error envelope (functional-design.md §4.2). */
export interface ErrorEnvelope {
  success: false;
  error: ErrorBody;
}

/** Data returned by GET /api/v1/health (functional-design.md §3.2). */
export interface HealthData {
  status: "ok" | "error";
  database: "up" | "down";
  uptimeSeconds: number;
}

/** The admin returned by the login and refresh endpoints (admin-requirement.md FR-19). */
export interface AdminSession {
  id: number;
  email: string;
}

/** A user as the admin list and the admin edit return it (admin-requirement, FR-46, FR-48). */
export interface AdminUser {
  id: number;
  username: string;
  email: string;
  active: boolean;
  isBanned: boolean;
}

/** A stored file as the file API returns it (file-requirement.md §6.3). */
export interface AdminFile {
  id: number;
  name: string;
  slug: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  detail: string | null;
  url: string;
  isImage: boolean;
  createdAt: string;
  updatedAt: string;
}

/** A dictation as the API returns it (dictation-requirement.md §6.3). */
export interface Dictation {
  id: number;
  name: string;
  slug: string;
  fileUrl: string;
  imageUrl: string | null;
  subtitle: string;
  createdAt: string;
  updatedAt: string;
}

/** A blog post as the admin API returns it (BLOG-01, FR-100). */
export interface BlogPost {
  id: number;
  name: string;
  slug: string;
  detail: string;
  category: string | null;
  keyword: string | null;
  description: string | null;
  imageUrl: string | null;
  dictation: { id: number; name: string; fileUrl: string } | null;
  createdAt: string;
  updatedAt: string;
}
