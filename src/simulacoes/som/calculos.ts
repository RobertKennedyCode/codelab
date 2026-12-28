/** Som: frequência, efeito Doppler e nível sonoro. */
export const V_SOM = 340; // m/s
/** Frequência ouvida com a fonte em movimento; `sentido` 1 = aproximando, −1 = afastando. */
export const doppler = (f: number, vf: number, sentido: 1 | -1) => (sentido === 1 && vf >= V_SOM ? Infinity : (f * V_SOM) / (V_SOM - sentido * vf));
/** Deslocamento relativo das partículas e a pressão que ele cria (o ar se comprime onde o deslocamento diminui). */
export const deslocamento = (fase: number) => Math.sin(fase);
export const pressao = (fase: number) => -Math.cos(fase);
/** Fonte supersônica: só ouve quem já está dentro do cone. `atras` = quanto a fonte já passou; `lado` = distância até a linha. */
export const dentroDoCone = (mach: number, atras: number, lado: number) => mach < 1 || atras >= lado * Math.sqrt(mach * mach - 1);
export const lambda = (f: number) => V_SOM / f;
export const audivel = (f: number) => (f < 20 ? 'infrassom' : f > 20_000 ? 'ultrassom' : 'audível');
/** Nível (dB) a `d` metros, sabendo o nível a 1 m, com o som se espalhando em todas as direções. */
export const nivel = (l1: number, d: number) => l1 - 20 * Math.log10(d);
/** Intensidade em W/m². */
export const intensidade = (l: number) => 10 ** (l / 10 - 12);
/** Exposição máxima diária da NR-15 (h): 8 h a 85 dB, metade a cada 5 dB. */
export const exposicao = (l: number) => (l > 115 ? 0 : l < 85 ? Infinity : 8 / 2 ** ((l - 85) / 5));
