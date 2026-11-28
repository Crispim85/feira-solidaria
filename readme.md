# Feira Solidária

O **Feira Solidária** é uma plataforma web comunitária desenvolvida com o propósito de conectar pessoas que desejam doar bens e produtos àquelas que precisam deles.

A aplicação permite a divulgação de itens disponíveis para doação (com descrição, condição, quantidade, categoria e localização) além de cadastro/autenticação de usuários, solicitação de doações e troca de mensagens entre doadores e interessados.

> Projeto originalmente iniciado em equipe durante a **Trilha de Desenvolvimento Fullstack do Capacita Brasil/C-Jovem** e estruturado nesta etapa para continuidade, estabilização técnica, segurança e evolução arquitetural.

---

## Arquitetura do Projeto

```text
feira-solidaria/
├── back-end/
│   └── feira-api/           # API REST em Node.js + Express 5 + Prisma + PostgreSQL
│       ├── prisma/          # schema.prisma, migrations/ e seed.js
│       ├── src/
│       │   ├── config/      # Carregamento de .env, CORS e segredo JWT
│       │   ├── controller/  # Handlers HTTP
│       │   ├── middleware/  # Autenticação JWT
│       │   ├── models/      # Acesso ao banco via Prisma Client
│       │   ├── routers/     # Definição das rotas /api/*
│       │   ├── services/    # Regras de negócio e validações
│       │   ├── utils/       # AppError, validação de IDs e errorHandler global
│       │   ├── app.js       # Configuração do Express
│       │   └── index.js     # Entrypoint HTTP
│       └── tests/           # Testes automatizados com Jest + Supertest
├── front-end/               # SPA em React 19 + Vite + Tailwind CSS v4
│   ├── public/              # Imagens estáticas (/banner-3200.jpeg, /default.png, /logo.png)
│   └── src/
│       ├── components/      # Header, Modal, ItemList, Input, Button, AuthLayout, ProtectedRoute
│       ├── contexts/        # AuthContext (sessão JWT e perfil)
│       ├── pages/           # Home, Login, Register, User, ChangePassword, ForgotPassword
│       └── services/        # Cliente Axios unificado e serviços de API
```

---

## Stack Tecnológica

- **Back-end:** Node.js 20+, Express 5, Prisma ORM 6, PostgreSQL 16, `bcryptjs`, `jsonwebtoken`, `cors`, Jest + Supertest.
- **Front-end:** React 19, Vite 7, React Router DOM 7, Axios, Tailwind CSS v4, ESLint 9.

---

## Pré-requisitos

- **Node.js** `>= 20.12` (testado com `v20.19.6`) e **npm** `>= 10`
- **PostgreSQL** `>= 14` (testado com PostgreSQL 16)

---

## Configuração e Execução Local

### 1. Banco de dados PostgreSQL

Crie um banco de dados no PostgreSQL para o projeto (por exemplo, `feira_solidaria`):

```sql
CREATE DATABASE feira_solidaria;
```

### 2. Configurando e iniciando o Back-end (`back-end/feira-api`)

Entre na pasta da API e instale as dependências:

```bash
cd back-end/feira-api
npm install
```

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Edite `back-end/feira-api/.env` com suas credenciais do PostgreSQL e um segredo JWT:

```env
DATABASE_URL="postgresql://postgres:sua_senha@localhost:5432/feira_solidaria?schema=public"
JWT_SECRET="sua-chave-secreta-forte-e-aleatoria"
PORT=3001
CORS_ORIGIN="http://localhost:5173"
```

Gere o Prisma Client, aplique as migrations e execute o seed inicial de categorias:

```bash
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
```

> Em desenvolvimento, caso crie novas alterações no `prisma/schema.prisma`, utilize `npm run prisma:migrate` (`npx prisma migrate dev`).

Inicie o servidor da API:

```bash
npm run dev
```

A API estará disponível em `http://localhost:3001` (verificação rápida em `GET /api/health`).

### 3. Configurando e iniciando o Front-end (`front-end`)

Em outro terminal, acesse a pasta do front-end e instale as dependências:

```bash
cd front-end
npm install
```

Caso ainda não exista um `.env`, copie o modelo:

```bash
cp .env.example .env
```

Conteúdo padrão do `front-end/.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

Inicie o servidor de desenvolvimento Vite:

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

---

## Scripts Disponíveis

### Back-end (`back-end/feira-api`)

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia a API com `nodemon` |
| `npm start` | Inicia a API em modo padrão (`node src/index.js`) |
| `npm test` | Executa a suíte de testes (`jest --runInBand`) |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:migrate` | Cria/aplica migrations em desenvolvimento |
| `npm run prisma:deploy` | Aplica migrations existentes no banco configurado |
| `npm run prisma:seed` | Popula as categorias iniciais na tabela `Categoria` |
| `npm run prisma:studio` | Abre o Prisma Studio para inspeção visual do banco |

