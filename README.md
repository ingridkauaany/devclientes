# DevClientes

Sistema de gestão de clientes — React + Firebase (Auth + Firestore) + PWA.

## Funcionalidades incluídas nesse MVP
- Login, cadastro e recuperação de senha (e-mail nativo do Firebase)
- Dashboard: total de clientes, cadastrados no mês, orçamentos do mês, últimos adicionados
- Cadastro/edição/exclusão de clientes (nome, empresa, e-mail/instagram, telefone/whatsapp, endereço, observações, orçamento final)
- Busca por nome
- Histórico de observações por cliente
- Exportação da lista de clientes em PDF e Excel
- Perfil: editar nome e trocar senha
- Tema claro/escuro
- Animações (Framer Motion)
- Instalável como PWA (funciona offline para a interface já carregada)

---

## 1. Criar o projeto no Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com) e clique em **Adicionar projeto**. Dê o nome de `DevClientes` (ou o que preferir).
2. Dentro do projeto, vá em **Build > Authentication > Sign-in method** e ative o provedor **E-mail/senha**.
3. Vá em **Build > Firestore Database** e clique em **Criar banco de dados** (escolha o modo de produção e a região mais próxima, ex: `southamerica-east1`).
4. Ainda no console, vá em **Configurações do projeto** (ícone de engrenagem) > aba **Geral** > role até **Seus apps** > clique no ícone `</>` (Web) para criar um app web. Dê um nome e clique em registrar.
5. O Firebase vai mostrar um objeto `firebaseConfig` com `apiKey`, `authDomain`, etc. Você vai usar esses valores no próximo passo.

## 2. Configurar o projeto localmente

```bash
# entre na pasta do projeto
cd devclientes

# instale as dependências
npm install

# copie o arquivo de variáveis de ambiente
cp .env.example .env
```

Abra o `.env` e preencha com os valores que você copiou do Firebase:

```
VITE_FIREBASE_API_KEY=xxxxxxx
VITE_FIREBASE_AUTH_DOMAIN=seuprojeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seuprojeto
VITE_FIREBASE_STORAGE_BUCKET=seuprojeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=xxxxxxx
VITE_FIREBASE_APP_ID=1:xxxx:web:xxxx
```

## 3. Aplicar as regras de segurança do Firestore

As regras já estão prontas em `firestore.rules` (só usuários logados podem ler/gravar clientes). Você pode colar esse conteúdo direto em **Firestore Database > Regras** no console, ou usar o Firebase CLI (veja o passo de deploy abaixo).

## 4. Rodar localmente

```bash
npm run dev
```

Acesse `http://localhost:5173`, clique em **Criar conta** e comece a usar.

## 5. Colocar no ar (deploy)

```bash
# instale o CLI do Firebase (uma vez só, globalmente)
npm install -g firebase-tools

# faça login
firebase login

# conecte esta pasta ao seu projeto Firebase
firebase use --add
# selecione o projeto que você criou no passo 1

# gere a build e publique (site + regras do Firestore)
npm run deploy
```

Ao final, o terminal mostra a URL pública (algo como `https://seuprojeto.web.app`) — é o link que seus funcionários vão usar. Como o site é um PWA, dá pra "Instalar" ele direto do navegador (menu do Chrome/Edge > Instalar app), tanto no computador quanto no celular.

## 6. Adicionar os funcionários

Não existe cadastro restrito nesse MVP: qualquer pessoa com o link pode clicar em "Criar conta" e ganhar acesso a todos os clientes. Para um controle mais fechado (ex: só e-mails da empresa, ou níveis de permissão), me avise — dá pra evoluir isso depois com Custom Claims do Firebase ou uma lista de e-mails liberados.

## Estrutura do projeto

```
src/
  components/   → Sidebar, Topbar, modais, layout
  context/      → autenticação (AuthContext) e tema (ThemeContext)
  lib/          → firebase.js (config), clients.js (CRUD), export.js (PDF/Excel)
  pages/        → Login, Cadastro, Dashboard, Clientes, Detalhe do cliente, Perfil
firestore.rules → regras de segurança do banco
firebase.json   → configuração de hosting/deploy
```

## Próximos passos sugeridos (fora do MVP)
- Paginação/carregamento incremental quando a lista de clientes crescer muito
- Permissões por cargo (admin vs funcionário comum)
- Upload de arquivos/anexos por cliente (Firebase Storage já fica fácil de plugar)
- Notificações por e-mail quando um cliente for cadastrado
