import { isProtected, protectCredential } from "../../lib/protectCredential";
import { mailPresets } from "../../lib/mailPresets";
import React, { useState, useEffect } from "react";
import { useCRM } from "../../context/CRMContext";
import { FounderDashboardCard } from "../settings/FounderDashboardCard";
import { ApiCenter } from "../settings/ApiCenter";
import { WHATSAPP_COMING_SOON } from "../../data/featureFlags";
import { WhatsAppComingSoon } from "../common/WhatsAppComingSoon";
import {
  Link2,
  Building,
  Building2,
  Save,
  CreditCard,
  Key,
  LogOut,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Landmark,
  ShieldCheck,
  Users,
  Mail,
  Send,
  Eye,
  EyeOff,
  ExternalLink,
  Plus,
  Layers,
  Sparkles,
  ArrowRight,
  Globe,
  FileText,
  Download,
  Database,
  Check,
  Zap,
  Clock,
  MessageSquare,
} from "lucide-react";
import { ROLE_LABELS, UserRole } from "../../types";
import {
  VISIBLE_SUBSCRIPTION_PLANS,
  PLATFORM_PLAN,
  getSelectablePlansForEmail,
  FOUNDER_EMAIL,
  beginPaidUpgrade,
} from "../../data/subscriptionPlans";
import { apiFetch } from "../../lib/apiClient";
import { launchWhatsAppEmbeddedSignup } from "../../lib/metaEmbeddedSignup";
import { getMailboxById, mailboxLabel } from "../../lib/webmail";

type SettingsTab = "workspaces" | "subscription" | "stripe" | "webmail" | "whatsapp" | "company" | "security" | "database" | "integrations";

