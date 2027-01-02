// Compiles one or more post files with the repo's own MDX v1 compiler, so a
// syntax error (unclosed <hr>, a stray "{" or "<" in prose) is caught without
// running `gatsby build` — which would corrupt a running `gatsby develop`.
//
//   node "/path/to/check-mdx.js" content/posts/<slug>.mdx [...]
//
// Also checks the frontmatter contract and that local /images/... exist.

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
if (!fs.existsSync(path.join(ROOT, "develop-tools", "posts.js"))) {
  console.error("Run check-mdx.js from the blog checkout root.");
  process.exit(1);
}
const req = (name) => require(require.resolve(name, { paths: [ROOT] }));
const mdx = req("@mdx-js/mdx");
const matter = req("gray-matter");

// headline/description/cover_image may be absent (older imported posts build
// fine without them); they are reported as warnings below instead.
const REQUIRED = ["title", "published_at", "status", "tags"];
const KNOWN_COMPONENTS = new Set(["Callout", "YouTube", "CodePen", "Tweet", "Gist", "Vimeo", "Twitch", "Spotify", "SoundCloud", "Instagram", "Pin", "Flickr", "Wikipedia", "Replit", "CodeSandbox", "Strava", "Buttondown", "Egghead", "TikTok", "Twitter"]);

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node check-mdx.js <file.mdx> [...]");
  process.exit(1);
}

let failed = false;

for (const rel of files) {
  const file = path.resolve(rel);
  const problems = [];
  const warnings = [];
  let parsed;

  try {
    parsed = matter.read(file);
  } catch (e) {
    console.log(`FAIL ${rel}\n  frontmatter: ${e.message}`);
    failed = true;
    continue;
  }

  const { data, content } = parsed;

  for (const key of REQUIRED) {
    if (!(key in data)) problems.push(`frontmatter is missing "${key}"`);
  }
  if (data.status && !["published", "unpublished"].includes(data.status)) {
    problems.push(`status must be "published" or "unpublished", got ${JSON.stringify(data.status)}`);
  }
  if (data.tags && !Array.isArray(data.tags)) problems.push("tags must be a list");
  if (!data.headline) warnings.push("headline is empty (subtitle under the title on the post page)");
  if (!data.description) warnings.push("description is empty (blurb on article cards)");

  if (/^\s*(import|export)\s/m.test(content.replace(/```[\s\S]*?```/g, ""))) {
    problems.push("body contains import/export — not allowed; use only components registered in src/wrapRootElement.js");
  }

  // Outside fenced code: these don't break the build, they render as junk text.
  const prose = content.replace(/```[\s\S]*?```/g, "");
  if (/^:::/m.test(prose)) problems.push(":::directive block found — convert to <Callout>");
  if (/^>\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/im.test(prose)) problems.push("GitHub > [!NOTE] alert found — convert to <Callout>");
  if (/!\[[^\]]*\]\(image:/.test(prose)) problems.push("image placeholder ![..](image: ...) points at nothing — remove or replace");

  for (const [, name] of content.replace(/```[\s\S]*?```|`[^`\n]*`/g, "").matchAll(/<([A-Z][A-Za-z0-9]*)/g)) {
    if (!KNOWN_COMPONENTS.has(name)) problems.push(`unknown component <${name}> — it will fail to render`);
  }

  const urls = [String(data.cover_image || ""), ...Array.from(content.matchAll(/["(](\/images\/[^")\s]+)/g), (m) => m[1])];
  for (const url of urls) {
    if (!url.startsWith("/images/")) {
      if (/^images\//.test(url)) problems.push(`image path "${url}" must be root-relative (/images/...)`);
      continue;
    }
    if (!fs.existsSync(path.join(ROOT, "static", url))) problems.push(`missing image static${url}`);
  }

  try {
    mdx.sync(content);
  } catch (e) {
    problems.push(`MDX parse error: ${e.message.split("\n")[0]}`);
  }

  if (problems.length) {
    failed = true;
    console.log(`FAIL ${rel}`);
    for (const p of problems) console.log(`  - ${p}`);
  } else {
    console.log(`OK   ${rel}`);
  }
  for (const w of warnings) console.log(`  (warn) ${w}`);
}

process.exit(failed ? 1 : 0);
