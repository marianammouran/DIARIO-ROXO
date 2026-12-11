import type { usuario } from "../types/usuario";
import { api } from "./api";

export interface DadosAtualizacaoUsuario {
    nome: string;
    email: string;
    senha?: string | null;
    tipoUsuario?: usuario["tipoUsuario"];
    ativo?: boolean;
}

export async function listarUsuarios(): Promise<usuario[]> {
    const resposta = await api.get<usuario[]>("Usuario");
    return resposta.data;
}

// Somente o administrador consegue criar outro administrador
export async function criarUsuario(nome: string, email: string, senha: string, tipoUsuario: usuario["tipoUsuario"]): Promise<usuario> {
    const resposta = await api.post<usuario>("Usuario", { nome, email, senha, tipoUsuario });
    return resposta.data;
}

export async function atualizarUsuario(id: number, dados: DadosAtualizacaoUsuario): Promise<void> {
    await api.put(`Usuario/${id}`, dados);
}

// A API não apaga: o trigger do banco desativa o usuário (soft delete)
export async function desativarUsuario(id: number): Promise<void> {
    await api.delete(`Usuario/${id}`);
}
