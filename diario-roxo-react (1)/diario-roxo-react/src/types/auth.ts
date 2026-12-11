// resposta que recebemos da API no login (POST api/Login)
// os nomes precisam ser iguais aos do JSON retornado pela API
import type { usuario } from "./usuario";

export interface RespostaLogin {
    token: string;
    expiracaoUtc: string;
    usuario: usuario;
}
