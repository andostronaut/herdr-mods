#!/bin/sh
# Puts Herdgrid and every mod in this repo into the Herdr app home and checks the mods: the
# layout (layouts/herdgrid.json, and its card in Settings), the other authors' mods it uses (mods/<name>/) and our own
# (<folder>/mods/<name>/). A mod or layout you already have is skipped unless --force.
#
#   ./install.sh           copy them
#   ./install.sh --link    link the mods instead, so edits in this clone reach Herdr. The layout
#                          is copied all the same: Herdr applies a layout's edits when its own
#                          folder changes, so through a link they arrive late.
#   ./install.sh --force   replace mods and the layout of the same names
#
# With Go, it first builds branch-pr's and branch-issue's helpers from helpers/, and on macOS
# with swiftc, Better Alerts' notifier. HERDR_APP_HOME picks another app home (default
# ~/.config/herdr-app). Keys aren't merged: keys.json lists the ones the layout's mods expect.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
home_dir=${HERDR_APP_HOME:-"$HOME/.config/herdr-app"}
link=0
force=0
for arg in "$@"; do
  case "$arg" in
    --link) link=1 ;;
    --force) force=1 ;;
    *) echo "usage: $0 [--link] [--force]" >&2; exit 2 ;;
  esac
done

if [ ! -d "$home_dir" ]; then
  echo "No Herdr app home at $home_dir. Start the Herdr app once, then run this again." >&2
  exit 1
fi
mkdir -p "$home_dir/mods" "$home_dir/layouts"

# The helpers first, so the mods carry them when they're copied.
if command -v go >/dev/null 2>&1; then
  (cd "$here/helpers/branch-pr" && go build -trimpath -o ../../mods/branch-pr/bin/herdr-pr .) \
    && echo "built  mods/branch-pr/bin/herdr-pr"
  (cd "$here/helpers/branch-issue" && go build -trimpath -o ../../mods/branch-issue/bin/herdr-linear .) \
    && echo "built  mods/branch-issue/bin/herdr-linear"
else
  echo "no Go: the PRs and Issues panels need their helpers built (README, What it needs)"
fi
# Better Alerts' notifier, so its notifications carry Herdr's icon and a click opens the agent.
if [ "$(uname -s)" = Darwin ]; then
  if command -v swiftc >/dev/null 2>&1; then
    sh "$here/helpers/better-alerts/build.sh" "$here/mods/better-alerts/bin" >/dev/null \
      && echo "built  mods/better-alerts/bin/HerdrAlerts.app"
  else
    echo "no swiftc: alerts come through osascript until the notifier is built (README, What it needs)"
  fi
fi

for mod in "$here"/mods/*/ "$here"/*/mods/*/; do
  mod=${mod%/}
  name=$(basename "$mod")
  target="$home_dir/mods/$name"
  if [ -L "$target" ] && [ "$(readlink "$target")" = "$mod" ]; then
    echo "ok     $target (linked here already)"
    continue
  fi
  if [ -e "$target" ] || [ -L "$target" ]; then
    if [ "$force" -eq 0 ]; then
      echo "skip   $target (exists; --force replaces it)"
      continue
    fi
    rm -rf "$target"
  fi
  if [ "$link" -eq 1 ]; then
    ln -s "$mod" "$target"
    echo "linked $target"
  else
    cp -R "$mod" "$target"
    echo "added  $target"
  fi
  # The check writes its environment out byte by byte, at background priority: with a small
  # one it takes a second, even while something else keeps the disk busy.
  if command -v herdr-app >/dev/null 2>&1; then
    env -i HOME="$HOME" PATH="$PATH" ${HERDR_APP_HOME:+"HERDR_APP_HOME=$HERDR_APP_HOME"} \
      herdr-app check "$target" >/dev/null 2>&1 \
      && echo "       check passed" \
      || echo "       check FAILED: run herdr-app check $target"
  fi
done

# The layout and the card Settings shows for it (layouts/herdgrid.svg).
for layout in "$here"/layouts/*.json "$here"/layouts/*.svg; do
  target="$home_dir/layouts/$(basename "$layout")"
  if [ -e "$target" ] && [ "$force" -eq 0 ]; then
    echo "skip   $target (exists; --force replaces it)"
    continue
  fi
  cp "$layout" "$target"
  echo "added  $target"
done

cat <<MSG

Done. Show Herdgrid with ctrl-shift-l, or: herdr-app do layout.switch '{"name":"herdgrid"}'
Its mods expect the keys in keys.json: add them to $home_dir/keys.json (herdtrees'
cmd-shift-n is also in herdtrees/keys.json). herdline and herdrail are in the layout already;
on their own, see their READMEs.
MSG
