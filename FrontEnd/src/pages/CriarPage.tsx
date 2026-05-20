import { Link, useNavigate } from 'react-router-dom'

import { CertificacaoForm } from '@/components/CertificacaoForm'
import { Button } from '@/components/ui/button'
import { useUploadAnexo } from '@/hooks/useAnexoMutations'
import { useCriarCertificacao } from '@/hooks/useCertificacaoMutations'
import type { CriarCertificacaoRequest } from '@/types/certificacao'

export default function CriarPage() {
  const navigate = useNavigate()
  const { mutate: criar, isPending: criando } = useCriarCertificacao()
  const { mutate: uploadAnexo, isPending: enviandoAnexo } = useUploadAnexo()

  const handleSubmit = (data: CriarCertificacaoRequest, arquivo?: File) => {
    criar(data, {
      onSuccess: (certificacaoCriada) => {
        if (arquivo) {
          // Faz upload do anexo usando o ID recém-criado
          uploadAnexo(
            { id: certificacaoCriada.id, arquivo },
            { onSettled: () => navigate('/') }
          )
        } else {
          navigate('/')
        }
      },
    })
  }

  const isLoading = criando || enviandoAnexo

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link to="/">Voltar</Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Nova Certificação</h1>
      </div>

      <CertificacaoForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  )
}