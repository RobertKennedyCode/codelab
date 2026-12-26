/**
 * Relógio de simulação. Não usa o relógio do navegador: quem desenha chama
 * `avancar` com os segundos reais passados, o que torna tudo testável.
 */
export type Velocidade = 'lenta' | 'normal' | 'rapida';
export const FATORES: Record<Velocidade, number> = { lenta: 0.25, normal: 1, rapida: 3 };

export interface ConfigRelogio {
  /** Fim da simulação, na unidade dela (segundos, anos, milhões de anos…). */
  duracao: number;
  /** Quanto a simulação anda em 1 segundo real, na velocidade normal. */
  porSegundo: number;
  /** Quanto anda no botão "um passo". */
  passo: number;
}

export function criarRelogio(inicial: ConfigRelogio, tocandoNoInicio = false) {
  let config = inicial;
  let tempo = 0;
  let tocando = tocandoNoInicio;
  let velocidade: Velocidade = 'normal';
  const ouvintes: Array<(andou: number) => void> = [];
  /** `andou` é o tempo de simulação decorrido; saltos e voltas não contam. */
  const avisar = (andou = 0) => ouvintes.forEach((o) => o(andou));
  const limitar = (t: number) => Math.min(config.duracao, Math.max(0, t));

  function correr(quanto: number) {
    const antes = tempo;
    tempo = limitar(tempo + quanto);
    if (tempo >= config.duracao) tocando = false;
    avisar(tempo - antes);
  }

  return {
    get tempo() { return tempo; },
    get tocando() { return tocando; },
    get velocidade() { return velocidade; },
    get duracao() { return config.duracao; },
    get passoFixo() { return config.passo; },
    tocar() {
      // Chegou ao fim: tocar recomeça.
      if (tempo >= config.duracao) tempo = 0;
      tocando = true;
      avisar();
    },
    pausar() {
      tocando = false;
      avisar();
    },
    passo() {
      tocando = false;
      correr(config.passo);
    },
    voltar() {
      tempo = 0;
      tocando = false;
      avisar();
    },
    /** Salta para um instante (arraste ou controle deslizante). */
    irPara(t: number) {
      tempo = limitar(t);
      tocando = false;
      avisar();
    },
    definirVelocidade(v: Velocidade) {
      velocidade = v;
      avisar();
    },
    /** Troca a escala de tempo (outra aba) e volta ao início. */
    configurar(nova: ConfigRelogio) {
      config = nova;
      tempo = 0;
      avisar();
    },
    avancar(segundosReais: number) {
      if (!tocando) return;
      // Aba escondida por um tempo não pode virar um salto.
      correr(Math.min(segundosReais, 0.1) * config.porSegundo * FATORES[velocidade]);
    },
    observar(ouvinte: (andou: number) => void) {
      ouvintes.push(ouvinte);
    },
  };
}

export type Relogio = ReturnType<typeof criarRelogio>;
