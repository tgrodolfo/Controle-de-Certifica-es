import { useEffect, useState } from 'react'

import axiosInstance from '@/lib/axios'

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

export function PreviewAnexo({ certificacaoId, caminho }: { certificacaoId: string; caminho: string }) {
  const tipo = tipoAnexo(caminho)
  const blobUrl = useAnexoBlobUrl(certificacaoId, caminho)

  if (!blobUrl) return null

  if (tipo === 'imagem')
    return <img src={blobUrl} alt="Preview do certificado" className="max-h-[480px] w-full object-contain rounded-lg border border-border bg-muted" />

  if (tipo === 'pdf')
    return <iframe src={`${blobUrl}#toolbar=0&navpanes=0`} title="Preview do certificado" className="h-[480px] w-full rounded-lg border border-border bg-muted" />

  return null
}