# Sabor & Arte - Sistema para Restaurante

Sistema completo de cardapio digital com pedidos via WhatsApp, painel administrativo e dashboard de analytics.

Desenvolvido com Next.js 14, Tailwind CSS, Prisma ORM e TypeScript.

---

## Sobre o Projeto

Este sistema foi criado para resolver um problema real de restaurantes que precisam de presenca digital sem depender de marketplaces como iFood ou Rappi. O cliente acessa o cardapio pelo navegador, monta seu pedido e envia diretamente para o WhatsApp do restaurante.

O dono do restaurante gerencia tudo pelo painel administrativo: itens do cardapio, categorias, pedidos em tempo real, promocoes, horarios de funcionamento e zonas de entrega.

---

## Funcionalidades

### Para o Cliente
- Cardapio online com busca e filtro por categorias
- Carrinho de compras persistente (nao perde ao fechar o navegador)
- Checkout com endereco, zona de entrega e calculo automatico de taxa
- Envio do pedido formatado direto para o WhatsApp do restaurante
- Acompanhamento do status do pedido em tempo real
- Avaliacoes e notas para itens do cardapio

### Para o Restaurante (Painel Admin)
- Dashboard com graficos de faturamento, pedidos por dia, itens mais vendidos e vendas por categoria
- Gerenciamento completo do cardapio (criar, editar, ativar/desativar itens)
- Gerenciamento de categorias
- Controle de pedidos com atualizacao de status (recebido, preparando, saiu para entrega, entregue)
- Notificacao sonora quando um novo pedido chega
- Cadastro de promocoes e descontos
- Configuracao de horarios de funcionamento por dia da semana
- Gerenciamento de zonas de entrega com taxas diferenciadas
- Upload de imagens para itens do cardapio

---

## Tecnologias

| Camada | Tecnologia | Funcao |
|--------|-----------|--------|
| Frontend | Next.js 14 (App Router) | Framework React com SSR |
| Estilizacao | Tailwind CSS | Estilizacao utilitaria |
| Linguagem | TypeScript | Tipagem estatica |
| Banco de Dados | Prisma + SQLite (dev) / Turso (prod) | ORM e persistencia |
| Autenticacao | Auth.js v5 (NextAuth) | Login seguro com JWT |
| Estado | Zustand | Carrinho de compras no cliente |
| Validacao | Zod | Validacao de dados nas APIs |
| Imagens | Local (dev) / Vercel Blob (prod) | Armazenamento de imagens |
| Graficos | Recharts | Dashboard de analytics |
| Icones | Lucide React | Biblioteca de icones |

---

## Como Rodar Localmente

### Pre-requisitos
- Node.js 18 ou superior
- npm

### Instalacao

```bash
# Clonar o repositorio
git clone https://github.com/xxxgo-stak/sabor-e-arte-public.git
cd sabor-e-arte-public

# Instalar dependencias
npm install

# Copiar variaveis de ambiente
cp .env.example .env

# Criar o banco de dados e aplicar as tabelas
npx prisma migrate dev --name init

# Popular o banco com dados de exemplo
npm run db:seed

# Iniciar o servidor de desenvolvimento
npm run dev
```

O sistema estara disponivel em `http://localhost:3000`.

### Acesso ao Painel Admin

Apos rodar o seed, use as credenciais abaixo para acessar o painel:

- **URL:** http://localhost:3000/admin
- **Email:** admin@restaurante.com
- **Senha:** admin123

Importante: troque essas credenciais antes de colocar em producao.

---

## Deploy em Producao

O projeto esta preparado para deploy na Vercel com banco Turso e armazenamento Vercel Blob.

### 1. Banco de Dados (Turso)

Crie uma conta gratuita em [turso.tech](https://turso.tech), crie um database e copie a URL e o token de autenticacao.

### 2. Vercel

1. Faca push do codigo para o GitHub
2. Importe o repositorio na [Vercel](https://vercel.com)
3. Configure as variaveis de ambiente:

| Variavel | Descricao |
|----------|-----------|
| `DATABASE_URL` | `file:./dev.db` (obrigatorio para o Prisma, mas nao sera usado) |
| `TURSO_DATABASE_URL` | URL do seu banco Turso |
| `TURSO_AUTH_TOKEN` | Token de autenticacao do Turso |
| `AUTH_SECRET` | Segredo para sessoes (gere com `openssl rand -base64 32`) |
| `BLOB_READ_WRITE_TOKEN` | Token do Vercel Blob (criado ao ativar o Storage no projeto) |

4. Faca o deploy

### 3. Populando o Banco em Producao

Apos o deploy, execute o seed remotamente ou adicione os dados pelo painel admin.

---

## Estrutura do Projeto

```
src/
  app/
    (loja)/            Paginas publicas (cardapio, carrinho, checkout, pedido)
    (admin)/admin/     Painel administrativo
    api/               Rotas de API (categorias, itens, pedidos, etc)
    login/             Tela de login do admin
  components/
    ui/                Componentes reutilizaveis (Button, Input, Modal, etc)
    layout/            Header, Footer, Sidebar do admin
    menu/              Componentes do cardapio (cards, grid, busca)
    cart/              Carrinho (drawer, itens, resumo)
    checkout/          Formulario de checkout e botao WhatsApp
    orders/            Timeline de status e badges
    admin/             Formularios do painel admin
  lib/                 Utilidades (prisma, validadores, whatsapp, etc)
  stores/              Estado global (carrinho com Zustand)
  hooks/               Hooks customizados
  types/               Definicoes de tipos TypeScript
```

---

## Seguranca

O sistema implementa as seguintes medidas de seguranca:

- **Autenticacao JWT** com Auth.js v5 e middleware protegendo rotas admin
- **Controle de acesso por role** (RBAC) em todas as rotas administrativas
- **Validacao com Zod** em todas as entradas de dados nas APIs
- **Queries parametrizadas** via Prisma (prevencao contra SQL injection)
- **Sanitizacao de inputs** contra XSS em campos de texto
- **Headers de seguranca** configurados: HSTS, CSP, X-Frame-Options, X-Content-Type-Options
- **Senhas com bcrypt** (12 rounds de salt)
- **Validacao de uploads** por magic bytes (nao apenas MIME type)
- **Erros genericos** em producao (sem expor stack traces ou detalhes internos)
- **Select parcial no Prisma** (APIs nunca retornam o modelo completo do banco)

---

## Licenca

Versão pública sanitizada para fins de portfólio e demonstração.
