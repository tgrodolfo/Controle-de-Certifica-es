# PRD — Controle de Certificações (Frontend React)

> **Versão:** 1.0
> **Status:** Aguardando assinatura
> **Gerado via:** Processo SDD — Spec-Driven Development
> **Referência:** PRD Backend v1.0 — Controle de Certificações

---

## 1. Visão Geral

- **Problema:** A API REST de certificações existe e funciona, mas não há interface visual para que RH e gestores registrem, consultem e gerenciem certificações de colaboradores sem precisar usar ferramentas como Postman ou planilhas.
- **Solução:** SPA (Single Page Application) em React que consome a API REST documentada no PRD Backend, oferecendo CRUD completo de certificações, upload/download de certificados digitais, filtros de listagem e painel de vencimentos.
- **Público-alvo:** RH e gestores que precisam auditar credenciais da equipe. Mesmo contexto de uso do backend — projeto de treinamento técnico.
- **Proposta de valor:** Interface visual centralizada que elimina planilhas e Postman — o usuário registra, consulta, filtra e baixa certificados em um único lugar.
- **Modelo de negócio:** Projeto de treinamento técnico. Valor medido por completude dos entregáveis e aderência ao comportamento da API.
- **Critério de sucesso:** Todas as telas implementadas e todos os fluxos da API cobertos visualmente — validado em 4 a 6 horas de desenvolvimento.

**Dentro do escopo:**
- Listagem de certificações com filtros por colaborador, instituição e status
- Formulário de criação e edição de certificação
- Visualização de detalhe de uma certificação
- Upload e download de certificado digital
- Remoção de certificação e de anexo isolado
- Painel de vencimentos (certificações vencidas + vencendo em N dias)
- Feedback visual de loading, erro e sucesso em todas as operações
- Tratamento de todos os códigos de erro da API (400, 404, 415, 500)

**Fora do escopo:**
- Autenticação e telas de login — ausente no backend; não existe no MVP
- Paginação — não implementada no backend; não será simulada no frontend
- Notificações push ou e-mail — fora do escopo do treinamento
- Temas claro/escuro — aumentaria complexidade sem agregar ao objetivo
- Internacionalização (i18n) — desnecessária para o contexto de treinamento

---

## 2. Stack Tecnológica

| Camada          | Tecnologia              | Versão  | Justificativa                                                          |
|-----------------|-------------------------|---------|------------------------------------------------------------------------|
| Framework       | React                   | 18      | Definido na proposta; ecossistema maduro e relevante para o treinamento |
| Build tool      | Vite                    | 5       | Mais rápido que CRA; padrão atual do ecossistema React                 |
| Linguagem       | TypeScript              | 5       | Tipagem dos contratos da API evita erros silenciosos em runtime        |
| Roteamento      | React Router DOM        | 6       | Padrão de roteamento client-side para SPA React                        |
| HTTP Client     | Axios                   | 1       | Interceptors para tratamento global de erro; mais ergonômico que fetch |
| Formulários     | React Hook Form         | 7       | Validação declarativa sem re-renders excessivos                        |
| Validação       | Zod                     | 3       | Schema de validação tipado; integra nativamente com React Hook Form    |
| UI Components   | shadcn/ui + Tailwind CSS| —       | Componentes acessíveis e customizáveis sem lock-in de biblioteca       |
| Estado global   | Zustand                 | 4       | Leve e simples para o escopo; sem boilerplate do Redux                 |
| Data fetching   | TanStack Query (React Query) | 5  | Cache, loading states e refetch automático para chamadas à API         |
| Notificações    | react-hot-toast         | 2       | Toasts simples para feedback de sucesso e erro                         |

> **Nota sobre CRA vs Vite:** Create React App está em modo de manutenção. Vite é a escolha atual do ecossistema e do time do React. Se o ambiente de treinamento exigir CRA, substituir apenas o build tool — o restante da stack permanece idêntico.

---

## 3. Decisões Arquiteturais (ADRs)

