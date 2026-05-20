# TASKS — Controle de Certificações (Frontend React)

> **Referência:** @docs/PRD-FRONTEND.md · @docs/PRD.md
> **Versão:** 1.0
> **Princípios:** YAGNI · KISS · DRY
> **Status geral:** 🟢 Concluído (Sprints 1–6)

---

## Como usar no Cursor

### Executar uma task específica:
```
Execute a Task [X.Y] de @docs/TASKS-FRONTEND.md.
Antes de iniciar, leia as seções referenciadas em @docs/PRD-FRONTEND.md.
Siga estritamente as Cursor Rules do projeto.
Não implemente nada além do que está descrito na task.
Ao concluir cada subtask, marque [x] no @docs/TASKS-FRONTEND.md.
```

### Executar múltiplas tasks em sequência:
```
Execute as Tasks [X.Y], [X.Z] e [X.W] de @docs/TASKS-FRONTEND.md em ordem.
Conclua e confirme cada task antes de iniciar a próxima.
Marque [x] ao concluir cada subtask e cada task.
```

### Executar uma sprint completa:
```
Execute a Sprint [N] de @docs/TASKS-FRONTEND.md.
Siga a ordem das tasks. Conclua cada task antes de iniciar a próxima.
Marque [x] ao concluir subtasks, tasks e a sprint ao final.
```

---

## Visão Geral das Sprints

| Sprint | Objetivo | Status |
|--------|----------|--------|
| Sprint 1 | Fundação: projeto, dependências, configuração e infraestrutura de código | 🟢 Concluída |
| Sprint 2 | Tipos, serviços e hooks de dados | 🟢 Concluída |
| Sprint 3 | Componentes reutilizáveis de UI | 🟢 Concluída |
| Sprint 4 | Pages: listagem, criação e edição | 🟢 Concluída |
| Sprint 5 | Pages: detalhe, anexos e vencimentos | 🟢 Concluída |
| Sprint 6 | Qualidade: casos de borda, CORS e ajustes finais | 🟢 Concluída |

---

## Sprint 1 — Fundação: Projeto, Dependências e Infraestrutura

**Objetivo:** Ao final desta sprint, o projeto React + Vite + TypeScript está criado, todas as dependências instaladas, o Axios configurado com interceptor global, o TanStack Query inicializado, o React Router com rotas definidas e o `.env` com a variável `VITE_API_BASE_URL` configurada.
**Dependências:** API backend rodando (TASKS.md do backend concluído)
**Status:** 🟢 Concluída

---

### Task 1.1 — Criar o projeto React + Vite + TypeScript e instalar dependências

<task>
- **Contexto:** Ponto de partida de todo o frontend. Cria o projeto com Vite, instala e configura todas as bibliotecas listadas na stack do PRD e garante que o projeto compila sem erros antes de qualquer código de negócio.
- **Referência PRD:** Ver seção 2 (Stack Tecnológica) e seção 8.1 (Estrutura de Pastas) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `package.json` — dependências do projeto (gerado pelo Vite, complementado)
  - `vite.config.ts` — configuração do Vite
  - `tsconfig.json` — configuração TypeScript
  - `tailwind.config.ts` — configuração do Tailwind CSS
  - `postcss.config.js` — configuração do PostCSS (exigido pelo Tailwind)
  - `.env` — variável `VITE_API_BASE_URL`
  - `.env.example` — placeholder para commits
  - `.gitignore` — incluir `.env`, `node_modules/`, `dist/`

**Subtasks:**
- [x] 1.1.1 — Executar `npm create vite@latest . -- --template react-ts` na pasta do projeto frontend. Confirmar que `src/main.tsx` e `src/App.tsx` foram gerados.
- [x] 1.1.2 — Instalar dependências de produção: `npm install react-router-dom@6 axios@1 react-hook-form@7 zod@3 @hookform/resolvers zustand@4 @tanstack/react-query@5 react-hot-toast@2`.
- [x] 1.1.3 — Instalar dependências de desenvolvimento: `npm install -D tailwindcss@3 postcss autoprefixer`. Executar `npx tailwindcss init -p` para gerar `tailwind.config.ts` e `postcss.config.js`.
- [x] 1.1.4 — Instalar shadcn/ui: executar `npx shadcn-ui@latest init` e responder as perguntas de configuração (estilo: Default, base color: Slate, CSS variables: yes). Confirmar que `src/components/ui/` e `src/lib/utils.ts` foram gerados.
- [x] 1.1.5 — Instalar componentes shadcn/ui necessários: `npx shadcn-ui@latest add button input label select badge dialog card`. Confirmar que os arquivos existem em `src/components/ui/`.
- [x] 1.1.6 — Configurar `tailwind.config.ts`: adicionar `"./src/**/*.{ts,tsx}"` ao array `content`. Garantir que as classes do Tailwind são detectadas nos arquivos `src/`.
- [x] 1.1.7 — Criar `.env` com `VITE_API_BASE_URL=http://localhost:5004`. Criar `.env.example` com `VITE_API_BASE_URL=http://localhost:PORT`. Adicionar `.env` (mas não `.env.example`) ao `.gitignore`.
- [x] 1.1.8 — Limpar o conteúdo padrão gerado pelo Vite: remover estilos de `src/App.css` e simplificar `src/App.tsx` para retornar apenas `<div>App</div>`. Manter `src/index.css` com as diretivas do Tailwind (`@tailwind base; @tailwind components; @tailwind utilities;`).
- [x] 1.1.9 — Tratamento de erro: executar `npm run build` e corrigir quaisquer erros de TypeScript antes de prosseguir.

**Critérios de Aceite:**
- [x] Dado que o projeto foi criado, quando `npm run dev` é executado, então a aplicação abre em `http://localhost:5173` sem erros no console.
- [x] Dado que `npm run build` é executado, quando a compilação conclui, então nenhum erro de TypeScript ou Vite é gerado.
- [x] Dado que `.env` está no `.gitignore`, quando `git status` é executado, então `.env` não aparece como arquivo rastreado.
- [x] Dado que shadcn/ui foi instalado, quando `src/components/ui/button.tsx` é inspecionado, então o arquivo existe e contém o componente `Button`.
</task>

- [x] **Task 1.1 concluída**

---

### Task 1.2 — Configurar Axios com interceptor global de erro

<task>
- **Contexto:** Cria a instância Axios centralizada com a `baseURL` lida do `.env` e o interceptor que captura todos os erros de resposta da API, normaliza a mensagem e exibe toast vermelho. Esta é a única instância Axios do projeto — todos os serviços a importam.
- **Referência PRD:** Ver ADR-FE-03, RNF-FE-03 e seção 8.3 (Error Paths) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/lib/axios.ts` — instância Axios com baseURL e interceptor de erro

**Subtasks:**
- [x] 1.2.1 — Criar `src/lib/axios.ts`. Importar `axios` e `toast` de `react-hot-toast`. Criar a instância com `axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })`.
- [x] 1.2.2 — Adicionar interceptor de resposta (`axiosInstance.interceptors.response.use`). No handler de sucesso, retornar a resposta sem alteração.
- [x] 1.2.3 — No handler de erro do interceptor, implementar o mapeamento de status: `400` → exibir `error.response.data.error` via `toast.error`; `404` → exibir `error.response.data.error` via `toast.error`; `415` → exibir `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."` via `toast.error`; `500` → exibir `"Erro interno. Tente novamente."` via `toast.error`.
- [x] 1.2.4 — Adicionar tratamento para erro de rede (sem `error.response`, ex: API indisponível): exibir `"Erro de conexão. Verifique se a API está rodando."` via `toast.error`.
- [x] 1.2.5 — Adicionar `console.error(error)` em todos os branches do interceptor para log em desenvolvimento.
- [x] 1.2.6 — Re-lançar o erro após exibir o toast (`return Promise.reject(error)`) para que o `onError` do `useMutation` e os `catch` locais ainda possam reagir quando necessário.
- [x] 1.2.7 — Exportar a instância como `export default axiosInstance`.

