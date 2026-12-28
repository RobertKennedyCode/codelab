# Palco: como criar uma simulação

O palco é a tela de referência do CodeLab: a cena ocupa a janela, e o palco cuida do relógio,
do painel "Mostrar", da fita métrica, do cronômetro, das abas, de reiniciar, do roteiro do
professor, da BNCC, dos logos e da tela cheia. A simulação só descreve as abas e desenha.
Exemplo completo: `src/simulacoes/placas/`.

## Passos

1. Cadastre o item em `src/dados/catalogo.ts`, com `pagina`. A BNCC sai daí.
2. Em `src/simulacoes/<nome>/`, crie:
   - `calculos.ts` e `calculos.test.ts`: toda a ciência ou matemática em funções puras;
   - `desenho.ts`: recebe valores e devolve SVG;
   - `principal.ts`: abas, controles e `aoDesenhar`;
   - `estilo.css`: só o que for próprio da simulação.
3. Crie `<pagina>.html` na raiz e acrescente-a em `vite.config.ts`.
4. `npm test`, `npm run build`, `npm run offline` e confira no navegador (1366x768 e 360 px,
   também com "reduzir movimento").

## Esqueleto

```ts
import { montarPalco } from '../../base/palco/palco';

const palco = montarPalco(document.body, {
  pagina: 'queda.html',
  titulo: 'Queda dos corpos',
  descricao: 'Torre com duas bolas',
  roteiro: { objetivo: '…', perguntas: ['…'], atividade: '…' },
  abas: [
    {
      id: 'vacuo',
      rotulo: 'Sem ar',
      relogio: { duracao: 5, porSegundo: 1, passo: 0.1 }, // segundos
      mostrar: [['vetores', 'Vetores de velocidade']],
      fita: { x: 0.05, y: 0.05, unidade: 'm' },           // 1 unidade do desenho = 5 cm
      cronometro: (t) => `${t.toFixed(2)} s`,
    },
  ],
  aoDesenhar: ({ tempo, mostrar }) => {
    palco.mundo.replaceChildren(/* SVG calculado só a partir de tempo e estado */);
  },
  aoReiniciar: () => {/* volte o estado próprio ao começo */},
});

palco.painel('vacuo').append(/* deslizantes, escolhas, prever-observar-explicar */);
palco.iniciar(); // sempre por último
```

## Contrato

| Membro | Uso |
|---|---|
| `palco.mundo` | Grupo SVG onde a simulação desenha. Coordenadas 1000 × 600. |
| `palco.cena` | O `<svg>`, para `arrastavel(palco.cena, alvo, …)`. |
| `palco.relogio` | `tocar`, `pausar`, `passo`, `voltar`, `irPara(t)`, `tempo`. |
| `palco.painel(aba)` | Controles daquela aba, acima do painel "Mostrar". |
| `palco.rodape(aba)` | Abaixo do "Mostrar": investigação, leituras e textos. |
| `palco.irPara(aba)` | Troca de aba pelo código. |
| `palco.marcar(id, ligada)` | Marca ou desmarca uma opção do painel "Mostrar". |
| `palco.atualizar()` | Redesenha depois de mudar o estado próprio. |
| `secao(título, aberta, …)` | Bloco recolhível para o painel. |

## Regras

- **O desenho é função do tempo e do estado.** Não use `setTimeout`, `requestAnimationFrame`
  nem animação CSS para o fenômeno: tocar, pausar, passo, velocidade e movimento reduzido
  deixam de funcionar.
- **Enquadramento.** O essencial fica entre x = 140 e x = 860: no celular as laterais são
  cortadas. Pinte o fundo muito além de 0–1000 e 0–600 (ex.: de −2000 a 3000), porque a
  janela pode ser mais larga ou mais alta que o desenho.
- **Elementos arrastáveis são permanentes.** Crie-os uma vez, fora do que é redesenhado a cada
  quadro, para não perder o foco do teclado. Use `arrastavel` (setas inclusas).
- **"Mostrar" começa desligado.** Nada que entregue a resposta aparece sem a turma pedir.
- **Escala honesta.** Se a vertical estiver exagerada, use `y: null` na fita e avise na tela.
- **Acessibilidade.** Botões de verdade, nomes acessíveis, alvos de pelo menos 24 px e cor
  nunca como única pista.
- **Inspiração, não cópia.** Nada de código, imagem ou texto de outros simuladores.
