import { useEffect, useMemo, useState } from 'react'
import { CertificacaoCard } from '@/components/CertificacaoCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useVencimentos } from '@/hooks/useVencimentos'

const DIAS_PADRAO = 30

export default function VencimentosPage() {
  const [diasInput, setDiasInput] = useState(DIAS_PADRAO)
  const [diasQuery, setDiasQuery] = useState(DIAS_PADRAO)

  const erroDias = diasInput < 1 ? 'Informe um número de dias maior que zero.' : null

  useEffect(() => {
    if (diasInput < 1) return

    const timer = setTimeout(() => setDiasQuery(diasInput), 500)
    return () => clearTimeout(timer)
  }, [diasInput])

  const { data, isLoading, isError, refetch } = useVencimentos(diasQuery)

  const { jaVencidas, vencendoEmBreve } = useMemo(() => {
    const lista = data ?? []
    return {
      jaVencidas: lista.filter((c) => (c.diasParaVencer ?? 0) < 0),
      vencendoEmBreve: lista.filter((c) => (c.diasParaVencer ?? 0) >= 0),
    }
  }, [data])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vencimentos</h1>
          <p className="text-sm text-muted-foreground">
            Certificações vencidas e próximas do vencimento
          </p>
        </div>
      </div>

      <div className="max-w-xs space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm">
        <Label htmlFor="dias">Verificar próximos X dias</Label>
        <Input
          id="dias"
          type="number"
          onChange={(e) => {
            const valor = Number(e.target.value)
            if (valor < 1 || valor > 365) return
            setDiasInput(valor)
          }}
          value={diasInput}
        />
        {erroDias && <p className="text-sm text-destructive">{erroDias}</p>}
      </div>

      {isLoading && !erroDias && (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {isError && !isLoading && !erroDias && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">
            Não foi possível carregar os vencimentos.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !isError && !erroDias && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              Já vencidas ({jaVencidas.length})
            </h2>
            {jaVencidas.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma certificação vencida.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {jaVencidas.map((cert) => (
                  <CertificacaoCard key={cert.id} certificacao={cert} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              Vencendo em breve ({vencendoEmBreve.length})
            </h2>
            {vencendoEmBreve.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma certificação vencendo nos próximos {diasQuery} dias.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {vencendoEmBreve.map((cert) => (
                  <CertificacaoCard key={cert.id} certificacao={cert} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
