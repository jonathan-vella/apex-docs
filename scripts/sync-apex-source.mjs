#!/usr/bin/env node
/**
 * Discovers the latest annotated semver tag on jonathan-vella/apex-plugins,
 * updates apex-source.json, syncs schemas from all four plugin packages into
 * public/schemas/, regenerates public/architecture-explorer-graph.json, and
 * writes a concise impact summary when --impact-output <path> is supplied.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pinPath = join(root, "apex-source.json");
const currentPin = JSON.parse(readFileSync(pinPath, "utf8"));
const repo = currentPin.repository || "jonathan-vella/apex-plugins";
const pluginNames = ["apex", "apex-diagrams", "apex-rfi-rfp", "apex-ops"];

const args = process.argv.slice(2);
let impactOutput = null;
let forcedTag = null;
let forceSync = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--impact-output" && args[i + 1]) {
    impactOutput = args[++i];
  } else if (args[i] === "--tag" && args[i + 1]) {
    forcedTag = args[++i];
  } else if (args[i] === "--force") {
    forceSync = true;
  }
}

async function fetchJson(endpoint) {
  const url = `https://api.github.com/${endpoint}`;
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "apex-docs-source-sync",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (res.ok) return res.json();
  const raw = execFileSync("gh", ["api", endpoint], { encoding: "utf8" });
  return JSON.parse(raw);
}

async function fetchRaw(tag, filePath) {
  const url = `https://raw.githubusercontent.com/${repo}/${tag}/${filePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

function compareSemverTag(a, b) {
  const pa = a.replace(/^v/, "").split(".").map(Number);
  const pb = b.replace(/^v/, "").split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

let targetTag = forcedTag;
if (!targetTag) {
  const tags = await fetchJson(`repos/${repo}/tags?per_page=100`);
  const semverTags = tags
    .map((t) => t.name)
    .filter((name) => /^v\d+\.\d+\.\d+$/.test(name))
    .sort(compareSemverTag);
  if (semverTags.length === 0) {
    throw new Error(`No semver tags found on ${repo}`);
  }
  targetTag = semverTags[semverTags.length - 1];
}

const commitData = await fetchJson(`repos/${repo}/commits/${targetTag}`);
const targetCommit = commitData.sha;

const pinChanged =
  currentPin.tag !== targetTag || currentPin.commit !== targetCommit;

if (!pinChanged && !forceSync) {
  console.log(`apex-source.json already up to date at ${repo}@${targetTag} (${targetCommit}).`);
  if (impactOutput) {
    writeFileSync(
      impactOutput,
      `No upstream change detected. Pinned at \`${repo}@${targetTag}\` (\`${targetCommit}\`).\n`,
      "utf8",
    );
  }
  process.exit(0);
}

const nextPin = {
  repository: repo,
  tag: targetTag,
  commit: targetCommit,
};
writeFileSync(pinPath, `${JSON.stringify(nextPin, null, 2)}\n`, "utf8");

const tree = await fetchJson(`repos/${repo}/git/trees/${targetTag}?recursive=1`);
const schemaPaths = (tree.tree || [])
  .filter(
    (entry) =>
      entry.type === "blob" &&
      pluginNames.some((pluginName) =>
        entry.path.startsWith(`plugins/${pluginName}/`) &&
        /\/server\/schemas\/[^/]+\.schema\.json$/.test(entry.path),
      ),
  )
  .map((entry) => entry.path)
  .sort();

const schemasDir = join(root, "public", "schemas");
mkdirSync(schemasDir, { recursive: true });
const updatedSchemas = [];

for (const remotePath of schemaPaths) {
  const filename = remotePath.split("/").pop();
  const localPath = join(schemasDir, filename);
  const remoteBytes = await fetchRaw(targetTag, remotePath);
  let localHash = "";
  try {
    localHash = sha256(readFileSync(localPath));
  } catch {
    localHash = "";
  }
  if (localHash !== sha256(remoteBytes)) {
    writeFileSync(localPath, remoteBytes);
    updatedSchemas.push(filename);
  }
}

// Regenerate Explorer graph deterministically from updated apex-source.json
execFileSync(process.execPath, [join(root, "scripts", "generate-explorer-graph.mjs")], {
  cwd: root,
  stdio: "inherit",
});

const summaryLines = [
  `## APEX source pin update`,
  ``,
  `- **Repository:** \`${repo}\``,
  `- **Previous pin:** \`${currentPin.tag || "unknown"}\` (\`${currentPin.commit || "unrecorded"}\`)`,
  `- **New pin:** \`${targetTag}\` (\`${targetCommit}\`)`,
  `- **Plugin trees checked:** ${pluginNames.map((name) => `\`${name}\``).join(", ")}`,
  `- **Schemas checked:** ${schemaPaths.length} (${updatedSchemas.length} updated)`,
  ``,
  `> Automated source sync updates \`apex-source.json\`, \`public/architecture-explorer-graph.json\`, and \`public/schemas/\`. Review maintained documentation against \`${targetTag}\` and update \`docs-review.json\` manually after verification.`,
];

if (updatedSchemas.length > 0) {
  summaryLines.push("", "### Updated schemas", "");
  for (const name of updatedSchemas) {
    summaryLines.push(`- \`public/schemas/${name}\``);
  }
}

const summary = `${summaryLines.join("\n")}\n`;
if (impactOutput) {
  writeFileSync(impactOutput, summary, "utf8");
}
console.log(summary);
