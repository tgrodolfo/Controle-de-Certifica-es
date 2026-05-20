# PRD — Controle de Certificações

**Versão:** 1.0 **Status:** Aguardando assinatura **Gerado via:** Processo SDD — Spec-Driven Development **Referência:** Proposta validada pelo Guardião do Projeto

---

## 1\. Visão Geral

- **Problema:** Empresas acumulam certificações profissionais de colaboradores sem visibilidade centralizada sobre validade, documentação comprobatória e status — gerando risco de operar com certificações vencidas sem perceber.  
- **Solução:** API REST em C\# .NET 9 com frontend React ou Angular para registro, acompanhamento e download de certificações, com cálculo dinâmico de status de validade e alertas de vencimento próximo.  
- **Público-alvo:** RH e gestores que precisam auditar credenciais da equipe. Contexto de uso: projeto de treinamento técnico para desenvolvedores C\# .NET.  
- **Proposta de valor:** Centraliza certificações, calcula status automaticamente e disponibiliza o certificado digital para download — eliminando planilhas manuais e controle por e-mail.  
- **Modelo de negócio:** Projeto de treinamento técnico. Valor medido por completude dos entregáveis e aderência aos critérios de avaliação.  
- **Critério de sucesso:** Todos os entregáveis implementados e todos os casos de borda documentados respondendo com o comportamento esperado — validado em 4 a 6 horas de desenvolvimento.

**Dentro do escopo:**

- CRUD completo de certificações  
- Upload, download e remoção de certificado digital (PDF, PNG, JPG)  
- Listagem com filtros combinados por colaborador, instituição e status  
- Endpoint `/certificacoes/vencendo` com parâmetro `dias` (padrão: 30\)  
- Cálculo dinâmico de `StatusValidade` e `DiasParaVencer` no Service  
- Documentação Swagger/OpenAPI de todos os endpoints  
- Validações via `DataAnnotations`

**Fora do escopo:**

- Autenticação e autorização — adicionaria complexidade sem agregar ao objetivo de treinamento  
- Entidade `Colaborador` como domínio próprio — colaborador é campo livre (nome \+ e-mail); evita escopo inflado  
- Notificações por e-mail de vencimento — lógica assíncrona fora do objetivo do exercício  
- Armazenamento em nuvem (S3, Azure Blob) — substituído por pasta local `Storage/` para simplificar  
- Paginação na listagem — não mencionada nos entregáveis; pode ser adicionada em evolução futura

---

## 2\. Stack Tecnológica

| Camada | Tecnologia | Versão | Justificativa |
| :---- | :---- | :---- | :---- |
| Backend | C\# / ASP.NET Core Web API | .NET 9 | Stack definida pelo projeto de treinamento; maturidade e suporte LTS |
| Frontend | React ou Angular (à escolha) | — | Ambos mencionados na proposta; usar o que o desenvolvedor já domina |
| Banco | MySQL | 8 | Decisão explícita do projeto; ambiente local já disponível |
| ORM | Entity Framework Core | 9 | Integração nativa com .NET; migrations simples para o escopo |
| Provider | Pomelo.EntityFrameworkCore.MySql | — | Provider mais maduro para MySQL com EF Core |
| Armazenamento | Sistema de arquivos local (`Storage/`) | — | Suficiente para o volume e contexto; sem dependência de serviço externo |
| Documentação | Swashbuckle.AspNetCore (Swagger) | — | Entregável explícito no documento |
| Validação | DataAnnotations (obrigatório) | — | Exigido na proposta; padrão do ecossistema .NET |

---

## 3\. Decisões Arquiteturais (ADRs)

### ADR-01: Colaborador como campo livre, não como entidade

- **Decisão:** `ColaboradorNome` (VARCHAR 255 NOT NULL) e `ColaboradorEmail` (VARCHAR 255 NOT NULL) são armazenados diretamente na tabela `certificacoes` como strings simples.  
- **Por quê:** O escopo é de treinamento técnico; modelar `Colaborador` como entidade própria adicionaria joins, endpoints adicionais e seed data sem agregar ao objetivo de aprendizado.  
- **Alternativa descartada:** Entidade `colaboradores` com FK em `certificacoes` — descartada por inflação de escopo.  
- **Consequências:** Não há validação de existência do colaborador. Erros de digitação em nome ou e-mail não são detectados pelo sistema. Aceitável para o escopo declarado.

### ADR-02: Armazenamento local de arquivos em `Storage/`

- **Decisão:** Arquivos de certificado são salvos em pasta `Storage/` local no servidor. O caminho relativo é persistido em `caminho_anexo`. O path absoluto é reconstruído via configuração em `appsettings.json` (chave `StorageBasePath`) — nunca hardcoded.  
- **Por quê:** Elimina dependência de serviço externo (S3, Azure Blob) que adicionaria custo e configuração fora do foco do exercício.  
- **Alternativa descartada:** Azure Blob Storage — descartado por complexidade e custo desnecessários para o contexto.  
- **Consequências:** Não é horizontalmente escalável (arquivos presos em um servidor). Para produção futura, a abstração `IAnexoService` permite trocar a implementação sem alterar controllers ou services de negócio.

### ADR-03: Nome de arquivo gerado via GUID

