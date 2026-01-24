import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { OrderSummary } from '@/components/OrderSummary'
import type { Tables } from '@/lib/database.types'

type Participant = Tables<'participants'>
type EmpanadaType = Tables<'empanada_types'>

// Mock clipboard API
const mockWriteText = vi.fn()
Object.assign(navigator, {
  clipboard: {
    writeText: mockWriteText,
  },
})

const mockEmpanadaTypes: EmpanadaType[] = [
  { id: '1', room_id: 'room-1', name: 'Carne', is_default: true, created_at: '2024-01-01' },
  { id: '2', room_id: 'room-1', name: 'Pollo', is_default: true, created_at: '2024-01-01' },
  { id: '3', room_id: 'room-1', name: 'Calabresa', is_default: false, created_at: '2024-01-02' },
]

const createParticipant = (overrides: Partial<Participant> = {}): Participant => ({
  id: 'p-1',
  room_id: 'room-1',
  name: 'Test User',
  is_creator: false,
  orders: {},
  created_at: '2024-01-01',
  ...overrides,
})

describe('OrderSummary', () => {
  beforeEach(() => {
    mockWriteText.mockReset()
    mockWriteText.mockResolvedValue(undefined)
  })

  it('renders empty state when no orders', () => {
    render(<OrderSummary participants={[]} empanadaTypes={mockEmpanadaTypes} />)

    expect(screen.getByText('Resumen del Pedido')).toBeInTheDocument()
    expect(screen.getByText('Sin pedidos aun')).toBeInTheDocument()
  })

  it('disables copy button when no orders', () => {
    render(<OrderSummary participants={[]} empanadaTypes={mockEmpanadaTypes} />)

    const copyButton = screen.getByRole('button', { name: /copiar/i })
    expect(copyButton).toBeDisabled()
  })

  it('aggregates orders from multiple participants', () => {
    const participants: Participant[] = [
      createParticipant({ id: 'p-1', name: 'User 1', orders: { Carne: 2, Pollo: 1 } }),
      createParticipant({ id: 'p-2', name: 'User 2', orders: { Carne: 3, Calabresa: 2 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    // Should show aggregated totals
    expect(screen.getByText('Carne')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument() // 2 + 3 Carne
    expect(screen.getByText('Pollo')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument() // 1 Pollo
    expect(screen.getByText('Calabresa')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument() // 2 Calabresa
  })

  it('shows correct total count', () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 5, Pollo: 3 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    expect(screen.getByText('8 empanadas')).toBeInTheDocument()
  })

  it('shows singular "empanada" for count of 1', () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 1 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    expect(screen.getByText('1 empanada')).toBeInTheDocument()
  })

  it('sorts default types before custom types', () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Calabresa: 1, Carne: 1, Pollo: 1 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    const items = screen.getAllByRole('listitem')
    // Default types (Carne, Pollo) should come before custom type (Calabresa)
    expect(items[0]).toHaveTextContent('Carne')
    expect(items[1]).toHaveTextContent('Pollo')
    expect(items[2]).toHaveTextContent('Calabresa')
  })

  it('excludes zero quantities from display', () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 2, Pollo: 0 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    expect(screen.getByText('Carne')).toBeInTheDocument()
    // Pollo with 0 quantity should not appear in the list
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
  })

  it('handles participants with null orders', () => {
    const participants: Participant[] = [
      createParticipant({ orders: null as unknown as Record<string, number> }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    expect(screen.getByText('Sin pedidos aun')).toBeInTheDocument()
  })

  it('copies order summary to clipboard', async () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 2, Pollo: 1 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    const copyButton = screen.getByRole('button', { name: /copiar/i })
    fireEvent.click(copyButton)

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalledWith(
        expect.stringContaining('Pedido de Empanadas')
      )
      expect(mockWriteText).toHaveBeenCalledWith(
        expect.stringContaining('- Carne: 2')
      )
      expect(mockWriteText).toHaveBeenCalledWith(
        expect.stringContaining('Total: 3 empanadas')
      )
    })
  })

  it('shows "Copiado" feedback after copy', async () => {
    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 1 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    const copyButton = screen.getByRole('button', { name: /copiar/i })
    fireEvent.click(copyButton)

    await waitFor(() => {
      expect(screen.getByText('Copiado')).toBeInTheDocument()
    })
  })

  it('handles clipboard error gracefully', async () => {
    mockWriteText.mockRejectedValue(new Error('Clipboard failed'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const participants: Participant[] = [
      createParticipant({ orders: { Carne: 1 } }),
    ]

    render(<OrderSummary participants={participants} empanadaTypes={mockEmpanadaTypes} />)

    const copyButton = screen.getByRole('button', { name: /copiar/i })
    fireEvent.click(copyButton)

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Failed to copy to clipboard')
    })

    consoleSpy.mockRestore()
  })
})