### Front-end (`front-end`)

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run build` | Gera o bundle de produção em `dist/` |
| `npm run lint` | Executa análise estática com ESLint |
| `npm run preview` | Pré-visualiza o build de produção |

---

## Modelo de Dados e Relacionamentos

- **`Usuario`**: armazena nome, e-mail único, hash de senha (`senhaHash`), telefone, cidade, bairro e `avatarUrl`.
  - Possui produtos (`Produto`), doações como doador (`DoacoesFeitas`), doações como receptor (`DoacoesRecebidas`) e mensagens (`Mensagem`).
- **`Categoria`**: categorias únicas de produtos (ex.: *Roupas e Calçados*, *Móveis*, *Eletrônicos*, *Livros e Materiais*, *Alimentos*, *Brinquedos*, *Utensílios Domésticos*, *Outros*).
- **`Produto`**: itens publicados para doação (`titulo`, `descricao`, `condicao`, `imagemUrl`, `status`: `DISPONIVEL | RESERVADO | INDISPONIVEL`, `quantidade`, localização e relações com `Usuario` e `Categoria`).
- **`Doacao`**: registro de solicitação/doação ligando `Produto`, `doador` e `receptor` (`status`: `PENDENTE | CONCLUIDA | CANCELADA`, `quantidade`, `observacao`, `concluidaEm`).
  - Ao ser marcada como `CONCLUIDA` pelo doador, a quantidade do produto é decrementada transacionalmente (e seu status passa a `INDISPONIVEL` ao zerar).
- **`Mensagem`**: mensagens vinculadas a uma `Doacao` (`onDelete: Cascade`) e ao `Usuario` autor.

---

## Resumo dos Endpoints da API

Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`.

### Saúde
- `GET /` e `GET /api/health` — status da API.

### Usuários (`/api/usuarios`)
- `POST /api/usuarios` — cadastro de novo usuário (retorna dados seguros + `token`).
- `POST /api/usuarios/login` — autenticação (retorna `token` + `user`).
- `GET /api/usuarios/me` *(auth)* — dados completos do usuário autenticado.
- `PUT /api/usuarios/me/password` *(auth)* — alteração de senha mediante validação da senha atual.
- `GET /api/usuarios` *(auth)* — listagem com campos públicos dos usuários.
- `GET /api/usuarios/:id` *(auth)* — detalhes de usuário (dados privados apenas para o próprio usuário).
- `PUT /api/usuarios/:id` *(auth + dono)* — atualização do próprio perfil.
- `DELETE /api/usuarios/:id` *(auth + dono)* — remoção da própria conta (bloqueada se houver vínculos).

### Categorias (`/api/categorias`)
- `GET /api/categorias` — lista todas as categorias.
- `GET /api/categorias/:id_categoria` — busca categoria por ID.
- `POST /api/categorias` *(auth)* — cria categoria.
- `PUT /api/categorias/:id_categoria` *(auth)* — atualiza categoria.
- `DELETE /api/categorias/:id_categoria` *(auth)* — remove categoria.

### Produtos (`/api/produtos`)
- `GET /api/produtos` — lista produtos (suporta filtros `?q=`, `?categoriaId=`, `?status=`, `?cidade=`, `?doadorId=`).
- `GET /api/produtos/:id_produto` — busca produto por ID.
- `POST /api/produtos` *(auth)* — publica um novo produto vinculado ao usuário logado.
- `PUT /api/produtos/:id_produto` *(auth + dono)* — atualiza produto próprio.
- `DELETE /api/produtos/:id_produto` *(auth + dono)* — remove produto próprio (se sem doações vinculadas).

### Doações (`/api/doacoes`) *(todas exigem auth)*
- `GET /api/doacoes` — lista doações em que o usuário autenticado participa (`?doadorId=`, `?receptorId=`, `?produtoId=`, `?status=`).
- `GET /api/doacoes/:id_doacao` — detalhes da doação (somente participantes).
- `POST /api/doacoes` — solicita doação de um produto disponível.
- `PUT /api/doacoes/:id_doacao` — atualiza observação/quantidade/status (conclusão permitida apenas ao doador).
- `DELETE /api/doacoes/:id_doacao` — remove doação não concluída (somente participantes).

### Mensagens (`/api/mensagens`) *(todas exigem auth)*
- `GET /api/mensagens` — lista mensagens das doações em que o usuário participa.
- `GET /api/mensagens/doacao/:id_doacao` — lista mensagens de uma doação (somente participantes).
- `GET /api/mensagens/:id_mensagem` — busca mensagem por ID (somente participantes).
- `POST /api/mensagens` — envia mensagem em uma doação (somente participantes; `autorId` vem do JWT).
- `DELETE /api/mensagens/:id_mensagem` — remove mensagem (somente o autor).

Também há uma coleção atualizada para importação no Postman/Insomnia em [`back-end/feira-api/insomnia_collection.json`](back-end/feira-api/insomnia_collection.json).

---