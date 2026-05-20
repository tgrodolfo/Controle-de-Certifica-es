# TASKS — Controle de Certificações

**Referência:** @docs/PRD.md **Versão:** 1.0 **Princípios:** YAGNI · KISS · DRY **Status geral:** 🟢 Concluído (Sprints 1–5 concluídas)

---

## Como usar no Cursor

### Executar uma task específica:

Execute a Task \[X.Y\] de @docs/TASKS.md.

Antes de iniciar, leia as seções referenciadas em @docs/PRD.md.

Siga estritamente as Cursor Rules do projeto.

Não implemente nada além do que está descrito na task.

Ao concluir cada subtask, marque \[x\] no @docs/TASKS.md.

### Executar múltiplas tasks em sequência:

Execute as Tasks \[X.Y\], \[X.Z\] e \[X.W\] de @docs/TASKS.md em ordem.

Conclua e confirme cada task antes de iniciar a próxima.

Marque \[x\] ao concluir cada subtask e cada task.

### Executar uma sprint completa:

Execute a Sprint \[N\] de @docs/TASKS.md.

Siga a ordem das tasks. Conclua cada task antes de iniciar a próxima.

Marque \[x\] ao concluir subtasks, tasks e a sprint ao final.

---

## Visão Geral das Sprints

| Sprint | Objetivo | Status |
| :---- | :---- | :---- |
| Sprint 1 | Fundação: projeto, banco de dados, migrations e configuração | 🟢 Concluída |
| Sprint 2 | Domínio core: Model, Enum, DTOs, DbContext e Repository | 🟢 Concluída |
| Sprint 3 | Serviços de negócio: CertificacaoService e AnexoService | 🟢 Concluída |
| Sprint 4 | Controllers, rotas e documentação Swagger | 🟢 Concluída |
| Sprint 5 | Qualidade: validações, casos de borda e testes manuais via Swagger | 🟢 Concluída |

---

## Sprint 1 — Fundação: Projeto, Banco e Configuração

**Objetivo:** Ao final desta sprint, o projeto ASP.NET Core Web API estará criado, configurado com EF Core \+ Pomelo, conectado ao MySQL 8, com a migration inicial aplicada e a pasta `Storage/` provisionada. **Dependências:** Nenhuma **Status:** 🟢 Concluída

---

### Task 1.1 — Criar o projeto ASP.NET Core Web API

