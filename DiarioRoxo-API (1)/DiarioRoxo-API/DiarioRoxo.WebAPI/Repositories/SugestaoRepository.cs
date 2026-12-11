using DiarioRoxo.WebAPI.Context;
using DiarioRoxo.WebAPI.Interfaces;
using DiarioRoxo.WebAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Repositories;

public class SugestaoRepository : ISugestaoRepository
{
    private readonly DiarioRoxoDbContext _context;

    public SugestaoRepository(DiarioRoxoDbContext context)
    {
        _context = context;
    }

    public async Task Aprovar(int id, Musica musica, string? respostaAdmin)
    {
        // A música e a aprovação são gravadas juntas: se a música falhar (ex.: título repetido no álbum),
        // a sugestão continua pendente.
        await using var transacao = await _context.Database.BeginTransactionAsync();

        var sugestao = await _context.Sugestao.FindAsync(id)
            ?? throw new InvalidOperationException("Sugestão não encontrada.");

        await _context.Musica.AddAsync(musica);
        await _context.SaveChangesAsync();

        sugestao.Status = "Aprovada";
        sugestao.IdMusica = musica.IdMusica;
        sugestao.RespostaAdmin = respostaAdmin;
        sugestao.DataAnalise = DateTime.Now;
        await _context.SaveChangesAsync();

        await transacao.CommitAsync();
    }

    public async Task<Sugestao?> BuscarPorId(int id)
    {
        return await _context.Sugestao.AsNoTracking()
            .Include(s => s.IdUsuarioNavigation)
            .Include(s => s.IdAlbumNavigation)
            .FirstOrDefaultAsync(s => s.IdSugestao == id);
    }

    public async Task Cadastrar(Sugestao sugestao)
    {
        await _context.Sugestao.AddAsync(sugestao);
        await _context.SaveChangesAsync();
    }

    public async Task Excluir(int id)
    {
        var sugestaoBuscada = await _context.Sugestao.FindAsync(id);
        if (sugestaoBuscada != null)
        {
            _context.Sugestao.Remove(sugestaoBuscada);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<Sugestao>> Listar(string? status = null)
    {
        var query = _context.Sugestao.AsNoTracking()
            .Include(s => s.IdUsuarioNavigation)
            .Include(s => s.IdAlbumNavigation)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(s => s.Status == status);

        return await query
            .OrderBy(s => s.Status == "Pendente" ? 0 : 1)
            .ThenByDescending(s => s.DataSugestao)
            .ToListAsync();
    }

    public async Task<List<Sugestao>> ListarPorUsuario(int idUsuario)
    {
        return await _context.Sugestao.AsNoTracking()
            .Include(s => s.IdUsuarioNavigation)
            .Include(s => s.IdAlbumNavigation)
            .Where(s => s.IdUsuario == idUsuario)
            .OrderByDescending(s => s.DataSugestao)
            .ToListAsync();
    }

    public async Task Recusar(int id, string respostaAdmin)
    {
        var sugestao = await _context.Sugestao.FindAsync(id);
        if (sugestao != null)
        {
            sugestao.Status = "Recusada";
            sugestao.RespostaAdmin = respostaAdmin;
            sugestao.DataAnalise = DateTime.Now;
            await _context.SaveChangesAsync();
        }
    }
}