### ADR-FE-01: TypeScript obrigatório
- **Decisão:** Todo o projeto usa TypeScript. Tipos para os contratos da API são gerados manualmente a partir do PRD Backend.
- **Por quê:** A API tem contratos bem definidos (DTOs, enums, códigos de erro). Tipagem elimina erros silenciosos ao consumir a API e melhora a experiência de desenvolvimento.
- **Alternativa descartada:** JavaScript puro — descartada por ausência de segurança de tipo nos contratos da API.
- **Consequências:** Curva de aprendizado mínima para devs que já conhecem JavaScript. Aceitável para o contexto de treinamento.

### ADR-FE-02: TanStack Query para chamadas à API
- **Decisão:** Todas as chamadas GET usam `useQuery`. Mutações (POST, PUT, DELETE) usam `useMutation` com `invalidateQueries` para revalidação automática.
- **Por quê:** Elimina gerenciamento manual de `loading`, `error` e `data`. Cache automático evita requisições duplicadas. `invalidateQueries` garante que a listagem seja atualizada após cada mutação sem lógica manual.
- **Alternativa descartada:** `useEffect` + `useState` manual — descartada por verbose e propensa a race conditions e memory leaks.
- **Consequências:** Dependência de uma biblioteca adicional. Aceitável pelo ganho de produtividade e qualidade.

### ADR-FE-03: Axios com interceptor global de erro
- **Decisão:** Um único interceptor Axios (`src/lib/axios.ts`) captura todos os erros de resposta e normaliza a mensagem de erro para exibição via toast.
- **Por quê:** Evita duplicação de tratamento de erro em cada chamada. Garante que erros 400, 404, 415 e 500 tenham feedback visual consistente sem código repetido.
- **Alternativa descartada:** `fetch` nativo — descartada pela ausência de interceptors nativos.
- **Consequências:** Erros específicos por endpoint ainda podem ser tratados localmente quando necessário (ex: 415 no upload exibe mensagem diferente).

### ADR-FE-04: Zustand apenas para estado de UI global
- **Decisão:** Zustand gerencia apenas estado de UI global (ex: filtros ativos na listagem persistidos entre navegações). Estado de server data é gerenciado exclusivamente pelo TanStack Query.
- **Por quê:** Evitar duplicação de estado entre Zustand e React Query — a fonte da verdade para dados da API é o cache do React Query.
- **Alternativa descartada:** Redux Toolkit — descartada por boilerplate excessivo para o escopo.
- **Consequências:** Arquitetura mais simples e sem inconsistências entre cache local e estado global.

### ADR-FE-05: Upload de arquivo via `multipart/form-data` direto no Axios
- **Decisão:** O upload de anexo usa `FormData` com `Content-Type: multipart/form-data`. A validação de extensão é feita no frontend (UX) e também no backend (validação real via RN-04).
- **Por quê:** Validação dupla melhora UX (evita requisição desnecessária com arquivo inválido) sem remover a responsabilidade de validação do backend.
- **Alternativa descartada:** Validar apenas no backend — descartada por UX inferior (usuário aguarda round-trip para saber que o arquivo é inválido).
- **Consequências:** Lógica de validação de extensão duplicada (frontend + backend). Aceitável — a do backend é a que vale.

### ADR-FE-06: Download de anexo via anchor tag com `blob` URL
- **Decisão:** O download do certificado usa `axios.get(..., { responseType: 'blob' })` + `URL.createObjectURL` + `anchor.click()` programático.
- **Por quê:** Garante que o `Authorization` header (futuro) seja enviado na requisição de download. Abrir a URL diretamente no browser não permite headers customizados.
- **Alternativa descartada:** `window.open(url)` direto — descartada por incompatibilidade futura com autenticação e por não controlar o `Content-Disposition`.
- **Consequências:** O arquivo é carregado inteiro na memória antes do download. Aceitável para certificados (PDFs e imagens de tamanho razoável).

---

## 4. Requisitos Funcionais

### Módulo — Listagem de Certificações

