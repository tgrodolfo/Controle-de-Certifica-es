import { z } from 'zod'

export const certificacaoFormSchema = z
  .object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    instituicao: z.string().min(1, 'Instituição é obrigatória'),
    colaboradorNome: z.string().min(1, 'Nome do colaborador é obrigatório'),
    colaboradorEmail: z
      .string()
      .min(1, 'E-mail é obrigatório')
      .email('Informe um e-mail válido'),
    dataEmissao: z.string().min(1, 'Data de emissão é obrigatória'),
    dataValidade: z.string().optional(),
  })
  .refine(
    (data) => {
      const validade = data.dataValidade?.trim()
      if (!validade) return true
      return data.dataEmissao <= validade
    },
    {
      message: 'A data de emissão não pode ser posterior à data de validade.',
      path: ['dataValidade'],
    }
  )

export type CertificacaoFormValues = z.infer<typeof certificacaoFormSchema>

export function toCertificacaoRequest(
  values: CertificacaoFormValues
): import('@/types/certificacao').CriarCertificacaoRequest {
  return {
    nome: values.nome,
    instituicao: values.instituicao,
    colaboradorNome: values.colaboradorNome,
    colaboradorEmail: values.colaboradorEmail,
    dataEmissao: values.dataEmissao,
    dataValidade: values.dataValidade?.trim() ? values.dataValidade : null,
  }
}
