import axios from "axios";
import { encerrarSessao, obterToken } from "../services/sessaoService";

// Endereço da API do Diário Roxo!
// - aberto pela própria API (http://localhost:5180): usa o mesmo endereço do site
// - rodando pelo Vite (npm run dev, porta 5173 ou outra): chama a API em http://localhost:5180
const abertoPelaApi = window.location.port === "5180" || window.location.port === "7180";

export const api = axios.create({
    baseURL: abertoPelaApi ? "/api/" : "http://localhost:5180/api/"
});

// interceptors -> intercepta as requisições antes de enviá-las para a API para configurar a autenticação
api.interceptors.request.use((config) => {

    const token = obterToken();

    // se existir um token, adiciona ao cabeçalho da requisição
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Se a API responder 401 para alguém logado (token vencido ou conta desativada),
// encerra a sessão e volta para o login
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        if (erro.response?.status === 401 && obterToken()) {
            encerrarSessao();
            window.location.href = "/";
        }
        return Promise.reject(erro);
    }
);
