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

/** A registered account as returned by the user endpoints. Never includes the password (FR-36). */
export interface PublicUser {
  id: number;
  username: string;
  email: string;
  active: boolean;
}

/** The user returned after login (FR-39). */
export interface UserSummary {
  id: number;
  username: string;
  email: string;
}

/** The signed-in user's own profile (USER-07, FR-51). Never includes the password. */
export interface ProfileView {
  id: number;
  username: string;
  email: string;
  active: boolean;
}

/** A saved dictation in the public list: no subtitle (DICTATION-06, FR-93). */
export interface PublicDictationSummary {
  id: number;
  name: string;
  slug: string;
  fileUrl: string;
}

/** One saved dictation for its public page, with its subtitle (DICTATION-06, FR-93). */
export interface PublicDictationDetail {
  name: string;
  slug: string;
  fileUrl: string;
  subtitle: string;
}

/** A subtitle made by the public preview: nothing is stored (DICTATION-06, FR-94). */
export interface DictationPreview {
  name: string;
  subtitle: string;
  /** Set for a YouTube preview: the path of its audio on the backend (FR-98). */
  audioUrl?: string;
}
