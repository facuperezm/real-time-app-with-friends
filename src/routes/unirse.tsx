import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/unirse')({
  component: UnirsePage,
})

function UnirsePage() {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !name.trim()) return

    setIsLoading(true)
    setError('')

    // TODO: Validate room exists in Supabase
    // For now, just navigate
    navigate({ to: '/sala/$codigo', params: { codigo: code.toUpperCase() } })
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Unirse a Sala</h1>
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div>
          <label
            htmlFor="code"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Codigo de sala
          </label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC12"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-center text-2xl font-mono uppercase tracking-widest focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            maxLength={5}
            required
          />
        </div>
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
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={isLoading || !code.trim() || !name.trim()}
          className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Uniendose...' : 'Unirse'}
        </button>
      </form>
    </div>
  )
}
