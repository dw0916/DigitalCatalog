#!/bin/bash

echo "🚀 Building Enhanced Flipbook..."

# Clean and build
rm -rf dist
npx vite build --config vite.config.enhanced.ts

# Copy public files to dist
echo "📁 Copying static files..."
cp -r public/static dist/

echo "✅ Build complete with all static files!"
echo "📌 Static files copied to dist/static/"