**Critérios de Aceite:**
- [x] Dado que a API retorna `400` com body `{ "error": "A data de emissão não pode ser posterior à data de validade." }`, quando o interceptor captura, então um toast vermelho exibe essa mensagem exata.
- [x] Dado que a API retorna `404`, quando o interceptor captura, então o toast exibe a mensagem do campo `error` do body da API.
- [x] Dado que a API retorna `415`, quando o interceptor captura, então o toast exibe `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."` independente do body da API.
- [x] Dado que a API está indisponível (erro de rede), quando o interceptor captura, então o toast exibe `"Erro de conexão. Verifique se a API está rodando."`.
- [x] Dado que o interceptor exibe o toast, quando o erro é re-lançado, então `Promise.reject(error)` é retornado e o chamador ainda pode capturá-lo.
</task>

- [x] **Task 1.2 concluída**

---

### Task 1.3 — Configurar TanStack Query, React Router e entry point

<task>
- **Contexto:** Configura os providers globais da aplicação (`QueryClientProvider`, `Toaster`) e o roteamento React Router com todas as rotas declaradas na ordem correta — rotas estáticas antes das rotas com parâmetro `/:id`.
- **Referência PRD:** Ver ADR-FE-02, seção 8.2 (Rotas da SPA) e nota de ordem de rotas em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/lib/queryClient.ts` — instância do QueryClient
  - `src/App.tsx` — roteamento com React Router DOM
  - `src/main.tsx` — entry point com providers globais

**Subtasks:**
- [x] 1.3.1 — Criar `src/lib/queryClient.ts`: instanciar `new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } })`. Exportar como `export const queryClient`.
- [x] 1.3.2 — Atualizar `src/main.tsx`: importar `QueryClientProvider`, `queryClient`, `BrowserRouter` de `react-router-dom`, `Toaster` de `react-hot-toast`. Envolver `<App />` com `<QueryClientProvider client={queryClient}><BrowserRouter><App /></BrowserRouter></QueryClientProvider>`. Adicionar `<Toaster position="top-right" />` dentro do `BrowserRouter`, fora das rotas.
- [x] 1.3.3 — Criar `src/App.tsx` com `<Routes>` do React Router. Declarar as rotas na seguinte ordem obrigatória (estáticas antes de `:id`): (1) `path="/"` → `<ListagemPage />`; (2) `path="/certificacoes/nova"` → `<CriarPage />`; (3) `path="/certificacoes/vencimentos"` → `<VencimentosPage />`; (4) `path="/certificacoes/:id"` → `<DetalhePage />`; (5) `path="/certificacoes/:id/editar"` → `<EditarPage />`.
- [x] 1.3.4 — Criar arquivos placeholder para cada page em `src/pages/`: `ListagemPage.tsx`, `CriarPage.tsx`, `EditarPage.tsx`, `DetalhePage.tsx`, `VencimentosPage.tsx`. Cada arquivo exporta um componente funcional com um `<div>` contendo o nome da página (ex: `<div>ListagemPage</div>`). Isso permite compilar sem erros enquanto as pages são implementadas nas sprints seguintes.
- [x] 1.3.5 — Verificar que `npm run dev` abre sem erros e que navegar para `/certificacoes/nova` exibe "CriarPage" (e não o conteúdo de "DetalhePage"), confirmando que a ordem das rotas está correta.

**Critérios de Aceite:**
- [x] Dado que a aplicação está rodando, quando acesso `http://localhost:5173/certificacoes/nova`, então o texto "CriarPage" é exibido (e não "DetalhePage").
- [x] Dado que a aplicação está rodando, quando acesso `http://localhost:5173/certificacoes/vencimentos`, então o texto "VencimentosPage" é exibido (e não "DetalhePage").
- [x] Dado que `npm run build` é executado com os placeholders das pages, quando a compilação conclui, então nenhum erro de TypeScript é gerado.
- [x] Dado que a aplicação monta, quando inspecionado no React DevTools, então `QueryClientProvider` e `BrowserRouter` aparecem na árvore de providers.
</task>

- [x] **Task 1.3 concluída**

---

- [x] ## ✅ Sprint 1 concluída

---

## Sprint 2 — Tipos, Serviços e Hooks de Dados

**Objetivo:** Ao final desta sprint, todos os tipos TypeScript da API estão definidos, as funções de serviço (Axios) estão implementadas, e os hooks TanStack Query estão prontos para serem consumidos pelas pages — tudo compilando sem erros.
**Dependências:** Sprint 1 concluída
**Status:** 🟢 Concluída

---

### Task 2.1 — Criar os tipos TypeScript derivados do PRD Backend

<task>
- **Contexto:** Define os contratos de dados TypeScript que espelham os DTOs e enums da API. São a fonte da verdade de tipagem para serviços, hooks e componentes — evitam erros silenciosos ao consumir a API.
- **Referência PRD:** Ver seção 7.1 (Tipos TypeScript) em @docs/PRD-FRONTEND.md e seções 4/5 do @docs/PRD.md (DTOs backend)
- **Arquivos a criar:**
  - `src/types/certificacao.ts` — todos os tipos conforme seção 7.1 do PRD Frontend

**Subtasks:**
- [x] 2.1.1 — Criar `src/types/certificacao.ts`. Definir `export type StatusValidade = 'Vigente' | 'VencendoEmBreve' | 'Vencida'`.
- [x] 2.1.2 — Definir `export interface CertificacaoResponse` com todos os campos: `id: string`, `nome: string`, `instituicao: string`, `colaboradorNome: string`, `colaboradorEmail: string`, `dataEmissao: string`, `dataValidade: string | null`, `caminhoAnexo: string | null`, `statusValidade: StatusValidade`, `diasParaVencer: number | null`, `ativo: boolean`, `criadoEm: string`, `atualizadoEm: string`.
- [x] 2.1.3 — Definir `export interface CriarCertificacaoRequest` com: `nome: string`, `instituicao: string`, `colaboradorNome: string`, `colaboradorEmail: string`, `dataEmissao: string`, `dataValidade: string | null`.
- [x] 2.1.4 — Definir `export type AtualizarCertificacaoRequest = CriarCertificacaoRequest`.
- [x] 2.1.5 — Definir `export interface FiltroCertificacaoRequest` com todos os campos opcionais: `colaborador?: string`, `instituicao?: string`, `status?: StatusValidade`.
- [x] 2.1.6 — Definir `export interface ApiError { error: string }` e `export interface ApiSuccess<T> { data: T }`.
- [x] 2.1.7 — Verificar que `npm run build` compila sem erros após criar os tipos.

**Critérios de Aceite:**
- [x] Dado os tipos criados, quando `npm run build` é executado, então compila sem erros de TypeScript.
- [x] Dado `StatusValidade`, quando um valor diferente de `'Vigente'`, `'VencendoEmBreve'` ou `'Vencida'` é atribuído, então TypeScript emite erro de compilação.
- [x] Dado `CertificacaoResponse`, quando `dataValidade` ou `diasParaVencer` é `null`, então o TypeScript aceita sem erro (campos nullable corretamente tipados).
</task>

- [x] **Task 2.1 concluída**

---

### Task 2.2 — Criar o serviço de certificações (`certificacoes.service.ts`)

