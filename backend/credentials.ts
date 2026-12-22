import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

type Mail = { email?: string; smtpHost?: string; smtpPort?: number; imapHost?: string; imapPort?: number };
const normalize = (v?: string) => String(v || "").trim().toLowerCase();
const prefix = "aarpex:v1:";
function key() {
  const hex = process.env.AARPEX_CREDENTIAL_KEY || "";
  if (!/^[a-f0-9]{64}$/i.test(hex)) throw new Error("Credential key unavailable");
  return Buffer.from(hex, "hex");
}

// Mail credentials must never be forwarded to a different host or account.
export function seal(tenant: string, secret: string, mail?: Mail) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(JSON.stringify([tenant, mail ? "mail" : "stripe"])));
  const data = Buffer.from(JSON.stringify({ secret, mail }));
  return prefix + Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

export function open(tenant: string, token: string, mail?: Mail, imap = false) {
  if (!token.startsWith(prefix)) throw new Error("Invalid credential");
  const data = Buffer.from(token.slice(prefix.length), "base64url");
  const cipher = createDecipheriv("aes-256-gcm", key(), data.subarray(0, 12));
  cipher.setAAD(Buffer.from(JSON.stringify([tenant, mail ? "mail" : "stripe"])));
  cipher.setAuthTag(data.subarray(-16));
  const saved = JSON.parse(Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]).toString());
  if (mail) {
    const host = imap ? "imapHost" : "smtpHost";
    const port = imap ? "imapPort" : "smtpPort";
    if (!normalize(mail[host]) || normalize(mail[host]) !== normalize(saved.mail[host]) ||
        Number(mail[port] ?? (imap ? 993 : 465)) !== Number(saved.mail[port]) ||
        normalize(mail.email) !== normalize(saved.mail.email)) throw new Error("Mailbox settings changed");
  }
  return saved.secret as string;
}

export function resolveCredentials(req: Request, res: Response, next: NextFunction) {
  const tenant = req.get("x-tenant-id")?.trim();
  if (!tenant) return next();
  try {
    if (req.baseUrl.toLowerCase().endsWith("/webmail")) {
      if (req.body?.password?.startsWith(prefix)) {
        req.body.password = open(tenant, req.body.password, req.body, /replies\/?$/i.test(req.path));
      }
    } else {
      for (const field of ["apiKey", "stripeSecretKey", "secretKey"]) {
        if (req.body?.[field]?.startsWith(prefix)) req.body[field] = open(tenant, req.body[field]);
      }
      const header = req.get("x-stripe-secret-key");
      if (header?.startsWith(prefix)) req.headers["x-stripe-secret-key"] = open(tenant, header);
    }
    return next();
  } catch {
    return res.status(400).json({ error: "Unable to use saved credentials. Re-enter them in Settings." });
  }
}
