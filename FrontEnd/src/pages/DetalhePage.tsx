import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { AnexoUpload } from '@/components/AnexoUpload'
import { CertificacaoBadge } from '@/components/CertificacaoBadge'
import { ConfirmModal } from '@/components/ConfirmModal'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { useDownloadAnexo, useRemoverAnexo } from '@/hooks/useAnexoMutations'
import { useCertificacao } from '@/hooks/useCertificacao'
import axiosInstance from '@/lib/axios'
import { formatarData } from '@/lib/utils'

function CampoDetalhe({ label, valor }: { label: string; valor: string }) {
  return (
    <p>
      <span className="font-medium text-foreground">{label}:</span>{' '}
      <span className="text-muted-foreground">{valor}</span>
    </p>
  )
}

function tipoAnexo(caminho: string): 'imagem' | 'pdf' | 'desconhecido' {
  const ext = caminho.split('.').pop()?.toLowerCase()
  if (ext === 'pdf') return 'pdf'
  if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') return 'imagem'
  return 'desconhecido'
}

function useAnexoBlobUrl(certificacaoId: string, caminhoAnexo: string) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)

  useEffect(() => {
    let objectUrl: string | null = null

    axiosInstance
      .get(`/certificacoes/${certificacaoId}/anexo`, { responseType: 'blob' })
      .then((res) => {
        objectUrl = URL.createObjectURL(res.data)
        setBlobUrl(objectUrl)
      })
      .catch(() => setBlobUrl(null))

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [certificacaoId, caminhoAnexo])

  return blobUrl
}

function PreviewAnexo({ certificacaoId, caminho }: { certificacaoId: string; caminho: string }) {
  const tipo = tipoAnexo(caminho)
  const blobUrl = useAnexoBlobUrl(certificacaoId, caminho)

  if (!blobUrl) return null

  if (tipo === 'imagem')
    return <img src={blobUrl} alt="Preview do certificado" className="max-h-[480px] w-full object-contain rounded-lg border border-border bg-muted" />

  if (tipo === 'pdf')
    return <iframe src={`${blobUrl}#toolbar=0&navpanes=0`} title="Preview do certificado" className="h-[480px] w-full rounded-lg border border-border bg-muted" />

  return null
}

export default function DetalhePage() {
  const { id } = useParams<{ id: string }>()
  const certificacaoId = id ?? ''

  const { data, isLoading, isError } = useCertificacao(certificacaoId)
  const downloadMutation = useDownloadAnexo()
  const removerAnexoMutation = useRemoverAnexo()
  const [modalRemoverAnexo, setModalRemoverAnexo] = useState(false)

  const possuiAnexo = Boolean(data?.caminhoAnexo)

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
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" asChild>
          <Link to="/">Voltar</Link>
        </Button>
        <Button variant="secondary" size="sm" asChild>
          <Link to={`/certificacoes/${certificacaoId}/editar`}>Editar</Link>
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{data.nome}</h1>
        <CertificacaoBadge status={data.statusValidade} diasParaVencer={data.diasParaVencer} />
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-card p-4 text-sm shadow-sm">
        <CampoDetalhe label="Instituição" valor={data.instituicao} />
        <CampoDetalhe label="Colaborador" valor={data.colaboradorNome} />
        <CampoDetalhe label="E-mail" valor={data.colaboradorEmail} />
        <CampoDetalhe label="Data de emissão" valor={formatarData(data.dataEmissao)} />
        <CampoDetalhe
          label="Data de validade"
          valor={data.dataValidade ? formatarData(data.dataValidade) : 'Sem expiração'}
        />
        <CampoDetalhe label="Cadastrado em" valor={formatarData(data.criadoEm.split('T')[0])} />
      </div>

      <section className="space-y-4 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-semibold">Certificado digital</h2>

        {possuiAnexo && data.caminhoAnexo && (
          <PreviewAnexo certificacaoId={certificacaoId} caminho={data.caminhoAnexo} />
        )}

        <AnexoUpload modo="remoto" certificacaoId={certificacaoId} possuiAnexo={possuiAnexo} />

        {possuiAnexo && (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={downloadMutation.isPending}
              onClick={() => downloadMutation.mutate(certificacaoId)}
            >
              {downloadMutation.isPending && <LoadingSpinner size="sm" />}
              Baixar certificado
            </Button>

            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setModalRemoverAnexo(true)}
              disabled={removerAnexoMutation.isPending}
            >
              Remover anexo
            </Button>
          </>
        )}
      </section>

      <ConfirmModal
        open={modalRemoverAnexo}
        onOpenChange={setModalRemoverAnexo}
        title="Remover anexo"
        description="O certificado digital será removido permanentemente."
        onConfirm={() => removerAnexoMutation.mutate(certificacaoId, { onSuccess: () => setModalRemoverAnexo(false) })}
        isLoading={removerAnexoMutation.isPending}
        confirmLabel="Remover"
      />
    </div>
  )
}