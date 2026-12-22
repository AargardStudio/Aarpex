export const mailPresets = {
  hostinger: ["smtp.hostinger.com", 465, "SSL", "imap.hostinger.com"],
  cpanel: ["mail.yourdomain.com", 465, "SSL", "mail.yourdomain.com"],
  gmail: ["smtp.gmail.com", 587, "STARTTLS", "imap.gmail.com"],
  outlook: ["smtp.office365.com", 587, "STARTTLS", "outlook.office365.com"],
} as const;
