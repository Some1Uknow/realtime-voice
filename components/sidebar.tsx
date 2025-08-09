import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col border-r border-zinc-800/70 bg-zinc-950">
      <div className="p-4 border-b border-zinc-800/70">
        <Button
          asChild
          className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:opacity-90"
        >
          <Link href="/chat">
            <Plus className="h-4 w-4 mr-2" />
            {"New Chat"}
          </Link>
        </Button>
      </div>
      <div className="p-4 text-sm text-zinc-400">Previous Chats</div>
      <div className="px-4 pb-4 text-xs text-zinc-600">
        <span className="hover:text-zinc-400 cursor-pointer">Sign in to save chat history</span>
      </div>
    </aside>
  )
}
