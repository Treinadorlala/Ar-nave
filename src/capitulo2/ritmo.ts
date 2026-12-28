/**
 * Acerto de ritmo dos chefes das áreas 2 a 5 (fácil, normal, difícil): multiplica os tiros por segundo,
 * para cada um ficar perto do gêmeo do capítulo 1 (regra 4 do CAPITULO-2.md). 1 = sem acerto.
 * Ao mexer num golpe, meça de novo: `node ferramentas/medir-chefes.mjs [endereço] "^c2" sem-kit`.
 */
export const RITMO_DO_CEU: Record<string, [number, number, number]> = {
  'elite-prisma': [0.79, 1, 1.73],
  'elite-bussola': [0.59, 0.61, 0.65],
  'elite-foca': [1, 0.65, 0.69],
  'elite-piao': [0.34, 0.48, 0.17],
  'elite-baronesa': [1, 1, 1.3],
  'elite-realejo': [1.71, 1.31, 1.16],
  'elite-algodao': [1.58, 1.17, 0.72],
  'elite-cartolao': [1, 1, 1.21],
  'elite-trapezista': [0.64, 0.89, 1],
  'elite-roda': [0.46, 0.37, 0.33],
  'elite-domador': [1.3, 1.2, 2.35],
  'elite-gancho': [0.24, 0.38, 0.15],
  'elite-telescopio': [1.18, 1.15, 1.17],
  'elite-cratera': [2.49, 1.91, 1.73],
  'elite-luacheia': [0.56, 0.43, 0.29],
  'elite-ampulheta': [1.61, 1.13, 1],
  'elite-apontador': [0.15, 0.15, 0.26],
  'elite-catadoras': [1.15, 0.82, 0.18],
  'elite-poeira': [1.67, 1.29, 1],
  'elite-envelope': [2.81, 2.13, 1.44],
  'elite-amanha': [1.32, 1, 0.74],
};
