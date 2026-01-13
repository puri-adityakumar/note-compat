"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { useNoteStore } from "@/lib/store/note-store"
import { NoteCard } from "./note-card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export function NoteList() {
  const router = useRouter()
  const { notes, setNotes, addNote } = useNoteStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchNotes() {
      const { data } = await supabase
        .from("notes")
        .select("*")
        .order("updated_at", { ascending: false })

      if (data) {
        setNotes(data)
      }
      setLoading(false)
    }

    fetchNotes()
  }, [setNotes])

  async function handleCreateNote() {
    const { data, error } = await supabase
      .from("notes")
      .insert({ title: "Untitled", content: {} })
      .select()
      .single()

    if (data && !error) {
      addNote(data)
      router.push(`/notes/${data.id}`)
    }
  }

  if (loading) {
    return <div className="text-zinc-500">loading...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-zinc-500">{notes.length} notes</p>
        <Button onClick={handleCreateNote} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          new note
        </Button>
      </div>

      {notes.length === 0 ? (
        <p className="text-zinc-500">no notes yet</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  )
}
