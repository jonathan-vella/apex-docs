#!/usr/bin/env node
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REDIRECTS } from "./redirects.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outDir = join(root, "out");
const origin = "https://apexops.pro";

if (!existsSync(outDir)) {
  throw new Error(`Static export directory not found at ${outDir}. Run next build first.`);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderRedirectHtml(target) {
  const canonical = `${origin}${target.split("#")[0]}`;
  const safeTarget = escapeHtml(target);
  const safeCanonical = escapeHtml(canonical);
  const jsonTarget = JSON.stringify(target);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Redirecting to ${safeTarget}</title>
    <link rel="canonical" href="${safeCanonical}" />
    <meta http-equiv="refresh" content="0; url=${safeTarget}" />
    <script>
      (function () {
        var target = ${jsonTarget};
        var hash = window.location.hash || "";
        var destination = hash ? target.split("#")[0] + hash : target;
        window.location.replace(destination);
      })();
    </script>
  </head>
  <body>
    <main>
      <p>Redirecting to <a href="${safeTarget}">${safeTarget}</a>.</p>
    </main>
  </body>
</html>
`;
}

let written = 0;
for (const [from, to] of Object.entries(REDIRECTS)) {
  const cleanFrom = from.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!cleanFrom) {
    throw new Error(`Refusing to overwrite site root with redirect from "${from}".`);
  }
  const dir = join(outDir, cleanFrom);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), renderRedirectHtml(to), "utf8");
  written++;
}

console.log(`Emitted ${written} static redirect stubs into ${outDir}.`);
