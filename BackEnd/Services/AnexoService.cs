using ControleCertificacoes.DTOs.Certificacao;
using ControleCertificacoes.Repositories;

namespace ControleCertificacoes.Services;

public class AnexoService : IAnexoService
{
    private readonly ICertificacaoRepository _repository;
    private readonly ICertificacaoService _certificacaoService;
    private readonly string _storageBasePath;
    private readonly ILogger<AnexoService> _logger;

    public AnexoService(
        ICertificacaoRepository repository,
        ICertificacaoService certificacaoService,
        IConfiguration configuration,
        ILogger<AnexoService> logger)
    {
        _repository = repository;
        _certificacaoService = certificacaoService;
        _logger = logger;

        _storageBasePath = configuration["StorageBasePath"]
            ?? throw new InvalidOperationException("StorageBasePath não configurado.");

        Directory.CreateDirectory(_storageBasePath);
    }

    public async Task<CertificacaoResponse> SalvarAnexoAsync(Guid id, IFormFile arquivo)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        var extensao = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        if (!ValidarExtensao(extensao))
            throw new ArgumentException("Formato de arquivo não suportado. Use PDF, PNG ou JPG.");

        if (!string.IsNullOrEmpty(certificacao.CaminhoAnexo))
        {
            var caminhoAnterior = Path.Combine(_storageBasePath, certificacao.CaminhoAnexo);
            TentarExcluirArquivo(caminhoAnterior);
        }

        var nomeGerado = $"{Guid.NewGuid()}{extensao}";
        var caminhoCompleto = Path.Combine(_storageBasePath, nomeGerado);

        await using (var stream = new FileStream(caminhoCompleto, FileMode.Create))
        {
            await arquivo.CopyToAsync(stream);
        }

        certificacao.CaminhoAnexo = nomeGerado;
        certificacao.AtualizadoEm = DateTime.UtcNow;
        await _repository.AtualizarAsync(certificacao);

        _logger.LogInformation("Anexo salvo para certificação {Id}: {Arquivo}", id, nomeGerado);
        return await _certificacaoService.ObterPorIdAsync(id);
    }

    public async Task<(Stream stream, string contentType, string fileName)> ObterAnexoAsync(Guid id)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        if (string.IsNullOrEmpty(certificacao.CaminhoAnexo))
            throw new FileNotFoundException("Nenhum anexo vinculado a esta certificação.");

        var caminhoAbsoluto = Path.Combine(_storageBasePath, certificacao.CaminhoAnexo);
        if (!File.Exists(caminhoAbsoluto))
            throw new FileNotFoundException("Nenhum anexo vinculado a esta certificação.");

        var extensao = Path.GetExtension(certificacao.CaminhoAnexo);
        var contentType = ObterContentType(extensao);
        var stream = new FileStream(caminhoAbsoluto, FileMode.Open, FileAccess.Read);

        return (stream, contentType, certificacao.CaminhoAnexo);
    }

    public async Task RemoverAnexoAsync(Guid id)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        if (string.IsNullOrEmpty(certificacao.CaminhoAnexo))
            throw new InvalidOperationException("Nenhum anexo vinculado a esta certificação.");

        var caminhoAbsoluto = Path.Combine(_storageBasePath, certificacao.CaminhoAnexo);
        TentarExcluirArquivo(caminhoAbsoluto);

        certificacao.CaminhoAnexo = null;
        certificacao.AtualizadoEm = DateTime.UtcNow;
        await _repository.AtualizarAsync(certificacao);

        _logger.LogInformation("Anexo removido da certificação {Id}.", id);
    }

    private static bool ValidarExtensao(string extensao) =>
        extensao is ".pdf" or ".png" or ".jpg" or ".jpeg";

    private string ObterContentType(string extensao)
    {
        return extensao.ToLowerInvariant() switch
        {
            ".pdf" => "application/pdf",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            _ => throw new InvalidOperationException($"Extensão desconhecida: {extensao}")
        };
    }

    private void TentarExcluirArquivo(string caminho)
    {
        try
        {
            if (File.Exists(caminho))
                File.Delete(caminho);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _logger.LogWarning(ex, "Falha ao remover arquivo em {Caminho}.", caminho);
        }
    }
}
