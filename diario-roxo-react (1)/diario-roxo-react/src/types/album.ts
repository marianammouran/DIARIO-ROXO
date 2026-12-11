// Faixa resumida que vem dentro do álbum (FaixaResumoDTO)
export interface FaixaResumo {
    idMusica: number;
    numeroFaixa: number;
    titulo: string;
    duracao: number;
    idGenero: number;
    genero: string | null;
}

export type TipoLancamento = "Album" | "EP" | "Single" | "Deluxe" | "Outro";

// Álbum devolvido pela API (AlbumRespostaDTO)
export interface Album {
    idAlbum: number;
    nome: string;
    dataLancamento: string;     // AAAA-MM-DD
    capa: string | null;
    descricao: string | null;
    tipoLancamento: TipoLancamento;
    totalMusicas: number;
    musicas: FaixaResumo[];
}

// Dados enviados para cadastrar ou editar um álbum (AlbumDTO)
export interface DadosAlbum {
    nome: string;
    dataLancamento: string;
    capa: string | null;
    descricao: string | null;
    tipoLancamento: TipoLancamento;
}
