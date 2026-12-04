#!/usr/bin/env bash
# The one command that says whether the repo is healthy. No dependencies: node only.
set -euo pipefail
cd "$(dirname "$0")/.."

# Every script parses.
while IFS= read -r f; do node --check "$f"; done < <(find . \( -name '*.js' -o -name '*.mjs' \) -not -path './.git/*' -not -path './.scratch/*' -not -path './node_modules/*')

# Every piece passes the check it ships with.
for d in skills/y2k-*/assets/template; do
  printf '%s: ' "$d"
  node scripts/check-piece.mjs "$d"
done

node --test "tests/*.test.js"
