# Frontend — Controle de Certificações

SPA em React + Vite + TypeScript que consome a API REST do backend.

## Pré-requisitos

- Node.js 20 ou superior
- npm
- API backend rodando (padrão: `http://localhost:5004`)

## Configuração

1. Entre na pasta do frontend:

```bash
cd Front/Sistema
```

2. Copie o arquivo de ambiente:

```bash
cp .env.example .env
```

3. Ajuste `VITE_API_BASE_URL` no `.env` para a URL da API (ex.: `http://localhost:5004`).

4. Instale as dependências:

```bash
npm install
```

## Execução

```bash
npm run dev
```

A aplicação abre em `http://localhost:5173`.

Build de produção:

```bash
npm run build
```

## CORS

O backend precisa permitir a origem do Vite (`http://localhost:5173`). Em desenvolvimento, configure `Cors:AllowedOrigins` em `ControleCertificacoes/appsettings.Development.json`.

Sem CORS e sem API em execução, o frontend exibe toast: *"Erro de conexão. Verifique se a API está rodando."*

## Rotas principais

| Rota | Descrição |
|------|-----------|
| `/` | Listagem com filtros |
| `/certificacoes/nova` | Nova certificação |
| `/certificacoes/vencimentos` | Painel de vencimentos |
| `/certificacoes/:id` | Detalhe + anexo |
| `/certificacoes/:id/editar` | Edição |
