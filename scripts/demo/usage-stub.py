#!/usr/bin/env python3
"""usage-status's usage.py, for the demo stage: made-up Claude usage, so the gauge shows
without reading anyone's login, and a made-up account. Same output as the real one:
{"ok": true, ...windows, "account": ...}."""
import json
import time
from datetime import datetime, timedelta, timezone

now = datetime.now(timezone.utc)
iso = lambda delta: (now + delta).isoformat().replace("+00:00", "Z")
print(json.dumps({
    "ok": True,
    "fetched_at": time.time(),
    "five_hour": {"utilization": 38, "resets_at": iso(timedelta(hours=2, minutes=40))},
    "seven_day": {"utilization": 22, "resets_at": iso(timedelta(days=4, hours=6))},
    "account": "avery@example.com",
}))