- **Decisão:** O `AnexoService` gera o nome do arquivo com `Guid.NewGuid().ToString() + extensão`. O nome original do arquivo não é preservado em disco.  
- **Por quê:** Evita colisão de nomes, garante unicidade e previne path traversal. Dois uploads simultâneos para a mesma certificação não geram sobreposição silenciosa.  
- **Alternativa descartada:** Usar nome original do arquivo — descartada por risco de colisão e vulnerabilidade de segurança.  
- **Consequências:** O download não preserva o nome original. Aceitável — o `Content-Disposition` pode ser ajustado para nomear o arquivo no download sem precisar do nome original em disco.

### ADR-04: Sobrescrita de anexo no segundo upload

- **Decisão:** Segundo upload em uma certificação que já possui anexo remove o arquivo anterior e salva o novo. Não há histórico de versões de arquivo.  
- **Por quê:** Mais simples e intuitivo do que exigir remoção prévia explícita; evita estado inconsistente com múltiplos arquivos para uma mesma certificação.  
- **Alternativa descartada:** Bloquear segundo upload com `409 Conflict` — descartada por piorar a UX sem benefício real no escopo.  
- **Consequências:** Histórico de arquivos anteriores é perdido. Aceitável — não há requisito de versionamento de anexos.

### ADR-05: Falha na remoção de arquivo físico não bloqueia exclusão do registro

- **Decisão:** Se a exclusão física do arquivo falhar (permissão, arquivo já ausente), o sistema loga o erro e prossegue com a exclusão do registro no banco, retornando `204 No Content`.  
- **Por quê:** Arquivo órfão é problema de infraestrutura, não de negócio. Bloquear a exclusão do registro por causa de falha de I/O cria estado inconsistente pior (registro sem possibilidade de exclusão).  
- **Alternativa descartada:** Retornar `500` na falha de remoção física — descartada por prender o usuário em estado irrecuperável.  
- **Consequências:** Arquivos órfãos podem acumular em `Storage/`. Mitigado por job de limpeza em evolução futura.

### ADR-06: Constraint de rota `{id:guid}` para resolver ambiguidade com `/vencendo`

- **Decisão:** Todos os endpoints que recebem `{id}` devem usar a constraint `[HttpGet("{id:guid}")]`. A rota `/certificacoes/vencendo` não recebe `{id}` e é declarada sem constraint.  
- **Por quê:** A constraint de tipo faz o ASP.NET Core rejeitar qualquer string não-GUID na rota `{id}`, eliminando o conflito de roteamento com `/vencendo` independente da ordem de declaração no controller.  
- **Alternativa descartada:** Ordenar manualmente os endpoints no controller — descartada por ser frágil e dependente de ordem de declaração.  
- **Consequências:** Requisições com `id` não-GUID retornam `400` automaticamente antes de chegar ao controller.

---

## 4\. Requisitos Funcionais

### Módulo — Certificações (CRUD)

- **RF-01:** O sistema deve permitir registrar uma certificação com nome da certificação, instituição emissora, nome do colaborador, e-mail do colaborador, data de emissão e data de validade opcional.  
- **RF-02:** O sistema deve retornar a lista de certificações com suporte a filtros combinados por `colaborador` (busca parcial case-insensitive no nome), `instituicao` (busca parcial case-insensitive) e `status` (enum: `Vigente`, `VencendoEmBreve`, `Vencida`). Filtros combinados aplicam interseção (AND lógico). Cada item da lista segue o contrato `CertificacaoResponse`, incluindo `caminhoAnexo` (seção 9.3).  
- **RF-03:** O sistema deve retornar os dados de uma certificação específica por ID (UUID), incluindo `StatusValidade`, `DiasParaVencer` (calculados dinamicamente no Service) e `CaminhoAnexo` (indicador de existência do certificado digital — ver RF-10).  
- **RF-04:** O sistema deve permitir atualizar os dados de uma certificação existente via `PUT`, substituindo todos os campos fornecidos no body.  
- **RF-05:** O sistema deve permitir remover uma certificação por ID. Se houver anexo físico vinculado (`caminho_anexo` não nulo), o arquivo deve ser removido do disco antes da exclusão do registro no banco.

### Módulo — Anexos

- **RF-06:** O sistema deve permitir o upload de um arquivo (PDF, PNG ou JPG) como certificado digital vinculado a uma certificação existente. Se já existir um anexo, o anterior deve ser removido e substituído pelo novo.  
- **RF-07:** O sistema deve permitir o download do arquivo de certificado vinculado a uma certificação, retornando o stream do arquivo com `Content-Type` correto baseado na extensão.  
- **RF-08:** O sistema deve permitir remover o anexo de uma certificação sem excluir o registro da certificação. O arquivo físico deve ser removido do disco e `caminho_anexo` deve ser definido como `NULL` no banco.  
- **RF-10:** O sistema deve incluir o campo `caminhoAnexo` em **toda** resposta `CertificacaoResponse` (listagem, detalhe, criação, atualização e pós-upload). `caminhoAnexo: null` indica que não há certificado digital vinculado; valor preenchido (ex.: `"3f2a1b9c-....pdf"`) indica que existe anexo. O valor exposto é apenas o **nome relativo do arquivo em disco** (GUID + extensão) — **não** é URL pública e **não** deve ser usado pelo cliente para montar link de download. O acesso ao binário do certificado é **exclusivamente** via `GET /certificacoes/{id}/anexo` (ver seção 9.4).

