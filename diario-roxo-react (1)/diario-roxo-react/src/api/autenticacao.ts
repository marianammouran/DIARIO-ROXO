import type { RespostaLogin } from "../types/auth";
import type { usuario } from "../types/usuario";
import { api } from "./api";

export async function fazerLogin(email: string, senha: string): Promise<RespostaLogin> {
    const resposta = await api.post<RespostaLogin>("Login", { email, senha });
    return resposta.data;
}

// Cadastro público: a API sempre cria o usuário com TipoUsuario "Usuario"
export async function cadastrar(nome: string, email: string, senha: string): Promise<usuario> {
    const resposta = await api.post<usuario>("Usuario", { nome, email, senha });
    return resposta.data;
}

export async function buscarPerfil(): Promise<usuario> {
    const resposta = await api.get<usuario>("Usuario/perfil");
    return resposta.data;
}
