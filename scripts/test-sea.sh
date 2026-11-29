#!/usr/bin/env bash
set -euo pipefail

archive=${1:?Provide the SEA archive}
version=${2:?Provide the Paseo version}
arch=${3:?Provide the Linux architecture}
test "$(uname -m)" = "$arch"
archive=$(realpath "$archive")
work=$(mktemp -d)
cd "$work"
export HOME="$work/home" XDG_CACHE_HOME="$work/cache" SHELL=/bin/sh
unset PASEO_HOME PASEO_HOST PASEO_AGENT_ID PASEO_WORKSPACE_ID ENV BASH_ENV
mkdir home bin daemon workspace
daemon_home="$work/daemon"
paseo() { env PATH="$work/bin" "$work/paseo" "$@" --home "$daemon_home"; }
cleanup() {
  if test -S "$work/daemon.sock"; then paseo daemon stop || true; fi
  rm -r -- "$work"
}
trap cleanup EXIT
for tool in tar gzip git sh bash ps; do ln -s "$(command -v "$tool")" "bin/$tool"; done
test -z "$(PATH="$work/bin" command -v node || true)"

zstd -tq "$archive"
tar --zstd -xf "$archive"
case "$arch" in
  x86_64) expected_machine='Advanced Micro Devices X86-64' ;;
  aarch64) expected_machine='AArch64' ;;
  *) exit 1 ;;
esac
LC_ALL=C readelf -h paseo | grep -F "Machine:" | grep -F "$expected_machine"
test "$(paseo --version)" = "$version"
git -C workspace init -q
printf '{"daemon":{"listen":"%s/daemon.sock","relay":{"enabled":false}},"features":{"dictation":{"enabled":false}}}\n' "$work" >daemon/config.json
paseo daemon start --timeout 30
paseo terminal create --cwd "$work/workspace" --name "SEA smoke" --json >terminal.json
terminal=$(python3 -c 'import json; print(json.load(open("terminal.json"))["id"])')
paseo terminal send-keys "$terminal" -l "printf '%s%s\\n' SEA_ SMOKE_OK"
paseo terminal send-keys "$terminal" Enter
for attempt in {1..10}; do
  paseo terminal capture "$terminal" >capture.txt
  if grep -qxF SEA_SMOKE_OK capture.txt; then break; fi
  sleep 0.25
done
grep -xF SEA_SMOKE_OK capture.txt
paseo terminal kill "$terminal"
paseo daemon stop
test ! -S daemon.sock
