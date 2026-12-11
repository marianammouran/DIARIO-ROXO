using DiarioRoxo.WebAPI.Context;
using DiarioRoxo.WebAPI.DTO;
using DiarioRoxo.WebAPI.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly DiarioRoxoDbContext _context;

    public DashboardRepository(DiarioRoxoDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardDTO> Resumo() => new(
        await _context.Musica.CountAsync(),
        await _context.Album.CountAsync(),
        await _context.Genero.CountAsync(),
        await _context.Usuario.CountAsync(u => u.Ativo),
        await _context.Comentario.CountAsync(),
        await _context.Sugestao.CountAsync(s => s.Status == "Pendente"),
        await _context.Musica.CountAsync(m => m.InicioRefrao == null),
        await _context.Musica.CountAsync(m => m.LinkLetra == null));
}
