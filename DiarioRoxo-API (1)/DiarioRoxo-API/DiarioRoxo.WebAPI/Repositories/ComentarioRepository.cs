using DiarioRoxo.WebAPI.Context;
using DiarioRoxo.WebAPI.Interfaces;
using DiarioRoxo.WebAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace DiarioRoxo.WebAPI.Repositories;

public class ComentarioRepository : IComentarioRepository
{
    private readonly DiarioRoxoDbContext _context;

    public ComentarioRepository(DiarioRoxoDbContext context)
    {
        _context = context;
    }

    public async Task Atualizar(int id, string texto)
    {
        var comentarioExistente = await _context.Comentario.FindAsync(id);
        if (comentarioExistente != null)
        {
            comentarioExistente.Texto = texto;
            await _context.SaveChangesAsync();
        }
    }

    public async Task<Comentario?> BuscarPorId(int id)
    {
        return await _context.Comentario.AsNoTracking()
            .Include(c => c.IdUsuarioNavigation)
            .Include(c => c.IdMusicaNavigation)
            .FirstOrDefaultAsync(c => c.IdComentario == id);
    }

    public async Task Cadastrar(Comentario comentario)
    {
        await _context.Comentario.AddAsync(comentario);
        await _context.SaveChangesAsync();
    }

    public async Task Excluir(int id)
    {
        var comentarioBuscado = await _context.Comentario.FindAsync(id);
        if (comentarioBuscado != null)
        {
            _context.Comentario.Remove(comentarioBuscado);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<Comentario>> ListarPorMusica(int idMusica)
    {
        return await _context.Comentario.AsNoTracking()
            .Include(c => c.IdUsuarioNavigation)
            .Where(c => c.IdMusica == idMusica)
            .OrderByDescending(c => c.DataComentario)
            .ThenByDescending(c => c.IdComentario)
            .ToListAsync();
    }

    public async Task<List<Comentario>> ListarRecentes(int quantidade = 20)
    {
        return await _context.Comentario.AsNoTracking()
            .Include(c => c.IdUsuarioNavigation)
            .Include(c => c.IdMusicaNavigation)
            .OrderByDescending(c => c.DataComentario)
            .ThenByDescending(c => c.IdComentario)
            .Take(quantidade)
            .ToListAsync();
    }
}
