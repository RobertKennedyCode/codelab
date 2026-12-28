/**
 * Corda com uma ponta movida por alguém e a outra sem fim, presa ou solta.
 * A forma da corda sai só do que a mão fez no passado: cada movimento viaja com
 * velocidade v, volta ao bater na outra ponta e enfraquece pelo caminho.
 */
export type Ponta = 'infinita' | 'presa' | 'solta';
/** Comprimento da corda até a outra ponta, em metros. */
export const L = 6;
/** Sinal da onda que volta: presa inverte, solta mantém, sem fim não devolve nada. */
export const RETORNO: Record<Ponta, number> = { infinita: 0, presa: -1, solta: 1 };
/** Quanto a onda enfraquece por metro (amplitude × e^(−α·distância)). */
export const PERDAS = [0.015, 0.1, 0.3];
export const NOME_PERDA = ['quase nenhum', 'médio', 'forte'];

export interface Corda {
  v: number;
  ponta: Ponta;
  /** Perda por metro. */
  alfa: number;
}

/**
 * Altura da corda (m) a x metros da mão. `mao(atraso)` diz onde a mão estava há `atraso` segundos.
 * Soma a onda que vai e as que voltaram; na mão, o que chega volta invertido, pois ela segura a corda.
 */
export function altura(x: number, mao: (atraso: number) => number, { v, ponta, alfa }: Corda) {
  const volta = RETORNO[ponta];
  let soma = 0;
  let sinal = 1;
  for (let n = 0; n < 60; n++) {
    const ida = 2 * n * L + x;
    const retorno = 2 * (n + 1) * L - x;
    const forca = Math.exp(-alfa * 2 * n * L);
    if (forca < 0.004) break;
    soma += sinal * mao(ida / v) * Math.exp(-alfa * ida);
    if (!volta) break;
    soma += sinal * volta * mao(retorno / v) * Math.exp(-alfa * retorno);
    sinal *= -volta;
  }
  return soma;
}

/** Duração de um pulso, em segundos. */
export const PULSO = 0.5;
export const formaDoPulso = (t: number) => (t <= 0 || t >= PULSO ? 0 : Math.sin((Math.PI * t) / PULSO) ** 2);

export type Modo = 'onda' | 'pulso' | 'mao';
export interface Comando {
  modo: Modo;
  amp: number;
  f: number;
  /** Onde a mão quer estar, no modo manual (m). */
  alvo: number;
}

const POR_SEGUNDO = 240;
const MEMORIA = 1 << 17;

/** Grava o movimento da mão ao longo do tempo da simulação. */
export function criarMao() {
  const memoria = new Float32Array(MEMORIA);
  let ponta = 0;
  let gravados = 0;
  let relogio = 0;
  let fase = 0;
  let posicao = 0;
  let pulsos: Array<{ inicio: number; altura: number }> = [];

  const gravar = (valor: number) => {
    ponta = (ponta + 1) % MEMORIA;
    memoria[ponta] = valor;
    gravados = Math.min(MEMORIA - 1, gravados + 1);
  };
  const ler = (n: number) => (n < 0 || n > gravados ? 0 : memoria[(ponta - n + MEMORIA) % MEMORIA]);

  return {
    get fase() { return fase; },
    get posicao() { return posicao; },
    get pulsos() { return pulsos; },
    /** Posição da mão há `atraso` segundos. */
    em(atraso: number) {
      const n = atraso * POR_SEGUNDO;
      const i = Math.floor(n);
      const resto = n - i;
      return ler(i) * (1 - resto) + ler(i + 1) * resto;
    },
    zerar(tempo = 0) {
      ponta = gravados = 0;
      memoria[0] = 0;
      relogio = Math.round(tempo * POR_SEGUNDO);
      fase = posicao = 0;
      pulsos = [];
    },
    /** Preenche o passado como se a onda já existisse há muito tempo. */
    completar({ amp, f }: Comando, segundos: number) {
      const n = Math.round(segundos * POR_SEGUNDO);
      ponta = n;
      gravados = n;
      for (let k = 0; k <= n; k++) memoria[n - k] = amp * Math.sin(fase - (2 * Math.PI * f * k) / POR_SEGUNDO);
      posicao = memoria[n];
    },
    pulsar(altura: number) {
      pulsos.push({ inicio: relogio / POR_SEGUNDO, altura });
    },
    avancar(tempo: number, { modo, amp, f, alvo }: Comando) {
      const fim = Math.round(tempo * POR_SEGUNDO);
      while (relogio < fim) {
        relogio++;
        const t = relogio / POR_SEGUNDO;
        if (modo === 'onda') {
          fase += (2 * Math.PI * f) / POR_SEGUNDO;
          posicao = amp * Math.sin(fase);
        } else if (modo === 'pulso') {
          posicao = pulsos.reduce((s, p) => s + p.altura * formaDoPulso(t - p.inicio), 0);
          pulsos = pulsos.filter((p) => t - p.inicio < 120);
        } else {
          // A mão segue o ponteiro com suavidade: um salto não seria possível.
          posicao += (alvo - posicao) * (1 - Math.exp(-14 / POR_SEGUNDO));
        }
        gravar(posicao);
      }
    },
  };
}
