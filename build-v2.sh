#!/bin/bash
# Build script for V2 version

echo "🚀 Building V2 version with fixed catalog..."
npx vite build --config vite.config.v2.ts
echo "✅ V2 build complete!"