export const SettingsView: React.FC = () => {
  const {
    activeNav,
    tenants,
    activeTenantId,
    activeTenant,
    switchTenant,
    updateTenant,
    deleteTenant,
    setCreateTenantModalOpen,
    settings,
    updateSettings,
    updateStripeConfig,
    addWebmailConfig,
    updateWebmailConfig,
    deleteWebmailConfig,
    setDefaultWebmailConfig,
    updateWhatsAppConfig,
    addAuditLogEntry,
    signOut,
    clearAllData,
    currentUser,
    users,
    setAccessControlOpen,
    rawCompanies,
    deals,
    invoices,
    settingsDeepLinkTab,
    setSettingsDeepLinkTab,
  } = useCRM() as any;

  const [activeTab, setActiveTab] = useState<SettingsTab>("workspaces");

  // Honor a deep-link request (e.g. the header's "Billing" shortcut) to land
  // directly on a specific tab — works at any point in the subscription
  // lifecycle, including mid-trial, since there's no gating on this tab.
  useEffect(() => {
    if (settingsDeepLinkTab) {
      setActiveTab(settingsDeepLinkTab as SettingsTab);
      setSettingsDeepLinkTab(null);
    }
  }, [settingsDeepLinkTab, setSettingsDeepLinkTab]);

  // Company Preferences State
  const [companyName, setCompanyName] = useState(settings?.companyName || activeTenant?.name || "Aargard Business Solutions Inc.");
  const [taxId, setTaxId] = useState(settings?.taxId || "US-987654321");
  const [currency, setCurrency] = useState(settings?.currency || "USD ($)");
  const [commissionRate, setCommissionRate] = useState(settings?.commissionRate || 10);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [deletingTenantId, setDeletingTenantId] = useState<string | null>(null);

  // Subscription & Tier Management State
  const [selectedTierId, setSelectedTierId] = useState<"Starter" | "Growth" | "Pro" | "Enterprise">(
    (activeTenant?.plan as any) || "Growth"
  );
  const [tierBillingCycle, setTierBillingCycle] = useState<"monthly" | "annually">(
    activeTenant?.billingCycle || "annually"
  );
  const [isUpdatingTier, setIsUpdatingTier] = useState(false);
  const [tierNotice, setTierNotice] = useState<string | null>(null);
  const [isOpeningBillingPortal, setIsOpeningBillingPortal] = useState(false);
  const [billingPortalError, setBillingPortalError] = useState<string | null>(null);

  // Stripe Configuration State (100% Customizable in Settings)
  const stripeCfg = activeTenant?.stripeConfig || {};
  const [stripeSecretKey, setStripeSecretKey] = useState(stripeCfg.secretKey || "");
  const [stripePublishableKey, setStripePublishableKey] = useState(stripeCfg.publishableKey || "");
  const [stripeCurrency, setStripeCurrency] = useState(stripeCfg.currency || "USD");
  const [stripeAccountName, setStripeAccountName] = useState(stripeCfg.accountName || `${activeTenant?.name || "Aargard"} Stripe`);
  const [showStripeSecret, setShowStripeSecret] = useState(false);
  const [isVerifyingStripe, setIsVerifyingStripe] = useState(false);
  const [stripeVerifyResult, setStripeVerifyResult] = useState<any>(null);
  const [stripeSaveSuccess, setStripeSaveSuccess] = useState(false);

  // WhatsApp Business State -- one connection per tenant, via either the
  // Meta Cloud API directly or Twilio's WhatsApp API in front of it.
  const waCfg = activeTenant?.whatsappConfig || {};
  const [waProvider, setWaProvider] = useState<"meta" | "twilio">(waCfg.provider || "meta");
  const [waAccessToken, setWaAccessToken] = useState(waCfg.accessToken || "");
  const [waPhoneNumberId, setWaPhoneNumberId] = useState(waCfg.phoneNumberId || "");
  const [waBusinessAccountId, setWaBusinessAccountId] = useState(waCfg.businessAccountId || "");
  const [waTwilioAccountSid, setWaTwilioAccountSid] = useState(waCfg.twilioAccountSid || "");
  const [waTwilioAuthToken, setWaTwilioAuthToken] = useState(waCfg.twilioAuthToken || "");
  const [waTwilioWhatsAppNumber, setWaTwilioWhatsAppNumber] = useState(waCfg.twilioWhatsAppNumber || "");
  const [showWaToken, setShowWaToken] = useState(false);
  // One-click Meta Embedded Signup (Aargard as Tech Provider)
  const [waEs, setWaEs] = useState<{ enabled: boolean; appId: string; configId: string; sdkVersion: string } | null>(null);
  const [waEsBusy, setWaEsBusy] = useState(false);
  const [waEsResult, setWaEsResult] = useState<{ ok: boolean; text: string; warnings?: string[] } | null>(null);
  const [waShowManual, setWaShowManual] = useState(!!(waCfg.accessToken && waCfg.connectionMethod !== "embedded_signup"));
  const [isVerifyingWa, setIsVerifyingWa] = useState(false);
  const [waVerifyResult, setWaVerifyResult] = useState<any>(null);
  const [waTestTo, setWaTestTo] = useState("");
  const [waTestTemplate, setWaTestTemplate] = useState("hello_world");
  const [waTestLang, setWaTestLang] = useState("en_US");
  const [waTestBusy, setWaTestBusy] = useState(false);
  const [waTestResult, setWaTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const handleWaTestSend = async () => {
    setWaTestBusy(true);
    setWaTestResult(null);
    try {
      const res = await apiFetch("/api/whatsapp/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "meta",
          accessToken: waAccessToken.trim(),
          phoneNumberId: waPhoneNumberId.trim(),
          to: waTestTo.trim(),
          templateName: waTestTemplate.trim(),
          templateLanguage: waTestLang.trim() || "en_US",
        }),
      });
      const d = await res.json();
      setWaTestResult(d.success ? { ok: true, text: `Sent. Meta message id ${d.messageId || "n/a"}. Check that phone's WhatsApp.` } : { ok: false, text: d.error || "Send failed." });
    } catch (e: any) {
      setWaTestResult({ ok: false, text: e?.message || "Couldn't reach the server." });
    } finally {
      setWaTestBusy(false);
    }
  };
  const [waSaveSuccess, setWaSaveSuccess] = useState(false);

  // Webmail / Hostinger State (100% Customizable in Settings) -- a
  // workspace can connect more than one mailbox now; selectedMailboxId
  // tracks which one this form is currently editing, defaulting to the
  // tenant's default mailbox.
  const [selectedMailboxId, setSelectedMailboxId] = useState<string>(
    () => getMailboxById(activeTenant)?.id || ""
  );
  const mailCfg = getMailboxById(activeTenant, selectedMailboxId) || ({} as any);
  const [mailLabel, setMailLabel] = useState(mailCfg.label || "");
  const [mailProvider, setMailProvider] = useState<any>(mailCfg.provider || "hostinger");
  const [mailEmail, setMailEmail] = useState(mailCfg.email || currentUser?.email || "hamzamazharsheikh007@gmail.com");
  const [mailDisplayName, setMailDisplayName] = useState(mailCfg.displayName || currentUser?.name || "Hamza Sheikh");
  const [mailPassword, setMailPassword] = useState(mailCfg.password || "");
  const [showMailPassword, setShowMailPassword] = useState(false);
  const [smtpHost, setSmtpHost] = useState(mailCfg.smtpHost || "smtp.hostinger.com");
  const [smtpPort, setSmtpPort] = useState(mailCfg.smtpPort || 465);
  const [smtpEncryption, setSmtpEncryption] = useState<any>(mailCfg.smtpEncryption || "SSL");
  const [imapHost, setImapHost] = useState(mailCfg.imapHost || "imap.hostinger.com");
  const [imapPort, setImapPort] = useState(mailCfg.imapPort || 993);
  const [mailSignature, setMailSignature] = useState(mailCfg.signature || `--\n${currentUser?.name || "Hamza Sheikh"}\n${activeTenant?.name || "Aargard Business Solutions"}`);
  const [testRecipient, setTestRecipient] = useState(mailCfg.email || currentUser?.email || "hamzamazharsheikh007@gmail.com");
  const [isVerifyingMail, setIsVerifyingMail] = useState(false);
  const [mailVerifyResult, setMailVerifyResult] = useState<any>(null);
  const [isSendingTestMail, setIsSendingTestMail] = useState(false);
  const [testMailResult, setTestMailResult] = useState<any>(null);
  const [mailSaveSuccess, setMailSaveSuccess] = useState(false);

  // Synchronize local form states when active tenant changes
  useEffect(() => {
    if (activeTenant) {
      setCompanyName(activeTenant.companyName || activeTenant.name);
      setTaxId(activeTenant.taxId || "US-EIN-99214812");
      setCurrency(activeTenant.currency === "EUR" ? "EUR (€)" : activeTenant.currency === "GBP" ? "GBP (£)" : "USD ($)");
      setCommissionRate(activeTenant.commissionRate ?? 10);

      setSelectedTierId((activeTenant.plan as any) || "Growth");
      setTierBillingCycle(activeTenant.billingCycle || "annually");

      const s = activeTenant.stripeConfig || {};
      setStripeSecretKey(s.secretKey || "");
      setStripePublishableKey(s.publishableKey || "");
      setStripeCurrency(s.currency || activeTenant.currency || "USD");
      setStripeAccountName(s.accountName || `${activeTenant.name} Stripe`);
      setStripeVerifyResult(null);

      const w = activeTenant.whatsappConfig || {};
      setWaProvider(w.provider || "meta");
      setWaAccessToken(w.accessToken || "");
      setWaPhoneNumberId(w.phoneNumberId || "");
      setWaBusinessAccountId(w.businessAccountId || "");
      setWaTwilioAccountSid(w.twilioAccountSid || "");
      setWaTwilioAuthToken(w.twilioAuthToken || "");
      setWaTwilioWhatsAppNumber(w.twilioWhatsAppNumber || "");
      setWaVerifyResult(null);

      // Jump to this workspace's default mailbox -- the per-mailbox effect
      // below fills in the rest of the webmail form fields.
      setSelectedMailboxId(getMailboxById(activeTenant)?.id || "");
    }
  }, [activeTenantId]);

  // Synchronize the webmail form whenever the selected mailbox changes --
  // switching mailboxes within the tab, a new one being added, or the
  // active tenant changing (handled above, which resets selectedMailboxId).
  useEffect(() => {
    const mailboxes = activeTenant?.webmailConfigs || [];
    if (selectedMailboxId && !mailboxes.some((m: any) => m.id === selectedMailboxId)) {
      // The selected mailbox no longer exists (e.g. just deleted) -- fall
      // back to whatever is now the default.
      setSelectedMailboxId(getMailboxById(activeTenant)?.id || "");
      return;
    }
    const m = mailboxes.find((mb: any) => mb.id === selectedMailboxId) || {};
    setMailLabel(m.label || "");
    setMailProvider(m.provider || "hostinger");
    setMailEmail(m.email || currentUser?.email || "");
    setMailDisplayName(m.displayName || currentUser?.name || "");
    setMailPassword(m.password || "");
    setSmtpHost(m.smtpHost || "smtp.hostinger.com");
    setSmtpPort(m.smtpPort || 465);
    setSmtpEncryption(m.smtpEncryption || "SSL");
    setImapHost(m.imapHost || "imap.hostinger.com");
    setImapPort(m.imapPort || 993);
    setMailSignature(m.signature || `--\n${currentUser?.name}\n${activeTenant?.name}`);
    setTestRecipient(m.email || currentUser?.email || "");
    setMailVerifyResult(null);
    setTestMailResult(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMailboxId, activeTenant?.webmailConfigs?.length]);

  // ---- Microsoft 365 sign-in (OAuth) ---------------------------------------
  const [msConfigured, setMsConfigured] = useState<boolean | null>(null);
  const [msBusy, setMsBusy] = useState(false);
  const [msNotice, setMsNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [msUsePassword, setMsUsePassword] = useState(false);
  // Signed in with Microsoft = this mailbox holds a server-side token, no password.
  const useMs = mailProvider === "outlook" && mailCfg.authType === "microsoft" && mailCfg.status === "connected";
  const showMsCard = mailProvider === "outlook" && msConfigured !== false && !msUsePassword;

  useEffect(() => {
    if (activeTab !== "webmail" || msConfigured !== null) return;
    (async () => {
      try {
        const r = await apiFetch("/api/mail-oauth/microsoft/config");
        const d = await r.json();
        setMsConfigured(!!d.enabled);
      } catch {
        setMsConfigured(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Platform owner only: the one Microsoft app all workspaces sign in through.
  const isPlatformOwner = (currentUser?.email || "").trim().toLowerCase() === FOUNDER_EMAIL.toLowerCase();
  const [msPlat, setMsPlat] = useState<{ configured: boolean; clientIdHint: string; redirectUri: string } | null>(null);
  const [msPlatId, setMsPlatId] = useState("");
  const [msPlatSecret, setMsPlatSecret] = useState("");
  const [msPlatMsg, setMsPlatMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [msPlatBusy, setMsPlatBusy] = useState(false);
  useEffect(() => {
    if (!isPlatformOwner || activeTab !== "webmail" || msPlat) return;
    (async () => {
      try {
        const r = await apiFetch("/api/mail-oauth/microsoft/platform-config");
        if (r.ok) setMsPlat(await r.json());
      } catch {
        // owner card just stays hidden
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isPlatformOwner]);
  const saveMsPlatform = async () => {
    setMsPlatBusy(true);
    setMsPlatMsg(null);
    try {
      const r = await apiFetch("/api/mail-oauth/microsoft/platform-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: msPlatId.trim(), clientSecret: msPlatSecret.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Couldn't save.");
      setMsPlatMsg({ ok: true, text: "Saved. Workspaces can now use Sign in with Microsoft." });
      setMsPlatSecret("");
      setMsConfigured(true);
      const r2 = await apiFetch("/api/mail-oauth/microsoft/platform-config");
      if (r2.ok) setMsPlat(await r2.json());
    } catch (e: any) {
      setMsPlatMsg({ ok: false, text: e.message || "Couldn't save." });
    } finally {
      setMsPlatBusy(false);
    }
  };

  // Back from Microsoft: finish connecting the mailbox it was started for.
  const msReturnHandled = React.useRef(false);
  useEffect(() => {
    if (msReturnHandled.current || !activeTenant?.id) return;
    const params = new URLSearchParams(window.location.search);
    const result = params.get("mailbox_oauth");
    if (!result) return;
    msReturnHandled.current = true;
    const id = params.get("mailbox") || "";
    const email = params.get("email") || "";
    const message = params.get("message") || "";
    window.history.replaceState({}, "", window.location.pathname);
    setActiveTab("webmail");
    if (result === "ok" && id && (activeTenant?.webmailConfigs || []).some((m: any) => m.id === id)) {
      updateWebmailConfig(id, {
        isEnabled: true,
        authType: "microsoft",
        provider: "outlook",
        email,
        password: "",
        smtpHost: "smtp.office365.com",
        smtpPort: 587,
        smtpEncryption: "STARTTLS",
        imapHost: "outlook.office365.com",
        imapPort: 993,
        imapEncryption: "SSL",
        status: "connected",
        statusMessage: `Signed in with Microsoft as ${email}`,
      } as any);
      setSelectedMailboxId(id);
      setMsNotice({ ok: true, text: `Signed in with Microsoft as ${email}. This mailbox is ready to send.` });
      addAuditLogEntry("Connected Microsoft 365 mailbox", email, "settings");
    } else if (result === "ok") {
      setMsNotice({ ok: false, text: "Signed in, but the mailbox record wasn't found. Please add the mailbox again and retry." });
    } else {
      setMsNotice({ ok: false, text: message || "Microsoft sign-in didn't complete. Please try again." });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTenant?.id]);

  const handleConnectMicrosoft = async () => {
    setMsBusy(true);
    setMsNotice(null);
    try {
      let id = selectedMailboxId;
      const base: any = {
        label: mailLabel.trim() || undefined,
        provider: "outlook",
        email: mailEmail.trim(),
        displayName: mailDisplayName.trim(),
        smtpHost: "smtp.office365.com",
        smtpPort: 587,
        smtpEncryption: "STARTTLS",
        imapHost: "outlook.office365.com",
        imapPort: 993,
        imapEncryption: "SSL",
      };
      if (id) updateWebmailConfig(id, base);
      else {
        const created = addWebmailConfig(base);
        id = created.id;
        setSelectedMailboxId(id);
      }
      // Give the workspace sync a moment to save the mailbox before we leave the page.
      await new Promise((r) => setTimeout(r, 2000));
      const res = await apiFetch("/api/mail-oauth/microsoft/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId: activeTenant?.id, mailboxId: id, loginHint: mailEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Couldn't start Microsoft sign-in.");
      window.location.href = data.url;
    } catch (err: any) {
      setMsNotice({ ok: false, text: err.message || "Couldn't start Microsoft sign-in." });
      setMsBusy(false);
    }
  };

  const handleDisconnectMicrosoft = async () => {
    if (!selectedMailboxId) return;
    if (!confirm("Disconnect this Microsoft sign-in? Emails can't be sent from this mailbox until you sign in again.")) return;
    setMsBusy(true);
    try {
      await apiFetch("/api/mail-oauth/microsoft/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId: activeTenant?.id, mailboxId: selectedMailboxId }),
      });
      updateWebmailConfig(selectedMailboxId, { authType: "password", status: "unconfigured", statusMessage: "Microsoft sign-in disconnected" } as any);
      setMsNotice({ ok: true, text: "Microsoft sign-in disconnected." });
    } finally {
      setMsBusy(false);
    }
  };

  // Provider presets helper
  const applyMailPreset = (preset: keyof typeof mailPresets | "custom") => {
    setMailProvider(preset);
    if (preset === "custom") return;
    const [smtp, port, encryption, imap] = mailPresets[preset];
    setSmtpHost(smtp);
    setSmtpPort(port);
    setSmtpEncryption(encryption);
    setImapHost(imap);
    setImapPort(993);
  };

  // Verify Stripe Key via Backend
  const handleVerifyStripeKey = async () => {
    setIsVerifyingStripe(true);
    setStripeVerifyResult(null);
    try {
      const res = await apiFetch("/api/stripe/verify-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secretKey: stripeSecretKey.trim(),
          publishableKey: stripePublishableKey.trim(),
        }),
      });
      const data = await res.json();
      setStripeVerifyResult(data);
      if (data.success) {
        const saved = await protectCredential(stripeSecretKey.trim());
        setStripeSecretKey(saved);
        updateStripeConfig({
          secretKey: saved,
          publishableKey: stripePublishableKey.trim(),
          status: "connected",
          isLiveMode: data.isLiveMode,
          currency: stripeCurrency,
        });
        addAuditLogEntry("Verified Stripe connection", data.isLiveMode ? "Live mode" : "Test mode", "billing");
      }
    } catch (err: any) {
      setStripeVerifyResult({
        success: false,
        error: err.message || "Failed to reach backend verification service.",
      });
    } finally {
      setIsVerifyingStripe(false);
    }
  };

  // Save Stripe Config
  const handleSaveStripe = async (e: React.FormEvent) => {
    e.preventDefault();
    let saved: string;
    try {
      saved = await protectCredential(stripeSecretKey.trim());
    } catch {
      setStripeVerifyResult({ success: false, error: "Could not secure the key. Ask a workspace administrator to save it." });
      return;
    }
    setStripeSecretKey(saved);
    updateStripeConfig({
      secretKey: saved,
      publishableKey: stripePublishableKey.trim(),
      currency: stripeCurrency,
      accountName: stripeAccountName.trim(),
      isEnabled: true,
      status: stripeSecretKey.trim() ? "connected" : "unconfigured",
      isLiveMode: isProtected(stripeSecretKey) ? stripeCfg.isLiveMode : stripeSecretKey.startsWith("sk_live_"),
    });
    addAuditLogEntry("Updated Stripe configuration", `Account: ${stripeAccountName.trim() || "Unnamed"}`, "billing");
    setStripeSaveSuccess(true);
    setTimeout(() => setStripeSaveSuccess(false), 3000);
  };

  // One-click connect through Meta's Embedded Signup popup.
  const handleConnectWhatsAppWithFacebook = async () => {
    if (!waEs?.enabled) return;
    setWaEsBusy(true);
    setWaEsResult(null);
    try {
      const r = await launchWhatsAppEmbeddedSignup({ appId: waEs.appId, configId: waEs.configId, sdkVersion: waEs.sdkVersion });
      const resp = await apiFetch("/api/whatsapp/embedded-signup/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(r),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.success) throw new Error(data.error || "Couldn't finish connecting WhatsApp.");
      updateWhatsAppConfig({
        isEnabled: true,
        provider: "meta",
        accessToken: data.accessToken,
        phoneNumberId: data.phoneNumberId,
        businessAccountId: data.wabaId,
        businessId: data.businessId || undefined,
        displayPhoneNumber: data.displayPhoneNumber || undefined,
        verifiedName: data.verifiedName || undefined,
        connectionMethod: "embedded_signup",
        connectedAt: new Date().toISOString(),
        lastVerifiedAt: new Date().toISOString(),
        registerPin: data.registerPin,
        status: "connected",
        statusMessage: "Connected with one-click sign-up",
      });
      setWaProvider("meta");
      setWaAccessToken(data.accessToken);
      setWaPhoneNumberId(data.phoneNumberId);
      setWaBusinessAccountId(data.wabaId);
      addAuditLogEntry("Connected WhatsApp via Meta Embedded Signup", data.displayPhoneNumber || data.phoneNumberId, "settings");
      setWaEsResult({
        ok: true,
        text: `Connected${data.displayPhoneNumber ? ` ${data.displayPhoneNumber}` : ""}${data.verifiedName ? ` (${data.verifiedName})` : ""}.`,
        warnings: data.warnings,
      });
    } catch (e: any) {
      setWaEsResult({ ok: false, text: e?.message || "Couldn't connect WhatsApp." });
    } finally {
      setWaEsBusy(false);
    }
  };

  // Verify WhatsApp Business connection via Backend (Meta Graph API or Twilio)
  const handleVerifyWhatsApp = async () => {
    setIsVerifyingWa(true);
    setWaVerifyResult(null);
    try {
      const res = await apiFetch("/api/whatsapp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          waProvider === "twilio"
            ? {
                provider: "twilio",
                twilioAccountSid: waTwilioAccountSid.trim(),
                twilioAuthToken: waTwilioAuthToken.trim(),
                twilioWhatsAppNumber: waTwilioWhatsAppNumber.trim(),
              }
            : {
                provider: "meta",
                accessToken: waAccessToken.trim(),
                phoneNumberId: waPhoneNumberId.trim(),
              }
        ),
      });
      const data = await res.json();
      setWaVerifyResult(data);
      if (data.success) {
        updateWhatsAppConfig({
          provider: waProvider,
          accessToken: waAccessToken.trim(),
          phoneNumberId: waPhoneNumberId.trim(),
          businessAccountId: waBusinessAccountId.trim(),
          twilioAccountSid: waTwilioAccountSid.trim(),
          twilioAuthToken: waTwilioAuthToken.trim(),
          twilioWhatsAppNumber: waTwilioWhatsAppNumber.trim(),
          isEnabled: true,
          status: "connected",
          displayPhoneNumber: data.displayPhoneNumber,
          verifiedName: data.verifiedName,
          lastVerifiedAt: data.verifiedAt,
          statusMessage: undefined,
        });
        addAuditLogEntry("Verified WhatsApp Business connection", `${waProvider === "twilio" ? "Twilio" : "Meta"}: ${data.verifiedName || data.displayPhoneNumber}`, "settings");
      } else {
        updateWhatsAppConfig({ status: "error", statusMessage: data.error });
      }
    } catch (err: any) {
      setWaVerifyResult({
        success: false,
        error: err.message || "Failed to reach backend verification service.",
      });
    } finally {
      setIsVerifyingWa(false);
    }
  };

  // Save WhatsApp Business Config
  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const isConfigured =
      waProvider === "twilio"
        ? waTwilioAccountSid.trim() && waTwilioAuthToken.trim() && waTwilioWhatsAppNumber.trim()
        : waAccessToken.trim() && waPhoneNumberId.trim();
    updateWhatsAppConfig({
      provider: waProvider,
      accessToken: waAccessToken.trim(),
      phoneNumberId: waPhoneNumberId.trim(),
      businessAccountId: waBusinessAccountId.trim(),
      twilioAccountSid: waTwilioAccountSid.trim(),
      twilioAuthToken: waTwilioAuthToken.trim(),
      twilioWhatsAppNumber: waTwilioWhatsAppNumber.trim(),
      isEnabled: true,
      status: isConfigured ? "connected" : "unconfigured",
    });
    addAuditLogEntry("Updated WhatsApp Business configuration", `Provider: ${waProvider === "twilio" ? "Twilio" : "Meta Cloud API"}`, "settings");
    setWaSaveSuccess(true);
    setTimeout(() => setWaSaveSuccess(false), 3000);
  };

  // Verify Webmail SMTP Handshake via Backend
  const handleVerifyWebmail = async () => {
    setIsVerifyingMail(true);
    setMailVerifyResult(null);
    try {
      const res = await apiFetch("/api/webmail/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: mailProvider,
          email: mailEmail.trim(),
          ...(useMs ? { oauthMailboxId: selectedMailboxId } : { password: mailPassword.trim() }),
          smtpHost: smtpHost.trim(),
          smtpPort,
          smtpEncryption,
        }),
      });
      const data = await res.json();
      setMailVerifyResult(data);
      if (data.success && selectedMailboxId) {
        updateWebmailConfig(selectedMailboxId, {
          status: "connected",
          statusMessage: data.message,
          lastVerifiedAt: data.verifiedAt,
        });
      }
    } catch (err: any) {
      setMailVerifyResult({
        success: false,
        error: err.message || "Failed to test webmail server handshake.",
      });
    } finally {
      setIsVerifyingMail(false);
    }
  };

  // Send Test Email via Webmail Backend
  const handleSendTestEmail = async () => {
    if (!testRecipient) return;
    setIsSendingTestMail(true);
    setTestMailResult(null);
    try {
      const res = await apiFetch("/api/webmail/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: mailEmail.trim(),
          displayName: mailDisplayName.trim(),
          ...(useMs ? { oauthMailboxId: selectedMailboxId } : { password: mailPassword.trim() }),
          smtpHost: smtpHost.trim(),
          smtpPort,
          recipientEmail: testRecipient.trim(),
          subject: `Test verification from ${activeTenant?.name || "AarPex CRM"}`,
          body: `Webmail integration test successfully processed via ${smtpHost}:${smtpPort} (${smtpEncryption}). Workspace: ${activeTenant?.name}.`,
        }),
      });
      const data = await res.json();
      setTestMailResult(data);
    } catch (err: any) {
      setTestMailResult({
        success: false,
        error: err.message || "Could not dispatch test email.",
      });
    } finally {
      setIsSendingTestMail(false);
    }
  };

  // Save Webmail Config (for whichever mailbox is currently selected --
  // creates a new one if the workspace has none configured yet)
  const handleSaveWebmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      label: mailLabel.trim() || undefined,
      isEnabled: true,
      provider: mailProvider,
      email: mailEmail.trim(),
      displayName: mailDisplayName.trim(),
      password: useMs ? "" : mailPassword.trim(),
      authType: useMs ? "microsoft" : "password",
      smtpHost: smtpHost.trim(),
      smtpPort: Number(smtpPort),
      smtpEncryption,
      imapHost: imapHost.trim(),
      imapPort: Number(imapPort),
      signature: mailSignature,
      replyTo: mailEmail.trim(),
      status: useMs || mailPassword.trim() ? "connected" : "unconfigured",
    };
    if (isProtected(payload.password) && (
      payload.email !== mailCfg.email || payload.smtpHost !== mailCfg.smtpHost ||
      payload.smtpPort !== mailCfg.smtpPort || payload.imapHost !== mailCfg.imapHost ||
      payload.imapPort !== mailCfg.imapPort
    )) {
      setMailVerifyResult({ success: false, error: "Re-enter your password after changing the mailbox or server." });
      return;
    }
    if (payload.password) {
      try {
        payload.password = await protectCredential(payload.password, {
          email: payload.email, smtpHost: payload.smtpHost, smtpPort: payload.smtpPort,
          imapHost: payload.imapHost, imapPort: payload.imapPort,
        });
        setMailPassword(payload.password);
      } catch {
        setMailVerifyResult({ success: false, error: "Could not secure the mailbox password. Ask a workspace administrator to save it." });
        return;
      }
    }
    if (selectedMailboxId) {
      updateWebmailConfig(selectedMailboxId, payload);
    } else {
      const created = addWebmailConfig(payload);
      setSelectedMailboxId(created.id);
    }
    addAuditLogEntry("Updated webmail configuration", mailEmail.trim(), "settings");
    setMailSaveSuccess(true);
    setTimeout(() => setMailSaveSuccess(false), 3000);
  };

  // Connect a new, blank mailbox and switch the form to it
  const handleAddMailbox = () => {
    const mailboxCount = activeTenant?.webmailConfigs?.length || 0;
    const created = addWebmailConfig({ label: `Mailbox ${mailboxCount + 1}` });
    setSelectedMailboxId(created.id);
    setMailSaveSuccess(false);
  };

  const handleDeleteMailbox = (id: string) => {
    const mailbox = (activeTenant?.webmailConfigs || []).find((m: any) => m.id === id);
    if (!confirm(`Disconnect mailbox "${mailboxLabel(mailbox)}"? Any campaign sending from it will fall back to the default mailbox.`)) {
      return;
    }
    deleteWebmailConfig(id);
    addAuditLogEntry("Disconnected webmail mailbox", mailboxLabel(mailbox), "settings");
  };

  const handleSetDefaultMailbox = (id: string) => {
    setDefaultWebmailConfig(id);
    const mailbox = (activeTenant?.webmailConfigs || []).find((m: any) => m.id === id);
    addAuditLogEntry("Set default webmail mailbox", mailboxLabel(mailbox), "settings");
  };

  useEffect(() => {
    if (activeTab !== "whatsapp" || waEs) return;
    let cancelled = false;
    (async () => {
      try {
        const r = await apiFetch("/api/whatsapp/embedded-signup/config");
        const d = await r.json();
        if (!cancelled) setWaEs({ enabled: !!d.enabled, appId: d.appId || "", configId: d.configId || "", sdkVersion: d.sdkVersion || "v25.0" });
      } catch {
        if (!cancelled) setWaEs({ enabled: false, appId: "", configId: "", sdkVersion: "v25.0" });
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Handle Subscription Plan Modification
  const handleUpdateSubscriptionTier = async (newPlan: "Starter" | "Growth" | "Pro" | "Enterprise", newCycle: "monthly" | "annually") => {
    // Moving up to a paid tier must go through Stripe -- never flip the plan
    // locally, since Pro unlocks the Intelligence suite. The plan is applied
    // when the user returns from Stripe with ?subscription=success. The
    // founder account is exempt (always active, no card needed).
    const isFounder = (activeTenant?.ownerEmail || "").trim().toLowerCase() === FOUNDER_EMAIL.toLowerCase();
    if (activeTenant?.subscriptionId && !isFounder) {
      await handleManagePaymentMethod();
      return;
    }
    if (!isFounder) {
      beginPaidUpgrade(activeTenantId, activeTenant?.ownerEmail || "", newPlan);
      return;
    }
    setIsUpdatingTier(true);
    setTierNotice(null);
    try {
      const targetPlanConfig = VISIBLE_SUBSCRIPTION_PLANS.find((p) => p.name === newPlan) || VISIBLE_SUBSCRIPTION_PLANS[0];
      const newPrice =
        newCycle === "annually" ? targetPlanConfig?.annualPrice || PLATFORM_PLAN.monthlyPrice : targetPlanConfig?.monthlyPrice || PLATFORM_PLAN.monthlyPrice;
      const newSeats = targetPlanConfig?.seats || PLATFORM_PLAN.seats;

      // Persist plan changes to active tenant
      updateTenant(activeTenantId, {
        plan: newPlan,
        billingCycle: newCycle,
        subscriptionPrice: newPrice,
        seatsAllocated: newSeats,
        subscriptionStatus: "active",
      });

      setSelectedTierId(newPlan);
      setTierBillingCycle(newCycle);
      setTierNotice(`Workspace upgraded to ${newPlan} Tier successfully!`);
      setTimeout(() => setTierNotice(null), 3500);
    } catch (err: any) {
      setTierNotice(`Failed to update tier: ${err.message}`);
    } finally {
      setIsUpdatingTier(false);
    }
  };

  // Opens the Stripe-hosted Customer Portal (activated on the platform's
  // Stripe account) so the workspace owner can add a new card, change their
  // default payment method, update billing details, or pull past invoices
  // themselves — this is the real, live control; nothing here fakes success.
  const handleManagePaymentMethod = async () => {
    setBillingPortalError(null);
    if (!activeTenant?.subscriptionId) {
      beginPaidUpgrade(activeTenantId, activeTenant?.ownerEmail || "", activeTenant?.plan || "Growth");
      return;
    }

    setIsOpeningBillingPortal(true);
    try {
      const res = await apiFetch("/api/subscriptions/billing-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: activeTenant.stripeCustomerId }),
      });
      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      setBillingPortalError(data?.error || "Unable to open the billing portal. Please try again.");
    } catch (err: any) {
      setBillingPortalError(err.message || "Unable to reach the billing service. Please try again.");
    } finally {
      setIsOpeningBillingPortal(false);
    }
  };

  // Save General Company Defaults
  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      companyName,
      taxId,
      currency,
      commissionRate,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Export current workspace ledger JSON
  const handleExportTenantData = () => {
    const backup = {
      tenant: activeTenant,
      exportedAt: new Date().toISOString(),
      companies: rawCompanies,
      deals,
      invoices,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTenant?.slug || "workspace"}_crm_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="settings-view" className="space-y-6 max-w-5xl animate-in fade-in duration-200 text-xs text-slate-200 pb-16">
      {/* Top Banner with Active Workspace Overview */}
      <div className="bg-[#181b21] p-5 rounded-2xl border border-[#2d323f] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500/20 to-teal-500/5 border border-teal-500/40 text-teal-300 flex items-center justify-center font-black text-xl shadow-inner">
            {activeTenant?.logo || "W"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">{activeTenant?.name || "Workspace"}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30 font-semibold uppercase tracking-wider">
                {activeTenant?.plan || "Growth"} Tier
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                Active Tenant
              </span>
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Organization: <strong className="text-slate-300">{activeTenant?.companyName || activeTenant?.name}</strong> • Currency:{" "}
              <strong className="text-teal-400">{activeTenant?.currency || "USD"}</strong> • Industry: {activeTenant?.industry || "Enterprise"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCreateTenantModalOpen(true)}
            className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Workspace</span>
          </button>
          <button
            onClick={handleExportTenantData}
            className="px-3 py-1.5 bg-[#252a36] hover:bg-[#2f3544] border border-[#3d4455] text-slate-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Export workspace backup"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#121418] border border-[#2d323f] rounded-xl overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab("workspaces")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "workspaces"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Workspaces ({tenants?.length || 1})</span>
        </button>

        <button
          onClick={() => setActiveTab("subscription")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "subscription"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-teal-400" />
          <span>Subscription & Billing</span>
          <span className="px-1.5 py-0.2 rounded text-[9px] bg-teal-500/20 text-teal-300 font-bold uppercase">
            {activeTenant?.plan || "Growth"}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("stripe")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "stripe"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Stripe Custom Keys</span>
          {activeTenant?.stripeConfig?.status === "connected" && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("webmail")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "webmail"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Hostinger & Webmail</span>
          {(activeTenant?.webmailConfigs || []).some((m: any) => m.status === "connected") && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("whatsapp")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "whatsapp"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>WhatsApp Business</span>
          {WHATSAPP_COMING_SOON && <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[9px] font-bold uppercase">Soon</span>}
          {!WHATSAPP_COMING_SOON && activeTenant?.whatsappConfig?.status === "connected" && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("company")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "company"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Company & Billing</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "security"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Access & Roles</span>
        </button>

        <button
          onClick={() => setActiveTab("integrations")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "integrations"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Link2 className="w-3.5 h-3.5 text-teal-400" />
          <span>Integrations</span>
        </button>

        <button
          onClick={() => setActiveTab("database")}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "database"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-white hover:bg-[#1e232d]"
          }`}
        >
          <Database className="w-3.5 h-3.5 text-teal-400" />
          <span>Workspace Data</span>
        </button>
      </div>

      {/* TAB 1: WORKSPACES & MULTI-TENANCY */}
      {activeTab === "workspaces" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-400" /> Multi-Tenant Workspace Instances
                </h3>
                <p className="text-slate-400 mt-0.5">
                  Each workspace operates as an isolated CRM instance with its own companies, deals, invoices, currencies, Stripe credentials, and Webmail.
                </p>
              </div>
              <button
                onClick={() => setCreateTenantModalOpen(true)}
                className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Workspace</span>
              </button>
            </div>

            {/* Workspace Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {tenants?.map((tenant: any) => {
                const isActive = tenant.id === activeTenantId;
                const membersCount = tenant.members?.length || 1;
                const hasStripe = !!tenant.stripeConfig?.secretKey || !!tenant.stripeConfig?.publishableKey;
                const tenantDefaultMailbox = getMailboxById(tenant);
                const hasMail = !!tenantDefaultMailbox?.email;

                return (
                  <div
                    key={tenant.id}
                    className={`p-5 rounded-xl border transition-all relative ${
                      isActive
                        ? "bg-[#1c222b] border-teal-500/60 shadow-lg shadow-teal-500/5 ring-1 ring-teal-500/40"
                        : "bg-[#121418] border-[#2d323f] hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-base border ${
                            isActive
                              ? "bg-teal-500/20 text-teal-300 border-teal-500/40"
                              : "bg-[#252a36] text-slate-300 border-[#3d4455]"
                          }`}
                        >
                          {tenant.logo || tenant.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm flex items-center gap-2">
                            {tenant.name}
                            {isActive && (
                              <span className="text-[9px] px-2 py-0.2 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold uppercase tracking-wider">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="text-slate-400 text-[11px]">
                            {tenant.industry} • <span className="text-teal-400 font-semibold">{tenant.currency}</span>
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                        {tenant.plan || "Growth"}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#2d323f]/80 space-y-2 text-[11px]">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Legal Entity:</span>
                        <span className="text-slate-200 font-medium">{tenant.companyName || tenant.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Team Members:</span>
                        <span className="text-slate-200">{membersCount} active user{membersCount > 1 ? "s" : ""}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Stripe Account:</span>
                        <span className={hasStripe ? "text-teal-400 font-medium" : "text-slate-500"}>
                          {hasStripe ? "Custom Key Configured" : "Default Simulation"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Mail Gateway:</span>
                        <span className={hasMail ? "text-teal-400 font-medium" : "text-slate-500"}>
                          {tenantDefaultMailbox?.provider?.toUpperCase() || "HOSTINGER"} ({tenantDefaultMailbox?.email || "None"})
                          {(tenant.webmailConfigs?.length || 0) > 1 ? ` +${tenant.webmailConfigs.length - 1} more` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#2d323f]/80 flex items-center justify-between">
                      {isActive ? (
                        <span className="text-teal-400 text-[11px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Workspace Active
                        </span>
                      ) : (
                        <button
                          onClick={() => switchTenant(tenant.id)}
                          className="px-3.5 py-1.5 bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/40 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <span>Switch to Workspace</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}

                      {tenants.length > 1 && !isActive && (
                        <button
                          onClick={async () => {
                            if (!confirm(`Are you sure you want to delete workspace "${tenant.name}"? This permanently deletes all of its data and cannot be undone.`)) {
                              return;
                            }
                            setDeletingTenantId(tenant.id);
                            try {
                              const success = await deleteTenant(tenant.id);
                              if (!success) {
                                alert(
                                  `Couldn't delete "${tenant.name}". You may not have admin rights on this workspace, or there was a connection problem -- please try again.`
                                );
                              }
                            } finally {
                              setDeletingTenantId(null);
                            }
                          }}
                          disabled={deletingTenantId === tenant.id}
                          className="p-1.5 text-slate-500 hover:text-rose-400 rounded transition-colors disabled:opacity-50"
                          title="Delete workspace"
                        >
                          {deletingTenantId === tenant.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STRIPE CUSTOM KEY INTEGRATION */}
      {activeTab === "stripe" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-teal-400" /> Per-User / Per-Tenant Stripe Configuration
                </h3>
                <p className="text-slate-400 mt-0.5">
                  Input your personal or organization Stripe API keys. Payments, hosted checkouts, and customer invoices for{" "}
                  <strong className="text-teal-400">{activeTenant?.name}</strong> will execute directly against your Stripe merchant balance.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://dashboard.stripe.com/apikeys"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-[#252a36] hover:bg-[#2f3544] border border-[#3d4455] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Stripe Keys Dashboard</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Connection Status Banner */}
            <div className="p-4 bg-[#121418] rounded-xl border border-[#2d323f] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    stripeSecretKey
                      ? "bg-emerald-400 shadow-sm shadow-emerald-500/50 animate-pulse"
                      : "bg-slate-500"
                  }`}
                />
                <div>
                  <div className="font-bold text-white text-xs flex items-center gap-2">
                    Gateway Mode:{" "}
                    <span className={stripeSecretKey ? "text-emerald-400" : "text-slate-400"}>
                      {(isProtected(stripeSecretKey) ? stripeCfg.isLiveMode : stripeSecretKey.startsWith("sk_live_"))
                        ? "Live Merchant Production"
                        : isProtected(stripeSecretKey) || stripeSecretKey.startsWith("sk_test_")
                        ? "Stripe Test Mode (Real API Handshake)"
                        : "Demo / Simulated Gateway"}
                    </span>
                  </div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    Target Workspace: <strong className="text-teal-300">{activeTenant?.name}</strong> • Currency:{" "}
                    <strong className="text-white">{stripeCurrency}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleVerifyStripeKey}
                disabled={isVerifyingStripe || !stripeSecretKey.trim()}
                className="px-3.5 py-1.5 bg-teal-600/20 hover:bg-teal-600 disabled:opacity-40 text-teal-300 hover:text-white border border-teal-500/40 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <RefreshCw className={`w-3 h-3 ${isVerifyingStripe ? "animate-spin" : ""}`} />
                <span>{isVerifyingStripe ? "Testing Stripe API..." : "Verify Connection"}</span>
              </button>
            </div>

            {/* Verification Result Notification */}
            {stripeVerifyResult && (
              <div
                className={`p-3.5 rounded-xl border text-[11px] leading-relaxed flex items-start gap-2.5 ${
                  stripeVerifyResult.success
                    ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                    : "bg-rose-950/30 border-rose-500/40 text-rose-200"
                }`}
              >
                {stripeVerifyResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {stripeVerifyResult.success ? "Stripe Key Verified Successfully!" : "Stripe Connection Error"}
                  </div>
                  <p className="mt-0.5">{stripeVerifyResult.message || stripeVerifyResult.error}</p>
                  {stripeVerifyResult.availableCurrency && (
                    <p className="mt-1 font-mono text-[10px] text-emerald-300">
                      Merchant Account Currency: {stripeVerifyResult.availableCurrency} • Livemode:{" "}
                      {stripeVerifyResult.isLiveMode ? "LIVE" : "TEST"}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Stripe Form */}
            <form onSubmit={handleSaveStripe} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span>
                      Stripe Secret Key (<code className="text-teal-300">sk_live_...</code> or <code className="text-teal-300">sk_test_...</code>)
                    </span>
                    <span className="text-[10px] text-slate-500">Workspace Isolated</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showStripeSecret ? "text" : "password"}
                      placeholder="sk_test_51... or sk_live_51..."
                      value={isProtected(stripeSecretKey) ? "••••••••" : stripeSecretKey}
                      onFocus={(e) => { if (isProtected(stripeSecretKey)) e.currentTarget.select(); }}
                      onChange={(e) => setStripeSecretKey(e.target.value.replace(/^••••••••/, ""))}
                      className="w-full pl-3 pr-10 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStripeSecret(!showStripeSecret)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showStripeSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Your key is securely retained within this workspace and passed via backend proxy to Stripe API without client exposure.
                  </p>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Stripe Publishable Key (<code className="text-teal-300">pk_test_...</code> or <code className="text-teal-300">pk_live_...</code>)
                  </label>
                  <input
                    type="text"
                    placeholder="pk_test_51... or pk_live_51..."
                    value={stripePublishableKey}
                    onChange={(e) => setStripePublishableKey(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Default Settlement Currency</label>
                  <select
                    value={stripeCurrency}
                    onChange={(e) => setStripeCurrency(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-semibold"
                  >
                    <option value="USD">USD ($) - United States Dollar</option>
                    <option value="EUR">EUR (€) - Euro (SEPA Compatible)</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="CAD">CAD ($) - Canadian Dollar</option>
                    <option value="AUD">AUD ($) - Australian Dollar</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#2d323f]">
                {stripeSaveSuccess ? (
                  <span className="text-teal-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Stripe credentials saved for this workspace!
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Changes take effect immediately for new invoices and Checkout links.
                  </span>
                )}

                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Stripe Settings</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: HOSTINGER & WEBMAIL INTEGRATION */}
      {activeTab === "webmail" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-teal-400" /> Hostinger & Webmail Outbound Integration
                </h3>
                <p className="text-slate-400 mt-0.5">
                  Connect your business mailbox (Hostinger, cPanel, Google Workspace, or custom SMTP). Invoices, deal agreements, and activity logs will be sent directly through your authenticated mail server.
                </p>
              </div>

              <button
                type="button"
                onClick={handleVerifyWebmail}
                disabled={isVerifyingMail || !mailEmail || !smtpHost}
                className="px-3.5 py-1.5 bg-teal-600/20 hover:bg-teal-600 disabled:opacity-40 text-teal-300 hover:text-white border border-teal-500/40 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <RefreshCw className={`w-3 h-3 ${isVerifyingMail ? "animate-spin" : ""}`} />
                <span>{isVerifyingMail ? "Testing SMTP Server..." : "Test Connection"}</span>
              </button>
            </div>

            {/* Mailbox List -- a workspace can connect more than one, each
                usable for both sending and receiving (its own IMAP inbox).
                Composing an email and creating an Email Marketing campaign
                both let you pick which of these sends. */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-slate-300 font-semibold text-[11px]">
                  Connected Mailboxes ({activeTenant?.webmailConfigs?.length || 0})
                </label>
                <button
                  type="button"
                  onClick={handleAddMailbox}
                  className="px-2.5 py-1 bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Mailbox</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(activeTenant?.webmailConfigs || []).length === 0 && (
                  <div className="text-[11px] text-slate-500">
                    No mailboxes connected yet -- fill in the form below and save to connect your first one.
                  </div>
                )}
                {(activeTenant?.webmailConfigs || []).map((m: any) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMailboxId(m.id)}
                    className={`px-3 py-1.5 rounded-lg border text-left transition-all flex items-center gap-2 ${
                      m.id === selectedMailboxId
                        ? "bg-teal-500/10 border-teal-500/50 text-white shadow-sm"
                        : "bg-[#121418] border-[#2d323f] text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        m.status === "connected" ? "bg-emerald-400" : "bg-slate-600"
                      }`}
                    />
                    <span className="text-xs font-semibold">{mailboxLabel(m)}</span>
                    {m.isDefault && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300 font-bold uppercase">
                        Default
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {selectedMailboxId && (
                <div className="flex items-center gap-3 pt-0.5">
                  {!mailCfg?.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultMailbox(selectedMailboxId)}
                      className="text-[10px] text-teal-400 hover:text-teal-300 font-semibold"
                    >
                      Set as default mailbox
                    </button>
                  )}
                  {(activeTenant?.webmailConfigs?.length || 0) > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMailbox(selectedMailboxId)}
                      className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Disconnect this mailbox
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Quick Provider Presets */}
            <div className="space-y-1.5">
              <label className="block text-slate-300 font-semibold text-[11px]">Quick Setup Presets</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: "hostinger", name: "Hostinger", desc: "smtp.hostinger.com:465" },
                  { id: "cpanel", name: "cPanel Webmail", desc: "mail.domain:465" },
                  { id: "gmail", name: "Google Workspace", desc: "smtp.gmail.com:587" },
                  { id: "outlook", name: "Microsoft 365", desc: "smtp.office365:587" },
                  { id: "custom", name: "Custom SMTP", desc: "Manual Config" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyMailPreset(preset.id as any)}
                    className={`p-2 rounded-lg border text-left transition-all ${
                      mailProvider === preset.id
                        ? "bg-teal-500/10 border-teal-500/50 text-white shadow-sm"
                        : "bg-[#121418] border-[#2d323f] text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    <div className="font-bold text-white text-xs">{preset.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{preset.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Platform owner: Microsoft app credentials (one app for all workspaces) */}
            {mailProvider === "outlook" && isPlatformOwner && (
              <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/10 space-y-2.5">
                <div className="text-white font-semibold text-xs">Platform owner: Microsoft app for Sign in with Microsoft</div>
                <p className="text-[11px] text-slate-400">
                  Register one multi-tenant app in Microsoft Entra and paste its details here. Stored encrypted; the secret is never shown again.
                  {msPlat?.redirectUri && <> Redirect URI to register: <span className="font-mono text-slate-300 select-all">{msPlat.redirectUri}</span></>}
                </p>
                {msPlat?.configured && <div className="text-[11px] text-emerald-300">Configured (client ID {msPlat.clientIdHint}). Enter new values to replace.</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input value={msPlatId} onChange={(e) => setMsPlatId(e.target.value)} placeholder="Application (client) ID" className="px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg text-xs font-mono focus:outline-none focus:border-teal-400" />
                  <input type="password" value={msPlatSecret} onChange={(e) => setMsPlatSecret(e.target.value)} placeholder={msPlat?.configured ? "Client secret (leave blank to keep)" : "Client secret value"} className="px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg text-xs font-mono focus:outline-none focus:border-teal-400" />
                </div>
                <button type="button" disabled={msPlatBusy || !msPlatId.trim()} onClick={saveMsPlatform} className="px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-200 text-xs font-semibold disabled:opacity-50">{msPlatBusy ? "Saving…" : "Save Microsoft app"}</button>
                {msPlatMsg && <div className={`text-[11px] ${msPlatMsg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msPlatMsg.text}</div>}
              </div>
            )}

            {/* Microsoft 365 one-click sign-in */}
            {mailProvider === "outlook" && msConfigured !== false && (
              <div className="p-4 rounded-xl border border-sky-500/30 bg-sky-950/20 space-y-2.5">
                {showMsCard ? (
                  useMs ? (
                    <>
                      <div className="flex items-center gap-2 text-emerald-300 font-semibold text-xs">
                        <CheckCircle2 className="w-4 h-4" /> Signed in with Microsoft as {mailCfg.email}
                      </div>
                      <p className="text-[11px] text-slate-400">No password is stored. Sending and reply tracking use a secure Microsoft sign-in.</p>
                      <div className="flex gap-2">
                        <button type="button" disabled={msBusy} onClick={handleConnectMicrosoft} className="px-3 py-1.5 rounded-lg border border-[#2d323f] text-xs text-slate-200 hover:border-slate-500">Sign in again</button>
                        <button type="button" disabled={msBusy} onClick={handleDisconnectMicrosoft} className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-xs text-rose-300 hover:bg-rose-950/30">Disconnect</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-white font-semibold text-xs">Connect your Microsoft 365 mailbox</div>
                      <p className="text-[11px] text-slate-400">Click below and sign in with your Microsoft work account. No password to copy, and it works even when your organisation blocks password sign-in.</p>
                      <button
                        type="button"
                        disabled={msBusy || msConfigured === null}
                        onClick={handleConnectMicrosoft}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 disabled:opacity-60"
                      >
                        <svg width="14" height="14" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>
                        {msBusy ? "Opening Microsoft…" : "Sign in with Microsoft"}
                      </button>
                      <button type="button" onClick={() => setMsUsePassword(true)} className="block text-[10px] text-slate-500 hover:text-slate-300 underline">Use an app password instead</button>
                    </>
                  )
                ) : (
                  <button type="button" onClick={() => setMsUsePassword(false)} className="text-[11px] text-sky-300 hover:underline">← Use Sign in with Microsoft instead</button>
                )}
                {msNotice && (
                  <div className={`text-[11px] ${msNotice.ok ? "text-emerald-300" : "text-rose-300"}`}>{msNotice.text}</div>
                )}
              </div>
            )}

            {/* Verification Result Feedback */}
            {mailVerifyResult && (
              <div
                className={`p-3.5 rounded-xl border text-[11px] leading-relaxed flex items-start gap-2.5 ${
                  mailVerifyResult.success
                    ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                    : "bg-rose-950/30 border-rose-500/40 text-rose-200"
                }`}
              >
                {mailVerifyResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {mailVerifyResult.success ? "Webmail Server Connected & Verified!" : "Webmail Handshake Failed"}
                  </div>
                  <p className="mt-0.5">{mailVerifyResult.message || mailVerifyResult.error}</p>
                  {mailVerifyResult.details && (
                    <p className="text-[10px] text-slate-400 mt-1">{mailVerifyResult.details}</p>
                  )}
                </div>
              </div>
            )}

            {/* Webmail Form */}
            <form onSubmit={handleSaveWebmail} className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Mailbox Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Sales Inbox, Support, Founder"
                    value={mailLabel}
                    onChange={(e) => setMailLabel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Email Account Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. sales@yourdomain.com or hamzamazharsheikh007@gmail.com"
                    value={mailEmail}
                    onChange={(e) => setMailEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sender Display Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Hamza Sheikh | Aargard Operations"
                    value={mailDisplayName}
                    onChange={(e) => setMailDisplayName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>

                {!showMsCard && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span>Mailbox Password / App Password</span>
                    <span className="text-[10px] text-slate-500">Encrypted server-side</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showMailPassword ? "text" : "password"}
                      placeholder="Enter mailbox password or app password"
                      value={isProtected(mailPassword) ? "••••••••" : mailPassword}
                      onFocus={(e) => { if (isProtected(mailPassword)) e.currentTarget.select(); }}
                      onChange={(e) => setMailPassword(e.target.value.replace(/^••••••••/, ""))}
                      className="w-full pl-3 pr-10 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMailPassword(!showMailPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showMailPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Outgoing SMTP Host</label>
                    <input
                      type="text"
                      placeholder="smtp.hostinger.com"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Port & Security</label>
                    <select
                      value={`${smtpPort}-${smtpEncryption}`}
                      onChange={(e) => {
                        const [p, enc] = e.target.value.split("-");
                        setSmtpPort(Number(p));
                        setSmtpEncryption(enc as any);
                      }}
                      className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 text-xs font-mono"
                    >
                      <option value="465-SSL">465 (SSL)</option>
                      <option value="587-STARTTLS">587 (STARTTLS)</option>
                      <option value="587-TLS">587 (TLS)</option>
                      <option value="25-None">25 (Plain)</option>
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">Default Outbound Email Signature</label>
                  <textarea
                    rows={3}
                    value={mailSignature}
                    onChange={(e) => setMailSignature(e.target.value)}
                    placeholder="--&#10;Your Name&#10;Title | Company"
                    className="w-full p-2.5 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Actions & Dispatch Test */}
              <div className="pt-3 border-t border-[#2d323f] space-y-3">
                <div className="p-3 bg-[#121418] rounded-xl border border-[#2d323f] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-300 text-[11px]">Send Live Test Email To:</span>
                    <input
                      type="email"
                      placeholder="recipient@example.com"
                      value={testRecipient}
                      onChange={(e) => setTestRecipient(e.target.value)}
                      className="px-2.5 py-1 bg-[#181b21] border border-[#2d323f] text-white rounded-lg text-xs focus:outline-none focus:border-teal-400 w-60"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSendTestEmail}
                    disabled={isSendingTestMail || !testRecipient || !mailEmail}
                    className="px-3.5 py-1.5 bg-[#252a36] hover:bg-[#2f3544] disabled:opacity-40 text-teal-300 border border-[#3d4455] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                  >
                    <Send className={`w-3 h-3 ${isSendingTestMail ? "animate-pulse" : ""}`} />
                    <span>{isSendingTestMail ? "Dispatching..." : "Send Verification Email"}</span>
                  </button>
                </div>

                {testMailResult && (
                  <div
                    className={`p-3 rounded-xl border text-[11px] ${
                      testMailResult.success
                        ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                        : "bg-rose-950/30 border-rose-500/40 text-rose-200"
                    }`}
                  >
                    {testMailResult.message || testMailResult.error}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  {mailSaveSuccess ? (
                    <span className="text-teal-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Webmail settings saved for this workspace!
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      Configuration is isolated to <strong className="text-white">{activeTenant?.name}</strong>.
                    </span>
                  )}

                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Webmail Settings</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB: WHATSAPP BUSINESS (META CLOUD API OR TWILIO) */}
      {activeTab === "whatsapp" && WHATSAPP_COMING_SOON && (
        <div className="animate-in fade-in duration-150">
          <WhatsAppComingSoon />
        </div>
      )}

      {activeTab === "whatsapp" && !WHATSAPP_COMING_SOON && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-400" /> WhatsApp Business
                </h3>
                <p className="text-slate-400 mt-0.5">
                  Connect a WhatsApp Business phone number so your team can message leads and contacts directly from
                  their records -- either directly through Meta's Cloud API, or through Twilio's WhatsApp API.
                </p>
              </div>

              <button
                type="button"
                onClick={handleVerifyWhatsApp}
                disabled={
                  isVerifyingWa ||
                  (waProvider === "meta"
                    ? !waAccessToken.trim() || !waPhoneNumberId.trim()
                    : !waTwilioAccountSid.trim() || !waTwilioAuthToken.trim() || !waTwilioWhatsAppNumber.trim())
                }
                className="px-3.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 disabled:opacity-40 text-emerald-300 hover:text-white border border-emerald-500/40 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <RefreshCw className={`w-3 h-3 ${isVerifyingWa ? "animate-spin" : ""}`} />
                <span>{isVerifyingWa ? `Verifying with ${waProvider === "twilio" ? "Twilio" : "Meta"}...` : "Test Connection"}</span>
              </button>
            </div>

            {/* Provider Selector */}
            <div className="flex items-center gap-2 p-1 bg-[#121418] border border-[#2d323f] rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setWaProvider("meta")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  waProvider === "meta" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Meta Cloud API
              </button>
              <button
                type="button"
                onClick={() => setWaProvider("twilio")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  waProvider === "twilio" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Twilio
              </button>
            </div>

            {waProvider === "meta" && (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 space-y-3">
                <div>
                  <div className="text-sm font-bold text-white">Connect with Facebook (recommended)</div>
                  <p className="text-slate-400 mt-0.5">
                    Sign in with Facebook, pick or create your WhatsApp Business Account and verify your number, all in one popup.
                    No tokens or IDs to copy, and replies start arriving in AarPex automatically.
                  </p>
                </div>
                {waCfg.connectionMethod === "embedded_signup" && waCfg.status === "connected" && (
                  <div className="text-xs text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Connected via one-click sign-up
                    {waCfg.displayPhoneNumber ? ` - ${waCfg.displayPhoneNumber}` : ""}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleConnectWhatsAppWithFacebook}
                  disabled={waEsBusy || !waEs?.enabled}
                  className="px-4 py-2 bg-[#1877f2] hover:bg-[#1668d8] disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {waEsBusy
                    ? "Waiting for Meta..."
                    : waCfg.connectionMethod === "embedded_signup" && waCfg.status === "connected"
                    ? "Reconnect or add a number"
                    : "Connect WhatsApp with Facebook"}
                </button>
                {waEs && !waEs.enabled && (
                  <p className="text-[11px] text-amber-300">
                    One-click sign-up isn't switched on for this AarPex yet. Use the manual setup below for now.
                  </p>
                )}
                {waEsResult && (
                  <div className={`text-xs ${waEsResult.ok ? "text-emerald-300" : "text-rose-300"}`}>
                    {waEsResult.text}
                    {waEsResult.warnings?.map((w, i) => (
                      <div key={i} className="text-amber-300 mt-1">{w}</div>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setWaShowManual((v) => !v)}
                  className="text-[11px] text-slate-400 hover:text-white underline"
                >
                  {waShowManual ? "Hide manual setup" : "Advanced: enter Meta credentials manually"}
                </button>
              </div>
            )}

            {waVerifyResult && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  waVerifyResult.success
                    ? "bg-emerald-950/40 border-emerald-800 text-emerald-200"
                    : "bg-rose-950/40 border-rose-800 text-rose-200"
                }`}
              >
                {waVerifyResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="text-xs">
                  {waVerifyResult.success ? (
                    <div>
                      <div className="font-bold">Connected to {waVerifyResult.displayPhoneNumber}</div>
                      {waVerifyResult.verifiedName && (
                        <div className="text-slate-300">Verified name: {waVerifyResult.verifiedName}</div>
                      )}
                      {waVerifyResult.qualityRating && (
                        <div className="text-slate-400">Quality rating: {waVerifyResult.qualityRating}</div>
                      )}
                    </div>
                  ) : (
                    <div className="font-bold">{waVerifyResult.error}</div>
                  )}
                </div>
              </div>
            )}

            {waProvider === "meta" && (
              <div className="rounded-xl border border-[#2d323f] bg-[#121418] p-4 space-y-3 text-xs">
                <details>
                  <summary className="cursor-pointer font-bold text-slate-200">How to connect your own business number (Meta Cloud API)</summary>
                  <ol className="list-decimal pl-4 mt-2 space-y-1 text-slate-400 leading-relaxed">
                    <li>In Meta Business Suite, confirm your business is verified (Business Settings &gt; Security Center).</li>
                    <li>In developers.facebook.com create an app of type Business and add the WhatsApp product.</li>
                    <li>WhatsApp &gt; API Setup &gt; Add phone number. Enter your number and its display name, then verify with the SMS or call code. The number must not be active on the WhatsApp or WhatsApp Business app, so delete that account first, or use a fresh number.</li>
                    <li>Copy the Phone Number ID shown for that number (not the phone number, not the WhatsApp Business Account ID).</li>
                    <li>In Business Settings &gt; Users &gt; System Users add a user, assign your app and WhatsApp account with full control, then Generate Token with whatsapp_business_messaging and whatsapp_business_management and no expiry. Paste it above.</li>
                    <li>Add a payment method in WhatsApp Manager, otherwise sends outside the free tier are blocked.</li>
                    <li>Click Verify connection, then use the test send below.</li>
                  </ol>
                  <p className="mt-2 text-slate-500">Messages to people who have not written to you in the last 24 hours must use an approved template. Create templates in WhatsApp Manager &gt; Message Templates.</p>
                </details>
                <div className="space-y-2 border-t border-[#2d323f] pt-3">
                  <div className="font-bold text-slate-200">Test send</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input value={waTestTo} onChange={(e) => setWaTestTo(e.target.value)} placeholder="Your own number, e.g. 923001234567" className="px-3 py-2 bg-[#181b21] border border-[#2d323f] text-white rounded-lg font-mono sm:col-span-1" />
                    <input value={waTestTemplate} onChange={(e) => setWaTestTemplate(e.target.value)} placeholder="Template name" className="px-3 py-2 bg-[#181b21] border border-[#2d323f] text-white rounded-lg font-mono" />
                    <input value={waTestLang} onChange={(e) => setWaTestLang(e.target.value)} placeholder="en_US" className="px-3 py-2 bg-[#181b21] border border-[#2d323f] text-white rounded-lg font-mono" />
                  </div>
                  <button type="button" onClick={handleWaTestSend} disabled={waTestBusy || !waTestTo.trim() || !waAccessToken.trim() || !waPhoneNumberId.trim()} className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-lg">
                    {waTestBusy ? "Sending…" : "Send test template"}
                  </button>
                  {waTestResult && <div className={waTestResult.ok ? "text-emerald-300" : "text-rose-300"}>{waTestResult.text}</div>}
                  <p className="text-slate-500">hello_world is the default template Meta provides. Send it to your own phone first.</p>
                </div>
              </div>
            )}

            {(waProvider === "twilio" || waShowManual || !waEs?.enabled) && (
            <form onSubmit={handleSaveWhatsApp} className="space-y-4">
              {waProvider === "meta" ? (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-semibold text-[11px]">Meta Access Token</label>
                    <div className="relative">
                      <input
                        type={showWaToken ? "text" : "password"}
                        value={waAccessToken}
                        onChange={(e) => setWaAccessToken(e.target.value)}
                        placeholder="EAAG..."
                        className="w-full px-3 py-2 pr-10 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowWaToken((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showWaToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 font-semibold text-[11px]">Phone Number ID</label>
                      <input
                        type="text"
                        value={waPhoneNumberId}
                        onChange={(e) => setWaPhoneNumberId(e.target.value)}
                        placeholder="1029384756..."
                        className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 font-semibold text-[11px]">
                        Business Account ID <span className="text-slate-500 font-normal">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={waBusinessAccountId}
                        onChange={(e) => setWaBusinessAccountId(e.target.value)}
                        placeholder="1029384756..."
                        className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 font-semibold text-[11px]">Twilio Account SID</label>
                      <input
                        type="text"
                        value={waTwilioAccountSid}
                        onChange={(e) => setWaTwilioAccountSid(e.target.value)}
                        placeholder="AC..."
                        className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 font-semibold text-[11px]">Twilio Auth Token</label>
                      <div className="relative">
                        <input
                          type={showWaToken ? "text" : "password"}
                          value={waTwilioAuthToken}
                          onChange={(e) => setWaTwilioAuthToken(e.target.value)}
                          placeholder="Auth token from Twilio console"
                          className="w-full px-3 py-2 pr-10 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowWaToken((v) => !v)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        >
                          {showWaToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Twilio WhatsApp-Enabled Number
                    </label>
                    <input
                      type="text"
                      value={waTwilioWhatsAppNumber}
                      onChange={(e) => setWaTwilioWhatsAppNumber(e.target.value)}
                      placeholder="+14155238886"
                      className="w-full px-3 py-2 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <div className="text-[10px] text-slate-500">
                      E.164 format, no "whatsapp:" prefix -- the Twilio Sandbox number or your own WhatsApp-approved
                      Twilio number.
                    </div>
                  </div>
                </>
              )}

              <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 text-amber-200 text-[11px] leading-relaxed">
                WhatsApp only allows free-text messages within 24 hours of the contact last messaging you. Outside
                that window, sends must use a pre-approved message template -- the compose window in the CRM offers
                both options
                {waProvider === "twilio" ? " (a template here means a Twilio Content SID)." : "."}
              </div>

              <div className="pt-4 border-t border-[#282d39] flex items-center justify-between">
                {waSaveSuccess ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Configuration is isolated to <strong className="text-white">{activeTenant?.name}</strong>.
                  </span>
                )}

                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save WhatsApp Settings</span>
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}

      {/* TAB: SUBSCRIPTION & BILLING */}
      {activeTab === "subscription" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Current Subscription Status Card */}
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-teal-400" /> Active Workspace Subscription
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {activeTenant?.subscriptionStatus || "active"}
                  </span>
                </div>
                <p className="text-slate-400 mt-1">
                  Online recurring subscription managed for organization:{" "}
                  <strong className="text-white">{activeTenant?.name}</strong>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-2xl font-black text-white">
                    ${activeTenant?.subscriptionPrice || PLATFORM_PLAN.monthlyPrice}
                    <span className="text-xs text-slate-400 font-normal"> / mo</span>
                  </div>
                  <div className="text-[10px] text-teal-400 font-semibold uppercase">
                    Billed {activeTenant?.billingCycle || "monthly"}
                  </div>
                </div>
              </div>
            </div>

            {tierNotice && (
              <div className="p-3 rounded-xl bg-teal-950/40 border border-teal-800/60 text-teal-200 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{tierNotice}</span>
              </div>
            )}

            {billingPortalError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{billingPortalError}</span>
              </div>
            )}

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 bg-[#121418] rounded-xl border border-[#2d323f]">
                <div className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Current Plan Tier</div>
                <div className="text-base font-bold text-white mt-0.5 flex items-center gap-1.5">
                  <span>{activeTenant?.plan || "Growth"} Tier</span>
                  <span className="text-[10px] text-teal-400 font-medium">({activeTenant?.billingCycle || "monthly"})</span>
                </div>
                <div className="text-slate-400 text-[10px] mt-1">Auto-renews next cycle</div>
              </div>

              <div className="p-3.5 bg-[#121418] rounded-xl border border-[#2d323f]">
                <div className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Team Member Seats</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {users?.length || 1} / {activeTenant?.seatsAllocated || PLATFORM_PLAN.seats} Seats Used
                </div>
                <div className="w-full bg-[#222733] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-teal-400 h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, ((users?.length || 1) / (activeTenant?.seatsAllocated || PLATFORM_PLAN.seats)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="p-3.5 bg-[#121418] rounded-xl border border-[#2d323f] space-y-2">
                <div className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Payment Method on File</div>
                <div className="text-sm font-bold text-white mt-0.5 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-300" />
                  {activeTenant?.cardLast4 ? (
                    <span>{activeTenant.cardBrand || "Card"} ending in {activeTenant.cardLast4}</span>
                  ) : (
                    <span className="text-slate-400 font-semibold">None on file</span>
                  )}
                </div>
                <div className="text-slate-400 text-[10px]">
                  {activeTenant?.subscriptionStatus === "trialing" ? "No charge until trial ends" : `Next invoice: ${activeTenant?.nextBillingDate || "—"}`}
                </div>
                <button
                  type="button"
                  onClick={handleManagePaymentMethod}
                  disabled={isOpeningBillingPortal}
                  className="w-full mt-1 px-3 py-1.5 bg-[#252a36] hover:bg-[#2f3544] disabled:opacity-50 border border-[#3d4455] text-slate-200 hover:text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all text-[11px]"
                >
                  {isOpeningBillingPortal ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Opening...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3 h-3" />
                      <span>{activeTenant?.subscriptionId ? "Manage Payment Method" : "Pay / Update Card via Stripe"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Change Subscription Plan Options */}
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-400" /> Available Subscription Tiers
                </h4>
                <p className="text-slate-400 mt-0.5 text-xs">
                  Upgrade or scale your workspace plan instantly. New rates apply to next billing cycle.
                </p>
              </div>

              {/* Billing Cycle Switcher */}
              <div className="flex items-center p-1 bg-[#121418] rounded-xl border border-[#2d323f] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setTierBillingCycle("monthly")}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    tierBillingCycle === "monthly"
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Monthly Billing
                </button>
                <button
                  type="button"
                  onClick={() => setTierBillingCycle("annually")}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                    tierBillingCycle === "annually"
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span>Annual Billing</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-400/20 text-emerald-300 font-extrabold">
                    SAVE 20%
                  </span>
                </button>
              </div>
            </div>

            {/* Plans Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 max-w-2xl">
              {getSelectablePlansForEmail(activeTenant?.ownerEmail).map((plan) => {
                const isCurrent = (activeTenant?.plan || "Growth") === plan.name;
                const price = tierBillingCycle === "annually" ? plan.annualPrice : plan.monthlyPrice;

                return (
                  <div
                    key={plan.name}
                    className={`rounded-2xl p-5 border flex flex-col justify-between transition-all relative ${
                      isCurrent
                        ? "bg-[#1d222b] border-teal-500/50 shadow-lg shadow-teal-500/5 ring-1 ring-teal-500/40"
                        : "bg-[#14171d] border-[#2d323f] hover:border-slate-600"
                    }`}
                  >
                    {plan.isPopular && (
                      <div className="absolute -top-2.5 right-4 bg-teal-500 text-[#0d0f12] text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow">
                        Most Popular
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="font-extrabold text-white text-base">{plan.name}</h5>
                        {isCurrent && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold border border-teal-500/30">
                            Current Plan
                          </span>
                        )}
                      </div>

                      <p className="text-slate-400 text-xs">{plan.tagline}</p>

                      <div className="py-2">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black text-white">${price}</span>
                          <span className="text-slate-400 text-xs font-semibold">/ month</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {tierBillingCycle === "annually" ? `Billed $${price * 12}/year` : "Billed monthly"}
                        </div>
                      </div>

                      <div className="border-t border-[#282d39] pt-3 space-y-2">
                        <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                          Includes:
                        </div>
                        {plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                            <Check className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                            <span className="leading-tight">{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 mt-4 border-t border-[#282d39]">
                      <button
                        type="button"
                        disabled={isCurrent || isUpdatingTier}
                        onClick={() => handleUpdateSubscriptionTier(plan.name as any, tierBillingCycle)}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                          isCurrent
                            ? "bg-[#252a36] text-slate-400 cursor-default border border-[#3d4455]"
                            : "bg-teal-600 hover:bg-teal-500 text-white shadow-md active:scale-98"
                        }`}
                      >
                        {isUpdatingTier ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : isCurrent ? (
                          <span>Active Subscription</span>
                        ) : (
                          <>
                            <span>Switch to {plan.name}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Billing Receipts & History */}
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal-400" /> Subscription Receipts & Invoices
                </h4>
                <p className="text-slate-400 mt-0.5 text-xs">
                  Automated charges processed through the online subscription portal.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2d323f] text-slate-400 font-semibold">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Invoice Number</th>
                    <th className="py-2.5 px-3">Plan Tier</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Payment Method</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282d39] text-slate-300">
                  <tr>
                    <td className="py-2.5 px-3 font-medium">Oct 01, 2026</td>
                    <td className="py-2.5 px-3 font-mono text-teal-300">INV-SUB-2026-1001</td>
                    <td className="py-2.5 px-3">{activeTenant?.plan || "Growth"} Tier</td>
                    <td className="py-2.5 px-3 font-bold text-white">
                      ${activeTenant?.subscriptionPrice || PLATFORM_PLAN.monthlyPrice}.00
                    </td>
                    <td className="py-2.5 px-3 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>{activeTenant?.cardBrand || "Visa"} •••• {activeTenant?.cardLast4 || "4242"}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Paid
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => alert(`Receipt INV-SUB-2026-1001 downloaded for ${activeTenant?.name}.`)}
                        className="text-teal-400 hover:text-teal-300 font-semibold text-xs inline-flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPANY & BILLING DEFAULTS */}
      {activeTab === "company" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building className="w-4 h-4 text-teal-400" /> Company & Financial Configuration
              </h3>
              <p className="text-slate-400 mt-0.5">
                Appears on customer invoices, export documents, and financial ledgers for{" "}
                <strong className="text-teal-300">{activeTenant?.name}</strong>.
              </p>
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Legal Entity / Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Tax ID / VAT Registration
                  </label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Primary Operating Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400 font-semibold"
                  >
                    <option value="USD ($)">USD ($) - United States Dollar</option>
                    <option value="EUR (€)">EUR (€) - Euro</option>
                    <option value="GBP (£)">GBP (£) - British Pound</option>
                    <option value="CAD ($)">CAD ($) - Canadian Dollar</option>
                    <option value="AUD ($)">AUD ($) - Australian Dollar</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Standard Sales Rep Commission Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-[#121418] border border-[#2d323f] text-white rounded-lg focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#2d323f]">
                {savedSuccess ? (
                  <span className="text-teal-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Preferences saved!
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Configurations apply to all generated invoices and reports in this workspace.
                  </span>
                )}

                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Preferences</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: SECURITY & USER ACCESS */}
      {activeTab === "security" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-400" /> Controlled User Access
                </h3>
                <p className="text-slate-400 mt-0.5">
                  Role-based permissions (Super Admin, Sales Manager, Rep, Viewer)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (confirm("Sign out of AarPex?")) signOut();
                  }}
                  className="px-3 py-1.5 bg-[#252a36] hover:bg-[#2f3544] border border-[#3d4455] text-rose-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>

                <button
                  onClick={() => setAccessControlOpen(true)}
                  className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Manage Roles & Permissions</span>
                </button>
              </div>
            </div>

            {/* Current User Session Overview */}
            <div className="p-4 bg-[#121418] rounded-xl border border-[#2d323f] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#252a36] border border-[#3d4455] text-teal-300 flex items-center justify-center text-xs font-bold">
                  {currentUser.avatar || "U"}
                </div>
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    {currentUser.name}
                    {currentUser.isGoogleAccount && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/40">
                        Google Account
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    {currentUser.email} • Role:{" "}
                    <span className="text-teal-400 font-semibold">
                      {ROLE_LABELS[(currentUser.role as UserRole) || "viewer"]?.title || currentUser.role}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                Active Session
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: WORKSPACE DATA CONTROLS */}
      {activeTab === "integrations" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <ApiCenter />
          <FounderDashboardCard />
        </div>
      )}

      {activeTab === "database" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Local State Controls */}
          <div className="bg-[#181b21] p-6 rounded-2xl border border-[#2d323f] shadow-md space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Landmark className="w-4 h-4 text-teal-400" /> Local Data & Environment Controls
              </h3>
              <p className="text-slate-400 mt-0.5">
                Manage persistent state for workspace: <strong className="text-white">{activeTenant?.name}</strong>
              </p>
            </div>

            <div className="p-4 bg-rose-950/20 rounded-xl border border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-rose-300">Purge Workspace Records</div>
                <p className="text-rose-400/80 text-[11px] mt-0.5">
                  Permanently empties all records in the active workspace ({activeTenant?.name}).
                </p>
              </div>
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to clear all data in "${activeTenant?.name}"? This cannot be undone.`)) {
                    clearAllData();
                  }
                }}
                className="px-3.5 py-1.5 bg-rose-900 hover:bg-rose-800 text-white rounded-lg font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Data</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
