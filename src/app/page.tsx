import Link from "next/link";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/layout.shared";
import { InstallSwitcher } from "@/components/InstallSwitcher";
import {
  ArrowRight,
  ArrowUpRight,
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
    index: "01",
    icon: Blocks,
    title: "Agent Plugins 1.0.0",
    body: "Install once from jonathan-vella/apex-plugins into any repository. No template repo clone and no required dev container.",
    href: "/docs/architecture/plugin-architecture/",
  },
  {
    index: "02",
    icon: Server,
    title: "8 apex-mcp tools and 44 Azure namespaces",
    body: "Local stdio apex-mcp handles workflow state, pricing, and IaC checks. Pinned @azure/mcp@3.0.0 runs read-only across 44 namespaces.",
    href: "/docs/architecture/mcp-servers/",
  },
  {
    index: "03",
    icon: Calculator,
    title: "Deterministic 2-call pricing engine",
    body: "apex_cost queries the public Azure Retail Prices API with 24-hour local caching, meter hashes, and 6-decimal rounding.",
    href: "/docs/architecture/pricing-engine/",
  },
  {
    index: "04",
    icon: Database,
    title: "Three-store storage contract",
    body: "Project state stays in agent-output/<project>/_meta/, derived FTS5 recall lives in PLUGIN_DATA, and private policy stays in XDG state.",
    href: "/docs/architecture/storage-contract/",
  },
  {
    index: "05",
    icon: ShieldCheck,
    title: "pretool-guard.mjs safety hook",
    body: "Blocks mutating az, azd, and terraform commands in APEX workspaces until Step 6 is in_progress and explicit human approval is recorded.",
    href: "/docs/architecture/security-guard/",
  },
  {
    index: "06",
    icon: FileSearch,
    title: "Standalone WAF and RFI/RFP",
    body: "Run /apex-waf-assess for read-only brownfield assessments or /apex-rfi-rfp for compliance matrices and BoQ verification.",
    href: "/docs/workflows/waf-assessment/",
  },
];

