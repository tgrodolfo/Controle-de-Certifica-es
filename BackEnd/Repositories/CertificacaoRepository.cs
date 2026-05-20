using ControleCertificacoes.Data;
using ControleCertificacoes.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleCertificacoes.Repositories;

public class CertificacaoRepository : ICertificacaoRepository
{
    private readonly AppDbContext _context;

    public CertificacaoRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Certificacao>> ListarAsync(string? colaborador, string? instituicao)
    {
        var query = _context.Certificacoes.Where(c => c.Ativo);

        if (!string.IsNullOrWhiteSpace(colaborador))
            query = query.Where(c => c.ColaboradorNome.Contains(colaborador));

        if (!string.IsNullOrWhiteSpace(instituicao))
            query = query.Where(c => c.Instituicao.Contains(instituicao));

        return await query.ToListAsync();
    }

    public async Task<Certificacao?> ObterPorIdAsync(Guid id) =>
        await _context.Certificacoes.FirstOrDefaultAsync(c => c.Id == id && c.Ativo);

    public async Task AdicionarAsync(Certificacao certificacao)
    {
        await _context.Certificacoes.AddAsync(certificacao);
        await _context.SaveChangesAsync();
    }

    public async Task AtualizarAsync(Certificacao certificacao)
    {
        _context.Certificacoes.Update(certificacao);
        await _context.SaveChangesAsync();
    }

    public async Task RemoverAsync(Certificacao certificacao)
    {
        certificacao.Ativo = false;
        certificacao.AtualizadoEm = DateTime.UtcNow;
        _context.Certificacoes.Update(certificacao);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<Certificacao>> ListarVencendoAsync(int dias)
    {
        var limite = DateOnly.FromDateTime(DateTime.Today.AddDays(dias));

        return await _context.Certificacoes
            .Where(c => c.Ativo
                && c.DataValidade.HasValue
                && c.DataValidade.Value <= limite)
            .OrderBy(c => c.DataValidade)
            .ToListAsync();
    }
}
