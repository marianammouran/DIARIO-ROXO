import { useEffect, useState, type FormEvent } from "react";

import LayoutPagina from "../../components/LayoutPagina";
import Popup from "../../components/Popup";
import type { usuario } from "../../types/usuario";
import { atualizarUsuario, criarUsuario, desativarUsuario, listarUsuarios } from "../../api/usuarios";
import { obterUsuario } from "../../services/sessaoService";
import { formatarData, mensagemErro } from "../../utils/formatacao";

// Página exclusiva do administrador
function Usuarios() {

    const eu = obterUsuario();

    const [usuarios, setUsuarios] = useState<usuario[]>([]);
    const [busca, setBusca] = useState("");
    const [erro, setErro] = useState("");

    // Popup de novo usuário
    const [popupAberto, setPopupAberto] = useState(false);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [tipo, setTipo] = useState<usuario["tipoUsuario"]>("Usuario");
    const [erroFormulario, setErroFormulario] = useState("");

    async function carregar() {
        try {
            setUsuarios(await listarUsuarios());
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível carregar os usuários."));
        }
    }

    useEffect(() => {
        carregar();
    }, []);

    const filtrados = usuarios.filter((u) =>
        `${u.nome} ${u.email}`.toLowerCase().includes(busca.trim().toLowerCase()));

    function abrirNovo() {
        setNome("");
        setEmail("");
        setSenha("");
        setTipo("Usuario");
        setErroFormulario("");
        setPopupAberto(true);
    }

    async function criar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroFormulario("");

        if (!nome.trim() || !email.trim()) return setErroFormulario("Preencha nome e e-mail.");
        if (senha.length < 8) return setErroFormulario("A senha precisa ter pelo menos 8 caracteres.");

        try {
            await criarUsuario(nome.trim(), email.trim(), senha, tipo);
            setPopupAberto(false);
            await carregar();
        } catch (falha) {
            setErroFormulario(mensagemErro(falha, "Não foi possível criar o usuário."));
        }
    }

    // Troca entre Fã e Administrador
    async function trocarTipo(u: usuario) {
        const novo = u.tipoUsuario === "Admin" ? "Usuario" : "Admin";
        if (!window.confirm(`Mudar ${u.nome} para ${novo === "Admin" ? "Administrador" : "Fã"}?`)) return;

        try {
            await atualizarUsuario(u.idUsuario, { nome: u.nome, email: u.email, tipoUsuario: novo, ativo: u.ativo });
            await carregar();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível alterar o perfil."));
        }
    }

    async function alternarAtivo(u: usuario) {
        try {
            if (u.ativo) {
                if (!window.confirm(`Desativar ${u.nome}? A pessoa não consegue mais entrar.`)) return;
                await desativarUsuario(u.idUsuario);
            } else {
                await atualizarUsuario(u.idUsuario, { nome: u.nome, email: u.email, tipoUsuario: u.tipoUsuario, ativo: true });
            }
            await carregar();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível alterar o usuário."));
        }
    }

    return (
        <LayoutPagina titulo="Usuários" subtitulo="Fãs e administradores cadastrados.">
            <div className="barra-filtros">
                <div className="campo-busca">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="search" placeholder="Buscar por nome ou e-mail..." value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>
                <button type="button" className="botao-roxo" onClick={abrirNovo}>
                    <i className="fa-solid fa-user-plus"></i> Novo usuário
                </button>
            </div>

            {erro && <p className="mensagem erro">{erro}</p>}

            <section className="caixa secao">
                <div className="tabela">
                    <table>
                        <thead>
                            <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Desde</th><th>Situação</th><th>Ações</th></tr>
                        </thead>
                        <tbody>
                            {filtrados.map((u) => {
                                const souEu = u.idUsuario === eu?.idUsuario;
                                return (
                                    <tr key={u.idUsuario} className={u.ativo ? "" : "inativo"}>
                                        <td><strong>{u.nome}</strong>{souEu && <small className="texto-fraco"> (você)</small>}</td>
                                        <td>{u.email}</td>
                                        <td><span className={`etiqueta ${u.tipoUsuario === "Admin" ? "rosa" : ""}`}>{u.tipoUsuario === "Admin" ? "Administrador" : "Fã"}</span></td>
                                        <td>{formatarData(u.dataCadastro)}</td>
                                        <td>{u.ativo ? <span className="etiqueta status-aprovada">Ativo</span> : <span className="etiqueta status-recusada">Inativo</span>}</td>
                                        <td className="acoes">
                                            {!souEu && (
                                                <>
                                                    <button type="button" className="botao-acao" title="Trocar perfil" onClick={() => trocarTipo(u)}>
                                                        <i className="fa-solid fa-user-shield"></i>
                                                    </button>
                                                    <button type="button" className={`botao-acao ${u.ativo ? "perigo" : "sucesso"}`}
                                                        title={u.ativo ? "Desativar" : "Reativar"} onClick={() => alternarAtivo(u)}>
                                                        <i className={`fa-solid ${u.ativo ? "fa-user-slash" : "fa-user-check"}`}></i>
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            <Popup titulo="Novo usuário" aberto={popupAberto} aoFechar={() => setPopupAberto(false)}>
                <form className="formulario" onSubmit={criar} noValidate>
                    <div className="campo-formulario">
                        <label htmlFor="nome-usuario">Nome *</label>
                        <input id="nome-usuario" type="text" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} />
                    </div>
                    <div className="campo-formulario">
                        <label htmlFor="email-usuario">E-mail *</label>
                        <input id="email-usuario" type="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="grade-formulario">
                        <div className="campo-formulario">
                            <label htmlFor="senha-usuario">Senha inicial *</label>
                            <input id="senha-usuario" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
                        </div>
                        <div className="campo-formulario">
                            <label htmlFor="tipo-usuario">Perfil *</label>
                            <select id="tipo-usuario" value={tipo} onChange={(e) => setTipo(e.target.value as usuario["tipoUsuario"])}>
                                <option value="Usuario">Fã</option>
                                <option value="Admin">Administrador</option>
                            </select>
                        </div>
                    </div>

                    {erroFormulario && <p className="alerta erro">{erroFormulario}</p>}

                    <div className="botoes-formulario">
                        <button type="button" className="botao-claro" onClick={() => setPopupAberto(false)}>Cancelar</button>
                        <button type="submit" className="botao-roxo"><i className="fa-solid fa-floppy-disk"></i> Criar usuário</button>
                    </div>
                </form>
            </Popup>
        </LayoutPagina>
    );
}

export default Usuarios;
