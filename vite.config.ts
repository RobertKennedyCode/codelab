import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

// base './' usa caminhos relativos: o site funciona em qualquer endereço.
// Todo *.html da raiz é uma página: criar uma simulação não exige mexer aqui.
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: readdirSync(import.meta.dirname).filter((arquivo) => arquivo.endsWith('.html')) } },
});