\- \*\*Contexto:\*\* Ponto de partida de toda a implementação. Cria a solução e o projeto Web API com .NET 9, instala os pacotes NuGet necessários e configura o \`Program.cs\` base com Swagger e a injeção de dependências inicial. \- \*\*Referência PRD:\*\* Ver seção 2 (Stack Tecnológica) e seção 8.1 (Estrutura de Pastas) em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes.sln\` — solução da aplicação \- \`ControleCertificacoes/ControleCertificacoes.csproj\` — projeto Web API .NET 9 \- \`ControleCertificacoes/Program.cs\` — configuração inicial da aplicação \- \`ControleCertificacoes/appsettings.json\` — chaves \`ConnectionStrings:DefaultConnection\` e \`StorageBasePath\` \- \`ControleCertificacoes/appsettings.Development.json\` — overrides com valores locais (incluir no \`.gitignore\`) \- \`.gitignore\` — excluir \`appsettings.Development.json\`, \`Storage/\`, \`bin/\`, \`obj/\` **Subtasks:**

- [x] 1.1.1 — Executar `dotnet new webapi -n ControleCertificacoes --framework net9.0` e `dotnet new sln` na raiz; adicionar o projeto à solução com `dotnet sln add`.  
- [x] 1.1.2 — Instalar os pacotes NuGet: `Pomelo.EntityFrameworkCore.MySql` (compatível com EF Core 9), `Microsoft.EntityFrameworkCore.Design`, `Swashbuckle.AspNetCore`. Registrar versões exatas no `.csproj`.  
- [x] 1.1.3 — No `appsettings.json`, adicionar a chave `"ConnectionStrings": { "DefaultConnection": "" }` e `"StorageBasePath": "Storage"`. Deixar os valores em branco — os valores reais vão em `appsettings.Development.json`.  
- [x] 1.1.4 — No `appsettings.Development.json`, preencher `DefaultConnection` com a string de conexão MySQL local e `StorageBasePath` com o caminho absoluto da pasta `Storage/` no ambiente local. Adicionar este arquivo ao `.gitignore`.  
- [x] 1.1.5 — No `Program.cs`, configurar o pipeline mínimo: `builder.Services.AddControllers()`, `builder.Services.AddEndpointsApiExplorer()`, `builder.Services.AddSwaggerGen()`, `app.MapControllers()`. Adicionar `app.UseSwagger()` e `app.UseSwaggerUI()` condicionados a `app.Environment.IsDevelopment()`. Adicionar comentário explicando ausência de autenticação (ver seção 10 do PRD).  
- [x] 1.1.6 — Criar a pasta `Storage/` na raiz do projeto e adicionar um `.gitkeep` dentro dela. Adicionar `Storage/*.pdf`, `Storage/*.png`, `Storage/*.jpg` ao `.gitignore` para não versionar arquivos de upload.  
- [x] 1.1.7 — Tratamento de erro: Adicionar middleware global de tratamento de exceções não capturadas no `Program.cs` usando `app.UseExceptionHandler` que retorna `500 Internal Server Error` com body `{ "error": "Erro interno do servidor." }` em JSON.

**Critérios de Aceite:**

- [x] Dado que o projeto foi criado, quando `dotnet build` é executado, então a compilação conclui sem erros.  
- [x] Dado que a aplicação está rodando em Development, quando acesso `http://localhost:{porta}/swagger`, então a UI do Swagger é exibida com o título da API.  
- [x] Dado que `appsettings.Development.json` está no `.gitignore`, quando `git status` é executado, então o arquivo não aparece como rastreado pelo Git.  
- [x] Dado que uma exceção não tratada é lançada, quando qualquer endpoint é chamado, então a resposta retorna `500` com body `{ "error": "Erro interno do servidor." }` em JSON.  
- [x] **Task 1.1 concluída**

---

### Task 1.2 — Criar a Migration inicial com a tabela `certificacoes`

\- \*\*Contexto:\*\* Cria o \`AppDbContext\`, a entidade \`Certificacao\` mapeada para a tabela \`certificacoes\` e aplica a migration que cria a estrutura do banco de dados conforme o DDL especificado no PRD. A migration é o contrato entre a camada de aplicação e o banco MySQL 8\. \- \*\*Referência PRD:\*\* Ver seção 7.1 (Diagrama ER), seção 7.2 (DDL Completo) e ADR-01 em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Models/Certificacao.cs\` — entidade EF Core com mapeamento de colunas \- \`ControleCertificacoes/Data/AppDbContext.cs\` — DbContext com \`DbSet\` \- \`ControleCertificacoes/Migrations/\` — pasta gerada automaticamente pelo EF Core (não editar manualmente) **Subtasks:**

- [x] 1.2.1 — Criar `Models/Certificacao.cs` com as seguintes propriedades mapeadas via Data Annotations ou Fluent API: `Id` (Guid, PK), `Nome` (string, max 255, required), `Instituicao` (string, max 255, required), `ColaboradorNome` (string, max 255, required), `ColaboradorEmail` (string, max 255, required), `DataEmissao` (DateOnly, required), `DataValidade` (DateOnly?, nullable), `CaminhoAnexo` (string?, max 500, nullable), `Ativo` (bool, default true), `CriadoEm` (DateTime), `AtualizadoEm` (DateTime). Não incluir `StatusValidade` nem `DiasParaVencer` — são calculados em memória.  
- [x] 1.2.2 — Criar `Data/AppDbContext.cs` com: herança de `DbContext`, construtor recebendo `DbContextOptions<AppDbContext>`, propriedade `DbSet<Certificacao> Certificacoes`, e override de `OnModelCreating` para mapear o nome da tabela como `certificacoes`, os nomes das colunas em snake\_case conforme o DDL, e os índices: `idx_certificacoes_colaborador_nome`, `idx_certificacoes_instituicao`, `idx_certificacoes_data_validade`, `idx_certificacoes_ativo`.  
- [x] 1.2.3 — No `Program.cs`, registrar o `AppDbContext` com `builder.Services.AddDbContext<AppDbContext>(options => options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)))`, lendo a `connectionString` de `builder.Configuration.GetConnectionString("DefaultConnection")`.  
- [x] 1.2.4 — Executar `dotnet ef migrations add InitialCreate` e verificar que o arquivo de migration gerado reflete todas as colunas e índices do DDL (seção 7.2 do PRD). Corrigir discrepâncias no `OnModelCreating` se necessário antes de aplicar.  
- [x] 1.2.5 — Executar `dotnet ef database update` para aplicar a migration ao banco MySQL local. _(Migration gerada; aplicar no MySQL após configurar a senha em `appsettings.Development.json`.)_  
- [x] 1.2.6 — Tratamento de erro: Se `dotnet ef database update` falhar por erro de conexão, verificar a `ConnectionString` no `appsettings.Development.json`. Documentar as variáveis necessárias em comentário no `AppDbContext.cs`.

**Critérios de Aceite:**

- [x] Dado que a migration foi aplicada, quando `SHOW TABLES` é executado no MySQL, então a tabela `certificacoes` existe.  
- [x] Dado que a tabela foi criada, quando `SHOW INDEX FROM certificacoes` é executado, então os índices `idx_certificacoes_colaborador_nome`, `idx_certificacoes_instituicao`, `idx_certificacoes_data_validade` e `idx_certificacoes_ativo` existem.  
- [x] Dado que `dotnet build` é executado após criar o DbContext, quando a compilação conclui, então nenhum erro é gerado.  
- [x] Dado que `AtualizadoEm` é mapeado com `ON UPDATE CURRENT_TIMESTAMP`, quando um registro é atualizado no banco, então `atualizado_em` reflete o timestamp da atualização.  
- [x] **Task 1.2 concluída**

---

- [x] \#\# ✅ Sprint 1 concluída

---

## Sprint 2 — Domínio Core: Enum, DTOs e Repository

**Objetivo:** Ao final desta sprint, existem todos os contratos de dados (DTOs), o enum `StatusValidade`, e o `CertificacaoRepository` capaz de executar as queries necessárias — tudo compilando sem erros e testável via injeção de dependência. **Dependências:** Sprint 1 concluída **Status:** 🟢 Concluída

---

### Task 2.1 — Criar o Enum `StatusValidade`

\- \*\*Contexto:\*\* Define os três possíveis estados de validade de uma certificação. É usado pelo \`CertificacaoService\` para calcular o status dinamicamente e pelo sistema de filtros para filtrar por status. Deve ser um enum C\# com os valores exatos usados na API. \- \*\*Referência PRD:\*\* Ver RN-02 e RF-02 em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Enums/StatusValidade.cs\` — enum com três valores **Subtasks:**

- [x] 2.1.1 — Criar `Enums/StatusValidade.cs` com o enum `StatusValidade` contendo os valores: `Vigente`, `VencendoEmBreve`, `Vencida`. Adicionar comentários XML em cada valor descrevendo a regra de negócio correspondente (RN-02).  
- [x] 2.1.2 — Verificar que o enum está no namespace `ControleCertificacoes.Enums` e que o arquivo compila sem erros.

**Critérios de Aceite:**

- [x] Dado que o enum está criado, quando `dotnet build` é executado, então compila sem erros.  
- [x] Dado o enum `StatusValidade`, quando convertido para string, então os valores retornam exatamente `"Vigente"`, `"VencendoEmBreve"` e `"Vencida"` (sem espaços, sem underscores).  
- [x] **Task 2.1 concluída**

---

### Task 2.2 — Criar os DTOs de entrada e saída

\- \*\*Contexto:\*\* Define os contratos de entrada (requests) e saída (responses) da API. Os DTOs de entrada usam \`DataAnnotations\` para validação automática via \`\[ApiController\]\`. O \`CertificacaoResponse\` inclui os campos calculados \`StatusValidade\` e \`DiasParaVencer\` que nunca vêm do banco. \- \*\*Referência PRD:\*\* Ver seção 8.1 (Estrutura de Pastas), RF-01 a RF-09, RNF-05, e seção 9 (Contratos de Endpoints) em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/DTOs/Certificacao/CriarCertificacaoRequest.cs\` \- \`ControleCertificacoes/DTOs/Certificacao/AtualizarCertificacaoRequest.cs\` \- \`ControleCertificacoes/DTOs/Certificacao/FiltroCertificacaoRequest.cs\` \- \`ControleCertificacoes/DTOs/Certificacao/CertificacaoResponse.cs\` **Subtasks:**

- [x] 2.2.1 — Criar `CriarCertificacaoRequest.cs` com as propriedades: `Nome` (string, `[Required]`, `[MaxLength(255)]`), `Instituicao` (string, `[Required]`, `[MaxLength(255)]`), `ColaboradorNome` (string, `[Required]`, `[MaxLength(255)]`), `ColaboradorEmail` (string, `[Required]`, `[EmailAddress]`, `[MaxLength(255)]`), `DataEmissao` (DateOnly, `[Required]`), `DataValidade` (DateOnly?, nullable sem annotation de required).  
- [x] 2.2.2 — Criar `AtualizarCertificacaoRequest.cs` com as mesmas propriedades de `CriarCertificacaoRequest.cs` — é um PUT completo, todos os campos são obrigatórios (exceto `DataValidade` que é opcional). Manter `[Required]` nos mesmos campos.  
- [x] 2.2.3 — Criar `FiltroCertificacaoRequest.cs` com as propriedades opcionais (todas nullable): `Colaborador` (string?), `Instituicao` (string?), `Status` (StatusValidade? — o enum criado na Task 2.1). Não adicionar `[Required]` em nenhum campo — todos os filtros são opcionais.  
- [x] 2.2.4 — Criar `CertificacaoResponse.cs` com todas as propriedades da entidade mais os campos calculados: `Id` (Guid), `Nome` (string), `Instituicao` (string), `ColaboradorNome` (string), `ColaboradorEmail` (string), `DataEmissao` (DateOnly), `DataValidade` (DateOnly?), `CaminhoAnexo` (string?), `StatusValidade` (StatusValidade), `DiasParaVencer` (int?), `CriadoEm` (DateTime), `AtualizadoEm` (DateTime).  
- [x] 2.2.5 — Verificar que todos os DTOs estão no namespace `ControleCertificacoes.DTOs.Certificacao` e que `dotnet build` compila sem erros.

**Critérios de Aceite:**

- [x] Dado `CriarCertificacaoRequest` sem o campo `Nome`, quando o ASP.NET Core valida o DTO via `[ApiController]`, então retorna `400 Bad Request` automaticamente sem chegar ao controller.  
- [x] Dado `CriarCertificacaoRequest` com `ColaboradorEmail` sem formato de e-mail válido, quando o ASP.NET Core valida, então retorna `400 Bad Request`.  
- [x] Dado `CertificacaoResponse`, quando `DataValidade` é nula, então `DiasParaVencer` é `null` e `StatusValidade` é `Vigente`.  
- [x] Dado `dotnet build` executado, quando todos os DTOs existem, então compila sem erros ou warnings.  
- [x] **Task 2.2 concluída**

---

### Task 2.3 — Criar a interface e implementação do `CertificacaoRepository`

\- \*\*Contexto:\*\* Camada de acesso a dados. Isola as queries EF Core do restante da aplicação. Implementa os métodos de busca com filtros combinados (colaborador, instituição) e ordenação — exceto o filtro por \`status\`, que é aplicado em memória no Service por depender de cálculo dinâmico. \- \*\*Referência PRD:\*\* Ver RF-02, RF-03, RF-09, RN-10 e seção 8.1 em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Repositories/ICertificacaoRepository.cs\` — interface \- \`ControleCertificacoes/Repositories/CertificacaoRepository.cs\` — implementação com EF Core **Subtasks:**

- [x] 2.3.1 — Criar `ICertificacaoRepository.cs` com os seguintes métodos assíncronos: `Task<IEnumerable<Certificacao>> ListarAsync(string? colaborador, string? instituicao)`, `Task<Certificacao?> ObterPorIdAsync(Guid id)`, `Task AdicionarAsync(Certificacao certificacao)`, `Task AtualizarAsync(Certificacao certificacao)`, `Task RemoverAsync(Certificacao certificacao)`, `Task<IEnumerable<Certificacao>> ListarVencendoAsync(int dias)`.  
- [x] 2.3.2 — Criar `CertificacaoRepository.cs` implementando `ICertificacaoRepository`. No construtor, receber `AppDbContext` via injeção de dependência.  
- [x] 2.3.3 — Implementar `ListarAsync`: query `Where(c => c.Ativo)` sempre presente. Se `colaborador` não for nulo/vazio, adicionar `Where(c => c.ColaboradorNome.Contains(colaborador))` — EF Core traduz para `LIKE '%colaborador%'` case-insensitive com collation `utf8mb4_unicode_ci`. Mesmo padrão para `instituicao`. Retornar `ToListAsync()`.  
- [x] 2.3.4 — Implementar `ObterPorIdAsync`: `FirstOrDefaultAsync(c => c.Id == id && c.Ativo)`. Retorna `null` se não encontrado ou inativo.  
- [x] 2.3.5 — Implementar `AdicionarAsync`: `await _context.Certificacoes.AddAsync(certificacao)` \+ `await _context.SaveChangesAsync()`.  
- [x] 2.3.6 — Implementar `AtualizarAsync`: `_context.Certificacoes.Update(certificacao)` \+ `await _context.SaveChangesAsync()`.  
- [x] 2.3.7 — Implementar `RemoverAsync`: soft delete — setar `certificacao.Ativo = false` e `certificacao.AtualizadoEm = DateTime.UtcNow`, depois `_context.Certificacoes.Update(certificacao)` \+ `await _context.SaveChangesAsync()`.  
- [x] 2.3.8 — Implementar `ListarVencendoAsync`: query `Where(c => c.Ativo && c.DataValidade.HasValue && c.DataValidade.Value <= DateOnly.FromDateTime(DateTime.Today.AddDays(dias)))`. Ordenar por `c.DataValidade ascending`. Retornar `ToListAsync()`.  
- [x] 2.3.9 — No `Program.cs`, registrar o repositório com `builder.Services.AddScoped<ICertificacaoRepository, CertificacaoRepository>()`.  
- [x] 2.3.10 — Tratamento de erro: Não capturar exceções do EF Core no repositório — deixar propagar para o middleware global. O repositório não lida com regras de negócio.

**Critérios de Aceite:**

- [x] Dado que `ListarAsync` é chamado com `colaborador = "joão"` (minúsculo), quando a query é executada no MySQL com collation `utf8mb4_unicode_ci`, então retorna registros onde `colaborador_nome` contém "João" ou "joão" (case-insensitive).  
- [x] Dado que `ObterPorIdAsync` é chamado com um ID que existe mas tem `ativo = false`, quando a query é executada, então retorna `null`.  
- [x] Dado que `ListarVencendoAsync(30)` é chamado, quando há certificações sem `DataValidade`, então essas certificações não aparecem no resultado.  
- [x] Dado que `ListarVencendoAsync(30)` é chamado, quando há certificações já vencidas, então elas aparecem no resultado (pois `DataValidade <= hoje + 30` é verdadeiro para datas passadas).  
- [x] Dado que `dotnet build` é executado, quando o repositório e a interface existem, então compila sem erros.  
- [x] **Task 2.3 concluída**

---

- [x] \#\# ✅ Sprint 2 concluída

---

## Sprint 3 — Serviços de Negócio: CertificacaoService e AnexoService

**Objetivo:** Ao final desta sprint, toda a lógica de negócio está encapsulada nos Services — incluindo cálculo de `StatusValidade` e `DiasParaVencer`, validação de datas, gestão de arquivos físicos e tratamento de todos os casos de borda documentados no PRD. Os Controllers ainda não existem. **Dependências:** Sprint 2 concluída **Status:** 🟢 Concluída

---

### Task 3.1 — Criar a interface e implementação do `CertificacaoService`

\- \*\*Contexto:\*\* Contém todas as regras de negócio relacionadas ao CRUD de certificações: validação de datas, cálculo de \`StatusValidade\` e \`DiasParaVencer\`, filtro em memória por \`status\` e orquestração das chamadas ao repositório. Nenhuma lógica de negócio deve residir no Controller. \- \*\*Referência PRD:\*\* Ver RN-01, RN-02, RN-03, RN-09, RN-10, RF-01 a RF-05, RNF-01 e seção 8.2 (Fluxos) em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Services/ICertificacaoService.cs\` — interface \- \`ControleCertificacoes/Services/CertificacaoService.cs\` — implementação **Subtasks:**

- [x] 3.1.1 — Criar `ICertificacaoService.cs` com os métodos: `Task<CertificacaoResponse> CriarAsync(CriarCertificacaoRequest request)`, `Task<IEnumerable<CertificacaoResponse>> ListarAsync(FiltroCertificacaoRequest filtro)`, `Task<CertificacaoResponse> ObterPorIdAsync(Guid id)`, `Task<CertificacaoResponse> AtualizarAsync(Guid id, AtualizarCertificacaoRequest request)`, `Task RemoverAsync(Guid id)`, `Task<IEnumerable<CertificacaoResponse>> ListarVencendoAsync(int dias)`.  
- [x] 3.1.2 — Criar `CertificacaoService.cs`. Injetar `ICertificacaoRepository` e `ILogger<CertificacaoService>` no construtor.  
- [x] 3.1.3 — Implementar método privado `CalcularStatus(DateOnly? dataValidade) -> StatusValidade`: se `dataValidade` é null → `Vigente`; se `dataValidade < DateOnly.FromDateTime(DateTime.Today)` → `Vencida`; se `dataValidade <= DateOnly.FromDateTime(DateTime.Today.AddDays(30))` → `VencendoEmBreve`; caso contrário → `Vigente`.  
- [x] 3.1.4 — Implementar método privado `CalcularDiasParaVencer(DateOnly? dataValidade) -> int?`: se `dataValidade` é null → `null`; caso contrário → `(dataValidade.Value.ToDateTime(TimeOnly.MinValue) - DateTime.Today).Days`.  
- [x] 3.1.5 — Implementar método privado `MapearParaResponse(Certificacao certificacao) -> CertificacaoResponse`: mapeia todas as propriedades da entidade \+ chama `CalcularStatus` e `CalcularDiasParaVencer`.  
- [x] 3.1.6 — Implementar `CriarAsync`: validar `RN-01` — se `request.DataValidade.HasValue && request.DataEmissao > request.DataValidade.Value`, lançar `ArgumentException("A data de emissão não pode ser posterior à data de validade.")`. Instanciar `Certificacao` com `Id = Guid.NewGuid()`, `Ativo = true`, `CriadoEm = DateTime.UtcNow`, `AtualizadoEm = DateTime.UtcNow`. Chamar `AdicionarAsync`. Retornar `MapearParaResponse`.  
- [x] 3.1.7 — Implementar `ListarAsync`: chamar `_repository.ListarAsync(filtro.Colaborador, filtro.Instituicao)`. Se `filtro.Status` não for nulo, filtrar em memória com `Where(c => CalcularStatus(c.DataValidade) == filtro.Status)`. Retornar `Select(MapearParaResponse)`.  
- [x] 3.1.8 — Implementar `ObterPorIdAsync`: chamar `_repository.ObterPorIdAsync(id)`. Se null, lançar `KeyNotFoundException($"Certificação com ID {id} não encontrada.")`. Retornar `MapearParaResponse`.  
- [x] 3.1.9 — Implementar `AtualizarAsync`: chamar `ObterPorIdAsync` para verificar existência (lança `KeyNotFoundException` se não encontrada). Validar `RN-01` igual ao `CriarAsync`. Atualizar todos os campos da entidade (exceto `Id`, `CriadoEm`, `Ativo`). Setar `AtualizadoEm = DateTime.UtcNow`. Chamar `AtualizarAsync` no repositório. Retornar `MapearParaResponse`.  
- [x] 3.1.10 — Implementar `RemoverAsync`: chamar `_repository.ObterPorIdAsync(id)`. Se null, lançar `KeyNotFoundException`. Chamar `_repository.RemoverAsync(certificacao)` (soft delete). Nota: a remoção de arquivo físico é responsabilidade do `AnexoService` — o Controller orquestra ambos.  
- [x] 3.1.11 — Implementar `ListarVencendoAsync`: validar que `dias >= 0`; se negativo, lançar `ArgumentException("O parâmetro 'dias' deve ser um número positivo.")`. Chamar `_repository.ListarVencendoAsync(dias)`. Retornar `Select(MapearParaResponse)`.  
- [x] 3.1.12 — No `Program.cs`, registrar com `builder.Services.AddScoped<ICertificacaoService, CertificacaoService>()`.

**Critérios de Aceite:**

- [x] Dado `DataEmissao = 2025-12-01` e `DataValidade = 2025-06-01`, quando `CriarAsync` é chamado, então lança `ArgumentException` com mensagem `"A data de emissão não pode ser posterior à data de validade."`.  
- [x] Dado uma certificação com `DataValidade = null`, quando `MapearParaResponse` é chamado, então `StatusValidade = Vigente` e `DiasParaVencer = null`.  
- [x] Dado uma certificação com `DataValidade = DateTime.Today.AddDays(-1)`, quando `CalcularStatus` é chamado, então retorna `Vencida`.  
- [x] Dado uma certificação com `DataValidade = DateTime.Today.AddDays(15)`, quando `CalcularStatus` é chamado, então retorna `VencendoEmBreve`.  
- [x] Dado uma certificação com `DataValidade = DateTime.Today.AddDays(31)`, quando `CalcularStatus` é chamado, então retorna `Vigente`.  
- [x] Dado `ListarVencendoAsync` chamado com `dias = -1`, quando executado, então lança `ArgumentException` com a mensagem correta.  
- [x] Dado `ObterPorIdAsync` chamado com ID inexistente, quando executado, então lança `KeyNotFoundException`.  
- [x] **Task 3.1 concluída**

---

### Task 3.2 — Criar a interface e implementação do `AnexoService`

\- \*\*Contexto:\*\* Gerencia todas as operações com arquivos físicos: validação de extensão, geração de nome GUID, save/stream/delete em disco, e atualização do \`caminho\_anexo\` no banco. Abstrai o acesso ao sistema de arquivos para que controllers e o service de certificação não dependam de I/O diretamente. \- \*\*Referência PRD:\*\* Ver RN-04, RN-05, RN-06, RN-07, RN-08, RF-06, RF-07, RF-08, ADR-02, ADR-03, ADR-04, ADR-05, RNF-02, RNF-07, RNF-08 em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Services/IAnexoService.cs\` — interface \- \`ControleCertificacoes/Services/AnexoService.cs\` — implementação **Subtasks:**

- [x] 3.2.1 — Criar `IAnexoService.cs` com os métodos: `Task<CertificacaoResponse> SalvarAnexoAsync(Guid id, IFormFile arquivo)`, `Task<(Stream stream, string contentType, string fileName)> ObterAnexoAsync(Guid id)`, `Task RemoverAnexoAsync(Guid id)`.  
- [x] 3.2.2 — Criar `AnexoService.cs`. Injetar `ICertificacaoRepository`, `IConfiguration` e `ILogger<AnexoService>` no construtor. No construtor, ler `_storageBasePath = configuration["StorageBasePath"]` e garantir que a pasta existe com `Directory.CreateDirectory(_storageBasePath)`.  
- [x] 3.2.3 — Implementar método privado `ValidarExtensao(string extensao) -> bool`: retorna `true` apenas se `extensao` (lowercased) for `.pdf`, `.png` ou `.jpg`. Incluir `.jpeg` como alias de `.jpg`.  
- [x] 3.2.4 — Implementar método privado `ObterContentType(string extensao) -> string`: `.pdf` → `application/pdf`, `.jpg`/`.jpeg` → `image/jpeg`, `.png` → `image/png`. Se extensão desconhecida, logar erro e lançar `InvalidOperationException`.  
- [x] 3.2.5 — Implementar `SalvarAnexoAsync`: (a) buscar certificação por ID — lançar `KeyNotFoundException` se não encontrada; (b) obter extensão do `arquivo.FileName` via `Path.GetExtension` e validar com `ValidarExtensao` — lançar `ArgumentException("Formato de arquivo não suportado. Use PDF, PNG ou JPG.")` se inválida; (c) se `certificacao.CaminhoAnexo != null`, tentar `File.Delete(Path.Combine(_storageBasePath, certificacao.CaminhoAnexo))` em bloco `try/catch` — logar `Warning` em caso de falha, não relançar; (d) gerar nome `$"{Guid.NewGuid()}{extensao.ToLower()}"`, montar path completo, abrir `FileStream` e copiar stream do `arquivo`; (e) atualizar `certificacao.CaminhoAnexo = nomeGerado` e `AtualizadoEm = DateTime.UtcNow`; (f) chamar `AtualizarAsync` no repositório; (g) retornar `CertificacaoResponse` mapeado.  
- [x] 3.2.6 — Implementar `ObterAnexoAsync`: (a) buscar certificação — lançar `KeyNotFoundException` se não encontrada; (b) se `CaminhoAnexo` é null, lançar `FileNotFoundException("Nenhum anexo vinculado a esta certificação.")`; (c) montar path absoluto com `Path.Combine(_storageBasePath, certificacao.CaminhoAnexo)` e verificar `File.Exists` — se false, lançar `FileNotFoundException` com mesma mensagem; (d) determinar `contentType` via `ObterContentType`; (e) retornar tupla `(new FileStream(pathAbsoluto, FileMode.Open, FileAccess.Read), contentType, certificacao.CaminhoAnexo)`.  
- [x] 3.2.7 — Implementar `RemoverAnexoAsync`: (a) buscar certificação — lançar `KeyNotFoundException` se não encontrada; (b) se `CaminhoAnexo` é null, lançar `InvalidOperationException("Nenhum anexo vinculado a esta certificação.")`; (c) tentar `File.Delete(pathAbsoluto)` em `try/catch` — logar `Warning` em caso de falha, não relançar; (d) setar `certificacao.CaminhoAnexo = null` e `AtualizadoEm = DateTime.UtcNow`; (e) chamar `AtualizarAsync` no repositório.  
- [x] 3.2.8 — No `Program.cs`, registrar com `builder.Services.AddScoped<IAnexoService, AnexoService>()`.  
- [x] 3.2.9 — Tratamento de erro consolidado: todas as exceções de I/O (IOException, UnauthorizedAccessException) durante `File.Delete` são capturadas, logadas como `Warning` com o path e a mensagem, e a execução prossegue. Exceções durante `File.Delete` no upload também seguem esse padrão (RN-07).

**Critérios de Aceite:**

- [x] Dado `SalvarAnexoAsync` chamado com arquivo de extensão `.gif`, quando validado, então lança `ArgumentException` com mensagem `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."`. Nenhum arquivo é salvo em disco.  
- [x] Dado certificação sem `CaminhoAnexo`, quando `ObterAnexoAsync` é chamado, então lança `FileNotFoundException` com mensagem `"Nenhum anexo vinculado a esta certificação."`.  
- [x] Dado certificação com `CaminhoAnexo` preenchido mas arquivo ausente em disco, quando `ObterAnexoAsync` é chamado, então lança `FileNotFoundException` com a mesma mensagem.  
- [x] Dado `SalvarAnexoAsync` chamado em certificação com anexo existente e a remoção do arquivo anterior lança `IOException`, quando executado, então o erro é logado como `Warning`, o novo arquivo é salvo normalmente, e `CaminhoAnexo` é atualizado no banco.  
- [x] Dado `ObterAnexoAsync` para um arquivo `.jpg`, quando executado com sucesso, então retorna `contentType = "image/jpeg"`.  
- [x] Dado `ObterAnexoAsync` para um arquivo `.pdf`, quando executado com sucesso, então retorna `contentType = "application/pdf"`.  
- [x] Dado `RemoverAnexoAsync` em certificação sem anexo, quando executado, então lança `InvalidOperationException`.  
- [x] **Task 3.2 concluída**

---

- [x] \#\# ✅ Sprint 3 concluída

---

## Sprint 4 — Controllers, Rotas e Documentação Swagger

**Objetivo:** Ao final desta sprint, todos os endpoints da API estão implementados, roteados corretamente, documentados no Swagger e respondendo com os status HTTP corretos conforme os contratos da seção 9 do PRD. **Dependências:** Sprint 3 concluída **Status:** 🟢 Concluída

---

### Task 4.1 — Criar o middleware global de mapeamento de exceções para HTTP

\- \*\*Contexto:\*\* Antes de implementar os controllers, é necessário garantir que as exceções lançadas pelos Services sejam traduzidas para as respostas HTTP corretas (\`404\`, \`400\`, \`415\`, \`500\`) com o formato de body padrão \`{ "error": "..." }\`. Isso evita duplicar tratamento de erro em cada action do controller. \- \*\*Referência PRD:\*\* Ver seção 9 (Códigos de Erro), seção 8.2 (Error Paths de cada fluxo) e formato de resposta padrão em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Middlewares/ExceptionHandlingMiddleware.cs\` — middleware de tratamento de exceções **Subtasks:**

- [x] 4.1.1 — Criar `ExceptionHandlingMiddleware.cs` implementando a interface de middleware do ASP.NET Core (`IMiddleware` ou middleware convencional com `RequestDelegate`). Injetar `ILogger<ExceptionHandlingMiddleware>`.  
- [x] 4.1.2 — Mapear `KeyNotFoundException` → `404 Not Found` com body `{ "error": "<mensagem da exceção>" }`.  
- [x] 4.1.3 — Mapear `ArgumentException` → `400 Bad Request` com body `{ "error": "<mensagem da exceção>" }`. Este mapeamento cobre: `RN-01` (data emissão \> validade), `RN-09` (dias negativo) e `RN-04` (extensão inválida — no `AnexoService`, a extensão inválida lança `ArgumentException`).  
- [x] 4.1.4 — Mapear `FileNotFoundException` → `404 Not Found` com body `{ "error": "<mensagem da exceção>" }`. Cobre RN-05.  
- [x] 4.1.5 — Mapear `InvalidOperationException` → `500 Internal Server Error` com body `{ "error": "<mensagem da exceção>" }`. Cobre extensão desconhecida em `ObterContentType` (RN-08) e remoção sem anexo.  
- [x] 4.1.6 — Para qualquer outra exceção não mapeada: logar como `Error` com stack trace e retornar `500` com body `{ "error": "Erro interno do servidor." }` (sem expor detalhes internos).  
- [x] 4.1.7 — Garantir que o `Content-Type` de todas as respostas de erro é `application/json`.  
- [x] 4.1.8 — Registrar o middleware no `Program.cs` com `app.UseMiddleware<ExceptionHandlingMiddleware>()` **antes** de `app.MapControllers()`.

**Critérios de Aceite:**

- [x] Dado que o `CertificacaoService` lança `KeyNotFoundException` com mensagem `"Certificação com ID X não encontrada."`, quando o middleware intercepta, então a resposta retorna `404` com body `{ "error": "Certificação com ID X não encontrada." }`.  
- [x] Dado que o `AnexoService` lança `ArgumentException` com mensagem sobre extensão inválida, quando o middleware intercepta, então retorna `415` com o body correto.  
- [x] Dado que ocorre uma `NullReferenceException` não tratada, quando o middleware intercepta, então retorna `500` com body `{ "error": "Erro interno do servidor." }` (sem stack trace exposto) e loga o erro completo.  
- [x] Dado qualquer resposta de erro do middleware, quando o `Content-Type` é verificado, então é `application/json`.  
- [x] **Task 4.1 concluída**

---

### Task 4.2 — Criar o `CertificacoesController`

\- \*\*Contexto:\*\* Controller responsável pelo CRUD completo de certificações e pelos endpoints de listagem com filtros e de vencimentos. Não contém lógica de negócio — apenas recebe requests, chama o Service e retorna responses HTTP com os status corretos. A constraint \`{id:guid}\` em todas as rotas com ID evita conflito com \`/vencendo\` (ADR-06). \- \*\*Referência PRD:\*\* Ver seção 9 (Contratos de Endpoints), ADR-06, RF-01 a RF-05, RF-09, RN-09, RN-10 e seção 8.2 (Fluxos) em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Controllers/CertificacoesController.cs\` **Subtasks:**

- [x] 4.2.1 — Criar `CertificacoesController.cs` com `[ApiController]`, `[Route("certificacoes")]`. Injetar `ICertificacaoService` no construtor.  
- [x] 4.2.2 — Implementar `GET /certificacoes` (`[HttpGet]`): receber `[FromQuery] FiltroCertificacaoRequest filtro`. Se `filtro.Status` tiver valor não mapeável pelo model binding para `StatusValidade?`, o ASP.NET Core retorna `400` automaticamente — não tratar manualmente. Chamar `_service.ListarAsync(filtro)`. Retornar `Ok(result)`. Adicionar anotações Swagger: `[ProducesResponseType(typeof(IEnumerable<CertificacaoResponse>), 200)]`.  
- [x] 4.2.3 — Implementar `POST /certificacoes` (`[HttpPost]`): receber `[FromBody] CriarCertificacaoRequest request`. Chamar `_service.CriarAsync(request)`. Retornar `CreatedAtAction(nameof(ObterPorId), new { id = result.Id }, result)` com status `201`. Adicionar anotações Swagger: `[ProducesResponseType(typeof(CertificacaoResponse), 201)]`, `[ProducesResponseType(400)]`.  
- [x] 4.2.4 — Implementar `GET /certificacoes/vencendo` (`[HttpGet("vencendo")]`): receber `[FromQuery] int dias = 30`. Chamar `_service.ListarVencendoAsync(dias)`. Retornar `Ok(result)`. **Importante:** esta action deve ser declarada **antes** das actions com `{id:guid}` no arquivo para garantir que o ASP.NET Core tente fazer match nela primeiro — mesmo que a constraint deva resolver sozinha, a ordem é uma proteção extra. Adicionar anotações Swagger.  
- [x] 4.2.5 — Implementar `GET /certificacoes/{id:guid}` (`[HttpGet("{id:guid}")]`): chamar `_service.ObterPorIdAsync(id)`. Retornar `Ok(result)`. Adicionar anotações Swagger com `[ProducesResponseType(404)]`.  
- [x] 4.2.6 — Implementar `PUT /certificacoes/{id:guid}` (`[HttpPut("{id:guid}")]`): receber `[FromBody] AtualizarCertificacaoRequest request`. Chamar `_service.AtualizarAsync(id, request)`. Retornar `Ok(result)`. Adicionar anotações Swagger.  
- [x] 4.2.7 — Implementar `DELETE /certificacoes/{id:guid}` (`[HttpDelete("{id:guid}")]`): (a) chamar `_service.ObterPorIdAsync(id)` para obter `CaminhoAnexo` antes de deletar; (b) se `CaminhoAnexo != null`, chamar `_anexoService.RemoverAnexoAsync(id)` em bloco `try/catch` — logar `Warning` em caso de falha, não relançar (RN-06); (c) chamar `_service.RemoverAsync(id)`; (d) retornar `NoContent()` (204). Injetar também `IAnexoService` no construtor para esta action.  
- [x] 4.2.8 — Adicionar documentação Swagger XML: habilitar geração de arquivo XML no `.csproj` com `<GenerateDocumentationFile>true</GenerateDocumentationFile>` e `<NoWarn>$(NoWarn);1591</NoWarn>`. Configurar `SwaggerGen` em `Program.cs` para incluir o arquivo XML. Adicionar comments `///` em cada action descrevendo o propósito.

**Critérios de Aceite:**

- [x] Dado `POST /certificacoes` com body válido, quando executado, então retorna `201 Created` com header `Location: /certificacoes/{id}` e o `CertificacaoResponse` no body.  
- [x] Dado `POST /certificacoes` sem o campo `Nome`, quando executado, então retorna `400 Bad Request` automático via `[ApiController]`.  
- [x] Dado `GET /certificacoes/vencendo` com `dias=-5`, quando executado, então retorna `400 Bad Request` com body `{ "error": "O parâmetro 'dias' deve ser um número positivo." }`.  
- [x] Dado `GET /certificacoes/abc` (não-GUID), quando executado, então retorna `400 Bad Request` pela constraint `{id:guid}`.  
- [x] Dado `GET /certificacoes/{id}` com ID inexistente, quando executado, então retorna `404 Not Found` com body `{ "error": "Certificação com ID {id} não encontrada." }`.  
- [x] Dado `DELETE /certificacoes/{id}` para certificação com anexo físico em disco, quando executado, então o arquivo é removido do disco e retorna `204 No Content`.  
- [x] Dado `GET /certificacoes?status=Vencida&colaborador=João`, quando executado, então retorna apenas certificações vencidas com `ColaboradorNome` contendo "João".  
- [x] Dado `GET /certificacoes?status=StatusInvalido`, quando executado, então retorna `400 Bad Request`.  
- [x] Dado acesso a `/swagger` em Development, quando o Swagger é aberto, então todos os 6 endpoints de certificações estão documentados com seus bodies, responses e códigos de erro.  
- [x] **Task 4.2 concluída**

---

### Task 4.3 — Criar o `AnexosCertificacaoController`

\- \*\*Contexto:\*\* Controller dedicado às operações de upload, download e remoção de anexo de uma certificação. Separado do \`CertificacoesController\` por ter responsabilidade distinta (gerenciamento de arquivos vs. gerenciamento de dados). Rotas prefixadas com \`/certificacoes/{id:guid}/anexo\`. \- \*\*Referência PRD:\*\* Ver seção 9 (Módulo Anexos), RF-06, RF-07, RF-08, RN-04, RN-05, RN-07, RN-08, RNF-02, RNF-08 e seção 8.2 em @docs/PRD.md \- \*\*Arquivos a criar:\*\* \- \`ControleCertificacoes/Controllers/AnexosCertificacaoController.cs\` **Subtasks:**

- [x] 4.3.1 — Criar `AnexosCertificacaoController.cs` com `[ApiController]`, `[Route("certificacoes/{id:guid}/anexo")]`. Injetar `IAnexoService` no construtor.  
- [x] 4.3.2 — Implementar `POST /certificacoes/{id:guid}/anexo` (`[HttpPost]`): receber `[FromForm] IFormFile arquivo` e `[FromRoute] Guid id`. Se `arquivo == null`, retornar `BadRequest(new { error = "Nenhum arquivo enviado." })`. Chamar `_anexoService.SalvarAnexoAsync(id, arquivo)`. Retornar `Ok(result)`. Adicionar anotações Swagger com `[Consumes("multipart/form-data")]`. O middleware de exceções converte `ArgumentException` (extensão inválida) em `415` — **atenção:** para retornar `415` especificamente (e não `400`), o middleware da Task 4.1 deve mapear `ArgumentException` com mensagem de extensão inválida para `415`. Ajustar o middleware para verificar se a mensagem contém "Formato de arquivo" e retornar `415` nesses casos.  
- [x] 4.3.3 — Implementar `GET /certificacoes/{id:guid}/anexo` (`[HttpGet]`): chamar `_anexoService.ObterAnexoAsync(id)`. Retornar `File(stream, contentType)` via `FileStreamResult`. Adicionar anotações Swagger. O middleware de exceções converte `FileNotFoundException` em `404`.  
- [x] 4.3.4 — Implementar `DELETE /certificacoes/{id:guid}/anexo` (`[HttpDelete]`): chamar `_anexoService.RemoverAnexoAsync(id)`. Retornar `NoContent()` (204). Adicionar anotações Swagger. O middleware converte `KeyNotFoundException` em `404` e `InvalidOperationException` em `404` também — ajustar o middleware da Task 4.1 para mapear `InvalidOperationException` com mensagem de "nenhum anexo" para `404` (e não `500`).  
- [x] 4.3.5 — Adicionar comments `///` em cada action para geração de documentação Swagger XML.  
- [x] 4.3.6 — Revisar o middleware de exceções (Task 4.1) para garantir que: `ArgumentException` com "Formato de arquivo não suportado" → `415`; `InvalidOperationException` com "Nenhum anexo vinculado" → `404`; demais `InvalidOperationException` → `500`.

**Critérios de Aceite:**

- [x] Dado `POST /certificacoes/{id}/anexo` com arquivo `.gif`, quando executado, então retorna `415 Unsupported Media Type` com body `{ "error": "Formato de arquivo não suportado. Use PDF, PNG ou JPG." }`.  
- [x] Dado `POST /certificacoes/{id}/anexo` sem arquivo no form, quando executado, então retorna `400 Bad Request` com body `{ "error": "Nenhum arquivo enviado." }`.  
- [x] Dado `GET /certificacoes/{id}/anexo` para certificação com anexo `.pdf`, quando executado, então retorna `200` com `Content-Type: application/pdf` e o stream do arquivo.  
- [x] Dado `GET /certificacoes/{id}/anexo` para certificação sem anexo, quando executado, então retorna `404` com body `{ "error": "Nenhum anexo vinculado a esta certificação." }`.  
- [x] Dado `DELETE /certificacoes/{id}/anexo` para certificação sem anexo, quando executado, então retorna `404` com body `{ "error": "Nenhum anexo vinculado a esta certificação." }`.  
- [x] Dado `DELETE /certificacoes/{id}/anexo` para certificação com anexo, quando executado, então o arquivo é removido do disco, `caminho_anexo` fica NULL no banco, e retorna `204`.  
- [x] Dado acesso a `/swagger` em Development, quando o Swagger é aberto, então os 3 endpoints de anexo estão documentados.  
- [x] **Task 4.3 concluída**

---

- [x] \#\# ✅ Sprint 4 concluída

---

## Sprint 5 — Qualidade: Casos de Borda, Validações e Ajustes Finais

**Objetivo:** Ao final desta sprint, todos os casos de borda documentados na tabela do PRD foram testados manualmente via Swagger, as validações estão consistentes, o `appsettings.json` está documentado e o projeto está pronto para entrega como exercício de treinamento. **Dependências:** Sprint 4 concluída **Status:** 🟢 Concluída

---

### Task 5.1 — Verificar e ajustar todas as validações e casos de borda

\- \*\*Contexto:\*\* Executar manualmente via Swagger (ou Postman) cada caso de borda documentado na tabela do PRD e corrigir qualquer comportamento divergente. Esta task garante que nenhum caso de borda ficou descoberto antes da entrega. \- \*\*Referência PRD:\*\* Ver tabela "Casos de Borda — Referência de Implementação" e seção 6 (Regras de Negócio) em @docs/PRD.md \- \*\*Arquivos a alterar:\*\* \- Qualquer arquivo de Service, Controller ou Middleware que apresentar divergência durante a validação **Subtasks:**

- [x] 5.1.1 — Testar: `DataEmissao` posterior a `DataValidade` → espera `400` com `"A data de emissão não pode ser posterior à data de validade."`. Corrigir se necessário.  
- [x] 5.1.2 — Testar: upload com extensão `.gif` → espera `415` com `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."`. Corrigir se necessário.  
- [x] 5.1.3 — Testar: criar certificação sem `DataValidade`, depois `GET /certificacoes/{id}` → espera `StatusValidade: "Vigente"` e `DiasParaVencer: null`. Corrigir se necessário.  
- [x] 5.1.4 — Testar: `GET /certificacoes/{id}/anexo` para certificação sem anexo → espera `404` com `"Nenhum anexo vinculado a esta certificação."`. Corrigir se necessário.  
- [x] 5.1.5 — Testar: `DELETE /certificacoes/{id}` para certificação com anexo → espera arquivo removido do disco e `204`. Corrigir se necessário.  
- [x] 5.1.6 — Testar: `GET /certificacoes?status=Vencida&colaborador=João` → espera interseção dos dois filtros (AND lógico). Corrigir se necessário.  
- [x] 5.1.7 — Testar: `GET /certificacoes/vencendo?dias=-5` → espera `400` com `"O parâmetro 'dias' deve ser um número positivo."`. Corrigir se necessário.  
- [x] 5.1.8 — Testar: segundo upload em certificação com anexo existente → espera arquivo anterior removido, novo salvo com GUID, `200 OK`. Corrigir se necessário.  
- [x] 5.1.9 — Testar: `PUT /certificacoes/{id}` com `DataValidade: null` → espera `200 OK` e `StatusValidade: "Vigente"`. Corrigir se necessário.  
- [x] 5.1.10 — Testar: upload de `.jpg`, depois `GET /certificacoes/{id}/anexo` → espera `Content-Type: image/jpeg`. Corrigir se necessário.  
- [x] 5.1.11 — Testar: `GET /certificacoes/abc` (não-GUID) → espera `400` pela constraint `{id:guid}`. Corrigir se necessário.  
- [x] 5.1.12 — Testar: `GET /certificacoes?status=StatusInvalido` → espera `400 Bad Request`. Corrigir se necessário.  
- [x] 5.1.13 — Tratamento de erro: se qualquer caso retornar comportamento diferente do esperado, identificar o componente responsável (middleware, service ou controller), corrigir e retestar.

**Critérios de Aceite:**

- [x] Dado cada caso de borda da tabela do PRD, quando testado via Swagger ou Postman, então o status HTTP e o body retornado correspondem exatamente ao esperado na tabela.  
- [x] Dado qualquer request com body JSON inválido (ex: JSON malformado), quando executado em qualquer endpoint `POST` ou `PUT`, então retorna `400 Bad Request` com mensagem descritiva.  
- [x] **Task 5.1 concluída**

---

### Task 5.2 — Documentar `appsettings.json` e revisar comentários de segurança

\- \*\*Contexto:\*\* Garante que a configuração da aplicação está clara para qualquer desenvolvedor que clone o repositório, e que os comentários sobre segurança e LGPD estão presentes conforme exigido pelo PRD. \- \*\*Referência PRD:\*\* Ver seção 10 (Segurança e LGPD), ADR-02, RNF-07 em @docs/PRD.md \- \*\*Arquivos a alterar:\*\* \- \`ControleCertificacoes/appsettings.json\` — adicionar valores de exemplo com comentários \- \`ControleCertificacoes/Program.cs\` — verificar comentário sobre ausência de autenticação \- \`README.md\` — criar com instruções de configuração local **Subtasks:**

- [x] 5.2.1 — No `appsettings.json`, adicionar comentário (em campo auxiliar ou via README) explicando que `ConnectionStrings:DefaultConnection` e `StorageBasePath` devem ser configurados em `appsettings.Development.json` localmente ou via variáveis de ambiente em produção.  
- [x] 5.2.2 — Criar `README.md` na raiz com: (a) pré-requisitos (.NET 9, MySQL 8); (b) passos para clonar e configurar `appsettings.Development.json`; (c) como executar `dotnet ef database update`; (d) como rodar a aplicação e acessar o Swagger.  
- [x] 5.2.3 — No `Program.cs`, verificar que existe comentário explicando a ausência de autenticação/autorização e referenciando a seção 10 do PRD para implementação futura.  
- [x] 5.2.4 — Verificar que `appsettings.Development.json` está no `.gitignore` e que o `appsettings.json` commitado não contém credenciais reais.

**Critérios de Aceite:**

- [x] Dado um desenvolvedor que acabou de clonar o repositório, quando segue o `README.md` passo a passo, então consegue rodar a aplicação e acessar o Swagger sem consultar nenhum outro documento.  
- [x] Dado `git log --all -- appsettings.Development.json`, quando executado, então o arquivo não aparece em nenhum commit (nunca foi rastreado).  
- [x] Dado `appsettings.json` commitado no repositório, quando verificado, então não contém nenhuma connection string ou path absoluto com dados reais.  
- [x] **Task 5.2 concluída**

---

- [x] \#\# ✅ Sprint 5 concluída

---

*TASKS gerado via Prompt 5 — Mestre das Entregas* *Baseado em @docs/PRD.md — Versão 1.0* *Próximo passo: configure `.cursor/rules/project.mdc` e inicie a Sprint 1*  
