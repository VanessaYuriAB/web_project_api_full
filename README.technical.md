<a id="top"></a>

# 🌐 Around — EUA Afora | Documentação técnica

Aplicação **full stack** desenvolvida na Sprint 18 do bootcamp de Desenvolvimento Web Full Stack da
TripleTen. Integra **React + Vite** e uma **API REST Node.js + Express**, com autenticação JWT,
persistência em MongoDB, validação de entradas, controle de acesso e tratamento centralizado de
erros.

> **Infraestrutura atual:** frontend na **Vercel**, backend na **Render** e banco de dados em
> **MongoDB Atlas**. A primeira implantação na **Google Cloud Platform (GCP)** foi descontinuada,
> principalmente, por custos de manutenção e permanece documentada como histórico técnico.

## 📑 Índice

1. [Visão geral e arquitetura 📖](#-1-visão-geral-e-arquitetura)
2. [Funcionalidades e segurança ✨](#-2-funcionalidades-e-segurança)
3. [Tecnologias 🛠️](#-3-tecnologias)
4. [Estrutura do projeto 📂](#-4-estrutura-do-projeto)
5. [Como executar localmente ▶️](#-5-como-executar-localmente)
6. [Implantação atual 🌐](#-6-implantação-atual)
7. [Implantação original ☁️](#-7-implantação-original)
8. [Observabilidade e logs 📊](#-8-observalidade-e-logs)
9. [Capturas de tela 📸](#-9-capturas-de-tela)
10. [Demonstração 🎥](#-10-demonstração)
11. [Melhorias 📈](#-11-melhorias)

---

<a id="-1-visão-geral-e-arquitetura"></a>

## 📖 1. Visão geral e arquitetura

Este projeto é o sprint final do curso de Desenvolvimento Web Full Stack da Triple Ten. Integra
todas as funcionalidades desenvolvidas nos sprints anteriores, juntando o
[projeto Express](https://github.com/VanessaYuriAB/web_project_around_express) das sprints 15 e 16
para o backend e o [projeto Auth (React)](https://github.com/VanessaYuriAB/web_project_around_auth)
das sprints 13, 14 e 17 para o frontend.

O repositório adota uma estrutura **monorepo**: um único histórico Git na raiz e duas aplicações com
dependências e scripts independentes.

- `frontend/`: interface React, React Router, Vite, comunicação via Fetch API e CSS BEM Flat.
- `backend/`: API Express, middlewares, controladores, modelos Mongoose, validação e autenticação.
- MongoDB Atlas: persistência dos documentos de usuários e cartões em produção.

Na implantação atual, o navegador acessa a SPA publicada na Vercel. O frontend comunica-se por HTTPS
com a API executada na Render, que valida tokens e requisições e acessa o banco MongoDB Atlas.
**Frontend e backend são implantados separadamente**, embora compartilhem um repositório.

[Voltar ao topo 🔝](#top)

---

<a id="-2-funcionalidades-e-segurança"></a>

## ✨ 2. Funcionalidades e segurança

### 2.1 Cadastro, login e JWT

- `POST /signup`: registro de usuários com senha processada por `bcryptjs`.
- `POST /signin`: autenticação e emissão de JWT. O prazo de validade para o token é de **7 dias**.
- Rotas privadas: header `Authorization: Bearer <token>` validado por um middleware de autenticação.
- O payload verificado é disponibilizado em `req.user` para os controladores.
- No frontend, o componente `ProtectedRoute` controla o acesso às telas privadas.

Exemplo representativo do middleware `backend/middlewares/auth.js`, com uma verificação defensiva do
header antes de processá-lo:

```javascript
const jwt = require('jsonwebtoken');

const UnauthorizedError = require('../errors/UnauthorizedError');
const ConfigError = require('../errors/ConfigError');

module.exports = (req, res, next) => {
  const { authorization } = req.headers;

  const token = authorization.replace('Bearer ', '');

  let payload;

  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new ConfigError('JWT_SECRET é obrigatório em produção!');
  }

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
  } catch (err) {
    return next(new UnauthorizedError('Token inválido ou expirado, não autorizado'));
  }

  req.user = payload;

  return next();
};
```

📌 _Validação de configuração para garantir que `JWT_SECRET` esteja definido em produção, garantindo
segurança._

📌 _Tratamento customizado de erros com classes personalizadas._

📌 _Separação de responsabilidades, a validação básica de dados é feita pelo middleware `Celebrate`
com `Joi`._

[Voltar ao topo 🔝](#top)

### 2.2 Perfil e cartões

A aplicação permite editar nome, descrição e avatar; criar e visualizar cartões; curtir ou
descurtir; e excluir cartões próprios. As operações protegidas exigem autenticação e, quando
aplicável, validação de propriedade do recurso.

[Voltar ao topo 🔝](#top)

### 2.3 Validação de entradas

A API utiliza **Celebrate/Joi** para validar dados antes da execução dos controladores, e
**Validator** para regras específicas de URL.

Exemplo de validação de cadastro e login (`middlewares/validators/celebrateForSignUpAndIn.js`):

```javascript
const { celebrate, Joi } = require('celebrate');

const celebrateForSignUpAndIn = celebrate({
  body: Joi.object()
    .keys({
      email: Joi.string().required().email(),
      password: Joi.string()
        .required()
        .min(8)
        .pattern(/^(?=.*[a-z])(?=.*\d)[a-zA-Z\d]{8,}$/),
    })
    .unknown(true),
});

module.exports = celebrateForSignUpAndIn;
```

📌 _Validação dos campos de `email` e `senha`, e permissão para outros campos não descritos no
middleware._

📌 _Verificação de formato de senha com `regex` em `.pattern()`, exigindo que contenha, no mínimo, 8
caracteres e, pelo menos, uma letra minúscula e um dígito._

Exemplo de validação de URL para uso com `Joi.custom(validateURL)`, com o método `isURL` de
`Validator` (`middlewares/validators/validateURL.js`):

```javascript
const isURL = require('validator/lib/isURL');

const validateURL = (value, helpers) => {
  if (isURL(value, { protocols: ['http', 'https'], require_protocol: true })) {
    return value;
  }
  return helpers.error('string.uri');
};

module.exports = validateURL;
```

📌 _`string.uri` é o nome do validador padrão e o nome do código de erro que o método nativo gera,
portanto foi usado para retornar o mesmo tipo de validação de erro._

📌 _O middleware é usado em conjunto com `Joi` via `.custom(validateURL)`, em middlewares de
validação `Celebrate` que possuem campos com **entradas no formato url**._

[Voltar ao topo 🔝](#top)

### 2.4 Tratamento centralizado de erros

Middleware dedicado, contempla respostas no formato `{ "message": "..." }`, com os códigos HTTP
**400, 401, 403, 404, 409 e 500**, usando classes personalizadas. Os erros de validação,
autenticação, permissão e recursos inexistentes são encaminhados ao tratamento correspondente.

Em erros inesperados de servidor, a resposta destinada ao cliente é genérica, evitando expor
detalhes internos.

Middleware de tratamento centralizado de erros com classes personalizadas
(`middlewares/errorHandler.js`):

```javascript
app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).send({ message: '_id inválido ou incompleto' });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).send({ message: 'Dado(s) inválido(s) ou inexistente(s)' });
  }

  if (err.name === 'ConfigError') {
    return res.status(500).send({ message: `Erro de configuração do servidor: ${err.message}` });
  }

  const { statusCode = 500, message = 'Ocorreu um erro no servidor' } = err;

  return res.status(statusCode).send({ message });
});
```

📌 _Verificação de erros de configuração de variáveis de ambiente (em produção) e erros de
`Bad Request`._

📌 _Fallback genérico para qualquer outro erro, com status `500` e mensagem padrão, evitando
exposição de detalhes internos._

📌 _Respostas adequadas para requisições inválidas e padronização de formato consistente:
`{ message: ... }`._

[Voltar ao topo 🔝](#top)

---

<a id="-3-tecnologias"></a>

## 🛠️ 3. Tecnologias

**Frontend:** React, Vite, React Router, Fetch API, JavaScript, CSS BEM Flat.

**Backend:** Node.js, Express, Mongoose, `jsonwebtoken`, `bcryptjs`, Celebrate/Joi, Validator,
Helmet, `express-rate-limit`, CORS, dotenv, Winston e express-winston.

**Qualidade:** ESLint (base Airbnb), Prettier, Husky e lint-staged.

**Persistência:** MongoDB Atlas em produção; MongoDB local durante desenvolvimento. O MongoDB
Compass é uma **ferramenta de administração visual**, não o servidor de banco local.

**Hospedagem atual:** Vercel e Render.

**Ferramentas da infraestrutura original:** VM Linux na GCP, FreeDNS, NGINX, Certbot e PM2.

[Voltar ao topo 🔝](#top)

---

<a id="-4-estrutura-do-projeto"></a>

## 📂 4. Estrutura do projeto

```text
.git
backend/
  ├── controllers/
  ├── errors/
  ├── middlewares/
    ├── validators/
      ├── cards/
      ├── users/
  ├── models/
  ├── routes/
  ├── utils/
  ├── app.js
  ├── package.json
frontend/
  ├── blocks/
  ├── dist/
    ├── assets/
    ├── images/
  ├── public/
    ├── images/
  ├── src/
    ├── assets/
    ├── components/
      ├── Footer/
      ├── Header/
      ├── InfoTooltip/
      ├── Login/
      ├── Main/
        ├── components/
          ├── Card/
          ├── Popup/
            ├── components/
              ├── DeleteConfirmation/
              ├── EditAvatar/
              ├── EditProfile/
              ├── ImagePopup/
              ├── NewCard/
      ├── ProtectedRoute/
      ├── Register/
    ├── contexts/
    ├── hooks/
    ├── utils/
  ├── vendor/
    ├── fonts/
  ├── index.html
  ├── package.json
  ├── vite.config.js
README.md
```

[Voltar ao topo 🔝](#top)

---

<a id="-5-como-executar-localmente"></a>

## ▶️ 5. Como executar localmente

Primeiro, clone o [repositório do projeto](https://github.com/VanessaYuriAB/web_project_api_full) e
instale as dependências de cada aplicação:

```bash
cd web_project_api_full/backend
npm install
npm start
```

Em outro terminal:

```bash
cd web_project_api_full/frontend
npm install
npm run dev
```

Configure separadamente as variáveis exigidas pelo backend e o endereço da API utilizado pelo
frontend. Use credenciais de desenvolvimento e não adicione arquivos `.env` com segredos ao Git.

> Os nomes completos das variáveis e os scripts atuais devem ser consultados nos arquivos de código
> e nas configurações das plataformas antes de reproduzir o ambiente.

[Voltar ao topo 🔝](#top)

---

<a id="-6-implantação-atual"></a>

## 🌐 6. Implantação atual: Vercel, Render e MongoDB Atlas

### 6.1 Frontend na Vercel

O frontend React/Vite agora é publicado na **Vercel**, substituindo a distribuição manual de
`frontend/dist/` na VM GCP.

- A aplicação é compilada como **SPA (Single Page Application)**.
- A configuração de deploy contempla **rewrites** necessários à navegação de rotas do React,
  incluindo acesso direto a páginas internas.
- Foram definidos **headers de Content Security Policy (CSP)** na configuração da Vercel.
- O script de deploy específico da antiga VM foi removido do `frontend/package.json`, pois não
  integra mais o fluxo de publicação.

**Aplicação:** [Around na Vercel](https://around-the-usa.vercel.app).

As regras exatas da CSP, os rewrites e os parâmetros de build devem ser mantidos de acordo com o
conteúdo atual de `vercel.json`, `vite.config.js` e as configurações do projeto na Vercel. Não se
devem publicar segredos do backend como variáveis expostas ao navegador.

[Voltar ao topo 🔝](#top)

### 6.2 Backend na Render

A API Node.js/Express agora é hospedada na **Render**, substituindo o processo Node gerenciado
manualmente por PM2 na VM.

- O backend é implantado como um serviço web a partir do código do repositório.
- A configuração de dependências e instalação foi ajustada para que o **Husky**, usado no
  desenvolvimento, não interrompa o build no ambiente de hospedagem.
- O ambiente de produção requer as variáveis de configuração necessárias ao JWT e à conexão do
  MongoDB.

A API mantém o subdomínio personalizado `api.aroundtheusa.sevencomets.com`, anteriormente utilizado
na infraestrutura GCP. A configuração atual direciona as requisições recebidas nesse endereço ao
serviço backend hospedado na Render.

[Voltar ao topo 🔝](#top)

### 6.3 Persistência no MongoDB Atlas

A persistência de produção utiliza **MongoDB Atlas**, acessado pela API através do Mongoose.

A configuração da conexão foi padronizada para incluir o nome do banco via **`DB_NAME`** na string
de conexão ao Atlas. O nome do banco efetivamente conectado é obtido da própria conexão Mongoose
para fins de registro de inicialização, evitando depender apenas de texto fixo nos logs.

A URI de conexão, as credenciais e as permissões de acesso devem ser armazenadas em configurações
seguras do backend, nunca no código público ou no bundle do frontend.

[Voltar ao topo 🔝](#top)

### 6.4 HTTPS, domínios e execução

A arquitetura atual utiliza serviços independentes para hospedagem do frontend e backend, mantendo a
comunicação entre eles por HTTPS.

#### Frontend:

- Hospedado na **Vercel**.
- Acessível pelo endereço https://around-the-usa.vercel.app.

#### Backend:

- Hospedado na **Render**.
- Mantém o subdomínio personalizado utilizado na implantação original:
  https://api.aroundtheusa.sevencomets.com.
- O domínio permanece associado à API, embora sua infraestrutura de execução tenha sido migrada da
  GCP para a Render.

#### HTTPS:

- Os certificados e a comunicação HTTPS são gerenciados pelas plataformas de hospedagem.
- NGINX e Certbot não fazem mais parte da infraestrutura atual.

A migração permitiu substituir a VM Linux por serviços gerenciados, preservando o endereço público
da API.

[Voltar ao topo 🔝](#top)

---

<a id="-7-implantação-original"></a>

## ☁️ 7. Implantação original na Google Cloud (histórico)

> **Configuração descontinuada.** Foi implementada na Sprint 18 para disponibilizar frontend e
> backend numa VM Linux, mas foi substituída pelas plataformas gerenciadas, principalmente, para
> reduzir os custos recorrentes de infraestrutura. O conteúdo abaixo é mantido como registro de
> experiência com administração e deploy de servidor.

### 7.1 Componentes da implantação

- **Google Cloud:** VM Linux que executava as aplicações.
- **FreeDNS:** associação dos subdomínios ao IP público da VM.
- **NGINX:** servidor dos arquivos estáticos React e proxy reverso para a API na porta local `3000`.
- **Certbot/Let's Encrypt:** emissão e configuração de certificados HTTPS.
- **PM2:** gerenciamento do processo Node.js e reinício automático após falhas ou reboot.

A SPA era distribuída em `/var/www/web_project_api_full/frontend/dist`. O NGINX aplicava fallback
para `index.html` em rotas do React. A API respondia por um subdomínio próprio, redirecionado pelo
proxy reverso para `localhost:3000`.

#### Domínios utilizados na implantação original

- **Frontend**: https://www.aroundtheusa.sevencomets.com
- **Backend**: https://api.aroundtheusa.sevencomets.com

**Observação**: durante a migração para Vercel e Render, o endereço público do frontend foi
alterado. O subdomínio da API foi preservado e passou a apontar para o backend hospedado na Render.

[Voltar ao topo 🔝](#top)

### 7.2 Configuração histórica do NGINX

Exemplo da configuração original em `/etc/nginx/sites-available/default`:

```nginx
# Bloco para a API
server {
    server_name api.aroundtheusa.sevencomets.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/aroundtheusa.sevencomets.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/aroundtheusa.sevencomets.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}

# Bloco para o frontend
server {
    server_name aroundtheusa.sevencomets.com www.aroundtheusa.sevencomets.com;

    root /var/www/web_project_api_full/frontend/dist;
    index index.html;

    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Evitar que arquivos JS/CSS caiam no fallback
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico)$ {
        try_files $uri =404;
    }

    # Fallback para SPA
    location / {
        try_files $uri $uri/ /index.html;
    }

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/aroundtheusa.sevencomets.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/aroundtheusa.sevencomets.com/privkey.pem;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}

# Bloco do Certbot para redirecionamento HTTP → HTTPS
server {
    if ($host = www.aroundtheusa.sevencomets.com) {
        return 301 https://$host$request_uri;
    } # gerenciado por Certbot

    if ($host = aroundtheusa.sevencomets.com) {
        return 301 https://$host$request_uri;
    } # gerenciado por Certbot

    listen 80;
    server_name aroundtheusa.sevencomets.com www.aroundtheusa.sevencomets.com;
    return 404; # gerenciado por Certbot
}
```

📌 _Blocos:_

- _para **API**: responsável por direcionar requisições para o **backend** `Node.js` via proxy
  reverso._
- _para o **frontend**: serve os arquivos estáticos do `React` (`SPA`) e garante fallback para
  `index.html`._
- _do `Certbot`: redirecionamento `HTTP` → `HTTPS`, para garantir segurança._

> Esse fragmento é preservado para consulta histórica. Não é um modelo completo para reutilização
> sem revisar certificados, portas, hosts e redirecionamentos.

[Voltar ao topo 🔝](#top)

### 7.3 Gerenciamento histórico com PM2

Gerenciamento de processos com `PM2`, configuração para iniciar e manter o **backend ativo** no
servidor de **deploy**:

```bash
# Instala PM2 globalmente
npm install -g pm2

# Inicia a API com nome amigável
pm2 start web_project_api_full/backend/app.js --name "backend-full"

# Configura restart automático no boot
pm2 startup
pm2 save

# Reinicia o processo manualmente
pm2 restart backend-full

# Verifica status do processo
pm2 status backend-full

# Verifica logs do processo
pm2 logs backend-full
```

📌 _A configuração do `PM2` garante que o **backend reinicie automaticamente em caso de falha** e
mantém o processo ativo após reinicialização do servidor._

💡 Use `ecosystem.config.js` para gerenciar múltiplos processos (apps): backend + scripts de build
do frontend.

> O PM2 mantinha o Node.js em execução na VM. **Nenhum desses comandos é necessário para a
> implantação gerenciada atual na Render.**

[Voltar ao topo 🔝](#top)

---

<a id="-8-observalidade-e-logs"></a>

## 📊 8. Observabilidade e logs

A aplicação utiliza `Winston` e `express-winston` para registrar requisições HTTP e erros,
permitindo monitorar operações e facilitar a identificação de problemas.

O destino dos registros é definido conforme o ambiente de execução. E utiliza formatação JSON com
`timestamp` para facilitar a análise.

### Desenvolvimento local:

- Requisições registradas em `request.log`.
- Erros registrados em `error.log`.
- Arquivos ignorados pelo Git.

### Produção na Render:

- Registros direcionados ao console da aplicação.
- Visualização dos logs pelo painel de gerenciamento da **Render**.

### Implantação original na GCP (histórico):

Na infraestrutura anterior, os logs eram armazenados em arquivos locais na VM Linux, e a saída do
processo Node.js também podia ser consultada utilizando o PM2.

[Voltar ao topo 🔝](#top)

---

<a id="-9-capturas-de-tela"></a>

## 📸 9. Capturas de tela

### Integração com API (GET /users/me + GET /cards)

- 2️⃣ Fetch GET /users/me – Preview

![Tela de Fetch Me_Preview](./screenshots/4me_preview.png)

_Visualização do objeto JSON retornado pela API._

[Voltar ao topo 🔝](#top)

- 3️⃣ Fetch GET /users/me – Response

![Tela de Fetch Me_Response](./screenshots/5me_response.png)

_Resposta da API com dados do usuário autenticado._

[Voltar ao topo 🔝](#top)

- 4️⃣ Fetch GET /cards – Preview

![Tela de Fetch Cards_Preview](./screenshots/6cards_preview.png)

_Estrutura dos dados dos cartões no formato `JSON`._

[Voltar ao topo 🔝](#top)

- 5️⃣ Fetch GET /cards – Response

![Tela de Fetch Cards_Response](./screenshots/7cards_response.png)

_Resposta da API com lista de cartões cadastrados._

[Voltar ao topo 🔝](#top)

- 6️⃣ Fetch GET /cards – Elements

![Tela de Fetch Cards_Elements](./screenshots/8cards_elements.png)

_Renderização dos cartões dinâmicos no `DOM`._

[Voltar ao topo 🔝](#top)

### Integração com API (POST /cards)

- 7️⃣ Fetch POST /cards – Request

![Tela de Fetch Post_NewCard](./screenshots/15fetch_new-card.png)

_Requisição para criação de novo card via API._

[Voltar ao topo 🔝](#top)

- 8️⃣ Fetch POST /cards – Preflight

![Tela de Fetch Post_NewCard_Preflight](./screenshots/16fetch_post_new-card_pre-flight.png)

_Verificação `CORS` antes do envio da requisição._

[Voltar ao topo 🔝](#top)

- 9️⃣ Fetch POST /cards – Created

![Tela de Fetch Post_NewCard_Created](./screenshots/17fetch_post_new-card_created.png)

_Confirmação da criação do card no servidor._

[Voltar ao topo 🔝](#top)

- 1️⃣0️⃣ Fetch POST /cards – Payload

![Tela de Fetch Post_NewCard_Payload](./screenshots/18fetch_post_new-card_payload.png)

_Dados enviados na requisição para criação do card._

[Voltar ao topo 🔝](#top)

- 1️⃣1️⃣ Fetch POST /cards – Preview

![Tela de Fetch Post_NewCard_Preview](./screenshots/19fetch_post_new-card_preview.png)

_Visualização do objeto `JSON` do novo card._

[Voltar ao topo 🔝](#top)

- 1️⃣2️⃣ Fetch POST /cards – Response

![Tela de Fetch Post_NewCard_Response](./screenshots/20fetch_post_new-card_response.png)

_Resposta da API confirmando sucesso da operação._

[Voltar ao topo 🔝](#top)

---

<a id="-10-demonstração"></a>

## 🎥 10. Demonstração

👉 **URL do aplicativo:** [`https://around-the-usa.vercel.app`](https://around-the-usa.vercel.app)

👉 **Vídeo demonstrativo no Loom:**
[clique aqui](https://www.loom.com/share/69ea8b81b2354f37b0c2bba50594c32b)

[Voltar ao topo 🔝](#top)

---

<a id="-11-melhorias"></a>

## 📈 11. Melhorias

### Testes automatizados

- **Ferramenta:** Adicionar `Jest` para testes unitários e de integração.
- **Abrangência dos testes:**
  - Funções e métodos isolados (unitários).
  - Conjuntos de testes para módulos críticos.
  - Testes de solicitações `HTTP` (rotas e middlewares).
  - Testes de operações no banco de dados (`CRUD`).
- **Integração contínua:**
  - Configurar scripts automatizados no `package.json` para rodar testes antes do deploy.
  - Adicionar hooks do `Husky` para executar testes em cada commit ou push, garantindo qualidade
    contínua.

[Voltar ao topo 🔝](#top)

### Feedback visual

- **Problema atual:** Ao atualizar imagens via link (avatar ou card), erros `403` ocorrem quando o
  link não possui mais a imagem, e atualmente é exibido um `alert()`, que quebra a experiência do
  usuário.
- **Melhoria proposta:**
  - Remover o uso de `alert()` para mensagens de erro.
  - Implementar componentes de feedback visual como tooltip ou toast para manter a interface
    consistente e agradável.
  - Exibir mensagens claras, como: "Não foi possível carregar a imagem. Verifique o link e tente
    novamente."

[Voltar ao topo 🔝](#top)

### Expiração da sessão JWT no frontend

- **Problema atual:** Se o usuário não fizer logout e o token expirar, ele permanece no
  `localStorage` até que uma requisição falhe. Isso gera inconsistência, pois o usuário acredita
  estar logado, mas não está.
- **Melhoria proposta:**
  - Verificação proativa: Decodificar o `JWT` no frontend e checar o campo exp antes de usar.
  - Limpeza automática: Se `exp < Date.now() / 1000`, remover o token e redirecionar para a tela de
    login.
- **Exemplo simples:**

```javascript
import jwtDecode from 'jwt-decode';

const isTokenExpired = (token) => {
  try {
    const { exp } = jwtDecode(token);
    return Date.now() >= exp * 1000;
  } catch {
    return true; // token inválido
  }
};

// No useEffect:
const jwt = getToken();

if (!jwt || isTokenExpired(jwt)) {
  removeToken(setToken);
  setCheckingAuth(false);
  return;
}
```

[Voltar ao topo 🔝](#top)

### Padronizar tratamento de erros no frontend (Classe `Api` + `auth.js`)

- **Problema atual:** A `classe Api` já utiliza `try/catch` e lança erros via `_checkResponse`, mas
  o tratamento final é genérico (`console.error`) nos hooks dos componentes. Isso dificulta feedback
  claro para o usuário e padronização da lógica.
- **Melhoria proposta:**
  1. Criar `errorHandler.js` com funções:
  - `mapError(status)` → retorna mensagem amigável baseada no código `HTTP`.
  - `handleError(error)` → aplica lógica centralizada (ex.: log, exibição no UI).
  2. Refatorar `Classe Api`:
  - Integrar `mapError` e `handleError` no fluxo.
  - Remover lógica duplicada (`getErrorMessageByStatus` e `errorMessages`).
  3. Exemplo de integração com `auth.js`:
  - Substituir tratamento manual por chamada ao `handleError`.
  4. Sugestão para exibição no frontend:
  - Usar `Toast` (ex.: `react-toastify`) ou `Modal` para feedback visual consistente.
  - Mensagens claras como: "Erro ao atualizar avatar. Verifique o link e tente novamente."
- **Exemplo de errorHandler.js:**

```javascript
// utils/errorHandler.js
export const mapError = (status) => {
  const messages = {
    400: 'Dados inválidos. Verifique os campos.',
    401: 'Sessão expirada. Faça login novamente.',
    403: 'Ação não permitida ou link inválido.',
    404: 'Recurso não encontrado.',
    500: 'Erro interno. Tente mais tarde.',
  };
  return messages[status] || 'Ocorreu um erro inesperado.';
};

export const handleError = (error) => {
  const status = error?.status || 500;
  const message = mapError(status);
  console.error(`[API ERROR] ${message}`, error);
  return message;
};
```

- **Refatorando Classe Api:**

```javascript
import { handleError } from '../utils/errorHandler';

class Api {
  constructor(baseUrl, headers) {
    this._baseUrl = baseUrl;
    this._headers = headers;
  }

  async _request(url, options) {
    try {
      const res = await fetch(`${this._baseUrl}${url}`, options);
      if (!res.ok) {
        throw { status: res.status };
      }
      return res.json();
    } catch (error) {
      throw handleError(error);
    }
  }

  getUserInfo() {
    return this._request('/users/me', { headers: this._headers });
  }

  // outros métodos...
}
```

- **Exibição no Frontend (Toast):**

```javascript
import { toast } from 'react-toastify';

const handleApiError = (errorMessage) => {
  toast.error(errorMessage, {
    position: 'top-right',
    autoClose: 5000,
    theme: 'colored',
  });
};
```

[Voltar ao topo 🔝](#top)

### Documentação Swagger/OpenAPI

- Implementar a ferramenta `Swagger` para gerar documentação dinâmica e completa das requisições,
  respostas e erros esperados, evitando documentar muitas requisições diretamente no `README`, pois
  torna-se inviável em projetos grandes em que podem existir milhares de endpoints.
- Essa abordagem profissionaliza a documentação e facilita a manutenção à medida que o projeto
  cresce.

[Voltar ao topo 🔝](#top)
