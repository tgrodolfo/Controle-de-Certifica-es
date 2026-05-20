import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

import type { StatusValidade } from '@/types/certificacao'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatarData(dateStr: string | null): string {
  if (!dateStr) return '—'

  const [ano, mes, dia] = dateStr.split('-')
  if (!ano || !mes || !dia) return dateStr

  return `${dia}/${mes}/${ano}`
}

export function statusParaCor(status: StatusValidade): string {
  const cores: Record<StatusValidade, string> = {
    Vigente: 'bg-success/10 text-success',
    VencendoEmBreve: 'bg-warning/10 text-warning',
    Vencida: 'bg-destructive/10 text-destructive',
  }

  return cores[status] ?? 'bg-muted text-muted-foreground'
}

export function statusParaLabel(status: StatusValidade): string {
  const labels: Record<StatusValidade, string> = {
    Vigente: 'Vigente',
    VencendoEmBreve: 'Vencendo em breve',
    Vencida: 'Vencida',
  }

  return labels[status] ?? status
}