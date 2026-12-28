# Simulações em revisão

"Reprodução e puberdade" e "Saúde sexual" estão fora do site até um profissional de saúde revisar o conteúdo.
O código continua em `src/simulacoes/reproducao` e `src/simulacoes/saude-sexual`, com os testes.

Para trazer uma delas de volta:

1. mova o `.html` desta pasta para a raiz do projeto e o `.jpg` para `public/miniaturas/`;
2. em `src/dados/catalogo.ts`, tire as barras de comentário da linha dela;
3. em `src/portal/miniaturas.ts`, acrescente a linha da foto, como nas outras;
4. rode `npm test`.