<task>
- **Contexto:** Encapsula todas as chamadas Axios para os endpoints de certificações. Funções puras que recebem parâmetros e retornam dados tipados — sem lógica de estado ou cache (isso é responsabilidade dos hooks TanStack Query).
- **Referência PRD:** Ver seção 9 (Mapeamento de Chamadas — certificacoes.service.ts) e RNF-FE-05 em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/services/certificacoes.service.ts`

**Subtasks:**
- [x] 2.2.1 — Criar `src/services/certificacoes.service.ts`. Importar `axiosInstance` de `src/lib/axios.ts` e os tipos de `src/types/certificacao.ts`.
- [x] 2.2.2 — Implementar `listarCertificacoes(filtros?: FiltroCertificacaoRequest): Promise<CertificacaoResponse[]>`. Chamar `axiosInstance.get('/certificacoes', { params: filtros })`. Retornar `response.data` tipado como `CertificacaoResponse[]`. Remover chaves com valor `undefined` dos params antes de enviar (Axios faz isso automaticamente, mas verificar).
- [x] 2.2.3 — Implementar `obterCertificacao(id: string): Promise<CertificacaoResponse>`. Chamar `axiosInstance.get(\`/certificacoes/${id}\`)`. Retornar `response.data`.
- [x] 2.2.4 — Implementar `criarCertificacao(data: CriarCertificacaoRequest): Promise<CertificacaoResponse>`. Chamar `axiosInstance.post('/certificacoes', data)`. Retornar `response.data`.
- [x] 2.2.5 — Implementar `atualizarCertificacao(id: string, data: AtualizarCertificacaoRequest): Promise<CertificacaoResponse>`. Chamar `axiosInstance.put(\`/certificacoes/${id}\`, data)`. Retornar `response.data`.
- [x] 2.2.6 — Implementar `removerCertificacao(id: string): Promise<void>`. Chamar `axiosInstance.delete(\`/certificacoes/${id}\`)`. Não retornar dados (204).
- [x] 2.2.7 — Implementar `listarVencimentos(dias: number): Promise<CertificacaoResponse[]>`. Chamar `axiosInstance.get('/certificacoes/vencendo', { params: { dias } })`. Retornar `response.data`.

**Critérios de Aceite:**
- [x] Dado que `listarCertificacoes({ colaborador: 'João', status: 'Vencida' })` é chamado, quando a requisição é enviada, então a URL contém `?colaborador=João&status=Vencida`.
- [x] Dado que `listarCertificacoes({})` é chamado sem filtros, quando a requisição é enviada, então nenhum query param vazio é incluído na URL.
- [x] Dado que `removerCertificacao(id)` retorna `204`, quando chamado, então a função resolve como `void` sem erro.
- [x] Dado que `npm run build` é executado, quando os serviços existem, então compila sem erros de tipo.
</task>

- [x] **Task 2.2 concluída**

---

### Task 2.3 — Criar o serviço de anexos (`anexos.service.ts`)

<task>
- **Contexto:** Encapsula as chamadas de upload, download e remoção de anexo. O download usa `responseType: 'blob'` para receber o arquivo em memória e disparar o download via `anchor.click()` programático — conforme ADR-FE-06.
- **Referência PRD:** Ver seção 9 (anexos.service.ts), ADR-FE-05, ADR-FE-06 e seção 8.3 (Fluxo: Download) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/services/anexos.service.ts`

**Subtasks:**
- [x] 2.3.1 — Criar `src/services/anexos.service.ts`. Importar `axiosInstance` e os tipos necessários.
- [x] 2.3.2 — Implementar `uploadAnexo(id: string, arquivo: File): Promise<CertificacaoResponse>`. Criar `FormData`, adicionar o arquivo com `formData.append('arquivo', arquivo)`. Chamar `axiosInstance.post(\`/certificacoes/${id}/anexo\`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })`. Retornar `response.data`.
- [x] 2.3.3 — Implementar `downloadAnexo(id: string): Promise<void>`. Chamar `axiosInstance.get(\`/certificacoes/${id}/anexo\`, { responseType: 'blob' })`. Após receber o blob: (a) criar `URL.createObjectURL(blob)`; (b) criar elemento `<a>` programático; (c) setar `anchor.href` e `anchor.download` (nome pode ser `certificado`); (d) chamar `anchor.click()`; (e) chamar `URL.revokeObjectURL(url)` imediatamente após para liberar memória. Não retornar dados.
- [x] 2.3.4 — Implementar `removerAnexo(id: string): Promise<void>`. Chamar `axiosInstance.delete(\`/certificacoes/${id}/anexo\`)`. Não retornar dados.
- [x] 2.3.5 — Verificar que `npm run build` compila sem erros.

**Critérios de Aceite:**
- [x] Dado `uploadAnexo(id, arquivo)` chamado, quando a requisição é enviada, então o `Content-Type` é `multipart/form-data` e o body contém o arquivo no campo `arquivo`.
- [x] Dado `downloadAnexo(id)` chamado com sucesso, quando executado, então `URL.revokeObjectURL` é chamado após o download para evitar memory leak.
- [x] Dado que `npm run build` é executado, quando o serviço de anexos existe, então compila sem erros de tipo.
</task>

- [x] **Task 2.3 concluída**

---

### Task 2.4 — Criar os hooks TanStack Query

<task>
- **Contexto:** Encapsula `useQuery` e `useMutation` do TanStack Query em hooks customizados reutilizáveis. As pages consomem apenas os hooks — nunca chamam os serviços diretamente. A invalidação de queries após mutações garante que a listagem e o detalhe são atualizados automaticamente.
- **Referência PRD:** Ver ADR-FE-02, seção 9 (Query Keys) e seção 8.3 (Fluxos com invalidateQueries) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/hooks/useCertificacoes.ts`
  - `src/hooks/useCertificacao.ts`
  - `src/hooks/useCertificacaoMutations.ts`
  - `src/hooks/useAnexoMutations.ts`
  - `src/hooks/useVencimentos.ts`

**Subtasks:**
- [x] 2.4.1 — Criar `src/hooks/useCertificacoes.ts`. Exportar `useCertificacoes(filtros?: FiltroCertificacaoRequest)` que usa `useQuery({ queryKey: ['certificacoes', filtros], queryFn: () => listarCertificacoes(filtros) })`. Retornar o resultado completo do `useQuery` (incluindo `data`, `isLoading`, `isError`).
- [x] 2.4.2 — Criar `src/hooks/useCertificacao.ts`. Exportar `useCertificacao(id: string)` que usa `useQuery({ queryKey: ['certificacao', id], queryFn: () => obterCertificacao(id), enabled: !!id })`. Retornar resultado completo.
- [x] 2.4.3 — Criar `src/hooks/useCertificacaoMutations.ts`. Exportar `useCriarCertificacao()` com `useMutation({ mutationFn: criarCertificacao, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['certificacoes'] }); toast.success('Certificação criada com sucesso!'); } })`.
- [x] 2.4.4 — No mesmo arquivo, exportar `useAtualizarCertificacao()` com `useMutation({ mutationFn: ({ id, data }) => atualizarCertificacao(id, data), onSuccess: (_, { id }) => { queryClient.invalidateQueries({ queryKey: ['certificacoes'] }); queryClient.invalidateQueries({ queryKey: ['certificacao', id] }); toast.success('Certificação atualizada com sucesso!'); } })`.
- [x] 2.4.5 — No mesmo arquivo, exportar `useRemoverCertificacao()` com `useMutation({ mutationFn: removerCertificacao, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['certificacoes'] }); toast.success('Certificação removida com sucesso!'); } })`.
- [x] 2.4.6 — Criar `src/hooks/useAnexoMutations.ts`. Exportar `useUploadAnexo()` com `useMutation({ mutationFn: ({ id, arquivo }) => uploadAnexo(id, arquivo), onSuccess: (_, { id }) => { queryClient.invalidateQueries({ queryKey: ['certificacao', id] }); toast.success('Certificado enviado com sucesso!'); } })`.
- [x] 2.4.7 — No mesmo arquivo, exportar `useDownloadAnexo()` com `useMutation({ mutationFn: downloadAnexo })`. Sem toast de sucesso (o download inicia automaticamente). O interceptor Axios cuida do toast de erro.
- [x] 2.4.8 — No mesmo arquivo, exportar `useRemoverAnexo()` com `useMutation({ mutationFn: removerAnexo, onSuccess: (_, id) => { queryClient.invalidateQueries({ queryKey: ['certificacao', id] }); toast.success('Anexo removido com sucesso!'); } })`.
- [x] 2.4.9 — Criar `src/hooks/useVencimentos.ts`. Exportar `useVencimentos(dias: number)` com `useQuery({ queryKey: ['vencimentos', dias], queryFn: () => listarVencimentos(dias), enabled: dias >= 1 })`. O `enabled: dias >= 1` evita disparar a query com valor inválido.
- [x] 2.4.10 — Verificar que `npm run build` compila sem erros após criar todos os hooks.

**Critérios de Aceite:**
- [x] Dado `useCertificacoes` com `filtros` mudando, quando os filtros são atualizados, então o `queryKey` muda e TanStack Query refaz a requisição com os novos filtros.
- [x] Dado `useCriarCertificacao` com `onSuccess`, quando a mutação conclui, então `['certificacoes']` é invalidado e um toast verde é exibido.
- [x] Dado `useVencimentos(0)`, quando `dias` é menor que 1, então `enabled: false` impede que a query seja disparada.
- [x] Dado `npm run build` executado com todos os hooks, quando compila, então nenhum erro de TypeScript é gerado.
</task>

- [x] **Task 2.4 concluída**

---

### Task 2.5 — Criar a store Zustand para filtros e helpers utilitários

<task>
- **Contexto:** A store Zustand persiste os filtros ativos da listagem entre navegações (ex: o usuário vai para o detalhe e volta sem perder os filtros). Os helpers utilitários centralizam formatações reutilizáveis como datas e mapeamento de status para cor.
- **Referência PRD:** Ver ADR-FE-04 e seção 6 (RN-FE-06 — cores do badge) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/store/filtrosStore.ts` — Zustand store com filtros
  - `src/lib/utils.ts` — helpers de formatação (complementar ao gerado pelo shadcn/ui)

