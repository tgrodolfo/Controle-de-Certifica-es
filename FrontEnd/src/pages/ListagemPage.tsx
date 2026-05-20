import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { CertificacaoCard } from '@/components/CertificacaoCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCertificacoes } from '@/hooks/useCertificacoes'
import { statusParaLabel } from '@/lib/utils'
import { useFiltrosStore } from '@/store/filtrosStore'
import type { StatusValidade } from '@/types/certificacao'

const STATUS_TODOS = '__todos__'

const STATUS_OPCOES: { value: StatusValidade; label: string }[] = [
  { value: 'Vigente', label: statusParaLabel('Vigente') },
  { value: 'VencendoEmBreve', label: statusParaLabel('VencendoEmBreve') },
  { value: 'Vencida', label: statusParaLabel('Vencida') },
]

export default function ListagemPage() {
  const colaborador = useFiltrosStore((s) => s.colaborador)
  const instituicao = useFiltrosStore((s) => s.instituicao)
  const status = useFiltrosStore((s) => s.status)
  const setColaborador = useFiltrosStore((s) => s.setColaborador)
  const setInstituicao = useFiltrosStore((s) => s.setInstituicao)
  const setStatus = useFiltrosStore((s) => s.setStatus)

  const [colaboradorInput, setColaboradorInput] = useState(colaborador)
  const [instituicaoInput, setInstituicaoInput] = useState(instituicao)

  useEffect(() => {
    const timer = setTimeout(() => setColaborador(colaboradorInput), 300)
    return () => clearTimeout(timer)
  }, [colaboradorInput, setColaborador])

  useEffect(() => {
    const timer = setTimeout(() => setInstituicao(instituicaoInput), 300)
    return () => clearTimeout(timer)
  }, [instituicaoInput, setInstituicao])

  const { data, isLoading, isError, refetch } = useCertificacoes({
    colaborador: colaborador || undefined,
    instituicao: instituicao || undefined,
    status: status || undefined,
  })

  const handleStatusChange = (value: string) => {
    if (value === STATUS_TODOS) {
      setStatus('')
    } else {
      setStatus(value as StatusValidade)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Certificações</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie as certificações da equipe
          </p>
        </div>
        <Button asChild>
          <Link to="/certificacoes/nova">Nova certificação</Link>
        </Button>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="filtro-colaborador">Colaborador</Label>
          <Input
            id="filtro-colaborador"
            placeholder="Buscar por colaborador..."
            value={colaboradorInput}
            onChange={(e) => setColaboradorInput(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filtro-instituicao">Instituição</Label>
          <Input
            id="filtro-instituicao"
            placeholder="Buscar por instituição..."
            value={instituicaoInput}
            onChange={(e) => setInstituicaoInput(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filtro-status">Status</Label>
          <Select value={status || STATUS_TODOS} onValueChange={handleStatusChange}>
            <SelectTrigger id="filtro-status">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={STATUS_TODOS}>Todos os status</SelectItem>
              {STATUS_OPCOES.map((opcao) => (
                <SelectItem key={opcao.value} value={opcao.value}>
                  {opcao.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {isError && !isLoading && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">
            Não foi possível carregar as certificações.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !isError && data?.length === 0 && (
        <p className="py-16 text-center text-muted-foreground">
          Nenhuma certificação encontrada.
        </p>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((certificacao) => (
            <CertificacaoCard key={certificacao.id} certificacao={certificacao} />
          ))}
        </div>
      )}
    </div>
  )
}
