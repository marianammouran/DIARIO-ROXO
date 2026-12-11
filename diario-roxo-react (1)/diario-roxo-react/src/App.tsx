import { BrowserRouter, Route, Routes } from "react-router-dom"
import Login from "./pages/Login/Login"
import Cadastro from "./pages/Cadastro/Cadastro"
import Home from "./pages/Home/Home"
import Musicas from "./pages/Musicas/Musicas"
import Detalhes from "./pages/Detalhes/Detalhes"
import Albuns from "./pages/Albuns/Albuns"
import Sugerir from "./pages/Sugerir/Sugerir"
import Perfil from "./pages/Perfil/Perfil"
import Painel from "./pages/Painel/Painel"
import Generos from "./pages/Generos/Generos"
import Usuarios from "./pages/Usuarios/Usuarios"
import Sugestoes from "./pages/Sugestoes/Sugestoes"
import NaoEncontrada from "./pages/NaoEncontrada/NaoEncontrada"
import RotaProtegida from "./routes/RotaProtegida"

function App() {
  return (
    // habilita a navegação entre páginas
    <BrowserRouter>
      <Routes>
        {/* Rotas públicas */}
        <Route path="/" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        {/* Só consigo acessar se estiver autenticado (qualquer perfil) */}
        <Route element={<RotaProtegida />}>
          <Route path="/home" element={<Home />} />
          <Route path="/musicas" element={<Musicas />} />
          <Route path="/musicas/:id" element={<Detalhes />} />
          <Route path="/albuns" element={<Albuns />} />
          <Route path="/sugerir" element={<Sugerir />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        {/* Rotas exclusivas para administradores */}
        <Route element={<RotaProtegida perfilPermitido="Admin" />}>
          <Route path="/painel" element={<Painel />} />
          <Route path="/generos" element={<Generos />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/sugestoes" element={<Sugestoes />} />
        </Route>

        {/* Rota para páginas que não existem */}
        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