- **RF-FE-01:** O sistema deve exibir a lista de certificações retornada pela API com os campos: nome da certificação, colaborador, instituição, data de validade e status (badge colorido).
- **RF-FE-02:** O sistema deve exibir filtros de busca por colaborador (texto livre), instituição (texto livre) e status (select: Vigente, VencendoEmBreve, Vencida). Filtros devem ser aplicados em tempo real (debounce de 300ms para campos de texto).
- **RF-FE-03:** O sistema deve exibir um badge colorido para `StatusValidade`: verde para `Vigente`, amarelo para `VencendoEmBreve`, vermelho para `Vencida`.
- **RF-FE-04:** O sistema deve exibir o número de dias para vencer (`DiasParaVencer`) ao lado do badge quando o valor não for nulo.
- **RF-FE-05:** O sistema deve exibir estado vazio ("Nenhuma certificação encontrada") quando a listagem retornar array vazio.
- **RF-FE-06:** O sistema deve exibir um indicador de loading enquanto a requisição de listagem estiver em andamento.

### Módulo — Criação e Edição

- **RF-FE-07:** O sistema deve exibir um formulário de criação com os campos: nome da certificação, instituição, nome do colaborador, e-mail do colaborador, data de emissão e data de validade (opcional).
- **RF-FE-08:** O sistema deve validar no frontend antes de submeter: campos obrigatórios preenchidos, formato de e-mail válido, `DataEmissao <= DataValidade` quando ambas preenchidas.
- **RF-FE-09:** O sistema deve exibir mensagens de erro inline abaixo de cada campo com validação falha.
- **RF-FE-10:** O sistema deve exibir o formulário pré-preenchido ao editar uma certificação existente.
- **RF-FE-11:** Após criação ou edição bem-sucedida, o sistema deve exibir toast de sucesso e redirecionar para a listagem.
- **RF-FE-12:** O sistema deve desabilitar o botão de submit enquanto a requisição estiver em andamento, exibindo spinner no botão.

### Módulo — Detalhe da Certificação

- **RF-FE-13:** O sistema deve exibir todos os dados da certificação em uma tela de detalhe, incluindo `StatusValidade`, `DiasParaVencer` e a existência ou não de anexo.
- **RF-FE-14:** A tela de detalhe deve conter ações: editar, remover certificação, fazer upload de anexo, baixar anexo e remover anexo — cada ação visível apenas quando aplicável (ex: download e remoção de anexo apenas se `CaminhoAnexo` existir).

### Módulo — Anexos

- **RF-FE-15:** O sistema deve exibir um input de arquivo que aceita apenas `.pdf`, `.png` e `.jpg`. Arquivos de outra extensão devem ser rejeitados com mensagem de erro antes de qualquer requisição.
- **RF-FE-16:** O sistema deve exibir progresso ou spinner durante o upload do arquivo.
- **RF-FE-17:** O sistema deve iniciar o download do arquivo ao clicar no botão "Baixar certificado", sem abrir nova aba e preservando o `Content-Type` correto.
- **RF-FE-18:** Após remoção de anexo bem-sucedida, o sistema deve atualizar a tela de detalhe para refletir a ausência de anexo.

### Módulo — Painel de Vencimentos

- **RF-FE-19:** O sistema deve exibir uma tela dedicada de vencimentos com input numérico para o parâmetro `dias` (padrão: 30, mínimo: 1).
- **RF-FE-20:** O sistema deve exibir a lista de certificações vencidas e vencendo no período informado, separadas por seção ("Já vencidas" e "Vencendo em breve").
- **RF-FE-21:** Ao alterar o valor de `dias`, a lista deve ser recarregada automaticamente (debounce de 500ms).

### Módulo — Remoção

- **RF-FE-22:** O sistema deve exibir um modal de confirmação antes de remover uma certificação ou um anexo, com texto claro sobre o que será removido.
- **RF-FE-23:** Após remoção bem-sucedida, o sistema deve exibir toast de sucesso e redirecionar para a listagem (remoção de certificação) ou atualizar a tela de detalhe (remoção de anexo).

---

## 5. Requisitos Não-Funcionais

