# Pokémon Explorer

A Nuxt application for browsing Pokémon data from the [PokéAPI](https://pokeapi.co/).
The app provides a searchable Pokémon table, type filters, and a detail page with
sprites, type information, and evolution stages.

## Features

- Browse Pokémon in a paginated table
- Display Pokémon ID, name, artwork, and types
- Search by Pokémon name or ID
- Filter by one or more Pokémon types
- Debounce text search input to reduce unnecessary requests
- Apply type filters when the Search button is submitted
- Preserve active search filters in the URL
- Load additional Pokémon on demand
- Open a detail page at `/pokemon/:name`
- Show official artwork, pixel sprites, base stats, and evolution stages
- Theme-aware light and dark mode
- Responsive layout with a custom Pokémon-themed header
- Cached detail and type requests with limited API concurrency

## Tech Stack

- Nuxt 4
- Vue 3
- Nuxt UI
- Tailwind CSS
- TypeScript
- PokéAPI
- pnpm

## Requirements

- Node.js 20 or newer
- pnpm 12 or newer

## Setup

Install dependencies:

```bash
pnpm install
```

The application uses `https://pokeapi.co/api/v2` by default. To use another
PokéAPI-compatible endpoint, set the public runtime configuration value:

```bash
NUXT_PUBLIC_POKEAPI_URL=https://pokeapi.co/api/v2
```

## Development

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000/pokemon](http://localhost:3000/pokemon).

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm preview` | Preview the production build locally |
| `pnpm typecheck` | Run Nuxt and TypeScript type checking |
| `pnpm lint` | Run ESLint across the project |

## Docker

Build and start the production container with Docker Compose:

```bash
docker compose up --build
```

Open [http://localhost:3000/pokemon](http://localhost:3000/pokemon).

To use a different PokéAPI-compatible endpoint, set the environment variable
when starting Compose:

```bash
NUXT_PUBLIC_POKEAPI_URL=https://pokeapi.co/api/v2 docker compose up --build
```

Stop the container with:

```bash
docker compose down
```

## Project Structure

```text
app/
├── components/
│   ├── PokemonSearch.vue       # Search input and type filters
│   ├── PokemonTable.vue        # Pokémon results table
│   └── PokemonTypeBadge.vue    # Shared type badge
├── composables/
│   └── usePokemonList.ts       # API loading, caching, pagination, and search
├── pages/
│   └── pokemon/
│       ├── index.vue            # Pokémon list page
│       └── [name].vue           # Pokémon detail page
└── assets/
    └── css/main.css             # Global styles and scrollbar theme
```

## API Usage

The app uses the following PokéAPI resources:

- `/pokemon` for the Pokémon list
- `/pokemon/:name` for Pokémon details
- `/type/:type` for type-based filtering
- Species and evolution-chain endpoints for the detail page

Detailed Pokémon requests are cached during the page session, and requests are
processed with a concurrency limit to avoid sending a large burst of requests.
