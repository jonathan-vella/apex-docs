import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { REDIRECTS } from "../../scripts/redirects.mjs";

const sourcePin = JSON.parse(
  readFileSync(join(process.cwd(), "apex-source.json"), "utf8"),
);

test.describe("APEX Fumadocs static export verification", () => {
  test("landing page renders hero, install switcher, 7-step workflow, and bento cards", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Plan, govern, and verify Azure infrastructure/i,
      }),
    ).toBeVisible();

    const switcher = page.getByTestId("install-switcher");
    for (const command of [
      "copilot plugin install microsoft-docs@awesome-copilot",
      "copilot plugin install azure@awesome-copilot",
      "copilot plugin marketplace add jonathan-vella/apex-plugins",
      "copilot plugin install apex@apex-plugins",
      "copilot plugin install apex-diagrams@apex-plugins",
      "copilot plugin install apex-rfi-rfp@apex-plugins",
      "copilot plugin install apex-ops@apex-plugins",
      "copilot plugin update --all",
      "copilot plugin list",
    ]) {
      await expect(switcher).toContainText(command);
    }
    await switcher.getByRole("tab", { name: "VS Code" }).click();
    await expect(switcher).toContainText("shared ~/.copilot/installed-plugins/");
    await switcher.getByRole("tab", { name: "Copilot App" }).click();
    await expect(switcher).toContainText("GitHub Copilot App");

    await expect(
      page.getByRole("heading", { name: "Seven-step delivery workflow" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Step 3\.5/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "microhack.apexops.pro" })).toBeVisible();
    await expect(page.getByRole("link", { name: "factory.apexops.pro" })).toBeVisible();
  });

  test("Orama static search index serves results and live search dialog finds pages", async ({
    page,
    request,
  }) => {
    const res = await request.get("/api/search.json");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("pretool-guard");
    expect(body).toContain("/docs/reference/skills");
    expect(body).toContain("apex-adapt-archetype");

    await page.goto("/docs/start-here/quickstart/");
    const searchBtn = page.getByRole("button", { name: /search/i }).first();
    await searchBtn.click();
    const input = page.getByPlaceholder(/search/i).first();
    await input.fill("pretool-guard");
    await expect(
      page.getByRole("dialog").getByText(/Security and pretool-guard/i).first(),
    ).toBeVisible({ timeout: 10000 });

    await input.fill("apex-adapt-archetype");
    await expect(
      page.getByRole("dialog").getByText(/Skills and slash commands/i).first(),
    ).toBeVisible({ timeout: 10000 });
  });

  test("legacy redirects and /architecture-explorer.html work and preserve #hash fragments", async ({
    page,
    request,
  }) => {
    await page.goto("/concepts/workflow/#step-6-deploy");
    await page.waitForURL(/\/docs\/workflows\/delivery\/#step-6-deploy$/);
    await expect(page.locator("#step-6-deploy")).toBeVisible();

    await page.goto("/guides/troubleshooting/#custom-hash");
    await page.waitForURL(/\/docs\/workflows\/health-diagnostics\/#custom-hash$/);

    await page.goto("/demo/02-architecture/");
    await page.waitForURL(/\/docs\/workflows\/delivery\/#step-2-architecture$/);

    await page.goto("/reference/architecture-explorer/");
    await page.waitForURL(/\/docs\/architecture\/explorer\/$/);

    await page.goto("/architecture-explorer.html");
    await page.waitForURL(/\/docs\/architecture\/explorer\/$/);

    // Verify every unique redirect destination and fragment in scripts/redirects.mjs resolves
    const uniqueTargets = [...new Set(Object.values(REDIRECTS))];
    for (const target of uniqueTargets) {
      const [pathname, fragment] = target.split("#");
      const res = await request.get(pathname);
      expect(res.status(), `Redirect target ${pathname} should return 200`).toBe(200);
      if (fragment) {
        const html = await res.text();
        expect(
          html.includes(`id="${fragment}"`),
          `Redirect target ${pathname} missing fragment #${fragment}`,
        ).toBe(true);
      }
    }
  });

  test("preserved downloads, schemas, CNAME, and .nojekyll return 200", async ({
    request,
    baseURL,
  }) => {
    const isLocalServer =
      !baseURL || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(baseURL);
    const assets = [
      "/downloads/apex.PPTX",
      "/downloads/agentic-infraops.PPTX",
      "/downloads/bmit-2026.zip",
      "/schemas/session-state.schema.json",
      "/schemas/cost-estimate.schema.json",
      "/schemas/governance-baseline.schema.json",
      "/CNAME",
      // GitHub Pages intentionally returns 404 for dotfiles such as /.nojekyll.
      ...(isLocalServer ? ["/.nojekyll"] : []),
      "/architecture-explorer-graph.json",
    ];

    for (const asset of assets) {
      const response = await request.get(asset);
      expect(response.status(), `Expected 200 for ${asset}`).toBe(200);
    }

    const schema = await (await request.get("/schemas/session-state.schema.json")).json();
    expect(schema.$schema).toContain("json-schema.org");
    expect(schema.type).toBe("object");
  });

  test("Architecture Explorer loads pinned release graph with all /apex-* edges and filters nodes", async ({
    page,
    request,
  }) => {
    const graphRes = await request.get("/architecture-explorer-graph.json");
    expect(graphRes.status()).toBe(200);
    const graph = await graphRes.json();
    expect(sourcePin.tag).toBe("v1.9.0");
    expect(sourcePin.commit).toBe(
      "5debed2ff9078b47ce3e9d93d981cf5ea6e23044",
    );
    expect(graph.sourceTag).toBe(sourcePin.tag);
    expect(graph.sourceCommit).toBe(sourcePin.commit);
    expect(
      graph.categories.find((category) => category.id === "package")?.count,
    ).toBe(4);
    expect(
      graph.categories.find((category) => category.id === "workflow")?.count,
    ).toBe(8);
    expect(graph.categories.find((category) => category.id === "skill")?.count).toBe(
      10,
    );
    for (const packageName of [
      "apex",
      "apex-diagrams",
      "apex-rfi-rfp",
      "apex-ops",
    ]) {
      expect(graph.nodes.some((node) => node.id === `package:${packageName}`)).toBe(
        true,
      );
    }
    expect(graph.nodes.some((node) => node.id === "mcp:apex-azure-mcp")).toBe(
      false,
    );
    expect(
      graph.edges.some(
        (e) => e.from === "agent:apex" && e.to === "skill:apex-github-operations",
      ),
    ).toBe(true);
    expect(
      graph.edges.some(
        (e) => e.from === "agent:apex" && e.to === "skill:apex-adapt-archetype",
      ),
    ).toBe(true);

    await page.goto("/docs/architecture/explorer/");
    const explorer = page.getByTestId("architecture-explorer");
    await expect(explorer).toContainText(
      `${sourcePin.repository}@${sourcePin.tag}`,
    );
    await explorer.getByRole("button", { name: /^apex-mcp tool \(8\)$/i }).click();
    await expect(explorer.getByRole("button", { name: /apex_cost/i })).toBeVisible();
  });

  test("Skills and slash commands reference page renders four-package workflows", async ({
    page,
  }) => {
    await page.goto("/docs/reference/skills/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Skills and slash commands/i }),
    ).toBeVisible();
    await expect(page.locator("main")).toContainText("/apex-adapt-archetype");
    await expect(page.locator("main")).toContainText("/apex-github-operations");
    await expect(page.locator("main")).toContainText("apex-diagrams");
    await expect(page.locator("main")).toContainText("apex-rfi-rfp");
    await expect(page.locator("main")).toContainText("apex-ops");
    await expect(page.locator("main")).not.toContainText("apex-azure-aigateway");
    await expect(page.locator("main")).not.toContainText("apex-azure-mcp");
  });

  test("key pages have zero critical or serious axe violations in both light and dark modes", async ({
    browser,
  }) => {
    const routes = [
      "/",
      "/docs/start-here/quickstart/",
      "/docs/workflows/delivery/",
      "/docs/architecture/explorer/",
    ];

    for (const colorScheme of ["light", "dark"]) {
      const context = await browser.newContext({ colorScheme });
      const page = await context.newPage();
      try {
        for (const route of routes) {
          await page.goto(route);
          await page.waitForLoadState("networkidle");
          const results = await new AxeBuilder({ page }).analyze();
          const serious = results.violations.filter((v) =>
            ["critical", "serious"].includes(v.impact || ""),
          );
          expect(
            serious,
            `Axe violations (${colorScheme}) on ${route}: ${JSON.stringify(
              serious.map((v) => ({ id: v.id, impact: v.impact, help: v.help })),
            )}`,
          ).toEqual([]);
        }
      } finally {
        await context.close();
      }
    }
  });

  test("theme toggle switches monochrome palette and persists across home and docs", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    try {
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

      const themeToggle = page.getByRole("button", { name: /toggle theme/i }).first();
      if (!(await themeToggle.isVisible())) {
        await page.getByRole("button", { name: /toggle menu/i }).click();
      }
      await themeToggle.click();
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);

      await page.goto("/docs/start-here/quickstart/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);

      await page.reload();
      await page.waitForLoadState("networkidle");
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);

      const darkBg = await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      );
      expect(darkBg).toBe("rgb(10, 10, 10)");
    } finally {
      await context.close();
    }
  });

  test("landing page has no horizontal overflow across viewports and supports keyboard interactions", async ({
    page,
  }) => {
    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    }

    const switcher = page.getByTestId("install-switcher");
    const vscodeTab = switcher.getByRole("tab", { name: "VS Code" });
    await vscodeTab.focus();
    await expect(vscodeTab).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(vscodeTab).toHaveAttribute("aria-selected", "true");

    const copyBtn = switcher.getByRole("button", { name: /copy install commands/i });
    await copyBtn.focus();
    await expect(copyBtn).toBeFocused();

    const visibleCrosshairs = await page.evaluate(() =>
      Array.from(document.querySelectorAll("span"))
        .filter((el) => el.textContent?.trim() === "+")
        .every((el) => el.getAttribute("aria-hidden") === "true"),
    );
    expect(visibleCrosshairs).toBe(true);
  });
});
