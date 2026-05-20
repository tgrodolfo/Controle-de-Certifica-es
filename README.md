# Controle de Certificações

API REST em ASP.NET Core para registro, acompanhamento e download de certificações profissionais de colaboradores.

## Pré-requisitos

- [.NET SDK 9 ou superior](https://dotnet.microsoft.com/download) (o projeto pode compilar com .NET 10 preview, conforme instalado)
- [MySQL 8](https://dev.mysql.com/downloads/)
- [EF Core CLI](https://learn.microsoft.com/ef/core/cli/dotnet): `dotnet tool install --global dotnet-ef`

## Configuração local

1. Clone o repositório e entre na pasta raiz.

2. Crie o arquivo `ControleCertificacoes/appsettings.Development.json` (não versionado) com base no exemplo abaixo:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=controle_certificacoes;User=SEU_USUARIO;Password=SUA_SENHA;"
  },
  "StorageBasePath": "C:\\caminho\\absoluto\\para\\ControleCertificacoes\\Storage",
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ]
  }
}
```

| Chave | Descrição |
|-------|-----------|
| `ConnectionStrings:DefaultConnection` | String de conexão MySQL 8 |
| `StorageBasePath` | Pasta local para arquivos de certificado (PDF, PNG, JPG) |
| `Cors:AllowedOrigins` | URLs do frontend React/Vite permitidas em desenvolvimento |

Em produção, use variáveis de ambiente ou secrets do servidor em vez de commitar credenciais.

3. Aplique as migrations no banco:

```bash
cd ControleCertificacoes
dotnet ef database update
```

## Executar a API

```bash
cd ControleCertificacoes
dotnet run --launch-profile http
```

- API: `http://localhost:5004`
- Swagger (Development): `http://localhost:5004/swagger`

## Endpoints principais

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/certificacoes` | Lista com filtros opcionais |
| POST | `/certificacoes` | Cria certificação |
| GET | `/certificacoes/vencendo?dias=30` | Vencidas e a vencer |
| GET | `/certificacoes/{id}` | Detalhe por GUID |
| PUT | `/certificacoes/{id}` | Atualização completa |
| DELETE | `/certificacoes/{id}` | Soft delete + remoção de anexo |
| POST | `/certificacoes/{id}/anexo` | Upload (multipart/form-data) |
| GET | `/certificacoes/{id}/anexo` | Download do certificado |
| DELETE | `/certificacoes/{id}/anexo` | Remove apenas o anexo |

Documentação completa: `DOCs/PRD.md` e `DOCs/TASKS.md`.

## Frontend (opcional)

O projeto React/Vite está em `Front/Sistema`. Em desenvolvimento, aponte as chamadas para `http://localhost:5004` ou configure `Cors:AllowedOrigins` conforme a porta do Vite.

```bash
cd Front/Sistema
npm install
npm run dev
```

## Segurança

Autenticação e autorização estão fora do escopo do MVP (treinamento). Não commite `appsettings.Development.json` — ele já está no `.gitignore`.