### Módulo — Vencimentos

- **RF-09:** O sistema deve expor o endpoint `GET /certificacoes/vencendo` que retorna certificações com `DataValidade` menor ou igual a `DateTime.Today.AddDays(dias)` — incluindo todas as já vencidas. O parâmetro `dias` é query param opcional com padrão de 30\. Valor negativo ou não numérico retorna `400 Bad Request`.

---

## 5\. Requisitos Não-Funcionais

- **RNF-01 — Campos calculados:** `StatusValidade` e `DiasParaVencer` devem ser calculados no `CertificacaoService` a partir de `DataValidade` e `DateTime.Today`. Nunca devem ser persistidos no banco de dados.  
- **RNF-02 — Validação de extensão no upload:** O `AnexoService` deve validar a extensão do arquivo (`.pdf`, `.png`, `.jpg`) antes de qualquer operação de I/O. Extensões inválidas devem resultar em `415 Unsupported Media Type` retornado pelo controller.  
- **RNF-03 — Integridade de arquivos na exclusão:** A remoção de uma certificação deve tentar remover o arquivo físico antes da exclusão do registro. Falha na remoção física deve ser logada e não deve bloquear a exclusão do registro.  
- **RNF-04 — Documentação Swagger:** Todos os endpoints devem estar documentados via Swashbuckle com exemplos de request e response acessíveis em `/swagger` em ambiente de desenvolvimento.  
- **RNF-05 — Validação de DTOs com DataAnnotations:** Todos os DTOs de entrada devem usar `DataAnnotations` para validação de campos obrigatórios (`[Required]`), formato de e-mail (`[EmailAddress]`) e tamanho máximo (`[MaxLength]`). O ASP.NET Core deve retornar `400 Bad Request` automaticamente para DTOs inválidos via `[ApiController]`.  
- **RNF-06 — Separação de responsabilidades:** Regras de negócio residem exclusivamente nos Services (`CertificacaoService`, `AnexoService`). Controllers apenas recebem requests HTTP, chamam services e retornam responses HTTP.  
- **RNF-07 — `StorageBasePath` via configuração:** O caminho base da pasta `Storage/` deve ser lido de `appsettings.json` (chave `StorageBasePath`). Nunca deve ser hardcoded no código.  
- **RNF-08 — `Content-Type` no download:** O download de anexo deve retornar `Content-Type` correto: `.pdf` → `application/pdf`, `.jpg` → `image/jpeg`, `.png` → `image/png`. Nunca retornar `application/octet-stream`.

---

## 6\. Regras de Negócio

### Módulo — Validade

**RN-01:** `DataEmissao` não pode ser posterior a `DataValidade` quando `DataValidade` for fornecida.

- Happy Path: `DataEmissao <= DataValidade` ou `DataValidade` é nula → criação/atualização prossegue normalmente.  
- Error Path: `DataEmissao > DataValidade` → retorna `400 Bad Request` com body `{ "error": "A data de emissão não pode ser posterior à data de validade." }`.

**RN-02:** `StatusValidade` é calculado dinamicamente no `CertificacaoService` com base em `DataValidade` e `DateTime.Today`:

- `Vigente` → `DataValidade` é nula ou `DataValidade > DateTime.Today.AddDays(30)`.  
- `VencendoEmBreve` → `DataValidade >= DateTime.Today` e `DataValidade <= DateTime.Today.AddDays(30)`.  
- `Vencida` → `DataValidade < DateTime.Today`.  
- Happy Path: Service calcula e popula `StatusValidade` no `CertificacaoResponse`.  
- Error Path: N/A — `DataValidade` nula sempre resulta em `StatusValidade = Vigente`.

**RN-03:** `DiasParaVencer` é calculado como `(DataValidade.Value - DateTime.Today).Days`.

- Happy Path: retorna número inteiro de dias restantes (negativo se já vencida).  
- Error Path: `DataValidade` nula → retorna `null` no campo `DiasParaVencer` do response.

### Módulo — Anexos

**RN-04:** Somente arquivos com extensão `.pdf`, `.png` ou `.jpg` são aceitos no upload.

- Happy Path: extensão válida → `AnexoService` salva o arquivo em `Storage/{guid}.{ext}` e atualiza `caminho_anexo` no banco.  
- Error Path: extensão inválida → controller retorna `415 Unsupported Media Type` com body `{ "error": "Formato de arquivo não suportado. Use PDF, PNG ou JPG." }`. Nenhuma operação de I/O é realizada.

**RN-05:** O download verifica existência do anexo antes de servir o arquivo.

- Happy Path: `caminho_anexo` preenchido e arquivo presente em disco → `FileStreamResult` com `Content-Type` correto.  
- Error Path: `caminho_anexo` nulo ou arquivo ausente em disco → `404 Not Found` com body `{ "error": "Nenhum anexo vinculado a esta certificação." }`.

**RN-06:** Remoção de certificação com arquivo anexado remove o arquivo físico primeiro.

- Happy Path: `File.Delete(caminhoAbsoluto)` executado com sucesso → registro excluído do banco → `204 No Content`.  
- Error Path: `File.Delete` lança exceção (ex: `IOException`, `UnauthorizedAccessException`) → erro logado com nível `Warning` → exclusão do registro prossegue → `204 No Content`. Arquivo órfão é problema de infraestrutura.

