"use client"

import { cn } from "@/lib/utils"

interface PresenceIndicatorProps {
  users: Array<{ userId: string; username: string; color: string; isTyping: boolean }>
  typingUsers: Array<{ username: string }>
  currentUserId: string
}

export function PresenceIndicator({ users, typingUsers, currentUserId }: PresenceIndicatorProps) {
  const otherUsers = users.filter((u) => u.userId !== currentUserId)
  
  if (otherUsers.length === 0 && typingUsers.length === 0) {
    return null
  }

  return (
    <div className="flex items-center gap-3">
      {/* User avatars */}
      <div className="flex -space-x-2">
        {otherUsers.slice(0, 5).map((user) => (
          <div
            key={user.userId}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border-2 border-black",
              user.isTyping && "ring-2 ring-white/50"
            )}
            style={{ backgroundColor: user.color }}
            title={user.username}
          >
            {user.username.slice(0, 2).toUpperCase()}
          </div>
        ))}
        {otherUsers.length > 5 && (
          <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs border-2 border-black">
            +{otherUsers.length - 5}
          </div>
        )}
      </div>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <span className="text-xs text-zinc-500 animate-pulse">
          {typingUsers.length === 1
            ? `${typingUsers[0].username} is typing...`
            : `${typingUsers.length} people typing...`}
        </span>
      )}

      {/* User count */}
      <span className="text-xs text-zinc-600">
        {users.length} online
      </span>
    </div>
  )
}
