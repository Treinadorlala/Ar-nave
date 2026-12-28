/** Os chefes das áreas 2 a 5 do capítulo 2, pelo nome usado em `fases.ts`. */
import type * as Phaser from 'phaser';
import type { Perfil } from '../config';
import type { Chefe } from '../chefe';
import type { ChefeDoCeu } from '../fases';
import { DonaPrisma, ProfessorBussola, DonaFoca, TenentePiao, BaronesaArcoIris } from './chefes-2';
import { SeuRealejo, DonaAlgodaoDoce, MagicoCartolao, TrapezistaEstrela, DonaRodaGigante, DomadorCometa } from './chefes-3';
import { DonaCoelhaLunar, SeuGancho, DoutorTelescopio, DonaCratera, PrefeitoLuaCheia } from './chefes-4';
import { SenhoritaAmpulheta, SeuApontador, IrmasCataEstrela, CapitaoPoeira, DomEnvelopeNegro, CarteiroDoAmanha, MadameBorracha } from './chefes-5';

export const CHEFES_DO_CEU: Record<ChefeDoCeu, new (cena: Phaser.Scene, perfil: Perfil) => Chefe> = {
  prisma: DonaPrisma, bussola: ProfessorBussola, foca: DonaFoca, piao: TenentePiao, baronesa: BaronesaArcoIris,
  realejo: SeuRealejo, algodao: DonaAlgodaoDoce, cartolao: MagicoCartolao, trapezista: TrapezistaEstrela, roda: DonaRodaGigante, domador: DomadorCometa,
  coelha: DonaCoelhaLunar, gancho: SeuGancho, telescopio: DoutorTelescopio, cratera: DonaCratera, luacheia: PrefeitoLuaCheia,
  ampulheta: SenhoritaAmpulheta, apontador: SeuApontador, catadoras: IrmasCataEstrela, poeira: CapitaoPoeira, envelope: DomEnvelopeNegro,
  amanha: CarteiroDoAmanha, borracha: MadameBorracha,
};
