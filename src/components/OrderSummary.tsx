import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import type { Tables } from '@/lib/database.types'
import type { Orders } from '@/lib/database.types'

type Participant = Tables<'participants'>
type EmpanadaType = Tables<'empanada_types'>

interface OrderSummaryProps {
  participants: Participant[]
  empanadaTypes: EmpanadaType[]
}

export function OrderSummary({ participants, empanadaTypes }: OrderSummaryProps) {
  const [copied, setCopied] = useState(false)

  // Aggregate orders from all participants
  const aggregatedOrders = participants.reduce<Record<string, number>>(
    (acc, participant) => {
      const orders = (participant.orders || {}) as Orders
      Object.entries(orders).forEach(([type, qty]) => {
        if (qty > 0) {
          acc[type] = (acc[type] || 0) + qty
        }
      })
      return acc
    },
    {}
  )

  // Sort by empanada type order (defaults first, then alphabetically)
  const sortedOrders = Object.entries(aggregatedOrders).sort(([a], [b]) => {
    const aType = empanadaTypes.find((t) => t.name === a)
    const bType = empanadaTypes.find((t) => t.name === b)
    const aDefault = aType?.is_default ? 0 : 1
    const bDefault = bType?.is_default ? 0 : 1
    if (aDefault !== bDefault) return aDefault - bDefault
    return a.localeCompare(b)
  })

  const totalEmpanadas = sortedOrders.reduce((sum, [, qty]) => sum + qty, 0)

  const handleCopy = async () => {
    const lines = sortedOrders.map(([type, qty]) => `- ${type}: ${qty}`)
    const summary = `Pedido de Empanadas\n${lines.join('\n')}\n\nTotal: ${totalEmpanadas} empanadas`

    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      console.error('Failed to copy to clipboard')
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Resumen del Pedido</h3>
        <button
          onClick={handleCopy}
          disabled={sortedOrders.length === 0}
          className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      {sortedOrders.length > 0 ? (
        <>
          <ul className="mb-4 space-y-2">
            {sortedOrders.map(([type, qty]) => (
              <li
                key={type}
                className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2"
              >
                <span className="text-gray-700">{type}</span>
                <span className="font-semibold text-gray-900">{qty}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">Total</span>
              <span className="text-lg font-bold text-orange-600">
                {totalEmpanadas} {totalEmpanadas === 1 ? 'empanada' : 'empanadas'}
              </span>
            </div>
          </div>
        </>
      ) : (
        <p className="text-gray-500 italic">Sin pedidos aun</p>
      )}
    </div>
  )
}
