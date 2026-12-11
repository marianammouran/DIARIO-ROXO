import type { Album, DadosAlbum } from "../types/album";
import { api } from "./api";

export async function listarAlbuns(busca?: string): Promise<Album[]> {
    const resposta = await api.get<Album[]>("Album", { params: { busca } });
    return resposta.data;
}

export async function buscarAlbumId(id: number): Promise<Album> {
    const resposta = await api.get<Album>(`Album/${id}`);
    return resposta.data;
}

export async function cadastrarAlbum(dados: DadosAlbum): Promise<void> {
    await api.post("Album", dados);
}

export async function editarAlbum(id: number, dados: DadosAlbum): Promise<void> {
    await api.put(`Album/${id}`, dados);
}

export async function excluirAlbum(id: number): Promise<void> {
    await api.delete(`Album/${id}`);
}