**RN-07:** Segundo upload em certificação que já possui anexo sobrescreve o anterior.

- Happy Path: novo arquivo válido enviado → arquivo anterior em `caminho_anexo` removido do disco → novo arquivo salvo com nome GUID → `caminho_anexo` atualizado no banco → `200 OK`.  
- Error Path: falha ao remover arquivo anterior → logar \+ salvar novo arquivo mesmo assim → `200 OK`. Mesmo critério de RN-06.

**RN-08:** `Content-Type` do download deve corresponder à extensão do arquivo armazenado.

- `.pdf` → `application/pdf`  
- `.jpg` / `.jpeg` → `image/jpeg`  
- `.png` → `image/png`  
- Error Path: extensão desconhecida no `caminho_anexo` → `500 Internal Server Error` com log. (Não deve ocorrer se RN-04 for respeitado durante o upload.)

### Módulo — Vencimentos

**RN-09:** `GET /certificacoes/vencendo` retorna certificações onde `DataValidade <= DateTime.Today.AddDays(dias)`. Certificações sem `DataValidade` são excluídas do resultado.

- Happy Path: `dias=30` (padrão) → lista de certificações vencidas \+ vencendo nos próximos 30 dias, ordenadas por `DataValidade` ascendente.  
- Error Path: `dias` com valor negativo → `400 Bad Request` com body `{ "error": "O parâmetro 'dias' deve ser um número positivo." }`.  
- Error Path: `dias` não numérico → `400 Bad Request` (tratado automaticamente pelo model binding do ASP.NET Core para parâmetros `int`).

### Módulo — Filtros

**RN-10:** Os filtros `colaborador`, `instituicao` e `status` em `GET /certificacoes` são combinados com AND lógico.

- Happy Path: `?status=Vencida&colaborador=João` → retorna certificações vencidas onde `ColaboradorNome` contém "João" (case-insensitive).  
- Error Path: valor de `status` não mapeável para o enum `StatusValidade` → `400 Bad Request` com body `{ "error": "Valor de status inválido. Use: Vigente, VencendoEmBreve ou Vencida." }`.

---

## 7\. Modelagem de Dados

### 7.1 Diagrama de Relacionamentos

erDiagram

    CERTIFICACOES {

        char(36)     id             PK

        varchar(255) nome           "NOT NULL"

        varchar(255) instituicao    "NOT NULL"

        varchar(255) colaborador\_nome  "NOT NULL"

        varchar(255) colaborador\_email "NOT NULL"

        date         data\_emissao   "NOT NULL"

        date         data\_validade  "NULL"

        varchar(500) caminho\_anexo  "NULL"

        tinyint(1)   ativo          "NOT NULL DEFAULT 1"

        datetime     criado\_em      "NOT NULL"

        datetime     atualizado\_em  "NOT NULL"

    }

