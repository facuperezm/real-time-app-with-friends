import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
      <h1 className="mb-4 text-center text-3xl font-bold text-gray-900 sm:text-4xl">
        Pedido de Empanadas
      </h1>
      <p className="mb-8 text-center text-base text-gray-600 sm:text-lg">
        Organiza el pedido de empanadas con tus amigos en tiempo real
      </p>
      <div className="flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:gap-4">
        <Link
          to="/crear"
          className="rounded-lg bg-orange-500 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-orange-600 active:bg-orange-700"
        >
          Crear Sala
        </Link>
        <Link
          to="/unirse"
          className="rounded-lg border-2 border-orange-500 px-6 py-3 text-center font-semibold text-orange-500 transition-colors hover:bg-orange-50 active:bg-orange-100"
        >
          Unirse a Sala
        </Link>
      </div>
    </div>
  )
}
