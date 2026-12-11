import Link from "next/link";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/layout.shared";
import { InstallSwitcher } from "@/components/InstallSwitcher";
import {
  ArrowRight,
  Blocks,
  Calculator,
  Database,
  FileSearch,
  Server,
  ShieldCheck,
} from "lucide-react";

const WORKFLOW_STEPS = [
  { step: "1", title: "Requirements", agent: "requirements", anchor: "step-1-requirements" },
  { step: "2", title: "Architecture", agent: "architect + cost-estimate", anchor: "step-2-architecture" },
  { step: "3", title: "Design", agent: "design (optional)", anchor: "step-3-design" },
  { step: "3.5", title: "Governance", agent: "governance", anchor: "step-35-governance" },
  { step: "4", title: "IaC Plan", agent: "iac-planner", anchor: "step-4-iac-plan" },
  { step: "5", title: "CodeGen", agent: "codegen + iac-validate", anchor: "step-5-codegen" },
  { step: "6", title: "Deploy", agent: "deploy + preview + policy", anchor: "step-6-deploy" },
  { step: "7", title: "As-Built", agent: "as-built", anchor: "step-7-as-built" },
];

const CAPABILITIES = [
  {
    icon: Blocks,
    title: "Agent Plugins 1.0.0",
    body: "Install once from jonathan-vella/apex-plugins into any repository. No template repo clone and no required dev container.",
    href: "/docs/architecture/plugin-architecture/",
  },
  {
    icon: Server,
    title: "8 apex-mcp tools and 44 Azure namespaces",
    body: "Local stdio apex-mcp handles workflow state, pricing, and IaC checks. Pinned @azure/mcp@3.0.0 runs read-only across 44 namespaces.",
    href: "/docs/architecture/mcp-servers/",
  },
  {
    icon: Calculator,
    title: "Deterministic 2-call pricing engine",
    body: "apex_cost queries the public Azure Retail Prices API with 24-hour local caching, meter hashes, and 6-decimal rounding.",
    href: "/docs/architecture/pricing-engine/",
  },
  {
    icon: Database,
    title: "Three-store storage contract",
    body: "Project state stays in agent-output/<project>/_meta/, derived FTS5 recall lives in PLUGIN_DATA, and private policy stays in XDG state.",
    href: "/docs/architecture/storage-contract/",
  },
  {
    icon: ShieldCheck,
    title: "pretool-guard.mjs safety hook",
    body: "Blocks mutating az, azd, and terraform commands in APEX workspaces until Step 6 is in_progress and explicit human approval is recorded.",
    href: "/docs/architecture/security-guard/",
  },
  {
    icon: FileSearch,
    title: "Standalone WAF and RFI/RFP",
    body: "Run /apex-waf-assess for read-only brownfield assessments or /apex-rfi-rfp for compliance matrices and BoQ verification.",
    href: "/docs/workflows/waf-assessment/",
  },
];

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-3 py-1 text-xs font-medium text-fd-muted-foreground">
              <span>Agent Plugins 1.0.0</span>
              <span aria-hidden="true">/</span>
              <span className="font-mono text-fd-foreground">apex@apex-plugins</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-fd-foreground sm:text-5xl">
              Plan, govern, and verify Azure infrastructure in GitHub Copilot.
            </h1>

            <p className="max-w-xl text-base leading-7 text-fd-muted-foreground">
              APEX is a GitHub Copilot plugin for Azure platform engineering. One visible
              orchestrator coordinates 12 hidden specialists, adversarial rubber-duck reviews,
              live Azure Policy checks, and deterministic retail pricing before any cloud write.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/docs/start-here/quickstart/"
                className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
              >
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/docs/architecture/explorer/"
                className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-card px-4 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
              >
                Architecture Explorer
              </Link>
            </div>
          </div>

          <InstallSwitcher />
        </section>

        <section aria-labelledby="workflow-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="workflow-heading" className="text-2xl font-semibold tracking-tight text-fd-foreground">
                Seven-step delivery workflow
              </h2>
              <p className="mt-1 text-sm text-fd-muted-foreground">
                APEX gates each transition with structured artifacts, policy reconciliation, and explicit human approval before Step 6.
              </p>
            </div>
            <Link
              href="/docs/workflows/delivery/"
              className="text-sm font-medium text-fd-primary hover:underline"
            >
              Read full workflow
            </Link>
          </div>

          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {WORKFLOW_STEPS.map((item) => (
              <li key={item.step}>
                <Link
                  href={`/docs/workflows/delivery/#${item.anchor}`}
                  className="flex h-full flex-col justify-between rounded-lg border border-fd-border bg-fd-card p-3 transition-colors hover:border-fd-primary"
                >
                  <span className="font-mono text-xs font-semibold text-fd-primary">
                    Step {item.step}
                  </span>
                  <span className="mt-2 text-sm font-semibold text-fd-foreground">
                    {item.title}
                  </span>
                  <span className="mt-1 text-[11px] text-fd-muted-foreground">
                    {item.agent}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="capabilities-heading" className="space-y-4">
          <div>
            <h2 id="capabilities-heading" className="text-2xl font-semibold tracking-tight text-fd-foreground">
              Built for repeatable Azure delivery
            </h2>
            <p className="mt-1 text-sm text-fd-muted-foreground">
              Deterministic local MCP tools pair with read-only Azure discovery so plans stay grounded in live policy and retail pricing.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-xl border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary"
                >
                  <div className="space-y-2.5">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-fd-primary/10 text-fd-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-fd-foreground">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-6 text-fd-muted-foreground">
                      {card.body}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-fd-primary group-hover:underline">
                    Read docs
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="ecosystem-heading"
          className="rounded-xl border border-fd-border bg-fd-card p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 id="ecosystem-heading" className="text-lg font-semibold text-fd-foreground">
                APEX ecosystem
              </h2>
              <p className="text-sm text-fd-muted-foreground">
                Hands-on labs and partner modernization content live on companion sites during the legacy-to-vNext transition.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://microhack.apexops.pro"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-fd-border bg-fd-background px-3.5 py-2 text-xs font-medium text-fd-foreground hover:border-fd-primary"
              >
                microhack.apexops.pro
              </a>
              <a
                href="https://factory.apexops.pro"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-fd-border bg-fd-background px-3.5 py-2 text-xs font-medium text-fd-foreground hover:border-fd-primary"
              >
                factory.apexops.pro
              </a>
              <Link
                href="/docs/reference/ecosystem/"
                className="rounded-lg bg-fd-primary/10 px-3.5 py-2 text-xs font-medium text-fd-primary hover:bg-fd-primary/20"
              >
                Status and downloads
              </Link>
            </div>
          </div>
        </section>
      </main>
    </HomeLayout>
  );
}
