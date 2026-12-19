"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

type HostId = "cli" | "vscode" | "app";

interface HostOption {
  id: HostId;
  label: string;
  summary: string;
  commands: string;
  note: string;
}

const HOST_OPTIONS: HostOption[] = [
  {
    id: "cli",
    label: "Copilot CLI",
    summary: "Install both mandatory prerequisites and all four APEX packages with Copilot CLI 1.0.128+.",
    commands: [
      "copilot plugin marketplace add github/awesome-copilot",
      "copilot plugin install microsoft-docs@awesome-copilot",
      "copilot plugin install azure@awesome-copilot",
      "copilot plugin marketplace add jonathan-vella/apex-plugins",
      "copilot plugin install apex@apex-plugins",
      "copilot plugin install apex-diagrams@apex-plugins",
      "copilot plugin install apex-rfi-rfp@apex-plugins",
      "copilot plugin install apex-ops@apex-plugins",
      "copilot plugin list",
    ].join("\n"),
    note: "Installs packages for your active host. To update every installed plugin later, including all APEX and awesome-copilot packages, run copilot plugin update --all, then copilot plugin list.",
  },
  {
    id: "vscode",
    label: "VS Code",
    summary: "Install once with Copilot CLI, then reload VS Code.",
    commands: [
      "copilot plugin marketplace add github/awesome-copilot",
      "copilot plugin install microsoft-docs@awesome-copilot",
      "copilot plugin install azure@awesome-copilot",
      "copilot plugin marketplace add jonathan-vella/apex-plugins",
      "copilot plugin install apex@apex-plugins",
      "copilot plugin install apex-diagrams@apex-plugins",
      "copilot plugin install apex-rfi-rfp@apex-plugins",
      "copilot plugin install apex-ops@apex-plugins",
    ].join("\n"),
    note: "VS Code discovers the shared ~/.copilot/installed-plugins/ store automatically. Update every installed plugin with copilot plugin update --all, verify with copilot plugin list, and do not install a second copy inside VS Code.",
  },
  {
    id: "app",
    label: "Copilot App",
    summary: "Install once with Copilot CLI, then open a repository in GitHub Copilot App.",
    commands: [
      "copilot plugin marketplace add github/awesome-copilot",
      "copilot plugin install microsoft-docs@awesome-copilot",
      "copilot plugin install azure@awesome-copilot",
      "copilot plugin marketplace add jonathan-vella/apex-plugins",
      "copilot plugin install apex@apex-plugins",
      "copilot plugin install apex-diagrams@apex-plugins",
      "copilot plugin install apex-rfi-rfp@apex-plugins",
      "copilot plugin install apex-ops@apex-plugins",
    ].join("\n"),
    note: "Copilot App reads the same ~/.copilot/installed-plugins/ store. Update every installed plugin with copilot plugin update --all, verify with copilot plugin list, then start a session and invoke APEX or /apex-health.",
  },
];

export function InstallSwitcher() {
  const [activeHost, setActiveHost] = useState<HostId>("cli");
  const [copied, setCopied] = useState(false);

  const current =
    HOST_OPTIONS.find((item) => item.id === activeHost) ?? HOST_OPTIONS[0];

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(current.commands);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="min-w-0 border border-fd-border bg-fd-card"
      data-testid="install-switcher"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/50 px-3 py-2">
        <div
          className="inline-flex items-center gap-1"
          role="tablist"
          aria-label="Choose GitHub Copilot host"
        >
          {HOST_OPTIONS.map((option) => {
            const selected = option.id === activeHost;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                id={`tab-${option.id}`}
                aria-selected={selected}
                aria-controls={`panel-${option.id}`}
                onClick={() => setActiveHost(option.id)}
                className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring ${
                  selected
                    ? "bg-fd-primary text-fd-primary-foreground"
                    : "text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={copyCommands}
          aria-label="Copy install commands"
          className="inline-flex items-center gap-1.5 border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-fd-foreground transition-colors hover:bg-fd-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-fd-foreground" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      <div
        id={`panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        className="space-y-3 p-4"
      >
        <p className="text-xs text-fd-muted-foreground">{current.summary}</p>
        <div
          tabIndex={0}
          role="region"
          aria-label="Install commands"
          className="flex items-start gap-2.5 overflow-x-auto border border-fd-border bg-fd-background p-3.5 font-mono text-xs leading-6 text-fd-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
        >
          <Terminal
            className="mt-1 h-4 w-4 shrink-0 text-fd-muted-foreground"
            aria-hidden="true"
          />
          <pre className="m-0 whitespace-pre">{current.commands}</pre>
        </div>
        <p className="text-xs leading-relaxed text-fd-muted-foreground">{current.note}</p>
      </div>
    </div>
  );
}
