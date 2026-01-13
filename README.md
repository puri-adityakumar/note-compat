# Collaborative Note-Taking App

A minimal, real-time collaborative note-taking application built with Next.js 14, shadcn/ui, Tiptap, and Supabase.

## Features

- **Notes CRUD** - Create, edit, delete notes
- **Rich Text** - Bold, italic, headings, lists, code blocks, quotes
- **Real-time Sync** - Live updates across tabs/users via Supabase Realtime
- **Version History** - Save versions manually, restore to previous states
- **Shareable** - Share notes via URL

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **Editor**: Tiptap
- **Database**: Supabase (PostgreSQL + Realtime)
- **State**: Zustand
- **Font**: Geist Mono

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure Supabase

Create a project at [supabase.com](https://supabase.com), then run this SQL in the SQL Editor:

```sql
-- Notes table
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT 'Untitled',
  content JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Version history table
CREATE TABLE note_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content JSONB NOT NULL,
  version INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE notes;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

### 3. Add environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
/app
  /notes/[id]     - Note editor page
  page.tsx        - Notes list
/components
  /editor         - Tiptap editor, toolbar
  /notes          - Note card, list, version history
  /ui             - shadcn components
/lib
  /supabase       - Client, types
  /store          - Zustand store
```

## Deployment

Deploy to Vercel:

```bash
vercel
```

Add environment variables in Vercel dashboard.

## License

MIT
