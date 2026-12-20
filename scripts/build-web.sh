#!/usr/bin/env bash
# Rebuild site/ (offline-capable web version) from the Expo source.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf site.new && EXPO_OFFLINE=1 CI=1 npx expo export --platform web --output-dir site.new
cp site/icon-192.png site/icon-512.png site/apple-touch-icon.png site/manifest.webmanifest site.new/
rm -f site.new/metadata.json
python3 scripts/pwa.py site.new
rm -rf site && mv site.new site
