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

## Local Usage

After building, you can use the CLI locally:

```bash
# Set your FPL data directory
export FPL_DATA_DIR=/path/to/Fantasy-Premier-League2

# Run commands
cd apps/cli
bun run src/index.ts config show
bun run src/index.ts init
bun run src/index.ts update
bun run src/index.ts live standings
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