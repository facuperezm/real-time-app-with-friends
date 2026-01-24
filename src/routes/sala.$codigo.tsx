import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { useRealtime } from '@/hooks/useRealtime'
import { ParticipantCard } from '@/components/ParticipantCard'
import { OrderSummary } from '@/components/OrderSummary'
import { EmpanadasSelector } from '@/components/EmpanadasSelector'
import { AddCustomType } from '@/components/AddCustomType'
import { getStoredParticipantId } from '@/lib/utils'

export const Route = createFileRoute('/sala/$codigo')({
  component: SalaPage,
})

function SalaPage() {
  const { codigo } = Route.useParams()
  const { room, participants, empanadaTypes, isLoading, error } = useRealtime(codigo)
  const [codeCopied, setCodeCopied] = useState(false)
  const currentUserId = getStoredParticipantId()
  const currentParticipant = participants.find((p) => p.id === currentUserId)
  const otherParticipants = participants.filter((p) => p.id !== currentUserId)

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
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-gray-600">Cargando sala...</p>
        </div>
      </div>
    )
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
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Sala: <span className="font-mono text-orange-500">{room.code}</span>
        </h1>
        <button
          onClick={handleCopyCode}
          className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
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
          {/* Current user's selector */}
          {currentParticipant && (
            <div>
              <EmpanadasSelector
                participant={currentParticipant}
                empanadaTypes={empanadaTypes}
              />
              <AddCustomType roomId={room.id} />
            </div>
          )}

          {/* Other participants */}
          {otherParticipants.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Otros Participantes ({otherParticipants.length})
              </h2>
              <div className="space-y-4">
                {otherParticipants.map((participant) => (
                  <ParticipantCard key={participant.id} participant={participant} />
                ))}
              </div>
            </div>
          )}

          {!currentParticipant && participants.length === 0 && (
            <p className="text-gray-500 italic">Sin participantes aun</p>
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