Visualizar em: [https://mermaidviewer.com/](https://mermaidviewer.com/)

**Notas de modelagem:**

- `StatusValidade` e `DiasParaVencer` não aparecem no diagrama — são campos calculados em memória pelo Service, nunca persistidos.  
- `caminho_anexo` armazena somente o nome do arquivo gerado (ex.: `{guid}.pdf`) relativo a `StorageBasePath`. Não há URL de download persistida; clientes consomem o anexo via endpoint REST dedicado (RF-10, seção 9.4).  
- Colaborador é representado apenas por `colaborador_nome` e `colaborador_email` — sem FK para entidade separada (ver ADR-01).  
- Há apenas uma entidade no domínio do MVP. Relacionamentos surgem apenas em evoluções futuras (ex: entidade `Colaborador`, entidade `Categoria`).

---

### 7.2 DDL Completo

\-- \================================================

\-- Projeto: Controle de Certificações

\-- Banco:   MySQL 8

\-- Versão:  1.0

\-- Data:    2025-01-01

\-- \================================================

\-- \------------------------------------------------

\-- Domínio: Certificações

\-- \------------------------------------------------

CREATE TABLE certificacoes (

  id                 CHAR(36)      NOT NULL,

  nome               VARCHAR(255)  NOT NULL                    COMMENT 'Nome da certificação (ex: AWS Solutions Architect)',

  instituicao        VARCHAR(255)  NOT NULL                    COMMENT 'Instituição emissora (ex: Amazon Web Services)',

  colaborador\_nome   VARCHAR(255)  NOT NULL                    COMMENT 'Nome livre do colaborador — sem FK',

  colaborador\_email  VARCHAR(255)  NOT NULL                    COMMENT 'E-mail livre do colaborador — sem FK',

  data\_emissao       DATE          NOT NULL                    COMMENT 'Data em que a certificação foi emitida',

  data\_validade      DATE          NULL      DEFAULT NULL      COMMENT 'Data de validade; NULL \= sem expiração',

  caminho\_anexo      VARCHAR(500)  NULL      DEFAULT NULL      COMMENT 'Caminho relativo ao StorageBasePath; NULL \= sem anexo',

  ativo              TINYINT(1)    NOT NULL  DEFAULT 1         COMMENT 'Soft delete: 1 \= ativo, 0 \= removido',

  criado\_em          DATETIME      NOT NULL  DEFAULT CURRENT\_TIMESTAMP,

  atualizado\_em      DATETIME      NOT NULL  DEFAULT CURRENT\_TIMESTAMP ON UPDATE CURRENT\_TIMESTAMP,

  CONSTRAINT pk\_certificacoes PRIMARY KEY (id),

  CONSTRAINT chk\_email\_formato CHECK (colaborador\_email LIKE '%@%.%')

) ENGINE=InnoDB

  DEFAULT CHARSET=utf8mb4

  COLLATE=utf8mb4\_unicode\_ci

  COMMENT='Registros de certificações profissionais de colaboradores';

\-- Índices para campos usados em WHERE e ORDER BY

CREATE INDEX idx\_certificacoes\_colaborador\_nome ON certificacoes (colaborador\_nome);

CREATE INDEX idx\_certificacoes\_instituicao      ON certificacoes (instituicao);

CREATE INDEX idx\_certificacoes\_data\_validade    ON certificacoes (data\_validade);

CREATE INDEX idx\_certificacoes\_ativo            ON certificacoes (ativo);

**Notas sobre o DDL:**

- `id` usa `CHAR(36)` para armazenar UUID v4 gerado pelo EF Core (`Guid.NewGuid()`). MySQL 8 não possui `gen_random_uuid()` nativo como o PostgreSQL; a geração ocorre na camada de aplicação.  
- `ativo` usa `TINYINT(1)` — tipo padrão para booleano no MySQL com EF Core \+ Pomelo.  
- `DATETIME` em vez de `TIMESTAMPTZ` — MySQL 8 não possui `TIMESTAMPTZ`; usar `DATETIME` com timezone tratado na aplicação (UTC).  
- `caminho_anexo` tem comprimento 500 para acomodar paths longos sem truncamento.  
- Soft delete via `ativo` — permite auditoria futura sem perda de dados.

---

## 8\. Arquitetura e Fluxos

### 8.1 Estrutura de Pastas

ControleCertificacoes/

├── Controllers/

│   ├── CertificacoesController.cs       ← CRUD \+ filtros \+ /vencendo

│   └── AnexosCertificacaoController.cs  ← POST/GET/DELETE /certificacoes/{id}/anexo

│

├── Services/

│   ├── ICertificacaoService.cs          ← interface do service de certificações

│   ├── CertificacaoService.cs           ← calcula StatusValidade e DiasParaVencer

│   ├── IAnexoService.cs                 ← interface do service de anexos

│   └── AnexoService.cs                  ← salva, serve e remove arquivos físicos

│

├── Repositories/

│   ├── ICertificacaoRepository.cs       ← interface do repositório

│   └── CertificacaoRepository.cs        ← queries EF Core com filtros

│

├── DTOs/

│   └── Certificacao/

│       ├── CriarCertificacaoRequest.cs      ← body do POST

│       ├── AtualizarCertificacaoRequest.cs  ← body do PUT

│       ├── FiltroCertificacaoRequest.cs     ← query params do GET /certificacoes

│       └── CertificacaoResponse.cs          ← response com StatusValidade, DiasParaVencer e CaminhoAnexo

│

├── Models/

│   └── Certificacao.cs                  ← entidade EF Core mapeada para a tabela

│

├── Enums/

│   └── StatusValidade.cs                ← Vigente | VencendoEmBreve | Vencida

│

├── Data/

│   └── AppDbContext.cs                  ← DbContext com DbSet\<Certificacao\>

│

├── Storage/                             ← arquivos físicos dos certificados

│

├── appsettings.json                     ← ConnectionStrings \+ StorageBasePath

├── appsettings.Development.json         ← overrides para ambiente local

└── Program.cs                           ← registro de DI, Swagger, middleware

---

### 8.2 Fluxos Principais

**Fluxo: Criar certificação (`POST /certificacoes`)**

- Happy Path:  
  1. Controller recebe o request e ASP.NET Core valida o DTO via `[ApiController]` \+ `DataAnnotations`.  
  2. Controller chama `CertificacaoService.CriarAsync(request)`.  
  3. Service valida `DataEmissao <= DataValidade` (quando `DataValidade` não é nula).  
  4. Service instancia `Certificacao` com `Id = Guid.NewGuid()`, `Ativo = true`, `CriadoEm = DateTime.UtcNow`.  
  5. Service chama `CertificacaoRepository.AdicionarAsync(certificacao)`.  
  6. Repository persiste via `DbContext.SaveChangesAsync()`.  
  7. Service retorna `CertificacaoResponse` com `StatusValidade` e `DiasParaVencer` calculados.  
  8. Controller retorna `201 Created` com `Location: /certificacoes/{id}` e o response no body.  
- Error Path:  
  - DTO inválido (campo obrigatório ausente, e-mail malformado) → `400 Bad Request` automático via `[ApiController]`.  
  - `DataEmissao > DataValidade` → `400 Bad Request` com mensagem descritiva.  
  - Falha de banco → `500 Internal Server Error` (exceção propagada e tratada por middleware global).

**Fluxo: Upload de anexo (`POST /certificacoes/{id}/anexo`)**

- Happy Path:  
  1. Controller recebe `IFormFile` e o `id` da rota.  
  2. Controller chama `AnexoService.SalvarAnexoAsync(id, arquivo)`.  
  3. Service valida a extensão do arquivo (`.pdf`, `.png`, `.jpg`).  
  4. Service busca a certificação no repositório — falha se não encontrada.  
  5. Se `caminho_anexo` já existir, `File.Delete(caminhoAbsoluto)` remove o arquivo anterior (falha logada, não bloqueante).  
  6. Service gera nome `{Guid.NewGuid()}.{ext}` e salva o arquivo em `{StorageBasePath}/{nome}`.  
  7. Service atualiza `caminho_anexo` no banco com o caminho relativo.  
  8. Controller retorna `200 OK` com o `CertificacaoResponse` atualizado.  
- Error Path:  
  - Certificação não encontrada → `404 Not Found`.  
  - Extensão inválida → `415 Unsupported Media Type`.  
  - Falha ao salvar arquivo em disco → `500 Internal Server Error`.

**Fluxo: Download de anexo (`GET /certificacoes/{id}/anexo`)**

- Happy Path:  
  1. Controller chama `AnexoService.ObterAnexoAsync(id)`.  
  2. Service busca a certificação — falha se não encontrada.  
  3. Service verifica `caminho_anexo` — falha se nulo.  
  4. Service constrói o path absoluto via `StorageBasePath` da configuração.  
  5. Service verifica existência física do arquivo — falha se ausente.  
  6. Service retorna stream do arquivo com `Content-Type` baseado na extensão.  
  7. Controller retorna `FileStreamResult`.  
- Error Path:  
  - Certificação não encontrada → `404 Not Found`.  
  - `caminho_anexo` nulo ou arquivo ausente em disco → `404 Not Found` com `"Nenhum anexo vinculado a esta certificação."`.

**Fluxo: Listar com filtros (`GET /certificacoes`)**

- Happy Path:  
  1. Controller recebe `FiltroCertificacaoRequest` via query params (binding automático).  
  2. Controller chama `CertificacaoService.ListarAsync(filtro)`.  
  3. Service monta query EF Core com `Where` condicional para cada filtro presente.  
  4. Filtro `status` é aplicado **em memória** após a busca no banco, pois `StatusValidade` é calculado dinamicamente.  
  5. Service calcula `StatusValidade` e `DiasParaVencer` para cada item.  
  6. Controller retorna `200 OK` com `List<CertificacaoResponse>`.  
- Error Path:  
  - `status` inválido (não mapeável para o enum) → `400 Bad Request`.

---

## 9\. API — Contratos de Endpoints

### Módulo — Certificações

| Verbo | Rota | Auth | Status Sucesso | Descrição |
| :---- | :---- | :---- | :---: | :---- |
| GET | `/certificacoes` | Pública | 200 | Lista certificações com filtros opcionais combinados |
| POST | `/certificacoes` | Pública | 201 | Cria uma nova certificação |
| GET | `/certificacoes/vencendo` | Pública | 200 | Lista certificações vencidas e vencendo em N dias |
| GET | `/certificacoes/{id:guid}` | Pública | 200 | Retorna os dados de uma certificação por ID |
| PUT | `/certificacoes/{id:guid}` | Pública | 200 | Atualiza todos os dados de uma certificação |
| DELETE | `/certificacoes/{id:guid}` | Pública | 204 | Remove a certificação e seu anexo físico |

### Módulo — Anexos

| Verbo | Rota | Auth | Status Sucesso | Descrição |
| :---- | :---- | :---- | :---: | :---- |
| POST | `/certificacoes/{id:guid}/anexo` | Pública | 200 | Faz upload do certificado digital (cria ou sobrescreve) |
| GET | `/certificacoes/{id:guid}/anexo` | Pública | 200 | Faz download do certificado digital |
| DELETE | `/certificacoes/{id:guid}/anexo` | Pública | 204 | Remove o anexo sem excluir a certificação |

### 9.3 Contrato — `CertificacaoResponse` (JSON)

Todas as rotas que retornam certificação(ões) usam o mesmo contrato. Propriedades serializadas em **camelCase**. Enum `statusValidade` serializado como string (`"Vigente"`, `"VencendoEmBreve"`, `"Vencida"`).

| Campo | Tipo JSON | Obrigatório | Descrição |
| :---- | :---- | :---: | :---- |
| `id` | `string` (UUID) | Sim | Identificador da certificação |
| `nome` | `string` | Sim | Nome da certificação |
| `instituicao` | `string` | Sim | Instituição emissora |
| `colaboradorNome` | `string` | Sim | Nome do colaborador |
| `colaboradorEmail` | `string` | Sim | E-mail do colaborador |
| `dataEmissao` | `string` (`YYYY-MM-DD`) | Sim | Data de emissão |
| `dataValidade` | `string` (`YYYY-MM-DD`) ou `null` | Não | Data de validade; `null` = sem expiração |
| `caminhoAnexo` | `string` ou `null` | Não | **Indicador de anexo:** `null` = sem certificado digital; preenchido = existe arquivo vinculado (nome relativo em `Storage/`, ex.: `"a1b2c3d4-....pdf"`). Não usar como URL — ver RF-10 e seção 9.4 |
| `statusValidade` | `string` (enum) | Sim | Calculado: `Vigente`, `VencendoEmBreve` ou `Vencida` |
| `diasParaVencer` | `number` ou `null` | Não | Dias até o vencimento; `null` quando `dataValidade` é `null` |
| `criadoEm` | `string` (ISO 8601 datetime) | Sim | Data/hora de criação (UTC) |
| `atualizadoEm` | `string` (ISO 8601 datetime) | Sim | Data/hora da última atualização (UTC) |

**Exemplo — certificação sem anexo:**

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "nome": "AWS Solutions Architect",
  "instituicao": "Amazon Web Services",
  "colaboradorNome": "João Silva",
  "colaboradorEmail": "joao@empresa.com",
  "dataEmissao": "2024-01-15",
  "dataValidade": "2027-01-15",
  "caminhoAnexo": null,
  "statusValidade": "Vigente",
  "diasParaVencer": 640,
  "criadoEm": "2025-01-10T12:00:00Z",
  "atualizadoEm": "2025-01-10T12:00:00Z"
}
```

**Exemplo — certificação com anexo:**

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "nome": "AWS Solutions Architect",
  "instituicao": "Amazon Web Services",
  "colaboradorNome": "João Silva",
  "colaboradorEmail": "joao@empresa.com",
  "dataEmissao": "2024-01-15",
  "dataValidade": "2027-01-15",
  "caminhoAnexo": "f47ac10b-58cc-4372-a567-0e02b2c3d479.pdf",
  "statusValidade": "Vigente",
  "diasParaVencer": 640,
  "criadoEm": "2025-01-10T12:00:00Z",
  "atualizadoEm": "2025-05-16T14:30:00Z"
}
```

