#!/bin/sh
# Herdgrid's preview, staged apart from your own Herdr: its own core, app home, HOME and
# project, all made up. The idea is herdr-t3's demo stage; this smaller one is for Herdgrid.
#   stage.sh up     build the scene in $DEMO (default /private/tmp/herdgrid-demo), open its window
#   stage.sh shot   save that window to $DEMO/shot.png
#   stage.sh down   close the window, stop its core and delete $DEMO
#   stage.sh crew   then a second agent and a made-up crew, for Herdcrew's preview
#   stage.sh do …   run a command as the demo: stage.sh do herdr-app status
# Nothing of yours goes in: the agents are stand-ins (fake-agent), the project is made by
# repos.sh, usage-status reads usage-stub.py instead of a Claude login, and the sidebar runs
# Herdrail's own demo (its made-up spaces, pull requests and second machine). macOS only.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
src=$(cd "$here/../.." && pwd)
D=${DEMO:-/private/tmp/herdgrid-demo}
H=$D/home A=$D/app B=$D/bin
case $D in
  *..*) echo "DEMO can't contain .." >&2; exit 1 ;;
  /private/tmp/?*) ;;
  *) echo "DEMO must be under /private/tmp: down deletes it" >&2; exit 1 ;;
esac
# down deletes only a folder up made.
mark=$D/.herdgrid-demo
app_bin=""
for a in "$HOME/Applications/Herdr.app" /Applications/Herdr.app; do
  [ -x "$a/Contents/MacOS/Herdr" ] && { app_bin=$a/Contents/MacOS/Herdr; break; }
done
tools=$(dirname "$(command -v herdr-app)")

# Only the demo's variables: an agent's shell exports its own core and app home, which would leak in.
demo() {
  env -i HOME="$H" USER=demo LOGNAME=demo SHELL=/bin/zsh TERM=xterm-256color LANG=en_US.UTF-8 \
    PATH="$B:$tools:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HC_SESSION=herdgrid-demo \
    XDG_CONFIG_HOME="$D/xdg/config" XDG_STATE_HOME="$D/xdg/state" XDG_DATA_HOME="$D/xdg/data" \
    XDG_RUNTIME_DIR="$D/xdg/run" XDG_CACHE_HOME="$D/xdg/cache" \
    HERDR_APP_HOME="$A" HERDR_TELEMETRY=0 DO_NOT_TRACK=1 "$@"
}
core_id() { python3 -I -c 'import json, sys; print(json.load(sys.stdin)["core"]["id"])'; }
# The demo's core must not be yours: HC_SESSION gives it one of its own.
mine() { [ "$(demo hc server status --json | core_id)" != "$(hc server status --json | core_id)" ]; }
# Only a Herdr started with this app home is the demo's window.
ours() { [ -f "$D/app.pid" ] && ps eww -o command= -p "$(cat "$D/app.pid")" 2>/dev/null | grep -qF "HERDR_APP_HOME=$A "; }

