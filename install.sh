#!/bin/sh
# Puts every Herdr mod in this repo (each <folder>/mods/<name>/) into the Herdr
# app home and checks it. A mod you already have is skipped unless --force.
#
#   ./install.sh           copy the mods
#   ./install.sh --link    link them instead, so edits in this clone reach Herdr
#   ./install.sh --force   replace mods of the same names
#
# HERDR_APP_HOME picks another app home (default ~/.config/herdr-app). Keys
# aren't merged: each folder's keys.json lists the ones its mod expects.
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
mkdir -p "$home_dir/mods"

for mod in "$here"/*/mods/*/; do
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
  if command -v herdr-app >/dev/null 2>&1; then
    herdr-app check "$target" >/dev/null 2>&1 \
      && echo "       check passed" \
      || echo "       check FAILED: run herdr-app check $target"
  fi
done

cat <<MSG

Done. Add each mod's keys from its folder's keys.json to $home_dir/keys.json
(new-worktree: cmd-shift-n), or open it from the palette. herdline and
herdrail have no keys: put herdline's block in a status row of your layout, and
herdrail's in place of its sidebar's spaces block (see their READMEs).
MSG
