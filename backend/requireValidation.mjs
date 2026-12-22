import { setTimeout as wait } from "node:timers/promises";

// GitHub Actions runs independently of Vercel. Only a successful main push
// for the exact commit may be published by the production build.
if (process.env.VERCEL_ENV === "production") {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (!sha || !/^[a-f0-9]{40}$/.test(sha)) throw new Error("Missing production Git commit");
  const endpoint = "https://api.github.com/repos/AargardStudio/Aarpex/actions/workflows/validate.yml/runs";
  const url = endpoint + "?event=push&branch=main&head_sha=" + sha + "&per_page=1";
  let passed = false;
  for (let attempt = 0; attempt < 20; attempt++) {
    if (attempt) await wait(15000);
    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "AarPex-release" },
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    if (!response?.ok) {
      console.log("Cannot confirm validation yet", response?.status || "network error");
      if (response?.status === 403 || response?.status === 429) break;
      continue;
    }
    const run = (await response.json()).workflow_runs?.[0];
    if (run?.head_sha !== sha || run.head_branch !== "main" || run.event !== "push") continue;
    console.log("GitHub Actions", run.html_url, run.status, run.conclusion);
    if (run.status === "completed") {
      passed = run.conclusion === "success";
      break;
    }
  }
  if (!passed) throw new Error("Production release requires a successful Validate AarPex run for " + sha);
}
