#!/usr/bin/env bash
# Push, wait for Pages, shoot the live page at both sizes, and build side-by-side
# comparisons against the reference screenshots.
#   ./tools/deploy.sh "commit message" [section ...]
# Section names map to screens/live-<name>-<size>.png and are compared against
# /workspace/ref/noolam/<name>.png when that file exists.
set -euo pipefail
cd /workspace/pattu
MSG="${1:-update}"; shift || true
TOKEN=$(cat ~/.vault/github-token-2ddc96/password)

git add -A
git -c user.email=build@instinct.local -c user.name="PATTU build" commit -q -m "$MSG" || echo "nothing to commit"
git push "https://x-access-token:${TOKEN}@github.com/sivendra143/pattu-saree.git" main
echo "pushed; waiting for Pages"
sleep 45

V=$(date +%s)
sed -e "s#final-#live-#g" -e "s#?capture=1#?capture=1\&v=${V}#" tools/final.mjs > tools/live.mjs
node tools/live.mjs

python3 tools/compare.py /workspace/ref/noolam/01-hero.png screens/live-hero-1600x900.png screens/cmp-hero-1600.png 1600 900
python3 tools/compare.py /workspace/ref/aruvi/phone-hero-crop.png screens/live-hero-390x844.png screens/cmp-hero-390.png 390 844
for s in "$@"; do
  [ -f "/workspace/ref/noolam/${s}.png" ] || { echo "no reference for $s"; continue; }
  python3 tools/compare.py "/workspace/ref/noolam/${s}.png" "screens/live-${s}-1600x900.png" "screens/cmp-${s}-1600.png" 1600 900
done
echo "done"
