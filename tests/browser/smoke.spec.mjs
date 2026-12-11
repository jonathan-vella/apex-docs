import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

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
    await expect(switcher).toContainText(
      "copilot plugin marketplace add jonathan-vella/apex-plugins",
    );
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

    await page.goto("/docs/start-here/quickstart/");
    const searchBtn = page.getByRole("button", { name: /search/i }).first();
    await searchBtn.click();
    const input = page.getByPlaceholder(/search/i).first();
    await input.fill("pretool-guard");
    await expect(
      page.getByRole("dialog").getByText(/Security and pretool-guard/i).first(),
    ).toBeVisible({ timeout: 10000 });
  });

  test("legacy redirects work and preserve #hash fragments", async ({ page }) => {
    await page.goto("/concepts/workflow/#step-6-deploy");
    await page.waitForURL(/\/docs\/workflows\/delivery\/#step-6-deploy$/);
    await expect(page.locator("#step-6-deploy")).toBeVisible();

    await page.goto("/guides/troubleshooting/#custom-hash");
    await page.waitForURL(/\/docs\/workflows\/health-diagnostics\/#custom-hash$/);

    await page.goto("/demo/02-architecture/");
    await page.waitForURL(/\/docs\/workflows\/delivery\/#step-2-architecture$/);

    await page.goto("/reference/architecture-explorer/");
    await page.waitForURL(/\/docs\/architecture\/explorer\/$/);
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

  test("Architecture Explorer loads v1.5.1 graph and filters nodes", async ({
    page,
  }) => {
    await page.goto("/docs/architecture/explorer/");
    const explorer = page.getByTestId("architecture-explorer");
    await expect(explorer).toContainText("jonathan-vella/apex-plugins@v1.5.1");
    await explorer.getByRole("button", { name: /^apex-mcp tool \(8\)$/i }).click();
    await expect(explorer.getByRole("button", { name: /apex_cost/i })).toBeVisible();
  });

  test("key pages have zero critical or serious axe accessibility violations", async ({
    page,
  }) => {
    for (const route of [
      "/",
      "/docs/start-here/quickstart/",
      "/docs/workflows/delivery/",
      "/docs/architecture/explorer/",
    ]) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact || ""),
      );
      expect(
        serious,
        `Axe violations on ${route}: ${JSON.stringify(
          serious.map((v) => ({ id: v.id, impact: v.impact, help: v.help })),
        )}`,
      ).toEqual([]);
    }
  });
});
