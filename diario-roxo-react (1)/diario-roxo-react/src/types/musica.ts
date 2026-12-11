// Música devolvida pela API (entidade Musica com álbum e gênero)
export interface Musica {
    idMusica: number;
    titulo: string;
    idAlbum: number;
    idGenero: number;
    numeroFaixa: number;
    dataLancamento: string;      // AAAA-MM-DD
    duracao: number;             // em segundos
    imagemCapa: string | null;
    descricao: string | null;
    inicioRefrao: number | null; // segundo em que o refrão começa
    linkLetra: string | null;    // link da letra em site licenciado
    idAlbumNavigation: {
        idAlbum: number;
        nome: string;
        dataLancamento: string;
        capa: string | null;
        tipoLancamento: string;
    };
    idGeneroNavigation: {
        idGenero: number;
        nome: string;
    };
}

// Resposta paginada da listagem de músicas
export interface RespostaMusicas {
    items: Musica[];
    total: number;
    pagina: number;
    tamanhoPagina: number;
}

// Dados enviados para cadastrar ou editar uma música (MusicaDTO)
export interface DadosMusica {
    titulo: string;
    idAlbum: number;
    idGenero: number;
    numeroFaixa: number;
    dataLancamento: string;
    duracao: number;
    imagemCapa: string | null;
    descricao: string | null;
    inicioRefrao: number | null;
    linkLetra: string | null;
}
