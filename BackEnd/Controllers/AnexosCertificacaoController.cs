using ControleCertificacoes.DTOs.Certificacao;
using ControleCertificacoes.Services;
using Microsoft.AspNetCore.Mvc;

namespace ControleCertificacoes.Controllers;

[ApiController]
[Route("certificacoes/{id:guid}/anexo")]
public class AnexosCertificacaoController : ControllerBase
{
    private readonly IAnexoService _anexoService;

    public AnexosCertificacaoController(IAnexoService anexoService)
    {
        _anexoService = anexoService;
    }

    /// <summary>
    /// Faz upload do certificado digital (PDF, PNG ou JPG). Substitui anexo existente.
    /// </summary>
    [HttpPost]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(CertificacaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status415UnsupportedMediaType)]
    public async Task<ActionResult<CertificacaoResponse>> Salvar(Guid id, IFormFile arquivo)
    {
        if (arquivo is null || arquivo.Length == 0)
            return BadRequest(new { error = "Nenhum arquivo enviado." });

        var result = await _anexoService.SalvarAnexoAsync(id, arquivo);
        return Ok(result);
    }

    /// <summary>
    /// Faz download do certificado digital vinculado à certificação.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Obter(Guid id)
    {
        var (stream, contentType, fileName) = await _anexoService.ObterAnexoAsync(id);
        return File(stream, contentType, fileName);
    }

    /// <summary>
    /// Remove o anexo da certificação sem excluir o registro.
    /// </summary>
    [HttpDelete]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Remover(Guid id)
    {
        await _anexoService.RemoverAnexoAsync(id);
        return NoContent();
    }
}
