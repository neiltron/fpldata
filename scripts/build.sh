#!/bin/bash

cd "$(dirname "$0")/.."
echo "🔨 Building FPLData packages..."

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build core package
echo "📦 Building @neiltron/fpldata-core..."
cd packages/core && bun run build && cd ../..

# Build API package
echo "📦 Building @neiltron/fpldata-api..."
cd packages/api && bun run build && cd ../..

# Build scraper package
echo "📦 Building @neiltron/fpldata-scraper..."
cd packages/scraper && bun run build && cd ../..

# Build CLI app
echo "📦 Building @neiltron/fpldata-cli..."
cd apps/cli && bun run build && cd ../..

# Make CLI executable
chmod +x apps/cli/dist/index.js

echo "✅ Build complete!"
