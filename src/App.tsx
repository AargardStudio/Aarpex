import React from "react";
import { CRMProvider, useCRM } from "./context/CRMContext";
import { Sidebar } from "./components/common/Sidebar";
import { Header } from "./components/common/Header";
import { Footer } from "./components/common/Footer";
import { LeadProfileDrawer } from "./components/leads/LeadProfileDrawer";
import { QuickCreateModal } from "./components/modals/QuickCreateModal";
import { UserAccessControlModal } from "./components/auth/UserAccessControlModal";
import { WorkspaceModal } from "./components/modals/WorkspaceModal";
import { AuthPage } from "./components/auth/AuthPage";
import { EmailComposeModal } from "./components/modals/EmailComposeModal";
import { WhatsAppComposeModal } from "./components/modals/WhatsAppComposeModal";
import { FloatingAIChat } from "./components/common/FloatingAIChat";
import { SetPasswordGate } from "./components/auth/SetPasswordGate";
import { UpgradePrompt, UpgradeModal } from "./components/common/UpgradeGate";

import { ViewBoundary } from "./components/common/ViewBoundary";

const DashboardView = React.lazy(() => import("./components/views/DashboardView").then(m => ({ default: m.DashboardView })));
const LeadsView = React.lazy(() => import("./components/views/LeadsView").then(m => ({ default: m.LeadsView })));
const DealsView = React.lazy(() => import("./components/views/DealsView").then(m => ({ default: m.DealsView })));
const PipelinesView = React.lazy(() => import("./components/views/PipelinesView").then(m => ({ default: m.PipelinesView })));
const ActivitiesView = React.lazy(() => import("./components/views/ActivitiesView").then(m => ({ default: m.ActivitiesView })));
const TasksView = React.lazy(() => import("./components/views/TasksView").then(m => ({ default: m.TasksView })));
const InvoicesView = React.lazy(() => import("./components/views/InvoicesView").then(m => ({ default: m.InvoicesView })));
const PaymentsView = React.lazy(() => import("./components/views/PaymentsView").then(m => ({ default: m.PaymentsView })));
const RevenueView = React.lazy(() => import("./components/views/RevenueView").then(m => ({ default: m.RevenueView })));
const StripeView = React.lazy(() => import("./components/views/StripeView").then(m => ({ default: m.StripeView })));
const AiInsightsView = React.lazy(() => import("./components/views/AiInsightsView").then(m => ({ default: m.AiInsightsView })));
const EmailMarketingView = React.lazy(() => import("./components/views/EmailMarketingView").then(m => ({ default: m.EmailMarketingView })));
const ProductsView = React.lazy(() => import("./components/views/ProductsView").then(m => ({ default: m.ProductsView })));
const CeoNotesView = React.lazy(() => import("./components/views/CeoNotesView").then(m => ({ default: m.CeoNotesView })));
const CampaignSequencesView = React.lazy(() => import("./components/views/CampaignSequencesView").then(m => ({ default: m.CampaignSequencesView })));
const InboxView = React.lazy(() => import("./components/views/InboxView").then(m => ({ default: m.InboxView })));
const WhatsAppView = React.lazy(() => import("./components/views/WhatsAppView").then(m => ({ default: m.WhatsAppView })));
const ReportsView = React.lazy(() => import("./components/views/ReportsView").then(m => ({ default: m.ReportsView })));
const SettingsView = React.lazy(() => import("./components/views/SettingsView").then(m => ({ default: m.SettingsView })));
const KnowledgeBaseView = React.lazy(() => import("./components/views/KnowledgeBaseView").then(m => ({ default: m.KnowledgeBaseView })));
const IndustryAgentsView = React.lazy(() => import("./components/views/IndustryAgentsView").then(m => ({ default: m.IndustryAgentsView })));
const AgentApprovalsView = React.lazy(() => import("./components/views/AgentApprovalsView").then(m => ({ default: m.AgentApprovalsView })));
const FileManagerView = React.lazy(() => import("./components/views/FileManagerView").then(m => ({ default: m.FileManagerView })));
const InstructionsView = React.lazy(() => import("./components/views/InstructionsView").then(m => ({ default: m.InstructionsView })));

