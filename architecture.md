# Arquitectura - App de Pedidos de Empanadas en Tiempo Real

## Decisiones Técnicas

### Stack Elegido

| Categoría | Tecnología | Justificación |
|-----------|------------|---------------|
| **Framework** | Vite + React | El más liviano. No necesitamos SSR ni backend propio. |
| **Routing** | TanStack Router | Type-safe, moderno, mejor DX que React Router. |
| **Estilos** | Tailwind CSS + shadcn/ui | UI rápida y consistente sin escribir CSS custom. |
| **Base de Datos** | Supabase (PostgreSQL) | DB + real-time + auth (opcional) en un solo servicio. |
| **Real-time** | Supabase Realtime | WebSockets manejados automáticamente. Sin servidor propio. |
| **Linter** | oxlint | Rápido, moderno. |
| **Testing** | Vitest + Playwright | Unit tests y E2E cuando sea necesario. |
| **Package Manager** | pnpm | Más rápido y eficiente en espacio. |

### ¿Por qué NO estas alternativas?

- **Next.js**: Overkill. No necesitamos SSR, API routes, ni su complejidad.
- **Astro**: Optimizado para contenido estático. Esta app es 100% interactiva.
- **TanStack Start**: Muy nuevo, documentación limitada.
- **Monorepo**: Un solo proyecto simple no lo justifica.
- **WebSocket server propio**: Supabase Realtime lo hace gratis y mejor.

---

## Arquitectura de la Aplicación

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│                     (Vite + React)                           │
│                                                              │
│   /              → Landing (ir a crear o unirse)            │
│   /crear         → Crear sala, genera código de 5 dígitos   │
│   /unirse        → Ingresar código para unirse              │
│   /sala/:codigo  → Vista de la sala con pedidos             │
│                                                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ Supabase Client SDK
                      │ (queries + realtime subscriptions)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                       SUPABASE                               │
│                                                              │
│   ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│   │   rooms     │  │participants │  │   empanada_types │   │
│   │─────────────│  │─────────────│  │──────────────────│   │
│   │ id (uuid)   │  │ id (uuid)   │  │ id (uuid)        │   │
│   │ code (5chr) │  │ room_id     │  │ room_id          │   │
│   │ created_at  │  │ name        │  │ name             │   │
│   │ is_active   │  │ is_creator  │  │ is_default       │   │
│   └─────────────┘  │ orders{}    │  └──────────────────┘   │
│                    │ created_at  │                          │
│                    └─────────────┘                          │
│                                                              │
│   Realtime subscriptions en: participants, empanada_types   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Modelo de Datos

### `rooms`
```sql
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(5) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);
```

### `participants`
```sql
CREATE TABLE participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  is_creator BOOLEAN DEFAULT FALSE,
  orders JSONB DEFAULT '{}',  -- {"jamon_queso": 2, "carne": 4}
  created_at TIMESTAMP DEFAULT NOW()
);
```

### `empanada_types`
```sql
CREATE TABLE empanada_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE
);
```

### Tipos de Empanadas por Defecto
- Carne
- Jamón y Queso
- Pollo
- Humita (Choclo)
- Verdura
- Caprese
- Atún

---

## Flujo de Usuario

```
1. Usuario A va a /crear
   └── Ingresa su nombre
   └── Sistema genera código "ABC12"
   └── Redirige a /sala/ABC12
   └── Comparte código con amigos

2. Usuario B va a /unirse
   └── Ingresa código "ABC12"
   └── Ingresa su nombre
   └── Redirige a /sala/ABC12
   └── Ve pedidos de todos en tiempo real

3. En /sala/:codigo
   └── Selector de cantidad por cada tipo de empanada
   └── Botón "+" para agregar tipo personalizado
   └── Todos ven cambios instantáneamente
   └── Creador puede "Copiar Resumen" del pedido total
```

---

## Estructura de Carpetas

```
real-time-app-with-friends/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── EmpanadasSelector.tsx
│   │   ├── ParticipantCard.tsx
│   │   ├── OrderSummary.tsx
│   │   └── AddCustomType.tsx
│   ├── routes/
│   │   ├── __root.tsx       # Layout root
│   │   ├── index.tsx        # / (Landing)
│   │   ├── crear.tsx        # /crear
│   │   ├── unirse.tsx       # /unirse
│   │   └── sala.$codigo.tsx # /sala/:codigo
│   ├── lib/
│   │   ├── supabase.ts      # Cliente Supabase
│   │   └── utils.ts         # Helpers (generar código, etc.)
│   ├── hooks/
│   │   ├── useRoom.ts       # Lógica de sala
│   │   └── useRealtime.ts   # Subscripciones realtime
│   ├── routeTree.gen.ts     # Auto-generado por TanStack Router
│   ├── router.tsx           # Configuración del router
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── migrations/          # SQL migrations
├── tests/
│   ├── e2e/                 # Playwright
│   └── unit/                # Vitest
├── .env.local               # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## Consideraciones de Seguridad

- **Row Level Security (RLS)** en Supabase:
  - Cualquiera puede leer rooms/participants de una sala activa
  - Solo el participante puede actualizar sus propios pedidos
  - Salas se auto-eliminan después de 24h (opcional, con cron de Supabase)

- **Sin autenticación**: Usamos el ID del participante guardado en localStorage para identificar al usuario en la sesión.

---

## Estimación de Complejidad

| Área | Archivos | Líneas aprox. |
|------|----------|---------------|
| Páginas | 4 | ~400 |
| Componentes | 4 | ~300 |
| Hooks/Lib | 4 | ~200 |
| Config | 5 | ~100 |
| **Total** | ~17 | ~1000 |

Esta es una aplicación **muy pequeña** - exactamente lo que pediste.
