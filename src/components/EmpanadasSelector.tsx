import { useState, useRef, useEffect } from 'react'
import { Minus, Plus } from 'lucide-react'
import { updateOrders } from '@/hooks/useRoom'
import type { Tables, Orders } from '@/lib/database.types'
import { cn } from '@/lib/utils'

type EmpanadaType = Tables<'empanada_types'>
type Participant = Tables<'participants'>

interface EmpanadasSelectorProps {
  participant: Participant
  empanadaTypes: EmpanadaType[]
}

const DEBOUNCE_MS = 500

export function EmpanadasSelector({
  participant,
  empanadaTypes,
}: EmpanadasSelectorProps) {
  const [localOrders, setLocalOrders] = useState<Orders>(
    (participant.orders || {}) as Orders
  )
  const [isSaving, setIsSaving] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingOrdersRef = useRef<Orders | null>(null)

  // Sync with server state when participant changes externally
  useEffect(() => {
    const serverOrders = (participant.orders || {}) as Orders
    // Only update if we don't have pending changes
    if (!pendingOrdersRef.current) {
      setLocalOrders(serverOrders)
    }
  }, [participant.orders])

  const saveOrders = async (orders: Orders) => {
    setIsSaving(true)
    try {
      await updateOrders(participant.id, orders)
      pendingOrdersRef.current = null
    } catch (error) {
      console.error('Failed to save orders:', error)
      // Revert to server state on error
      setLocalOrders((participant.orders || {}) as Orders)
    } finally {
      setIsSaving(false)
    }
  }

  const handleQuantityChange = (typeName: string, delta: number) => {
    const currentQty = localOrders[typeName] || 0
    const newQty = Math.max(0, Math.min(99, currentQty + delta))

    const newOrders = { ...localOrders }
    if (newQty === 0) {
      delete newOrders[typeName]
    } else {
      newOrders[typeName] = newQty
    }

    // Optimistic update
    setLocalOrders(newOrders)
    pendingOrdersRef.current = newOrders

    // Debounce the save
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      saveOrders(newOrders)
    }, DEBOUNCE_MS)
  }

  const totalEmpanadas = Object.values(localOrders).reduce(
    (sum, qty) => sum + qty,
    0
  )

  return (
    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Tu Pedido</h3>
        <div className="flex items-center gap-2">
          {isSaving && (
            <span className="text-xs text-gray-500">Guardando...</span>
          )}
          <span className="text-sm font-medium text-orange-600">
            {totalEmpanadas} {totalEmpanadas === 1 ? 'empanada' : 'empanadas'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {empanadaTypes.map((type) => {
          const qty = localOrders[type.name] || 0
          return (
            <div
              key={type.id}
              className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2.5"
            >
              <span className="min-w-0 flex-1 truncate text-gray-700">{type.name}</span>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(type.name, -1)}
                  disabled={qty === 0}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                    qty === 0
                      ? 'cursor-not-allowed bg-gray-100 text-gray-300'
                      : 'bg-orange-100 text-orange-600 hover:bg-orange-200 active:bg-orange-300'
                  )}
                  aria-label={`Quitar ${type.name}`}
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="w-8 text-center text-lg font-semibold text-gray-900">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuantityChange(type.name, 1)}
                  disabled={qty >= 99}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                    qty >= 99
                      ? 'cursor-not-allowed bg-gray-100 text-gray-300'
                      : 'bg-orange-100 text-orange-600 hover:bg-orange-200 active:bg-orange-300'
                  )}
                  aria-label={`Agregar ${type.name}`}
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
