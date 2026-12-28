```text
 _________________________________________
/ I don't have milk for you, big ape!     \
|   Call your mom. 👾                     |
\ ----------------------------------------/
         \   ^__^
          \  (oo)\_______
             (__)\       )\/\
                 ||----w |
                 ||     ||
```

## 📋 Table of Contents

- ✨ [What is this site?](#-what-is-this-site)
- 🛠️ [Technologies Involved](#-technologies-involved)
- ✍️ [Content](#-content)
- ⚙️ [How the Site Works](#-how-the-site-works)
- 🧰 [Available Scripts](#-available-scripts)
- 🚀 [Publishing a Post](#-publishing-a-post)
- 🤖 [Publishing from an AI agent](#-publishing-from-an-ai-agent)
- 🪄 [Article Skills for Claude Code and Codex](#-article-skills-for-claude-code-and-codex)
- 👀 [PR Previews](#-pr-previews)
- 🧠 [Development Philosophy](#-development-philosophy)

---

## ✨ What is this site?

This is a personal blog and portfolio site for **Thiago Colen**. It serves as a central hub for sharing thoughts, technical articles, and professional history. The site is designed to be lightweight, performant, and automatically synchronized with the developer community. 🏗️

## 🛠️ Technologies Involved

This project leverages a modern web development stack:

| Technology       | Purpose                     | Link                                 |
| :--------------- | :-------------------------- | :----------------------------------- |
| **Gatsby**       | Static Site Generator (SSG) | [Website](https://www.gatsbyjs.com/) |
| **React**        | Core UI Library             | [Website](https://reactjs.org/)      |
| **MDX**          | Post Content (Markdown + JSX) | [Website](https://mdxjs.com/)      |
| **Tailwind CSS** | Utility-first Styling       | [Website](https://tailwindcss.com/)  |
| **Axios**        | API Fetching                | [Website](https://axios-http.com/)   |
| **PostCSS**      | CSS Transformation          | [Website](https://postcss.org/)      |

## ✍️ Content

Posts are **MDX files** committed straight into the repo, one per post, under `content/posts/<slug>.mdx`. The filename (minus extension) is the slug. Frontmatter carries the metadata; the body is MDX (Markdown, with the option to drop in React components — e.g. rich embeds via `mdx-embed`):

```yaml
---
title: "Post Title"
headline: "Deck shown under the title on the post page"
description: "Short summary shown in listings"
published_at: "2026-07-15T12:00:00Z"   # empty/null for drafts
cover_image: "https://example.com/cover.png"
status: "unpublished"   # or "published"
tags: ["nodejs", "javascript"]
---

Body content in MDX...
```

`headline` and `description` are easy to conflate but land in different places: the **headline** is the deck rendered under the `<h1>` on the post page itself, while the **description** is the blurb on article cards and in listings, and is *not* shown on the post page.

There's no database and nothing to sync — the committed files *are* the source of truth, for drafts and published posts alike. See [Publishing a Post](#-publishing-a-post) for the full walkthrough.

## ⚙️ How the Site Works

The site follows the **JAMstack** architecture:

```mermaid
graph TD
    A[Build Trigger] --> B[Gatsby Node Execution]
    B --> C[Read content/posts/*.mdx]
    C --> D[Dynamic Page Generation]
    D --> E[Static Site Deployment]
    E --> F[🚀 High Performance Web]
```

1. **Build Phase:** During the Gatsby build process (`gatsby-node.js`), a GraphQL query reads every MDX post sourced from `content/posts/` via `gatsby-source-filesystem` + `gatsby-plugin-mdx`. 📄
2. **Filtering:** `gatsby develop` includes unpublished drafts too, so they can be previewed locally. `gatsby build` (production and CI/PR previews) keeps only posts with `status: published`.
3. **Page Generation:** Gatsby creates individual post pages at `/blog/post/[slug]/` and updates the article lists on the home and blog pages.
4. **Deployment:** Once the build is complete, a static version of the site is deployed, ensuring high performance and security. 🛡️

## 🧰 Available Scripts

Every script below is run with `npm run <name>` (e.g. `npm run develop`).

### Site lifecycle

| Script | Command | What it does |
| :--- | :--- | :--- |
| `develop` | `gatsby develop` | Starts the local dev server with hot reload, usually at `http://localhost:8000`. This is what you run day-to-day while writing code. |
| `start` | `gatsby develop` | Alias for `develop`. Exists because `npm start` is the conventional entry point many tools (and habits) expect. |
| `build` | `gatsby build` | Produces the optimized, static production build in `public/` — runs `gatsby-node.js` (page creation from `content/posts/*.mdx`) and `gatsby-config.js` (plugin/source setup) as part of the build. |
| `serve` | `gatsby serve` | Serves the already-built `public/` folder locally, so you can sanity-check a production build before deploying it. Run `build` first. |
| `clean` | `gatsby clean` | Deletes Gatsby's cache and `public/` output (`.cache/`, `public/`). Use this when the dev server is misbehaving after config/schema changes — a stale cache is a common culprit. |
| `deploy` | `gatsby clean && gatsby build && node develop-tools/deploy.js` | Publishes to production, in three parts: wipe the cache and `public/` so no stale hashed bundle from an earlier build rides along, build fresh, then publish `public/` to the `gh-pages` branch. The publish step goes through `develop-tools/deploy.js` rather than the `gh-pages` CLI so it removes everything on the branch *except* `pr-preview/` — see [PR Previews](#-pr-previews). Runs automatically on merge to `master` via `.github/workflows/deploy.yml`; run it by hand only as a fallback. |

### Post scripts

Posts are plain files under `content/posts/` — see [Content](#-content) for the frontmatter shape. These scripts are conveniences, not requirements; you can also just create/edit/delete the `.mdx` files by hand.

| Script | Command | What it does |
| :--- | :--- | :--- |
| `new-post` | `npm run new-post -- "Title" tag1,tag2` | Scaffolds `content/posts/<slug>.mdx` with `status: unpublished` and empty frontmatter fields ready to fill in. Slug is derived from the title. Refuses to overwrite an existing file. |
| `publish-post` | `npm run publish-post -- <slug>` | Flips a post's `status` from `unpublished` to `published`. No-op (not an error) if already published. Sets `published_at` to the current time only if it isn't already set, so republishing after an edit never clobbers the original publish date. |
| `unpublish-post` | `npm run unpublish-post -- <slug>` | The inverse: flips `status` back to `unpublished`, so the post is dropped from production builds while still showing up in `develop`. No-op if it isn't published. Leaves `published_at` alone, so republishing later keeps the original date. |
| `delete-post` | `npm run delete-post -- <slug> [--dry-run] [--keep-assets]` | Removes `content/posts/<slug>.mdx` **and** the `static/images/` files only that post references (its `cover_image` plus any `/images/...` in the body). An image another post still uses is kept and reported. `--dry-run` prints the file list without touching anything; `--keep-assets` deletes just the `.mdx`. |

> The `--` is not optional. Without it, npm swallows the arguments and the script sees nothing.

`new-post` and `publish-post` are the middle of a longer flow — see [Publishing a Post](#-publishing-a-post) for the whole thing, start to finish.

For taking something down, prefer `unpublish-post`: deleting a post that has been live breaks its permalink for anyone who linked to it, while unpublishing just removes it from production builds. Either way the change only reaches the site once you commit and the merge deploys it.

## 🚀 Publishing a Post

The whole journey, from empty file to live site:

```
new-post → write → develop (preview) → publish-post → commit/push → PR (preview URL) → merge (auto-deploy)
```

Nine steps, and only step 8 — the merge — is outward-facing (step 9 is a manual fallback for it).

### 1. Scaffold the draft

```bash
npm run new-post -- "My Post Title" nodejs,javascript
```

Creates `content/posts/my-post-title.mdx` with `status: unpublished`. The slug comes from the title (lowercased, non-alphanumerics collapsed to hyphens) and becomes the URL at `/blog/post/<slug>/`. The script refuses to overwrite an existing file, so a title collision fails loudly rather than eating your draft.

Tags are optional — pass them comma-separated, with no spaces around the commas.

### 2. Write it

Open the generated `.mdx` and fill in the frontmatter:

```yaml
---
title: My Post Title            # the <h1>
headline: The one-line deck     # subtitle under the <h1>, on the post page
description: Listing blurb      # article cards + SEO; NOT shown on the post page
published_at: null              # leave null — publish-post stamps it
cover_image: /images/my-post.jpg
status: unpublished             # leave it — publish-post flips it
tags:
  - nodejs
  - javascript
---
```

Then write the body below the frontmatter. It's MDX, so plain Markdown and HTML both work, plus two extras that need **no import**:

- `<Callout type="note|tip|warn" title="Optional heading">…</Callout>` — an unrecognised `type` degrades to `note` instead of crashing the page.
- The [mdx-embed](https://www.mdx-embed.com/) shortcodes: `<YouTube>`, `<CodePen>`, `<Tweet>`, and friends.

Both come from the `MDXProvider` in `src/wrapRootElement.js`. A component that isn't in that map doesn't degrade gracefully — it fails to render, so stick to what's registered.

### 3. Add images (optional)

Two options:

- **Already hosted somewhere?** Put the URL straight into `cover_image` or an `<img>` in the body. Nothing to do.
- **Local file?** Drop it in `static/images/` and reference it root-relative as `/images/my-post.jpg`. Gatsby copies `static/` verbatim to the site root.

Keep local paths root-relative (`/images/…`, not `images/…`): `src/utils/assetUrl.js` rewrites them for PR previews, which build under a path prefix. Skip the leading slash and the image works locally and in production but 404s in the preview — the one place you'll actually be reviewing it.

Note there's no image optimisation pipeline. `gatsby-plugin-sharp` is in `package.json` but not enabled in `gatsby-config.js`, so local images ship at whatever size you dropped in. Resize before committing.

### 4. Preview locally

```bash
npm run develop
```

Then open `http://localhost:8000`. Your draft appears in the listings even though it's unpublished — `gatsby develop` deliberately includes drafts so you can see them, while `gatsby build` filters them out (see [How the Site Works](#-how-the-site-works)).

Iterate here as long as you like. Hot reload picks up frontmatter and body edits.

### 5. Publish — flip the flag

```bash
npm run publish-post -- my-post-title
```

Sets `status: published` and stamps `published_at` with the current time — but **only if it isn't already set**, so re-publishing after a later edit never clobbers the original date. Running it twice is a no-op, not an error.

> **This edits a file. Nothing is live yet.** "Published" here means the post is no longer filtered out of production builds. It says nothing about whether a build has happened.

### 6. Commit and push

```bash
git add content/posts static/images
git commit -m 'content: add "My Post Title"'
git push origin new-articles
```

Pushing to `new-articles` doesn't build anything: `pr-preview.yml` triggers on `pull_request`, and `deploy.yml` only triggers on push to `master` — neither fires for a push to a feature/content branch.

### 7. Open a PR into `master` and check the preview

`new-articles` is where posts are staged; `master` is where they're integrated and what gets deployed. So the PR goes `new-articles → master`.

Opening the PR is what triggers the preview build, published at `https://thiagocolen.github.io/pr-preview/pr-<number>/`. It refreshes on every push to the branch and is deleted when the PR closes. See [PR Previews](#-pr-previews) for details.

This is the real review step: the preview is a production build, so it's the first place you see the post as readers will — drafts filtered out, path prefixes applied, images resolved.

### 8. Merge the PR

Merging into `master` is what deploys. `.github/workflows/deploy.yml` triggers on push to `master`: it builds the site and pushes `public/` to the `gh-pages` branch, which is what GitHub Pages serves. **This is the step that touches the live site** — there's no separate manual deploy after this in the normal flow.

You can also re-run it manually from the Actions tab (`workflow_dispatch`) without a new commit — useful for retrying a failed run or redeploying after changing a secret.

### 9. Deploy manually (fallback)

```bash
git checkout master
git pull
npm run deploy
```

`npm run deploy` is `gatsby clean && gatsby build && node develop-tools/deploy.js`: it clears the cache, builds the site, and pushes `public/` to the `gh-pages` branch — the same thing `deploy.yml` runs in CI. This is only needed to deploy outside the normal merge-to-`master` path (e.g. CI is down, or you want to publish from a local, uncommitted state).

If dependencies aren't installed yet, use `npm install --legacy-peer-deps` — `gatsby-plugin-mdx-embed@0.0.20-alpha` declares a peer on react@16 while the project is on react@17, which npm's strict resolver rejects. CI does the same thing (`npm ci --legacy-peer-deps` in both workflows).

---

> ⚠️ **Stop the dev server before deploying locally.** `gatsby build` and `gatsby develop` share the same `.cache/` and `public/` directories. Running a build while the dev server is up corrupts the cache and can produce a broken build with no obvious error. If it happens, `npm run clean` and start over.

> 🚦 **Two independent gates.** `status: published` (a flag in a file) and merging to `master` (an actual deploy) are unrelated. Steps 1–7 are all reversible; only step 8 — the merge — is visible to anyone else.

Prefer to have an agent do the writing? Same flow, different driver — see below.

## 🤖 Publishing from an AI agent

`mcp-server/` is an [MCP](https://modelcontextprotocol.io) server that exposes the post lifecycle as typed tools, so an AI agent (Claude Code, Claude Desktop, Cursor — anything that speaks MCP) can draft, edit and publish articles without guessing at shell commands.

It's registered in `.mcp.json`, so Claude Code picks it up automatically in this repo. Install its dependencies once:

```bash
cd mcp-server && npm install
```

| Tool | What it does |
| :--- | :--- |
| `list_posts` | Every article with slug, title, status, date and tags |
| `read_post` | One article's frontmatter and MDX body |
| `create_draft` | New `.mdx` with `status: unpublished`; refuses to overwrite |
| `update_post` | Partial update of metadata and/or body |
| `publish_post` | Flip to `published` and stamp `published_at` |
| `add_asset` | Write a base64 image into `static/images/` and return its `/images/…` URL; refuses to overwrite unless asked |
| `stage_changes` | Commit and push the posts to the `new-articles` branch |

All tools share `develop-tools/posts.js` with the npm scripts above, so the CLI and the agent can't drift apart.

### Where the agent can and can't reach

The agent works in your **main working tree**, switching it to a branch called `new-articles` on every call. Two things follow from that:

- **Everything stays on `new-articles`.** The commit pathspec is an explicit allowlist (`content/posts`, `static/images`), so an unrelated dirty file can't ride along — but the switch itself moves your working tree. If uncommitted changes would block it, the call fails with an explanation instead of forcing it, so commit or stash first.
- **Nothing the agent does can reach the live site.** No workflow builds `new-articles` — `pr-preview.yml` triggers on `pull_request`, not `push`. The agent stages; *you* open the PR, which is what triggers the preview build. Merging the PR is now the last human-in-the-loop step: it triggers `deploy.yml` and publishes automatically.

```
agent → new-articles → you open a PR → preview build → you merge → auto-deploy (GitHub Actions)
```

`new-articles` is branched from whatever the working tree was on before the first switch, falling back to `master` (override with `MCP_BASE_BRANCH`). Starting from `master` is the normal case — it carries the content pipeline and every published post, and it's the branch the PR targets.

Two tradeoffs worth knowing: a publishing session **leaves your working tree checked out on `new-articles`** (files stay uncommitted there until `stage_changes`), and because agent drafts live on `new-articles`, `npm run develop` from that branch is where you preview them — or open the PR and use the preview URL.

## 🪄 Article Skills for Claude Code and Codex

Claude Code and Codex share three workflows for tracking article ideas on GitHub, drafting MDX, and publishing to the live site. Open the repository in either client to use the project skills.

| Workflow | Claude Code | Codex |
| :--- | :--- | :--- |
| Queue an idea | `/new-article-idea` | `$new-article-idea` |
| Generate drafts | `/generate-articles` | `$generate-articles` |
| Publish drafts | `/publish-articles` | `$publish-articles` |

Pass the idea text, issue numbers, or post slugs in the same message. The shared workflow instructions live in `.claude/skills/`. Each Codex entry in `.agents/skills/` points to its corresponding workflow. The command examples use PowerShell.

| Skill | Run it as | What it does | Touches |
| :--- | :--- | :--- | :--- |
| `new-article-idea` | `/new-article-idea <text and links>` | Opens an issue titled `Article-Idea: <title>` with your text **verbatim** under *Idea* and every URL under *Links*, then adds it to the board as **Todo**. Warns about an open issue with the same title. | GitHub only — no files, no branches |
| `generate-articles` | `/generate-articles [issue numbers]` | For each open `Article-Idea:` issue in **Todo** (or not on the board): marks it **In progress**, reads the idea, comments and links, writes `content/posts/<slug>.mdx` as `unpublished`, validates it, then comments the draft path, marks it **Done** and closes it. | Local working tree (uncommitted) + GitHub issues/board |
| `publish-articles` | `/publish-articles [slugs]` | Picks up the uncommitted `unpublished` posts in the working tree, switches to the latest `release/vX.Y.Z`, runs `publish-post` on each, bumps the patch version, commits, pushes and runs `npm run deploy`. | Release branch, `package.json` version, **the live site** |

### The workflow

```mermaid
graph LR
    A["/new-article-idea"] -->|issue · Todo| B["/generate-articles"]
    B -->|draft .mdx · issue Done + closed| C["Review in npm run develop"]
    C -->|edit by hand if needed| D["/publish-articles"]
    D -->|commit + push release/vX.Y.Z| E["npm run deploy"]
    E --> F["🚀 Live site"]
```

1. **Queue the idea.** `/new-article-idea` with whatever you have — a paragraph, bullet notes, a few links. Nothing is written, summarised or translated: the issue body is your text as-is, so the idea can sit on the board for weeks and still say what you meant.
2. **Draft it.** `/generate-articles` turns every queued idea into a post. It writes in the language of the idea, in first person, matching the tone of recent posts; cites the linked sources inline; reuses existing tags; and refuses to invent facts the idea or its links don't support. Images attached to the issue are downloaded into `static/images/`; otherwise posts get no cover rather than a placeholder. Drafts are written straight into the current working tree — it does **not** use the MCP server, which would switch the tree to `new-articles`.
3. **Review.** The drafts are ordinary uncommitted files with `status: unpublished`, so `npm run develop` shows them at `http://localhost:8000/blog/post/<slug>/`. Edit them like any other post.
4. **Ship it.** `/publish-articles` publishes, versions, commits and deploys in one go. Before that it validates each post, and checks the dev server isn't running — stop it first, or the skill will stop and ask you to (see the warning in [Publishing a Post](#-publishing-a-post)).

### Guard rails

- **Validation without building.** `.claude/skills/generate-articles/scripts/check-mdx.js` compiles posts with the repo's own MDX v1 compiler and checks the frontmatter contract, unknown components and missing `/images/…` files. Both `generate-articles` and `publish-articles` run it, so a broken post (an unclosed `<hr>`, a stray `<` in prose) fails here instead of in `gatsby build`. Run it yourself any time:

  ```bash
  node .claude/skills/generate-articles/scripts/check-mdx.js content/posts/<slug>.mdx
  ```

- **A failed draft stays queued.** If a draft can't pass validation, its issue goes back to **Todo** and the file is kept for you to fix; one bad idea doesn't stop the rest of the run.
- **Nothing destructive.** `publish-articles` never stashes, resets or force-pushes. It commits only the posts it published, the images they reference, and `package.json`/`package-lock.json`; any other uncommitted change is left alone and reported. A rejected push stops it before deploying.
- **One-time setup.** The skills drive the `gh` CLI, which needs the `project` scope to update the board. If it's missing, the skill stops and asks you to run `gh auth refresh -h github.com -s project`.

### Versioning

Every `/publish-articles` run bumps the patch version in `package.json` (`1.5.1` → `1.5.2`) and puts it in the commit message — e.g. `content: publish "Research About Supabase" (v1.5.2)`. `src/utils/appVersion.js` reads that version at build time, and the site shows it in the footer, the Zen message badge and under each post title, so you can tell at a glance which release is live.

### How it differs from the PR flow

`/publish-articles` deploys **directly from the release branch** with `npm run deploy` — the manual path from step 9 of [Publishing a Post](#-publishing-a-post) — rather than through a PR into `master`. That's faster, but it skips the PR preview, and it means the live site is now ahead of `master`.

> ⚠️ **Merge the release branch into `master` soon.** `deploy.yml` redeploys from `master` on every merge. Until the release branch is merged, the next unrelated merge to `master` will rebuild the site *without* the articles you just published, taking them back offline.

## 👀 PR Previews

Every pull request is built and published to a preview URL, so changes can be reviewed from any device before being merged:

```
https://thiagocolen.github.io/pr-preview/pr-<number>/
```

The preview is created when the PR opens, refreshed on every push, and deleted when the PR is closed or merged. Since posts are committed MDX files, previews always build from exactly what's in the PR — there's no separate sync step to remember.

Previews share the `gh-pages` branch with the production site, living under `pr-preview/` while the site itself sits at the root. That's why `npm run deploy` publishes through `develop-tools/deploy.js` instead of the `gh-pages` CLI: the package's default is to `git rm` the entire branch before copying the new build, which would take every open PR's preview with it. The script removes everything *except* `pr-preview/`, so deploying while a PR is open is safe.

## 🧠 Development Philosophy

Code is viewed as both a functional tool and a medium for technical expression. This repository serves as a digital record of professional growth, where technical challenges and bugs are approached as iterative learning milestones. The logical component architecture emphasizes order and clarity, while writing in plain MDX files keeps the content itself close to the code.

> This project represents a convergence of systematic engineering and creative digital craftsmanship—though whether it constitutes a genuine human endeavor or merely a curated batch of high-fidelity AI slop is left entirely to the reader's suspicious intuition. 🤖❔