**Subtasks:**
- [x] 2.5.1 — Criar `src/store/filtrosStore.ts`. Definir o tipo `FiltrosState` com: `colaborador: string`, `instituicao: string`, `status: StatusValidade | ''`, e as ações `setColaborador`, `setInstituicao`, `setStatus`, `resetFiltros`. Implementar com `create<FiltrosState>()(set => ({ ... }))`.
- [x] 2.5.2 — Complementar `src/lib/utils.ts` (gerado pelo shadcn/ui) adicionando: função `formatarData(dateStr: string | null): string` que formata `YYYY-MM-DD` para `DD/MM/YYYY` e retorna `"—"` se null; função `statusParaCor(status: StatusValidade): string` que retorna as classes Tailwind conforme RN-FE-06: `Vigente` → `"bg-green-100 text-green-800"`, `VencendoEmBreve` → `"bg-yellow-100 text-yellow-800"`, `Vencida` → `"bg-red-100 text-red-800"`.
- [x] 2.5.3 — Adicionar função `statusParaLabel(status: StatusValidade): string` em `utils.ts`: `Vigente` → `"Vigente"`, `VencendoEmBreve` → `"Vencendo em breve"`, `Vencida` → `"Vencida"`.
- [x] 2.5.4 — Verificar que `npm run build` compila sem erros.

**Critérios de Aceite:**
- [x] Dado `statusParaCor('Vigente')`, quando chamado, então retorna `"bg-green-100 text-green-800"`.
- [x] Dado `statusParaCor('VencendoEmBreve')`, quando chamado, então retorna `"bg-yellow-100 text-yellow-800"`.
- [x] Dado `formatarData(null)`, quando chamado, então retorna `"—"`.
- [x] Dado `formatarData('2025-12-31')`, quando chamado, então retorna `"31/12/2025"`.
- [x] Dado `npm run build` executado, quando compila, então nenhum erro de TypeScript é gerado.
</task>

- [x] **Task 2.5 concluída**

---

- [x] ## ✅ Sprint 2 concluída

---

## Sprint 3 — Componentes Reutilizáveis de UI

**Objetivo:** Ao final desta sprint, todos os componentes reutilizáveis estão implementados e funcionais isoladamente — badge de status, card de certificação, formulário reutilizável, input de upload, modal de confirmação e spinner de loading.
**Dependências:** Sprint 2 concluída
**Status:** 🟢 Concluída

---

### Task 3.1 — Criar `CertificacaoBadge` e `LoadingSpinner`

<task>
- **Contexto:** Componentes atômicos reutilizados em várias pages. O badge exibe o status colorido da certificação. O spinner é usado em botões e estados de loading de páginas inteiras.
- **Referência PRD:** Ver RF-FE-03, RF-FE-04, RN-FE-06 e RNF-FE-01 em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/components/CertificacaoBadge.tsx`
  - `src/components/LoadingSpinner.tsx`

**Subtasks:**
- [x] 3.1.1 — Criar `CertificacaoBadge.tsx`. Props: `status: StatusValidade`, `diasParaVencer?: number | null`. Usar `statusParaCor(status)` e `statusParaLabel(status)` de `src/lib/utils.ts`. Renderizar um `<span>` com as classes de cor e o label do status. Se `diasParaVencer !== null && diasParaVencer !== undefined`, renderizar ao lado: `(X dias)` ou `(vencida há X dias)` quando negativo.
- [x] 3.1.2 — Adicionar fallback para `status` desconhecido: se `statusParaCor` não cobrir o valor, retornar badge cinza (`bg-gray-100 text-gray-800`) com o valor bruto. Nunca quebrar a renderização (RN-FE-06).
- [x] 3.1.3 — Criar `LoadingSpinner.tsx`. Props: `size?: 'sm' | 'md' | 'lg'` (padrão: `md`). Renderizar um `<div>` com classes de animação `animate-spin` do Tailwind e bordas coloridas formando um círculo. Sizes: `sm` = 16px, `md` = 24px, `lg` = 40px.

**Critérios de Aceite:**
- [x] Dado `<CertificacaoBadge status="Vigente" />`, quando renderizado, então exibe badge verde com texto "Vigente".
- [x] Dado `<CertificacaoBadge status="Vencida" diasParaVencer={-5} />`, quando renderizado, então exibe badge vermelho com indicação de dias.
- [x] Dado `<CertificacaoBadge status={"Desconhecido" as any} />`, quando renderizado, então exibe badge cinza com o valor bruto sem quebrar.
- [x] Dado `<LoadingSpinner size="sm" />`, quando renderizado, então exibe spinner com 16px sem erros de console.
</task>

- [x] **Task 3.1 concluída**

---

### Task 3.2 — Criar `ConfirmModal`

<task>
- **Contexto:** Modal de confirmação genérico usado antes de remover certificação ou anexo. Recebe props de título, descrição e callbacks de confirmação/cancelamento. Usa o componente `Dialog` do shadcn/ui.
- **Referência PRD:** Ver RF-FE-22 e seção 8.3 (Fluxo: Remover certificação) em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/components/ConfirmModal.tsx`

