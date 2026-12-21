#!/bin/bash
# Codex Prism · local Mac Studio installer · GPL-3.0-only · 2026-12-21
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p work outputs
base=$(mktemp -d "$PWD/work/manager-XXXXXX")
ditto -x -k outputs/Codex-Prism-Mac.zip "$base"
app="$base/Codex Prism Manager.app"
resources="$app/Contents/Resources"
mkdir -p "$resources" "$app/Contents/MacOS"
plutil -lint installer/Info.plist
cp installer/Info.plist "$app/Contents/"
cp "$base/Codex Prism.app/Contents/Resources/Prism.icns" "$resources/"
mv "$base/Codex Prism.app" "$resources/Studio.payload"
codesign --verify --strict "$resources/Studio.payload"
swiftc -module-cache-path "$PWD/work/swift-cache" -O -target arm64-apple-macos13.0 installer/ManagerCore.swift installer/ManagerUI.swift -o "$app/Contents/MacOS/PrismManager"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
ditto -c -k --norsrc --keepParent "$app" "$base/Codex-Prism-Manager.zip"
mv "$base/Codex-Prism-Manager.zip" outputs/
echo "$app"
