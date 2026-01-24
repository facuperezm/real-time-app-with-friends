import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center">
      <h1 className="mb-4 text-4xl font-bold text-gray-900">
        Pedido de Empanadas
      </h1>
      <p className="mb-8 text-lg text-gray-600">
        Organiza el pedido de empanadas con tus amigos en tiempo real
      </p>
      <div className="flex gap-4">
        <Link
          to="/crear"
          className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Crear Sala
        </Link>
        <Link
          to="/unirse"
          className="rounded-lg border-2 border-orange-500 px-6 py-3 font-semibold text-orange-500 transition-colors hover:bg-orange-50"
        >
          Unirse a Sala
        </Link>
      </div>
    </div>
  )
}