**Subtasks:**
- [x] 3.2.1 — Criar `ConfirmModal.tsx`. Props: `open: boolean`, `onOpenChange: (open: boolean) => void`, `title: string`, `description: string`, `onConfirm: () => void`, `isLoading?: boolean`, `confirmLabel?: string` (padrão: `"Remover"`), `confirmVariant?: 'destructive' | 'default'` (padrão: `'destructive'`).
- [x] 3.2.2 — Usar `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` do shadcn/ui. Botão "Cancelar" fecha o modal via `onOpenChange(false)`. Botão de confirmação chama `onConfirm()`, exibe `LoadingSpinner` quando `isLoading` é `true` e fica desabilitado.
- [x] 3.2.3 — Garantir que clicar fora do modal ou pressionar Escape fecha o modal (comportamento padrão do `Dialog` shadcn/ui).

**Critérios de Aceite:**
- [x] Dado `<ConfirmModal open={true} title="Remover certificação" description="Esta ação..." onConfirm={fn} onOpenChange={fn} />`, quando renderizado, então o modal exibe o título e a descrição.
- [x] Dado o modal aberto, quando o usuário clica em "Cancelar", então `onOpenChange(false)` é chamado e o modal fecha.
- [x] Dado o modal com `isLoading={true}`, quando renderizado, então o botão de confirmação exibe spinner e está desabilitado.
- [x] Dado o modal aberto, quando o usuário pressiona Escape, então o modal fecha.
</task>

- [x] **Task 3.2 concluída**

---

### Task 3.3 — Criar `AnexoUpload`

<task>
- **Contexto:** Componente de input de arquivo com validação de extensão no frontend antes de qualquer requisição. Exibe erro inline para extensões inválidas. Integra com o modal de confirmação de sobrescrita quando a certificação já possui anexo.
- **Referência PRD:** Ver RF-FE-15, RF-FE-16, RN-FE-03, RN-FE-04, ADR-FE-05 em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/components/AnexoUpload.tsx`

**Subtasks:**
- [x] 3.3.1 — Criar `AnexoUpload.tsx`. Props: `certificacaoId: string`, `possuiAnexo: boolean`. Internamente usar `useUploadAnexo()` e `useRemoverAnexo()` dos hooks.
- [x] 3.3.2 — Renderizar um `<input type="file" accept=".pdf,.png,.jpg">` estilizado. Ao selecionar arquivo, validar extensão com `['.pdf', '.png', '.jpg'].includes(extensao.toLowerCase())`. Se inválida, exibir erro inline `"Formato inválido. Use PDF, PNG ou JPG."` e limpar o input. Nenhuma requisição é disparada.
- [x] 3.3.3 — Se `possuiAnexo === true` e o arquivo selecionado for válido, abrir `ConfirmModal` com aviso de sobrescrita: `"Já existe um certificado vinculado. Deseja substituí-lo?"`. Se confirmado, chamar `useUploadAnexo().mutate({ id: certificacaoId, arquivo })`. Se cancelado, limpar o input.
- [x] 3.3.4 — Se `possuiAnexo === false` e o arquivo for válido, chamar `useUploadAnexo().mutate` diretamente sem modal.
- [x] 3.3.5 — Exibir `LoadingSpinner` ou desabilitar o input durante o upload (`isPending` do `useMutation`).
- [x] 3.3.6 — Tratamento de erro: extensão inválida nunca dispara requisição; erros da API são tratados pelo interceptor Axios.

**Critérios de Aceite:**
- [x] Dado arquivo `.gif` selecionado no input, quando o usuário seleciona, então o erro inline `"Formato inválido. Use PDF, PNG ou JPG."` é exibido e nenhuma requisição é disparada.
- [x] Dado certificação com `possuiAnexo={true}` e arquivo `.pdf` válido selecionado, quando o usuário seleciona, então o `ConfirmModal` de sobrescrita é exibido antes de qualquer upload.
- [x] Dado upload em andamento (`isPending`), quando renderizado, então o input está desabilitado.
</task>

- [x] **Task 3.3 concluída**

---

### Task 3.4 — Criar `CertificacaoForm`

<task>
- **Contexto:** Formulário reutilizável usado tanto na criação quanto na edição. Quando recebe `defaultValues`, preenche os campos (modo edição). Usa React Hook Form + Zod para validação e exibe erros inline por campo.
- **Referência PRD:** Ver RF-FE-07 a RF-FE-12, RN-FE-01, RN-FE-02 em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/components/CertificacaoForm.tsx`

**Subtasks:**
- [x] 3.4.1 — Criar `CertificacaoForm.tsx`. Props: `defaultValues?: CriarCertificacaoRequest`, `onSubmit: (data: CriarCertificacaoRequest) => void`, `isLoading?: boolean`.
- [x] 3.4.2 — Definir o schema Zod para validação dentro do componente (ou em arquivo separado `src/schemas/certificacao.schema.ts`): `nome` required, `instituicao` required, `colaboradorNome` required, `colaboradorEmail` required + format email, `dataEmissao` required, `dataValidade` optional nullable. Adicionar refinamento Zod para RN-FE-01: `.refine((data) => !data.dataValidade || data.dataEmissao <= data.dataValidade, { message: "A data de emissão não pode ser posterior à data de validade.", path: ["dataValidade"] })`.
- [x] 3.4.3 — Usar `useForm<CriarCertificacaoRequest>({ resolver: zodResolver(schema), defaultValues })` do React Hook Form. Usar `register`, `handleSubmit`, `formState: { errors, isSubmitting }`.
- [x] 3.4.4 — Renderizar os campos usando componentes `Input` e `Label` do shadcn/ui: campo de texto para `nome`, `instituicao`, `colaboradorNome`, `colaboradorEmail`; campos `date` para `dataEmissao` e `dataValidade`. Exibir mensagem de erro abaixo de cada campo quando `errors[campo]` existe.
- [x] 3.4.5 — Renderizar botão de submit com `Button type="submit"`. Quando `isLoading` é `true`, exibir `LoadingSpinner` dentro do botão e desabilitar (`disabled`). Texto do botão: "Salvar".
- [x] 3.4.6 — Para RN-FE-02: o campo `dataValidade` deve enviar `null` quando vazio, não string vazia. Usar `transform` no schema Zod ou converter no `onSubmit` antes de chamar a prop.

**Critérios de Aceite:**
- [x] Dado formulário sem preenchimento, quando o usuário clica em "Salvar", então erros inline aparecem em todos os campos obrigatórios sem disparar requisição.
- [x] Dado `dataEmissao = "2025-12-01"` e `dataValidade = "2025-06-01"`, quando o usuário clica em "Salvar", então o erro `"A data de emissão não pode ser posterior à data de validade."` aparece inline no campo `dataValidade`.
- [x] Dado `defaultValues` preenchidos, quando o formulário renderiza, então todos os campos aparecem pré-preenchidos com os valores fornecidos.
- [x] Dado `dataValidade` deixado em branco, quando o formulário é submetido, então `data.dataValidade` é `null` (não string vazia).
- [x] Dado `isLoading={true}`, quando renderizado, então o botão "Salvar" exibe spinner e está desabilitado.
</task>

- [x] **Task 3.4 concluída**

---

### Task 3.5 — Criar `CertificacaoCard`

<task>
- **Contexto:** Card de uma certificação na listagem. Exibe os dados resumidos e os links de navegação para detalhe e edição.
- **Referência PRD:** Ver RF-FE-01, RF-FE-03, RF-FE-04 em @docs/PRD-FRONTEND.md
- **Arquivos a criar:**
  - `src/components/CertificacaoCard.tsx`

