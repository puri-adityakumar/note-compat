import { NoteEditor } from "@/components/editor/editor"

interface NotePageProps {
  params: { id: string }
}

export default function NotePage({ params }: NotePageProps) {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <NoteEditor noteId={params.id} />
      </div>
    </main>
  )
}
