import { createHmac } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { setTimeout } from "node:timers/promises";

const site = "https://pizza.make-la.de";
const commit = process.env.GITHUB_SHA;
const run = Number(process.env.GITHUB_RUN_NUMBER);
const secret = process.env.IONOS_DEPLOY_SECRET;
if (!commit?.match(/^[a-f0-9]{40}$/) || !Number.isSafeInteger(run) || run < 1 || !secret) {
  throw new Error("Missing GitHub build metadata or IONOS deployment secret.");
}

const files = {};
for (const entry of await readdir("dist", { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  if (!entry.isFile()) throw new Error("The build must contain regular files only.");
  const path = join(entry.parentPath, entry.name);
  files[relative("dist", path)] = (await readFile(path)).toString("base64");
}

const body = JSON.stringify({ commit, run, files });
const signature = createHmac("sha256", secret).update(body).digest("hex");
const response = await fetch(`${site}/deploy.php`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Hub-Signature-256": `sha256=${signature}` },
  body,
  redirect: "error",
  signal: AbortSignal.timeout(30_000),
});
if (!response.ok || (await response.json()).commit !== commit) {
  throw new Error(`IONOS did not activate commit ${commit} (HTTP ${response.status}).`);
}

const index = await readFile("dist/index.html", "utf8");
for (let attempt = 0; attempt < 5; attempt++) {
  try {
    const query = `commit=${commit}&attempt=${attempt}`;
    const [release, page] = await Promise.all([
      fetch(`${site}/release.json?${query}`, { signal: AbortSignal.timeout(8_000) }),
      fetch(`${site}/?${query}`, { signal: AbortSignal.timeout(8_000) }),
    ]);
    if (release.ok && (await release.json()).commit === commit && page.ok && (await page.text()) === index) {
      console.log(`IONOS is serving ${commit} over HTTPS.`);
      process.exit(0);
    }
  } catch (error) {
    console.warn(`HTTPS check ${attempt + 1} failed: ${error.message}`);
  }
  await setTimeout(2000);
}

throw new Error(`The active HTTPS site did not match commit ${commit}.`);
