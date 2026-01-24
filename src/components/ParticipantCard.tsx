import type { Tables } from '@/lib/database.types'
import type { Orders } from '@/lib/database.types'
import { getStoredParticipantId } from '@/lib/utils'
import { cn } from '@/lib/utils'

type Participant = Tables<'participants'>

interface ParticipantCardProps {
  participant: Participant
}

export function ParticipantCard({ participant }: ParticipantCardProps) {
  const currentUserId = getStoredParticipantId()
  const isCurrentUser = participant.id === currentUserId
  const orders = (participant.orders || {}) as Orders
  const orderEntries = Object.entries(orders).filter(([, qty]) => qty > 0)
  const totalEmpanadas = orderEntries.reduce((sum, [, qty]) => sum + qty, 0)

  return (
    <div
      className={cn(
        'rounded-lg border bg-white p-4 transition-shadow',
        isCurrentUser
          ? 'border-orange-300 ring-2 ring-orange-100'
          : 'border-gray-200'
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">{participant.name}</span>
          {participant.is_creator && (
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
              Creador
            </span>
          )}
          {isCurrentUser && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
              Tu
            </span>
          )}
        </div>
        <span className="text-sm text-gray-500">
          {totalEmpanadas} {totalEmpanadas === 1 ? 'empanada' : 'empanadas'}
        </span>
      </div>

      {orderEntries.length > 0 ? (
        <ul className="space-y-1">
          {orderEntries.map(([type, qty]) => (
            <li
              key={type}
              className="flex items-center justify-between text-sm text-gray-600"
            >
              <span>{type}</span>
              <span className="font-medium">{qty}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400 italic">Sin pedido aun</p>
      )}
    </div>
  )
}
