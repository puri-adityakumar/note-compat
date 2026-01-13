"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import type { NoteVersion, Json } from "@/lib/supabase/types"
import { Button } from "@/components/ui/button"
import { RotateCcw } from "lucide-react"

interface VersionHistoryProps {
  noteId: string
  onRestore: (content: Json, title: string) => void
}

export function VersionHistory({ noteId, onRestore }: VersionHistoryProps) {
  const [versions, setVersions] = useState<NoteVersion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchVersions() {
      const { data } = await supabase
        .from("note_versions")
        .select("*")
        .eq("note_id", noteId)
        .order("version", { ascending: false })

      if (data) {
        setVersions(data)
      }
      setLoading(false)
    }

    fetchVersions()
  }, [noteId])

  if (loading) {
    return (
      <div className="w-64 border-l border-zinc-800 pl-6">
        <p className="text-zinc-500 text-sm">loading...</p>
      </div>
    )
  }

  return (
    <div className="w-64 border-l border-zinc-800 pl-6">
      <h3 className="font-medium mb-4">version history</h3>
      {versions.length === 0 ? (
        <p className="text-zinc-500 text-sm">no versions saved yet</p>
      ) : (
        <div className="space-y-3">
          {versions.map((version) => (
            <div
              key={version.id}
              className="p-3 border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium">v{version.version}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2"
                  onClick={() => onRestore(version.content, version.title)}
                >
                  <RotateCcw className="w-3 h-3" />
                </Button>
              </div>
              <p className="text-xs text-zinc-500 truncate">{version.title}</p>
              <p className="text-xs text-zinc-600 mt-1">
                {new Date(version.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
