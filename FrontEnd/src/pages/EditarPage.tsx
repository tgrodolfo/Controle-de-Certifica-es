import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { AnexoUpload } from '@/components/AnexoUpload'
import { CertificacaoForm } from '@/components/CertificacaoForm'
import { ConfirmModal } from '@/components/ConfirmModal'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { PreviewAnexo } from '@/components/PreviewAnexo'
import { Button } from '@/components/ui/button'
import { useRemoverAnexo } from '@/hooks/useAnexoMutations'
import { useCertificacao } from '@/hooks/useCertificacao'
import { useAtualizarCertificacao } from '@/hooks/useCertificacaoMutations'
import type { CertificacaoResponse, CriarCertificacaoRequest } from '@/types/certificacao'

function toDefaultValues(cert: CertificacaoResponse): CriarCertificacaoRequest {
  return {
    nome: cert.nome,
    instituicao: cert.instituicao,
    colaboradorNome: cert.colaboradorNome,
    colaboradorEmail: cert.colaboradorEmail,
    dataEmissao: cert.dataEmissao,
    dataValidade: cert.dataValidade,
  }
}

export default function EditarPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const certificacaoId = id ?? ''

  const { data, isLoading, isError } = useCertificacao(certificacaoId)
  const { mutate, isPending } = useAtualizarCertificacao()
  const removerAnexoMutation = useRemoverAnexo()
  const [modalRemoverAnexo, setModalRemoverAnexo] = useState(false)

  const possuiAnexo = Boolean(data?.caminhoAnexo)

  const handleSubmit = (formData: CriarCertificacaoRequest) => {
    mutate(
      { id: certificacaoId, data: formData },
      { onSuccess: () => navigate(`/certificacoes/${certificacaoId}`) }
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 text-center">
        <p className="text-muted-foreground">Não foi possível carregar a certificação.</p>
        <Button variant="outline" asChild>
          <Link to="/">Voltar</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/certificacoes/${certificacaoId}`}>Voltar</Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Editar Certificação</h1>
      </div>

      <CertificacaoForm
        key={data.id}
        defaultValues={toDefaultValues(data)}
        onSubmit={handleSubmit}
        isLoading={isPending}
        exibirAnexo={false}
      />

      <section className="space-y-4 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-semibold">Certificado digital</h2>

        {possuiAnexo && data.caminhoAnexo && (
          <PreviewAnexo certificacaoId={certificacaoId} caminho={data.caminhoAnexo} />
        )}

        <AnexoUpload modo="remoto" certificacaoId={certificacaoId} possuiAnexo={possuiAnexo} />

        {possuiAnexo && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setModalRemoverAnexo(true)}
            disabled={removerAnexoMutation.isPending}
          >
            Remover anexo
          </Button>
        )}
      </section>

      <ConfirmModal
        open={modalRemoverAnexo}
        onOpenChange={setModalRemoverAnexo}
        title="Remover anexo"
        description="O certificado digital será removido permanentemente."
        onConfirm={() =>
          removerAnexoMutation.mutate(certificacaoId, {
            onSuccess: () => setModalRemoverAnexo(false),
          })
        }
        isLoading={removerAnexoMutation.isPending}
        confirmLabel="Remover"
      />
    </div>
  )
} 