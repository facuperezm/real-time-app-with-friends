import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useCallback } from 'react'
import { Copy, Check } from 'lucide-react'
import { useRealtime } from '@/hooks/useRealtime'
import { ParticipantCard } from '@/components/ParticipantCard'
import { OrderSummary } from '@/components/OrderSummary'
import { EmpanadasSelector } from '@/components/EmpanadasSelector'
import { AddCustomType } from '@/components/AddCustomType'
import { JoinRoomPrompt } from '@/components/JoinRoomPrompt'
import { RoomSkeleton } from '@/components/RoomSkeleton'
import { getStoredParticipantId } from '@/lib/utils'

export const Route = createFileRoute('/sala/$codigo')({
  component: SalaPage,
})

function SalaPage() {
  const { codigo } = Route.useParams()
  const { room, participants, empanadaTypes, isLoading, error } = useRealtime(codigo)
  const [codeCopied, setCodeCopied] = useState(false)
  const [, setJoinTrigger] = useState(0)

  const currentUserId = getStoredParticipantId()
  const currentParticipant = participants.find((p) => p.id === currentUserId)
  const otherParticipants = participants.filter((p) => p.id !== currentUserId)

  const handleJoined = useCallback(() => {
    // Force re-render to pick up new localStorage value
    setJoinTrigger((n) => n + 1)
  }, [])

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codigo)
      setCodeCopied(true)
      setTimeout(() => setCodeCopied(false), 2000)
    } catch {
      console.error('Failed to copy code')
    }
  }

  if (isLoading) {
    return <RoomSkeleton />
  }

  if (error || !room) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-900">
          Sala no encontrada
        </h1>
        <p className="mb-6 text-gray-600">
          La sala con codigo <span className="font-mono font-semibold">{codigo}</span> no existe o ya no esta activa.
        </p>
        <Link
          to="/"
          className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          Sala: <span className="font-mono text-orange-500">{room.code}</span>
        </h1>
        <button
          onClick={handleCopyCode}
          className="flex w-fit items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 active:bg-gray-100"
        >
          {codeCopied ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copiar codigo</span>
            </>
          )}
        </button>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left column: Current user selector + other participants */}
        <section className="space-y-6">
          {/* Current user's selector or join prompt */}
          {currentParticipant ? (
            <div>
              <EmpanadasSelector
                participant={currentParticipant}
                empanadaTypes={empanadaTypes}
              />
              <AddCustomType roomId={room.id} />
            </div>
          ) : (
            <JoinRoomPrompt roomId={room.id} onJoined={handleJoined} />
          )}

          {/* Other participants */}
          {otherParticipants.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                {currentParticipant ? 'Otros Participantes' : 'Participantes'} ({otherParticipants.length})
              </h2>
              <div className="space-y-4">
                {otherParticipants.map((participant) => (
                  <ParticipantCard key={participant.id} participant={participant} />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right column: Order summary */}
        <section>
          <OrderSummary participants={participants} empanadaTypes={empanadaTypes} />
        </section>
      </div>
    </div>
  )
}
