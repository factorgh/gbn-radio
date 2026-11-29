export type UserRole =
  | "super_admin"
  | "admin"
  | "editor"
  | "presenter"
  | "content_manager";

export type SubmissionStatus = "pending" | "approved" | "rejected" | "archived";

export type StreamHealth = "online" | "offline" | "unknown";

export interface StationContact {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  socials: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
}

export interface StreamConfigPublic {
  primaryUrl: string;
  backupUrls: string[];
  playerEnabled: boolean;
  format: "mp3" | "aac" | "unknown";
  stationName: string;
  tagline: string;
}

export interface NowPlayingInfo {
  title: string;
  artist?: string;
  artworkUrl?: string;
  listeners?: number;
  programmeTitle?: string;
  presenterName?: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ["*"],
  admin: [
    "dashboard:read",
    "station:manage",
    "stream:manage",
    "programmes:manage",
    "presenters:manage",
    "articles:manage",
    "categories:manage",
    "requests:manage",
    "polls:manage",
    "users:manage",
    "analytics:read",
  ],
  editor: [
    "dashboard:read",
    "articles:manage",
    "categories:manage",
    "requests:manage",
    "polls:manage",
  ],
  content_manager: [
    "dashboard:read",
    "programmes:manage",
    "presenters:manage",
    "articles:manage",
    "categories:manage",
  ],
  presenter: [
    "dashboard:read",
    "requests:read",
    "programmes:read",
    "presenters:read",
  ],
};

export function roleHasPermission(role: UserRole, permission: string) {
  const grants = ROLE_PERMISSIONS[role] ?? [];
  return grants.includes("*") || grants.includes(permission);
}
