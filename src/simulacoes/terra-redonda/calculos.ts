/** Geometria das evidências da forma da Terra. */
export const RAIO_KM = 6371;
/** Distância até o horizonte, em km, para um observador a `h` metros. */
export const horizonte = (h: number) => Math.sqrt(2 * RAIO_KM * (h / 1000) + (h / 1000) ** 2);
/** Quantos metros de um objeto distante (km) ficam escondidos pela curva, sem contar a atmosfera. */
export function escondido(distancia: number, hOlho: number) {
  const alem = distancia - horizonte(hOlho);
  return alem <= 0 ? 0 : (alem ** 2 / (2 * RAIO_KM)) * 1000;
}
/** Eratóstenes: com a distância entre as cidades e o ângulo da sombra, a volta inteira. */
export const circunferencia = (distanciaKm: number, angulo: number) => (360 / angulo) * distanciaKm;
/** Ângulo (graus) entre as verticais de dois lugares afastados `km` no mesmo meridiano. */
export const anguloEntre = (km: number) => (km / RAIO_KM) * (180 / Math.PI);
export type Forma = 'esfera' | 'disco';
/** Achatamento da sombra projetada: a da esfera é sempre redonda; a do disco depende da inclinação. */
export const achatamentoDaSombra = (forma: Forma, inclinacao: number) => (forma === 'esfera' ? 1 : Math.abs(Math.cos((inclinacao * Math.PI) / 180)));
