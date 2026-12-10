"""Herdcrew's demo crew: pollock's Claude Code and stingray's Codex, a made-up talk between them,
their statuses, two notes, and one message still held for your OK. `crew-seed.py <state folder> <pollock> <stingray>`,
the two being the agents' terminal addresses. It writes what the panel and `crew` read."""
import json
import os
import sys
import time

state, pollock, stingray = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(state, exist_ok=True)
now = int(time.time() * 1000)
ago = lambda minutes: now - minutes * 60 * 1000
crew = {
    "id": "cdemo",
    "name": "pollock+stingray",
    "hold": True,
    "created": ago(15),
    "members": [
        {"address": pollock, "name": "pollock", "space": "pollock", "tab": "Checkout redesign", "program": "Claude Code"},
        {"address": stingray, "name": "stingray", "space": "stingray", "tab": "Fix login redirect", "program": "Codex"},
    ],
}
with open(os.path.join(state, "crews.json"), "w", encoding="utf-8") as f:
    json.dump({"crews": [crew]}, f, indent=2)

note = "Sign-in keeps ?next= now: send people to /checkout?step=payment after they log in."
plan = "The review step shows for orders over $500; Checkout.tsx owns the list of steps, so ask before changing it."
log = [
    {"id": "m1", "at": ago(14), "from": "herdcrew", "to": pollock, "kind": "intro", "text": "(introduction)"},
    {"event": "delivered", "id": "m1", "to": pollock, "at": ago(14)},
    {"id": "m2", "at": ago(14), "from": "herdcrew", "to": stingray, "kind": "intro", "text": "(introduction)"},
    {"event": "delivered", "id": "m2", "to": stingray, "at": ago(14)},
    {"id": "m3", "at": ago(12), "from": pollock, "to": stingray, "kind": "tell",
     "text": "Does your redirect fix touch src/checkout/Checkout.tsx? I'm reworking it into one page."},
    {"event": "approved", "id": "m3", "at": ago(11)},
    {"event": "delivered", "id": "m3", "to": stingray, "at": ago(11)},
    {"id": "m4", "at": ago(9), "from": stingray, "to": pollock, "kind": "reply", "re": "m3",
     "text": "No, only src/auth/redirect.ts. It keeps ?next= through an expired session, so checkout can send people back."},
    {"event": "approved", "id": "m4", "at": ago(8)},
    {"event": "delivered", "id": "m4", "to": pollock, "at": ago(8)},
    {"id": "m5", "at": ago(7), "from": stingray, "to": "*", "kind": "post", "text": note},
    {"id": "s1", "at": ago(6), "from": pollock, "to": "*", "kind": "status", "text": "Wiring the review step into Checkout.tsx"},
    {"id": "m7", "at": ago(5), "from": pollock, "to": "*", "kind": "post", "text": plan},
    {"id": "s2", "at": ago(2), "from": stingray, "to": "*", "kind": "status", "text": "Adding the /checkout?step=payment login test"},
    {"id": "m6", "at": ago(1), "from": pollock, "to": stingray, "kind": "tell",
     "text": "Can you add a test that /checkout?step=payment survives the login? I'll wire the review step after it."},
]
with open(os.path.join(state, "log-cdemo.jsonl"), "w", encoding="utf-8") as f:
    for record in log:
        f.write(json.dumps(record) + "\n")
with open(os.path.join(state, "notes-cdemo.md"), "w", encoding="utf-8") as f:
    stamp = lambda minutes: time.strftime("%Y-%m-%d %H:%M", time.localtime(ago(minutes) / 1000))
    f.write(f"# pollock+stingray\n\n## stingray · {stamp(7)}\n\n{note}\n\n## pollock · {stamp(5)}\n\n{plan}\n")
