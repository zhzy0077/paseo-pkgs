"""Return one build entry for each missing release asset."""
import json
import sys

version, rpm_release = sys.argv[1:]
existing = set(sys.stdin.read().splitlines())
jobs = []
for arch, electron_arch, runner in (
    ("x86_64", "x64", "ubuntu-22.04"),
    ("aarch64", "arm64", "ubuntu-22.04-arm"),
):
    for kind, asset in (
        ("rpm", f"Paseo-{version}-{rpm_release}-{arch}.rpm"),
        ("sea", f"Paseo-{version}-linux-{arch}.tar.zst"),
    ):
        if asset not in existing:
            jobs.append({
                "kind": kind,
                "arch": arch,
                "electron_arch": electron_arch,
                "runner": runner,
                "asset": asset,
            })

print(json.dumps({"include": jobs}, separators=(",", ":")))
