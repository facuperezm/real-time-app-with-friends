# PRD - Empanadas App

## Current State
- DB tables created (rooms, participants, empanada_types) with RLS + realtime
- TanStack Router with 4 routes (placeholder UI)
- Tailwind CSS v4, Supabase client, TypeScript types

---

## Phase 1: Room Creation Flow
**Goal**: User can create a room and get a shareable code

### Tasks
1. `useRoom` hook - create room logic
   - `createRoom(name)` → generates code, inserts room + participant + default empanada types
   - Returns room data or error

2. Update `/crear` route
   - Call `createRoom` on submit
   - Store participant ID in localStorage
   - Redirect to `/sala/$codigo`

3. Add default empanada types on room creation
   - Insert 7 default types from `DEFAULT_EMPANADA_TYPES`

### Acceptance
- [ ] User enters name → room created with unique 5-char code
- [ ] User redirected to room as creator
- [ ] Participant ID persisted in localStorage

---

## Phase 2: Join Room Flow
**Goal**: User can join existing room with code

### Tasks
1. Extend `useRoom` hook
   - `joinRoom(code, name)` → validates room, inserts participant
   - Handle room not found / inactive errors

2. Update `/unirse` route
   - Validate room exists before joining
   - Show error if room not found
   - Store participant ID in localStorage
   - Redirect to `/sala/$codigo`

### Acceptance
- [ ] Invalid code shows error message
- [ ] Valid code joins room and redirects
- [ ] Participant ID persisted in localStorage

---

## Phase 3: Room View - Read Only
**Goal**: Display room data with real-time updates

### Tasks
1. `useRealtime` hook
   - Subscribe to `participants` changes for room
   - Subscribe to `empanada_types` changes for room
   - Return reactive data

2. `ParticipantCard` component
   - Shows participant name
   - Shows their orders as list
   - Highlights if current user (creator badge)

3. `OrderSummary` component
   - Aggregates all orders by empanada type
   - Shows total count per type
   - "Copiar Resumen" button

4. Update `/sala/$codigo` route
   - Fetch room data on load
   - Handle room not found (redirect)
   - Display participants + summary
   - Real-time updates working

### Acceptance
- [ ] Room loads with all participants
- [ ] New participants appear in real-time
- [ ] Order changes reflect immediately
- [ ] Summary shows aggregated totals

---

## Phase 4: Order Selection
**Goal**: User can select empanada quantities

### Tasks
1. `EmpanadasSelector` component
   - List all empanada types for room
   - +/- buttons for quantity (0-99)
   - Debounced update to Supabase

2. Update participant orders
   - `updateOrders(participantId, orders)` in hook
   - Optimistic UI update
   - Handle conflicts

3. Integrate into room view
   - Show selector for current user only
   - Other participants see read-only cards

### Acceptance
- [ ] User can increment/decrement quantities
- [ ] Changes persist to database
- [ ] Other users see changes in real-time
- [ ] UI is responsive and debounced

---

## Phase 5: Custom Empanada Types
**Goal**: Anyone can add custom empanada types to room

### Tasks
1. `AddCustomType` component
   - Input field + add button
   - Validates non-empty, no duplicates

2. Insert custom type
   - `addEmpanadaType(roomId, name)` in hook
   - Appears for all participants via realtime

3. Update selector to show new types
   - New types appear at bottom
   - All users can order from custom types

### Acceptance
- [ ] User can add custom type
- [ ] Type appears for all participants
- [ ] Can order from custom types
- [ ] Duplicate names rejected

---

## Phase 6: Polish & Edge Cases
**Goal**: Handle edge cases, improve UX

### Tasks
1. Reconnection handling
   - Detect if already in room (localStorage)
   - Option to rejoin vs create new participant

2. Room not found handling
   - Friendly error page
   - Link back to home

3. Copy summary functionality
   - Format: "Pedido Empanadas\n- Carne: 5\n- Pollo: 3..."
   - Toast confirmation

4. Loading states
   - Skeleton loaders for room view
   - Button loading states

5. Mobile responsive
   - Test on small screens
   - Touch-friendly +/- buttons

### Acceptance
- [ ] Returning user recognized
- [ ] All error states handled gracefully
- [ ] Copy works on all browsers
- [ ] Works well on mobile

---

## Out of Scope (Future)
- Authentication
- Room expiration (24h auto-delete)
- Edit/delete participants
- Price calculation
- Order history
