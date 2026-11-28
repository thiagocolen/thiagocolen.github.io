---
name: publish-articles
description: Ship the new unpublished articles sitting in the local working tree of thiagocolen.github.io — switch to the latest release/vX.Y.Z branch, flip each article to published, bump the package.json patch version, commit and push, then run `npm run deploy` to put it on the live site. Use when the user says "/publish-articles", "publish the new articles", "ship the drafts", or similar.
argument-hint: "[slug(s) to limit to]"
---

# Publish the locally generated articles

This skill **pushes commits and deploys to the live site**. The user invoking
it is the go-ahead for exactly that; don't ask again unless something below
doesn't match what they described (e.g. no articles found, unexpected files).

Local clone: `D:\_code-projects\thiagocolen.github.io`.

## Step 1 — Find the new articles (before switching branches)

```powershell
git status --porcelain --untracked-files=all -- content/posts static/images
```

Candidates are `content/posts/*.mdx` files that are untracked (`??`), added
(`A`) or modified (`M`), whose frontmatter has `status: unpublished`. If the
user passed slugs, limit to those.

- None found → say so and stop.
- Also collect the changed/untracked files in `static/images/` that those
  articles reference (`cover_image` and `/images/...` in the body). Images no
  article references are left alone.
- Note any *other* uncommitted changes in the repo; they will not be
  committed. If one of them overlaps a file this skill touches
  (`package.json`, `package-lock.json`), stop and ask.

## Step 2 — Validate each article

```powershell
node .claude/skills/generate-articles/scripts/check-mdx.js content/posts/<slug>.mdx [...]
```

Drop any article that reports `FAIL` from this run and report why; continue
with the rest. If none pass, stop.

## Step 3 — Check the dev server is not running

`npm run deploy` runs `gatsby build`, which shares `.cache/` and `public/`
with `gatsby develop` and corrupts it. Check:

```powershell
Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object CommandLine -match 'gatsby.*develop' | Select-Object ProcessId, CommandLine
```

If either finds something, stop and ask the user to stop their dev server
(don't kill it yourself). Re-check when they say it's done.

## Step 4 — Switch to the latest release branch

```powershell
git fetch origin --prune
git branch -a --list "release/v*" "origin/release/v*"
```

Pick the highest `release/vX.Y.Z` by **semver** (compare numbers, not
strings: v1.10.0 > v1.9.0), across local and remote. Then:

```powershell
git switch release/vX.Y.Z      # creates a tracking branch if it only exists on origin
git pull --ff-only
```

Uncommitted and untracked article files carry over to the new branch. If the
switch or pull refuses (conflicting local changes, diverged branch), stop and
report — never stash, reset, force or discard anything.

After switching, confirm each candidate file still exists and is still
`unpublished`.

## Step 5 — Publish each article

```powershell
npm run publish-post -- <slug>
```

This sets `status: published` and `published_at` (only if empty).

## Step 6 — Bump the patch version

```powershell
npm version patch --no-git-tag-version
```

Updates `version` in `package.json` (and `package-lock.json` if present),
e.g. `1.1.0` → `1.1.1`. No git tag.

## Step 7 — Commit and push

Stage only what this skill produced:

```powershell
git add -- content/posts/<slug>.mdx [...] static/images/<file> [...] package.json
git add -- package-lock.json   # only if it exists and changed
git status --short             # check nothing else is staged
```

Commit message (one article: its title; several: a list in the body):

```
content: publish "<title>" (v<new version>)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

Then `git push origin release/vX.Y.Z`. If the push is rejected, stop and
report — do not force-push and do not deploy.

## Step 8 — Deploy

Re-run the Step 3 dev-server check, then:

```powershell
npm run deploy
```

It builds the site and pushes `public/` to the `gh-pages` branch (GitHub
Pages). It takes a few minutes — run it in the background and wait for the
completion notice. If it fails, report the error output; don't retry blindly.
If the cache looks corrupted, `npm run clean` and run deploy once more.

## Step 9 — Report

- Branch, new version, commit hash, push result.
- Each published article: title and live URL
  `https://thiagocolen.github.io/blog/post/<slug>/`.
- Deploy result (and that GitHub Pages can take a minute or two to update).
- Articles skipped and why; uncommitted files left untouched.
- The working tree is now on `release/vX.Y.Z`.
