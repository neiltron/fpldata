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
bun install
bun run build
bun run dev
```