> **Regra para clientes (frontend):** tratar `caminhoAnexo !== null` como “possui certificado digital” (exibir ações de download e remoção de anexo). O download do arquivo deve chamar `GET /certificacoes/{id}/anexo`, nunca `GET /Storage/{caminhoAnexo}` ou URL derivada do campo.

### 9.4 Contrato — Operações de anexo (acesso ao arquivo)

| Operação | Verbo | Rota | Request | Response de sucesso |
| :---- | :---- | :---- | :---- | :---- |
| Upload | `POST` | `/certificacoes/{id:guid}/anexo` | `multipart/form-data`; campo do arquivo: **`arquivo`** (obrigatório). Extensões: `.pdf`, `.png`, `.jpg` | `200 OK` — body: `CertificacaoResponse` atualizado com `caminhoAnexo` preenchido |
| Download | `GET` | `/certificacoes/{id:guid}/anexo` | Sem body | `200 OK` — **stream binário** do arquivo; `Content-Type` conforme extensão (`application/pdf`, `image/jpeg`, `image/png`). Header `Content-Disposition` pode incluir o nome do arquivo em disco |
| Remover anexo | `DELETE` | `/certificacoes/{id:guid}/anexo` | Sem body | `204 No Content` — registro da certificação permanece; `caminhoAnexo` passa a `null` em consultas subsequentes |

