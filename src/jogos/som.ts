/** Sons curtos feitos na hora, sem arquivo de áudio. */
const NOTAS = { certo: [523, 659, 784], quase: [440, 494], errado: [220, 165], tique: [880], tiro: [180, 120, 80], toque: [600], fim: [523, 659, 784, 1047] };
let ligado = true;
let contexto: AudioContext | undefined;
export const ligarSom = (sim: boolean) => { ligado = sim; };
export function tocar(nome: keyof typeof NOTAS) {
  if (!ligado || typeof AudioContext === 'undefined') return;
  try {
    contexto ??= new AudioContext();
    void contexto.resume().catch(() => {});
    NOTAS[nome].forEach((hz, i) => {
      const inicio = contexto!.currentTime + i * 0.09;
      const [nota, volume] = [contexto!.createOscillator(), contexto!.createGain()];
      nota.type = nome === 'errado' || nome === 'tiro' ? 'triangle' : 'sine';
      nota.frequency.value = hz;
      volume.gain.setValueAtTime(0.12, inicio);
      volume.gain.exponentialRampToValueAtTime(0.001, inicio + 0.16);
      nota.connect(volume).connect(contexto!.destination);
      nota.start(inicio);
      nota.stop(inicio + 0.17);
    });
  } catch {
    // Sem áudio no aparelho: o jogo continua igual.
  }
}
