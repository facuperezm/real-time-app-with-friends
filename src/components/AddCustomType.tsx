import { useState } from 'react'
import { Plus } from 'lucide-react'
import { addEmpanadaType } from '@/hooks/useRoom'

interface AddCustomTypeProps {
  roomId: string
}

export function AddCustomType({ roomId }: AddCustomTypeProps) {
  const [name, setName] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || isAdding) return

    setIsAdding(true)
    setError(null)

    try {
      await addEmpanadaType(roomId, name)
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError(null)
          }}
          placeholder="Agregar tipo personalizado..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          maxLength={50}
          disabled={isAdding}
        />
        <button
          type="submit"
          disabled={!name.trim() || isAdding}
          className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>{isAdding ? 'Agregando...' : 'Agregar'}</span>
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </form>
  )
}
