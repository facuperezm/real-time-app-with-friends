import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  generateRoomCode,
  DEFAULT_EMPANADA_TYPES,
  setStoredParticipantId,
  setStoredParticipantName,
} from '@/lib/utils'
import type { Tables, Orders } from '@/lib/database.types'

type Room = Tables<'rooms'>
type Participant = Tables<'participants'>

export async function updateOrders(
  participantId: string,
  orders: Orders
): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .update({ orders })
    .eq('id', participantId)

  if (error) {
    throw new Error('Error al actualizar pedido')
  }
}

export async function addEmpanadaType(
  roomId: string,
  name: string
): Promise<void> {
  const trimmedName = name.trim()

  if (!trimmedName) {
    throw new Error('El nombre no puede estar vacio')
  }

  // Check for duplicates (case-insensitive)
  const { data: existing } = await supabase
    .from('empanada_types')
    .select('id')
    .eq('room_id', roomId)
    .ilike('name', trimmedName)
    .single()

  if (existing) {
    throw new Error('Ya existe este tipo de empanada')
  }

  const { error } = await supabase.from('empanada_types').insert({
    room_id: roomId,
    name: trimmedName,
    is_default: false,
  })

  if (error) {
    throw new Error('Error al agregar tipo de empanada')
  }
}

interface RoomResult {
  room: Room
  participant: Participant
}

interface UseRoomReturn {
  createRoom: (name: string) => Promise<RoomResult>
  joinRoom: (code: string, name: string) => Promise<RoomResult>
  isLoading: boolean
  error: string | null
}

export function useRoom(): UseRoomReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createRoom = async (name: string): Promise<RoomResult> => {
    setIsLoading(true)
    setError(null)

    try {
      // Generate unique room code (retry if collision)
      let code = generateRoomCode()
      let attempts = 0
      const maxAttempts = 5

      while (attempts < maxAttempts) {
        const { data: existingRoom } = await supabase
          .from('rooms')
          .select('id')
          .eq('code', code)
          .single()

        if (!existingRoom) break
        code = generateRoomCode()
        attempts++
      }

      if (attempts >= maxAttempts) {
        throw new Error('No se pudo generar un código único')
      }

      // Create room
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({ code })
        .select()
        .single()

      if (roomError || !room) {
        throw new Error(roomError?.message || 'Error al crear la sala')
      }

      // Create participant (creator)
      const { data: participant, error: participantError } = await supabase
        .from('participants')
        .insert({
          room_id: room.id,
          name: name.trim(),
          is_creator: true,
          orders: {},
        })
        .select()
        .single()

      if (participantError || !participant) {
        // Cleanup: delete the room if participant creation fails
        await supabase.from('rooms').delete().eq('id', room.id)
        throw new Error(participantError?.message || 'Error al crear participante')
      }

      // Create default empanada types
      const empanadaTypes = DEFAULT_EMPANADA_TYPES.map((name) => ({
        room_id: room.id,
        name,
        is_default: true,
      }))

      const { error: typesError } = await supabase
        .from('empanada_types')
        .insert(empanadaTypes)

      if (typesError) {
        console.error('Error creating empanada types:', typesError)
        // Non-fatal: room still works, just without default types
      }

      // Store participant info in localStorage
      setStoredParticipantId(participant.id)
      setStoredParticipantName(name.trim())

      return { room, participant }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      setError(message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const joinRoom = async (code: string, name: string): Promise<RoomResult> => {
    setIsLoading(true)
    setError(null)

    try {
      // Find room by code
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select()
        .eq('code', code.toUpperCase())
        .eq('is_active', true)
        .single()

      if (roomError || !room) {
        throw new Error('Sala no encontrada o ya no está activa')
      }

      // Create participant
      const { data: participant, error: participantError } = await supabase
        .from('participants')
        .insert({
          room_id: room.id,
          name: name.trim(),
          is_creator: false,
          orders: {},
        })
        .select()
        .single()

      if (participantError || !participant) {
        throw new Error(participantError?.message || 'Error al unirse a la sala')
      }

      // Store participant info in localStorage
      setStoredParticipantId(participant.id)
      setStoredParticipantName(name.trim())

      return { room, participant }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      setError(message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    createRoom,
    joinRoom,
    isLoading,
    error,
  }
}
