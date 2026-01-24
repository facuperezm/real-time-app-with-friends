import { describe, it, expect } from 'vitest'
import { cn, generateRoomCode, DEFAULT_EMPANADA_TYPES } from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles tailwind conflicts', () => {
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })

  it('handles conditional classes', () => {
    const showHidden = false
    const showVisible = true
    expect(cn('base', showHidden && 'hidden', showVisible && 'visible')).toBe('base visible')
  })
})

describe('generateRoomCode', () => {
  it('generates 5-char code by default', () => {
    expect(generateRoomCode()).toHaveLength(5)
  })

  it('generates code with custom length', () => {
    expect(generateRoomCode(8)).toHaveLength(8)
  })

  it('excludes ambiguous characters (0, O, 1, I)', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateRoomCode()).not.toMatch(/[0O1I]/)
    }
  })

  it('only contains uppercase letters and numbers', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateRoomCode()).toMatch(/^[A-Z2-9]+$/)
    }
  })
})

describe('DEFAULT_EMPANADA_TYPES', () => {
  it('has 7 types', () => {
    expect(DEFAULT_EMPANADA_TYPES).toHaveLength(7)
  })

  it('includes common types', () => {
    expect(DEFAULT_EMPANADA_TYPES).toContain('Carne')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Pollo')
  })
})