**Subtasks:**
- [x] 3.5.1 — Criar `CertificacaoCard.tsx`. Props: `certificacao: CertificacaoResponse`.
- [x] 3.5.2 — Renderizar usando `Card`, `CardHeader`, `CardContent` do shadcn/ui. Exibir: `nome` como título, `instituicao`, `colaboradorNome`, `dataValidade` formatada com `formatarData()`, `CertificacaoBadge` com `status` e `diasParaVencer`.
- [x] 3.5.3 — Adicionar links de navegação usando `Link` do React Router: "Ver detalhe" → `/certificacoes/{id}`, "Editar" → `/certificacoes/{id}/editar`.

**Critérios de Aceite:**
- [x] Dado `<CertificacaoCard certificacao={cert} />`, quando renderizado, então nome, instituição, colaborador, data de validade e badge de status são exibidos.
- [x] Dado `dataValidade: null`, quando renderizado no card, então exibe `"—"` no lugar da data.
- [x] Dado o link "Ver detalhe" clicado, quando navegado, então o React Router navega para `/certificacoes/{id}`.
</task>

- [x] **Task 3.5 concluída**

---

- [x] ## ✅ Sprint 3 concluída

---

## Sprint 4 — Pages: Listagem, Criação e Edição

**Objetivo:** Ao final desta sprint, as três pages de listagem com filtros, criação de certificação e edição de certificação estão funcionais e integradas com a API via hooks TanStack Query.
**Dependências:** Sprint 3 concluída
**Status:** 🟢 Concluída

---

### Task 4.1 — Implementar `ListagemPage`

<task>
- **Contexto:** Página principal da aplicação. Exibe a lista de certificações com filtros combinados de colaborador (texto com debounce), instituição (texto com debounce) e status (select sem debounce). Os filtros são persistidos na store Zustand entre navegações.
- **Referência PRD:** Ver RF-FE-01 a RF-FE-06, RN-FE-06 e seção 8.3 (Fluxo: Listar com filtros) em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `src/pages/ListagemPage.tsx` — substituir placeholder pela implementação completa

**Subtasks:**
- [x] 4.1.1 — Importar `useFiltrosStore` (Zustand), `useCertificacoes`, `CertificacaoCard`, `LoadingSpinner`. Ler filtros da store: `colaborador`, `instituicao`, `status`.
- [x] 4.1.2 — Implementar debounce de 300ms para os filtros de texto: criar estado local `colaboradorInput` e `instituicaoInput` inicializados com os valores da store. Usar `useEffect` com `setTimeout` de 300ms para atualizar a store após parar de digitar. Cancelar o timeout com `clearTimeout` no cleanup.
- [x] 4.1.3 — Chamar `useCertificacoes({ colaborador: filtros.colaborador || undefined, instituicao: filtros.instituicao || undefined, status: filtros.status || undefined })`. Passar `undefined` para filtros vazios para não enviar query params desnecessários.
- [x] 4.1.4 — Enquanto `isLoading` for `true`, renderizar skeleton ou `LoadingSpinner` centralizado.
- [x] 4.1.5 — Quando `data` existir e for array vazio, renderizar estado vazio: `"Nenhuma certificação encontrada."` centralizado na tela.
- [x] 4.1.6 — Quando `data` tiver itens, renderizar grid de `CertificacaoCard` para cada certificação.
- [x] 4.1.7 — Renderizar os filtros: dois `<Input>` (colaborador e instituição) e um `<Select>` do shadcn/ui (status com opções: placeholder "Todos os status", "Vigente", "VencendoEmBreve", "Vencida"). Atualizar estado local dos inputs ao digitar; atualizar a store do status ao mudar o select.
- [x] 4.1.8 — Adicionar botão "Nova certificação" que navega para `/certificacoes/nova` via `useNavigate` ou `<Link>`.
- [x] 4.1.9 — Quando `isError` for `true`, renderizar mensagem de erro com botão "Tentar novamente" que chama `refetch()`.

**Critérios de Aceite:**
- [x] Dado que a API retorna 3 certificações, quando a `ListagemPage` monta, então 3 `CertificacaoCard` são exibidos.
- [x] Dado que o usuário digita "João" no filtro de colaborador, quando 300ms passam sem nova digitação, então a API é chamada com `?colaborador=João`.
- [x] Dado que a API retorna array vazio, quando renderizado, então o texto "Nenhuma certificação encontrada." é exibido.
- [x] Dado que `isLoading` é `true`, quando renderizado, então o spinner de loading é exibido.
- [x] Dado que o usuário navega para o detalhe e volta, quando retorna para a listagem, então os filtros anteriores ainda estão preenchidos (persistência via Zustand).
</task>

- [x] **Task 4.1 concluída**

---

### Task 4.2 — Implementar `CriarPage`

<task>
- **Contexto:** Page de criação de certificação. Renderiza o `CertificacaoForm` em modo criação (sem `defaultValues`). Após sucesso, redireciona para a listagem.
- **Referência PRD:** Ver RF-FE-07 a RF-FE-12 e seção 8.3 (Fluxo: Criar certificação) em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `src/pages/CriarPage.tsx` — substituir placeholder pela implementação completa

**Subtasks:**
- [x] 4.2.1 — Importar `useCriarCertificacao`, `CertificacaoForm`, `useNavigate`. Instanciar `useCriarCertificacao()`.
- [x] 4.2.2 — Implementar a função `handleSubmit(data: CriarCertificacaoRequest)`: chamar `mutate(data)`.
- [x] 4.2.3 — No `onSuccess` do hook (já implementado na Task 2.4.3), o toast e o `invalidateQueries` já ocorrem. Adicionar `navigate('/')` no `onSuccess` diretamente no componente — passar `onSuccess` como opção para `mutate(data, { onSuccess: () => navigate('/') })` para manter o redirect no componente e o toast/invalidate no hook.
- [x] 4.2.4 — Renderizar título "Nova Certificação", link/botão "Voltar" para `/`, e o `CertificacaoForm` com `isLoading={isPending}` e `onSubmit={handleSubmit}`.

**Critérios de Aceite:**
- [x] Dado formulário preenchido corretamente, quando "Salvar" é clicado, então a API `POST /certificacoes` é chamada com os dados corretos.
- [x] Dado sucesso na criação, quando a resposta chega, então um toast verde é exibido, a query `['certificacoes']` é invalidada, e o usuário é redirecionado para `/`.
- [x] Dado que `isPending` é `true`, quando renderizado, então o botão "Salvar" exibe spinner e está desabilitado.
- [x] Dado erro `400` da API (ex: data emissão > validade passado pelo body), quando retornado, então o toast vermelho exibe a mensagem da API.
</task>

- [x] **Task 4.2 concluída**

---

### Task 4.3 — Implementar `EditarPage`

<task>
- **Contexto:** Page de edição. Busca os dados atuais da certificação via `useCertificacao(id)` e pré-preenche o `CertificacaoForm`. Após sucesso, redireciona para a página de detalhe.
- **Referência PRD:** Ver RF-FE-10, RF-FE-11 e seção 8.3 em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `src/pages/EditarPage.tsx` — substituir placeholder pela implementação completa

**Subtasks:**
- [x] 4.3.1 — Importar `useParams`, `useNavigate`, `useCertificacao`, `useAtualizarCertificacao`, `CertificacaoForm`. Ler `id` de `useParams()`.
- [x] 4.3.2 — Chamar `useCertificacao(id!)`. Enquanto `isLoading`, exibir `LoadingSpinner`. Se `isError`, exibir mensagem com botão "Voltar".
- [x] 4.3.3 — Quando `data` estiver disponível, construir `defaultValues: CriarCertificacaoRequest` a partir de `data` (mapear `colaboradorNome`, `colaboradorEmail`, etc.). Renderizar `CertificacaoForm` com `defaultValues` preenchidos.
- [x] 4.3.4 — Implementar `handleSubmit(formData)`: chamar `mutate({ id: id!, data: formData }, { onSuccess: () => navigate(\`/certificacoes/${id}\`) })`.
- [x] 4.3.5 — Renderizar título "Editar Certificação", link "Voltar" para `/certificacoes/{id}`.

