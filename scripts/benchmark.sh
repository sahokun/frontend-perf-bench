#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C
export npm_config_update_notifier=false

if (( $# > 1 )); then
  printf 'Usage: benchmark.sh [directory for checkout and build]\n' >&2
  exit 2
fi

repo=$(git -C "$(dirname -- "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
revision=$(git -C "$repo" rev-parse HEAD)
work_root=$(realpath -e -- "${1:-$HOME}")
work=$(mktemp -d -- "$work_root/frontend-perf-work.XXXXXX")
cache=
cleanup() {
  rm -rf -- "$work"
  if [[ -n "$cache" ]]; then
    rm -rf -- "$cache"
  fi
}
trap cleanup EXIT
cache=$(mktemp -d -- "$HOME/frontend-perf-cache.XXXXXX")

printf 'commit=%s\nnode=%s npm=%s\n' "$revision" "$(node --version)" "$(npm --version)"
printf 'kernel=%s arch=%s cpu=%s\n' "$(uname -r)" "$(uname -m)" "$(nproc)"
free -h | sed -n '1,2p'
printf 'work-filesystem=%s cache-filesystem=%s\n\n' \
  "$(findmnt -no FSTYPE -T "$work")" "$(findmnt -no FSTYPE -T "$cache")"

npm_flags=(--cache "$cache" --include=dev --no-audit --no-fund --ignore-scripts=false)

measure() {
  local label=$1 status=0 line
  local TIMEFORMAT="$label"$'\twall=%3Rs\tuser=%3Us\tsys=%3Ss'
  local log="$cache/command.log"
  shift
  printf 'Running %s\n' "$label"
  { time "$@" >"$log" 2>&1; } || status=$?
  while IFS= read -r line || [[ -n "$line" ]]; do
    line=${line//"$work"/<work-dir>}
    line=${line//"$cache"/<npm-cache>}
    line=${line//"$repo"/<repository>}
    line=${line//"$HOME"/<home>}
    printf '%s\n' "$line"
  done < "$log"
  return "$status"
}

for run in online 1 2 3; do
  checkout="$work/$run"
  mkdir -- "$checkout"
  git -C "$repo" archive "$revision" | tar -xf - -C "$checkout"

  (
    cd "$checkout"
    if [[ "$run" == online ]]; then
      measure npm-ci-empty-cache npm ci "${npm_flags[@]}"
    else
      measure "npm-ci-offline-$run" npm ci "${npm_flags[@]}" --offline
      measure "build-app-$run" npm run build:app
      measure "build-storybook-$run" npm run build:storybook
      if [[ "$run" == 3 ]]; then
        printf 'node_modules-files=%s\n' "$(find node_modules -type f -printf . | wc -c)"
      fi
    fi
    printf '\n'
  )
done

exit 0
