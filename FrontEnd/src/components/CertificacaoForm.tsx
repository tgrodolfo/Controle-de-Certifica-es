import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { AnexoUpload } from '@/components/AnexoUpload'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  certificacaoFormSchema,
  toCertificacaoRequest,
  type CertificacaoFormValues,
} from '@/schemas/certificacao.schema'
import type { CriarCertificacaoRequest } from '@/types/certificacao'

type CertificacaoFormProps = {
  defaultValues?: CriarCertificacaoRequest
  onSubmit: (data: CriarCertificacaoRequest, arquivo?: File) => void
  isLoading?: boolean
  exibirAnexo?: boolean
}

function mapDefaultValues(
  values?: CriarCertificacaoRequest
): CertificacaoFormValues | undefined {
  if (!values) return undefined
  return {
    nome: values.nome,
    instituicao: values.instituicao,
    colaboradorNome: values.colaboradorNome,
    colaboradorEmail: values.colaboradorEmail,
    dataEmissao: values.dataEmissao,
    dataValidade: values.dataValidade ?? '',
  }
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-sm text-destructive">{message}</p>
}

export function CertificacaoForm({
  defaultValues,
  onSubmit,
  isLoading = false,
  exibirAnexo = true,
}: CertificacaoFormProps) {
  const [arquivo, setArquivo] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CertificacaoFormValues>({
    resolver: zodResolver(certificacaoFormSchema),
    defaultValues: mapDefaultValues(defaultValues),
  })

  return (
    <form
      onSubmit={handleSubmit((data) =>
        onSubmit(toCertificacaoRequest(data), arquivo ?? undefined)
      )}
      className="mx-auto flex max-w-xl flex-col gap-4"
      noValidate
    >
      <div className="space-y-2">
        <Label htmlFor="nome">Nome da certificação</Label>
        <Input id="nome" {...register('nome')} />
        <FieldError message={errors.nome?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="instituicao">Instituição</Label>
        <Input id="instituicao" {...register('instituicao')} />
        <FieldError message={errors.instituicao?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="colaboradorNome">Colaborador</Label>
        <Input id="colaboradorNome" {...register('colaboradorNome')} />
        <FieldError message={errors.colaboradorNome?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="colaboradorEmail">E-mail do colaborador</Label>
        <Input id="colaboradorEmail" type="email" {...register('colaboradorEmail')} />
        <FieldError message={errors.colaboradorEmail?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dataEmissao">Data de emissão</Label>
        <Input id="dataEmissao" type="date" {...register('dataEmissao')} />
        <FieldError message={errors.dataEmissao?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dataValidade">Data de validade (opcional)</Label>
        <Input id="dataValidade" type="date" {...register('dataValidade')} />
        <FieldError message={errors.dataValidade?.message} />
      </div>

      {exibirAnexo && (
        <AnexoUpload
          modo="local"
          arquivoAtual={arquivo}
          onArquivoSelecionado={setArquivo}
        />
      )}

      <Button type="submit" disabled={isLoading} className="w-fit">
        {isLoading && <LoadingSpinner size="sm" />}
        Salvar
      </Button>
    </form>
  )
}