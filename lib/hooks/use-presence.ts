"use client"

import { useEffect, useState, useCallback } from "react"
import { supabase } from "@/lib/supabase/client"
import type { RealtimeChannel } from "@supabase/supabase-js"

interface PresenceState {
  userId: string
  username: string
  color: string
  isTyping: boolean
}

interface UsePresenceOptions {
  noteId: string
}

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", 
  "#14b8a6", "#3b82f6", "#8b5cf6", "#ec4899"
]

function getRandomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)]
}

function generateUserId() {
  return Math.random().toString(36).substring(2, 10)
}

export function usePresence({ noteId }: UsePresenceOptions) {
  const [users, setUsers] = useState<PresenceState[]>([])
  const [channel, setChannel] = useState<RealtimeChannel | null>(null)
  const [userId] = useState(() => generateUserId())
  const [userColor] = useState(() => getRandomColor())

  useEffect(() => {
    const presenceChannel = supabase.channel(`presence-${noteId}`, {
      config: { presence: { key: userId } },
    })

    presenceChannel
      .on("presence", { event: "sync" }, () => {
        const state = presenceChannel.presenceState()
        const presentUsers: PresenceState[] = []
        
        Object.values(state).forEach((presences: unknown) => {
          if (Array.isArray(presences)) {
            presences.forEach((presence: PresenceState) => {
              presentUsers.push(presence)
            })
          }
        })
        
        setUsers(presentUsers)
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await presenceChannel.track({
            userId,
            username: `User ${userId.slice(0, 4)}`,
            color: userColor,
            isTyping: false,
          })
        }
      })

    setChannel(presenceChannel)

    return () => {
      presenceChannel.unsubscribe()
    }
  }, [noteId, userId, userColor])

  const setTyping = useCallback(
    async (isTyping: boolean) => {
      if (channel) {
        await channel.track({
          userId,
          username: `User ${userId.slice(0, 4)}`,
          color: userColor,
          isTyping,
        })
      }
    },
    [channel, userId, userColor]
  )

  const otherUsers = users.filter((u) => u.userId !== userId)
  const typingUsers = otherUsers.filter((u) => u.isTyping)

  return {
    users,
    otherUsers,
    typingUsers,
    userCount: users.length,
    setTyping,
    userId,
    userColor,
  }
}
