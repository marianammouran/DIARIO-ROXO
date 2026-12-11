// Comentário de um fã (ComentarioRespostaDTO)
export interface Comentario {
    idComentario: number;
    idMusica: number;
    tituloMusica: string | null;
    idUsuario: number;
    nomeUsuario: string;
    texto: string;
    dataComentario: string;
}