- **RNF-FE-01 — Feedback visual:** Toda operação assíncrona deve ter estado de loading explícito (spinner no botão ou skeleton na listagem). Toda operação com sucesso deve exibir toast verde. Toda operação com erro deve exibir toast vermelho com a mensagem retornada pela API.
- **RNF-FE-02 — Validação dupla:** Validação de formulário ocorre no frontend (React Hook Form + Zod) antes da requisição e no backend (DataAnnotations). Erros retornados pela API devem ser exibidos como toast ou inline no campo quando identificável.
- **RNF-FE-03 — Tratamento de erros da API:** O interceptor Axios deve tratar os seguintes códigos: `400` (exibir `error` do body), `404` (exibir mensagem descritiva), `415` (exibir mensagem de formato inválido), `500` (exibir "Erro interno. Tente novamente.").
- **RNF-FE-04 — Responsividade mínima:** Layout funcional em viewport de 1024px ou superior. Mobile não é requisito do MVP.
- **RNF-FE-05 — Separação de responsabilidades:** Chamadas à API isoladas em `src/services/`. Componentes de UI sem lógica de negócio. Hooks customizados para lógica de estado reutilizável.
- **RNF-FE-06 — Variável de ambiente para base URL:** A URL base da API deve ser lida de `VITE_API_BASE_URL` no `.env`. Nunca hardcoded no código.
- **RNF-FE-07 — Acessibilidade mínima:** Labels associados a inputs, `aria-label` em botões sem texto visível, foco visível em elementos interativos. Não é exigido WCAG AA completo no MVP.

---

## 6. Regras de Negócio (Frontend)

### Módulo — Formulário

**RN-FE-01:** `DataEmissao` não pode ser posterior a `DataValidade` no formulário.
- Happy Path: `DataEmissao <= DataValidade` ou `DataValidade` não preenchida → formulário submete normalmente.
- Error Path: `DataEmissao > DataValidade` → exibir erro inline: `"A data de emissão não pode ser posterior à data de validade."` O botão de submit permanece desabilitado até a correção.

**RN-FE-02:** `DataValidade` é opcional. Quando não preenchida, o campo é enviado como `null` (não como string vazia).
- Happy Path: campo em branco → `DataValidade: null` no body da requisição.
- Error Path: N/A — campo aceita ausência de valor como estado válido.

### Módulo — Upload

**RN-FE-03:** Apenas arquivos com extensão `.pdf`, `.png` ou `.jpg` são aceitos no input de arquivo.
- Happy Path: extensão válida → arquivo adicionado ao input, botão de upload habilitado.
- Error Path: extensão inválida → exibir erro inline: `"Formato inválido. Use PDF, PNG ou JPG."`. O arquivo não é adicionado ao input. Nenhuma requisição é disparada.

**RN-FE-04:** Segundo upload em certificação com anexo existente deve exibir aviso de sobrescrita no modal de confirmação.
- Happy Path: usuário confirma → upload prossegue, arquivo anterior é substituído.
- Error Path: usuário cancela → nenhuma ação.

### Módulo — Vencimentos

**RN-FE-05:** O parâmetro `dias` no painel de vencimentos deve ser um inteiro positivo (mínimo: 1).
- Happy Path: valor válido → requisição disparada com `?dias={valor}`.
- Error Path: valor menor que 1 → exibir erro inline: `"Informe um número de dias maior que zero."` Requisição não é disparada.

### Módulo — Status Badge

**RN-FE-06:** A cor do badge de `StatusValidade` segue o mapeamento:
- `Vigente` → verde (`bg-green-100 text-green-800`)
- `VencendoEmBreve` → amarelo (`bg-yellow-100 text-yellow-800`)
- `Vencida` → vermelho (`bg-red-100 text-red-800`)
- Error Path: valor de `StatusValidade` desconhecido (não mapeado) → exibir badge cinza com o valor bruto. Nunca quebrar a renderização.

---

## 7. Modelagem de Dados (Tipos TypeScript)

### 7.1 Tipos derivados do PRD Backend

