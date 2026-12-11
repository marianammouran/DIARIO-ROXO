import type { RespostaLogin } from "../types/auth";
import type { usuario } from "../types/usuario";

// Salva a sessão do usuário depois do login
export function salvarSessao(dados: RespostaLogin) {
    // sessionStorage: guarda as informações enquanto a aba do navegador estiver aberta
    sessionStorage.setItem("token", dados.token);

    // JSON.stringify: transforma o objeto usuario em texto para poder salvar
    sessionStorage.setItem("usuario", JSON.stringify(dados.usuario));

    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function obterToken() {
    return sessionStorage.getItem("token");
}

export function obterUsuario() {
    const usuario = sessionStorage.getItem("usuario");

    // JSON.parse: transforma o texto JSON de volta em objeto
    return usuario ? JSON.parse(usuario) as usuario : null;
}

// Atualiza os dados do usuário salvos na sessão (ex.: depois de editar o perfil)
export function atualizarUsuarioSessao(dados: Partial<usuario>) {
    const atual = obterUsuario();
    if (!atual) return;

    sessionStorage.setItem("usuario", JSON.stringify({ ...atual, ...dados }));

    // Avisa os componentes (ex.: MenuUsuario) que o usuário mudou
    window.dispatchEvent(new Event("usuarioAtualizado"));
}

// Limpa a sessão do navegador
export function encerrarSessao() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("expiracaoUtc");
}

export function sessaoValida() {
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc");

    if (!token || !expiracaoUtc) {
        return false;
    }

    // true se o token ainda estiver dentro do prazo de validade
    return new Date(expiracaoUtc).getTime() > Date.now();
}

export function ehAdministrador() {
    return obterUsuario()?.tipoUsuario === "Admin";
}