install_app() {
  mkdir -p "$A/mods" "$A/layouts"
  # Every mod Herdgrid uses: the repo's mods/ and our own mods' folders.
  # (No trailing slash on the source: macOS cp would copy the folder's contents, not the folder.)
  # Not Better Alerts: the demo's agents would post on your own desktop.
  for m in "$src"/mods/*/ "$src"/*/mods/*/; do
    case $(basename "${m%/}") in better-alerts) continue ;; esac
    cp -R "${m%/}" "$A/mods/"
  done
  cp "$here/usage-stub.py" "$A/mods/usage-status/usage.py"
  # Herdgrid with the sidebar on Herdrail's demo.
  python3 -I - "$src/layouts/herdgrid.json" "$A/layouts/herdgrid.json" <<'PY'
import json, sys
layout = json.load(open(sys.argv[1]))
def walk(node):
    if node.get("children"):
        node["children"] = [c for c in node["children"] if (c.get("content") or {}).get("mod") != "better-alerts"]
    content = node.get("content") or {}
    if content.get("mod") == "herdrail":
        content.setdefault("props", {})["demo"] = True
    for child in node.get("children", []) or []:
        walk(child)
walk(layout)
json.dump(layout, open(sys.argv[2], "w"), indent=2)
PY
  cp "$src/keys.json" "$A/keys.json"
  cat > "$A/settings.json" <<'EOF'
{
  "layouts": { "herdgrid": { "pane_gaps": "4", "sidebar_button": "rail" } },
  "zoom": 1, "font_size": 13, "font_ligatures": false, "telemetry": false,
  "sounds": { "enabled": false }
}
EOF
  cat > "$A/shared.json" <<'EOF'
{ "layout": "herdgrid", "frame.welcomed": "finished", "workspace.panels": ["files", "changes", "search"] }
EOF
  # This version already ran, so a fresh app home shows no "Updated to …" notice.
  version=$(plutil -extract CFBundleShortVersionString raw "${app_bin%/MacOS/Herdr}/Info.plist")
  printf '{ "last_run": "%s", "presented": [] }\n' "$version" > "$A/update-notes.json"
}

# One space on the pollock worktree: its agent redesigning the checkout, a shell beside it, and
# the Changes panel open on its work.
scene() {
  wt=$H/worktrees/acme-web/pollock
  argv=$(jq -nc '$ARGS.positional' --args "$B/claude" working "Checkout redesign" \
    "> Redesign checkout as one page: address and payment side by side." "" \
    "⏺ I'll start from the cart summary, then build the two forms." "" \
    "⏺ Read(src/checkout/Cart.tsx)" "  ⎿  Read 4 lines" "" \
    "⏺ Write(src/checkout/AddressForm.tsx)" "  ⎿  Wrote 3 lines to src/checkout/AddressForm.tsx" "" \
    "⏺ Write(src/checkout/PaymentForm.tsx)" "  ⎿  Wrote 3 lines to src/checkout/PaymentForm.tsx" "" \
    "⏺ Bash(npm test -- checkout)" "  ⎿  ✓ src/checkout/Checkout.test.tsx (1 test)" "" \
    "⏺ Update(src/checkout/Cart.tsx)" "  ⎿  Updated src/checkout/Cart.tsx with 1 addition" "" \
    "✻ Wiring the review step… (2m 14s · esc to interrupt)")
  r=$(demo herdr-app do space.new "$(jq -nc --arg f "$wt" --argjson a "$argv" \
    '{name: "pollock", folder: $f, tab: "Checkout redesign", argv: $a}')")
  space=$(echo "$r" | jq -r .space)
  agent_tab=$(echo "$r" | jq -r '.tab // empty')
  demo herdr-app do tab.new "$(jq -nc --arg s "$space" --arg f "$wt" '{space: $s, folder: $f, name: "zsh"}')" >/dev/null
  [ -z "$agent_tab" ] || demo herdr-app do tab.select "$(jq -nc --arg t "$agent_tab" '{id: $t}')" >/dev/null
  demo herdr-app do layout.show '{"id":"panel"}' >/dev/null
  demo herdr-app do layout.select '{"stack":"panel-body","child":"changes"}' >/dev/null
}

# Herdcrew's preview, after the scene: a Codex in stingray, idle, and a made-up crew of the two
# agents (crew-seed.py), with the Crews panel shown.
crew_scene() {
  wt=$H/worktrees/acme-web/stingray
  argv=$(jq -nc '$ARGS.positional' --args "$B/codex" idle "Fix login redirect" \
    "› Keep the return URL through the login redirect." "" \
    "• The redirect dropped ?next= when the session expired: fixed in src/auth/redirect.ts." "" \
    "• Added a test for the expired session; all 12 auth tests pass.")
  demo herdr-app do space.new "$(jq -nc --arg f "$wt" --argjson a "$argv" \
    '{name: "stingray", folder: $f, tab: "Fix login redirect", argv: $a}')" >/dev/null
  for _ in $(seq 20); do
    ls=$(demo hc ls --json)
    a=$(echo "$ls" | jq -r '[.terminals[] | select(.cwd | endswith("/pollock")) | select(.agent == "claude")][0].address // empty')
    b=$(echo "$ls" | jq -r '[.terminals[] | select(.cwd | endswith("/stingray")) | select(.agent == "codex")][0].address // empty')
    [ -n "$a" ] && [ -n "$b" ] && break
    sleep 1
  done
  [ -n "$a" ] && [ -n "$b" ] || { echo "the demo's agents didn't come up" >&2; exit 1; }
  python3 -I "$here/crew-seed.py" "$H/.local/state/herdcrew" "$a" "$b"
  demo herdr-app do layout.show '{"id":"panel"}' >/dev/null
  demo herdr-app do layout.select '{"stack":"panel-body","child":"crews"}' >/dev/null
  echo "crew: pollock is $a, stingray is $b"
}

up() {
  [ -e "$D" ] && { echo "$D exists: stage.sh down first" >&2; exit 1; }
  [ -n "$app_bin" ] || { echo "Herdr.app not found" >&2; exit 1; }
  mkdir -p "$H" "$B" "$D/xdg/config" "$D/xdg/state" "$D/xdg/data" "$D/xdg/run" "$D/xdg/cache"
  touch "$mark"
  printf '[user]\n\tname = Avery Chen\n\temail = avery@example.com\n[init]\n\tdefaultBranch = main\n' > "$H/.gitconfig"
  for a in claude codex; do ln -s "$here/fake-agent" "$B/$a"; done
  demo sh "$here/repos.sh" "$H"
  install_app
  # The core it starts lives on: give it a log, not this script's output, or the output never ends.
  demo hc server status --json >/dev/null 2>>"$D/core.log"
  mine || { echo "the demo core is your own: stopping" >&2; exit 1; }
  # Its window: a Herdr of its own, detached from this shell.
  ( cd "$H" && demo python3 -I -c 'import os, sys; os.setsid(); os.execv(sys.argv[1], sys.argv[1:])' "$app_bin" \
      > "$D/app.log" 2>&1 < /dev/null & )
  for _ in $(seq 40); do demo herdr-app status >/dev/null 2>&1 && break; sleep 1; done
  demo herdr-app status >/dev/null 2>&1 || { echo "the demo window didn't come up: see $D/app.log" >&2; exit 1; }
  # Its pid, found by its app home: `$!` would be the subshell that runs `demo`.
  ps eww -axo pid=,command= | grep -F "HERDR_APP_HOME=$A " | grep -F "$app_bin" | awk 'NR == 1 { print $1 }' > "$D/app.pid"
  demo herdr-app do layout.switch '{"name":"herdgrid"}' >/dev/null
  scene
  echo "staged in $D; stage.sh shot, then stage.sh down"
}

shot() {
  ours || { echo "no demo window: stage.sh up first" >&2; exit 1; }
  demo herdr-app shot "$D/shot.png" >/dev/null
  echo "$D/shot.png"
}

down() {
  [ -f "$mark" ] || { echo "$D isn't a demo stage" >&2; exit 1; }
  ! ours || kill "$(cat "$D/app.pid")"
  # Asking a core that isn't running starts one: look for the demo's (its socket is in $D) first.
  if pgrep -f "herdr-core hold --socket $D/" >/dev/null && mine; then
    demo hc server stop >/dev/null 2>&1 || true
  fi
  rm -rf "$D"
  echo "removed $D"
}

case ${1:-} in
  up) up ;;
  shot) shot ;;
  down) down ;;
  crew) ours || { echo "no demo window: stage.sh up first" >&2; exit 1; }; crew_scene ;;
  do) shift; demo "$@" ;;
  *) echo "usage: stage.sh up | crew | shot | down | do <command…>" >&2; exit 2 ;;
esac
