import { NoteList } from "@/components/notes/note-list"

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-xl font-bold">notes</h1>
        </header>
        <NoteList />
      </div>
    </main>
  )
}
