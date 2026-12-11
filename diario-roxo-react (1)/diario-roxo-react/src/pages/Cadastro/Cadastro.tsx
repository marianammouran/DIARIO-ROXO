import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/logo-diario-roxo.svg";
import "../Login/Login.css";
import { cadastrar } from "../../api/autenticacao";
import { mensagemErro } from "../../utils/formatacao";

// Cadastro público: cria sempre um usuário comum (fã). Administrador só é criado por outro administrador.
function Cadastro() {

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    const navigate = useNavigate();

    async function gerenciarCadastro(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim() || !email.trim() || !senha) return setErro("Preencha nome, e-mail e senha.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro("Digite um e-mail válido.");
        if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.");
        if (senha !== confirmacao) return setErro("As senhas não são iguais.");

        setCarregando(true);
        try {
            await cadastrar(nome.trim(), email.trim(), senha);
            navigate("/?cadastro=ok", { replace: true });
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível criar a conta."));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="area-login">
            <section className="lado-ilustracao" aria-hidden="true">
                <p className="nota-mao">bem-vinda(o)!</p>
                <img src="/img/olivia.png" alt="" className="ilustracao-olivia" />
                <span className="fita fita-1"></span>
                <span className="fita fita-2"></span>
            </section>

            <section className="conteudo-login">
                <div className="marca">
                    <img src={logo} alt="" />
                    <span>Diário <em>Roxo!</em></span>
                </div>

                <p className="descricao">Crie sua conta para comentar as músicas e sugerir faixas para o catálogo.</p>

                <form onSubmit={gerenciarCadastro} noValidate>
                    <div className="campo-formulario">
                        <label htmlFor="nome">Nome</label>
                        <input id="nome" type="text" name="nome" maxLength={100} placeholder="Como você quer ser chamada(o)?"
                            value={nome} onChange={(e) => setNome(e.target.value)} />
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="email">E-mail</label>
                        <input id="email" type="email" name="email" maxLength={100} placeholder="exemplo@email.com" autoComplete="email"
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className="grade-formulario">
                        <div className="campo-formulario">
                            <label htmlFor="senha">Senha</label>
                            <input id="senha" type="password" name="senha" placeholder="Mínimo 8 caracteres" autoComplete="new-password"
                                value={senha} onChange={(e) => setSenha(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="confirmacao">Confirme a senha</label>
                            <input id="confirmacao" type="password" name="confirmacao" autoComplete="new-password"
                                value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
                        </div>
                    </div>

                    {erro && <p className="alerta erro">{erro}</p>}

                    <button type="submit" className="botao-roxo largo" disabled={carregando}>
                        {carregando ? "Criando conta..." : "Criar conta"}
                    </button>
                </form>

                <p className="mensagem-cadastro">Já tem conta? <Link to="/">Entrar</Link></p>
            </section>
        </main>
    );
}

export default Cadastro;
