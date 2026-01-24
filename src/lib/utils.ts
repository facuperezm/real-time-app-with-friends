import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateRoomCode(length = 5): string {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length))
  }
  return code
}

export const DEFAULT_EMPANADA_TYPES = [
  'Carne',
  'Jamon y Queso',
  'Pollo',
  'Humita',
  'Verdura',
  'Caprese',
  'Atun',
]

const PARTICIPANT_ID_KEY = 'empanadas_participant_id'
const PARTICIPANT_NAME_KEY = 'empanadas_participant_name'

export function getStoredParticipantId(): string | null {
  return localStorage.getItem(PARTICIPANT_ID_KEY)
}

export function setStoredParticipantId(id: string): void {
  localStorage.setItem(PARTICIPANT_ID_KEY, id)
}

export function getStoredParticipantName(): string | null {
  return localStorage.getItem(PARTICIPANT_NAME_KEY)
}

export function setStoredParticipantName(name: string): void {
  localStorage.setItem(PARTICIPANT_NAME_KEY, name)
}

export function clearStoredParticipant(): void {
  localStorage.removeItem(PARTICIPANT_ID_KEY)
  localStorage.removeItem(PARTICIPANT_NAME_KEY)
}
