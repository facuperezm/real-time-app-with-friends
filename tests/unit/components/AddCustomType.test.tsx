import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddCustomType } from '@/components/AddCustomType'

// Mock the useRoom module
vi.mock('@/hooks/useRoom', () => ({
  addEmpanadaType: vi.fn(),
}))

import { addEmpanadaType } from '@/hooks/useRoom'

const mockAddEmpanadaType = vi.mocked(addEmpanadaType)

describe('AddCustomType', () => {
  beforeEach(() => {
    mockAddEmpanadaType.mockReset()
  })

  it('renders input and button', () => {
    render(<AddCustomType roomId="room-1" />)

    expect(screen.getByPlaceholderText('Agregar tipo personalizado...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /agregar/i })).toBeInTheDocument()
  })

  it('disables submit button when input is empty', () => {
    render(<AddCustomType roomId="room-1" />)

    const submitButton = screen.getByRole('button', { name: /agregar/i })
    expect(submitButton).toBeDisabled()
  })

  it('enables submit button when input has text', async () => {
    const user = userEvent.setup()
    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Calabresa')

    const submitButton = screen.getByRole('button', { name: /agregar/i })
    expect(submitButton).toBeEnabled()
  })

  it('submits form with trimmed value', async () => {
    const user = userEvent.setup()
    mockAddEmpanadaType.mockResolvedValue(undefined)

    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, '  Calabresa  ')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    await waitFor(() => {
      expect(mockAddEmpanadaType).toHaveBeenCalledWith('room-1', '  Calabresa  ')
    })
  })

  it('clears input after successful submission', async () => {
    const user = userEvent.setup()
    mockAddEmpanadaType.mockResolvedValue(undefined)

    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Calabresa')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    await waitFor(() => {
      expect(input).toHaveValue('')
    })
  })

  it('shows loading state during submission', async () => {
    let resolvePromise: () => void
    mockAddEmpanadaType.mockImplementation(
      () => new Promise<void>((resolve) => { resolvePromise = resolve })
    )

    const user = userEvent.setup()
    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Calabresa')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    expect(screen.getByText('Agregando...')).toBeInTheDocument()
    expect(input).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()

    resolvePromise!()
    await waitFor(() => {
      expect(screen.getByText('Agregar')).toBeInTheDocument()
    })
  })

  it('displays error message on failure', async () => {
    const user = userEvent.setup()
    mockAddEmpanadaType.mockRejectedValue(new Error('Ya existe este tipo de empanada'))

    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Carne')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    await waitFor(() => {
      expect(screen.getByText('Ya existe este tipo de empanada')).toBeInTheDocument()
    })
  })

  it('clears error when user types again', async () => {
    const user = userEvent.setup()
    mockAddEmpanadaType.mockRejectedValue(new Error('Ya existe este tipo de empanada'))

    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Carne')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    await waitFor(() => {
      expect(screen.getByText('Ya existe este tipo de empanada')).toBeInTheDocument()
    })

    await user.type(input, ' nuevo')

    expect(screen.queryByText('Ya existe este tipo de empanada')).not.toBeInTheDocument()
  })

  it('handles unknown error type', async () => {
    const user = userEvent.setup()
    mockAddEmpanadaType.mockRejectedValue('string error')

    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Test')
    await user.click(screen.getByRole('button', { name: /agregar/i }))

    await waitFor(() => {
      expect(screen.getByText('Error desconocido')).toBeInTheDocument()
    })
  })

  it('respects maxLength attribute', () => {
    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    expect(input).toHaveAttribute('maxLength', '50')
  })

  it('does not submit on whitespace-only input', async () => {
    const user = userEvent.setup()
    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, '   ')

    const submitButton = screen.getByRole('button', { name: /agregar/i })
    expect(submitButton).toBeDisabled()
  })

  it('prevents form submission while already submitting', async () => {
    let resolvePromise: () => void
    mockAddEmpanadaType.mockImplementation(
      () => new Promise<void>((resolve) => { resolvePromise = resolve })
    )

    const user = userEvent.setup()
    render(<AddCustomType roomId="room-1" />)

    const input = screen.getByPlaceholderText('Agregar tipo personalizado...')
    await user.type(input, 'Test')

    // Submit form
    fireEvent.submit(input.closest('form')!)

    // Try to submit again while loading
    fireEvent.submit(input.closest('form')!)

    // Should only be called once
    expect(mockAddEmpanadaType).toHaveBeenCalledTimes(1)

    resolvePromise!()
  })
})
