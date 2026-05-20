import { useQuery } from '@tanstack/react-query'

import { listarVencimentos } from '@/services/certificacoes.service'

export function useVencimentos(dias: number) {
  return useQuery({
    queryKey: ['vencimentos', dias] as const,
    queryFn: () => listarVencimentos(dias),
    enabled: dias >= 1,
  })
}