const CRMMainContent: React.FC = () => {
  const {
    activeNav,
    isAuthPageOpen,
    setAuthPageOpen,
    authPageMode,
    isBootstrapping,
    isEmailComposeOpen,
    setEmailComposeOpen,
    emailComposeProps,
    isWhatsAppComposeOpen,
    setWhatsAppComposeOpen,
    whatsappComposeProps,
    tenants,
    hasIntelligence,
    passwordGate,
  } = useCRM();

  // While the initial Supabase session check is in flight, render nothing
  // rather than flash either the sign-in page or (worse) the app shell
  // before we actually know whether the visitor is authenticated.
  if (isBootstrapping) {
    return (
      <div className="min-h-screen w-full bg-[#0d0f12] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-400 rounded-full animate-spin" />
      </div>
    );
  }

  // Invited teammates and password-reset links must choose a password first.
  if (passwordGate && !isAuthPageOpen) {
    return <SetPasswordGate mode={passwordGate} />;
  }

  if (isAuthPageOpen) {
    return (
      <AuthPage
        defaultMode={authPageMode}
        onSuccess={() => setAuthPageOpen(false)}
      />
    );
  }

  // Signed in, but this account has no real (database-backed) workspace
  // yet. Previously this fell through to the full app shell, which looked
  // and behaved exactly like a normal, working workspace -- it was
  // actually a local-only placeholder ("Workspace") that never synced to
  // Supabase, so anything entered here quietly lived only in this one
  // browser and could vanish on the next sign-in. Block the whole app
  // behind a mandatory "create your workspace" screen instead: no
  // dashboard, sidebar, or any other view is reachable until a real tenant
  // exists. CRMContext's session-bootstrap effect already forces
  // isCreateTenantModalOpen open the moment it confirms zero tenants; this
  // is what keeps it open and un-dismissible instead of letting it be
  // closed into the old fake-workspace state.
  if (tenants.length === 0) {
    return (
      <div className="min-h-screen w-full bg-[#0d0f12] flex items-center justify-center p-4">
        <WorkspaceModal mandatory />
      </div>
    );
  }

  const renderActiveView = () => {
    const key = (activeNav || "").toLowerCase().replace(/[\s-_]+/g, "");
    switch (key) {
      case "dashboard":
        return <DashboardView />;
      case "docs":
      case "instructions":
        return <InstructionsView />;
      case "leads":
        return <LeadsView />;
      case "deals":
        return <DealsView />;
      case "pipelines":
        return <PipelinesView />;
      case "activities":
        return <ActivitiesView />;
      case "tasks":
        return <TasksView />;
      case "invoices":
        return <InvoicesView />;
      case "payments":
        return <PaymentsView />;
      case "revenue":
        return <RevenueView />;
      case "stripe":
        return <StripeView />;
      case "aiinsights":
        return hasIntelligence ? <AiInsightsView /> : <UpgradePrompt feature="AI Insights" />;
      case "emailmarketing":
        return <EmailMarketingView />;
      case "products":
        return <ProductsView />;
      case "ceonotes":
        return <CeoNotesView />;
      case "knowledgebase":
        return <KnowledgeBaseView />;
      case "industryagents":
        return hasIntelligence ? <IndustryAgentsView /> : <UpgradePrompt feature="Industry Agents" />;
      case "agentapprovals":
        return hasIntelligence ? <AgentApprovalsView /> : <UpgradePrompt feature="Agent Approvals" />;
      case "filemanager":
        return <FileManagerView />;
      case "campaigns":
        return <CampaignSequencesView />;
      case "inbox":
        return <InboxView />;
      case "whatsapp":
        return <WhatsAppView />;
      case "reports":
        return <ReportsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-[#0f1115] font-sans text-slate-100 antialiased">
      {/* Structural Navigation Sidebar */}
      <Sidebar />

      {/* Main Workspace Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[#0f1115]">
        {/* Global Action Header & AI Search */}
        <Header />

        {/* Scrollable View Canvas */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 bg-[#0f1115] custom-scrollbar flex flex-col justify-between">
          <div className="mx-auto max-w-7xl w-full flex-1">
            <ViewBoundary key={activeNav}>
              <React.Suspense fallback={<p role="status" className="p-4 text-slate-400">Loading {activeNav}...</p>}>
                {renderActiveView()}
              </React.Suspense>
            </ViewBoundary>
          </div>
          <div className="mx-auto max-w-7xl w-full">
            <Footer />
          </div>
        </main>
      </div>

      {/* Lead Profile Drawer -- full record info, AI analyzer inline, and
          Email/WhatsApp acquisition actions in one place. */}
      <LeadProfileDrawer />

      {/* Global Quick Record Creation Modal */}
      <QuickCreateModal />

      {/* Controlled User Access & RBAC Modal */}
      <UserAccessControlModal />

      {/* Multi-Tenant Workspace Creation Modal */}
      <WorkspaceModal />

      {/* Global Multiple Mail Attachment Composer Modal */}
      <EmailComposeModal
        isOpen={isEmailComposeOpen}
        onClose={() => setEmailComposeOpen(false)}
        initialTo={emailComposeProps.to}
        initialSubject={emailComposeProps.subject}
        initialBody={emailComposeProps.body}
        initialAttachments={emailComposeProps.attachments}
        dealId={emailComposeProps.dealId}
        leadId={emailComposeProps.leadId}
      />

      {/* Global WhatsApp Send Composer Modal */}
      <WhatsAppComposeModal
        isOpen={isWhatsAppComposeOpen}
        onClose={() => setWhatsAppComposeOpen(false)}
        initialTo={whatsappComposeProps.to}
        initialBody={whatsappComposeProps.body}
        leadId={whatsappComposeProps.leadId}
      />

      {/* Floating AI Chat -- available on every signed-in screen */}
      {hasIntelligence && <FloatingAIChat />}
      <UpgradeModal />
    </div>
  );
};

export default function App() {
  return (
    <CRMProvider>
      <CRMMainContent />
    </CRMProvider>
  );
}
