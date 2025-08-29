#!/bin/bash

echo "🚀 Building Simple Flipbook..."

# Clean dist
rm -rf dist

# Build
npx vite build --config vite.config.simple.ts

# Copy images directly to dist root for easy access
echo "📁 Copying catalog images..."
mkdir -p dist/catalog-images
cp -r public/static/catalog-images/*.jpg dist/catalog-images/

# Copy other static files
mkdir -p dist/static
cp -r public/static/* dist/static/

echo "✅ Build complete!"
echo "📌 Images available at:"
echo "   - /catalog-images/page-XX.jpg"
echo "   - /static/catalog-images/page-XX.jpg"