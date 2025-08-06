#!/bin/bash

# Ensure we're in the right directory
cd "$(dirname "$0")/.."

# Install dependencies if needed

if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  bun install
fi

# Run the CLI with proper module resolution
echo "🚀 Starting FPLData CLI in development mode..."
cd apps/cli
bun run src/index.ts "$@"
