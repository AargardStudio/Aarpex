// Marketed release notes for the Dashboard's "What's New in AarPex" panel.
//
// This is the customer-facing, punchy version of CHANGELOG.md -- write
// for someone deciding whether AarPex is worth their attention, not for
// a developer skimming a diff. Keep the newest release first.
//
// Per CLAUDE.md's versioning convention: every time a change is made and
// published, add (or extend) an entry here alongside the CHANGELOG.md
// entry and the VERSION/package.json bump, in the same commit.

export interface ReleaseHighlight {
  title: string;
  description: string;
}

export interface ReleaseNote {
  version: string;
  date: string; // YYYY-MM-DD
  headline: string;
  tagline: string;
  highlights: ReleaseHighlight[];
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "2.21.5",
    date: "2026-12-23",
    headline: "Server startup fix",
    tagline: "Mail processing loads when needed.",
    highlights: [
      { title: "API reliability", description: "Resolved a server startup problem introduced with the mail parser update." },
    ],
  },
  {
    version: "2.21.4",
    date: "2026-12-23",
    headline: "Workspace billing and mailbox protection",
    tagline: "Invoices use the Stripe account connected to your workspace.",
    highlights: [
      { title: "Secure saved keys", description: "Administrators can save existing Stripe keys and mailbox passwords again to encrypt them." },
      { title: "Subscription checks", description: "AarPex checks the workspace and plan with Stripe before confirming an upgrade." },
    ],
  },
  {
    version: "2.21.3",
    date: "2026-12-22",
    headline: "Smaller initial download and stronger billing checks",
    tagline: "AarPex loads each workspace page as you open it.",
    highlights: [
      { title: "Page recovery", description: "If a page fails to load, you can still navigate to another page or reload the app." },
      { title: "Billing access", description: "Opening the billing portal requires a workspace administrator signed in with the billing email." },
    ],
  },
  {
    version: "2.21.2",
    date: "2026-12-05",
    headline: "Safer data saving for large workspaces",
    tagline: "Leads can no longer be dropped by a partial load or a stale tab.",
    highlights: [
      { title: "Large lists load fully", description: "Workspaces with more than 1,000 leads, deals or other records now load every record." },
      { title: "Stale tabs can't delete new data", description: "A browser only removes records it has actually seen, so imports and changes made elsewhere are safe." },
      { title: "Deletion safety net", description: "Deleted leads, deals, campaigns and groups are kept in an audit trail so they can be restored." },
    ],
  },
  {
    version: "2.21.1",
    date: "2026-11-25",
    headline: "Control AarPex from the Founder's Dashboard",
    tagline: "Campaigns, lead import and export now work over the Dashboard connection.",
    highlights: [
      { title: "One connection, full control", description: "The Dashboard can list, draft, pause, resume and archive campaigns and import or export leads using the connection you already set up." },
      { title: "MCP over the Dashboard key", description: "Point the Dashboard's MCP connectors at the AarPex MCP address and use the same connection key." },
    ],
  },
  {
    version: "2.21.0",
    date: "2026-11-25",
    headline: "Connect AarPex to your own tools and to Claude",
    tagline: "A campaigns API, bulk lead import and export, and an MCP connector.",
    highlights: [
      { title: "MCP connector", description: "Add AarPex to Claude or any MCP client with one URL and a workspace API key. Search leads, review campaigns and import data in plain language." },
      { title: "Campaigns API", description: "Create draft campaigns, pause, resume and archive them, and read per-step results. Sending stays in AarPex." },
      { title: "Bulk import and export", description: "Import up to 1,000 leads per call from JSON or CSV with a dry-run preview and duplicate checks, and export with filters as JSON or CSV." },
    ],
  },
  {
    version: "2.20.2",
    date: "2026-11-25",
    headline: "More reliable campaign sending",
    tagline: "Paced sending, automatic retries and no more duplicate emails.",
    highlights: [
      { title: "Paced sending", description: "Emails go out a few at a time, so Google and other mail servers stop rejecting part of a big campaign." },
      { title: "Automatic retries", description: "Temporary server errors are retried after a short wait before being marked failed." },
      { title: "No duplicates", description: "Each address is emailed once per step, and mailto: prefixes in scraped addresses are cleaned." },
    ],
  },
  {
    version: "2.20.1",
    date: "2026-11-23",
    headline: "Send now and Retry failed on the Campaigns page",
    tagline: "Catch up on a missed batch with one click.",
    highlights: [
      { title: "Send now", description: "Send any due or upcoming step to everyone still waiting for it, right from the campaign's sequence." },
      { title: "Retry failed", description: "Re-send only the emails that failed, without touching the ones that were delivered." },
    ],
  },
  {
    version: "2.20.0",
    date: "2026-11-23",
    headline: "Follow-ups can send themselves when you sign in",
    tagline: "Turn on one option per campaign and overdue follow-ups go out the next time someone signs in.",
    highlights: [
      { title: "Send on sign-in", description: "Due follow-ups that were missed while nobody was signed in are sent automatically at the next sign-in. People who replied are skipped." },
      { title: "AarPex branding", description: "Emails and invoice text now say AarPex instead of Apex." },
    ],
  },
  {
    version: "2.19.1",
    date: "2026-11-14",
    headline: "Microsoft sign-in set up from inside AarPex",
    tagline: "The platform owner configures the Microsoft app in Settings; no server changes needed.",
    highlights: [
      { title: "In-app setup", description: "Microsoft app credentials are saved encrypted from Settings, so workspaces can use Sign in with Microsoft right away." },
    ],
  },
  {
    version: "2.19.0",
    date: "2026-11-14",
    headline: "Sign in with Microsoft for Microsoft 365 mailboxes",
    tagline: "Connect an Outlook / Microsoft 365 mailbox with one click, no password needed.",
    highlights: [
      { title: "One-click connect", description: "Pick Microsoft 365 in Webmail settings and sign in with Microsoft. Works even when your organisation blocks password sign-in." },
      { title: "Secure by design", description: "No mailbox password is stored. Access is kept as an encrypted token on the server and can be disconnected any time." },
    ],
  },
  {
    version: "2.18.9",
    date: "2026-11-05",
    headline: "Google site verification",
    tagline: "Added the Google Search Console verification tag.",
    highlights: [
      { title: "Site verification", description: "The verification meta tag is now in the app's page head." },
    ],
  },
  {
    version: "2.18.8",
    date: "2026-11-04",
    headline: "Campaigns now save reliably",
    tagline: "Fixed campaigns disappearing after you log out and back in.",
    highlights: [
      { title: "Campaign persistence", description: "Campaigns are now stored correctly and are still there after re-login." },
    ],
  },
  {
    version: "2.18.7",
    date: "2026-11-04",
    headline: "Campaigns page with full follow-up sequences",
    tagline: "See every campaign in one place and open any of them to view its emails and follow-ups.",
    highlights: [
      { title: "All campaigns", description: "A new Campaigns page lists every campaign with status, recipients and sending progress." },
      { title: "Sequence timeline", description: "Click a campaign to see the initial email and each follow-up, when it is due, and who it was sent to." },
    ],
  },
  {
    version: "2.18.6",
    date: "2026-11-04",
    headline: "Personalisation tags insert at your cursor",
    tagline: "First name, company and job title buttons now drop in exactly where you are typing.",
    highlights: [
      { title: "Insert at cursor", description: "The tag buttons in the email editor insert where your cursor is, so you can see them appear." },
    ],
  },
  {
    version: "2.18.5",
    date: "2026-11-04",
    headline: "Deletes now stick",
    tagline: "Removing the last item in a list is saved, and local cache problems can't block saving.",
    highlights: [
      { title: "Deleted means deleted", description: "A removed Industry Agent (or any last remaining item) no longer reappears after refreshing." },
    ],
  },
  {
    version: "2.18.4",
    date: "2026-11-04",
    headline: "Sent items and faster campaign writing",
    tagline: "See every campaign email you sent, edit drafts with built-in tools, and no more endless loading.",
    highlights: [
      { title: "Inbox Sent tab", description: "Every campaign email appears in Sent with its delivery status and full text." },
      { title: "Email tools", description: "Edit, add blocks, or rewrite with AI right on the review screen." },
      { title: "Reliable AI writing", description: "Campaign writing now always finishes, with a ready template if the AI is slow." },
    ],
  },
  {
    version: "2.18.3",
    date: "2026-11-04",
    headline: "Review your campaign before it goes out",
    tagline: "A final step shows your email draft as recipients will see it.",
    highlights: [
      { title: "Review & Deploy", description: "See the full email draft, recipients and schedule, then save it as a draft or deploy." },
    ],
  },
  {
    version: "2.18.2",
    date: "2026-10-31",
    headline: "Founder's Dashboard API polish",
    tagline: "Clearer errors and alert messages for the Dashboard connection.",
    highlights: [
      { title: "Clearer API errors", description: "Wrong Dashboard API paths now return a helpful message with the correct address." },
    ],
  },
  {
    version: "2.18.1",
    date: "2026-10-29",
    headline: "WhatsApp coming soon",
    tagline: "One-click WhatsApp arrives once Meta approves AarPex as a partner.",
    highlights: [
      { title: "WhatsApp paused", description: "WhatsApp is marked Coming soon while we finish Meta's partner approval. Email and everything else work as normal." },
    ],
  },
  {
    version: "2.18.0",
    date: "2026-10-27",
    headline: "API & Integrations Center",
    tagline: "Connect your website, automations and AI tools with secure, limited API keys.",
    highlights: [
      { title: "Generate API keys", description: "Create named keys, choose exactly what each can do, set an expiry, and revoke any time." },
      { title: "Public API", description: "Work with leads, deals, pipelines, tasks and activities from your own systems." },
    ],
  },
  {
    version: "2.17.4",
    date: "2026-10-26",
    headline: "A proper invitation email",
    tagline: "Invitations are branded AarPex and name the person and company inviting you.",
    highlights: [
      { title: "Personal invitations", description: "The email greets the invitee by name and says who invited them, to which company, and in what role." },
    ],
  },
  {
    version: "2.17.3",
    date: "2026-10-26",
    headline: "Passwords for invited teammates",
    tagline: "New teammates choose a password the first time they sign in.",
    highlights: [
      { title: "Set your password first", description: "Invited teammates must choose a password before they can use AarPex, so they can sign in normally from then on." },
      { title: "Working password reset", description: "Forgot-password links now lead to a proper set-new-password screen." },
    ],
  },
  {
    version: "2.17.2",
    date: "2026-10-26",
    headline: "Team invitations that really work",
    tagline: "Invite a teammate by email and they get access to your workspace.",
    highlights: [
      { title: "Real email invites", description: "Send an invitation, they get a sign-in link, and they join your workspace with the role you chose." },
      { title: "Roles that stick", description: "Role changes and custom permissions are saved for everyone, and each person sees only what their role allows." },
      { title: "Safer by design", description: "Only admins can manage the team, seat limits are enforced, and a workspace always keeps one admin." },
    ],
  },
  {
    version: "2.17.0",
    date: "2026-10-19",
    headline: "Connect WhatsApp in one click",
    tagline: "Log in with Facebook, verify your number, done. No tokens to copy.",
    highlights: [
      { title: "Connect with Facebook", description: "Settings -> WhatsApp now has a one-click sign-up powered by Meta's official Embedded Signup." },
      { title: "Replies just work", description: "AarPex subscribes to your WhatsApp account's messages automatically, so replies land in your inbox." },
      { title: "Manual setup still there", description: "Prefer your own system-user token? It's one click away under Advanced." },
    ],
  },
  {
    version: "2.16.0",
    date: "2026-10-13",
    headline: "Growth and Pro: two clear tiers",
    tagline: "Growth ($29) is the complete CRM. Pro ($99) adds the full Intelligence suite.",
    highlights: [
      { title: "Intelligence = Pro", description: "Industry Agents, Agent Approvals, the AI Copilot, AI Insights, smart search, briefings and AI writing are included with Pro." },
      { title: "Upgrade in two clicks", description: "Locked screens explain what Pro adds and take you straight to secure Stripe checkout; Pro unlocks when you return." },
      { title: "Growth keeps everything else", description: "Leads, deals, pipelines, invoicing, email campaigns, WhatsApp messaging and groups stay fully available." },
    ],
  },
  {
    version: "2.15.2",
    date: "2026-10-11",
    headline: "Founder's Dashboard connects from the browser",
    tagline: "Fixes the connection error when linking AarPex from the Dashboard.",
    highlights: [
      { title: "Browser access allowed", description: "The integration API now accepts requests from the Founder's Dashboard, so Connect Aarpex completes." },
    ],
  },
  {
    version: "2.15.1",
    date: "2026-10-10",
    headline: "Group picking in campaigns just works",
    tagline: "Add or remove a whole group from a campaign audience with one click.",
    highlights: [
      { title: "Toggle groups", description: "Click a group chip to add its leads, click again to remove them. Selected groups light up." },
      { title: "Clear email counts", description: "Chips show how many leads have an email, and explain when a group has none." },
    ],
  },
  {
    version: "2.15.0",
    date: "2026-10-09",
    headline: "Connect AarPex to the Aargard Founder's Dashboard",
    tagline: "One secure key lets your command center see and manage this workspace -- and you stay in control.",
    highlights: [
      { title: "Settings -> Integrations", description: "Create a one-time setup token, see connection status, rotate the key or disconnect instantly." },
      { title: "Full visibility and control", description: "The Dashboard can read deals, leads, tasks, activities and pipelines, and edit, move, assign, complete or delete them. Deletes always need explicit confirmation." },
      { title: "Live events and an audit trail", description: "Signed webhooks announce new leads, deals and wins, and every change the Dashboard makes is logged with who and when." },
    ],
  },
  {
    version: "2.14.0",
    date: "2026-10-09",
    headline: "Groups: organize leads, deploy agents by group",
    tagline: "Put leads and businesses into named groups, then point an Industry Agent at a whole group.",
    highlights: [
      { title: "Lead groups", description: "Create groups, add leads in bulk from the Leads page, put imports straight into a group, and filter by group." },
      { title: "Deploy agents to groups", description: "An Industry Agent can now work every lead in the groups you choose -- or only those groups -- regardless of industry. Approvals still apply to every draft." },
      { title: "Campaigns by group", description: "Add a whole group to a campaign's audience in one click." },
    ],
  },
  {
    version: "2.13.0",
    date: "2026-10-08",
    headline: "More control over every campaign email",
    tagline: "Tone, length, language, call-to-action, signature -- plus a rebuilt Docs page and a smoother sign-up.",
    highlights: [
      { title: "Campaign style options", description: "Choose tone of voice, email length, language, call-to-action and link, subject-line style, goal, signature, P.S. and emoji before the AI writes your sequence." },
      { title: "Smarter email editor", description: "Edit each email's technique and timing, add, duplicate or delete follow-ups, preview as a recipient, send yourself a test, and improve any email with one-click AI rewrites." },
      { title: "Skip weekends", description: "Follow-ups that would land on a Saturday or Sunday move to Monday." },
      { title: "Docs & Guides", description: "A searchable docs page with setup guides for sign-up, your mailbox, campaigns, WhatsApp and admin settings, plus troubleshooting." },
      { title: "Easier sign-up", description: "The confirmation link returns to AarPex, your workspace details are remembered, and you can resend the confirmation email." },
    ],
  },
  {
    version: "2.11.0",
    date: "2026-10-04",
    headline: "WhatsApp, run by your Industry Agents",
    tagline: "The same leads, the same agents, a new channel: a full WhatsApp inbox with agent-drafted replies.",
    highlights: [
      { title: "A real WhatsApp inbox", description: "Chats, unread counts, sent / delivered / read ticks and a sent folder, all in one place, with replies from your leads arriving automatically." },
      { title: "Agents work WhatsApp like email", description: "Turn WhatsApp on per industry agent. It drafts replies to inbound messages and follow-ups on schedule, using your approved template for first contact." },
      { title: "Still your call", description: "Every WhatsApp message an agent writes waits in Agent Approvals. Take Charge of any lead and the AI steps back." },
    ],
  },
  {
    version: "2.10.0",
    date: "2026-10-03",
    headline: "Reply to your leads in one click",
    tagline: "AarPex reads what a lead wrote and drafts the answer in the tone you choose.",
    highlights: [
      { title: "Draft from their actual email", description: "Pulls the lead's latest reply from your inbox and writes a response to exactly what they said." },
      { title: "Seven reply styles", description: "Short, warm, handle an objection, answer pricing, book a call, or leave the door open. Add your own instruction too." },
      { title: "You stay in control", description: "Edit the draft, then send it to Agent Approvals. Nothing goes out without your approval." },
    ],
  },
  {
    version: "2.9.0",
    date: "2026-10-02",
    headline: "Edit any lead, right where you read it",
    tagline: "Fix a detail the moment you spot it, with no hunting for the right form.",
    highlights: [
      { title: "Edit details button", description: "Update contact, business and pipeline fields straight from the Overview and 360° Profile tabs, including status, industry, salesperson and follow-up dates." },
      { title: "Phone-friendly form", description: "The editor opens as a bottom sheet on mobile and a centred window on larger screens." },
    ],
  },
  {
    version: "2.8.0",
    date: "2026-10-01",
    headline: "Know Every Lead's Business Before You Write a Word",
    tagline: "The Aargard Business Intelligence Construct now audits each lead's website, and you decide what it looks for.",
    highlights: [
      {
        title: "ABIC business audit",
        description: "Reads a lead's own website, verifies what they actually sell, then scores the business and ranks the lead A to D, with the best way to sell to them. Anything it can't see is marked Unknown, never guessed.",
      },
      {
        title: "Customize what it checks",
        description: "Ask your own questions (\"Do they sell honey?\") and set a focus per industry. Answers come strictly from the website: Yes, No or Unclear, with the evidence.",
      },
      {
        title: "Emails built on the audit",
        description: "Agents automatically audit new leads and write follow-ups around each lead's primary sales angle. Nothing is sent without your approval.",
      },
    ],
  },
  {
    version: "2.7.0",
    date: "2026-10-01",
    headline: "Agents That Learn From Every Reply",
    tagline: "Every reply teaches the agent about that lead, and you can take the wheel whenever you want.",
    highlights: [
      {
        title: "Learns from every reply",
        description: "When a prospect writes back, the agent reads it and adds what it learned (needs, objections, timing) to that lead's own knowledge. Visible, editable, never shared across leads.",
      },
      {
        title: "Replies that answer what they said",
        description: "The agent drafts a response to what the prospect actually wrote, using everything it knows about them. It waits in Agent Approvals for one click. Nothing is sent without you.",
      },
      {
        title: "Take Charge",
        description: "Silence the AI for one lead, or every lead under an agent. You get a task and a notification when they reply, and you talk to them yourself. Hand control back any time.",
      },
    ],
  },
  {
    version: "2.6.0",
    date: "2026-09-30",
    headline: "Take Control of Your Agents, Instantly",
    tagline: "Four one-click controls on every agent, and a Sent Items view that finally feels like an inbox.",
    highlights: [
      {
        title: "Send now, follow up now",
        description: "Send an agent's waiting emails immediately, or have it draft fresh follow-ups on the spot instead of waiting for its schedule.",
      },
      {
        title: "Steer the next email",
        description: "Add pricing, or have the agent raise more problems relevant to the business, in the very next email it writes.",
      },
      {
        title: "Sent Items, inbox-style",
        description: "Browse everything your agents have sent in a familiar mail layout, with the full email one click away and filters by agent.",
      },
    ],
  },
  {
    version: "2.5.0",
    date: "2026-09-29",
    headline: "Agents Now Work Even When You've Closed the Tab",
    tagline: "A real server-side scheduler checks for due follow-ups once a day, on top of the existing live browser scan.",
    highlights: [
      {
        title: "Server-side daily scan",
        description: "Industry Agents get checked for due follow-ups on a schedule that runs on our servers -- no browser tab required.",
      },
      {
        title: "Same rules, same approval step",
        description: "Drafts land in Agent Approvals exactly like before; nothing sends without your review.",
      },
    ],
  },
  {
    version: "2.4.0",
    date: "2026-09-29",
    headline: "Give Your Agents a Personality",
    tagline: "Instant follow-ups, plus a nature and a Myers-Briggs type for every Industry Agent.",
    highlights: [
      {
        title: "Send Instant Follow-up",
        description: "Draft a follow-up for one lead right now, without waiting for the agent's usual cadence -- still goes through your approval.",
      },
      {
        title: "Agent nature",
        description: "Set an agent to Aggressive, Emotional, or Problem Solver to shape how it argues its case.",
      },
      {
        title: "Myers-Briggs personality",
        description: "Assign any of the 16 MBTI types and its drafts write in that style.",
      },
    ],
  },
  {
    version: "2.3.0",
    date: "2026-09-29",
    headline: "See Every Email Your Agents Have Sent",
    tagline: "A new Sent Items log in Industry Agents, filterable by industry and by agent.",
    highlights: [
      {
        title: "Sent Items tab",
        description: "Every follow-up, reply, and negotiation offer your Industry Agents have actually sent, in one browsable list.",
      },
      {
        title: "Filter by Industry or Agent",
        description: "Narrow down to one industry, one specific agent, or search by subject and recipient.",
      },
      {
        title: "Jump straight to the lead",
        description: "Click through from any sent email to that lead's full profile.",
      },
    ],
  },
  {
    version: "2.2.0",
    date: "2026-09-28",
    headline: "Full Lead Editing, a 360° Profile, and Smarter Agents",
    tagline: "Edit any lead in place, see everything connected to it on one screen, and take direct control of your Industry Agents.",
    highlights: [
      {
        title: "Edit any lead's details",
        description: "Name, company, contact info, priority, value, notes, tags, and social links -- all editable right from the lead's profile with one click.",
      },
      {
        title: "360° Customer Profile",
        description: "One tab rolling up a lead's deal, invoices, tasks, activity history, matching Industry Agent, and Knowledge Base entries.",
      },
      {
        title: "Pick an industry from a dropdown",
        description: "Industry Agents now use a proper dropdown of your existing industries, with an option to type a new one.",
      },
      {
        title: "Custom instructions for your agents",
        description: "Give any Industry Agent free-text guidance that gets folded into every AI draft it writes, on top of tone and talking points.",
      },
      {
        title: "Run an agent on demand",
        description: "Don't wait for the next automatic cycle -- click \"Run Now\" on any agent, or \"Check All Agents Now\" to run them all immediately.",
      },
    ],
  },
  {
    version: "2.1.0",
    date: "2026-09-28",
    headline: "Bulk Actions Everywhere",
    tagline: "Select multiple items on Leads, Industry Agents, Agent Approvals, and Knowledge Base to act on them all at once.",
    highlights: [
      {
        title: "Bulk delete and status changes on Leads",
        description: "Select any number of leads in either the kanban or table view to delete them or move them to a new status in one go.",
      },
      {
        title: "Bulk activate, pause, and delete on Industry Agents",
        description: "Manage several agents at once instead of clicking through them one by one.",
      },
      {
        title: "Bulk approve and reject in Agent Approvals",
        description: "Clear out your pending queue faster -- approving a batch sends each one exactly as it would if you approved it individually.",
      },
      {
        title: "Bulk delete and re-category in Knowledge Base",
        description: "Clean up or reorganize entries in one pass instead of one at a time.",
      },
    ],
  },
  {
    version: "2.0.1",
    date: "2026-09-28",
    headline: "Cleaner Lead & Deal Cards",
    tagline: "Fixed overlapping buttons and a stray light scrollbar on the Leads and Deals boards.",
    highlights: [
      {
        title: "No more button overlap",
        description: "The Convert button and status dropdown on lead/deal cards now wrap cleanly instead of colliding at the card's edge.",
      },
      {
        title: "Scrollbar matches the rest of the app",
        description: "A stray light native scrollbar under lead/deal cards is gone -- both boards now use the same dark scrollbar as everywhere else.",
      },
    ],
  },
  {
    version: "2.0.0",
    date: "2026-09-28",
    headline: "Companies & Contacts Are Being Rebuilt",
    tagline: "We've removed Companies and Contacts to rebuild both properly. Your data is safely backed up, and everything else in AarPex keeps working.",
    highlights: [
      {
        title: "Companies and Contacts are temporarily gone",
        description: "Both pages, and every place that linked to them, have been removed while we rebuild this part of AarPex on a proper foundation. All 1,284 companies and 976 contacts were fully backed up before removal.",
      },
      {
        title: "Everything else keeps working, unlinked",
        description: "Deals, Invoices, Tasks, Activities, Industry Agents, and the AI Copilot all keep working -- they just no longer point at a Company or Contact record.",
      },
    ],
  },
  {
    version: "1.33.0",
    date: "2026-09-28",
    headline: "A Cleaner Header",
    tagline: "Three buttons removed from the top bar to keep it focused on what you actually use day to day.",
    highlights: [
      {
        title: "Access & Roles and Billing moved out of the way",
        description: "Both were occasional actions taking up permanent space. They live in Settings now -- Billing also stays on the Settings & Billing link in the footer.",
      },
      {
        title: "No more stray Sign In button",
        description: "A Sign In / Up button was showing even while you were already signed in, right next to your own name and Sign Out. It's gone.",
      },
    ],
  },
  {
    version: "1.32.5",
    date: "2026-09-28",
    headline: "Every Record Saves Now",
    tagline: "Some records carried an ID format the database wouldn't accept, so they were dropped while the rest of the batch saved -- which looked like everything had worked.",
    highlights: [
      {
        title: "No more silently dropped records",
        description: "Products, files, agents and queued agent actions created through certain paths could never reach the server. They save correctly now.",
      },
      {
        title: "Nothing was re-keyed",
        description: "Existing records kept their exact IDs and every link between them stayed intact -- this widened what the database accepts rather than changing your data.",
      },
    ],
  },
  {
    version: "1.32.4",
    date: "2026-09-28",
    headline: "Approve & Send Now Tells You The Truth",
    tagline: "Approved messages could be marked sent when nothing actually left the building -- and a bad recipient address was being blamed on your mailbox connection.",
    highlights: [
      {
        title: "No more phantom sends",
        description: "If a workspace has no SMTP password saved, messages were only ever simulated -- but were still logged as delivered. They now stay in the queue with a clear explanation instead.",
      },
      {
        title: "Bad addresses are named",
        description: "Recipient addresses imported from spreadsheets often carry hidden trailing line breaks, or aren't addresses at all. These are now cleaned automatically, and anything genuinely unusable is reported by name rather than as a mailbox error.",
      },
      {
        title: "Only real deliveries count",
        description: "A send is reported successful only if the mail server actually accepted a recipient -- not merely because the connection worked.",
      },
    ],
  },
  {
    version: "1.32.3",
    date: "2026-09-28",
    headline: "Saving Is Fully Fixed",
    tagline: "The last piece: records were being saved in batches, and any record missing a field another record in the same batch had was being rejected -- taking the whole batch down with it.",
    highlights: [
      {
        title: "Batches no longer cancel each other out",
        description: "Saving several records at once could fail entirely if they didn't all have exactly the same fields filled in. Each record is now saved on its own terms.",
      },
      {
        title: "Agents and Knowledge Base stick",
        description: "Industry Agents, their exclusions, and AI-written Knowledge Base entries all persist correctly now, including when created together by a running agent.",
      },
    ],
  },
  {
    version: "1.32.2",
    date: "2026-09-27",
    headline: "Industry Agents & Agent Approvals Now Actually Save",
    tagline: "A database audit found eleven columns the app was writing that had never been created -- which silently blocked saving for entire features, even though everything looked right on screen.",
    highlights: [
      {
        title: "Agents stop disappearing",
        description: "Industry Agents could not be saved to the server at all, so any agent beyond the first vanished on reload. The missing columns behind that are now in place.",
      },
      {
        title: "Approvals queue persists",
        description: "Actions drafted by a running agent were being rejected by the database and never stored. They now save correctly, including for bulk-imported leads.",
      },
      {
        title: "Audited end to end",
        description: "Every synced table was checked field by field against the live database, so the same class of silent save failure is now accounted for rather than discovered one feature at a time.",
      },
    ],
  },
  {
    version: "1.32.1",
    date: "2026-09-27",
    headline: "Fixed: Custom Industries Not Matching Their Agent",
    tagline: "Typing a custom Industry by hand could silently pick up an invisible character your eyes could never catch -- now cleaned up automatically, both when it's typed and when it's matched.",
    highlights: [
      {
        title: "Root cause found",
        description: "A hand-typed Industry value (on an Industry Agent, a Lead, or a Company) could carry an invisible character that looked identical on screen but never matched -- values picked from a suggestion chip or dropdown were never affected.",
      },
      {
        title: "Fixed at the source",
        description: "Industry text is now cleaned the moment it's saved, everywhere it's typed by hand, on top of the existing matching safeguards -- so this can't quietly happen again.",
      },
    ],
  },
  {
    version: "1.32.0",
    date: "2026-09-27",
    headline: "Industry Agents Now Actually Use Your Chosen AI Provider",
    tagline: "Pick OpenAI or Gemini per agent and it's genuinely used for that agent's drafts -- powered by AarPex's own shared AI infrastructure, nothing for you to configure.",
    highlights: [
      {
        title: "No key to set up",
        description: "AI provider keys are managed by AarPex, not per-workspace -- just pick a provider and model on each Industry Agent and it's ready to go.",
      },
      {
        title: "Provider choice is now real",
        description: "An agent set to OpenAI actually drafts through OpenAI now, instead of always using the shared Gemini integration regardless of what was selected.",
      },
    ],
  },
  {
    version: "1.31.0",
    date: "2026-09-27",
    headline: "Industry Playbooks Is Now Industry Agents",
    tagline: "Same feature you already set up, renamed and rebuilt to pick its own AI provider and model -- your existing data carries over automatically, nothing to redo.",
    highlights: [
      {
        title: "Bring your own AI key",
        description: "Each workspace can now save its own OpenAI and/or Gemini API key in Settings, and every Industry Agent picks which provider and model it uses -- instead of always sharing AarPex's platform key.",
      },
      {
        title: "Your existing Playbooks still work",
        description: "Nothing to redo: your existing Industry Playbook data -- matching businesses, exclusions, monitoring status, everything -- carries over automatically under its new name.",
      },
      {
        title: "New scan frequency and negotiation conditions fields",
        description: "Set how often an agent checks for due work (15-minute minimum) and its negotiation conditions (renamed from \"negotiation guidance\") right in its own settings.",
      },
    ],
  },
  {
    version: "1.30.1",
    date: "2026-09-26",
    headline: "Fixed: The Industry Picker Couldn't Find Your Industry",
    tagline: "The \"pick an existing industry\" list now actually searches what you type, instead of only ever showing your biggest industries.",
    highlights: [
      {
        title: "Type to search, not just browse the top 12",
        description: "If you have hundreds of records under one industry (common after a bulk import), a smaller one you're looking for could be pushed out of view entirely. Typing now filters the list to matching values instead of only showing the highest-count ones.",
      },
    ],
  },
  {
    version: "1.30.0",
    date: "2026-09-26",
    headline: "Understand Your Playbooks at a Glance",
    tagline: "Industry Playbooks now explain themselves: who they reach, what they'll do, whether they're actually running right now, and what's waiting for your approval -- no Instructions page required.",
    highlights: [
      {
        title: "Who will this Playbook reach?",
        description: "See the matching business count -- and how it breaks down between Leads and Companies -- before you ever activate a Playbook.",
      },
      {
        title: "Honest monitoring status",
        description: "Every Playbook now shows whether it's checking right now, when it last actually checked, and a clear \"browser monitoring\" label -- it never claims to be always-on when it isn't.",
      },
      {
        title: "Approvals and activity, right in the Playbook",
        description: "See this Playbook's own pending approvals and recent agent activity without leaving it, plus a one-click jump to Agent Approvals.",
      },
      {
        title: "Pause with confidence",
        description: "Pausing a Playbook now asks for confirmation and explains exactly what happens -- and a one-click Pause/Resume button lives right on the Playbook card.",
      },
    ],
  },
  {
    version: "1.29.0",
    date: "2026-09-26",
    headline: "Pick Your Playbook's Industry -- Don't Retype It",
    tagline: "Industry Playbooks now let you click an industry that's already on your real records instead of retyping it, plus one-click \"did you mean\" fixes when nothing matches.",
    highlights: [
      {
        title: "Click, don't retype",
        description: "The Industry field now shows every distinct industry actually used on your Leads and Companies as clickable chips -- pick one and it's guaranteed to match exactly, since it's the same stored value.",
      },
      {
        title: "\"Did you mean\" suggestions",
        description: "If what you typed doesn't match anything yet, AarPex now checks for close existing values (a stray character or different wording) and lets you fix it in one click.",
      },
    ],
  },
  {
    version: "1.28.1",
    date: "2026-09-26",
    headline: "Fixed: Businesses Not Matching Their Industry Playbook",
    tagline: "A business could have the exact right Industry text and still be invisible to its Playbook, because of an invisible extra space you couldn't see on screen. That's fixed.",
    highlights: [
      {
        title: "Invisible whitespace no longer breaks matching",
        description: "A double space or stray extra space in an Industry value looked identical to the naked eye but could silently keep a Lead or Company out of its Playbook's Matching Businesses list and out of the AI agent's scan. Industry comparisons everywhere in AarPex now ignore this kind of extra whitespace, so businesses with a matching Industry always show up.",
      },
    ],
  },
  {
    version: "1.28.0",
    date: "2026-09-26",
    headline: "See Exactly Who Your Playbook Agent Is Working",
    tagline: "Industry is now editable any time, and every Playbook shows the exact list of matching businesses it's about to work -- with a checkbox to leave any of them out.",
    highlights: [
      {
        title: "Edit Industry any time",
        description: "Leads and Companies now have an editable Industry field in their profile (pencil icon) -- no more needing a spreadsheet import to move an existing business into a playbook's industry.",
      },
      {
        title: "Matching Businesses list",
        description: "Every Industry Playbook now shows exactly which Leads and Companies it applies to, live, right inside its form -- uncheck any you want the AI agent to leave alone.",
      },
      {
        title: "Clearer instructions",
        description: "The Instructions page now spells out, step by step, that a Playbook has no separate audience-picker like a campaign -- it's driven entirely by the Industry field -- and exactly how to set one up.",
      },
    ],
  },
  {
    version: "1.27.0",
    date: "2026-09-26",
    headline: "Give Your Playbooks a Product to Sell",
    tagline: "Industry Playbooks can now be pointed at a specific Product/Service, so every auto-drafted follow-up, reply, and offer that industry's agent writes centers on it -- not generic outreach.",
    highlights: [
      {
        title: "Product/Service picker on Playbooks",
        description: "Pick a Product/Service when creating or editing an Industry Playbook, the same way you already can on an Email Marketing campaign. It shows on the playbook's card once set.",
      },
      {
        title: "Product-aware AI drafts",
        description: "When a playbook has a linked product, its autonomous agent now weaves that product's name and pitch into every follow-up, reply, and negotiation offer it drafts for that industry.",
      },
    ],
  },
  {
    version: "1.26.1",
    date: "2026-09-26",
    headline: "A Getting Started Checklist, and a Comma Bug Squashed",
    tagline: "Brand-new baby steps right on your Dashboard, a full walkthrough of AI-managed campaigns, and a fix for playbook fields that were swallowing commas as you typed.",
    highlights: [
      {
        title: "Getting Started checklist",
        description: "A simple, ordered checklist now lives on the Dashboard -- add a company, add a contact, create a deal, and so on -- with live checkmarks as you complete each step.",
      },
      {
        title: "How to run an AI-managed campaign",
        description: "The Instructions page now walks through Industry Playbooks end to end: turning on auto-run, how Agent Approvals gates every send, and what to expect.",
      },
      {
        title: "Fixed: commas in Playbook fields",
        description: "Typing a comma in a Playbook's Talking Points or Pain Points field no longer vanishes the moment you type it.",
      },
    ],
  },
  {
    version: "1.26.0",
    date: "2026-09-26",
    headline: "A Guide Built Right In, and Approvals You Can't Miss",
    tagline: "A plain-language Instructions page for anyone new to AarPex, plus Agent Approvals surfaced on the Dashboard and pushed straight to your desktop.",
    highlights: [
      {
        title: "Instructions page",
        description: "A new, easy-to-read guide sits right below Dashboard in the sidebar -- click any topic to see, in plain English, what it does and how to use it.",
      },
      {
        title: "Agent Approvals on the Dashboard",
        description: "Pending AI-drafted follow-ups, replies, and offers now show up directly on your home screen -- approve or reject them in one click without leaving the Dashboard.",
      },
      {
        title: "You won't miss a pending approval",
        description: "New agent drafts now count toward the alert bell at the top of the screen and can trigger a desktop notification, even if you're not looking at the AarPex tab.",
      },
    ],
  },
  {
    version: "1.25.0",
    date: "2026-09-26",
    headline: "A File Manager for Your Whole Workspace",
    tagline: "Upload, organize, and reuse files across the CRM -- drop them straight into your Knowledge Base or use a spreadsheet to bulk-update records, all backed by real, quota-tracked storage.",
    highlights: [
      {
        title: "File Manager with real storage",
        description: "Upload, download, search, and delete files from a new File Manager page. A usage bar shows exactly how much of your plan's storage (1GB on Growth, 10GB on Pro) you've used.",
      },
      {
        title: "Drop a file into your Knowledge Base",
        description: "One click turns any uploaded file into a Knowledge Base entry -- text files bring their content with them, everything else still becomes a linked, searchable reference.",
      },
      {
        title: "Bulk-update records from a spreadsheet",
        description: "Contacts, Companies, and Deals now get the same Excel/Google Sheets import + column-mapping wizard Leads already had -- plus a new \"Update existing records\" mode that alters records already in your CRM by matching a key column, not just creating new ones.",
      },
    ],
  },
  {
    version: "1.24.0",
    date: "2026-09-26",
    headline: "Talk to Your Agents",
    tagline: "Control every Industry Playbook agent from the chat bubble -- toggle auto-run, approve or reject drafts, and trigger offers or emails, all with a confirm step before anything runs.",
    highlights: [
      {
        title: "Playbook control from chat",
        description: "Tell the Copilot to turn a playbook's Auto-run on or off, adjust its max discount %, or update negotiation guidance -- it proposes the change and waits for your confirm.",
      },
      {
        title: "Approve or reject from chat",
        description: "Reference any pending item in the Agent Approvals queue by name and approve (send) or reject it right from the chat bubble.",
      },
      {
        title: "Trigger drafts by name",
        description: "Ask the Copilot to propose an offer or draft a personalized email for a specific lead or contact -- it still only drafts: an offer lands in Agent Approvals, an email opens in the composer.",
      },
    ],
  },
  {
    version: "1.23.0",
    date: "2026-09-26",
    headline: "Your Agents Now Write Their Own Notes",
    tagline: "Industry agents build each lead and contact's knowledge base on their own -- and you can fix anything they get wrong with a click.",
    highlights: [
      {
        title: "Auto-generated knowledge bases",
        description: "Turn on Auto-run for an industry and its agent now fills in the AI-Extracted Summary for every lead and contact that's missing one during its regular scan -- no more clicking \"Generate\" one record at a time.",
      },
      {
        title: "Editable AI summaries",
        description: "The AI-Extracted Summary on any Lead or Contact's Knowledge tab can now be edited directly -- click the pencil, fix what needs fixing, save. No full re-generation required.",
      },
    ],
  },
  {
    version: "1.22.0",
    date: "2026-09-26",
    headline: "10 Industries, 10 AI Agents -- All Waiting on Your Approval",
    tagline: "Your Industry Playbooks can now work leads and negotiate deals on their own -- but nothing ever reaches a prospect without you saying yes first.",
    highlights: [
      {
        title: "Auto-run agents per industry",
        description: "Flip on \"Auto-run\" for any Industry Playbook and AarPex starts watching that industry's leads and contacts for overdue follow-ups and inbox replies, drafting proposed actions instead of just sitting idle.",
      },
      {
        title: "Agent Approvals queue",
        description: "A new page shows every drafted follow-up, reply, and negotiation offer waiting on you, with a live count badge in the sidebar -- approve & send, edit first, or reject, all in one place.",
      },
      {
        title: "Negotiation with a hard ceiling",
        description: "Set a max discount % per industry (0 turns it off) and hit \"Propose Offer\" on any lead or contact -- the AI drafts a specific price offer that can never exceed your configured ceiling, enforced on the server, not just asked of the AI.",
      },
    ],
  },
  {
    version: "1.21.0",
    date: "2026-09-26",
    headline: "Industry Playbooks: AI That Knows Your Verticals",
    tagline: "Configure how AI sells, qualifies, and follows up differently for every industry you work -- then let it write genuinely personalized emails per lead.",
    highlights: [
      {
        title: "Industry Playbooks",
        description: "A new Industry Playbooks page lets you define, for any industry you sell into, the email tone and talking points, lead qualification guidance, and follow-up cadence/channel AI should use -- no fixed list, add as many as you need.",
      },
      {
        title: "Auto-applied everywhere",
        description: "Playbooks apply automatically wherever a lead, contact, or company's Industry field matches -- bulk Email Marketing campaigns, AI Analysis scoring, and the new personalized email generator all pick it up on their own.",
      },
      {
        title: "Individual lead & contact knowledge bases",
        description: "A new \"Knowledge\" tab on every Lead and Contact profile holds manual notes plus a one-click AI-generated summary of that record's full history -- so your reps (and the AI) never start from scratch.",
      },
      {
        title: "Generate Personalized Email",
        description: "A new button on the AI Analysis tab drafts one specific, ready-to-send email for that exact lead or contact -- using their knowledge base, matching industry playbook, and recent activity -- and hands it straight to the email composer for review.",
      },
    ],
  },
  {
    version: "1.20.2",
    date: "2026-09-25",
    headline: "Deleted Workspaces Now Stay Deleted",
    tagline: "Fixed a bug where deleting a workspace only hid it locally -- it would come right back the next time you signed in.",
    highlights: [
      {
        title: "Workspace deletion is now permanent",
        description: "Deleting a workspace removes it (and all of its data) from the database itself, instead of just removing it from your screen.",
      },
      {
        title: "Clear feedback if a delete can't go through",
        description: "If you're not an admin on that workspace, or the connection drops mid-delete, you'll see an error instead of the workspace silently reappearing later.",
      },
    ],
  },
  {
    version: "1.20.1",
    date: "2026-09-25",
    headline: "Know Exactly Who Your Campaign Actually Reached",
    tagline: "Email Marketing now tells you who was delivered and who failed -- instead of just assuming everyone got it.",
    highlights: [
      {
        title: "Real delivery tracking, not a guess",
        description: "Sending a campaign step now checks each recipient's actual result instead of marking the whole batch \"Sent\" regardless of what happened.",
      },
      {
        title: "See exactly who failed, and why",
        description: "Open a campaign to see a per-recipient breakdown under each step -- delivered vs. failed, with the real error message for anyone that didn't go through.",
      },
      {
        title: "Retry just the failures",
        description: "A new \"Retry Failed\" button re-sends only to the recipients who didn't get it the first time -- no duplicate emails to people who already received it.",
      },
    ],
  },
  {
    version: "1.20.0",
    date: "2026-09-25",
    headline: "Contact & Lead Profiles, With AI Built In",
    tagline: "Open a contact or lead and get everything in one place -- full details, activity history, and the AI analyzer, with Email and WhatsApp front and center.",
    highlights: [
      {
        title: "Click any contact or lead to open their profile",
        description: "New full 360° drawers for Contacts and Leads, matching Company 360 -- record details, a filterable activity timeline, and an AI Analysis tab, all in one place instead of scattered across a table and a pop-up.",
      },
      {
        title: "AI analyzer moved inside the profile",
        description: "Lead qualification (score, buyer-intent signals, risk factors, suggested opener) now runs right inside the Lead profile instead of a separate modal -- and Contacts get the same analysis too.",
      },
      {
        title: "Clear Email & WhatsApp buttons, every time you open a record",
        description: "Both new profiles lead with prominent Email and WhatsApp buttons plus a \"Planned next\" banner, so starting outreach is never more than one click from opening the record.",
      },
      {
        title: "SMS quick actions removed for now",
        description: "Text-message buttons are gone from Contacts, Leads, and Company 360 while we focus on Email and WhatsApp.",
      },
    ],
  },
  {
    version: "1.19.0",
    date: "2026-09-25",
    headline: "Interaction History, Twilio WhatsApp & Lead Socials",
    tagline: "See what you've actually sent, send WhatsApp through Twilio too, and track a lead's social profiles.",
    highlights: [
      {
        title: "Filter Company 360's Timeline by channel",
        description: "New All Activity / Emails Sent / WhatsApp Sent filters on the Timeline tab, with sent messages standing out visually from calls and notes.",
      },
      {
        title: "WhatsApp via Twilio, not just Meta",
        description: "Settings > WhatsApp Business now lets you connect through Twilio instead of a direct Meta Cloud API token -- same 24-hour messaging window rules, your choice of provider.",
      },
      {
        title: "Instagram, Facebook & more on Leads",
        description: "Quick Create > Lead has a new Social Media section -- add as many platform links as you want, shown as clickable icons on the lead afterward.",
      },
    ],
  },
  {
    version: "1.18.2",
    date: "2026-09-25",
    headline: "Email Quick Actions Use AarPex's Own Composer",
    tagline: "No more handing off to your device's mail app -- Email buttons now open the in-app Compose Email popup.",
    highlights: [
      {
        title: "Stays inside AarPex",
        description: "Clicking Email on a Company, Contact, or Lead now opens the same Compose Email popup used everywhere else -- prefilled with their address, sent through your connected mailbox, and logged to the record's activity timeline.",
      },
    ],
  },
  {
    version: "1.18.1",
    date: "2026-09-25",
    headline: "Email, WhatsApp & Text on Every Record",
    tagline: "Open a company, contact, or lead and reach out in one click -- no more hunting for the right tab.",
    highlights: [
      {
        title: "Quick actions right where you look",
        description: "Opening a Company now shows Email, WhatsApp, and Text buttons in the header itself, plus the same three on every contact row, every Contacts table row, and every Lead card.",
      },
    ],
  },
  {
    version: "1.18.0",
    date: "2026-09-24",
    headline: "Send WhatsApp Messages from Leads & Contacts",
    tagline: "Connect one WhatsApp Business number and message people straight from their record.",
    highlights: [
      {
        title: "WhatsApp Business, connected in Settings",
        description: "A new \"WhatsApp Business\" Settings tab connects your Meta WhatsApp phone number in a couple of fields, with a one-click Test Connection against Meta's own API.",
      },
      {
        title: "Message leads and contacts directly",
        description: "A new WhatsApp button on lead cards, contact rows, and company contact lists opens a compose window prefilled with that person's number -- sends log to the timeline just like email.",
      },
      {
        title: "Free text or template, your call",
        description: "WhatsApp only allows a free-text reply within 24 hours of the contact last messaging you -- outside that window the compose window switches you to a pre-approved template instead of just failing.",
      },
    ],
  },
  {
    version: "1.17.0",
    date: "2026-09-24",
    headline: "Standardized Industries & Client Categories",
    tagline: "A shared industry list, a new Client Category field, and product targeting that uses both.",
    highlights: [
      {
        title: "Real industry dropdowns, everywhere",
        description: "Companies and Leads now pick from a standard list of 25 industries in Quick Create (leads used to get silently stuck on \"Technology / SaaS\") -- with a custom option if yours isn't listed.",
      },
      {
        title: "New: Client Category",
        description: "Classify who a company or lead actually is -- Startup, SMB, Mid-Market, Enterprise, Government, and more -- independent of what industry they're in.",
      },
      {
        title: "Products can target by client category too",
        description: "The \"who should this be sold to\" targeting on Products now has chip pickers for both Industries and Client Categories, and AI-assisted product setup grounds its suggestions in the same standard lists.",
      },
    ],
  },
  {
    version: "1.16.0",
    date: "2026-09-24",
    headline: "Connect More Than One Mailbox",
    tagline: "Sales, support, or your own inbox -- send and track replies from whichever one fits, per email or per campaign.",
    highlights: [
      {
        title: "Multiple mailboxes per workspace",
        description: "Settings > Hostinger & Webmail now manages a list of mailboxes instead of one -- add, edit, disconnect, and pick a default, each with its own send (SMTP) and receive (IMAP) credentials.",
      },
      {
        title: "Choose the sender when it matters",
        description: "Composing a one-off email or building an Email Marketing campaign now lets you pick which connected mailbox sends it -- campaigns remember their choice for reply-tracking too.",
      },
    ],
  },
  {
    version: "1.15.0",
    date: "2026-09-23",
    headline: "Let AI Skim the Web to Build Your Knowledge Base",
    tagline: "Paste a link, get a drafted entry -- no more typing up notes from scratch.",
    highlights: [
      {
        title: "\"Generate from a link\" in every entry editor",
        description: "Paste a URL and AarPex fetches the page and drafts a title, summary, and tags for you -- review and tweak before saving.",
      },
      {
        title: "Framed for what you're actually looking at",
        description: "Paste a prospect's website for Company KB and it summarizes them; paste your own site for Product or Operator KB and it summarizes you.",
      },
    ],
  },
  {
    version: "1.14.1",
    date: "2026-09-23",
    headline: "Attach Knowledge Base Entries to Leads, Contacts & Companies",
    tagline: "The Knowledge Base categories now match how you actually work: per-record context, your own positioning, and what you sell.",
    highlights: [
      {
        title: "Company Knowledge Base now attaches to real records",
        description: "Write an entry once (e.g. \"Healthcare industry context\") and attach it to as many leads, contacts, or companies as it applies to, right from the entry editor.",
      },
      {
        title: "Operator Playbook now covers your own positioning",
        description: "Your background and service offering, and how it aligns with what you sell -- so the AI can help you position it to a specific lead or company. Still internal-only.",
      },
      {
        title: "The AI assistant knows who a note is about",
        description: "When a Company Knowledge Base entry is attached to specific records, the assistant sees exactly which ones by name -- so it can answer \"what do we know about Acme Corp\" accurately.",
      },
    ],
  },
  {
    version: "1.14.0",
    date: "2026-09-23",
    headline: "Introducing the Knowledge Base",
    tagline: "Teach the AI assistant who you are, what you sell, and how your team operates -- in your own words.",
    highlights: [
      {
        title: "Three Knowledge Bases, one place",
        description: "Company (who you are), Product & Service (what you sell), and a Dashboard Operator Playbook (internal SOPs and scripts, never shown to customers) -- write entries in plain text, organized and searchable.",
      },
      {
        title: "Your AI assistant now knows your business",
        description: "The floating chat assistant reads your Knowledge Base when answering questions or drafting things, so its answers reflect your actual positioning, offerings, and internal process -- not generic guesses.",
      },
      {
        title: "Jump straight there",
        description: "Ask the assistant to \"open the knowledge base\" or \"show me the playbook\" and it'll take you right there.",
      },
    ],
  },
  {
    version: "1.13.5",
    date: "2026-09-23",
    headline: "Bulk Syncs Are Now Bulletproof",
    tagline: "Large batches of leads, companies, and contacts now sync reliably from end to end -- and if anything ever can't save, you'll actually see it.",
    highlights: [
      {
        title: "One bad row can no longer sink a whole sync",
        description: "Syncing hundreds of records at once used to fail ALL of them if even a single row had a problem. Now records save in small batches with automatic retries, so a stray bad record only ever affects itself.",
      },
      {
        title: "Fixed a large-batch cleanup bug that could quietly drop records",
        description: "The background step that removes deleted records from the database could stumble on very large syncs (hundreds of companies or contacts at once), leaving some records missing after a sign-out/sign-in. That step is now built to handle any size safely.",
      },
      {
        title: "Sync problems now show up in your Audit Log",
        description: "If a record genuinely can't be saved, you'll see it in Settings > Audit Log with the specific reason, instead of it silently vanishing.",
      },
      {
        title: "New totals on the Contacts page",
        description: "See your total contact count, how many are reachable by email, and how many companies they represent, at a glance.",
      },
    ],
  },
  {
    version: "1.13.3",
    date: "2026-09-23",
    headline: "Your Data Now Actually Stays Saved",
    tagline: "Found and fixed the real reason synced leads, companies, and contacts could vanish -- sometimes right after they'd just been added.",
    highlights: [
      {
        title: "Fixed the data-loss bug behind the flash-then-empty screens",
        description: "A background sync step could, in a narrow timing window around sign-in or switching workspaces, delete every record in a table instead of just the ones that were actually removed. That window is now closed for good.",
      },
      {
        title: "Sign out no longer races your last save",
        description: "Every change syncs to the database in the background; signing out right after now waits for that save to finish first, instead of risking it never landing at all.",
      },
      {
        title: "Companies and contacts sync in the right order",
        description: "Fixed a timing issue where a new lead's link to a company or contact could try to save before the company or contact itself had finished -- now it always waits its turn.",
      },
      {
        title: "Pro tier limited to internal testing",
        description: "Everyone else's subscription picker now only offers Growth ($29/mo) while Pro finishes testing.",
      },
    ],
  },
  {
    version: "1.12.0",
    date: "2026-09-22",
    headline: "Pro Plan Checkout, Phone Field Fix",
    tagline: "The Pro upgrade now collects real payment, and Company creation finally has a phone field.",
    highlights: [
      {
        title: "Upgrade to Pro, for real",
        description: "Choosing Pro in the subscription picker now sends you to Pro's own Stripe payment page instead of the Growth one.",
      },
      {
        title: "Phone number when adding a Company",
        description: "The Quick Create form for a new Company now has a phone field, matching Leads and Contacts.",
      },
    ],
  },
  {
    version: "1.11.0",
    date: "2026-09-22",
    headline: "A New Pro Tier, A Longer Trial, A Fixed Sync",
    tagline: "More room to try AarPex, a Pro plan for growing teams, and a lead-sync bug squashed.",
    highlights: [
      {
        title: "14 days to explore, not 7",
        description: "Every new workspace now gets a full two weeks on the free trial before anything is charged.",
      },
      {
        title: "Introducing the Pro plan",
        description: "$99/mo unlocks multiple sending mailboxes and more -- see the upgrade picker in Settings for the full list.",
      },
      {
        title: "Sync All to Companies/Contacts now sticks",
        description: "Bulk-linking leads to Company and Contact records used to silently not save -- fixed, with a \"Linked\" badge so you can see it worked.",
      },
      {
        title: "Edit a company's phone number in place",
        description: "No more deleting and re-adding a company just to fix a typo'd phone number -- edit it right from the Company 360 view.",
      },
    ],
  },
  {
    version: "1.10.0",
    date: "2026-09-21",
    headline: "Straight From Aargard's CEO",
    tagline: "CEO Notes is now a shared broadcast -- one voice, every workspace, published directly by Aargard.",
    highlights: [
      {
        title: "One journal, every workspace",
        description: "CEO Notes now shows the same entries to every AarPex user, everywhere -- Aargard's real running log, not a per-account journal.",
      },
      {
        title: "Always authentic, never edited",
        description: "Entries are published directly by Aargard -- no one else can create, edit, or delete a CEO Notes entry from inside AarPex.",
      },
    ],
  },
  {
    version: "1.9.1",
    date: "2026-09-21",
    headline: "Your Journal, Right On The Dashboard",
    tagline: "CEO Notes now lives front and center, in its own maroon and teal corner of home.",
    highlights: [
      {
        title: "No more digging through menus",
        description: "CEO Notes now shows up right on the Dashboard, next to What's New, with your latest entries at a glance.",
      },
      {
        title: "A look of its own",
        description: "A maroon, burgundy, teal, and black palette sets it apart as your personal corner of AarPex.",
      },
    ],
  },
  {
    version: "1.9.0",
    date: "2026-09-21",
    headline: "Your Story, In Your Own App",
    tagline: "A running journal for the team that builds this with you -- write it yourself, or let AI help.",
    highlights: [
      {
        title: "CEO Notes: a real journal, not a status report",
        description: "Log reflections, milestones, and honest progress updates in a new dedicated section your team can read anytime.",
      },
      {
        title: "AI polishes your rough notes",
        description: "Jot a quick thought and AarPex turns it into a well-written entry in your own voice -- you review before it's ever published.",
      },
      {
        title: "Built for connection, not corporate-speak",
        description: "No dashboards, no metrics -- just your title, your words, and the date, the way a memoir should read.",
      },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-09-21",
    headline: "Your Copilot Can Actually Do The Work Now",
    tagline: "Tell the AI chat what you need and confirm it -- leads, deals, invoices, and more, handled in seconds.",
    highlights: [
      {
        title: "From Q&A to real action",
        description: "Ask your Sales Intelligence Copilot to create a lead, log an invoice, or update a deal, and it builds the record for you.",
      },
      {
        title: "You're always in control",
        description: "Every action shows up as a confirmation card first -- nothing changes in your CRM until you click Confirm.",
      },
      {
        title: "No guesswork, no wrong records",
        description: "The AI only acts on companies, contacts, and deals that actually exist in your workspace -- ambiguous requests get flagged instead of guessed.",
      },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-09-20",
    headline: "Sell The Right Thing To The Right People",
    tagline: "Define what you offer once, let AI target it, and watch the matching audience build itself.",
    highlights: [
      {
        title: "A home for everything you sell",
        description: "Agency retainers, SaaS plans, tour packages, one-off B2B products -- the new Products page handles all of it, set up by hand or drafted by AI from a plain-language description.",
      },
      {
        title: "AI knows who wants it",
        description: "Every product gets an AI-generated read on its ideal customer, plus pitch angles ready to drop straight into outreach.",
      },
      {
        title: "Your audience, always current",
        description: "Set tag-based targeting once and see a live count of exactly which companies, leads, and contacts match -- no manual list-building.",
      },
      {
        title: "Campaigns that already know the pitch",
        description: "Pick a product when building an email campaign and AarPex pre-selects the matching audience and writes the copy around that product's pitch.",
      },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-09-20",
    headline: "Never Miss What's New",
    tagline: "Every update, front and center on your dashboard -- the moment it ships.",
    highlights: [
      {
        title: "Built-in release radar",
        description: "A live \"What's New\" panel on your dashboard surfaces every AarPex update as it goes out, in plain English.",
      },
      {
        title: "Full history, one click away",
        description: "Curious what changed last week? Expand the panel for the complete story on everything AarPex has shipped.",
      },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-09-20",
    headline: "AarPex, Now In Your Pocket",
    tagline: "The whole CRM, reimagined for phone and tablet -- no pinching, no sideways scrolling.",
    highlights: [
      {
        title: "A dashboard built for your hand",
        description: "Pipeline, leads, invoices -- every screen flexes perfectly to phone and tablet screens.",
      },
      {
        title: "One-thumb navigation",
        description: "A sleek slide-out menu puts your entire CRM one tap away, wherever you're standing.",
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-09-20",
    headline: "Your New AI Sales Command Center",
    tagline: "Every lead now builds its own business intelligence -- automatically, in the background.",
    highlights: [
      {
        title: "Instant business profiles",
        description: "Add a lead and AarPex quietly builds the company record, contact card, and an AI health analysis for you.",
      },
      {
        title: "An AI teammate in the corner",
        description: "Ask AarPex anything or tell it where to go -- a chat bubble on every screen answers and jumps you straight there.",
      },
      {
        title: "Know the moment they reply",
        description: "The new Inbox watches your email campaigns and stops follow-ups the second someone responds. No more tone-deaf emails.",
      },
      {
        title: "Link any lead, instantly",
        description: "Connect a lead to an existing company and contact -- or sync your whole lead list at once -- in a single click.",
      },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-09-19",
    headline: "Start Selling in Seconds",
    tagline: "No card, no checkout page -- just a 7-day trial from the moment you sign up.",
    highlights: [
      {
        title: "Zero-friction onboarding",
        description: "New workspaces skip the payment page entirely and land straight on a full 7-day free trial.",
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-09-19",
    headline: "Outreach That Writes Itself",
    tagline: "AI-crafted email campaigns, built in minutes, not afternoons.",
    highlights: [
      {
        title: "AI email marketing",
        description: "Launch on-brand, AI-generated outreach sequences to your leads and contacts without writing a single line yourself.",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-09-19",
    headline: "Your Data, Always Where You Left It",
    tagline: "Rock-solid workspaces that never quietly lose a beat.",
    highlights: [
      {
        title: "Bulletproof workspaces",
        description: "Every account now runs on a real, fully-synced workspace from the first sign-in -- nothing lives only in your browser anymore.",
      },
    ],
  },
];
