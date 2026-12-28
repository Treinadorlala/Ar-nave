/** As roupinhas dos aviões: só mudam o visual. A número 0 é o uniforme de carteiro. Vencer a fase (com qualquer avião) abre a de todos. */
export type Enfeite =
  | 'quepe' | 'aviador' | 'pirata' | 'chef' | 'cauboi' | 'coroa' | 'marinheiro' | 'palha'
  | 'bombeiro' | 'mago' | 'flores' | 'cartola' | 'gorro' | 'astronauta' | 'lenda' | 'estelar'
  | 'guarda' | 'apicultor' | 'estacoes';

export type Roupa = { nome: string; fase: string; corpo: string; cauda: string; enfeite: Enfeite };

const r = (nome: string, fase: string, corpo: string, cauda: string, enfeite: Enfeite): Roupa => ({ nome, fase, corpo, cauda, enfeite });

/** As três das áreas novas: uma no Festival, uma no Extravio e a de quem vence o último chefe. */
const novas = (festa: Roupa, extravio: Roupa, lenda: [string, string, string]) => [festa, extravio, r(lenda[0], '5-7', lenda[1], lenda[2], 'lenda')];

/** Uma lista por avião, na ordem da frota. */
export const ROUPAS: Roupa[][] = [
  [
    r('Carteiro', '', '#C9452F', '#3F8A84', 'quepe'),
    r('Aviador', '1-1', '#A8652F', '#E9DCC0', 'aviador'),
    r('Pirata', '1-4', '#3A3544', '#C9452F', 'pirata'),
    r('Pipoqueiro', '2-2', '#E9B23A', '#C9452F', 'chef'),
    r('Caubói', '3-1', '#B87333', '#2F4668', 'cauboi'),
    r('Dourado', '3-4', '#F2C230', '#FFF0B0', 'coroa'),
    ...novas(r('Junino', '4-5', '#3F6B9A', '#E9A63A', 'palha'), r('Detetive', '5-4', '#8A6A48', '#3A3544', 'cartola'), ['Lendário', '#6E4AA8', '#F2C230']),
    r('Nevoeiro', 'c2-1-4', '#7E8CA8', '#E9DCC0', 'gorro'), // capítulo 2
    r('Saxofonista', 'c2-3-6', '#3A4A8A', '#E9B23A', 'cartola'),
    r('Estelar', 'c2-5-7', '#2A2F6A', '#9FD8FF', 'estelar'),
    r('Guarda-florestal', 'c3-2-4', '#6E8A3A', '#C9A46A', 'guarda'),
    r('Quatro estações', 'c3-6-5', '#3FA08A', '#F08AB0', 'estacoes'),
  ],
  [
    r('Carteira', '', '#2F7F79', '#E9A63A', 'quepe'),
    r('Marinheira', '1-1', '#35619C', '#F6F1E4', 'marinheiro'),
    r('Jardineira', '1-4', '#5E9C4A', '#E9B98A', 'palha'),
    r('Bombeira', '2-2', '#C9452F', '#FFD85C', 'bombeiro'),
    r('Mágica', '3-1', '#4B3F8F', '#FFD85C', 'mago'),
    r('Meia-noite', '3-4', '#222B4A', '#7FD0E0', 'aviador'),
    ...novas(r('Festeira', '4-5', '#E2569B', '#5FC4B0', 'flores'), r('Alpinista', '5-4', '#D8622F', '#F6F1E4', 'gorro'), ['Lendária', '#1F7A70', '#FFF0B0']),
    r('Patinadora', 'c2-1-4', '#5FB8D0', '#F6F1E4', 'gorro'), // capítulo 2
    r('Trapezista', 'c2-3-6', '#E2569B', '#FFD85C', 'flores'),
    r('Estelar', 'c2-5-7', '#1F5A70', '#F6A8D0', 'estelar'),
    r('Apicultora', 'c3-2-4', '#E9B23A', '#3A2A20', 'apicultor'),
    r('Quatro estações', 'c3-6-5', '#E9903A', '#5FA8C4', 'estacoes'),
  ],
  [
    r('Carteirinha', '', '#7A4FA0', '#F2B93B', 'quepe'),
    r('Florzinha', '1-1', '#E2709B', '#8CC46A', 'flores'),
    r('Cartola', '1-4', '#4A3450', '#E2709B', 'cartola'),
    r('Inverno', '2-2', '#5FA8C4', '#F6F1E4', 'gorro'),
    r('Astronauta', '3-1', '#C9CFD8', '#E8733A', 'astronauta'),
    r('Rainha', '3-4', '#9A2F5C', '#F2C230', 'coroa'),
    ...novas(r('Lanterna', '4-5', '#D8432F', '#FFD85C', 'mago'), r('Mergulhadora', '5-4', '#2F6E8A', '#F2B93B', 'astronauta'), ['Lendária', '#4B2F8A', '#E2709B']),
    r('Algodão-doce', 'c2-1-4', '#F2A0C4', '#BFE4F0', 'flores'), // capítulo 2
    r('Fada', 'c2-3-6', '#9FD8B8', '#F6F1E4', 'mago'),
    r('Estelar', 'c2-5-7', '#5A2F7A', '#7AE0B8', 'estelar'),
    r('Flor do campo', 'c3-2-4', '#F08AB0', '#7FB04E', 'flores'),
    r('Quatro estações', 'c3-6-5', '#B86AA8', '#FFD85C', 'estacoes'),
  ],
  [
    r('Carteira', '', '#C98A5A', '#FFF0D0', 'quepe'),
    r('Praiana', '1-1', '#2FA6B8', '#FFD85C', 'palha'),
    r('Confeiteira', '1-4', '#F08AB0', '#FFFDF4', 'chef'),
    r('Exploradora', '2-2', '#7A8A4A', '#E9DCC0', 'cauboi'),
    r('Esquiadora', '3-1', '#C3DCE8', '#C9452F', 'gorro'),
    r('Princesa', '3-4', '#E2709B', '#FFD85C', 'coroa'),
    ...novas(r('Quituteira', '4-5', '#B8432F', '#FFF0D0', 'chef'), r('Pescadora', '5-4', '#4F8A8A', '#E9DCC0', 'palha'), ['Lendária', '#A8602A', '#FFF3B0']),
    r('Maestrina', 'c2-1-4', '#2B2F4E', '#E9B23A', 'cartola'), // capítulo 2
    r('Lunar', 'c2-3-6', '#C9CFE8', '#7A5AA8', 'astronauta'),
    r('Estelar', 'c2-5-7', '#7A4A2A', '#FFF0B0', 'estelar'),
    r('Escoteira', 'c3-2-4', '#8A7A4A', '#C9452F', 'guarda'),
    r('Quatro estações', 'c3-6-5', '#4A7AB8', '#E9933A', 'estacoes'),
  ],
  [
    r('Carteiro', '', '#6A3E2A', '#E8447A', 'quepe'),
    r('Capitão', '1-1', '#2F4668', '#FFD85C', 'marinheiro'),
    r('Mágico', '1-4', '#2B2530', '#C9452F', 'mago'),
    r('Gala', '2-2', '#4A4658', '#F6F1E4', 'cartola'),
    r('Bombeiro', '3-1', '#D8622F', '#2F4668', 'bombeiro'),
    r('Cosmonauta', '3-4', '#E8933A', '#C9CFD8', 'astronauta'),
    ...novas(r('Sanfoneiro', '4-5', '#5E7A3A', '#E9A63A', 'cauboi'), r('Explorador', '5-4', '#A88A52', '#2F4668', 'aviador'), ['Lendário', '#7A2F2F', '#F2C230']),
    r('Aeronauta', 'c2-1-4', '#3F6B6A', '#D9A441', 'aviador'), // capítulo 2
    r('Equilibrista', 'c2-3-6', '#C9452F', '#F6F1E4', 'coroa'),
    r('Estelar', 'c2-5-7', '#3A2A5A', '#F08AB0', 'estelar'),
    r('Lenhador', 'c3-2-4', '#A8342F', '#2F3F35', 'gorro'),
    r('Quatro estações', 'c3-6-5', '#8A4A6A', '#8FBF6A', 'estacoes'),
  ],
  [
    r('Carteiro', '', '#E8A21F', '#7A4A2A', 'quepe'),
    r('Coco', '1-1', '#F3E6CC', '#8A5A38', 'palha'),
    r('Cozinheiro', '1-4', '#C9452F', '#FFC83A', 'chef'),
    r('Caramelo', '2-2', '#B8692F', '#FFF0D0', 'gorro'),
    r('Gelado', '3-1', '#9AD0E0', '#E2709B', 'flores'),
    r('Ouro', '3-4', '#FFC83A', '#FFF6DC', 'coroa'),
    ...novas(r('Forrozeiro', '4-5', '#2F7F79', '#FFC83A', 'cauboi'), r('Noturno', '5-4', '#3A3060', '#FFC83A', 'mago'), ['Lendário', '#C9452F', '#FFF3B0']),
    r('Padeiro', 'c2-1-4', '#E9D3A8', '#A8652F', 'chef'), // capítulo 2
    r('Palhaço', 'c2-3-6', '#F2C230', '#3F8A84', 'gorro'),
    r('Estelar', 'c2-5-7', '#8A3A6A', '#FFD85C', 'estelar'),
    r('Passarinheiro', 'c3-2-4', '#5FA8C4', '#E9933A', 'cauboi'),
    r('Quatro estações', 'c3-6-5', '#2F8F9A', '#FFC24A', 'estacoes'),
  ],
  // os aviões do capítulo 2: quem venceu o chefe antes de ter o avião já encontra as roupas dele
  [
    r('Carteira', '', '#A8B83A', '#F6E7C4', 'quepe'),
    r('Roceira', 'c2-1-4', '#5E9C4A', '#E9C46A', 'palha'),
    r('Seresteira', 'c2-3-6', '#2F3F6A', '#E9933A', 'cartola'),
    r('Estelar', 'c2-5-7', '#2F5A3A', '#FFF0B0', 'estelar'),
    r('Colhedora', 'c3-2-4', '#C9A43A', '#5E9C4A', 'palha'),
    r('Quatro estações', 'c3-6-5', '#C9645A', '#BFE0EE', 'estacoes'),
  ],
  [
    r('Carteira', '', '#8A4A22', '#E9C46A', 'quepe'),
    r('Tropeira', 'c2-1-4', '#A8763A', '#5A3A2E', 'cauboi'),
    r('Vaqueira', 'c2-3-6', '#C98A5A', '#C9452F', 'cauboi'),
    r('Estelar', 'c2-5-7', '#5A2A3A', '#E9A63A', 'estelar'),
    r('Trilheira', 'c3-2-4', '#8A5A38', '#E9DCC0', 'aviador'),
    r('Quatro estações', 'c3-6-5', '#5E9C4A', '#E8A07C', 'estacoes'),
  ],
  [
    r('Carteiro', '', '#E2702F', '#FFF0D0', 'quepe'),
    r('Eletricista', 'c2-1-4', '#3F6B9A', '#FFD85C', 'bombeiro'),
    r('Inventor', 'c2-3-6', '#6A7A8A', '#C9452F', 'aviador'),
    r('Estelar', 'c2-5-7', '#8A2F4A', '#7FD0E0', 'estelar'),
    r('Explorador', 'c3-2-4', '#B89A5A', '#3F6A34', 'guarda'),
    r('Quatro estações', 'c3-6-5', '#7A5AA8', '#FFE9A8', 'estacoes'),
  ],
  [
    r('Carteira', '', '#D9C08A', '#4F8AC0', 'quepe'),
    r('Cozinheira', 'c2-1-4', '#C9452F', '#FFF6E0', 'chef'),
    r('Arqueira', 'c2-3-6', '#3F6A4A', '#E9B23A', 'quepe'),
    r('Estelar', 'c2-5-7', '#3A4A7A', '#F2E6B8', 'estelar'),
    r('Jardineira', 'c3-2-4', '#4E9A6A', '#F2A0BE', 'flores'),
    r('Quatro estações', 'c3-6-5', '#D8688A', '#8FD0C8', 'estacoes'),
  ],  [
    r('Carteira', '', '#D8688A', '#F6E7C4', 'quepe'),
    r('Cozinheira da mata', 'c3-2-4', '#7A9A4A', '#FFF6E0', 'chef'),
    r('Quatro estações', 'c3-6-5', '#C98A2E', '#9FD8FF', 'estacoes'),
  ],
];

export const texturaDaRoupa = (aviao: number, roupa: number) => {
  const base = aviao ? `pipoca${aviao + 1}` : 'pipoca';
  return roupa ? `${base}-r${roupa}` : base;
};
