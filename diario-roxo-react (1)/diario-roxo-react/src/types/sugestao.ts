export type StatusSugestao = "Pendente" | "Aprovada" | "Recusada";

// Sugestão de música (SugestaoRespostaDTO)
export interface Sugestao {
    idSugestao: number;
    idUsuario: number;
    nomeUsuario: string;
    titulo: string;
    idAlbum: number | null;
    nomeAlbum: string | null;
    linkLetra: string | null;
    motivo: string | null;
    status: StatusSugestao;
    respostaAdmin: string | null;
    idMusica: number | null;
    dataSugestao: string;
    dataAnalise: string | null;
}

// Enviado pelo fã (SugestaoDTO)
export interface DadosSugestao {
    titulo: string;
    idAlbum: number | null;
    linkLetra: string | null;
    motivo: string | null;
}
