export type StatusValidade = 'Vigente' | 'VencendoEmBreve' | 'Vencida'

export interface CertificacaoResponse {
  id: string
  nome: string
  instituicao: string
  colaboradorNome: string
  colaboradorEmail: string
  dataEmissao: string
  dataValidade: string | null
  caminhoAnexo: string | null
  statusValidade: StatusValidade
  diasParaVencer: number | null
  criadoEm: string
  atualizadoEm: string
}

export interface CriarCertificacaoRequest {
  nome: string
  instituicao: string
  colaboradorNome: string
  colaboradorEmail: string
  dataEmissao: string
  dataValidade: string | null
}

export type AtualizarCertificacaoRequest = CriarCertificacaoRequest

export interface FiltroCertificacaoRequest {
  colaborador?: string
  instituicao?: string
  status?: StatusValidade
}

export interface ApiError {
  error: string
}

export interface ApiSuccess<T> {
  data: T
}
