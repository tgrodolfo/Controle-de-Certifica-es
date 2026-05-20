using ControleCertificacoes.DTOs.Certificacao;
using ControleCertificacoes.Enums;
using ControleCertificacoes.Models;
using ControleCertificacoes.Repositories;

namespace ControleCertificacoes.Services;

public class CertificacaoService : ICertificacaoService
{
    private readonly ICertificacaoRepository _repository;
    private readonly ILogger<CertificacaoService> _logger;

    public CertificacaoService(ICertificacaoRepository repository, ILogger<CertificacaoService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<CertificacaoResponse> CriarAsync(CriarCertificacaoRequest request)
    {
        ValidarDatas(request.DataEmissao, request.DataValidade);

        var certificacao = new Certificacao
        {
            Id = Guid.NewGuid(),
            Nome = request.Nome,
            Instituicao = request.Instituicao,
            ColaboradorNome = request.ColaboradorNome,
            ColaboradorEmail = request.ColaboradorEmail,
            DataEmissao = request.DataEmissao,
            DataValidade = request.DataValidade,
            Ativo = true,
            CriadoEm = DateTime.UtcNow,
            AtualizadoEm = DateTime.UtcNow
        };

        await _repository.AdicionarAsync(certificacao);
        _logger.LogInformation("Certificação {Id} criada.", certificacao.Id);
        return MapearParaResponse(certificacao);
    }

    public async Task<IEnumerable<CertificacaoResponse>> ListarAsync(FiltroCertificacaoRequest filtro)
    {
        var certificacoes = await _repository.ListarAsync(filtro.Colaborador, filtro.Instituicao);

        if (filtro.Status.HasValue)
        {
            certificacoes = certificacoes
                .Where(c => CalcularStatus(c.DataValidade) == filtro.Status.Value);
        }

        return certificacoes.Select(MapearParaResponse);
    }

    public async Task<CertificacaoResponse> ObterPorIdAsync(Guid id)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        return MapearParaResponse(certificacao);
    }

    public async Task<CertificacaoResponse> AtualizarAsync(Guid id, AtualizarCertificacaoRequest request)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        ValidarDatas(request.DataEmissao, request.DataValidade);

        certificacao.Nome = request.Nome;
        certificacao.Instituicao = request.Instituicao;
        certificacao.ColaboradorNome = request.ColaboradorNome;
        certificacao.ColaboradorEmail = request.ColaboradorEmail;
        certificacao.DataEmissao = request.DataEmissao;
        certificacao.DataValidade = request.DataValidade;
        certificacao.AtualizadoEm = DateTime.UtcNow;

        await _repository.AtualizarAsync(certificacao);
        _logger.LogInformation("Certificação {Id} atualizada.", id);
        return MapearParaResponse(certificacao);
    }

    public async Task RemoverAsync(Guid id)
    {
        var certificacao = await _repository.ObterPorIdAsync(id);
        if (certificacao is null)
            throw new KeyNotFoundException($"Certificação com ID {id} não encontrada.");

        await _repository.RemoverAsync(certificacao);
        _logger.LogInformation("Certificação {Id} removida (soft delete).", id);
    }

    public async Task<IEnumerable<CertificacaoResponse>> ListarVencendoAsync(int dias)
    {
        if (dias < 0)
            throw new ArgumentException("O parâmetro 'dias' deve ser um número positivo.");

        var certificacoes = await _repository.ListarVencendoAsync(dias);
        return certificacoes.Select(MapearParaResponse);
    }

    private static void ValidarDatas(DateOnly dataEmissao, DateOnly? dataValidade)
    {
        if (dataValidade.HasValue && dataEmissao > dataValidade.Value)
            throw new ArgumentException("A data de emissão não pode ser posterior à data de validade.");
    }

    private static StatusValidade CalcularStatus(DateOnly? dataValidade)
    {
        if (!dataValidade.HasValue)
            return StatusValidade.Vigente;

        var hoje = DateOnly.FromDateTime(DateTime.Today);

        if (dataValidade.Value < hoje)
            return StatusValidade.Vencida;

        if (dataValidade.Value <= hoje.AddDays(30))
            return StatusValidade.VencendoEmBreve;

        return StatusValidade.Vigente;
    }

    private static int? CalcularDiasParaVencer(DateOnly? dataValidade)
    {
        if (!dataValidade.HasValue)
            return null;

        return (dataValidade.Value.ToDateTime(TimeOnly.MinValue) - DateTime.Today).Days;
    }

    private static CertificacaoResponse MapearParaResponse(Certificacao certificacao) => new()
    {
        Id = certificacao.Id,
        Nome = certificacao.Nome,
        Instituicao = certificacao.Instituicao,
        ColaboradorNome = certificacao.ColaboradorNome,
        ColaboradorEmail = certificacao.ColaboradorEmail,
        DataEmissao = certificacao.DataEmissao,
        DataValidade = certificacao.DataValidade,
        CaminhoAnexo = certificacao.CaminhoAnexo,
        StatusValidade = CalcularStatus(certificacao.DataValidade),
        DiasParaVencer = CalcularDiasParaVencer(certificacao.DataValidade),
        CriadoEm = certificacao.CriadoEm,
        AtualizadoEm = certificacao.AtualizadoEm
    };
}
