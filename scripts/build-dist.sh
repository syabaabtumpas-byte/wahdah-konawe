#!/usr/bin/env bash
# Menyiapkan folder dist/ berisi aset publik untuk deployment Worker.
set -euo pipefail

cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist

# content.json sengaja TIDAK disalin: rute /content.json selalu dilayani
# Worker dari database D1 agar perubahan admin langsung terlihat.
cp index.html halaman.html admin.html login.html dist/
cp -R assets dist/assets

# Pastikan berkas sensitif/lokal tidak pernah ikut terunggah.
rm -f dist/admin.json dist/content.json.bak dist/server.py
find dist -name ".DS_Store" -delete

echo "dist/ siap:"
du -sh dist
find dist -type f | wc -l
