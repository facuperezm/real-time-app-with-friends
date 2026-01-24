import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import type { RealtimeChannel } from '@supabase/supabase-js'

type Room = Tables<'rooms'>
type Participant = Tables<'participants'>
type EmpanadaType = Tables<'empanada_types'>

interface UseRealtimeReturn {
  room: Room | null
  participants: Participant[]
  empanadaTypes: EmpanadaType[]
  isLoading: boolean
  error: string | null
}

export function useRealtime(roomCode: string): UseRealtimeReturn {
  const [room, setRoom] = useState<Room | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [empanadaTypes, setEmpanadaTypes] = useState<EmpanadaType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)

  useEffect(() => {
    let isMounted = true

    const setup = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch room
        const { data: roomData, error: roomError } = await supabase
          .from('rooms')
          .select()
          .eq('code', roomCode)
          .eq('is_active', true)
          .single()

        if (!isMounted) return

        if (roomError || !roomData) {
          setError('Sala no encontrada')
          setIsLoading(false)
          return
        }

        setRoom(roomData)

        // Fetch participants
        const { data: participantsData } = await supabase
          .from('participants')
          .select()
          .eq('room_id', roomData.id)
          .order('created_at', { ascending: true })

        if (!isMounted) return
        setParticipants(participantsData || [])

        // Fetch empanada types
        const { data: typesData } = await supabase
          .from('empanada_types')
          .select()
          .eq('room_id', roomData.id)
          .order('is_default', { ascending: false })
          .order('created_at', { ascending: true })

        if (!isMounted) return
        setEmpanadaTypes(typesData || [])
        setIsLoading(false)

        // Subscribe to realtime changes
        channelRef.current = supabase
          .channel(`room:${roomData.id}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'participants',
              filter: `room_id=eq.${roomData.id}`,
            },
            (payload) => {
              if (!isMounted) return

              if (payload.eventType === 'INSERT') {
                setParticipants((prev) => [...prev, payload.new as Participant])
              } else if (payload.eventType === 'UPDATE') {
                setParticipants((prev) =>
                  prev.map((p) =>
                    p.id === (payload.new as Participant).id
                      ? (payload.new as Participant)
                      : p
                  )
                )
              } else if (payload.eventType === 'DELETE') {
                setParticipants((prev) =>
                  prev.filter((p) => p.id !== (payload.old as Participant).id)
                )
              }
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'empanada_types',
              filter: `room_id=eq.${roomData.id}`,
            },
            (payload) => {
              if (!isMounted) return

              if (payload.eventType === 'INSERT') {
                setEmpanadaTypes((prev) => [...prev, payload.new as EmpanadaType])
              } else if (payload.eventType === 'DELETE') {
                setEmpanadaTypes((prev) =>
                  prev.filter((t) => t.id !== (payload.old as EmpanadaType).id)
                )
              }
            }
          )
          .subscribe()
      } catch {
        if (isMounted) {
          setError('Error al conectar con la sala')
          setIsLoading(false)
        }
      }
    }

    setup()

    return () => {
      isMounted = false
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [roomCode])

  return {
    room,
    participants,
    empanadaTypes,
    isLoading,
    error,
  }
}
