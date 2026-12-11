using DiarioRoxo.WebAPI.Models;

namespace DiarioRoxo.WebAPI.Interfaces;

public interface ISugestaoRepository
{
    Task Cadastrar(Sugestao sugestao);
    Task<Sugestao?> BuscarPorId(int id);
    Task<List<Sugestao>> Listar(string? status = null);
    Task<List<Sugestao>> ListarPorUsuario(int idUsuario);
    /// <summary>Cria a música e marca a sugestão como aprovada (tudo na mesma transação).</summary>
    Task Aprovar(int id, Musica musica, string? respostaAdmin);
    Task Recusar(int id, string respostaAdmin);
    Task Excluir(int id);
}
