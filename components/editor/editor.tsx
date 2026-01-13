"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { supabase } from "@/lib/supabase/client"
import type { Note, Json } from "@/lib/supabase/types"
import { Toolbar } from "./toolbar"
import { VersionHistory } from "@/components/notes/version-history"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Save, History, Trash2 } from "lucide-react"
import { usePresence } from "@/lib/hooks/use-presence"
import { PresenceIndicator } from "./presence-indicator"

interface NoteEditorProps {
  noteId: string
}

export function NoteEditor({ noteId }: NoteEditorProps) {
  const router = useRouter()
  const [note, setNote] = useState<Note | null>(null)
  const [title, setTitle] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout>()
  const typingTimeoutRef = useRef<NodeJS.Timeout>()

  const { users, typingUsers, setTyping, userId } = usePresence({ noteId })

  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "tiptap prose prose-invert max-w-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      // Set typing indicator
      setTyping(true)
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      typingTimeoutRef.current = setTimeout(() => {
        setTyping(false)
      }, 1000)

      // Debounced sync to Supabase
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(() => {
        syncContent(editor.getJSON())
      }, 300)
    },
  })

  // Fetch note on mount
  useEffect(() => {
    async function fetchNote() {
      const { data } = await supabase
        .from("notes")
        .select("*")
        .eq("id", noteId)
        .single()

      if (data) {
        setNote(data)
        setTitle(data.title)
        editor?.commands.setContent(data.content as object)
      }
      setLoading(false)
    }

    fetchNote()
  }, [noteId, editor])

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel(`note-${noteId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notes",
          filter: `id=eq.${noteId}`,
        },
        (payload) => {
          const updated = payload.new as Note
          setNote(updated)
          setTitle(updated.title)
          // Only update content if it differs (avoid cursor jump)
          const currentContent = JSON.stringify(editor?.getJSON())
          const newContent = JSON.stringify(updated.content)
          if (currentContent !== newContent) {
            editor?.commands.setContent(updated.content as object)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [noteId, editor])

  const syncContent = useCallback(
    async (content: Json) => {
      await supabase.from("notes").update({ content }).eq("id", noteId)
    },
    [noteId]
  )

  const handleTitleChange = useCallback(
    async (newTitle: string) => {
      setTitle(newTitle)
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(async () => {
        await supabase.from("notes").update({ title: newTitle }).eq("id", noteId)
      }, 300)
    },
    [noteId]
  )

  const handleSaveVersion = async () => {
    if (!note || !editor) return
    setSaving(true)

    // Get current version count
    const { count } = await supabase
      .from("note_versions")
      .select("*", { count: "exact", head: true })
      .eq("note_id", noteId)

    const version = (count || 0) + 1

    await supabase.from("note_versions").insert({
      note_id: noteId,
      title,
      content: editor.getJSON(),
      version,
    })

    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirm("Delete this note?")) return
    await supabase.from("notes").delete().eq("id", noteId)
    router.push("/")
  }

  const handleRestore = (content: Json, restoredTitle: string) => {
    setTitle(restoredTitle)
    editor?.commands.setContent(content as object)
    syncContent(content)
    supabase.from("notes").update({ title: restoredTitle }).eq("id", noteId)
    setShowHistory(false)
  }

  if (loading) {
    return <div className="text-zinc-500">loading...</div>
  }

  if (!note) {
    return <div className="text-zinc-500">note not found</div>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            back
          </Button>
          <PresenceIndicator
            users={users}
            typingUsers={typingUsers}
            currentUserId={userId}
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
          >
            <History className="w-4 h-4 mr-2" />
            history
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button size="sm" onClick={handleSaveVersion} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "saving..." : "save version"}
          </Button>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full bg-transparent text-xl font-bold border-none outline-none mb-4 placeholder:text-zinc-600"
            placeholder="Untitled"
          />
          <div className="border border-zinc-800">
            <Toolbar editor={editor} />
            <div className="p-4">
              <EditorContent editor={editor} />
            </div>
          </div>
        </div>

        {showHistory && (
          <VersionHistory noteId={noteId} onRestore={handleRestore} />
        )}
      </div>
    </div>
  )
}
