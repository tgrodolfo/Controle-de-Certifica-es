import { cn, statusParaCor, statusParaLabel } from '@/lib/utils'
import type { StatusValidade } from '@/types/certificacao'

const STATUS_VALIDOS: StatusValidade[] = ['Vigente', 'VencendoEmBreve', 'Vencida']

function isStatusValidade(value: string): value is StatusValidade {
  return STATUS_VALIDOS.includes(value as StatusValidade)
}

type CertificacaoBadgeProps = {
  status: StatusValidade | string
  diasParaVencer?: number | null
}

function formatarDias(dias: number): string {
  if (dias < 0) {
    return `(vencida há ${Math.abs(dias)} dias)`
  }
  return `(${dias} dias)`
}

export function CertificacaoBadge({ status, diasParaVencer }: CertificacaoBadgeProps) {
  const statusConhecido = isStatusValidade(status)
  const cor = statusConhecido ? statusParaCor(status) : 'bg-gray-100 text-gray-800'
  const label = statusConhecido ? statusParaLabel(status) : status

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={cn(
          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
          cor
        )}
      >
        {label}
      </span>
      {diasParaVencer !== null && diasParaVencer !== undefined && (
        <span className="text-xs text-muted-foreground">{formatarDias(diasParaVencer)}</span>
      )}
    </span>
  )
}
