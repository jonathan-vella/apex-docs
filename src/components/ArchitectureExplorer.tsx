"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";

interface GraphCategory {
  id: string;
  label: string;
  color: string;
  count: number;
}

interface GraphNode {
  id: string;
  category: string;
  label: string;
  description: string;
  path: string;
  links?: {
    source?: string;
  };
}

interface GraphEdge {
  from: string;
  to: string;
  type: string;
}

interface ExplorerGraph {
  schemaVersion: string;
  sourceRepository: string;
  sourceTag: string;
  pluginVersion: string;
  generatedAt: string;
  categories: GraphCategory[];
  nodeCount: number;
  edgeCount: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export function ArchitectureExplorer() {
  const [graph, setGraph] = useState<ExplorerGraph | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("agent:apex");

  useEffect(() => {
    let active = true;
    fetch("/architecture-explorer-graph.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ExplorerGraph>;
      })
      .then((data) => {
        if (active) setGraph(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load graph");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, GraphCategory>();
    if (graph) {
      for (const c of graph.categories) map.set(c.id, c);
    }
    return map;
  }, [graph]);

  const filteredNodes = useMemo(() => {
    if (!graph) return [];
    const q = query.trim().toLowerCase();
    return graph.nodes.filter((node) => {
      if (selectedCategory !== "all" && node.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        node.label.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q) ||
        node.path.toLowerCase().includes(q)
      );
    });
  }, [graph, selectedCategory, query]);

  const selectedNode = useMemo(() => {
    if (!graph) return null;
    return (
      graph.nodes.find((n) => n.id === selectedNodeId) ??
      filteredNodes[0] ??
      null
    );
  }, [graph, selectedNodeId, filteredNodes]);

  const connections = useMemo(() => {
    if (!graph || !selectedNode) return { outgoing: [], incoming: [] };
    const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
    const outgoing = graph.edges
      .filter((e) => e.from === selectedNode.id)
      .map((e) => ({ edge: e, target: nodeById.get(e.to) }))
      .filter((x): x is { edge: GraphEdge; target: GraphNode } => Boolean(x.target));
    const incoming = graph.edges
      .filter((e) => e.to === selectedNode.id)
      .map((e) => ({ edge: e, source: nodeById.get(e.from) }))
      .filter((x): x is { edge: GraphEdge; source: GraphNode } => Boolean(x.source));
    return { outgoing, incoming };
  }, [graph, selectedNode]);

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm">
        Failed to load architecture graph: {error}
      </div>
    );
  }

  if (!graph) {
    return (
      <div className="rounded-lg border border-fd-border bg-fd-card p-6 text-sm text-fd-muted-foreground">
        Loading architecture graph...
      </div>
    );
  }

  return (
    <div className="not-prose space-y-5" data-testid="architecture-explorer">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-fd-border bg-fd-card px-4 py-3 text-xs text-fd-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Source:{" "}
            <strong className="font-mono text-fd-foreground">
              {graph.sourceRepository}@{graph.sourceTag}
            </strong>
          </span>
          <span>
            Plugin version:{" "}
            <strong className="font-mono text-fd-foreground">
              {graph.pluginVersion}
            </strong>
          </span>
        </div>
        <div>
          <strong className="text-fd-foreground">{graph.nodeCount}</strong> nodes,{" "}
          <strong className="text-fd-foreground">{graph.edgeCount}</strong> edges
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by component type">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-card text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            All ({graph.nodeCount})
          </button>
          {graph.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat.id
                  ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                  : "border-fd-border bg-fd-card text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.color }}
                aria-hidden="true"
              />
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>

        <label className="relative block sm:w-64">
          <span className="sr-only">Filter components</span>
          <Search
            className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-fd-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter nodes..."
            className="w-full rounded-md border border-fd-border bg-fd-background py-1.5 pl-8 pr-3 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid max-h-[540px] grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-fd-border bg-fd-card/50 p-3 sm:grid-cols-2">
          {filteredNodes.length === 0 ? (
            <p className="col-span-full py-8 text-center text-sm text-fd-muted-foreground">
              No components match the current filter.
            </p>
          ) : (
            filteredNodes.map((node) => {
              const cat = categoryMap.get(node.category);
              const isSelected = selectedNode?.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors ${
                    isSelected
                      ? "border-fd-primary bg-fd-card ring-1 ring-fd-primary"
                      : "border-fd-border bg-fd-card hover:border-fd-primary/50"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-fd-foreground">
                      {node.label}
                    </span>
                    {cat && (
                      <span
                        className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        {cat.label}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-fd-muted-foreground">
                    {node.description}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <aside
          aria-label="Selected component details"
          className="rounded-lg border border-fd-border bg-fd-card p-4"
        >
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wide text-fd-muted-foreground">
                  {categoryMap.get(selectedNode.category)?.label ?? selectedNode.category}
                </div>
                <h3 className="mt-1 font-mono text-base font-semibold text-fd-foreground">
                  {selectedNode.label}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">
                  {selectedNode.description}
                </p>
              </div>

              <div className="space-y-1 text-xs">
                <div className="font-medium text-fd-foreground">Repository path</div>
                <code className="block break-all rounded bg-fd-muted px-2 py-1 font-mono text-[11px] text-fd-foreground">
                  {selectedNode.path}
                </code>
              </div>

              {selectedNode.links?.source && (
                <a
                  href={selectedNode.links.source}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-fd-primary hover:underline"
                >
                  View source at {graph.sourceTag}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {connections.outgoing.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-fd-foreground">
                    Outgoing ({connections.outgoing.length})
                  </div>
                  <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
                    {connections.outgoing.map(({ edge, target }) => (
                      <li key={`${edge.from}-${edge.to}-${edge.type}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(target.id)}
                          className="w-full rounded px-2 py-1 text-left font-mono text-[11px] text-fd-foreground hover:bg-fd-accent"
                        >
                          <span className="text-fd-muted-foreground">{edge.type}: </span>
                          {target.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {connections.incoming.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-fd-foreground">
                    Incoming ({connections.incoming.length})
                  </div>
                  <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
                    {connections.incoming.map(({ edge, source }) => (
                      <li key={`${edge.from}-${edge.to}-${edge.type}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(source.id)}
                          className="w-full rounded px-2 py-1 text-left font-mono text-[11px] text-fd-foreground hover:bg-fd-accent"
                        >
                          {source.label}
                          <span className="text-fd-muted-foreground"> ({edge.type})</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-fd-muted-foreground">
              Select a component to inspect its path and connections.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
