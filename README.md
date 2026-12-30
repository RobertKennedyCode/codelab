# CodeLab, by The Code Academy

Simulações de Matemática, Ciências, Física, Química e Biologia para professores e alunos, alinhadas à BNCC.
Projeto do Prof. Robert Kennedy.

## Como rodar

```bash
npm install
```

```bash
npm run dev
```

Outros comandos: `npm test` (testes), `npm run build` (gera a pasta `dist/`) e `npm run offline` (gera em `dist/offline/` um arquivo por página, que abre com duplo clique; um novo `build` apaga essa pasta).

## Páginas

`index.html` é o portal, com as áreas do 6º ao 9º ano e do Ensino Médio, busca por título ou código da BNCC e filtro por componente. Itens do catálogo sem `pagina` aparecem como "em construção".

| Página | Simulação | Ano | Código em |
|---|---|---|---|
| `fracoes.html` | Pizzaria das Frações | 6º | `src/fracoes/` |
| `misturas.html` | Laboratório das Misturas | 6º | `src/misturas/` |
| `inteiros.html` | Inteiros: céu e mar | 7º | `src/simulacoes/inteiros/` |
| `placas-tectonicas.html` | Placas tectônicas | 7º | `src/simulacoes/placas/` |
| `reta-equacao.html` | Equação, reta e sistemas no plano | 8º | `src/simulacoes/reta/` |
| `circuitos.html` | Circuitos elétricos | 8º | `src/simulacoes/circuitos/` |
| `pitagoras.html` | Teorema de Pitágoras | 9º | `src/simulacoes/pitagoras/` |
| `luz-cores.html` | Luz e cores | 9º | `src/simulacoes/luz/` |

## Organização

| Pasta | Conteúdo |
|---|---|
| `src/base/` | Tela e peças comuns: cabeçalho com logos, roteiro, BNCC, arrastar, deslizantes, prever-observar-explicar, desafios |
| `src/portal/` | Página inicial |
| `src/dados/` | Habilidades da BNCC e catálogo de simulações |
| `public/logos/` | Logos da The Code Academy e do Colégio CPI |
| `docs/` | Mapa das simulações do 6º ano |

## Criar uma simulação

Simulações novas usam a base de palco: veja `src/base/palco/PALCO.md`. Placas tectônicas é o exemplo. Os passos abaixo valem para as simulações na tela anterior.

1. Cadastre o item em `src/dados/catalogo.ts`, com `pagina`.
2. Crie a pasta em `src/simulacoes/` e use `montarSimulacao`, que busca a ficha BNCC pelo nome da página.
3. Crie a página HTML na raiz e acrescente-a em `vite.config.ts`.

## Acessibilidade

As telas seguem boas práticas alinhadas à ABNT NBR 17225 e à WCAG 2.1 AA: idioma declarado, regiões da página, link para pular ao conteúdo, foco visível, alternativa por teclado para tudo o que se arrasta e respeito à preferência por menos movimento. Isso não equivale a uma auditoria de conformidade.

## Privacidade

O CodeLab não tem login e não coleta dados de alunos.

## Fontes dos dados

O mapa das placas tectônicas usa o modelo PB2002, de Peter Bird (2003, doi:10.1029/2001GC000252), digitalizado por Hugo Ahlenius (Nordpil) sob a Open Data Commons Attribution License 1.0, e os litorais do Natural Earth (domínio público), via world-atlas.

## Publicar na internet

O arquivo `.github/workflows/publicar.yml` testa, gera e publica o site no GitHub Pages a cada mudança.
Para ligar, uma única vez: **Settings > Pages > Source: GitHub Actions**; depois, em **Actions > Publicar o site**, use **Run workflow**.
No plano gratuito do GitHub, o repositório precisa ser público.

## Jogos

São 22 jogos de revisão em `src/jogos/`, com três níveis, uma pessoa ou duas equipes, com ou sem tempo.
`arena.ts` cuida do placar, do relógio e das equipes; `regras.ts`, `regras2.ts` e `regras3.ts` guardam o sorteio e a correção, com testes.

## Inspirações

Estes projetos serviram só de inspiração para o tipo de atividade. Nenhum código, imagem ou texto deles foi copiado:
PhET (University of Colorado Boulder), The Powder Toy e Sandboxels (caixa de materiais), 2048, de Gabriele Cirulli
(Junta potências), SineRider, do Hack Club (Estrelas da função), Quantum Game (Labirinto de luz), Lunar Lander, da Atari (Pouso na Lua), Mastermind (Senha secreta) e simuladores
abertos de pêndulo duplo e de portas lógicas.
