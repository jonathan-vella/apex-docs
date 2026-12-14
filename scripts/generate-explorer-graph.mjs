#!/usr/bin/env node
/**
 * Generates public/architecture-explorer-graph.json from a pinned release tag
 * of jonathan-vella/apex-plugins (default read from apex-source.json).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pin = JSON.parse(readFileSync(join(root, "apex-source.json"), "utf8"));
const repo = pin.repository || "jonathan-vella/apex-plugins";
const tag = pin.tag || "v1.5.2";

async function fetchJson(endpoint) {
  const url = `https://api.github.com/${endpoint}`;
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "apex-docs-explorer-generator",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (res.ok) return res.json();
  // Fallback to gh CLI when running locally with authenticated gh
  const raw = execFileSync("gh", ["api", endpoint], { encoding: "utf8" });
  return JSON.parse(raw);
}

async function fetchRawFile(filePath) {
  const url = `https://raw.githubusercontent.com/${repo}/${tag}/${filePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }
  return res.text();
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const result = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key && val) result[key] = val;
  }
  return result;
}

const treeData = await fetchJson(`repos/${repo}/git/trees/${tag}?recursive=1`);
const paths = (treeData.tree || [])
  .filter((entry) => entry.type === "blob")
  .map((entry) => entry.path);

const agentPaths = paths
  .filter((p) => /^plugins\/apex\/com\.github\.copilot\/agents\/[^/]+\.agent\.md$/.test(p))
  .sort();
const skillPaths = paths
  .filter((p) => /^plugins\/apex\/skills\/[^/]+\/SKILL\.md$/.test(p))
  .sort();

const pluginManifest = JSON.parse(await fetchRawFile("plugins/apex/plugin.json"));

const nodes = [];
const edges = [];

const sourceLink = (filePath) =>
  `https://github.com/${repo}/blob/${tag}/${filePath}`;

// Agents
const agentIds = new Set();
for (const filePath of agentPaths) {
  const slug = filePath.split("/").pop().replace(/\.agent\.md$/, "");
  const content = await fetchRawFile(filePath);
  const fm = parseFrontmatter(content);
  const isOrchestrator = slug === "apex";
  const category = isOrchestrator ? "orchestrator" : "specialist";
  const id = `agent:${slug}`;
  agentIds.add(id);
  nodes.push({
    id,
    category,
    label: fm.name || slug,
    description:
      fm.description ||
      (isOrchestrator
        ? "Primary visible APEX orchestrator coordinating all 7 delivery steps."
        : `Hidden specialist agent (${slug}).`),
    path: filePath,
    links: { source: sourceLink(filePath) },
  });
  if (!isOrchestrator) {
    edges.push({
      from: "agent:apex",
      to: id,
      type: "delegates",
    });
  }
}

// Skills
for (const filePath of skillPaths) {
  const slug = filePath.split("/")[3];
  const content = await fetchRawFile(filePath);
  const fm = parseFrontmatter(content);
  const id = `skill:${slug}`;
  nodes.push({
    id,
    category: "skill",
    label: fm.name || slug,
    description: fm.description || `APEX plugin skill (${slug}).`,
    path: filePath,
    links: { source: sourceLink(filePath) },
  });
  // Link entry-point skills to orchestrator
  if (
    [
      "apex-start",
      "apex-resume",
      "apex-waf-assess",
      "apex-rfi-rfp",
      "apex-health",
      "apex-onboard",
      "apex-github-operations",
      "apex-adapt-archetype",
      "apex-workflow-engine",
    ].includes(slug)
  ) {
    edges.push({ from: "agent:apex", to: id, type: "uses-skill" });
  }
}

// MCP servers and 8 apex-mcp tools
const mcpServers = [
  {
    id: "mcp:apex-mcp",
    label: "apex-mcp",
    description:
      "Local stdio MCP server providing 8 deterministic workflow, pricing, governance, IaC, review, and session tools.",
    path: "plugins/apex/mcp.json",
  },
  {
    id: "mcp:apex-azure-mcp",
    label: "apex-azure-mcp",
    description:
      "Pinned @azure/mcp@3.0.0 launched in --mode namespace --read-only across 44 Azure namespaces.",
    path: "plugins/apex/mcp.json",
  },
];

for (const server of mcpServers) {
  nodes.push({
    id: server.id,
    category: "mcp",
    label: server.label,
    description: server.description,
    path: server.path,
    links: { source: sourceLink(server.path) },
  });
  edges.push({ from: "agent:apex", to: server.id, type: "connects" });
}

const apexTools = [
  ["apex_session", "Project state, gate transitions, and FTS5 recall"],
  ["apex_review", "Review preflight, findings recording, and validation"],
  ["apex_requirements", "Requirements question and artifact validation"],
  ["apex_cost", "Deterministic 2-call Azure Retail Prices API engine"],
  ["apex_iac", "IaC contract validation, lint, and preview summaries"],
  ["apex_catalog", "Offline AVM registry, deprecation, and workflow metadata"],
  ["apex_governance", "Policy discovery, baseline parsing, and rendering"],
  ["apex_health", "Plugin runtime, Python FTS5, and MCP server diagnostics"],
];

for (const [toolName, desc] of apexTools) {
  const id = `tool:${toolName}`;
  nodes.push({
    id,
    category: "tool",
    label: toolName,
    description: desc,
    path: "plugins/apex/mcp.json",
    links: { source: sourceLink("plugins/apex/mcp.json") },
  });
  edges.push({ from: "mcp:apex-mcp", to: id, type: "exposes" });
}

// Safety hook and GitHub Action
nodes.push({
  id: "hook:pretool-guard",
  category: "hook",
  label: "pretool-guard.mjs",
  description:
    "Advisory preToolUse command hook that blocks mutating az, azd, and terraform commands in APEX workspaces unless Step 6 is in_progress.",
  path: "plugins/apex/com.github.copilot/hooks/hooks.json",
  links: {
    source: sourceLink("plugins/apex/com.github.copilot/hooks/hooks.json"),
  },
});
edges.push({ from: "agent:apex", to: "hook:pretool-guard", type: "guarded-by" });
if (agentIds.has("agent:deploy")) {
  edges.push({ from: "agent:deploy", to: "hook:pretool-guard", type: "guarded-by" });
}

nodes.push({
  id: "action:governance-baseline",
  category: "action",
  label: "actions/governance-baseline",
  description:
    "Composite GitHub Action that exports a compressed management-group Azure Policy baseline for offline governance checks.",
  path: "actions/governance-baseline/action.yml",
  links: { source: sourceLink("actions/governance-baseline/action.yml") },
});
if (agentIds.has("agent:governance")) {
  edges.push({
    from: "agent:governance",
    to: "action:governance-baseline",
    type: "reads-baseline",
  });
}

const categoryDefs = [
  { id: "orchestrator", label: "Orchestrator", color: "#0369a1" },
  { id: "specialist", label: "Hidden specialist", color: "#4338ca" },
  { id: "skill", label: "Skill", color: "#047857" },
  { id: "mcp", label: "MCP server", color: "#be123c" },
  { id: "tool", label: "apex-mcp tool", color: "#b45309" },
  { id: "hook", label: "Guard hook", color: "#7e22ce" },
  { id: "action", label: "GitHub Action", color: "#0e7490" },
];

const categories = categoryDefs.map((cat) => ({
  ...cat,
  count: nodes.filter((n) => n.category === cat.id).length,
}));

const commitData = await fetchJson(`repos/${repo}/commits/${tag}`);
const sourceCommit = commitData.sha || pin.commit || "";
const generatedAt =
  commitData?.commit?.committer?.date ||
  commitData?.commit?.author?.date ||
  "";

const graph = {
  schemaVersion: "2.0.0",
  sourceRepository: repo,
  sourceTag: tag,
  sourceCommit,
  pluginVersion: pluginManifest.version || tag.replace(/^v/, ""),
  generatedAt,
  categories,
  nodeCount: nodes.length,
  edgeCount: edges.length,
  nodes,
  edges,
};

const outputPath = join(root, "public", "architecture-explorer-graph.json");
writeFileSync(outputPath, `${JSON.stringify(graph, null, 2)}\n`, "utf8");
console.log(
  `Generated ${outputPath} from ${repo}@${tag}: ${graph.nodeCount} nodes, ${graph.edgeCount} edges.`,
);
