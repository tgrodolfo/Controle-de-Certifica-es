import { Route, Routes } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import CriarPage from '@/pages/CriarPage'
import DetalhePage from '@/pages/DetalhePage'
import EditarPage from '@/pages/EditarPage'
import ListagemPage from '@/pages/ListagemPage'
import VencimentosPage from '@/pages/VencimentosPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<ListagemPage />} />
        <Route path="/certificacoes/nova" element={<CriarPage />} />
        <Route path="/certificacoes/vencimentos" element={<VencimentosPage />} />
        <Route path="/certificacoes/:id" element={<DetalhePage />} />
        <Route path="/certificacoes/:id/editar" element={<EditarPage />} />
      </Route>
    </Routes>
  )
}
