---
name: new-article-idea
description: Record an article idea as a GitHub issue titled "Article-Idea: <title>" on thiagocolen/thiagocolen.github.io, with the provided text and links as the description, and put it on the "Let's Fail" project board as Todo. Use when the user says "/new-article-idea", "new article idea", "save this as an article idea", or pastes notes/links and wants them queued for a future blog post.
argument-hint: "[idea text and links]"
---

# New article idea → GitHub issue

Queues an idea for `/generate-articles`. It only creates an issue; it writes
no files and touches no branch.

Fixed values used below:

| What | Value |
|---|---|
| Repository | `thiagocolen/thiagocolen.github.io` (local clone: `D:\_code-projects\thiagocolen.github.io`) |
| Title prefix | `Article-Idea:` (exactly this, followed by one space) |
| Project | "Let's Fail", number `3`, owner `thiagocolen`, id `PVT_kwHOADyCQc4BR78E` |
| Status field | id `PVTSSF_lAHOADyCQc4BR78Ezg_neRE`; option **Todo** = `f75ad846` |

## Step 1 — Get the idea

- Use the text after the command (or pasted in the message). If there is none,
  ask for it and stop.
- Pull out every URL in it; they go in the Links section.

## Step 2 — Title

- If the user gave a title (first line, "title: …", or a Markdown H1), use it.
- Otherwise write a short, concrete title (max ~70 chars) from the text, in
  the text's language.
- Full issue title: `Article-Idea: <title>`.
- Check for a duplicate:
  `gh issue list -R thiagocolen/thiagocolen.github.io --state open --search "<title> in:title" --json number,title`.
  If an open issue with the same title exists, show it and ask whether to
  create anyway.

## Step 3 — Body

Write the body to a temp file in the scratchpad directory (avoids shell
quoting problems), in this shape:

```markdown
## Idea

<the user's text, verbatim — do not rewrite, summarise or translate it>

## Links

- <url 1>
- <url 2>
```

Omit the Links section if there are no URLs. Do not add facts, outlines or
acceptance criteria the user did not write.

## Step 4 — Create the issue and put it on the board

```powershell
gh issue create -R thiagocolen/thiagocolen.github.io --title "Article-Idea: <title>" --body-file <tmpfile>
```

It prints the issue URL. Then add it to the project and set Status = Todo:

```powershell
$item = gh project item-add 3 --owner thiagocolen --url <issue-url> --format json | ConvertFrom-Json
gh project item-edit --id $item.id --project-id PVT_kwHOADyCQc4BR78E --field-id PVTSSF_lAHOADyCQc4BR78Ezg_neRE --single-select-option-id f75ad846
```

If either project command fails with a missing-scope error
(`project` scope), the issue still exists — tell the user to run this once
in their own terminal (it opens a browser to approve) and then re-run only
this step:

```powershell
gh auth refresh -h github.com -s project
```

## Step 5 — Report

Give the issue number, title and URL, and say whether it was added to the
board as Todo. Mention that `/generate-articles` will pick it up.
