import { useCallback, useRef, useState, type ChangeEvent, type DragEvent } from 'react'

import { ConfirmModal } from '@/components/ConfirmModal'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Label } from '@/components/ui/label'
import { useUploadAnexo } from '@/hooks/useAnexoMutations'
import { cn } from '@/lib/utils'

const EXTENSOES_VALIDAS = ['.pdf', '.png', '.jpg', '.jpeg']

function obterExtensao(nomeArquivo: string): string {
  const indice = nomeArquivo.lastIndexOf('.')
  if (indice === -1) return ''
  return nomeArquivo.slice(indice).toLowerCase()
}

function extensaoValida(extensao: string): boolean {
  return EXTENSOES_VALIDAS.includes(extensao)
}

// Modo "controlado": usado no formulário de criação (sem ID ainda)
type AnexoUploadLocalProps = {
  modo: 'local'
  onArquivoSelecionado: (arquivo: File | null) => void
  arquivoAtual?: File | null
}

// Modo "remoto": usado na página de detalhe (já tem ID, faz upload direto)
type AnexoUploadRemotoProps = {
  modo: 'remoto'
  certificacaoId: string
  possuiAnexo: boolean
}

type AnexoUploadProps = AnexoUploadLocalProps | AnexoUploadRemotoProps

export function AnexoUpload(props: AnexoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [arrastando, setArrastando] = useState(false)
  const [arquivoPendente, setArquivoPendente] = useState<File | null>(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [nomeArquivoLocal, setNomeArquivoLocal] = useState<string | null>(null)

  const uploadMutation = useUploadAnexo()

  const limparInput = useCallback(() => {
    if (inputRef.current) inputRef.current.value = ''
    setArquivoPendente(null)
  }, [])

  const executarUpload = useCallback(
    (arquivo: File) => {
      if (props.modo !== 'remoto') return
      uploadMutation.mutate(
        { id: props.certificacaoId, arquivo },
        {
          onSettled: () => {
            limparInput()
            setModalAberto(false)
          },
        }
      )
    },
    [props, uploadMutation, limparInput]
  )

  const processarArquivo = useCallback(
    (arquivo: File) => {
      setErro(null)
      const extensao = obterExtensao(arquivo.name)

      if (!extensaoValida(extensao)) {
        setErro('Formato inválido. Use PDF, PNG ou JPG.')
        limparInput()
        return
      }

      if (props.modo === 'local') {
        props.onArquivoSelecionado(arquivo)
        setNomeArquivoLocal(arquivo.name)
        return
      }

      if (props.possuiAnexo) {
        setArquivoPendente(arquivo)
        setModalAberto(true)
        return
      }

      executarUpload(arquivo)
    },
    [props, executarUpload, limparInput]
  )

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const arquivo = event.target.files?.[0]
    if (arquivo) processarArquivo(arquivo)
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setArrastando(true)
  }

  const handleDragLeave = () => setArrastando(false)

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setArrastando(false)
    const arquivo = e.dataTransfer.files?.[0]
    if (arquivo) processarArquivo(arquivo)
  }

  const handleConfirmarSubstituicao = () => {
    if (arquivoPendente) executarUpload(arquivoPendente)
  }

  const handleCancelarSubstituicao = () => {
    setModalAberto(false)
    limparInput()
  }

  const desabilitado = props.modo === 'remoto' && uploadMutation.isPending

  const arquivoSelecionado =
    props.modo === 'local' ? props.arquivoAtual?.name ?? nomeArquivoLocal : null

  return (
    <div className="space-y-2">
      <Label>Certificado digital (PDF, PNG ou JPG)</Label>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !desabilitado && inputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors',
          'cursor-pointer text-sm text-muted-foreground',
          arrastando
            ? 'border-primary bg-primary/5 text-primary'
            : 'border-border hover:border-primary/50 hover:bg-muted/40',
          desabilitado && 'pointer-events-none opacity-50'
        )}
      >
        {desabilitado ? (
          <div className="flex items-center gap-2">
            <LoadingSpinner size="sm" />
            Enviando arquivo...
          </div>
        ) : arquivoSelecionado ? (
          <>
            <span className="text-foreground font-medium">📎 {arquivoSelecionado}</span>
            <span className="text-xs">Clique ou arraste para substituir</span>
          </>
        ) : (
          <>
            <span className="text-2xl">📂</span>
            <span>
              Arraste o arquivo aqui ou{' '}
              <span className="text-primary font-medium underline-offset-4 hover:underline">
                clique para selecionar
              </span>
            </span>
            <span className="text-xs">PDF, PNG ou JPG</span>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        disabled={desabilitado}
        onChange={handleFileChange}
        className="hidden"
      />

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      {props.modo === 'remoto' && (
        <ConfirmModal
          open={modalAberto}
          onOpenChange={(open) => {
            if (!open) handleCancelarSubstituicao()
            else setModalAberto(true)
          }}
          title="Substituir certificado"
          description="Já existe um certificado vinculado. Deseja substituí-lo?"
          onConfirm={handleConfirmarSubstituicao}
          isLoading={uploadMutation.isPending}
          confirmLabel="Substituir"
          confirmVariant="default"
        />
      )}
    </div>
  )
}