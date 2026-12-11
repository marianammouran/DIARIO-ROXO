import type { DadosMusica } from "../types/musica";
import type { DadosSugestao, StatusSugestao, Sugestao } from "../types/sugestao";
import { api } from "./api";

export async function enviarSugestao(dados: DadosSugestao): Promise<Sugestao> {
    const resposta = await api.post<Sugestao>("Sugestao", dados);
    return resposta.data;
}

export async function listarMinhasSugestoes(): Promise<Sugestao[]> {
    const resposta = await api.get<Sugestao[]>("Sugestao/minhas");
    return resposta.data;
}

// Somente administrador
export async function listarSugestoes(status?: StatusSugestao): Promise<Sugestao[]> {
    const resposta = await api.get<Sugestao[]>("Sugestao", { params: { status } });
    return resposta.data;
}

// Aprovar = cadastrar a música (mesmos campos do cadastro) + resposta opcional para o fã
export async function aprovarSugestao(id: number, musica: DadosMusica, respostaAdmin: string | null): Promise<void> {
    await api.put(`Sugestao/${id}/aprovar`, { ...musica, respostaAdmin });
}

export async function recusarSugestao(id: number, respostaAdmin: string): Promise<void> {
    await api.put(`Sugestao/${id}/recusar`, { respostaAdmin });
}

export async function excluirSugestao(id: number): Promise<void> {
    await api.delete(`Sugestao/${id}`);
}
