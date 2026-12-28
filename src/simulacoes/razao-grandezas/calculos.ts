/** Razões entre grandezas: velocidade, densidade demográfica, proporção inversa e escala. */
export const distanciaPercorrida = (velocidade: number, horas: number) => velocidade * horas;
export const velocidadeMedia = (km: number, horas: number) => km / horas;
export const densidade = (habitantes: number, km2: number) => habitantes / km2;

/** Uma torneira sozinha enche o tanque neste tempo, em horas. */
export const UMA_TORNEIRA = 12;
export const tempoParaEncher = (torneiras: number) => UMA_TORNEIRA / torneiras;
export const nivel = (torneiras: number, horas: number) => Math.min(1, (torneiras * horas) / UMA_TORNEIRA);

/** No mapa, 1 cm mede 40 unidades do desenho. */
export const CM = 40;
export const distanciaNoMapa = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.round((Math.hypot(a.x - b.x, a.y - b.y) / CM) * 10) / 10;
/** Escala 1:n: cada centímetro do mapa vale n centímetros do terreno. */
export const kmReais = (cm: number, n: number) => (cm * n) / 100000;

/** Divide `total` em partes proporcionais aos pesos. */
export const dividir = (total: number, pesos: number[]) => pesos.map((p) => (total * p) / pesos.reduce((s, v) => s + v, 0));

/** Posições de pontos espalhados num quadrado de lado 1, sempre iguais para o mesmo índice. */
export const espalhar = (quantos: number) => Array.from({ length: quantos }, (_, i) => [(i * 0.754877666 + 0.11) % 1, (i * 0.569840296 + 0.37) % 1] as const);
