import { describe, it, expect, beforeEach } from 'vitest'
import {
  cn,
  generateRoomCode,
  DEFAULT_EMPANADA_TYPES,
  getStoredParticipantId,
  setStoredParticipantId,
  getStoredParticipantName,
  setStoredParticipantName,
  clearStoredParticipant,
} from '@/lib/utils'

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

  it('handles empty inputs', () => {
    expect(cn()).toBe('')
    expect(cn('')).toBe('')
    expect(cn(null, undefined)).toBe('')
  })

  it('handles complex tailwind merge scenarios', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
    expect(cn('bg-red-500 hover:bg-red-600', 'bg-blue-500')).toBe('hover:bg-red-600 bg-blue-500')
    expect(cn('px-4 py-2', 'p-3')).toBe('p-3')
  })

  it('preserves non-conflicting classes', () => {
    expect(cn('flex', 'items-center', 'gap-2')).toBe('flex items-center gap-2')
  })
})

describe('generateRoomCode', () => {
  it('generates 5-char code by default', () => {
    expect(generateRoomCode()).toHaveLength(5)
  })

  it('generates code with custom length', () => {
    expect(generateRoomCode(8)).toHaveLength(8)
    expect(generateRoomCode(3)).toHaveLength(3)
    expect(generateRoomCode(10)).toHaveLength(10)
  })

  it('excludes ambiguous characters (0, O, 1, I)', () => {
    for (let i = 0; i < 100; i++) {
      const code = generateRoomCode()
      expect(code).not.toMatch(/[0O1I]/)
    }
  })

  it('only contains uppercase letters and numbers', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateRoomCode()).toMatch(/^[A-Z2-9]+$/)
    }
  })

  it('generates unique codes on each call', () => {
    const codes = new Set<string>()
    for (let i = 0; i < 100; i++) {
      codes.add(generateRoomCode())
    }
    // With 34^5 possible codes, collisions should be extremely rare
    expect(codes.size).toBeGreaterThan(95)
  })

  it('handles edge case of length 1', () => {
    const code = generateRoomCode(1)
    expect(code).toHaveLength(1)
    expect(code).toMatch(/^[A-Z2-9]$/)
  })
})

describe('DEFAULT_EMPANADA_TYPES', () => {
  it('has 7 types', () => {
    expect(DEFAULT_EMPANADA_TYPES).toHaveLength(7)
  })

  it('includes common types', () => {
    expect(DEFAULT_EMPANADA_TYPES).toContain('Carne')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Pollo')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Jamon y Queso')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Humita')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Verdura')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Caprese')
    expect(DEFAULT_EMPANADA_TYPES).toContain('Atun')
  })

  it('has no duplicates', () => {
    const uniqueTypes = new Set(DEFAULT_EMPANADA_TYPES)
    expect(uniqueTypes.size).toBe(DEFAULT_EMPANADA_TYPES.length)
  })

  it('all types are non-empty strings', () => {
    DEFAULT_EMPANADA_TYPES.forEach((type) => {
      expect(typeof type).toBe('string')
      expect(type.length).toBeGreaterThan(0)
    })
  })
})

describe('localStorage utilities', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('getStoredParticipantId', () => {
    it('returns null when no id is stored', () => {
      expect(getStoredParticipantId()).toBeNull()
    })

    it('returns stored id', () => {
      const testId = 'test-participant-123'
      setStoredParticipantId(testId)
      expect(getStoredParticipantId()).toBe(testId)
    })
  })

  describe('setStoredParticipantId', () => {
    it('stores participant id', () => {
      const testId = 'abc-123-def'
      setStoredParticipantId(testId)
      expect(localStorage.getItem('empanadas_participant_id')).toBe(testId)
    })

    it('overwrites existing id', () => {
      setStoredParticipantId('first-id')
      setStoredParticipantId('second-id')
      expect(getStoredParticipantId()).toBe('second-id')
    })
  })

  describe('getStoredParticipantName', () => {
    it('returns null when no name is stored', () => {
      expect(getStoredParticipantName()).toBeNull()
    })

    it('returns stored name', () => {
      const testName = 'Test User'
      setStoredParticipantName(testName)
      expect(getStoredParticipantName()).toBe(testName)
    })
  })

  describe('setStoredParticipantName', () => {
    it('stores participant name', () => {
      const testName = 'Juan'
      setStoredParticipantName(testName)
      expect(localStorage.getItem('empanadas_participant_name')).toBe(testName)
    })

    it('handles names with special characters', () => {
      const specialName = "O'Connor Jr."
      setStoredParticipantName(specialName)
      expect(getStoredParticipantName()).toBe(specialName)
    })
  })

  describe('clearStoredParticipant', () => {
    it('clears both id and name', () => {
      setStoredParticipantId('test-id')
      setStoredParticipantName('Test Name')

      clearStoredParticipant()

      expect(getStoredParticipantId()).toBeNull()
      expect(getStoredParticipantName()).toBeNull()
    })

    it('handles clearing when nothing is stored', () => {
      expect(() => clearStoredParticipant()).not.toThrow()
    })
  })

  describe('integration', () => {
    it('stores and retrieves a complete participant', () => {
      const id = 'participant-uuid-123'
      const name = 'Maria Garcia'

      setStoredParticipantId(id)
      setStoredParticipantName(name)

      expect(getStoredParticipantId()).toBe(id)
      expect(getStoredParticipantName()).toBe(name)

      clearStoredParticipant()

      expect(getStoredParticipantId()).toBeNull()
      expect(getStoredParticipantName()).toBeNull()
    })
  })
})
