# @neiltron/fpldata

A TypeScript monorepo for Fantasy Premier League data collection, analysis, and real-time updates.

## Installation

```bash
npm install -g @neiltron/fpldata
```

## Usage

Set your FPL data directory:
```bash
export FPL_DATA_DIR=/path/to/Fantasy-Premier-League2
```

### Initial Setup (Start of Season)
```bash
fpldata init --season 25_26
```

### Regular Updates (Each Gameweek)
```bash
fpldata update
```

### Live Updates During Matches
```bash
fpldata live standings
fpldata live events
fpldata live sync
```

### Post-Gameweek Analysis
```bash
fpldata analyze all
```

## Packages

- `@neiltron/fpldata-core` - Core types and utilities
- `@neiltron/fpldata-api` - FPL and PocketBase API clients
- `@neiltron/fpldata-scraper` - Data collection utilities
- `@neiltron/fpldata-live` - Real-time match updates
- `@neiltron/fpldata-analysis` - Analysis and reporting

## Development

This project uses Bun workspaces. To get started:

```bash
# Install dependencies
bun install

# Build all packages
./scripts/build.sh

# Run CLI in development
cd apps/cli && bun run dev
```

## Local Development Usage

There are several ways to run the CLI locally:

### Method 1: Using the launcher script (Recommended)
```bash
# From the fpldata directory
./fpldata config show
./fpldata init
./fpldata update
./fpldata live standings
```

### Method 2: Using npm/bun scripts
```bash
# From the fpldata directory
bun run fpldata config show
bun run cli init
```

### Method 3: Using the dev script directly
```bash
# From anywhere
/path/to/fpldata/scripts/dev.sh config show
```

### Method 4: Direct execution
```bash
# From the fpldata directory
cd apps/cli && bun run src/index.ts config show
```

### Quick Setup
```bash
# One-time setup
cd queries/fpldata
bun run setup  # This installs deps and builds everything

# Set your FPL data directory (if not already in Fantasy-Premier-League2)
export FPL_DATA_DIR=/path/to/Fantasy-Premier-League2

# Run commands
./fpldata config show
```

## Publishing to npm

```bash
# Login to npm
npm login

# Publish packages (from root)
npm publish --workspace packages/core --access public
npm publish --workspace packages/api --access public
npm publish --workspace packages/scraper --access public
npm publish --workspace apps/cli --access public
```