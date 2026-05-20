import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

import {
  atualizarCertificacao,
  criarCertificacao,
  removerCertificacao,
} from '@/services/certificacoes.service'
import type { AtualizarCertificacaoRequest, CriarCertificacaoRequest } from '@/types/certificacao'

export function useCriarCertificacao() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CriarCertificacaoRequest) => criarCertificacao(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['certificacoes'] })
      toast.success('Certificação criada com sucesso!')
    },
  })
}

export function useAtualizarCertificacao() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AtualizarCertificacaoRequest }) =>
      atualizarCertificacao(id, data),
    onSuccess: async (_, { id }) => {
      await queryClient.invalidateQueries({ queryKey: ['certificacoes'] })
      await queryClient.invalidateQueries({ queryKey: ['certificacao', id] })
      toast.success('Certificação atualizada com sucesso!')
    },
  })
}

export function useRemoverCertificacao() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => removerCertificacao(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['certificacoes'] })
      toast.success('Certificação removida com sucesso!')
    },
  })
}
