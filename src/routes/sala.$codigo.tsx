import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/sala/$codigo')({
  component: SalaPage,
})

function SalaPage() {
  const { codigo } = Route.useParams()

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Sala: <span className="font-mono text-orange-500">{codigo}</span>
        </h1>
        <button
          onClick={() => navigator.clipboard.writeText(codigo)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          Copiar codigo
        </button>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Participants list */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Participantes
          </h2>
          <div className="space-y-4">
            <p className="text-gray-500">Cargando participantes...</p>
          </div>
        </section>

        {/* Order summary */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Resumen del Pedido
          </h2>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-gray-500">Sin pedidos aun</p>
          </div>
        </section>
      </div>
    </div>
  )
}
