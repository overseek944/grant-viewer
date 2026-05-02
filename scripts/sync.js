#!/usr/bin/env node
/**
 * Syncs data from grant-runs repo into grant-viewer/data/.
 *
 * Usage:
 *   npm run sync -- --grant-runs-path=/path/to/grant-runs
 *   GRANT_RUNS_PATH=/path/to/grant-runs npm run sync
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function parseArgs() {
  const args = process.argv.slice(2);
  let grantRunsPath = process.env.GRANT_RUNS_PATH || "";
  for (const arg of args) {
    if (arg.startsWith("--grant-runs-path=")) {
      grantRunsPath = arg.replace("--grant-runs-path=", "");
    }
  }
  return grantRunsPath;
}

function runGit(args, cwd) {
  try {
    return execSync(`git ${args}`, { cwd, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
  } catch {
    return "";
  }
}

function main() {
  const grantRunsPath = parseArgs();
  if (!grantRunsPath) {
    console.error("Error: set GRANT_RUNS_PATH env var or pass --grant-runs-path=");
    process.exit(1);
  }

  const repoPath = path.resolve(grantRunsPath);
  if (!fs.existsSync(repoPath)) {
    console.error(`Error: grant-runs path not found: ${repoPath}`);
    process.exit(1);
  }

  const dataDir = path.join(__dirname, "..", "data");
  const clientsDir = path.join(dataDir, "clients");
  fs.mkdirSync(clientsDir, { recursive: true });

  // Fetch latest from origin
  console.log("Fetching from origin...");
  runGit("fetch origin", repoPath);

  // Get all remote client branches
  const branchOutput = runGit("branch -r", repoPath);
  const clientBranches = branchOutput
    .split("\n")
    .map((b) => b.trim())
    .filter((b) => b.startsWith("origin/client/"))
    .map((b) => b.replace("origin/", ""));

  if (clientBranches.length === 0) {
    console.log("No client branches found in grant-runs repo.");
    // Write empty index
    fs.writeFileSync(
      path.join(dataDir, "index.json"),
      JSON.stringify({ clients: [], last_updated: new Date().toISOString() }, null, 2)
    );
    return;
  }

  console.log(`Found ${clientBranches.length} client branch(es): ${clientBranches.join(", ")}`);

  const summaries = [];

  for (const branch of clientBranches) {
    const slug = branch.replace("client/", "");
    const filePath = `clients/${slug}/latest.json`;

    // Read file directly from the branch via git show (no checkout needed)
    const jsonContent = runGit(`show origin/${branch}:${filePath}`, repoPath);
    if (!jsonContent) {
      console.warn(`  ⚠ Could not read ${filePath} from ${branch}`);
      continue;
    }

    let data;
    try {
      data = JSON.parse(jsonContent);
    } catch {
      console.warn(`  ⚠ Invalid JSON in ${filePath}`);
      continue;
    }

    // Write to data/clients/[slug]/latest.json
    const destDir = path.join(clientsDir, slug);
    fs.mkdirSync(destDir, { recursive: true });
    fs.writeFileSync(path.join(destDir, "latest.json"), jsonContent, "utf8");

    // Build summary
    const grants = data.grants || [];
    const expiringSoon = grants.filter(
      (g) => g.days_until_deadline != null && g.days_until_deadline >= 0 && g.days_until_deadline <= 30
    ).length;

    summaries.push({
      slug,
      name: data.client?.name || slug,
      institution_type: data.client?.institution_type || "",
      research_areas: data.client?.research_areas || [],
      generated_at: data.run?.generated_at || "",
      total_found: data.run?.total_found || grants.length,
      high_priority: data.run?.high_priority || grants.filter((g) => g.relevance_score >= 0.65).length,
      worth_reviewing: data.run?.worth_reviewing || grants.filter((g) => g.relevance_score >= 0.35 && g.relevance_score < 0.65).length,
      expiring_soon: expiringSoon,
      sources_searched: data.run?.sources_searched || [],
    });

    console.log(`  ✓ ${slug}: ${data.run?.total_found || grants.length} grants`);
  }

  // Sort by most recent run
  summaries.sort((a, b) => (b.generated_at > a.generated_at ? 1 : -1));

  const index = { clients: summaries, last_updated: new Date().toISOString() };
  fs.writeFileSync(path.join(dataDir, "index.json"), JSON.stringify(index, null, 2));

  console.log(`\nDone. ${summaries.length} client(s) synced to data/`);
  console.log("Run `npm run dev` to start the viewer.");
}

main();