```typescript
// src/types/certificacao.ts

export type StatusValidade = 'Vigente' | 'VencendoEmBreve' | 'Vencida';

export interface CertificacaoResponse {
  id: string;                        // UUID
  nome: string;
  instituicao: string;
  colaboradorNome: string;
  colaboradorEmail: string;
  dataEmissao: string;               // ISO 8601 date string (YYYY-MM-DD)
  dataValidade: string | null;       // null = sem expiração
  caminhoAnexo: string | null;       // null = sem anexo
  statusValidade: StatusValidade;
  diasParaVencer: number | null;     // null quando dataValidade é null
  ativo: boolean;
  criadoEm: string;                  // ISO 8601 datetime string
  atualizadoEm: string;
}

export interface CriarCertificacaoRequest {
  nome: string;
  instituicao: string;
  colaboradorNome: string;
  colaboradorEmail: string;
  dataEmissao: string;               // YYYY-MM-DD
  dataValidade: string | null;
}

export type AtualizarCertificacaoRequest = CriarCertificacaoRequest;

export interface FiltroCertificacaoRequest {
  colaborador?: string;
  instituicao?: string;
  status?: StatusValidade;
}

export interface ApiError {
  error: string;
}

export interface ApiSuccess<T> {
  data: T;
}
```

---

## 8. Arquitetura e Fluxos

### 8.1 Estrutura de Pastas

```
src/
├── components/
│   ├── ui/                          ← componentes shadcn/ui gerados (Button, Input, etc.)
│   ├── CertificacaoBadge.tsx        ← badge de StatusValidade com cor dinâmica
│   ├── CertificacaoCard.tsx         ← card de certificação na listagem
│   ├── CertificacaoForm.tsx         ← formulário de criação e edição (reutilizável)
│   ├── AnexoUpload.tsx              ← input de arquivo com validação de extensão
│   ├── ConfirmModal.tsx             ← modal de confirmação genérico (remover cert. / anexo)
│   └── LoadingSpinner.tsx           ← spinner reutilizável
│
├── pages/
│   ├── ListagemPage.tsx             ← GET /certificacoes com filtros
│   ├── CriarPage.tsx                ← POST /certificacoes
│   ├── EditarPage.tsx               ← GET /certificacoes/{id} + PUT /certificacoes/{id}
│   ├── DetalhePage.tsx              ← GET /certificacoes/{id} + ações de anexo
│   └── VencimentosPage.tsx          ← GET /certificacoes/vencendo com input de dias
│
├── services/
│   ├── certificacoes.service.ts     ← funções que chamam a API de certificações
│   └── anexos.service.ts            ← funções que chamam a API de anexos
│
├── hooks/
│   ├── useCertificacoes.ts          ← useQuery para listagem com filtros
│   ├── useCertificacao.ts           ← useQuery para detalhe por ID
│   ├── useCertificacaoMutations.ts  ← useMutation para criar, editar e remover
│   ├── useAnexoMutations.ts         ← useMutation para upload, download e remoção
│   └── useVencimentos.ts            ← useQuery para /certificacoes/vencendo
│
├── store/
│   └── filtrosStore.ts              ← Zustand: filtros ativos persistidos entre navegações
│
├── lib/
│   ├── axios.ts                     ← instância Axios com baseURL + interceptor de erro
│   ├── queryClient.ts               ← instância TanStack Query
│   └── utils.ts                     ← helpers (formatação de data, content-type → extensão)
│
├── types/
│   └── certificacao.ts              ← tipos TypeScript derivados do PRD Backend
│
├── App.tsx                          ← roteamento React Router DOM
├── main.tsx                         ← entry point, QueryClientProvider, Toaster
└── .env                             ← VITE_API_BASE_URL=http://localhost:5000
```

---

### 8.2 Rotas da SPA

| Rota                        | Página            | Descrição                                   |
|-----------------------------|-------------------|---------------------------------------------|
| `/`                         | `ListagemPage`    | Lista todas as certificações com filtros     |
| `/certificacoes/nova`       | `CriarPage`       | Formulário de criação                        |
| `/certificacoes/vencimentos`| `VencimentosPage` | Painel de vencimentos com input de dias      |
| `/certificacoes/:id`        | `DetalhePage`     | Detalhe + ações de anexo                     |
| `/certificacoes/:id/editar` | `EditarPage`      | Formulário de edição pré-preenchido          |

> **Ordem das rotas:** `/certificacoes/nova` e `/certificacoes/vencimentos` devem ser declaradas **antes** de `/certificacoes/:id` no React Router para evitar que "nova" e "vencimentos" sejam interpretados como `:id`.

---

### 8.3 Fluxos Principais

