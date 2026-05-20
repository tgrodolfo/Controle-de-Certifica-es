import axiosInstance from '@/lib/axios'
import type {
  AtualizarCertificacaoRequest,
  CertificacaoResponse,
  CriarCertificacaoRequest,
  FiltroCertificacaoRequest,
} from '@/types/certificacao'

export async function listarCertificacoes(
  filtros?: FiltroCertificacaoRequest
): Promise<CertificacaoResponse[]> {
  const { data } = await axiosInstance.get<CertificacaoResponse[]>('/certificacoes', {
    params: filtros,
  })
  return data
}

export async function obterCertificacao(id: string): Promise<CertificacaoResponse> {
  const { data } = await axiosInstance.get<CertificacaoResponse>(`/certificacoes/${id}`)
  return data
}

export async function criarCertificacao(
  payload: CriarCertificacaoRequest
): Promise<CertificacaoResponse> {
  const { data } = await axiosInstance.post<CertificacaoResponse>('/certificacoes', payload)
  return data
}

export async function atualizarCertificacao(
  id: string,
  payload: AtualizarCertificacaoRequest
): Promise<CertificacaoResponse> {
  const { data } = await axiosInstance.put<CertificacaoResponse>(
    `/certificacoes/${id}`,
    payload
  )
  return data
}

export async function removerCertificacao(id: string): Promise<void> {
  await axiosInstance.delete(`/certificacoes/${id}`)
}

export async function listarVencimentos(dias: number): Promise<CertificacaoResponse[]> {
  const { data } = await axiosInstance.get<CertificacaoResponse[]>('/certificacoes/vencendo', {
    params: { dias },
  })
  return data
}
