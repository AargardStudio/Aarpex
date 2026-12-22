import { apiFetch } from "./apiClient";

export const isProtected = (value: string) => value.startsWith("aarpex:v1:");

export async function protectCredential(secret: string, mail?: {
  email: string; smtpHost: string; smtpPort: number; imapHost: string; imapPort: number;
}) {
  if (!secret || isProtected(secret)) return secret;
  const result = await apiFetch("/api/credentials/protect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, mail }),
  });
  const data = await result.json();
  if (!result.ok || typeof data.token !== "string" || !isProtected(data.token)) {
    throw new Error("Credentials could not be secured. Check workspace administrator access and server configuration.");
  }
  return data.token as string;
}
