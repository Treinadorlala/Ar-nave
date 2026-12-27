/** As roupinhas dos aviões: só mudam o visual. A número 0 é o uniforme de carteiro. Vencer a fase (com qualquer avião) abre a de todos. */
export type Enfeite =
  | 'quepe' | 'aviador' | 'pirata' | 'chef' | 'cauboi' | 'coroa' | 'marinheiro' | 'palha'
  | 'bombeiro' | 'mago' | 'flores' | 'cartola' | 'gorro' | 'astronauta';

export type Roupa = { nome: string; fase: string; corpo: string; cauda: string; enfeite: Enfeite };

const r = (nome: string, fase: string, corpo: string, cauda: string, enfeite: Enfeite): Roupa => ({ nome, fase, corpo, cauda, enfeite });

/** Uma lista por avião, na ordem da frota. */
export const ROUPAS: Roupa[][] = [
  [
    r('Carteiro', '', '#C9452F', '#3F8A84', 'quepe'),
    r('Aviador', '1-1', '#A8652F', '#E9DCC0', 'aviador'),
    r('Pirata', '1-4', '#3A3544', '#C9452F', 'pirata'),
    r('Pipoqueiro', '2-2', '#E9B23A', '#C9452F', 'chef'),
    r('Caubói', '3-1', '#B87333', '#2F4668', 'cauboi'),
    r('Dourado', '3-4', '#F2C230', '#FFF0B0', 'coroa'),
  ],
  [
    r('Carteira', '', '#2F7F79', '#E9A63A', 'quepe'),
    r('Marinheira', '1-1', '#35619C', '#F6F1E4', 'marinheiro'),
    r('Jardineira', '1-4', '#5E9C4A', '#E9B98A', 'palha'),
    r('Bombeira', '2-2', '#C9452F', '#FFD85C', 'bombeiro'),
    r('Mágica', '3-1', '#4B3F8F', '#FFD85C', 'mago'),
    r('Meia-noite', '3-4', '#222B4A', '#7FD0E0', 'aviador'),
  ],
  [
    r('Carteirinha', '', '#7A4FA0', '#F2B93B', 'quepe'),
    r('Florzinha', '1-1', '#E2709B', '#8CC46A', 'flores'),
    r('Cartola', '1-4', '#4A3450', '#E2709B', 'cartola'),
    r('Inverno', '2-2', '#5FA8C4', '#F6F1E4', 'gorro'),
    r('Astronauta', '3-1', '#C9CFD8', '#E8733A', 'astronauta'),
    r('Rainha', '3-4', '#9A2F5C', '#F2C230', 'coroa'),
  ],
  [
    r('Carteira', '', '#C98A5A', '#FFF0D0', 'quepe'),
    r('Praiana', '1-1', '#2FA6B8', '#FFD85C', 'palha'),
    r('Confeiteira', '1-4', '#F08AB0', '#FFFDF4', 'chef'),
    r('Exploradora', '2-2', '#7A8A4A', '#E9DCC0', 'cauboi'),
    r('Esquiadora', '3-1', '#C3DCE8', '#C9452F', 'gorro'),
    r('Princesa', '3-4', '#E2709B', '#FFD85C', 'coroa'),
  ],
  [
    r('Carteiro', '', '#6A3E2A', '#E8447A', 'quepe'),
    r('Capitão', '1-1', '#2F4668', '#FFD85C', 'marinheiro'),
    r('Mágico', '1-4', '#2B2530', '#C9452F', 'mago'),
    r('Gala', '2-2', '#4A4658', '#F6F1E4', 'cartola'),
    r('Bombeiro', '3-1', '#D8622F', '#2F4668', 'bombeiro'),
    r('Cosmonauta', '3-4', '#E8933A', '#C9CFD8', 'astronauta'),
  ],
];

export const texturaDaRoupa = (aviao: number, roupa: number) => {
  const base = ['pipoca', 'pipoca2', 'pipoca3', 'pipoca4', 'pipoca5'][aviao];
  return roupa ? `${base}-r${roupa}` : base;
};
