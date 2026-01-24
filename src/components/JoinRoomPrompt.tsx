import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { setStoredParticipantId, setStoredParticipantName } from '@/lib/utils'

interface JoinRoomPromptProps {
  roomId: string
  onJoined: () => void
}

export function JoinRoomPrompt({ roomId, onJoined }: JoinRoomPromptProps) {
  const [name, setName] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || isJoining) return

    setIsJoining(true)
    setError(null)

    try {
      const { data: participant, error: joinError } = await supabase
        .from('participants')
        .insert({
          room_id: roomId,
          name: name.trim(),
          is_creator: false,
          orders: {},
        })
        .select()
        .single()

      if (joinError || !participant) {
        throw new Error('Error al unirse a la sala')
      }

      setStoredParticipantId(participant.id)
      setStoredParticipantName(name.trim())
      onJoined()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div className="rounded-lg border-2 border-dashed border-orange-300 bg-orange-50 p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
          <UserPlus className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Unirse a la sala</h3>
          <p className="text-sm text-gray-600">
            Ingresa tu nombre para hacer tu pedido
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError(null)
          }}
          placeholder="Tu nombre"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          maxLength={50}
          disabled={isJoining}
        />
        <button
          type="submit"
          disabled={!name.trim() || isJoining}
          className="rounded-lg bg-orange-500 px-4 py-2 font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isJoining ? 'Uniendo...' : 'Unirse'}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  )
}
