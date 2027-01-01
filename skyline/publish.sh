#!/usr/bin/env bash
# The output branch has its own history. Never change the main branch's tree.
set -euo pipefail

ref=refs/heads/codex/beijing
out=skyline-output
if [[ -e "$out" ]]; then
  echo "Expected a clean output directory." >&2
  exit 1
fi

node skyline/build.cjs "$out"
git add -f -- "$out"/*.svg "$out/README.md"
tree=$(git write-tree --prefix="$out/")
parent=()
remote=$(git ls-remote --heads origin "$ref")
if [[ -n "$remote" ]]; then
  git fetch --no-tags --depth=1 origin "$ref"
  tip=$(git rev-parse FETCH_HEAD)
  git cat-file -e "$tip:current.svg"
  if [[ "$tree" == "$(git rev-parse "$tip^{tree}")" ]]; then
    echo "The Beijing skyline is already up to date."
    exit 0
  fi
  parent=(-p "$tip")
fi

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
commit=$(git commit-tree "$tree" "${parent[@]}" \
  -m 'chore: 同步北京四季封面' \
  -m '- 按北京时间选择本时段的动态封面和静态封面')
git push origin "$commit:$ref"
