#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Builds the Linux download for a release: dist/SonaDailyWisdom-Linux.tar.gz
# and dist/SonaDailyWisdom-Linux-Installer.sh.
#   bash scripts/make-linux-download.sh [TAG]     (default: the newest tag)
# The download holds the app's code from TAG, with the Linux installer
# scripts from the current branch. The starter "sona-daily-wisdom" at the top runs it.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:-$(git describe --tags --abbrev=0)}
OUT=dist; mkdir -p "$OUT"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
git archive --prefix=SonaDailyWisdom/ "$TAG" | tar x -C "$W"
mkdir -p "$W/SonaDailyWisdom/scripts"
cp scripts/build-linux.sh scripts/linux-installer.sh scripts/make-linux-download.sh "$W/SonaDailyWisdom/scripts/"
cp sona-daily-wisdom "$W/SonaDailyWisdom/sona-daily-wisdom"
# Only the starter and the .sh scripts may be marked as programs.
find "$W/SonaDailyWisdom" -type f ! -name '*.sh' -exec chmod a-x {} +
chmod +x "$W/SonaDailyWisdom/sona-daily-wisdom" "$W/SonaDailyWisdom"/scripts/*.sh
tar czf "$OUT/SonaDailyWisdom-Linux.tar.gz" --owner=0 --group=0 --sort=name -C "$W" SonaDailyWisdom
cp scripts/linux-installer.sh "$OUT/SonaDailyWisdom-Linux-Installer.sh"
echo "Made $OUT/SonaDailyWisdom-Linux.tar.gz and $OUT/SonaDailyWisdom-Linux-Installer.sh from $TAG."
