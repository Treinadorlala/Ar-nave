/** Arquivo de coleção: inimigos vistos, chefes vencidos e a equipe. Sai tudo do progresso salvo. */
import * as Phaser from 'phaser';
import { LARGURA, CORES, type TipoInimigo, RESOLUCAO } from '../config';
import { criarTexturas, folgaDe } from '../arte';
import { enquadrar, escrever, botao, margens } from '../ui';
import { som } from '../som';
import { transicao } from '../tela';
import { FASES, capituloDe, ondeVencer, rotulo, type Fase } from '../fases';
import { criarChefesDaCosta } from '../capitulo3/arte';
import { criarChefesDaMata } from '../capitulo3/arte-2';
import { criarChefesDaSerra } from '../capitulo3/arte-3';
import { criarChefesDoDeserto } from '../capitulo3/arte-4';
import { criarChefesDaTempestade } from '../capitulo3/arte-5';
import { criarChefesDoVulcao } from '../capitulo3/arte-6';
import { criarChefesDoCeu } from '../capitulo2/arte';
import { concluida, capituloAberto } from '../progresso';
import { AVIOES } from '../jogador';
import { PILOTOS, ITENS, pilotoLiberado, itemLiberado, comoLiberarPiloto, comoLiberarItem, aviaoLiberado, comoLiberarAviao } from '../equipe';

type Cartao = { textura: string; nome: string; texto: string; visto: boolean; dica: string };

const INIMIGOS: Record<TipoInimigo, [string, string]> = {
  nuvenzinha: ['Nuvenzinha', 'Um tiro de cada vez, sempre emburrada.'],
  corvo: ['Corvo', 'Voa em ziguezague e mergulha avisando.'],
  guardachuva: ['Guarda-chuva', 'Abre e solta vários tiros.'],
  abelha: ['Abelha', 'Voa em oito e dá ferroada rápida.'],
  catavento: ['Cata-vento', 'Gira forte antes de soltar grãos.'],
  selo: ['Selo', 'Voa largo e pinga cola.'],
  carimbao: ['Carimbo', 'Treme e desce reto em cima.'],
  lanterna: ['Lanterninha', 'Flutua e estoura luzes em roda.'],
  traca: ['Traça', 'Voa nervosa e joga pó.'],
};

const CHEFES: Record<NonNullable<Fase['chefe']>, string> = {
  balao: 'Balão Bartolomeu', rainha: 'Rainha Corvo', baleia: 'Capitão Jorro', maestro: 'Maestro Trovoada',
  zumbidela: 'Dona Zumbidela', rabiola: 'Capitão Rabiola', espinho: 'Xerife Espinho', barao: 'Barão Ventoinha',
  ponteiro: 'Seu Ponteiro', nevasca: 'Coronel Nevasca', brasa: 'Tio Brasa', gaveta: 'Dona Gaveta',
  espantalho: 'Major Espantalho', tinteiro: 'Seu Tinteiro', tesoura: 'Dona Tesoura',
  lamparina: 'Dona Lamparina', bambu: 'Mestre Bambu', carpa: 'Dona Carpa', zabumba: 'Zé Zabumba', rojao: 'Mestre Rojão',
  chaveiro: 'Guarda Chaveiro', sapo: 'Sapo Selador', mariposa: 'Madame Traça', cadeado: 'Dom Cadeado',
  engrenagem: 'Capitão Engrenagem', sombra: 'Sombra Carteira', extravio: 'Conde Extravio',
  prisma: 'Dona Prisma', bussola: 'Professor Bússola', foca: 'Dona Foca da Aurora', piao: 'Tenente Pião', baronesa: 'Baronesa Arco-Íris',
  realejo: 'Seu Realejo', algodao: 'Dona Algodão-Doce', cartolao: 'Mágico Cartolão', trapezista: 'Trapezista Estrela', roda: 'Dona Roda-Gigante', domador: 'Domador Cometa',
  coelha: 'Dona Coelha Lunar', gancho: 'Seu Gancho', telescopio: 'Doutor Telescópio', cratera: 'Dona Cratera', luacheia: 'Prefeito Lua Cheia',
  ampulheta: 'Senhorita Ampulheta', apontador: 'Seu Apontador', catadoras: 'Irmãs Cata-Estrela', poeira: 'Capitão Poeira', envelope: 'Dom Envelope Negro',
  amanha: 'Carteiro do Amanhã', borracha: 'Madame Borracha',
  neblina: 'Dona Neblina', cachecol: 'Senhor Cachecol', granizo: 'Irmãos Granizo', zepelim: 'Comandante Zepelim',
  concha: 'Dona Concha', siri: 'Sargento Siri', baiacu: 'Capitão Baiacu', mare: 'Dona Maré Cheia',
  samambaia: 'Dona Samambaia', tucano: 'Capitão Tucano', cogumelos: 'Irmãos Cogumelo', jequitiba: 'Vovô Jequitibá',
  chaleira: 'Dona Chaleira', patinho: 'Seu Patinho Patinador', boneco: 'Cabo Boneco de Neve', treno: 'Os Gêmeos Trenó', peludao: 'Tio Peludão',
  camaleao: 'Seu Camaleão', cacto: 'Dona Cacto', miragem: 'Irmãs Miragem', duna: 'Dona Duna',
  avesso: 'Seu Guarda-Chuva do Avesso', ventania: 'Dona Ventania', gotas: 'Irmãs Gota', coral: 'O Coral dos Trovões', catatempo: 'Mestre Cata-Tempo',
  carvao: 'Seu Carvão', pimenta: 'Dona Pimenta', pomes: 'Irmãos Pedra-Pomes', fumaca: 'Capitão Fumaça', caldeira: 'Dona Caldeira',
};

