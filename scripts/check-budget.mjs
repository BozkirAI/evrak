import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const MAX_INITIAL_JS_GZIP_BYTES = 60 * 1024; // 60 kB strict budget
const distDir = resolve(process.cwd(), "dist");
const htmlPath = resolve(distDir, "index.html");

const html = readFileSync(htmlPath, "utf8");

// Find all initial JS assets referenced in dist/index.html (<script src="..."> and <link rel="modulepreload" href="...">)
const jsMatches = new Set();
for (const regex of [
  /<script[^>]+src="([^"]+\.js)"/g,
  /<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g,
]) {
  let match;
  while ((match = regex.exec(html)) !== null) {
    jsMatches.add(match[1]);
  }
}

const cssMatches = new Set();
const cssRegex = /<link[^>]+rel="stylesheet"[^>]+href="([^"]+\.css)"/g;
let cssMatch;
while ((cssMatch = cssRegex.exec(html)) !== null) {
  cssMatches.add(cssMatch[1]);
}

function measureFile(relHref) {
  const cleanRel = relHref.replace(/^\.\//, "").replace(/^\//, "");
  const fullPath = resolve(distDir, cleanRel);
  const content = readFileSync(fullPath);
  const gzipped = gzipSync(content, { level: 9 });
  return {
    file: cleanRel,
    rawBytes: statSync(fullPath).size,
    gzipBytes: gzipped.length,
  };
}

const jsEntries = [...jsMatches].map(measureFile);
const cssEntries = [...cssMatches].map(measureFile);

const totalJsRaw = jsEntries.reduce((s, e) => s + e.rawBytes, 0);
const totalJsGzip = jsEntries.reduce((s, e) => s + e.gzipBytes, 0);
const totalCssGzip = cssEntries.reduce((s, e) => s + e.gzipBytes, 0);

const kb = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

console.log("=== BozkırEdu Evrak Bundle Budget Check ===");
for (const entry of jsEntries) {
  console.log(`  JS  ${entry.file}: raw ${kb(entry.rawBytes)} | gzip ${kb(entry.gzipBytes)}`);
}
for (const entry of cssEntries) {
  console.log(`  CSS ${entry.file}: raw ${kb(entry.rawBytes)} | gzip ${kb(entry.gzipBytes)}`);
}
console.log(
  `Initial JS Total: raw ${kb(totalJsRaw)} | gzip ${kb(totalJsGzip)} (budget < ${kb(MAX_INITIAL_JS_GZIP_BYTES)})`
);
console.log(`Initial CSS Total: gzip ${kb(totalCssGzip)}`);

if (jsEntries.length === 0) {
  console.error("FAIL: No initial JS bundles found in dist/index.html.");
  process.exit(1);
}

if (totalJsGzip >= MAX_INITIAL_JS_GZIP_BYTES) {
  console.error(
    `FAIL: Initial JS gzip (${kb(totalJsGzip)}) exceeded the ${kb(MAX_INITIAL_JS_GZIP_BYTES)} budget.`
  );
  process.exit(1);
}

console.log("PASS: Initial JS gzip is within the < 60 kB budget.");
