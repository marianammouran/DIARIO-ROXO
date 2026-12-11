import type { Comentario } from "../types/comentario";
import { api } from "./api";

export async function listarComentarios(idMusica: number): Promise<Comentario[]> {
    const resposta = await api.get<Comentario[]>(`Comentario/musica/${idMusica}`);
    return resposta.data;
}

export async function listarComentariosRecentes(quantidade: number = 6): Promise<Comentario[]> {
    const resposta = await api.get<Comentario[]>("Comentario/recentes", { params: { quantidade } });
    return resposta.data;
}

export async function comentar(idMusica: number, texto: string): Promise<Comentario> {
    const resposta = await api.post<Comentario>("Comentario", { idMusica, texto });
    return resposta.data;
}

export async function editarComentario(id: number, texto: string): Promise<void> {
    await api.put(`Comentario/${id}`, { texto });
}

export async function excluirComentario(id: number): Promise<void> {
    await api.delete(`Comentario/${id}`);
}
