---
name: generate-articles
description: Read every open GitHub issue titled "Article-Idea: …" on thiagocolen/thiagocolen.github.io whose project status is Todo (or not set), write an unpublished MDX article for each under content/posts/, then mark the issue Done, comment with the draft path, and close it. Use when the user says "/generate-articles", "generate the articles", "write the queued article ideas", or similar.
argument-hint: "[issue number(s) to limit to]"
---

# Generate articles from "Article-Idea:" issues

Turns queued idea issues (created by `/new-article-idea`) into **unpublished**
drafts in the local working tree. It does not commit, push, publish or deploy
— that is `/publish-articles`.

Fixed values:

| What | Value |
|---|---|
| Repository | `thiagocolen/thiagocolen.github.io`, local clone `D:\_code-projects\thiagocolen.github.io` |
| Title prefix | `Article-Idea:` |
| Project | "Let's Fail", number `3`, owner `thiagocolen`, id `PVT_kwHOADyCQc4BR78E` |
| Status field | id `PVTSSF_lAHOADyCQc4BR78Ezg_neRE` |
| Status options | Todo `f75ad846` · In progress `47fc9ee4` · In review `d5d89a7b` · Done `98236657` |

Source of truth for the post shape: `develop-tools/posts.js` and README →
"Publishing a Post".

## Step 1 — Find the issues

```powershell
gh issue list -R thiagocolen/thiagocolen.github.io --state open --limit 200 --json number,title,body,url,projectItems
```

Keep an issue only if:

- its title starts with `Article-Idea:` (exact prefix, case-sensitive), and
- it is open, and
- on the "Let's Fail" board its status is **Todo**, or it has no status / is
  not on the board. Skip `In progress`, `In review` and `Done`.

If the user passed issue numbers, limit to those. If nothing qualifies, say so
and stop. Otherwise list the issues you will process, then go on (the user
invoking this skill is the go-ahead).

## Step 2 — For each issue

Work through issues one at a time; a failure on one must not stop the rest.

### 2a. Mark it In progress

```powershell
$item = gh project item-add 3 --owner thiagocolen --url <issue-url> --format json | ConvertFrom-Json
gh project item-edit --id $item.id --project-id PVT_kwHOADyCQc4BR78E --field-id PVTSSF_lAHOADyCQc4BR78Ezg_neRE --single-select-option-id 47fc9ee4
```

`item-add` is idempotent: it returns the existing item if the issue is already
on the board. If these fail with a missing `project` scope, stop the whole run
before writing anything and tell the user to run, in their own terminal:

```powershell
gh auth refresh -h github.com -s project
```

### 2b. Gather the material

- The issue body's **Idea** section is the brief; the **Links** section lists
  sources. Read the issue comments too (`gh issue view <n> -R … --comments`).
- Read each link (web-fetch agent or WebFetch) for facts. Links to private
  repos or pages that fail: note it and carry on without them.
- Do not invent facts, quotes, numbers or sources. Anything not supported by
  the idea text or the links stays out, or is phrased as the author's opinion
  only if the idea text frames it that way.

### 2c. Write the article

- Language: the language of the idea text.
- Voice: first person, the author's (Thiago's) blog voice; read one or two
  recent posts in `content/posts/` to match tone and length.
- Use the idea's own wording where it fits. Expand it into a full post with
  `##` sections; don't pad.
- Cite the links inline where their facts are used.

### 2d. Metadata

Read the frontmatter of `content/posts/*.mdx` for existing titles and tags.

| Field | Rule |
|---|---|
| `title` | From the issue title without the `Article-Idea:` prefix, tidied. Slug = lowercase, non-alphanumerics → `-`, trimmed; it must not match an existing file in `content/posts/`. |
| `headline` | One-line subtitle shown under the title on the post page. Not a repeat of the title. |
| `description` | 1–2 sentence blurb for cards/SEO. Different wording from `headline`. |
| `tags` | 2–5 lowercase kebab-case tags; reuse existing ones (e.g. `build-in-public`, `software-engineering`, `agentic-ai`, `cellular-automata`) before inventing new ones. |
| `cover_image` | `''` unless the issue has an image you can store locally (see Images). |
| `status` / `published_at` | Always `unpublished` / `null`. |

### 2e. MDX rules (MDX v1, `gatsby-plugin-mdx` 2)

1. Plain Markdown over raw HTML.
2. Raw HTML must be valid JSX: `<hr />`, `<br />`, `<img ... />`, `className`,
   `style={{...}}`, every tag closed. An unclosed `<hr>` has broken a build here.
3. A literal `<` followed by a letter in prose → `&lt;` or backticks.
4. No `import` / `export` lines.
5. Only these components exist: `<Callout type="note|tip|warn" title="…">…</Callout>`,
   `<YouTube youTubeId="…" />`, `<CodePen codePenId="…" />`, `<Tweet tweetLink="user/status/id" />`.
6. No `:::note` blocks or `> [!NOTE]` alerts — use `<Callout>`.
7. Code in fenced blocks with a language tag.
8. Don't start the body with an H1 equal to the title.

### 2f. Images (only if the issue includes them)

Images attached to the issue (github.com/user-attachments URLs) can be
downloaded into `static/images/` as `<slug>.jpg` (cover) or
`<slug>-fig-N.<ext>`, referenced root-relative (`/images/<slug>.jpg`). Warn if
a file is over ~500 KB. Otherwise leave images out — never use placeholders.

### 2g. Write the file

Confirm `content/posts/<slug>.mdx` does not exist, then write it with the
Write tool in exactly this shape (key order matters):

```yaml
---
title: <title>
headline: <headline>
description: <description>
published_at: null
cover_image: ''
status: unpublished
tags:
  - tag-one
  - tag-two
---

<body>
```

Write directly into the current working tree on whatever branch is checked
out — don't switch branches and don't use `mcp__articles__create_draft` (it
switches the tree to `new-articles`). Never overwrite an existing post.

### 2h. Validate — never `gatsby build`

```powershell
node .claude/skills/generate-articles/scripts/check-mdx.js content/posts/<slug>.mdx
```

Fix every `FAIL` and re-run until `OK`. Never run `gatsby build`,
`npm run build` or `npm run deploy` to check: they share `.cache/` and
`public/` with the user's `gatsby develop` and corrupt it.

If you can't get it to `OK`, leave the issue **Todo**
(`--single-select-option-id f75ad846`), keep the file, and report the error.

### 2i. Mark it Done and close it

```powershell
gh issue comment <n> -R thiagocolen/thiagocolen.github.io --body "Draft generated: ``content/posts/<slug>.mdx`` (slug ``<slug>``, status ``unpublished``). Publish with /publish-articles."
gh project item-edit --id $item.id --project-id PVT_kwHOADyCQc4BR78E --field-id PVTSSF_lAHOADyCQc4BR78Ezg_neRE --single-select-option-id 98236657
gh issue close <n> -R thiagocolen/thiagocolen.github.io --reason completed
```

## Step 3 — Report

A short table: issue number → slug, title, tags, result (Done / left Todo +
why). Preview URL if `npm run develop` is running:
`http://localhost:8000/blog/post/<slug>/` (drafts show in develop only).
Remind the user the files are uncommitted and `/publish-articles` ships them.
