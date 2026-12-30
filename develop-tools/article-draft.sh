#!/usr/bin/env bash
set -euo pipefail

[[ "$SLUG" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]
[[ "$DRAFT_SHA" =~ ^[a-f0-9]{40}$ ]]
[[ "$OPERATION" == validate || "$OPERATION" == publish ]]
post="content/posts/$SLUG.mdx"
base=$(git rev-parse HEAD)

git for-each-ref --format='%(objectname) %(refname)' refs/remotes/origin/article-drafts/ |
  awk -v sha="$DRAFT_SHA" '$1 == sha { found = 1 } END { exit !found }'

read -r commit parent extra <<< "$(git rev-list --parents -n 1 "$DRAFT_SHA")"
[[ "$commit" == "$DRAFT_SHA" && -n "$parent" && -z "$extra" ]]
git merge-base --is-ancestor "$parent" "$base"
changes=$(git diff-tree --no-commit-id -r --name-status --no-renames "$DRAFT_SHA")
has_post=false
while IFS=$'\t' read -r status file; do
  [[ "$status" == A ]]
  if [[ "$file" == "$post" ]]; then
    has_post=true
  else
    [[ "$file" =~ ^static/images/${SLUG}(-fig-[1-9][0-9]*)?\.(png|jpg|jpeg|webp|avif|gif)$ ]]
  fi
  [[ "$(git ls-tree "$DRAFT_SHA" -- "$file" | cut -d ' ' -f 1)" == 100644 ]]
done <<< "$changes"
[[ "$has_post" == true ]]

if [[ "$OPERATION" == publish ]]; then
  prior=$(git for-each-ref --format='%(refname:strip=3)' refs/remotes/origin/release/ |
    while read -r branch; do
      if git log -1 --format=%B "origin/$branch" | grep -Fxq "Article-Draft: $DRAFT_SHA"; then
        printf '%s\n' "$branch"
      fi
    done)
  if [[ -n "$prior" ]]; then
    printf 'Release branch: %s\nRelease SHA: %s\n' "$prior" "$(git rev-parse "origin/$prior")" >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
fi

git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com cherry-pick --no-commit "$DRAFT_SHA"
node -e 'if (require("gray-matter").read(process.argv[1]).data.status !== "unpublished") process.exit(1)' "$post"
node develop-tools/check-mdx.js "$post"

if [[ "$OPERATION" == validate ]]; then
  printf 'Validated draft: %s\n' "$DRAFT_SHA" >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi

npm run publish-post -- "$SLUG"
node develop-tools/check-mdx.js "$post"
version=$(npm version patch --no-git-tag-version)
branch="release/$version"
git add -- "$post" package.json package-lock.json
git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com \
  commit -m "Publish $SLUG ($version)" -m "Article-Draft: $DRAFT_SHA"
git push origin "HEAD:refs/heads/$branch"
printf 'Release branch: %s\nRelease SHA: %s\nVersion: %s\n' "$branch" "$(git rev-parse HEAD)" "$version" >> "$GITHUB_STEP_SUMMARY"
