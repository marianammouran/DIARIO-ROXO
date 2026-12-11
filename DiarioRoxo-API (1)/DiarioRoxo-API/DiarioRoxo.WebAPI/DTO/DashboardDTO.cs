namespace DiarioRoxo.WebAPI.DTO;

/// <summary>Números do painel do administrador.</summary>
public record DashboardDTO(
    int TotalMusicas,
    int TotalAlbuns,
    int TotalGeneros,
    int UsuariosAtivos,
    int TotalComentarios,
    int SugestoesPendentes,
    int MusicasSemRefrao,
    int MusicasSemLetra);