**Critérios de Aceite:**
- [x] Dado navegação para `/certificacoes/{id}/editar`, quando a page monta, então os campos do formulário aparecem pré-preenchidos com os dados atuais da certificação.
- [x] Dado formulário editado e "Salvar" clicado, quando a API retorna sucesso, então toast verde é exibido e o usuário é redirecionado para `/certificacoes/{id}`.
- [x] Dado `isLoading` da query, quando renderizado, então o spinner é exibido antes do formulário.
</task>

- [x] **Task 4.3 concluída**

---

- [x] ## ✅ Sprint 4 concluída

---

## Sprint 5 — Pages: Detalhe, Anexos e Vencimentos

**Objetivo:** Ao final desta sprint, as pages de detalhe da certificação (com todas as ações de anexo) e de vencimentos estão implementadas e integradas com a API.
**Dependências:** Sprint 4 concluída
**Status:** 🟢 Concluída

---

### Task 5.1 — Implementar `DetalhePage`

<task>
- **Contexto:** Tela que exibe todos os dados de uma certificação e concentra as ações de editar, remover, upload, download e remoção de anexo. Ações de download e remoção de anexo aparecem apenas quando `caminhoAnexo` não é null.
- **Referência PRD:** Ver RF-FE-13, RF-FE-14, RF-FE-17, RF-FE-18, RF-FE-22, RF-FE-23 e seção 8.3 (fluxos de remoção e download) em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `src/pages/DetalhePage.tsx` — substituir placeholder pela implementação completa

**Subtasks:**
- [x] 5.1.1 — Importar `useParams`, `useNavigate`, `useCertificacao`, `useRemoverCertificacao`, `useDownloadAnexo`, `useRemoverAnexo`, `CertificacaoBadge`, `AnexoUpload`, `ConfirmModal`, `LoadingSpinner`, `formatarData`.
- [x] 5.1.2 — Chamar `useCertificacao(id!)`. Enquanto `isLoading`, exibir spinner. Se `isError`, exibir mensagem de erro.
- [x] 5.1.3 — Renderizar todos os campos da certificação: `nome`, `instituicao`, `colaboradorNome`, `colaboradorEmail`, `dataEmissao` (formatada), `dataValidade` (formatada ou "Sem expiração"), `CertificacaoBadge` com `statusValidade` e `diasParaVencer`, `criadoEm` (formatada).
- [x] 5.1.4 — Renderizar seção de anexo: se `caminhoAnexo !== null`, exibir texto "Certificado digital anexado" + botão "Baixar certificado" + botão "Remover anexo". Se `caminhoAnexo === null`, exibir texto "Nenhum certificado digital anexado".
- [x] 5.1.5 — Renderizar sempre o componente `AnexoUpload` com `certificacaoId={id!}` e `possuiAnexo={!!data.caminhoAnexo}` para permitir upload ou substituição.
- [x] 5.1.6 — Implementar botão "Baixar certificado": ao clicar, chamar `useDownloadAnexo().mutate(id!)`. Exibir `LoadingSpinner` enquanto `isPending`.
- [x] 5.1.7 — Implementar botão "Remover anexo": ao clicar, abrir `ConfirmModal` com título `"Remover anexo"` e descrição `"O certificado digital será removido permanentemente."`. Ao confirmar, chamar `useRemoverAnexo().mutate(id!)`.
- [x] 5.1.8 — Implementar botão "Remover certificação": ao clicar, abrir `ConfirmModal` com título `"Remover certificação"` e descrição `"Esta ação também removerá o certificado digital anexado, se houver."`. Ao confirmar, chamar `useRemoverCertificacao().mutate(id!, { onSuccess: () => navigate('/') })`.
- [x] 5.1.9 — Renderizar botão "Editar" que navega para `/certificacoes/{id}/editar`.

**Critérios de Aceite:**
- [x] Dado certificação com `caminhoAnexo: null`, quando a `DetalhePage` renderiza, então os botões "Baixar certificado" e "Remover anexo" NÃO aparecem.
- [x] Dado certificação com `caminhoAnexo` preenchido, quando a `DetalhePage` renderiza, então os botões "Baixar certificado" e "Remover anexo" aparecem.
- [x] Dado botão "Baixar certificado" clicado, quando a API retorna o blob, então o download é iniciado automaticamente sem abrir nova aba.
- [x] Dado botão "Remover certificação" clicado, quando o modal é confirmado e a API retorna `204`, então o toast de sucesso aparece e o usuário é redirecionado para `/`.
- [x] Dado upload bem-sucedido via `AnexoUpload`, quando o `invalidateQueries` é disparado, então a `DetalhePage` re-renderiza exibindo os botões de download e remoção de anexo.
</task>

- [x] **Task 5.1 concluída**

---

### Task 5.2 — Implementar `VencimentosPage`

<task>
- **Contexto:** Painel de vencimentos. Exibe um input numérico para o parâmetro `dias` (padrão 30, mínimo 1). Ao alterar, a lista é recarregada com debounce de 500ms. O resultado é separado em duas seções: "Já vencidas" (DiasParaVencer < 0) e "Vencendo em breve" (DiasParaVencer >= 0).
- **Referência PRD:** Ver RF-FE-19, RF-FE-20, RF-FE-21, RN-FE-05 em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `src/pages/VencimentosPage.tsx` — substituir placeholder pela implementação completa

**Subtasks:**
- [x] 5.2.1 — Criar estado local `diasInput: number` inicializado com `30` e `diasQuery: number` também inicializado com `30`. `diasInput` é o valor controlado do input; `diasQuery` é o valor efetivamente enviado à API (atualizado após debounce).
- [x] 5.2.2 — Implementar validação de `diasInput`: se valor < 1, exibir erro inline `"Informe um número de dias maior que zero."` e não atualizar `diasQuery` (requisição não é disparada).
- [x] 5.2.3 — Implementar debounce de 500ms: `useEffect` que atualiza `diasQuery` 500ms após `diasInput` mudar (apenas se `diasInput >= 1`).
- [x] 5.2.4 — Chamar `useVencimentos(diasQuery)`. Enquanto `isLoading`, exibir spinner.
- [x] 5.2.5 — Separar os resultados em memória: `jaVencidas = data.filter(c => (c.diasParaVencer ?? 0) < 0)` e `vencendoEmBreve = data.filter(c => (c.diasParaVencer ?? 0) >= 0)`.
- [x] 5.2.6 — Renderizar seção "Já vencidas" com contagem e lista de `CertificacaoCard`. Se vazia, exibir "Nenhuma certificação vencida." Renderizar seção "Vencendo em breve" com contagem e lista. Se vazia, exibir "Nenhuma certificação vencendo nos próximos {diasQuery} dias."
- [x] 5.2.7 — Renderizar input numérico com label "Verificar próximos X dias" e botão/link "Voltar para listagem".

