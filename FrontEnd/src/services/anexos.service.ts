import axiosInstance from '@/lib/axios'
import type { CertificacaoResponse } from '@/types/certificacao'

export async function uploadAnexo(id: string, arquivo: File): Promise<CertificacaoResponse> {
  const formData = new FormData()
  formData.append('arquivo', arquivo)

  const { data } = await axiosInstance.post<CertificacaoResponse>(
    `/certificacoes/${id}/anexo`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  )
  return data
}

export async function downloadAnexo(id: string): Promise<void> {
  const { data } = await axiosInstance.get<Blob>(`/certificacoes/${id}/anexo`, {
    responseType: 'blob',
  })

  const url = URL.createObjectURL(data)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'certificado'
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function removerAnexo(id: string): Promise<void> {
  await axiosInstance.delete(`/certificacoes/${id}/anexo`)
}
