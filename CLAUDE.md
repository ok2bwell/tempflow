# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Tempflow** is a drag-and-drop website builder combining a WordPress-like admin experience with an Elementor-like visual editor. Pages are stored as structured JSON (component trees), edited visually in the builder, and published to optimized static HTML/CSS.

The full product specification is in `wordpress-elementor-builder-full-spec.docx` (v1.0, Feb 2026).

## Build Commands

```bash
pnpm install          # Install all workspace dependencies
pnpm build            # Build all packages (shared → backend + frontend)
pnpm dev              # Start all packages in dev mode (backend + frontend + shared watch)
pnpm lint             # Type-check all packages
pnpm test             # Run tests across all packages (vitest)

# Single-package commands
pnpm --filter @tempflow/shared build
pnpm --filter @tempflow/backend dev     # Starts Fastify on port 3001 (tsx watch)
pnpm --filter @tempflow/frontend dev    # Starts Vite dev server on port 5173
pnpm --filter @tempflow/backend lint    # Type-check backend only
pnpm --filter @tempflow/frontend lint   # Type-check frontend only

# Seed database (requires MongoDB running)
pnpm --filter @tempflow/backend seed            # Seed demo tenant/user/site/page
pnpm --filter @tempflow/backend seed:templates   # Seed page templates
pnpm --filter @tempflow/backend seed:kit-templates  # Seed full kit templates

# Local infrastructure
docker compose up -d   # Start MongoDB 7 (port 27017) + MinIO S3 (ports 9000/9001)
```

## Tech Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **Frontend:** React 18 + Vite, TypeScript, React Router v7
- **Backend:** Node.js + Fastify 5, TypeScript (tsx for dev)
- **Database:** MongoDB (Mongoose 8)
- **AI:** Provider-agnostic (Anthropic SDK + OpenAI SDK)
- **Object Storage:** S3-compatible (AWS S3 / MinIO / Cloudflare R2)
- **Validation:** Zod (shared between frontend and backend)
- **Testing:** Vitest (configured in shared + backend; no tests written yet)

## Project Structure

```
packages/
├── shared/    (@tempflow/shared)   — Zod schemas, types, constants, tree utilities
├── backend/   (@tempflow/backend)  — Fastify API server, AI generation service
└── frontend/  (@tempflow/frontend) — React SPA, Vite, visual editor + AI wizard
```

Shared builds first (Turbo `^build` dependency). Backend and frontend both depend on `@tempflow/shared` via `workspace:*`.

## Critical Conventions

- **ESM everywhere.** All three packages use `"type": "module"`. Internal import paths must use `.js` extension even for `.ts` source files (NodeNext module resolution). Example: `import { loadEnv } from "./config/env.js"`.
- **No CSS framework.** All styling uses inline `React.CSSProperties` objects. No Tailwind, no styled-components, no CSS modules.
- **Immutable tree operations.** Frontend tree mutations (`state/tree-mutations.ts`) never mutate in place — every operation returns a new array/object. This enables snapshot-based undo/redo.
- **Single `.env` at repo root.** Both backend and frontend read from the root `.env` file (backend loads it explicitly via dotenv with a relative path to `../../../../.env`; frontend uses Vite proxy to forward `/api` calls to backend).
- **No path aliases.** No `tsconfig.json` paths or baseUrl configured anywhere. All imports use relative paths or package names.

## Architecture

### Core Data Model — Page Tree Nodes

The central data type is `SchemaNode` defined in `packages/shared/src/schemas/node.schema.ts`. It's a recursive Zod schema using `z.lazy()`:

- Every node has: `id` (UUID v4), `type` (from `nodeTypeEnum`), `props` (record), `style` (CSS + responsive overrides), `children` (recursive).
- **Structural rules:** Sections must contain Columns. Leaf widgets (Heading, Text, Image, Button, Spacer, Divider, etc.) cannot have children.
- **Responsive overrides** live in `style.overrides.tablet` / `style.overrides.mobile`. Desktop styles are the top-level `style` fields.
- Style schema uses `.passthrough()` — any CSS property is accepted beyond the explicitly declared ones.
- The TypeScript type is declared manually to break the circular reference: `type SchemaNode = z.output<typeof nodeSchemaBase> & { children: SchemaNode[] }`.

34 node types exist in the enum, but the AI output healer (`output-healer.ts`) only knows the 9 original MVP types (Section, Column, Container, Heading, Text, Image, Button, Spacer, Divider).

### Widget Registry (`shared/src/constants/widget-registry.ts`)

`Record<NodeType, WidgetMeta>` lookup — each entry has `type`, `label`, `category`, `isContainer` boolean, `defaultProps`, and `defaultStyle`. The frontend's `createNode(type)` uses this to instantiate widgets with defaults.

