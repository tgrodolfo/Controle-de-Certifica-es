import { useQuery } from '@tanstack/react-query'

import { obterCertificacao } from '@/services/certificacoes.service'

export function useCertificacao(id: string) {
  return useQuery({
    queryKey: ['certificacao', id] as const,
    queryFn: () => obterCertificacao(id),
    enabled: Boolean(id),
  })
}
