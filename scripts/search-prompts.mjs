#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const dataPath = path.join(rootDir, "data", "videos.json");

const args = process.argv.slice(2);
const opts = {
  query: null,
  category: null,
  tag: null,
  remakeOnly: false,
  limit: 15,
  show: null,
  stats: false,
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--query" && args[i + 1]) opts.query = args[++i].toLowerCase();
  else if (a === "--category" && args[i + 1]) opts.category = args[++i].toLowerCase();
  else if (a === "--tag" && args[i + 1]) opts.tag = args[++i].toLowerCase();
  else if (a === "--remake-only") opts.remakeOnly = true;
  else if (a === "--limit" && args[i + 1]) opts.limit = Math.max(1, parseInt(args[++i], 10) || 15);
  else if (a === "--show" && args[i + 1]) opts.show = args[++i];
  else if (a === "--stats") opts.stats = true;
  else if (a === "--help" || a === "-h") {
    console.log(`Usage: node scripts/search-prompts.mjs [options]
  --stats               Show dataset totals, categories, and top tech tags
  --query <text>        Case-insensitive match in slug, author, category, tech_tags, or prompt
  --category <cat>      Filter by category (motion | explainer | 3d | interactive)
  --tag <tag>           Filter by tech tag (canvas | svg | threejs | shader | gsap | css | audio | ...)
  --remake-only         Only include entries with a live Skillry remake
  --limit <n>           Max results to print (default: 15)
  --show <slug>         Show full metadata, prompt text, and prompts/<slug>.md path`);
    process.exit(0);
  }
}

const videos = JSON.parse(fs.readFileSync(dataPath, "utf8"));

if (opts.stats) {
  const cats = {};
  const tags = {};
  let remakes = 0;
  for (const v of videos) {
    cats[v.category] = (cats[v.category] || 0) + 1;
    if (v.has_remake) remakes++;
    for (const t of v.tech_tags || []) tags[t] = (tags[t] || 0) + 1;
  }
  console.log(`Total entries: ${videos.length} (with live remake: ${remakes})`);
  console.log("Categories:", cats);
  console.log(
    "Tech tags:",
    Object.fromEntries(Object.entries(tags).sort((a, b) => b[1] - a[1]))
  );
  process.exit(0);
}

if (opts.show) {
  const match = videos.find((v) => v.slug === opts.show);
  if (!match) {
    console.error(`Slug not found: ${opts.show}`);
    process.exit(1);
  }
  const mdPath = path.join(rootDir, "prompts", `${match.slug}.md`);
  console.log(JSON.stringify({ ...match, prompt_file: fs.existsSync(mdPath) ? mdPath : null }, null, 2));
  process.exit(0);
}

const filtered = videos.filter((v) => {
  if (opts.category && (v.category || "").toLowerCase() !== opts.category) return false;
  if (opts.tag && !(v.tech_tags || []).some((t) => t.toLowerCase() === opts.tag)) return false;
  if (opts.remakeOnly && !v.has_remake) return false;
  if (opts.query) {
    const hay = [v.slug, v.author, v.category, ...(v.tech_tags || []), v.prompt]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!hay.includes(opts.query)) return false;
  }
  return true;
});

console.log(`Matched ${filtered.length} / ${videos.length} entries (showing up to ${opts.limit}):\n`);
for (const v of filtered.slice(0, opts.limit)) {
  const tags = (v.tech_tags || []).join(", ");
  const snippet = (v.prompt || "").replace(/\s+/g, " ").slice(0, 140);
  console.log(`- [${v.slug}] (${v.category} | ${tags}) by @${v.author}${v.has_remake ? " [remake]" : ""}`);
  console.log(`  ${snippet}${(v.prompt || "").length > 140 ? "..." : ""}`);
}
