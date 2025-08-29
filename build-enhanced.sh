#!/bin/bash

echo "🚀 Building Enhanced Flipbook with Multi-language Support..."

# Clean previous build
rm -rf dist

# Use new vite config for enhanced version
npx vite build --config vite.config.v4.ts

echo "✅ Build complete! Enhanced features activated."
echo "📌 Features added:"
echo "   - IR upload button removed"
echo "   - Zoom controls fully functional"
echo "   - Fullscreen mode enabled"
echo "   - Multi-language support (Korean/English)"
echo "   - Enhanced touch/mouse navigation"
echo "   - Admin upload interface at /admin/upload"