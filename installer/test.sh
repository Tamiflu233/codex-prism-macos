#!/bin/bash
# Codex Prism · Mac Studio · GPL-3.0-only · 2026-12-21
# Accept an optional older, unmodified .app to test cross-build migration.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p work
testdir=$(mktemp -d "$PWD/work/verify-manager-XXXXXX")
ditto -x -k outputs/Codex-Prism-Manager.zip "$testdir"
manager="$testdir/Codex Prism Manager.app"
payload="$manager/Contents/Resources/Studio.payload"
codesign --verify --strict --deep "$manager"
codesign --verify --strict "$payload"
swiftc -module-cache-path "$PWD/work/swift-cache" -D MANAGER_TEST installer/ManagerCore.swift installer/ManagerTests.swift -o "$testdir/test-manager"
"$testdir/test-manager" "$payload" "${1:-$payload}"
