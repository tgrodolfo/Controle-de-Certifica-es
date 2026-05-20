import { useQuery } from '@tanstack/react-query'

import { listarCertificacoes } from '@/services/certificacoes.service'
import type { FiltroCertificacaoRequest } from '@/types/certificacao'

export function useCertificacoes(filtros?: FiltroCertificacaoRequest) {
  return useQuery({
    queryKey: ['certificacoes', filtros] as const,
    queryFn: () => listarCertificacoes(filtros),
  })
}