**Critérios de Aceite:**
- [x] Dado `dias = 30` (padrão), quando a `VencimentosPage` monta, então `GET /certificacoes/vencendo?dias=30` é chamado.
- [x] Dado que o usuário digita `0` no input, quando renderizado, então o erro inline `"Informe um número de dias maior que zero."` aparece e nenhuma requisição é disparada.
- [x] Dado que o usuário altera `dias` para `60`, quando 500ms passam, então `GET /certificacoes/vencendo?dias=60` é chamado.
- [x] Dado que a API retorna certificações com `diasParaVencer < 0` e `diasParaVencer >= 0`, quando renderizado, então aparecem nas seções corretas ("Já vencidas" e "Vencendo em breve").
</task>

- [x] **Task 5.2 concluída**

---

- [x] ## ✅ Sprint 5 concluída

---

## Sprint 6 — Qualidade: CORS, Casos de Borda e Ajustes Finais

**Objetivo:** Ao final desta sprint, todos os casos de borda da tabela do PRD foram verificados, o CORS está configurado no backend, o `.env.example` está commitado, e o projeto está pronto para entrega.
**Dependências:** Sprint 5 concluída
**Status:** 🟢 Concluída

---

### Task 6.1 — Configurar CORS no backend para o frontend

<task>
- **Contexto:** Sem CORS configurado no backend .NET, todas as requisições do frontend (`http://localhost:5173`) serão bloqueadas pelo browser. Esta task configura o `Program.cs` do backend para aceitar requisições da origem do frontend em desenvolvimento.
- **Referência PRD:** Ver seção 10 (Segurança — CORS) e seção 11 (Risco: CORS não configurado) em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - `ControleCertificacoes/Program.cs` — adicionar configuração de CORS

**Subtasks:**
- [x] 6.1.1 — No `Program.cs` do backend, antes de `builder.Build()`, adicionar: `builder.Services.AddCors(options => { options.AddPolicy("FrontendDev", policy => { policy.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod(); }); });`.
- [x] 6.1.2 — No pipeline do `app`, adicionar `app.UseCors("FrontendDev")` **antes** de `app.MapControllers()` e **depois** de `app.UseRouting()`.
- [x] 6.1.3 — Verificar que a policy está condicionada ao ambiente de desenvolvimento ou configurável via `appsettings.json` (chave `AllowedOrigins`). Para o MVP de treinamento, hardcodar `http://localhost:5173` é aceitável.
- [x] 6.1.4 — Reiniciar o backend e verificar no browser que as requisições do frontend não são bloqueadas por CORS (sem erros `Access-Control-Allow-Origin` no console).

**Critérios de Aceite:**
- [x] Dado frontend rodando em `http://localhost:5173` e backend em `http://localhost:5004`, quando `GET /certificacoes` é chamado pelo Axios, então a resposta chega sem erro de CORS no console do browser.
- [x] Dado `POST /certificacoes` com body JSON, quando chamado pelo frontend, então o header `Access-Control-Allow-Origin: http://localhost:5173` está presente na resposta.
</task>

- [x] **Task 6.1 concluída**

---

### Task 6.2 — Verificar todos os casos de borda do PRD Frontend

<task>
- **Contexto:** Testar manualmente cada caso de borda documentado na tabela do PRD Frontend e corrigir qualquer comportamento divergente antes da entrega.
- **Referência PRD:** Ver tabela "Casos de Borda — Referência de Implementação" em @docs/PRD-FRONTEND.md
- **Arquivos a alterar:**
  - Qualquer componente, page, hook ou serviço que apresentar divergência durante a verificação

**Subtasks:**
- [x] 6.2.1 — Testar: listagem retorna array vazio → espera texto "Nenhuma certificação encontrada." visível. Corrigir se necessário.
- [x] 6.2.2 — Testar: certificação sem `DataValidade` → espera `DiasParaVencer` exibido como "—" ou "Sem expiração" (não null literal). Corrigir se necessário.
- [x] 6.2.3 — Testar: upload com extensão `.gif` → espera erro inline antes de qualquer requisição; código `415` nunca aparece no console de rede. Corrigir se necessário.
- [x] 6.2.4 — Testar: download de certificação sem anexo → espera toast vermelho com "Nenhum anexo vinculado a esta certificação." Corrigir se necessário.
- [x] 6.2.5 — Testar: `DataEmissao` posterior a `DataValidade` no formulário → espera erro inline no campo `dataValidade`; botão "Salvar" bloqueado. Corrigir se necessário.
- [x] 6.2.6 — Testar: segundo upload com anexo existente → espera modal de confirmação de sobrescrita antes do upload. Corrigir se necessário.
- [x] 6.2.7 — Testar: `dias` menor que 1 no painel de vencimentos → espera erro inline; requisição não disparada. Corrigir se necessário.
- [x] 6.2.8 — Testar: API indisponível (parar o backend) → espera toast vermelho "Erro de conexão. Verifique se a API está rodando." Corrigir se necessário.
- [x] 6.2.9 — Testar: navegar para `/certificacoes/nova` → espera CriarPage (não DetalhePage). Navegar para `/certificacoes/vencimentos` → espera VencimentosPage. Corrigir ordem das rotas se necessário.
- [x] 6.2.10 — Testar: `StatusValidade` com valor desconhecido (simular manualmente) → espera badge cinza com valor bruto; sem erro de runtime. Corrigir se necessário.
- [x] 6.2.11 — Tratamento de erro: se qualquer caso retornar comportamento diferente, identificar o componente responsável, corrigir e retestar.

**Critérios de Aceite:**
- [x] Dado cada caso de borda da tabela do PRD Frontend, quando testado manualmente, então o comportamento visual corresponde exatamente ao esperado na tabela.
- [x] Dado que `npm run build` é executado após todos os ajustes, quando compila, então nenhum erro de TypeScript é gerado.
</task>

- [x] **Task 6.2 concluída**

---

### Task 6.3 — Documentar variáveis de ambiente e criar README do frontend

<task>
- **Contexto:** Garante que qualquer desenvolvedor que clone o repositório consiga configurar e rodar o frontend sem consultar nenhum outro documento.
- **Referência PRD:** Ver RNF-FE-06 e seção 10 (Variáveis de ambiente) em @docs/PRD-FRONTEND.md
- **Arquivos a criar/alterar:**
  - `.env.example` — confirmar que está commitado com valor placeholder
  - `README-FRONTEND.md` (ou seção no `README.md` existente) — instruções de configuração e execução

**Subtasks:**
- [x] 6.3.1 — Verificar que `.env.example` existe na raiz do projeto frontend com o conteúdo: `VITE_API_BASE_URL=http://localhost:PORT`. Verificar que `.env` real está no `.gitignore`.
- [x] 6.3.2 — Criar `README-FRONTEND.md` com: (a) pré-requisitos (Node.js 20+, npm); (b) passos para clonar, copiar `.env.example` para `.env` e preencher `VITE_API_BASE_URL`; (c) `npm install`; (d) `npm run dev`; (e) observação sobre CORS e necessidade do backend rodando.
- [x] 6.3.3 — Verificar que `git status` não mostra `.env` como arquivo rastreado.

**Critérios de Aceite:**
- [x] Dado um desenvolvedor que clonou o repositório, quando segue o `README-FRONTEND.md` passo a passo, então a aplicação abre em `http://localhost:5173` sem erros.
- [x] Dado `git log --all -- .env`, quando executado, então `.env` não aparece em nenhum commit.
- [x] Dado `.env.example` no repositório, quando inspecionado, então não contém valores reais — apenas placeholders.
</task>

- [x] **Task 6.3 concluída**

---

- [x] ## ✅ Sprint 6 concluída

---

*TASKS gerado via Prompt 5 — Mestre das Entregas*
*Baseado em @docs/PRD-FRONTEND.md + @docs/PRD.md — Versão 1.0*
*Próximo passo: certifique-se de que o backend (TASKS.md Sprint 1–5) está concluído antes de iniciar a Sprint 1 do frontend*
