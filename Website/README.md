# Vetora · Gestão de Funcionários

Aplicação web com front-end em **React + TypeScript + Tailwind CSS** e servidor + API **REST** em **Express** (sem AJAX/XMLHttpRequest, usando apenas `fetch` moderno).

## Como rodar o projeto

1. Instale as dependências (já instaladas):
   ```bash
   npm install
   ```
2. Compile o front-end e inicie o servidor Express:
   ```bash
   npm run dev
   ```
   > **Dica no Windows PowerShell:** se aparecer erro de política de execução (`npm.ps1 cannot be loaded`), use `npm.cmd run dev` ou execute no Prompt de Comando (`cmd`).

3. Abra no navegador: `http://localhost:3000/`

## Scripts disponíveis

- `npm run build` — gera os arquivos estáticos do front-end na pasta `dist/`
- `npm start` — inicia o servidor Express servindo `dist/` e a API REST
- `npm run dev` — executa `build` e inicia o servidor Express em seguida

## Endpoints REST (`/api`)

- `GET /api/health` — estado do servidor
- `GET /api/tools` · `GET /api/tools/:id` · `PATCH /api/tools/:id`
- `GET /api/orders` · `PATCH /api/orders/:id`
- `GET /api/lockers` · `GET /api/lockers/:id`
- `GET /api/activity`
- `GET /api/conversations` · `POST /api/conversations/:id/messages`
