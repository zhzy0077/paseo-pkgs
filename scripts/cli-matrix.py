"""Select missing standalone CLI archives for the native Linux runners."""
import json
import sys

version = sys.argv[1]
existing = set(sys.stdin.read().splitlines())
jobs = []
for arch, runner in (("x86_64", "ubuntu-22.04"), ("aarch64", "ubuntu-22.04-arm")):
    asset = f"Paseo-{version}-linux-{arch}.tar.zst"
    if asset not in existing:
        jobs.append({"arch": arch, "runner": runner, "asset": asset})

print(json.dumps({"include": jobs}, separators=(",", ":")))
