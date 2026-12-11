using DiarioRoxo.WebAPI.DTO;
using DiarioRoxo.WebAPI.Interfaces;
using DiarioRoxo.WebAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace DiarioRoxo.WebAPI.Controllers;

/// <summary>Seção "os fãs comentam": comentários dos usuários em cada música.</summary>
[Route("api/[controller]")]
[ApiController]
public class ComentarioController : ControllerBase
{
    private readonly IComentarioRepository _comentarioRepository;
    private readonly IMusicaRepository _musicaRepository;

    public ComentarioController(IComentarioRepository comentarioRepository, IMusicaRepository musicaRepository)
    {
        _comentarioRepository = comentarioRepository;
        _musicaRepository = musicaRepository;
    }

    /// <summary>Lista os comentários de uma música (mais novos primeiro). Aberto a todos.</summary>
    [HttpGet("musica/{idMusica:int}")]
    public async Task<IActionResult> ListarPorMusica(int idMusica)
    {
        if (await _musicaRepository.BuscarPorId(idMusica) is null) return NotFound("Música não encontrada.");
        var comentarios = await _comentarioRepository.ListarPorMusica(idMusica);
        return Ok(comentarios.Select(ComentarioRespostaDTO.Converter));
    }

    /// <summary>Últimos comentários do site (para a página inicial).</summary>
    [HttpGet("recentes")]
    public async Task<IActionResult> ListarRecentes([FromQuery] int quantidade = 6)
    {
        if (quantidade is < 1 or > 50) return BadRequest("A quantidade deve estar entre 1 e 50.");
        var comentarios = await _comentarioRepository.ListarRecentes(quantidade);
        return Ok(comentarios.Select(ComentarioRespostaDTO.Converter));
    }

    /// <summary>Busca um comentário pelo ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        var comentario = await _comentarioRepository.BuscarPorId(id);
        return comentario is null ? NotFound("Comentário não encontrado.") : Ok(ComentarioRespostaDTO.Converter(comentario));
    }

    /// <summary>Publica um comentário (qualquer usuário logado).</summary>
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Cadastrar([FromBody] ComentarioDTO dto)
    {
        if (IdUsuarioLogado() is not { } idUsuario) return Unauthorized();
        if (await _musicaRepository.BuscarPorId(dto.IdMusica) is null) return BadRequest("A música informada não existe.");

        var comentario = new Comentario
        {
            IdMusica = dto.IdMusica,
            IdUsuario = idUsuario,
            Texto = dto.Texto.Trim(),
            DataComentario = DateTime.Now
        };

        await _comentarioRepository.Cadastrar(comentario);

        var criado = await _comentarioRepository.BuscarPorId(comentario.IdComentario);
        return CreatedAtAction(nameof(BuscarPorId), new { id = comentario.IdComentario }, ComentarioRespostaDTO.Converter(criado!));
    }

    /// <summary>Edita o texto de um comentário (somente quem escreveu).</summary>
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Atualizar(int id, [FromBody] ComentarioAtualizacaoDTO dto)
    {
        var comentario = await _comentarioRepository.BuscarPorId(id);
        if (comentario is null) return NotFound("Comentário não encontrado.");
        if (comentario.IdUsuario != IdUsuarioLogado()) return Forbid();

        await _comentarioRepository.Atualizar(id, dto.Texto.Trim());
        return NoContent();
    }

    /// <summary>Exclui um comentário (quem escreveu ou o administrador).</summary>
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Excluir(int id)
    {
        var comentario = await _comentarioRepository.BuscarPorId(id);
        if (comentario is null) return NotFound("Comentário não encontrado.");
        if (comentario.IdUsuario != IdUsuarioLogado() && !User.IsInRole("Admin")) return Forbid();

        await _comentarioRepository.Excluir(id);
        return NoContent();
    }

    private int? IdUsuarioLogado() =>
        int.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sub), out var id) ? id : null;
}