function SectionCrosshairs() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7px] -left-[5px] z-10 select-none font-mono text-[11px] leading-none text-fd-muted-foreground/70"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7px] -right-[5px] z-10 select-none font-mono text-[11px] leading-none text-fd-muted-foreground/70"
      >
        +
      </span>
    </>
  );
}

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto w-full max-w-6xl overflow-x-clip border-x border-fd-border">
        <section className="relative border-b border-fd-border px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <SectionCrosshairs />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center">
            <div className="min-w-0 space-y-6">
              <div className="inline-flex items-center gap-2 border border-fd-border bg-fd-card px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                <span>Agent Plugins 1.0.0</span>
                <span aria-hidden="true">/</span>
                <span className="normal-case text-fd-foreground">apex@apex-plugins</span>
              </div>

              <h1 className="text-3xl font-medium tracking-tight text-fd-foreground sm:text-5xl sm:leading-[1.08]">
                Plan, govern, and verify Azure infrastructure in GitHub Copilot.
              </h1>

              <p className="max-w-xl text-sm leading-7 text-fd-muted-foreground sm:text-base">
                APEX is a GitHub Copilot plugin for Azure platform engineering. One visible
                orchestrator coordinates 12 hidden specialists, adversarial rubber-duck reviews,
                live Azure Policy checks, and deterministic retail pricing before any cloud write.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/docs/start-here/quickstart/"
                  className="inline-flex items-center gap-2 bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/docs/architecture/explorer/"
                  className="group relative inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background"
                >
                  <span
                    aria-hidden="true"
                    className="apex-hatch pointer-events-none absolute inset-0 opacity-[0.05] transition-opacity group-hover:opacity-[0.1]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-1.5 -right-1.5 top-0 h-px bg-fd-foreground/20 transition-colors group-hover:bg-fd-foreground/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-1.5 -right-1.5 bottom-0 h-px bg-fd-foreground/20 transition-colors group-hover:bg-fd-foreground/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1.5 -top-1.5 left-0 w-px bg-fd-foreground/20 transition-colors group-hover:bg-fd-foreground/35"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1.5 -top-1.5 right-0 w-px bg-fd-foreground/20 transition-colors group-hover:bg-fd-foreground/35"
                  />
                  <span className="relative">Architecture Explorer</span>
                </Link>
              </div>
            </div>

            <InstallSwitcher />
          </div>
        </section>

        <section
          aria-labelledby="workflow-heading"
          className="relative border-b border-fd-border px-5 py-12 sm:px-8 lg:px-12"
        >
          <SectionCrosshairs />
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-widest text-fd-muted-foreground">
                01 / Workflow
              </p>
              <h2
                id="workflow-heading"
                className="text-2xl font-medium tracking-tight text-fd-foreground"
              >
                Seven-step delivery workflow
              </h2>
              <p className="max-w-2xl text-sm text-fd-muted-foreground">
                APEX gates each transition with structured artifacts, policy reconciliation, and explicit human approval before Step 6.
              </p>
            </div>
            <Link
              href="/docs/workflows/delivery/"
              className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-fd-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
            >
              Read full workflow
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ol className="grid grid-cols-2 gap-px border border-fd-border bg-fd-border sm:grid-cols-4 lg:grid-cols-8">
            {WORKFLOW_STEPS.map((item) => (
              <li key={item.step} className="bg-fd-card">
                <Link
                  href={`/docs/workflows/delivery/#${item.anchor}`}
                  className="group flex h-full flex-col justify-between p-3.5 transition-colors hover:bg-fd-accent/60 focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-fd-muted-foreground group-hover:text-fd-foreground">
                    Step {item.step}
                  </span>
                  <span className="mt-3 text-sm font-medium text-fd-foreground">
                    {item.title}
                  </span>
                  <span className="mt-1.5 font-mono text-[11px] leading-snug text-fd-muted-foreground">
                    {item.agent}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="capabilities-heading"
          className="relative border-b border-fd-border px-5 py-12 sm:px-8 lg:px-12"
        >
          <SectionCrosshairs />
          <div className="mb-6 space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-fd-muted-foreground">
              02 / Capabilities
            </p>
            <h2
              id="capabilities-heading"
              className="text-2xl font-medium tracking-tight text-fd-foreground"
            >
              Built for repeatable Azure delivery
            </h2>
            <p className="max-w-2xl text-sm text-fd-muted-foreground">
              Deterministic local MCP tools pair with read-only Azure discovery so plans stay grounded in live policy and retail pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-px border border-fd-border bg-fd-border sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group flex flex-col justify-between bg-fd-card p-6 transition-colors hover:bg-fd-accent/50 focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-fd-muted-foreground">
                        {card.index}
                      </span>
                      <div className="inline-flex h-8 w-8 items-center justify-center border border-fd-border bg-fd-background text-fd-foreground">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="text-base font-medium tracking-tight text-fd-foreground">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-6 text-fd-muted-foreground">
                      {card.body}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-fd-foreground group-hover:underline">
                    Read docs
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="ecosystem-heading"
          className="relative px-5 py-12 sm:px-8 lg:px-12"
        >
          <div className="relative overflow-hidden border border-fd-border bg-fd-card p-6 sm:p-8">
            <span
              aria-hidden="true"
              className="apex-hatch pointer-events-none absolute inset-y-0 right-0 hidden w-40 opacity-[0.04] lg:block"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-fd-muted-foreground">
                  03 / Ecosystem
                </p>
                <h2
                  id="ecosystem-heading"
                  className="text-lg font-medium tracking-tight text-fd-foreground"
                >
                  APEX ecosystem
                </h2>
                <p className="max-w-xl text-sm text-fd-muted-foreground">
                  Hands-on labs and partner modernization content live on companion sites during the legacy-to-vNext transition.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="https://microhack.apexops.pro"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-fd-border bg-fd-background px-3.5 py-2 font-mono text-xs text-fd-foreground transition-colors hover:bg-fd-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  microhack.apexops.pro
                  <ArrowUpRight className="h-3.5 w-3.5 text-fd-muted-foreground" aria-hidden="true" />
                </a>
                <a
                  href="https://factory.apexops.pro"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-fd-border bg-fd-background px-3.5 py-2 font-mono text-xs text-fd-foreground transition-colors hover:bg-fd-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  factory.apexops.pro
                  <ArrowUpRight className="h-3.5 w-3.5 text-fd-muted-foreground" aria-hidden="true" />
                </a>
                <Link
                  href="/docs/reference/ecosystem/"
                  className="inline-flex items-center gap-1.5 bg-fd-primary px-3.5 py-2 font-mono text-xs text-fd-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  Status and downloads
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </HomeLayout>
  );
}
