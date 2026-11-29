#!/usr/bin/env bash
set -euo pipefail

version=${1:?Provide the Paseo version}
arch=${2:?Provide the Linux architecture}
output=${3:?Provide an output directory}
scripts=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
test "$(uname -s)" = Linux
test "$(uname -m)" = "$arch"
mkdir -p "$output"
output=$(cd "$output" && pwd)
work=$(mktemp -d)
trap 'rm -r -- "$work"' EXIT
cd "$work"

mkdir deps
(
  cd deps
  printf '{"private":true}\n' >package.json
  npm install --save-exact --no-audit --no-fund "@getpaseo/cli@$version"
)
tar -C deps --wildcards --no-anchored --exclude='@anthropic-ai/claude-agent-sdk-linux-*' \
  -cf - ./node_modules | gzip -1 >payload.tar.gz
tar -tzf payload.tar.gz >payload-files.txt
grep -Fq 'node_modules/@anthropic-ai/claude-agent-sdk/package.json' payload-files.txt
if grep -Eq '/@anthropic-ai/claude-agent-sdk-linux-[^/]+/claude$' payload-files.txt; then
  echo "The payload contains a Claude SDK platform executable" >&2
  exit 1
fi

cp "$scripts/sea-entry.cjs" "$scripts/sea-import.cjs" .
sha256sum payload.tar.gz | cut -d ' ' -f 1 >runtime-id
cat >sea.json <<'JSON'
{
  "main": "sea-entry.cjs",
  "output": "paseo",
  "disableExperimentalSEAWarning": true,
  "assets": {
    "payload": "payload.tar.gz",
    "import": "sea-import.cjs",
    "runtime-id": "runtime-id"
  }
}
JSON
node --build-sea sea.json
tar --use-compress-program='zstd -q -10 -T2' -cf "$output/Paseo-$version-linux-$arch.tar.zst" paseo
