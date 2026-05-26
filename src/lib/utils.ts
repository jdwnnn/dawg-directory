import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  if (digits.length === 11 && digits[0] === '1') {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
  }
  return phone
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0].toUpperCase())
    .join('')
}

export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce(
    (acc, item) => {
      const groupKey = String(item[key])
      if (!acc[groupKey]) acc[groupKey] = []
      acc[groupKey].push(item)
      return acc
    },
    {} as Record<string, T[]>
  )
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export const TAG_CATEGORY_LABELS: Record<string, string> = {
  advising: 'Academic Advising',
  financial: 'Financial Services',
  housing: 'Housing & Residence Life',
  registration: 'Registration',
  it: 'Information Technology',
  athletics: 'Athletics',
  graduate: 'Graduate School',
  international: 'International Affairs',
  career: 'Career Services',
  health: 'Health & Wellness',
  parking: 'Parking & Transportation',
  library: 'Library',
  research: 'Research',
  general: 'General',
}

export const TAG_CATEGORY_COLORS: Record<string, string> = {
  advising: '#1A2744',
  financial: '#2D3F6B',
  housing: '#243557',
  registration: '#0F1F3D',
  it: '#1C1F2E',
  athletics: '#4A0012',
  graduate: '#2D0A1A',
  international: '#0A2D1A',
  career: '#1A2D0A',
  health: '#2D1A0A',
  parking: '#2D2A0A',
  library: '#0A1A2D',
  research: '#1A0A2D',
  general: '#1C1C1F',
}
