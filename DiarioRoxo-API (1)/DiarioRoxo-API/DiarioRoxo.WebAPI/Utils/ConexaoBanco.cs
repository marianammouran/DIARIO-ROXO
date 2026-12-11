using Microsoft.Data.SqlClient;

namespace DiarioRoxo.WebAPI.Utils;

/// <summary>
/// Descobre qual SQL Server existe no computador, para o projeto rodar em qualquer máquina.
/// Primeiro tenta o servidor da ConnectionString do appsettings.json. Se não conseguir conectar,
/// tenta os servidores mais comuns em computadores de escola/casa:
/// LocalDB (vem com o Visual Studio), SQL Express e o SQL Server padrão.
/// </summary>
public static class ConexaoBanco
{
    private static readonly string[] ServidoresComuns =
    {
        @"(localdb)\MSSQLLocalDB",
        @".\SQLEXPRESS",
        @"localhost",
        @"localhost\SQLEXPRESS"
    };

    public static string Escolher(string conexaoConfigurada)
    {
        var original = new SqlConnectionStringBuilder(conexaoConfigurada);
        var candidatos = new List<string> { original.DataSource };
        candidatos.AddRange(ServidoresComuns.Where(s => !string.Equals(s, original.DataSource, StringComparison.OrdinalIgnoreCase)));

        foreach (var servidor in candidatos)
        {
            var teste = new SqlConnectionStringBuilder(original.ConnectionString)
            {
                DataSource = servidor,
                InitialCatalog = "master",
                // o LocalDB pode demorar alguns segundos para ligar na primeira vez
                ConnectTimeout = servidor.StartsWith("(localdb)", StringComparison.OrdinalIgnoreCase) ? 30 : 5
            };

            try
            {
                using var conexao = new SqlConnection(teste.ConnectionString);
                conexao.Open();
                Console.WriteLine($"[Diário Roxo] SQL Server encontrado: {servidor}");
                return new SqlConnectionStringBuilder(original.ConnectionString) { DataSource = servidor }.ConnectionString;
            }
            catch
            {
                Console.WriteLine($"[Diário Roxo] Não conectou em {servidor}, tentando o próximo...");
            }
        }

        Console.WriteLine("[Diário Roxo] Nenhum SQL Server encontrado. Instale/ligue o SQL Server ou ajuste a ConnectionString no appsettings.json.");
        return conexaoConfigurada;
    }
}
