@echo off
chcp 65001 >nul
title Diario Roxo - API + site
echo.
echo  ==== DIARIO ROXO ====
echo  Fechando versoes antigas que estejam abertas...
taskkill /IM DiarioRoxo.WebAPI.exe /F >nul 2>&1
echo  Iniciando a API e o site (a primeira vez demora um pouco)...
echo  O navegador abre sozinho em alguns segundos. Se a pagina nao carregar, espere e aperte F5.
echo  Para PARAR, feche esta janela.
echo.
start "" cmd /c "timeout /t 15 /nobreak >nul & start http://localhost:5180"
cd /d "%~dp0DiarioRoxo.WebAPI"
dotnet run --launch-profile http
echo.
echo  A API parou. Se apareceu erro em vermelho acima, tire um print.
pause
