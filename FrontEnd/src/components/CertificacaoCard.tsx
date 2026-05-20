import { Link } from 'react-router-dom'

import { CertificacaoBadge } from '@/components/CertificacaoBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatarData } from '@/lib/utils'
import type { CertificacaoResponse } from '@/types/certificacao'

type CertificacaoCardProps = {
  certificacao: CertificacaoResponse
}

export function CertificacaoCard({ certificacao }: CertificacaoCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="text-lg">{certificacao.nome}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          <span className="font-medium">Instituição:</span> {certificacao.instituicao}
        </p>
        <p>
          <span className="font-medium">Colaborador:</span> {certificacao.colaboradorNome}
        </p>
        <p>
          <span className="font-medium">Validade:</span>{' '}
          {formatarData(certificacao.dataValidade)}
        </p>
        <CertificacaoBadge
          status={certificacao.statusValidade}
          diasParaVencer={certificacao.diasParaVencer}
        />
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/certificacoes/${certificacao.id}`}>Ver detalhe</Link>
        </Button>
        <Button variant="secondary" size="sm" asChild>
          <Link to={`/certificacoes/${certificacao.id}/editar`}>Editar</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
