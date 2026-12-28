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
  // capítulo 3, área 1 (praia): medidos e acertados até ficar perto do gêmeo do capítulo 1
  'elite-concha': [0.18, 0.28, 0.27],
  'elite-siri': [0.88, 0.76, 1],
  'elite-baiacu': [0.18, 0.3, 0.31],
  'elite-mare': [0.42, 0.41, 0.55],
  // capítulo 3, área 2 (mata)
  'elite-samambaia': [0.15, 0.45, 0.7],
  'elite-tucano': [0.6, 0.65, 0.66],
  'elite-cogumelos': [0.3, 0.25, 0.25],
  'elite-jequitiba': [0.65, 0.6, 0.62],
  // capítulo 3, área 3 (serra)
  'elite-chaleira': [1.92, 1.44, 1.47],
  'elite-patinho': [1.42, 1.06, 0.87],
  'elite-boneco': [1.25, 1.46, 1.48],
  'elite-treno': [0.67, 0.63, 0.66],
  'elite-peludao': [0.35, 0.38, 0.44],
  // capítulo 3, área 4 (deserto)
  'elite-camaleao': [0.77, 0.76, 0.74],
  'elite-cacto': [0.16, 0.29, 0.29],
  'elite-miragem': [0.89, 1, 1],
  'elite-duna': [0.68, 0.6, 0.51],
  // capítulo 3, área 5 (tempestade)
  'elite-avesso': [0.17, 0.4, 0.51], 'elite-ventania': [1.26, 0.87, 0.7], 'elite-gotas': [0.85, 0.87, 0.9], 'elite-coral': [0.45, 0.39, 0.31], 'elite-catatempo': [0.23, 0.34, 0.33],
  // capítulo 3, área 6 (vulcão)
  'elite-carvao': [1.07, 0.86, 0.64], 'elite-pimenta': [0.34, 0.42, 0.39], 'elite-pomes': [2.6, 2.1, 1.5], 'elite-fumaca': [1, 0.8, 0.54], 'elite-caldeira': [0.9, 0.93, 0.7],
};
