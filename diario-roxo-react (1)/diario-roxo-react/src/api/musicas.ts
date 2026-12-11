import type { DadosMusica, Musica, RespostaMusicas } from "../types/musica";
import { api } from "./api";

export interface FiltrosMusica {
    busca?: string;     // título ou nome do álbum
    idAlbum?: number;
    idGenero?: number;
}

export async function listarMusicas(
    pagina: number = 1,
    tamanhoPagina: number = 100,
    filtros: FiltrosMusica = {}
): Promise<RespostaMusicas> {
    // params: o axios monta a URL, ex.: Musica?pagina=1&tamanhoPagina=100&busca=vampire
    const resposta = await api.get<RespostaMusicas>("Musica", {
        params: { pagina, tamanhoPagina, ...filtros }
    });
    return resposta.data;
}

export async function buscarMusicaId(id: number): Promise<Musica> {
    const resposta = await api.get<Musica>(`Musica/${id}`);
    return resposta.data;
}

export async function cadastrarMusica(dados: DadosMusica): Promise<Musica> {
    const resposta = await api.post<Musica>("Musica", dados);
    return resposta.data;
}

export async function editarMusica(id: number, dados: DadosMusica): Promise<void> {
    await api.put(`Musica/${id}`, dados);
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musica/${id}`);
}
