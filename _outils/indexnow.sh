#!/usr/bin/env bash
# Envoie à IndexNow les pages du sitemap modifiées depuis le commit donné.
# Usage : indexnow.sh <commit> [--simulation]. Première mise en ligne de la clé : toutes les pages.
set -euo pipefail
avant="$1"; mode="${2:-}"
site="https://cap-euromed.fr"
cle=$(ls | grep -E '^[0-9a-f]{32}\.txt$' | head -1); cle="${cle%.txt}"
modifies=$(git diff --name-only --diff-filter=AMR "$avant" HEAD)
sitemap="${SITEMAP:-$(curl -fsS "$site/sitemap.xml")}"
pages=$(grep -oE '<loc>[^<]+' <<<"$sitemap" | cut -c6-)
if grep -qx "$cle.txt" <<<"$modifies"; then
  urls="$pages"
else
  candidats=$(sed -nE \
    -e "s#^_guides/(.+)\.html\$#$site/guides/\1/#p" \
    -e "s#^index\.html\$#$site/#p" \
    -e "s#^([^_.].*/)index\.html\$#$site/\1#p" \
    -e "s#^_data/faq\.yml\$#$site/faq/\n$site/en/faq/#p" <<<"$modifies")
  urls=$(grep -Fx -f <(echo "$candidats") <<<"$pages" || true)
fi
[ -n "$urls" ] || { echo "Aucune page à envoyer."; exit 0; }
echo "$urls"
[ "$mode" = "--simulation" ] && exit 0
jq -Rn --arg k "$cle" '{host: "cap-euromed.fr", key: $k, urlList: [inputs]}' <<<"$urls" |
  curl -fsS -w 'IndexNow : %{http_code}\n' -H 'Content-Type: application/json; charset=utf-8' --data-binary @- https://api.indexnow.org/indexnow
