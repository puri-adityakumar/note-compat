"use client"

import Link from "next/link"
import type { Note } from "@/lib/supabase/types"

interface NoteCardProps {
  note: Note
}

export function NoteCard({ note }: NoteCardProps) {
  const formattedDate = new Date(note.updated_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <Link href={`/notes/${note.id}`}>
      <div className="p-4 border border-zinc-800 hover:border-zinc-700 transition-colors">
        <h3 className="font-medium truncate">{note.title || "Untitled"}</h3>
        <p className="text-xs text-zinc-500 mt-2">{formattedDate}</p>
      </div>
    </Link>
  )
}
