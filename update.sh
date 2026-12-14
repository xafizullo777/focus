#!/bin/bash
set -e

ZIP_FILE=$(ls -t *.zip 2>/dev/null | head -n 1)

if [ -z "$ZIP_FILE" ]; then
  echo "❌ Papkada .zip fayl topilmadi!"
    exit 1
    fi

    VERSION="${1:-${ZIP_FILE%.zip}}"

    echo "📦 Ochilmoqda: $ZIP_FILE ..."
    unzip -o "$ZIP_FILE"
    rm -f "$ZIP_FILE"

    echo "🚀 GitHub'ga yuklanmoqda ($VERSION)..."
    git add -A
    git commit -m "Deploy: $VERSION" || echo "ℹ️ Yangi o'zgarish yo'q"
    git push origin main

    echo "✅ Tayyor! ($VERSION)"
    