#!/usr/bin/env bash
# Capture the current VS Code window (or the full screen as fallback).
# Usage: tools/snapshot-vscode.sh [output.png]
set -euo pipefail

out="${1:-/tmp/vscode-preview.png}"

osascript -e 'tell application "Visual Studio Code" to activate' >/dev/null 2>&1 || true
sleep 1

bounds="$(osascript -e 'tell application "System Events" to tell process "Code" to get {position, size} of front window' 2>/dev/null || true)"

if [[ -n "${bounds}" ]]; then
  x="$(printf '%s' "${bounds}" | cut -d, -f1 | tr -d ' ')"
  y="$(printf '%s' "${bounds}" | cut -d, -f2 | tr -d ' ')"
  w="$(printf '%s' "${bounds}" | cut -d, -f3 | tr -d ' ')"
  h="$(printf '%s' "${bounds}" | cut -d, -f4 | tr -d ' ')"
  screencapture -x -R"${x},${y},${w},${h}" "${out}"
else
  screencapture -x "${out}"
fi

printf '%s\n' "${out}"
