import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/logo-diario-roxo.svg";
import "./Login.css";
import { fazerLogin } from "../../api/autenticacao";
import { salvarSessao } from "../../services/sessaoService";
import { mensagemErro } from "../../utils/formatacao";

function Login() {

    // estados para armazenar e atualizar e-mail e senha
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    const navigate = useNavigate();

    // A página de cadastro volta para cá com ?cadastro=ok na URL
    const contaCriada = new URLSearchParams(window.location.search).get("cadastro") === "ok";

    async function gerenciarLogin(evento: FormEvent<HTMLFormElement>) {
        // impede o comportamento padrão do formulário (recarregar a página)
        evento.preventDefault();
        setErro("");

        if (!email.trim() || !senha) {
            setErro("Preencha o e-mail e a senha.");
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fazerLogin(email.trim(), senha);

            salvarSessao(resposta);

            // administrador vai para o painel, fã vai para a home
            navigate(resposta.usuario.tipoUsuario === "Admin" ? "/painel" : "/home", { replace: true });
        } catch (falha) {
            console.error("Erro ao realizar login:", falha);
            setErro(mensagemErro(falha, "E-mail ou senha inválidos."));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="area-login">
            <section className="lado-ilustracao" aria-hidden="true">
                <p className="nota-mao">querido diário,</p>
                <img src="/img/olivia.png" alt="" className="ilustracao-olivia" />
                <span className="fita fita-1"></span>
                <span className="fita fita-2"></span>
            </section>

            <section className="conteudo-login">
                <div className="marca">
                    <img src={logo} alt="" />
                    <span>Diário <em>Roxo!</em></span>
                </div>

                <p className="descricao">Toda a discografia da Olivia Rodrigo, faixa por faixa, com o refrão, a letra e o que os fãs acham.</p>

                {contaCriada && <p className="alerta sucesso">Conta criada com sucesso! Agora é só entrar.</p>}

                <form onSubmit={gerenciarLogin} noValidate>
                    <div className="campo-formulario">
                        <label htmlFor="email">E-mail</label>
                        <input id="email" type="email" name="email" placeholder="exemplo@email.com" autoComplete="email"
                            value={email}
                            onChange={(evento) => setEmail(evento.target.value)} />
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="senha">Senha</label>
                        <input id="senha" type="password" name="senha" placeholder="Digite sua senha" autoComplete="current-password"
                            value={senha}
                            onChange={(evento) => setSenha(evento.target.value)} />
                    </div>

                    {/* Renderização condicional: só mostra se existir erro */}
                    {erro && <p className="alerta erro">{erro}</p>}

                    <button type="submit" className="botao-roxo largo" disabled={carregando}>
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>
                </form>

                <p className="mensagem-cadastro">Ainda não tem uma conta? <Link to="/cadastro">Cadastre-se</Link></p>
            </section>
        </main>
    );
}

export default Login;
