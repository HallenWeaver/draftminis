export const siteConfig = {
  name: process.env.SITE_NAME ?? "DraftMinis",
  tagline: process.env.SITE_TAGLINE ?? "Diecast collection",
  instagramUrl:
    process.env.INSTAGRAM_URL ?? "https://www.instagram.com/draftminis/",
  youtubeUrl:
    process.env.YOUTUBE_URL ?? "https://www.youtube.com/@DraftMinis",
  adminEmail: process.env.ADMIN_EMAIL ?? "",
};

export function getSiteUrl(): string {
  const url = process.env.AUTH_URL ?? "http://localhost:3000";
  return url.replace(/\/$/, "");
}
