// Formato do usuário devolvido pela API (UsuarioRespostaDTO)
export interface usuario {
    idUsuario: number;
    nome: string;
    email: string;
    tipoUsuario: "Admin" | "Usuario";
    ativo: boolean;
    dataCadastro: string;
}