**Fluxo de acesso recomendado para o cliente:**

1. `GET /certificacoes/{id}` (ou listagem) → ler `caminhoAnexo`.  
2. Se `caminhoAnexo === null` → não oferecer download; permitir apenas upload (`POST .../anexo`).  
3. Se `caminhoAnexo !== null` → oferecer download via `GET .../anexo` e remoção via `DELETE .../anexo`; upload adicional substitui o arquivo (RN-07).

**Erros específicos de anexo:**

| Código | Cenário | Body de erro (exemplo) |
| :---- | :---- | :---- |
| 400 | Upload sem arquivo ou arquivo vazio | `{ "error": "Nenhum arquivo enviado." }` |
| 404 | Certificação inexistente | `{ "error": "Certificação com ID ... não encontrada." }` |
| 404 | Download/remoção sem anexo ou arquivo ausente em disco | `{ "error": "Nenhum anexo vinculado a esta certificação." }` |
| 415 | Extensão inválida no upload | `{ "error": "Formato de arquivo não suportado. Use PDF, PNG ou JPG." }` |

### Códigos de erro documentados por endpoint

| Código | Cenário |
| :---- | :---- |
| 400 | DTO inválido, `DataEmissao > DataValidade`, `dias` negativo, `status` inválido |
| 404 | Certificação não encontrada, nenhum anexo vinculado |
| 415 | Extensão de arquivo não suportada no upload |
| 500 | Falha interna (banco, I/O) |

**Formato de resposta padrão:**

```json
// Sucesso — corpo JSON direto (objeto ou array), sem wrapper { "data": ... }
// Ex.: GET /certificacoes → [ { ...CertificacaoResponse }, ... ]
// Ex.: GET /certificacoes/{id} → { ...CertificacaoResponse }
// Ex.: POST /certificacoes/{id}/anexo → { ...CertificacaoResponse }
// Ex.: GET /certificacoes/{id}/anexo → stream binário (não é JSON)

// Erro — sempre objeto com campo error
{ "error": "Mensagem descritiva do erro." }
```

**Requisito de documentação:** O código deve gerar e expor documentação Swagger automaticamente via `Swashbuckle.AspNetCore`. Todos os endpoints devem estar documentados com body, response e códigos de erro nas anotações do código. A documentação deve estar acessível em `/swagger` em ambiente de desenvolvimento (`app.UseSwaggerUI()` condicionado a `app.Environment.IsDevelopment()`).

---

## 10\. Segurança e LGPD

