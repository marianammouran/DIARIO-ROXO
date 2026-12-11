import { useEffect, useState, type FormEvent } from "react";
import "./Perfil.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { usuario } from "../../types/usuario";
import { buscarPerfil } from "../../api/autenticacao";
import { atualizarUsuario } from "../../api/usuarios";
import { atualizarUsuarioSessao } from "../../services/sessaoService";
import { formatarDataLonga, mensagemErro } from "../../utils/formatacao";

function Perfil() {

    const [perfil, setPerfil] = useState<usuario | null>(null);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        async function carregar() {
            try {
                const dados = await buscarPerfil();
                setPerfil(dados);
                setNome(dados.nome);
                setEmail(dados.email);
            } catch (falha) {
                setErro(mensagemErro(falha, "Não foi possível carregar o perfil."));
            }
        }
        carregar();
    }, []);

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setSucesso("");

        if (!perfil) return;
        if (!nome.trim() || !email.trim()) return setErro("Nome e e-mail são obrigatórios.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro("Digite um e-mail válido.");
        if (senha && senha.length < 8) return setErro("A nova senha precisa ter pelo menos 8 caracteres.");
        if (senha !== confirmacao) return setErro("As senhas não são iguais.");

        setSalvando(true);
        try {
            // senha vazia = continua a mesma
            await atualizarUsuario(perfil.idUsuario, { nome: nome.trim(), email: email.trim(), senha: senha || null });
            atualizarUsuarioSessao({ nome: nome.trim(), email: email.trim().toLowerCase() });
            setPerfil({ ...perfil, nome: nome.trim(), email: email.trim().toLowerCase() });
            setSenha("");
            setConfirmacao("");
            setSucesso("Perfil atualizado!");
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o perfil."));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <LayoutPagina titulo="Meu perfil" subtitulo="Seus dados de acesso ao Diário Roxo.">
            {perfil && (
                <div className="grade-perfil">
                    <section className="caixa cartao-perfil">
                        <span className="avatar grande">{perfil.nome.trim().charAt(0).toUpperCase()}</span>
                        <h2>{perfil.nome}</h2>
                        <p className="texto-suave">{perfil.email}</p>
                        <span className={`etiqueta ${perfil.tipoUsuario === "Admin" ? "rosa" : ""}`}>
                            {perfil.tipoUsuario === "Admin" ? "Administrador" : "Fã"}
                        </span>
                        <p className="texto-fraco">No diário desde {formatarDataLonga(perfil.dataCadastro)}</p>
                    </section>

                    <section className="caixa">
                        <h2>Editar dados</h2>
                        <form className="formulario" onSubmit={salvar} noValidate>
                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome</label>
                                <input id="nome" type="text" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} />
                            </div>
                            <div className="campo-formulario">
                                <label htmlFor="email">E-mail</label>
                                <input id="email" type="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>
                            <div className="grade-formulario">
                                <div className="campo-formulario">
                                    <label htmlFor="senha">Nova senha</label>
                                    <input id="senha" type="password" placeholder="Deixe vazio para manter" autoComplete="new-password"
                                        value={senha} onChange={(e) => setSenha(e.target.value)} />
                                </div>
                                <div className="campo-formulario">
                                    <label htmlFor="confirmacao">Confirme a nova senha</label>
                                    <input id="confirmacao" type="password" autoComplete="new-password"
                                        value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
                                </div>
                            </div>

                            {erro && <p className="alerta erro">{erro}</p>}
                            {sucesso && <p className="alerta sucesso">{sucesso}</p>}

                            <div className="botoes-formulario">
                                <button type="submit" className="botao-roxo" disabled={salvando}>
                                    <i className="fa-solid fa-floppy-disk"></i> {salvando ? "Salvando..." : "Salvar"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {!perfil && erro && <p className="mensagem erro">{erro}</p>}
        </LayoutPagina>
    );
}

export default Perfil;
