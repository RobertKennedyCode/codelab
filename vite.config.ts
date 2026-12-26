import { defineConfig } from 'vite';

// base './' usa caminhos relativos: o site funciona em qualquer endereço.
// Cada simulação é uma página.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'fracoes.html',
        'misturas.html',
        'inteiros.html',
        'placas-tectonicas.html',
        'reta-equacao.html',
        'circuitos.html',
        'pitagoras.html',
        'luz-cores.html',
      ],
    },
  },
});