- **Autenticação:** Fora do escopo declarado do MVP. Nenhum endpoint exige token. Documentar em comentário no `Program.cs` para implementação futura.  
- **Autorização:** Fora do escopo. Não há distinção de roles (RH vs gestor vs colaborador).  
- **Dados Sensíveis:** `colaborador_email` é dado pessoal. No escopo atual, não há criptografia em repouso — aceitável para o contexto de treinamento. Para produção, encriptar em repouso e mascarar nos logs.  
- **LGPD:** `colaborador_email` e `colaborador_nome` são dados pessoais. Base legal: legítimo interesse do empregador para gestão de credenciais. O soft delete via `ativo = 0` preserva o histórico; a exclusão completa (direito ao esquecimento) requer deleção física da linha — não implementada no MVP.  
- **Rate Limiting:** Fora do escopo do MVP de treinamento.  
- **Validação de entrada:** `DataAnnotations` aplicado em todos os DTOs de entrada. `[ApiController]` garante retorno automático de `400` para DTOs inválidos. Extensão de arquivo validada no `AnexoService` antes de qualquer I/O. Parâmetro `dias` validado no `CertificacaoService` antes de qualquer query.  
- **Path Traversal:** Mitigado pelo ADR-03 — nome de arquivo gerado via GUID; nome original do arquivo de upload nunca é usado como nome em disco.  
- **Secrets:** `ConnectionStrings` e `StorageBasePath` em `appsettings.json` e variáveis de ambiente — nunca hardcoded no código.

---

## 11\. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
| :---- | :---: | :---: | :---- |
| Arquivo físico removido manualmente do disco enquanto o banco ainda referencia `caminho_anexo` | Baixa | Médio | Download verifica existência física do arquivo e retorna `404` se ausente (RN-05). |
| Dois uploads simultâneos para a mesma certificação gerando condição de corrida | Baixa | Baixo | GUID como nome de arquivo garante unicidade; sobreposição do `caminho_anexo` no banco é eventual mas aceitável no escopo do MVP. |
| Crescimento ilimitado da pasta `Storage/` por arquivos órfãos | Médio | Baixo | RN-06 e RN-07 garantem remoção consistente. Para produção futura, adicionar job de limpeza que detecta arquivos sem correspondência no banco. |
| Filtro `status` aplicado em memória causando degradação com volume alto de registros | Baixa | Médio | Para o escopo de treinamento, volume é irrelevante. Em produção, avaliar cálculo de `StatusValidade` via SQL com coluna computada ou view. |
| `appsettings.json` com `ConnectionString` commitado no repositório | Média | Alto | Usar `appsettings.Development.json` no `.gitignore` para credenciais locais; em produção, usar variáveis de ambiente ou secret manager. |

---

## Casos de Borda — Referência de Implementação

| Cenário | Comportamento Esperado | Código HTTP |
| :---- | :---- | :---: |
| `DataEmissao` posterior a `DataValidade` | Mensagem: `"A data de emissão não pode ser posterior à data de validade."` | 400 |
| Upload com extensão inválida (ex: `.gif`) | Mensagem: `"Formato de arquivo não suportado. Use PDF, PNG ou JPG."` | 415 |
| Certificação sem `DataValidade` | `StatusValidade = "Vigente"`, `DiasParaVencer = null` | 200 |
| Download sem anexo cadastrado | Mensagem: `"Nenhum anexo vinculado a esta certificação."` | 404 |
| `DELETE` de certificação com arquivo anexado | Arquivo removido do disco antes do registro; falha de I/O logada, não bloqueante | 204 |
| Filtro `status=Vencida` \+ `colaborador=João` | Retorna interseção dos dois filtros (AND lógico) | 200 |
| `dias` negativo em `/certificacoes/vencendo` | Mensagem: `"O parâmetro 'dias' deve ser um número positivo."` | 400 |
| Segundo upload numa certificação com anexo existente | Arquivo anterior removido; novo arquivo salvo com GUID; `caminho_anexo` atualizado | 200 |
| `PUT` com `DataValidade: null` | `DataValidade` aceita como nula; `StatusValidade` retorna `"Vigente"` | 200 |
| Download de `.jpg` | `Content-Type: image/jpeg` | 200 |
| Download de `.pdf` | `Content-Type: application/pdf` | 200 |
| `{id}` não-GUID na rota (ex: `/certificacoes/abc`) | Rejeitado pela constraint `{id:guid}` do ASP.NET Core | 400 |
| Cliente tenta baixar anexo usando apenas `caminhoAnexo` do JSON | Não suportado — arquivo não é servido estaticamente; usar `GET /certificacoes/{id}/anexo` | — |
| `GET /certificacoes` após upload | Cada item inclui `caminhoAnexo` atualizado quando houver anexo | 200 |

---

*Documento gerado via SDD — Spec-Driven Development* *Versão 1.0 | Pendente de revisão e assinatura* *Tech Lead: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Data: **/**/\_\_\_\_\_\_*

---

**Instruções de uso:**

1. Salve este conteúdo como `/docs/PRD.md` no repositório  
2. Compartilhe o PRD.md com o Tech Lead para revisão  
3. Após aprovação, siga para a Aula 4 para exportar como PDF e assinar no D4Sign  
4. Com o PRD assinado, cole o PRD.md no Prompt 5 para gerar o TASKS.md

