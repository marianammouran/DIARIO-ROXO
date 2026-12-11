using DiarioRoxo.WebAPI.DTO;

namespace DiarioRoxo.WebAPI.Interfaces;

public interface IDashboardRepository
{
    Task<DashboardDTO> Resumo();
}
