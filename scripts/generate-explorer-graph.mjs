#!/usr/bin/env node
/**
 * Generates the Explorer graph from every plugin package in the pinned
 * jonathan-vella/apex-plugins release.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pin = JSON.parse(readFileSync(join(root, "apex-source.json"), "utf8"));
const repo = pin.repository;
const tag = pin.tag;
const pluginNames = ["apex", "apex-diagrams", "apex-rfi-rfp", "apex-ops"];

if (!repo || !tag) {
  throw new Error("apex-source.json must define repository and tag.");
}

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
const sourceLink = (filePath) =>
  `https://github.com/${repo}/blob/${tag}/${filePath}`;
const nodes = [];
const edges = [];
const agentIds = new Set();

for (const pluginName of pluginNames) {
  const manifestPath = `plugins/${pluginName}/plugin.json`;
  if (!paths.includes(manifestPath)) {
    throw new Error(`Missing ${manifestPath} at ${repo}@${tag}.`);
  }
  const manifest = JSON.parse(await fetchRawFile(manifestPath));
  const packageId = `package:${pluginName}`;
  nodes.push({
    id: packageId,
    category: "package",
    label: manifest.name || pluginName,
    description:
      manifest.description || `APEX ${pluginName} plugin package (${manifest.version}).`,
    path: manifestPath,
    links: { source: sourceLink(manifestPath) },
  });

  const agentPaths = paths
    .filter(
      (path) =>
        path.startsWith(`plugins/${pluginName}/com.github.copilot/agents/`) &&
        path.endsWith(".agent.md"),
    )
    .sort();
  for (const filePath of agentPaths) {
    const slug = filePath.split("/").pop().replace(/\.agent\.md$/, "");
    const content = await fetchRawFile(filePath);
    const fm = parseFrontmatter(content);
    const isOrchestrator = slug === "apex";
    const id = `agent:${slug}`;
    agentIds.add(id);
    nodes.push({
      id,
      category: isOrchestrator ? "orchestrator" : "specialist",
      label: fm.name || slug,
      description:
        fm.description ||
        (isOrchestrator
          ? "Primary visible APEX orchestrator."
          : `APEX specialist agent (${slug}).`),
      path: filePath,
      links: { source: sourceLink(filePath) },
    });
    edges.push({ from: packageId, to: id, type: "contains" });
    if (!isOrchestrator) {
      edges.push({ from: "agent:apex", to: id, type: "delegates" });
    }
  }

  const skillPaths = paths
    .filter(
      (path) =>
        path.startsWith(`plugins/${pluginName}/skills/`) &&
        path.endsWith("/SKILL.md"),
    )
    .sort();
  for (const filePath of skillPaths) {
    const slug = filePath.split("/")[3];
    const content = await fetchRawFile(filePath);
    const fm = parseFrontmatter(content);
    const isWorkflow = fm["user-invocable"] === "true";
    const id = `skill:${slug}`;
    nodes.push({
      id,
      category: isWorkflow ? "workflow" : "skill",
      label: fm.name || slug,
      description: fm.description || `${pluginName} plugin skill (${slug}).`,
      path: filePath,
      links: { source: sourceLink(filePath) },
    });
    edges.push({ from: packageId, to: id, type: "contains" });
    if (isWorkflow) {
      edges.push({ from: "agent:apex", to: id, type: "runs" });
    } else if (pluginName === "apex-diagrams") {
      edges.push({ from: "agent:design", to: id, type: "uses-skill" });
    }
  }
}

const mcpPath = "plugins/apex/mcp.json";
nodes.push({
  id: "mcp:apex-mcp",
  category: "mcp",
  label: "apex-mcp",
  description:
    "Local stdio MCP server providing 8 workflow, pricing, governance, IaC, review, session, catalog, and health tools. Only apex_cost fetch_catalog calls the Azure Retail Prices API.",
  path: mcpPath,
  links: { source: sourceLink(mcpPath) },
});
edges.push(
  { from: "package:apex", to: "mcp:apex-mcp", type: "contains" },
  { from: "agent:apex", to: "mcp:apex-mcp", type: "connects" },
);

const apexTools = [
  ["apex_catalog", "Offline AVM module index, deprecation records, and workflow metadata"],
  ["apex_cost", "Deterministic Azure Retail Prices fetch, cached quotes, and cost publishing"],
  ["apex_governance", "Governance discovery, validation, and baseline rendering"],
  ["apex_health", "Runtime, plugin, FTS5, credential, and storage diagnostics"],
  ["apex_iac", "IaC contract, policy, security, preview, AVM pin, and deployment checks"],
  ["apex_requirements", "Requirements prompt validation and repository defaults"],
  ["apex_review", "Adversarial review preflight, findings, and decision validation"],
  ["apex_session", "Session state, gates, checkpoints, recall, and assessment recording"],
];

for (const [toolName, description] of apexTools) {
  const id = `tool:${toolName}`;
  nodes.push({
    id,
    category: "tool",
    label: toolName,
    description,
    path: mcpPath,
    links: { source: sourceLink(mcpPath) },
  });
  edges.push({ from: "mcp:apex-mcp", to: id, type: "exposes" });
}

const hookPath = paths.includes("plugins/apex/hooks.json")
  ? "plugins/apex/hooks.json"
  : "plugins/apex/com.github.copilot/hooks/hooks.json";
if (!paths.includes(hookPath)) {
  throw new Error(`Missing APEX hook manifest at ${repo}@${tag}.`);
}

nodes.push({
  id: "hook:pretool-guard",
  category: "hook",
  label: "pretool-guard.mjs",
  description:
    "PreToolUse guard for 7 upstream Azure workflows, repo-root azd files, Step 6 deployment, and co-located IaC paths.",
  path: hookPath,
  links: {
    source: sourceLink(hookPath),
  },
});
edges.push(
  { from: "package:apex", to: "hook:pretool-guard", type: "contains" },
  { from: "agent:apex", to: "hook:pretool-guard", type: "guarded-by" },
);
if (agentIds.has("agent:deploy")) {
  edges.push({ from: "agent:deploy", to: "hook:pretool-guard", type: "guarded-by" });
}

nodes.push({
  id: "action:governance-baseline",
  category: "action",
  label: "actions/governance-baseline",
  description:
    "Composite GitHub Action that exports a management-group Azure Policy baseline for offline governance checks.",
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
  { id: "package", label: "Plugin package", color: "#0f766e" },
  { id: "orchestrator", label: "Orchestrator", color: "#0369a1" },
  { id: "specialist", label: "Hidden specialist", color: "#4338ca" },
  { id: "workflow", label: "Slash workflow", color: "#15803d" },
  { id: "skill", label: "Auto-loaded skill", color: "#047857" },
  { id: "mcp", label: "MCP server", color: "#be123c" },
  { id: "tool", label: "apex-mcp tool", color: "#b45309" },
  { id: "hook", label: "Guard hook", color: "#7e22ce" },
  { id: "action", label: "GitHub Action", color: "#0e7490" },
];
const categories = categoryDefs.map((category) => ({
  ...category,
  count: nodes.filter((node) => node.category === category.id).length,
}));

const commitData = await fetchJson(`repos/${repo}/commits/${tag}`);
const sourceCommit = commitData.sha || "";
if (pin.commit && sourceCommit !== pin.commit) {
  throw new Error(
    `Pinned commit ${pin.commit} does not match ${repo}@${tag} (${sourceCommit}).`,
  );
}

const graph = {
  schemaVersion: "3.0.0",
  sourceRepository: repo,
  sourceTag: tag,
  sourceCommit,
  pluginVersion: tag.replace(/^v/, ""),
  generatedAt:
    commitData?.commit?.committer?.date ||
    commitData?.commit?.author?.date ||
    "",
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