### Backend

**Entry point:** `src/index.ts` — registers CORS, JWT auth plugin, then all route files, connects to MongoDB.

**Route pattern:** Each route file exports `async function fooRoutes(fastify: FastifyInstance)`. Protected routes add `fastify.addHook("preHandler", fastify.authenticate)`. Route handlers use typed generics: `fastify.get<{ Params: {...}; Body: {...}; Querystring: {...} }>()`.

**Auth:** `@fastify/jwt` with payload `{ userId, tenantId, role }`. JWT secret from env. Every protected route scopes queries to `request.user.tenantId`.

**AI service pipeline** (`services/ai/`):
1. Validate input with `questionnaireSchema.parse()`
2. Build messages via `prompt-builder.ts` (system + user prompts)
3. Call provider with `callWithRetry()` (up to 2 retries)
4. Parse output: `extractJson()` → `tryFixBrackets()` → `healNodes()` → Zod validation
5. On failure: inject error feedback into conversation and retry

**AI providers:** `claude.provider.ts` extracts system message to top-level `system` param (Anthropic API requirement). `openai.provider.ts` uses `response_format: { type: "json_object" }` for JSON mode. Factory selects based on `AI_PROVIDER` env var.

**Additional AI capabilities:** `cloneFromUrl()` scrapes a URL then generates a kit. The scraper (`scraper.ts`) is pure fetch-based (no headless browser), handles redirects and extracts structured content.

### Frontend

**Routing (`App.tsx`):** `/login`, `/` (Dashboard), `/sites/:siteId`, `/editor/:pageId`, `/ai-wizard`, `/clone-wizard`, `/templates`. All routes except login require JWT token in localStorage.

**Editor state** (`state/editor-state.ts`): Custom `useEditorState()` hook (~385 lines) — no global state library. Manages three separate node trees: `nodes` (page), `headerNodes` (site header), `footerNodes` (site footer). Zone-aware mutations determine which tree a node belongs to.

Note: `@craftjs/core` is listed as a dependency but is **not actually used** — the editor is fully custom.

**Undo/redo:** 50-entry snapshot stack with 300ms debounced batching. Each snapshot captures all three trees.

**Drag-and-drop:** Uses native `dataTransfer` with `"application/tempflow-widget"` MIME type. Drop zones appear between nodes.

**Keyboard shortcuts:** Delete/Backspace (delete), Enter (inline edit), Ctrl+Z/Ctrl+Shift+Z (undo/redo), Ctrl+S (save), Ctrl+D (duplicate).

**AI Wizard** (`pages/AIWizard/`): 5-step questionnaire → AI generation → preview + refinement chat → apply to site. Uses `useReducer` for state machine (`"wizard" | "generating" | "preview" | "applying" | "error"`).

### API Routes

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me`
- `POST/GET /api/sites`, `GET/PUT /api/sites/:siteId`
- `GET/POST /api/sites/:siteId/pages`, `GET/PUT/DELETE /api/pages/:pageId`
- `GET/POST /api/templates`, `GET /api/templates/:id`, `POST /api/templates/:id/clone`
- `POST /api/ai/generate-kit` — Questionnaire → AI-generated template kit
- `POST /api/ai/refine` — Refine existing kit via free-text instruction
- `POST /api/ai/clone-from-url` — Scrape URL → AI kit generation
- `POST /api/ai/generate-page` — Single-page generation
- `POST/GET /api/sites/:siteId/assets`, `DELETE /api/assets/:assetId` — S3-backed file upload (5MB limit, image MIME types only)

## Environment Variables

Copy `.env.example` to `.env` at repo root. Key variables:
- `JWT_SECRET` — Required, minimum 1 char
- `MONGODB_URI` — Defaults to `mongodb://localhost:27017/tempflow`
- `AI_PROVIDER` — `"claude"` or `"openai"` (default: `"claude"`)
- `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` — Required for the chosen provider
- `CLAUDE_MODEL` — Default: `claude-sonnet-4-20250514`
- `AI_MAX_TOKENS` — Default: `16384`
- S3 config (`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`) — all optional, for asset storage

## Key Design Constraints

- Strict tenant and site scoping on every API call
- Template imports sanitized (no script/onclick injection via output healer)
- Three responsive breakpoints: Desktop (1025+), Tablet (768-1024), Mobile (<768)
- Roles: Owner > Admin > Editor > Viewer
- AI refinement chat uses a 6-message rolling history window for token management
- Prompt builder assembles a ~124-line system prompt covering all 34 widget types, structural rules, and design standards
