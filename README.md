# Sardemix — Plataforma B2B de Pedidos

Catálogo comercial e montagem de pedidos para a Sardemix Distribuidora (sorvetes e gelados comestíveis, Junqueirópolis/SP). O revendedor navega pelo catálogo, monta o pedido por quantidade mínima e múltiplos de caixa, informa seus dados e envia o resumo pelo WhatsApp. A empresa gerencia produtos, categorias, disponibilidade, preços e informações comerciais por um painel administrativo próprio.

> **Dados demonstrativos:** sabores, apresentações, preços, fotos e o número de WhatsApp são ilustrativos e devem ser substituídos pelos dados reais da empresa no painel `/admin` ou pelo banco de dados.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, React 19, TypeScript)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Drizzle ORM](https://orm.drizzle.team) + PostgreSQL (`pg`)
- [lucide-react](https://lucide.dev) para ícones

## Como rodar

```bash
npm install
cp .env.example .env    # e preencha os valores
npm run dev             # http://localhost:3000
```

Sem um PostgreSQL disponível o site continua funcionando com o catálogo demonstrativo; pedidos e edições no painel exigem banco.

### Banco de dados

O projeto usa PostgreSQL. Com um banco acessível em `DATABASE_URL`:

```bash
npx drizzle-kit push    # cria as tabelas descritas em src/db/schema.ts
```

`drizzle.config.json` aponta por padrão para `postgresql://postgres:postgres@127.0.0.1:5432/app_db`; ajuste a URL para o seu ambiente.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | sim | String de conexão PostgreSQL. |
| `ADMIN_PASSWORD` | recomendada | Senha do painel `/admin`. Sem ela é usada a senha de desenvolvimento `sardemix-admin`. |
| `ADMIN_SECRET` | recomendada | Chave HMAC do cookie de sessão do painel. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | não | Número que recebe os pedidos (formato `5518999999999`). Pode ser sobrescrito em `/admin` → Configurações. |

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento. |
| `npm run build` | Build de produção. |
| `npm run start` | Sobe o build de produção. |
| `npm run lint` | ESLint (config Next core web vitals). |
| `npm run typecheck` | Verificação de tipos com `tsc --noEmit`. |

## Rotas

| Rota | Descrição |
| --- | --- |
| `/` | Página inicial com destaque, categorias e produtos em destaque. |
| `/catalogo` | Catálogo completo com busca, filtro por categoria e ordenação. |
| `/produto/[slug]` | Detalhe do produto, sabores/apresentações e seletor de quantidade. |
| `/pedido` | Revisão do pedido, dados do comprador e envio por WhatsApp. |
| `/revenda` | Página institucional para novos revendedores. |
| `/contato` | Endereço, horário, entrega e contato. |
| `/admin` | Painel da empresa (login por senha; produtos, categorias, pedidos e configurações). |
| `/api/health` | Verificação simples de saúde da aplicação. |

## Estrutura

```
src/
  app/            páginas (App Router) e rotas de API
  components/     Header, Footer, ProductCard, QtySelector, OrderProvider, DemoBanner
  db/             conexão Drizzle e schema (categories, products, variants, settings, orders)
  lib/            dados demonstrativos, regras de pedido/quantidade, helpers de banco e autenticação
```

O carrinho é persistido no navegador (`localStorage`) pelo `OrderProvider`.

## Observações para entrega / venda

- Não há segredos no repositório; use `.env` local ou as variáveis do ambiente de hospedagem.
- As imagens em `public/fotos/` são ilustrativas e devem ser trocadas pelas fotos reais dos produtos.
- O painel administrativo usa autenticação por senha única (`ADMIN_PASSWORD`) + cookie HMAC; para uso intenso em produção, considere autenticação por usuário.

## Deploy

O projeto está publicado no Vercel em [sardemix-b2b-ordering-platform.vercel.app](https://sardemix-b2b-ordering-platform.vercel.app).

- Framework: Next.js (detectado automaticamente pelo Vercel).
- Variáveis de ambiente em produção: `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SECRET` e, se quiser receber pedidos de verdade, `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- Enquanto não houver um PostgreSQL conectado, o site abre em modo demonstrativo com o catálogo local; pedidos e o painel `/admin` só persistem com banco.
- Para ativar o banco: aponte `DATABASE_URL` para um PostgreSQL (Neon, Supabase etc.), rode `npx drizzle-kit push` uma vez e refaça o deploy.

## Próximos passos sugeridos

- Trocar as imagens ilustrativas de `public/fotos/` pelas fotos reais dos produtos.
- Cadastrar cores, sabores e condições comerciais reais no painel `/admin`.
- Rodar `npm audit fix` para revisar as 4 vulnerabilidades moderadas reportadas pelo npm.
