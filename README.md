# note-compat

A minimal, real-time collaborative note-taking app with rich text editing, version history, and live presence indicators — built with Next.js 14, Tiptap, and Supabase.

## Setup

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local

# Add your Supabase credentials to .env.local
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Run development server
pnpm dev
```

## Documentation

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| UI | shadcn/ui + Tailwind CSS |
| Editor | Tiptap |
| Database | Supabase (PostgreSQL) |
| Real-time | Supabase Realtime |
| State | Zustand |
| Font | Geist Mono |

### Database Schema

| Table | Columns | Description |
|-------|---------|-------------|
| `notes` | `id`, `title`, `content`, `created_at`, `updated_at` | Stores note data with JSONB content |
| `note_versions` | `id`, `note_id`, `title`, `content`, `version`, `created_at` | Version history snapshots |

### API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Notes list page |
| `GET` | `/notes/[id]` | Note editor page |

> Note: All data operations use Supabase client directly (no custom API routes).

### Project Structure

```
/app
  layout.tsx            # Root layout with Geist Mono font
  page.tsx              # Home — notes list
  globals.css           # Global styles + Tiptap styling
  /notes/[id]
    page.tsx            # Note editor page

/components
  /editor
    editor.tsx          # Tiptap editor with real-time sync
    toolbar.tsx         # Formatting toolbar
    presence-indicator.tsx  # Online users + typing indicator
  /notes
    note-card.tsx       # Note preview card
    note-list.tsx       # Notes grid with create button
    version-history.tsx # Version list + restore
  /ui
    button.tsx          # shadcn button component

/lib
  utils.ts              # cn() utility
  /supabase
    client.ts           # Supabase browser client
    types.ts            # Database types
  /store
    note-store.ts       # Zustand store
  /hooks
    use-presence.ts     # Real-time presence hook
```

