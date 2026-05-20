import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

import { downloadAnexo, removerAnexo, uploadAnexo } from '@/services/anexos.service'

export function useUploadAnexo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, arquivo }: { id: string; arquivo: File }) => uploadAnexo(id, arquivo),
    onSuccess: async (_, { id }) => {
      await queryClient.invalidateQueries({ queryKey: ['certificacao', id] })
      toast.success('Certificado enviado com sucesso!')
    },
  })
}

export function useDownloadAnexo() {
  return useMutation({
    mutationFn: (id: string) => downloadAnexo(id),
  })
}

export function useRemoverAnexo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => removerAnexo(id),
    onSuccess: async (_, id) => {
      await queryClient.invalidateQueries({ queryKey: ['certificacao', id] })
      toast.success('Anexo removido com sucesso!')
    },
  })
}
