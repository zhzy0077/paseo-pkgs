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
    rpm = f"Paseo-{version}-{arch}.rpm"
    legacy_rpm = f"Paseo-{version}-{rpm_release}-{arch}.rpm"
    for kind, asset in (
        ("rpm", rpm),
        ("sea", f"Paseo-{version}-linux-{arch}.tar.zst"),
    ):
        if kind == "rpm" and legacy_rpm in existing:
            continue
        if asset not in existing:
            jobs.append({
                "kind": kind,
                "arch": arch,
                "electron_arch": electron_arch,
                "runner": runner,
                "asset": asset,
            })

print(json.dumps({"include": jobs}, separators=(",", ":")))
