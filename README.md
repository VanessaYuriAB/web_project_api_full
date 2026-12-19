<a id="top"></a>

# 🗺️ Around — EUA Afora | Apresentação do projeto

**Frontend**

[![React](https://img.shields.io/badge/React-19.2.0-blue?style=flat&logo=react&logoColor=blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.12-646CFF?style=flat&logo=vite&logoColor=989CFF)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat&logo=javascript&logoColor=yellow)](https://developer.mozilla.org/docs/Web/JavaScript)

**Backend**

[![Node.js](https://img.shields.io/badge/Node-v22.15.0-darkgreen?logo=node.js)](https://nodejs.org/pt)
[![Express](https://img.shields.io/badge/Express.js-v5-black?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-v8.18.00-brightgreen?logo=mongodb)](https://www.mongodb.com/)
[![JWT](https://img.shields.io/badge/JWT-Secure_Token-critical?style=flat&logo=jsonwebtokens&logoColor=darkorange)](https://JWT.io/)

**Infraestrutura atual**

[![Vercel](https://img.shields.io/badge/Vercel-Frontend-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)
[![Render](https://img.shields.io/badge/Render-Backend-646CFF?style=flat&logo=render&logoColor=989CFF)](https://render.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB%20Atlas-Dados-47A248?style=flat&logo=mongodb&logoColor=47A248)](https://www.mongodb.com/pt-br/products/platform/atlas-database)

---

## 📑 Índice

1. [Descrição e contexto 📖](#-1-descrição-e-contexto)
2. [Escopo 📌](#-2-escopo)
3. [Deploy atual 🌐](#-3-deploy-atual)
4. [Demonstração 🎥](#-4-demonstração)
5. [Capturas de tela 📸](#-5-capturas-de-tela)
6. [Tecnologias 🛠️](#-6-tecnologias)
7. [Arquitetura resumida 📂](#-7-arquitetura-resumida)
8. [Execução local ▶️](#-8-execução-local)
9. [Alinhamento com outros projetos 🧩](#-9-alinhamento-com-outros-projetos)
10. [Principais conceitos aplicados 🧠](#-10-principais-conceitos-aplicados)
11. [Evolução do deploy 🚀](#-11-evolução-do-deploy)
12. [Documentação técnica 📚](#-12-documentação-técnica)
13. [Possíveis melhorias 📈](#-13-possíveis-melhorias)

---

<a id="-1-descrição-e-contexto"></a>

## 📖 1. Descrição e contexto

Aplicação full stack desenvolvida durante a **Sprint 18 (Autenticação Backend)** do bootcamp de
Desenvolvimento Web Full Stack da **TripleTen Brasil**. Integra uma interface **React + Vite** a uma
**API REST Node.js + Express**, com autenticação JWT e persistência em MongoDB.

> **Deploy atual (dezembro de 2026):** frontend na **Vercel**, backend na **Render** e banco de
> dados **MongoDB Atlas**. A implantação inicial em uma VM Linux da Google Cloud, com NGINX, Certbot
> e PM2, permanece documentada como parte do histórico técnico do projeto.

[Voltar ao topo 🔝](#top)

---

<a id="-2-escopo"></a>

## 📌 2. Escopo

- Registro e login de usuários
- **Autenticação JWT** e **proteção de rotas** no frontend (cliente) e backend (servidor)
- **Autorização por propriedade** para operações restritas, como exclusão de cartões, para controle
  de acesso
- Edição de perfil e avatar
- Criação, exclusão (com controle de proprietário) e curtidas em cartões
- Persistência de dados em **MongoDB**
- Validação de entrada com **Celebrate/Joi** e **Validator**
- **Tratamento** centralizado **de erros**
- **Logging** de requisições e erros com **Winston/Express-Winston**
- Layout responsivo e navegação **React Router**

[Voltar ao topo 🔝](#top)

---

<a id="-3-deploy-atual"></a>

## 🌐 3. Deploy atual

- **Aplicação:** [Around The USA - EUA Afora](https://around-the-usa.vercel.app)
- **API:** [Endpoint público](https://api.aroundtheusa.sevencomets.com)

[Voltar ao topo 🔝](#top)

---

<a id="-4-demonstração"></a>

## 🎥 4. Demonstração

🎬 Vídeo demonstrativo da aplicação, no Loom. Para assistir, clique
[aqui](https://www.loom.com/share/69ea8b81b2354f37b0c2bba50594c32b).

[Voltar ao topo 🔝](#top)

---

<a id="-5-capturas-de-tela"></a>

## 📸 5. Capturas de tela

### Autenticação:

#### Tela de cadastro

![Tela de Cadastro](./screenshots/1sign-up.png)

_Interface para criação de conta, com campos de e-mail e senha, validada pelo middleware
`Celebrate` + `Joi`._

[Voltar ao topo 🔝](#top)

#### Tela de login

![Tela de Login](./screenshots/2sign-in.png)

_Página de autenticação do usuário com proteção via `JWT`._

[Voltar ao topo 🔝](#top)

### Interface e responsividade:

#### Perfil desktop

![Tela de Perfil](./screenshots/9profile.png)

_Página principal exibindo avatar, nome e cards do usuário._

[Voltar ao topo 🔝](#top)

#### Perfil tablet

![Tela de Perfil em Tablet](./screenshots/10responsive_tablet.png)

_Layout responsivo adaptado para dispositivos médios._

[Voltar ao topo 🔝](#top)

#### Perfil mobile

![Tela de Perfil em Mobile](./screenshots/11responsive_mobile.png)

_Interface otimizada para smartphones._

[Voltar ao topo 🔝](#top)

### Gerenciamento de conteúdo:

#### Edição de avatar

![Tela de Popup de Edição de Avatar](./screenshots/12edit-avatar.png)

_Modal para atualização da imagem do perfil._

[Voltar ao topo 🔝](#top)

#### Edição de perfil

![Tela de Popup de Edição de Perfil](./screenshots/13edit-profile.png)

_Modal para alteração de nome e descrição do usuário._

[Voltar ao topo 🔝](#top)

#### Criação de cartão

![Tela de Popup de Novo Cartão](./screenshots/14new-card.png)

_Interface para criação de um novo card com título e link da imagem._

[Voltar ao topo 🔝](#top)

#### Visualização de imagem

![Tela de Popup de Imagem de Card](./screenshots/21image-popup.png)

_Modal exibindo imagem ampliada do card selecionado._

[Voltar ao topo 🔝](#top)

#### Confirmação de exclusão de imagem

![Tela de Popup de Confirmação de Exclusão](./screenshots/22delete-confirmation.png)

_Interface para confirmar remoção de um card._

[Voltar ao topo 🔝](#top)

---

<a id="-6-tecnologias"></a>

## 🛠️ 6. Tecnologias

| Camada          | Ferramentas                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Frontend        | React, Vite, React Router, Fetch API, CSS com BEM Flat                                                |
| Backend         | Node.js, Express, Mongoose, JWT, bcryptjs, Celebrate/Joi, Validator, Helmet, CORS, express-rate-limit |
| Dados           | MongoDB Atlas (produção), MongoDB local durante o desenvolvimento                                     |
| Qualidade       | ESLint, Prettier, Husky, lint-staged                                                                  |
| Observabilidade | Winston e express-winston                                                                             |
| Deploy atual    | Vercel (frontend) e Render (backend)                                                                  |
| Deploy original | Google Cloud VM Linux, NGINX, HTTPS via Certbot, PM2 e FreeDNS                                        |

[Voltar ao topo 🔝](#top)

---

<a id="-7-arquitetura-resumida"></a>

## 📂 7. Arquitetura resumida

```text
web_project_api_full/
├── backend/       # API REST, rotas, modelos, middlewares e logs
├── frontend/      # SPA React + Vite
├── .nvmrc
├── README.md
└── README.technical.md
```

O projeto mantém um único repositório Git, com `package.json` separado por aplicação. O frontend
comunica-se por HTTPS com a API, que autentica as requisições e acessa o MongoDB Atlas.

[Voltar ao topo 🔝](#top)

---

<a id="-8-execução-local"></a>

## ▶️ 8. Execução local

Requisitos: Node.js/npm e uma instância MongoDB local ou uma conexão MongoDB de desenvolvimento.

```bash
# Terminal 1, a partir da raiz do repositório
cd backend
npm install
npm start

# Terminal 2, a partir da raiz do repositório
cd frontend
npm install
npm run dev
```

Configure as variáveis de ambiente exigidas pela implementação, sem versionar segredos.

[Voltar ao topo 🔝](#top)

---

<a id="-9-alinhamento-com-outros-projetos"></a>

## 🧩 9. Alinhamento com outros projetos

Este repositório é o resultado final da **evolução progressiva da aplicação Around**:

- [_Around — JavaScript Vanilla_](https://github.com/VanessaYuriAB/web_project_around)

  Interface inicial e manipulação de DOM

- [_Around — React_](https://github.com/VanessaYuriAB/web_project_around_react)

  Arquitetura baseada em componentes e estado declarativo

- [_Around — Backend (Express)_](https://github.com/VanessaYuriAB/web_project_around_express)

  API REST própria com MongoDB e regras de negócio

- [_Around — Auth (React)_](https://github.com/VanessaYuriAB/web_project_around_auth)

  Autenticação e autorização no frontend com JWT

- Around — Full Stack (Sprint 18) ✅

  Integração completa entre frontend e backend, segurança, deploy e infraestrutura

Essa abordagem reflete o ciclo real de desenvolvimento de uma aplicação **full stack em**
**produção**.

[Voltar ao topo 🔝](#top)

---

<a id="-10-principais-conceitos-aplicados"></a>

## 🧠 10. Principais conceitos aplicados

- Arquitetura monorepo (`frontend/` + `backend/`)
- API REST
- Autenticação e autorização JWT
- Middlewares Express
- Controle de permissões (`ownership` de recursos)
- Gerenciamento de estado no frontend
- Validação de dados no servidor
- Persistência com Mongoose
- Tratamento centralizado de erros
- Logs de requisições e erros
- Deploy em plataformas cloud

[Voltar ao topo 🔝](#top)

---

<a id="-11-evolução-do-deploy"></a>

## 🚀 11. Evolução do deploy

### Arquitetura atual: Vercel + Render + Atlas

Em **dezembro de 2026**, a aplicação passou a utilizar hospedagem separada para frontend e backend:

- O frontend é publicado na **Vercel**, com configuração de `rewrites` para navegação SPA e
  cabeçalhos de Content Security Policy (`CSP`).
- O backend é executado na **Render**, com ajustes no processo de instalação para compatibilidade
  com o Husky.
- A persistência utiliza **MongoDB Atlas**, com identificação do banco por meio da variável
  `DB_NAME` e da conexão Mongoose.

### Arquitetura original: GCP (histórico)

Na entrega da Sprint 18, frontend e backend eram hospedados em uma **VM Linux na Google Cloud**. O
**NGINX** servia os arquivos estáticos de `frontend/dist` e encaminhava chamadas da API para o
Express na porta 3000. O **Certbot** gerenciava os certificados HTTPS, o **PM2** mantinha a API
ativa, e o **FreeDNS** associava subdomínios ao IP da VM.

Essa configuração foi substituída, principalmente, para evitar os custos recorrentes da VM, mas
segue registrada como histórico na documentação.

[Voltar ao topo 🔝](#top)

---

<a id="-12-documentação-técnica"></a>

## 📚 12. Documentação técnica

Este repositório possui um **README técnico** completo, contendo:

- Arquitetura detalhada
- Estrutura de pastas
- Exemplos de código
- Middlewares
- Validações
- Logs
- Fluxo completo de autenticação
- Histórico de configuração de NGINX e PM2

👉 Consulte o arquivo
[_README.technical.md_](https://github.com/VanessaYuriAB/web_project_api_full/blob/main/README.technical.md)
para detalhes aprofundados.

[Voltar ao topo 🔝](#top)

---

<a id="-13-possíveis-melhorias"></a>

## 📈 13. Possíveis melhorias

- Testes automatizados (unitários e integração)
- Melhor tratamento de expiração de tokens no frontend
- Feedback visual padronizado de erros
- Documentação dinâmica com Swagger

[Voltar ao topo 🔝](#top)