**Fluxo: Listar certificações com filtros**
- Happy Path:
  1. `ListagemPage` monta → `useCertificacoes` dispara `GET /certificacoes`.
  2. TanStack Query exibe skeleton de loading durante a requisição.
  3. Listagem renderiza com `CertificacaoCard` para cada item.
  4. Usuário altera filtro de texto → debounce de 300ms → `useCertificacoes` re-executa com novos params.
  5. Usuário altera filtro de status → requisição imediata (sem debounce, é select).
- Error Path:
  - API retorna erro → interceptor Axios exibe toast vermelho com a mensagem.
  - Listagem exibe estado de erro com botão "Tentar novamente".

**Fluxo: Criar certificação**
- Happy Path:
  1. Usuário preenche formulário → React Hook Form + Zod valida em tempo real.
  2. Usuário clica em "Salvar" → botão exibe spinner e é desabilitado.
  3. `useMutation` dispara `POST /certificacoes`.
  4. Sucesso → `invalidateQueries(['certificacoes'])` → toast verde → redirect para `/`.
- Error Path:
  - Validação frontend falha → erros inline por campo, sem requisição.
  - API retorna `400` (ex: `DataEmissao > DataValidade`) → toast vermelho com a mensagem da API.

**Fluxo: Upload de anexo**
- Happy Path:
  1. Usuário seleciona arquivo no `AnexoUpload` → extensão validada no frontend.
  2. Se certificação já tem anexo → `ConfirmModal` exibe aviso de sobrescrita.
  3. Usuário confirma → `useMutation` dispara `POST /certificacoes/{id}/anexo` com `FormData`.
  4. Spinner durante upload → sucesso → `invalidateQueries(['certificacao', id])` → toast verde.
- Error Path:
  - Extensão inválida → erro inline no input, sem requisição.
  - API retorna `415` → toast vermelho: `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."`.

**Fluxo: Download de anexo**
- Happy Path:
  1. Usuário clica em "Baixar certificado".
  2. `anexos.service.ts` chama `GET /certificacoes/{id}/anexo` com `responseType: 'blob'`.
  3. Blob recebido → `URL.createObjectURL(blob)` → `anchor.click()` → download inicia.
  4. `URL.revokeObjectURL` chamado após o download para liberar memória.
- Error Path:
  - API retorna `404` → toast vermelho: `"Nenhum anexo vinculado a esta certificação."`.

**Fluxo: Remover certificação**
- Happy Path:
  1. Usuário clica em "Remover" → `ConfirmModal` exibe: `"Tem certeza? Esta ação também removerá o certificado digital anexado."`.
  2. Usuário confirma → `useMutation` dispara `DELETE /certificacoes/{id}`.
  3. Sucesso (204) → `invalidateQueries(['certificacoes'])` → toast verde → redirect para `/`.
- Error Path:
  - API retorna erro → toast vermelho com mensagem. Modal fechado.

---

## 9. API — Mapeamento de Chamadas

### Serviço: `certificacoes.service.ts`

| Função                     | Método | Endpoint                      | Retorno                         |
|----------------------------|--------|-------------------------------|----------------------------------|
| `listarCertificacoes`      | GET    | `/certificacoes`              | `CertificacaoResponse[]`         |
| `obterCertificacao`        | GET    | `/certificacoes/{id}`         | `CertificacaoResponse`           |
| `criarCertificacao`        | POST   | `/certificacoes`              | `CertificacaoResponse`           |
| `atualizarCertificacao`    | PUT    | `/certificacoes/{id}`         | `CertificacaoResponse`           |
| `removerCertificacao`      | DELETE | `/certificacoes/{id}`         | `void` (204)                     |
| `listarVencimentos`        | GET    | `/certificacoes/vencendo`     | `CertificacaoResponse[]`         |

### Serviço: `anexos.service.ts`

| Função           | Método | Endpoint                          | Retorno          |
|------------------|--------|-----------------------------------|------------------|
| `uploadAnexo`    | POST   | `/certificacoes/{id}/anexo`       | `CertificacaoResponse` |
| `downloadAnexo`  | GET    | `/certificacoes/{id}/anexo`       | `Blob`           |
| `removerAnexo`   | DELETE | `/certificacoes/{id}/anexo`       | `void` (204)     |

### Query Keys (TanStack Query)

