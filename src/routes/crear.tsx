import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useRoom } from '@/hooks/useRoom'

export const Route = createFileRoute('/crear')({
  component: CrearPage,
})

function CrearPage() {
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const { createRoom, isLoading, error } = useRoom()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    try {
      const { room } = await createRoom(name)
      navigate({ to: '/sala/$codigo', params: { codigo: room.code } })
    } catch {
      // Error is already set in the hook
    }
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Crear Sala</h1>
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Tu nombre
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ingresa tu nombre"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            maxLength={50}
            required
          />
        </div>
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
        <button
          type="submit"
          disabled={isLoading || !name.trim()}
          className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Creando...' : 'Crear Sala'}
        </button>
      </form>
    </div>
  )
}