const ABAS = ['Inimigos', 'Chefes', 'Equipe'] as const;
const POR_PAGINA = 6;

export class Arquivo extends Phaser.Scene {
  private aba = 0;
  private pagina = 0;

  constructor() {
    super('arquivo');
  }

  init(dados: { aba?: number; pagina?: number }) {
    this.aba = dados.aba ?? 0;
    this.pagina = dados.pagina ?? 0;
  }

  private cartoes(): Cartao[] {
    if (this.aba === 0)
      return (Object.keys(INIMIGOS) as TipoInimigo[]).map((tipo) => {
        const onde = FASES.filter((f) => f.ondas.some((o) => o.fila.includes(tipo)));
        return { textura: tipo, nome: INIMIGOS[tipo][0], texto: INIMIGOS[tipo][1], visto: onde.some((f) => concluida(f.id)), dica: `Aparece na ${rotulo(onde[0].id)}` };
      });
    if (this.aba === 1)
      return FASES.filter((f) => f.chefe && capituloAberto(capituloDe(f.ilha))).map((f) => ({
        textura: f.retrato, nome: CHEFES[f.chefe!], texto: `${f.elite ? 'Elite' : 'Chefão'} da ${ondeVencer(f.id)}`,
        visto: concluida(f.id), dica: `Vença a ${ondeVencer(f.id)}`,
      }));
    return [
      ...AVIOES.map((a, i) => ({ textura: a.textura, nome: a.nome, texto: a.arma, visto: aviaoLiberado(i), dica: comoLiberarAviao(i) })),
      ...PILOTOS.slice(1).map((p) => ({ textura: `piloto-${p.id}`, nome: p.nome, texto: p.texto, visto: pilotoLiberado(p.id), dica: comoLiberarPiloto(p.id) })),
      ...ITENS.slice(1).map((i) => ({ textura: `item-${i.id}`, nome: i.nome, texto: i.texto, visto: itemLiberado(i.id), dica: comoLiberarItem(i.id) })),
    ];
  }

  create() {
    criarTexturas(this);
    if (capituloAberto(2)) criarChefesDoCeu(this);
    if (capituloAberto(3)) {
      criarChefesDaCosta(this);
      criarChefesDaMata(this);
      criarChefesDaSerra(this);
      criarChefesDoDeserto(this);
      criarChefesDaTempestade(this);
      criarChefesDoVulcao(this);
    }
    const altura = enquadrar(this);
    const { topo, base } = margens(this);
    const meio = LARGURA / 2;
    const ir = (aba: number, pagina = 0) => this.scene.restart({ aba, pagina });
    const refazer = () => ir(this.aba, this.pagina);
    this.scale.once('resize', refazer);
    this.events.once('shutdown', () => this.scale.off('resize', refazer));
    this.add.image(0, 0, 'hangar').setOrigin(0).setDisplaySize(LARGURA, altura);

    const cartoes = this.cartoes();
    const vistos = cartoes.filter((c) => c.visto).length;
    this.add.rectangle(meio, 34 + topo, 320, 44, 0xb8432f).setStrokeStyle(4, 0x2b1d17);
    escrever(this, meio, 34 + topo, `Arquivo · ${vistos} de ${cartoes.length}`, 20, 'Rye', CORES.nuvem);
    ABAS.forEach((nome, i) => {
      const x = meio + (i - 1) * 122;
      const fundo = this.add.rectangle(x, 86 + topo, 114, 38, i === this.aba ? 0xffd85c : 0xfff6e0).setStrokeStyle(3, 0x2b1d17);
      escrever(this, x, 86 + topo, nome, 15, 'Rye');
      fundo.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        som.clique();
        ir(i);
      });
    });

    // três linhas de dois cartões, encolhendo se a tela for baixa
    const alto = 116 + topo;
    const linha = Math.min(160, (altura - alto - base - 140) / 3);
    cartoes.slice(this.pagina * POR_PAGINA, (this.pagina + 1) * POR_PAGINA).forEach((c, i) => {
      const x = meio + (i % 2 ? 92 : -92);
      const y = alto + linha / 2 + Math.floor(i / 2) * linha;
      this.add.rectangle(x, y, 176, linha - 10, 0xfff6e0).setStrokeStyle(4, 0x2b1d17);
      const img = this.add.image(x, y - linha * 0.17, c.textura);
      const folga = 2 * folgaDe(c.textura) * RESOLUCAO;
      img.setScale(Math.min((linha * 0.46) / (img.height - folga), 120 / (img.width - folga)));
      if (!c.visto) img.setTint(0x2b1d17).setTintMode(Phaser.TintModes.FILL).setAlpha(0.6);
      escrever(this, x, y + linha * 0.17, c.visto ? c.nome : '???', 13, 'Rye');
      escrever(this, x, y + linha * 0.32, c.visto ? c.texto : c.dica, 10.5).setWordWrapWidth(166);
    });

    const paginas = Math.ceil(cartoes.length / POR_PAGINA);
    const y = altura - 52 - base;
    botao(this, meio, y, 'Voltar', () => transicao(() => this.scene.start('menu')), false, 170);
    if (paginas > 1) {
      botao(this, 56, y, '‹', () => ir(this.aba, (this.pagina + paginas - 1) % paginas), false, 70);
      botao(this, LARGURA - 56, y, '›', () => ir(this.aba, (this.pagina + 1) % paginas), false, 70);
    }
  }
}