```typescript
// Convenção de query keys para invalidação consistente
const queryKeys = {
  certificacoes: (filtros?: FiltroCertificacaoRequest) =>
    ['certificacoes', filtros] as const,
  certificacao: (id: string) =>
    ['certificacao', id] as const,
  vencimentos: (dias: number) =>
    ['vencimentos', dias] as const,
};
```

---

## 10. Segurança e Boas Práticas

- **Variáveis de ambiente:** `VITE_API_BASE_URL` em `.env`. Arquivo `.env` no `.gitignore`. Commitar apenas `.env.example` com valor placeholder.
- **Sanitização:** Não renderizar HTML arbitrário (`dangerouslySetInnerHTML`). Todo conteúdo exibido é string — React escapa automaticamente.
- **Blob URLs:** `URL.revokeObjectURL` sempre chamado após o download para evitar memory leak.
- **FormData:** Nome original do arquivo não é exibido em rota ou URL — apenas enviado no `FormData`. O backend gera o nome em disco via GUID.
- **Erros silenciosos:** O interceptor Axios loga todos os erros no console em desenvolvimento (`console.error`). Em produção, substituir por serviço de observabilidade (ex: Sentry) em evolução futura.
- **CORS:** A API .NET deve ter CORS configurado para aceitar requests da origem do frontend (`http://localhost:5173` em desenvolvimento). Responsabilidade do backend — documentada aqui para referência do dev que configurar o `Program.cs`.

---

## 11. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|:---:|:---:|---|
| CORS não configurado no backend bloqueando requisições do frontend | Alta | Alto | Configurar `app.UseCors()` no `Program.cs` do backend para `http://localhost:5173` em desenvolvimento. |
| Filtro `status` com enum em português causando mismatch com a API | Média | Alto | Tipar `StatusValidade` como union type TypeScript e validar no Zod schema antes de enviar. |
| Download de arquivo grande travando o browser (carregamento em blob) | Baixa | Médio | Aceitável para certificados. Em produção, avaliar streaming ou URL pré-assinada. |
| `invalidateQueries` não refletindo estado atualizado imediatamente | Baixa | Baixo | Usar `await queryClient.invalidateQueries()` dentro do `onSuccess` do `useMutation`. |
| `.env` com `VITE_API_BASE_URL` commitado acidentalmente | Média | Médio | Adicionar `.env` ao `.gitignore`; commitar apenas `.env.example`. |

---

## Casos de Borda — Referência de Implementação

| Cenário | Comportamento Esperado no Frontend |
|---|---|
| Listagem retorna array vazio | Exibir estado vazio: "Nenhuma certificação encontrada." |
| Certificação sem `DataValidade` | `DiasParaVencer` exibido como "—" ou "Sem expiração" |
| Upload com extensão `.gif` | Erro inline antes de qualquer requisição; `415` nunca disparado |
| Download sem anexo vinculado | Toast vermelho: "Nenhum anexo vinculado a esta certificação." |
| `DataEmissao` posterior a `DataValidade` no form | Erro inline no campo; botão submit bloqueado |
| Segundo upload com anexo existente | Modal de confirmação de sobrescrita antes do upload |
| `dias` menor que 1 no painel de vencimentos | Erro inline; requisição não disparada |
| API indisponível (rede) | Toast vermelho: "Erro de conexão. Verifique se a API está rodando." |
| `StatusValidade` desconhecido na resposta | Badge cinza com o valor bruto; sem quebra de renderização |
| Rota `/certificacoes/nova` interpretada como `:id` | Declarar rota estática antes da rota com parâmetro no React Router |

---

*Documento gerado via SDD — Spec-Driven Development*
*Versão 1.0 | Pendente de revisão e assinatura*
*Tech Lead: _________________________ | Data: ___/___/______*

---

> **Instruções de uso:**
> 1. Salve este conteúdo como `/docs/PRD-FRONTEND.md` no repositório
> 2. Compartilhe com o Tech Lead para revisão junto ao PRD Backend
> 3. Após aprovação, siga para a Aula 4 para exportar como PDF e assinar no D4Sign
> 4. Com o PRD assinado, cole o PRD-FRONTEND.md no Prompt 5 para gerar o TASKS.md do frontend
