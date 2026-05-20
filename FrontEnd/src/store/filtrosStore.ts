import { create } from 'zustand'

import type { StatusValidade } from '@/types/certificacao'

interface FiltrosState {
  colaborador: string
  instituicao: string
  status: StatusValidade | ''
  setColaborador: (valor: string) => void
  setInstituicao: (valor: string) => void
  setStatus: (valor: StatusValidade | '') => void
  resetFiltros: () => void
}

const estadoInicial = {
  colaborador: '',
  instituicao: '',
  status: '' as const,
}

export const useFiltrosStore = create<FiltrosState>((set) => ({
  ...estadoInicial,
  setColaborador: (colaborador) => set({ colaborador }),
  setInstituicao: (instituicao) => set({ instituicao }),
  setStatus: (status) => set({ status }),
  resetFiltros: () => set(estadoInicial),
}))
