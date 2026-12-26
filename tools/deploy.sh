#!/usr/bin/env bash
# PATTU deploy: one content commit, then a stamp commit that names it, then push
# and wait for GitHub Pages to actually serve that stamp.
#
#   tools/deploy.sh "commit message" <path> [<path> ...]
#
# The stamp lives in <meta name="build"> in index.html. A static push cannot know
# its own hash before it exists, so the page names the content commit beneath the
# stamp commit; those two always travel in one push. Reading the live page's
# build value and running `git log --oneline` next to it is enough to tell what
# is deployed, without inspecting any CSS or measuring anything.
set -euo pipefail
[ $# -ge 2 ] || { echo "usage: tools/deploy.sh \"message\" <path> [<path>...]" >&2; exit 2; }
msg=$1; shift
cd "$(dirname "$0")/.."
TOKEN=$(cat ~/.vault/github-token-2ddc96/password)
export GIT_AUTHOR_NAME="PATTU build" GIT_COMMITTER_NAME="PATTU build"
export GIT_AUTHOR_EMAIL=build@instinct.local GIT_COMMITTER_EMAIL=build@instinct.local

git add -- "$@"
git commit -q -m "$msg"
CONTENT=$(git rev-parse --short HEAD)

python3 - "$CONTENT" <<'PY'
import sys
h = sys.argv[1]
p = 'index.html'
s = open(p, encoding='utf-8').read()
old = 'name="build" content="'
i = s.find(old)
assert i != -1, 'no build meta in index.html'
j = s.find('"', i + len(old))
s = s[:i + len(old)] + h + s[j:]
open(p, 'w', encoding='utf-8').write(s)
print('stamped', h)
PY

git add index.html
git commit -q -m "Build stamp: $CONTENT"
git push "https://x-access-token:${TOKEN}@github.com/sivendra143/pattu-saree.git" main

# write the page to a file rather than piping into grep -q: grep exits on the
# match, curl dies of a broken pipe, and pipefail then reports a false failure
for i in $(seq 1 10); do
  curl -fsS "https://sivendra143.github.io/pattu-saree/?cb=$RANDOM$i" -o /tmp/pattu-deploy.html || true
  if grep -q "name=\"build\" content=\"$CONTENT\"" /tmp/pattu-deploy.html 2>/dev/null; then
    echo "live: content $CONTENT, head $(git rev-parse --short HEAD)"
    exit 0
  fi
  sleep 6
done
echo "Pages did not serve build $CONTENT within two minutes" >&2
exit 1
