using ControleCertificacoes.DTOs.Certificacao;
using ControleCertificacoes.Services;
using Microsoft.AspNetCore.Mvc;

namespace ControleCertificacoes.Controllers;

[ApiController]
[Route("certificacoes")]
public class CertificacoesController : ControllerBase
{
    private readonly ICertificacaoService _service;
    private readonly IAnexoService _anexoService;
    private readonly ILogger<CertificacoesController> _logger;

    public CertificacoesController(
        ICertificacaoService service,
        IAnexoService anexoService,
        ILogger<CertificacoesController> logger)
    {
        _service = service;
        _anexoService = anexoService;
        _logger = logger;
    }

    /// <summary>
    /// Lista certificações com filtros opcionais por colaborador, instituição e status.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<CertificacaoResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IEnumerable<CertificacaoResponse>>> Listar([FromQuery] FiltroCertificacaoRequest filtro)
    {
        var result = await _service.ListarAsync(filtro);
        return Ok(result);
    }

    /// <summary>
    /// Cria uma nova certificação.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(CertificacaoResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CertificacaoResponse>> Criar([FromBody] CriarCertificacaoRequest request)
    {
        var result = await _service.CriarAsync(request);
        return CreatedAtAction(nameof(ObterPorId), new { id = result.Id }, result);
    }

    /// <summary>
    /// Lista certificações vencidas ou que vencem nos próximos N dias (padrão: 30).
    /// </summary>
    [HttpGet("vencendo")]
    [ProducesResponseType(typeof(IEnumerable<CertificacaoResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IEnumerable<CertificacaoResponse>>> ListarVencendo([FromQuery] int dias = 30)
    {
        var result = await _service.ListarVencendoAsync(dias);
        return Ok(result);
    }

    /// <summary>
    /// Obtém uma certificação pelo ID.
    /// </summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(CertificacaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CertificacaoResponse>> ObterPorId(Guid id)
    {
        var result = await _service.ObterPorIdAsync(id);
        return Ok(result);
    }

    /// <summary>
    /// Atualiza todos os dados de uma certificação existente.
    /// </summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(CertificacaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CertificacaoResponse>> Atualizar(Guid id, [FromBody] AtualizarCertificacaoRequest request)
    {
        var result = await _service.AtualizarAsync(id, request);
        return Ok(result);
    }

    /// <summary>
    /// Remove uma certificação (soft delete) e seu anexo físico, se existir.
    /// </summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Remover(Guid id)
    {
        var certificacao = await _service.ObterPorIdAsync(id);

        if (!string.IsNullOrEmpty(certificacao.CaminhoAnexo))
        {
            try
            {
                await _anexoService.RemoverAnexoAsync(id);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Falha ao remover anexo da certificação {Id}. Prosseguindo com exclusão.", id);
            }
        }

        await _service.RemoverAsync(id);
        return NoContent();
    }

    /// <summary>
    /// Rejeita IDs que não são GUID válido (ex.: /certificacoes/abc).
    /// </summary>
    [HttpGet("{id}")]
    [ApiExplorerSettings(IgnoreApi = true)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult RejeitarIdInvalido(string id) =>
        BadRequest(new { error = "ID inválido. Informe um GUID válido." });
}
