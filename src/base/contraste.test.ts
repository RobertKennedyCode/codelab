import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./moldura.css', import.meta.url), 'utf8');

function cor(nome: string): string {
  const achado = css.match(new RegExp(`--${nome}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!achado) throw new Error(`Cor não encontrada: ${nome}`);
  return achado[1];
}

/** Luminância relativa, conforme a WCAG 2.1. */
function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clara, escura] = [luminancia(cor(a)), luminancia(cor(b))].sort((x, y) => y - x);
  return (clara + 0.05) / (escura + 0.05);
}

describe('contraste das cores (WCAG AA)', () => {
  it.each([
    ['texto', 'fundo'],
    ['texto', 'superficie'],
    ['texto-suave', 'fundo'],
    ['sobre-destaque', 'destaque'],
  ])('texto %s sobre %s tem pelo menos 4,5', (a, b) => {
    expect(contraste(a, b)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['borda', 'superficie'],
    ['foco', 'fundo'],
    ['destaque', 'superficie'],
  ])('elemento %s sobre %s tem pelo menos 3', (a, b) => {
    expect(contraste(a, b)).toBeGreaterThanOrEqual(3);
  });
});
