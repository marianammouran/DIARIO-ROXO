using DiarioRoxo.WebAPI.DTO;
using DiarioRoxo.WebAPI.Interfaces;
using DiarioRoxo.WebAPI.Models;
using DiarioRoxo.WebAPI.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace DiarioRoxo.WebAPI.Controllers;

/// <summary>
/// Sugestões de músicas enviadas pelos fãs.
/// A música só entra no catálogo quando o administrador APROVA a sugestão.
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize]
public class SugestaoController : ControllerBase
{
    private static readonly string[] StatusPermitidos = { "Pendente", "Aprovada", "Recusada" };

    private readonly ISugestaoRepository _sugestaoRepository;
    private readonly IAlbumRepository _albumRepository;
    private readonly IGeneroRepository _generoRepository;
    private readonly IMusicaRepository _musicaRepository;

    public SugestaoController(ISugestaoRepository sugestaoRepository, IAlbumRepository albumRepository,
        IGeneroRepository generoRepository, IMusicaRepository musicaRepository)
    {
        _sugestaoRepository = sugestaoRepository;
        _albumRepository = albumRepository;
        _generoRepository = generoRepository;
        _musicaRepository = musicaRepository;
    }

    /// <summary>Lista todas as sugestões (somente administrador). Filtro opcional: Pendente, Aprovada ou Recusada.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Listar([FromQuery] string? status = null)
    {
        if (status is not null && !StatusPermitidos.Contains(status))
            return BadRequest("Status deve ser Pendente, Aprovada ou Recusada.");

        var sugestoes = await _sugestaoRepository.Listar(status);
        return Ok(sugestoes.Select(SugestaoRespostaDTO.Converter));
    }

    /// <summary>Lista as sugestões do usuário logado, com a resposta do administrador.</summary>
    [HttpGet("minhas")]
    public async Task<IActionResult> Minhas()
    {
        if (IdUsuarioLogado() is not { } id) return Unauthorized();
        var sugestoes = await _sugestaoRepository.ListarPorUsuario(id);
        return Ok(sugestoes.Select(SugestaoRespostaDTO.Converter));
    }

    /// <summary>Busca uma sugestão (quem enviou ou o administrador).</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        var sugestao = await _sugestaoRepository.BuscarPorId(id);
        if (sugestao is null) return NotFound("Sugestão não encontrada.");
        if (sugestao.IdUsuario != IdUsuarioLogado() && !User.IsInRole("Admin")) return Forbid();
        return Ok(SugestaoRespostaDTO.Converter(sugestao));
    }

    /// <summary>Envia uma sugestão de música (qualquer usuário logado). Ela fica "Pendente" até o administrador analisar.</summary>
    [HttpPost]
    public async Task<IActionResult> Cadastrar([FromBody] SugestaoDTO dto)
    {
        if (IdUsuarioLogado() is not { } idUsuario) return Unauthorized();
        if (dto.IdAlbum is { } idAlbum && await _albumRepository.BuscarPorId(idAlbum) is null)
            return BadRequest("O álbum informado não existe.");

        var sugestao = new Sugestao
        {
            IdUsuario = idUsuario,
            Titulo = dto.Titulo.Trim(),
            IdAlbum = dto.IdAlbum,
            LinkLetra = string.IsNullOrWhiteSpace(dto.LinkLetra) ? null : dto.LinkLetra.Trim(),
            Motivo = string.IsNullOrWhiteSpace(dto.Motivo) ? null : dto.Motivo.Trim(),
            Status = "Pendente",
            DataSugestao = DateTime.Now
        };

        await _sugestaoRepository.Cadastrar(sugestao);

        var criada = await _sugestaoRepository.BuscarPorId(sugestao.IdSugestao);
        return CreatedAtAction(nameof(BuscarPorId), new { id = sugestao.IdSugestao }, SugestaoRespostaDTO.Converter(criada!));
    }

    /// <summary>
    /// Aprova uma sugestão pendente (somente administrador): cadastra a música com os dados enviados
    /// (mesmos campos do cadastro de música) e marca a sugestão como "Aprovada".
    /// </summary>
    [HttpPut("{id:int}/aprovar")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Aprovar(int id, [FromBody] AprovarSugestaoDTO dto)
    {
        var sugestao = await _sugestaoRepository.BuscarPorId(id);
        if (sugestao is null) return NotFound("Sugestão não encontrada.");
        if (sugestao.Status != "Pendente") return BadRequest("Esta sugestão já foi analisada.");

        var erroRelacao = await MusicaController.ValidarRelacionamentos(dto, _albumRepository, _generoRepository);
        if (erroRelacao is not null) return BadRequest(erroRelacao);

        var musica = MusicaController.Converter(dto);
        try
        {
            await _sugestaoRepository.Aprovar(id, musica,
                string.IsNullOrWhiteSpace(dto.RespostaAdmin) ? null : dto.RespostaAdmin.Trim());
        }
        catch (DbUpdateException erro) when (ErrosBanco.Duplicado(erro))
        {
            return Conflict("Já existe uma música com esse título ou com esse número de faixa neste álbum.");
        }
        catch (DbUpdateException erro) when (ErrosBanco.Restricao(erro))
        {
            return BadRequest("Os dados da música não respeitam as regras do banco.");
        }

        return Ok(new
        {
            sugestao = SugestaoRespostaDTO.Converter((await _sugestaoRepository.BuscarPorId(id))!),
            musica = await _musicaRepository.BuscarPorId(musica.IdMusica)
        });
    }

    /// <summary>Recusa uma sugestão pendente (somente administrador), com uma resposta para o fã.</summary>
    [HttpPut("{id:int}/recusar")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Recusar(int id, [FromBody] RecusarSugestaoDTO dto)
    {
        var sugestao = await _sugestaoRepository.BuscarPorId(id);
        if (sugestao is null) return NotFound("Sugestão não encontrada.");
        if (sugestao.Status != "Pendente") return BadRequest("Esta sugestão já foi analisada.");

        await _sugestaoRepository.Recusar(id, dto.RespostaAdmin.Trim());
        return NoContent();
    }

    /// <summary>Exclui uma sugestão: quem enviou (enquanto estiver pendente) ou o administrador.</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var sugestao = await _sugestaoRepository.BuscarPorId(id);
        if (sugestao is null) return NotFound("Sugestão não encontrada.");

        var ehAdmin = User.IsInRole("Admin");
        if (!ehAdmin && (sugestao.IdUsuario != IdUsuarioLogado() || sugestao.Status != "Pendente")) return Forbid();

        await _sugestaoRepository.Excluir(id);
        return NoContent();
    }

    private int? IdUsuarioLogado() =>
        int.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sub), out var id) ? id : null;
}
