/** Pre-launch access gate. Enabled only when SITE_PASSWORD is set (server-side env var). */
export const ACCESS_COOKIE = "om_access";

export async function accessToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`okan-foods-preview:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
