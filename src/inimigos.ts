import * as Phaser from 'phaser';
import { LARGURA, RESOLUCAO, INIMIGOS, CORES, type TipoInimigo, type Perfil } from './config';
import { som } from './som';

export type Alvo = { x: number; y: number; vx: number };

/** O que um inimigo precisa da fase para agir. */
export type Mundo = {
  altura: number;
  /** 1 no começo da fase; sobe conforme os aviões ganham reforços (os inimigos comuns atiram e perseguem mais) */
  furia: number;
  /** o avião mais perto de quem pergunta */
  alvo(x: number, y: number): Alvo;
  /** todos os aviões no ar */
  alvos(): Alvo[];
  /** `dura`: segundos até o tiro sumir sozinho. */
  atirar(x: number, y: number, angulo: number, textura?: string, velocidade?: number, dura?: number): void;
};

/** Aumentado pelos chefões: notas, reforços e vento. */
export type MundoDoChefe = Mundo & {
  nota(x: number, y: number, angulo: number): void;
  chamar(tipo: TipoInimigo, quantos: number): void;
  ventar(velocidade: number, dt: number): void;
};

/** deserto: quanto o escorpião recua antes de atirar, e quanto dura a volta do urubu */
export const RECUO = 22;
export const VOLTINHA = 0.75;

export class Inimigo {
  readonly img: Phaser.GameObjects.Image;
  private readonly exclamacao: Phaser.GameObjects.Text;
  vida: number;
  private readonly vidaCheia: number;
  private idade = Math.random() * 6;
  private baseX: number;
  private paradaY = 100 + Math.random() * 170;
  private recarga: number;
  private mergulho: Phaser.Math.Vector2 | null = null;
  private piscar = 0;
  private giro = 0;
  private readonly cena: Phaser.Scene;
  /** praia: a gaivota faz curva no mergulho e o caranguejo entra de lado */
  private curva = 0;
  private lado = 0;
  /** praia: a bolha da água-viva, que sobe antes de abrir a roda de tiros */
  private bolha: { img: Phaser.GameObjects.Image; t: number } | null = null;
  /** serra: para que lado o pinguim escorrega */
  private escorrega = 0;
  /** serra e deserto: a segunda metade de um golpe em dois tempos */
  private segundo: { t: number; fazer: (mundo: Mundo) => void } | null = null;
  /** deserto: a volta que o urubu dá antes de mergulhar */
  private voltinha: { t: number; x: number; y: number; lado: number } | null = null;
  /** mata: a pinha quica uma vez no fim do mergulho */
  private quicou = false;
  /** segundos preso num cipó da Semente trepadeira: não anda nem atira */
  preso = 0;
  /** dano que ainda vai queimar (recheio de fogo da Tapioca) */
  private brasa = 0;
  private porSegundo = 0;
  /** tempestade: um dos dois pingos que sobram do Gotão (para que lado ele deriva; 0 = não é pingo) */
  private deriva = 0;
  /** saiu pelo pé da tela: some sem valer ponto */
  fora = false;
  /** gelo (Sopro gelado e o recheio do vulcão): quanto falta, e a que velocidade ele vive */
  private gelado = 0;
  private ritmoNoGelo = 1;
  private azulado = false;
  /** vulcão: tempo até a Brasinha largar outra brasa, e se a Pedra quente já soltou as lascas */
  private rastro = 0;
  private lascou = false;

  /** `pele`: final do nome da textura, para os mesmos inimigos com outra cara ('-c2' no capítulo 2). */
  constructor(cena: Phaser.Scene, readonly tipo: TipoInimigo, private readonly perfil: Perfil, onda: number, couraca = 1, private readonly pele = '') {
    this.baseX = 70 + Math.random() * (LARGURA - 140);
    // cada onda vem um pouco mais resistente, e a couraça acompanha a força do avião
    this.vida = this.vidaCheia = Math.round(INIMIGOS[tipo].vida * perfil.vidaInimigo * (1 + onda * 0.18) * couraca);
    this.recarga = this.recargaCheia() + Math.random();
    this.cena = cena;
    if (pele === '-c3' && tipo === 'carimbao') {
      this.lado = Math.random() < 0.5 ? 1 : -1;
      this.baseX = this.lado > 0 ? 34 : LARGURA - 34;
    }
    this.img = cena.add.image(this.baseX, -50, tipo + pele).setScale(1 / RESOLUCAO).setDepth(1);
    this.exclamacao = cena.add
      .text(0, 0, '!', { fontFamily: 'Rye', fontSize: '30px', color: CORES.perigo, stroke: CORES.tinta, strokeThickness: 4 })
      .setResolution(RESOLUCAO)
      .setOrigin(0.5)
      .setDepth(4)
      .setVisible(false);
  }

  /** Machucado, nos modos com "raiva": fica vermelho, mais rápido e atira mais. */
  private get raivoso() {
    return this.perfil.raiva && this.vida <= this.vidaCheia / 2;
  }

  /** Deixa este inimigo `quanto` mais lento (0,5 = metade) por alguns segundos. */
  gelar(segundos: number, quanto: number) {
    const ritmo = 1 - quanto;
    this.ritmoNoGelo = this.gelado > 0 ? Math.min(this.ritmoNoGelo, ritmo) : ritmo;
    this.gelado = Math.max(this.gelado, segundos);
  }

  /** Este vira dois pingos ao morrer. */
  get divide() {
    return this.pele === '-c3e' && this.tipo === 'traca' && !this.deriva;
  }

  get pingo() {
    return this.deriva !== 0;
  }

  /** Transforma este num pingo que cai devagar, abrindo para um lado. Não atira. */
  comoPingo(x: number, y: number, lado: number) {
    this.deriva = lado;
    this.vida = 1;
    this.img.setTexture('gotinha-c3e').setPosition(x + lado * 14, y);
  }

  private cair(dt: number, altura: number) {
    const img = this.img;
    if (img.x < 24 || img.x > LARGURA - 24) this.deriva = -this.deriva;
    img.x = Phaser.Math.Clamp(img.x + this.deriva * 46 * dt, 23, LARGURA - 23);
    img.y += 95 * dt;
    img.setRotation(-this.deriva * 0.25);
    this.fora = img.y > altura + 30;
  }

  private recargaCheia() {
    const nuvem = this.tipo === 'nuvenzinha' ? this.perfil.cadenciaNuvem : 1;
    // o que se calibra por área: a roda (água-viva, cogumelo, cacto), o floco e a bola de neve da serra, o escorpião
    // e os três da tempestade
    const calibrado = this.tipo === 'catavento' || (this.pele === '-c3c' && this.tipo !== 'corvo') || (this.pele === '-c3d' && this.tipo === 'abelha') || this.pele === '-c3e' || this.pele === '-c3f';
    const roda = calibrado ? (this.perfil.roda?.espera ?? 1) : 1;
    const base = INIMIGOS[this.tipo].recarga * this.perfil.cadencia * nuvem * roda * (this.raivoso ? 0.7 : 1);
    return Math.max(this.perfil.aviso + 0.25, base); // sempre sobra tempo para o aviso
  }

  get raio() {
    return this.deriva ? 14 : INIMIGOS[this.tipo].raio;
  }

  /** Arrastado por um buraco negro. */
  puxar(x: number, y: number, passo: number) {
    const d = Math.hypot(x - this.img.x, y - this.img.y) || 1;
    const anda = Math.min(passo, d);
    this.baseX += ((x - this.img.x) / d) * anda;
    this.img.x += ((x - this.img.x) / d) * anda;
    this.img.y += ((y - this.img.y) / d) * anda;
    this.paradaY = Math.max(60, this.img.y);
  }

  ferir(dano: number) {
    this.vida -= dano;
    this.piscar = 0.08;
  }

  /** Queima aos poucos, em um segundo. */
  queimar(dano: number) {
    this.brasa += dano;
    this.porSegundo = this.brasa;
  }

  /** Empurrado para cima (o recheio de brisa da Tapioca); depois ele volta a descer. */
  empurrar(quanto: number) {
    this.img.y = Math.max(20, this.img.y - quanto);
  }

  /** Marimbondos chegam em dupla: este voa ao lado do outro. */
  acompanhar(outro: Inimigo) {
    this.baseX = outro.baseX + (outro.baseX > LARGURA / 2 ? -58 : 58);
    this.paradaY = outro.paradaY;
    this.idade = outro.idade;
    this.img.x = this.baseX;
  }

  atualizar(dt: number, mundo: Mundo) {
    const img = this.img;
    if (this.brasa > 0) {
      const queima = Math.min(this.brasa, this.porSegundo * dt);
      this.brasa -= queima;
      this.vida -= queima;
    }
    // no gelo o relógio dele inteiro anda devagar: voo, mira e recarga
    if (this.gelado > 0) {
      this.gelado -= dt;
      dt *= this.ritmoNoGelo;
    }
    if (this.gelado > 0 || this.preso > 0) {
      img.setTint(0xbfe8ff);
      this.azulado = true;
    } else if (this.azulado) {
      img.clearTint();
      this.azulado = false;
    }
    if (this.preso > 0) {
      this.preso -= dt;
      this.piscar -= dt;
      img.setAlpha(this.piscar > 0 ? 0.55 : 1);
      this.exclamacao.setVisible(false);
      return;
    }
    this.idade += this.raivoso ? dt * 1.35 : dt;
    this.piscar -= dt;
    if (this.raivoso && !this.azulado) img.setTint(0xffa090);
    img.setAlpha(this.piscar > 0 ? 0.55 : 1);
    if (this.deriva) return this.cair(dt, mundo.altura);

    if (this.bolha) this.subirBolha(dt, mundo);
    if (this.segundo && (this.segundo.t -= dt) <= 0) {
      const { fazer } = this.segundo;
      this.segundo = null;
      fazer(mundo);
    }
    if (this.voltinha) return this.darVolta(dt, mundo);
    if (this.mergulho) {
      if (this.curva) {
        const gira = Math.sign(this.curva) * Math.min(Math.abs(this.curva), 1.5 * dt);
        this.mergulho.rotate(gira);
        this.curva -= gira;
      }
      img.x += this.mergulho.x * dt;
      img.y += this.mergulho.y * dt;
      // vulcão: perto do fim da queda, a Pedra quente solta duas lascas para os lados
      if (this.tipo === 'carimbao' && this.pele === '-c3f' && !this.lascou && img.y > mundo.altura - 190) {
        this.lascou = true;
        for (const lado of [-1, 1]) mundo.atirar(img.x, img.y, -Math.PI / 2 + lado * 1.25, 'lasca-c3f', this.perfil.roda?.vel ?? 120);
      }
      // serra: depois de descer, o pinguim escorrega para o lado
      if (this.escorrega && img.y > mundo.altura - 170) {
        this.mergulho.set(this.escorrega * this.perfil.mergulho * 0.8, Math.max(0, this.mergulho.y - 700 * dt));
      }
      if (this.tipo === 'carimbao' && this.pele === '-c3b') {
        img.rotation += 9 * dt;
        if (!this.quicou && this.mergulho.y > 0 && img.y > mundo.altura - 110) {
          this.quicou = true;
          this.mergulho.set(img.x < LARGURA / 2 ? 90 : -90, -this.mergulho.y * 0.62);
        }
      }
      // errou o mergulho: volta por cima
      if (img.y > mundo.altura + 60 || img.x < -60 || img.x > LARGURA + 60 || (img.y < -70 && this.mergulho.y < 0)) {
        if (this.quicou) this.baseX = Phaser.Math.Clamp(img.x, 40, LARGURA - 40);
        this.quicou = false;
        img.setRotation(0);
        this.mergulho = null;
        this.lascou = false;
        this.escorrega = 0;
        img.y = -50;
        this.recarga = this.recargaCheia();
      }
      return;
    }

    const descida = this.tipo === 'corvo' || this.tipo === 'abelha' || this.tipo === 'traca' ? 120 : 90;
    img.y += Math.min(descida * dt, Math.max(0, this.paradaY - img.y));
    const [vai, largura] = { nuvenzinha: [1.4, 40], corvo: [3, 80], guardachuva: [1.4, 40], abelha: [4.2, 62], catavento: [0.9, 55], selo: [2.1, 110], carimbao: [0, 0], lanterna: [0.8, 46], traca: [5.2, 92] }[this.tipo];
    // persegue o avião mais perto, devagar
    const alvo = mundo.alvo(img.x, img.y);
    // o carimbo corre para cima do avião e, quando vai bater, para: é a hora de sair de baixo
    const carimbo = this.tipo === 'carimbao';
    const preparando = carimbo && this.recarga <= this.perfil.aviso;
    const passo = (carimbo ? (preparando ? 0 : 90 + this.perfil.persegue * 2) : this.perfil.persegue * (this.tipo === 'abelha' ? 1.6 : 1)) * mundo.furia * dt;
    this.baseX += Phaser.Math.Clamp(alvo.x - this.baseX, -passo, passo);
    img.x = Phaser.Math.Clamp(this.baseX + Math.sin(this.idade * vai) * largura, 30, LARGURA - 30);
    if (preparando) img.x += Math.sin(this.idade * 60) * 3;
    // a abelha voa em oitos; o escorpião quase não balança e recua antes de atirar
    if (this.tipo === 'abelha' && img.y >= this.paradaY - 30) {
      if (this.pele !== '-c3d') img.y = this.paradaY + Math.sin(this.idade * 8.4) * 16;
      else img.y = this.paradaY + Math.sin(this.idade * 8.4) * 4 - Phaser.Math.Clamp(1 - this.recarga / this.perfil.aviso, 0, 1) * RECUO;
    }

    const chegou = this.tipo === 'abelha' ? img.y >= this.paradaY - 30 : img.y >= this.paradaY - 1;
    // a fúria só encurta a espera: o aviso antes do golpe dura sempre o mesmo
    if (chegou) this.recarga -= dt * (this.recarga > this.perfil.aviso ? mundo.furia : 1);
    // ataque forte sempre avisa antes
    // a nuvem de raio também avisa, piscando
    const nuvemDeRaio = this.tipo === 'nuvenzinha' && this.pele === '-c3e';
    const avisando = (this.tipo !== 'nuvenzinha' || nuvemDeRaio) && chegou && this.recarga <= this.perfil.aviso;
    if (nuvemDeRaio && avisando && Math.floor(this.idade * 12) % 2) img.setAlpha(0.45);
    if (this.tipo === 'corvo' || this.tipo === 'abelha' || this.tipo === 'selo' || this.tipo === 'traca') {
      const bate = Math.floor(this.idade * (this.tipo === 'corvo' ? 7 : this.tipo === 'selo' ? 10 : this.tipo === 'traca' ? 16 : 22)) % 2;
      img.setTexture((bate ? `${this.tipo}2` : this.tipo) + this.pele);
    }
    // vulcão: a Brasinha larga brasas que descem devagar e somem
    if (this.tipo === 'abelha' && this.pele === '-c3f' && img.y > 30 && (this.rastro -= dt) <= 0) {
      this.rastro = 0.5 + this.perfil.aviso * 0.5;
      mundo.atirar(img.x, img.y - 4, Math.PI / 2, 'rastro-c3f', 30, 1.3);
    }
    if (this.tipo === 'catavento' && !this.pele.startsWith('-c3')) img.setRotation((this.giro += dt * (avisando ? 14 : 2.5)));
    if (avisando && !this.exclamacao.visible) som.aviso();
    this.exclamacao.setVisible(avisando).setPosition(img.x, img.y - 52);
    const pulso = avisando ? 1.18 : 1 + Math.sin(this.idade * 6) * 0.05;
    img.setScale(pulso / RESOLUCAO, (2 - pulso) / RESOLUCAO);

    if (this.recarga > 0) return;
    const mira = Math.atan2(alvo.y - img.y, alvo.x + alvo.vx * this.perfil.antecipa - img.x);
    if (this.tipo === 'corvo' && this.pele === '-c3d') {
      // dá a volta para o lado de fora e só então mergulha
      this.voltinha = { t: 0, x: img.x, y: img.y, lado: alvo.x < img.x ? 1 : -1 };
      return;
    } else if (this.tipo === 'corvo') {
      this.mergulho = new Phaser.Math.Vector2(Math.cos(mira), Math.sin(mira)).scale(this.perfil.mergulho);
      if (this.pele === '-c3') {
        // abre para um lado e fecha a curva em cima de quem mirou
        this.curva = (Math.random() < 0.5 ? 1 : -1) * 0.55;
        this.mergulho.rotate(-this.curva);
      }
      if (this.pele === '-c3c') this.escorrega = alvo.x < img.x ? -1 : 1;
      this.exclamacao.setVisible(false);
    } else if (this.tipo === 'nuvenzinha' && this.pele === '-c3e') {
      // a faísca é bem mais rápida que a gota comum
      mundo.atirar(img.x, img.y + 14, mira, 'faisca-c3', 238);
    } else if (this.tipo === 'guardachuva' && this.pele === '-c3e') {
      // um no avião e o resto saindo pelas duas bordas do guarda-chuva virado
      const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda;
      const velocidade = this.perfil.roda?.vel ?? 170;
      mundo.atirar(img.x, img.y + 14, mira, 'pingo-c3e', velocidade);
      for (let i = 0; i < quantos - 1; i++) {
        const lado = i % 2 ? 1 : -1;
        mundo.atirar(img.x + lado * 28, img.y, Math.PI / 2 - lado * (0.7 + 0.34 * Math.floor(i / 2)), 'pingo-c3e', velocidade);
      }
    } else if (this.tipo === 'traca' && this.pele === '-c3e') {
      for (const lado of [-1, 1]) mundo.atirar(img.x, img.y + 10, mira + lado * 0.14, 'pingo-c3e', (this.perfil.roda?.vel ?? 170) + 15);
    } else if (carimbo) {
      this.mergulho = new Phaser.Math.Vector2(0, this.perfil.mergulho * 1.25);
      this.exclamacao.setVisible(false);
    } else if (this.tipo === 'selo' && this.pele === '-c3c') {
      // pingos gelados caindo em zigue-zague
      const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda - 1;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x + (i - (quantos - 1) / 2) * 30, img.y + 20, Math.PI / 2 + (i % 2 ? 0.2 : -0.2), 'pingo-c3', this.perfil.roda?.vel ?? 150);
    } else if (this.tipo === 'guardachuva' && this.pele === '-c3c') {
      // o leque em dois tempos: primeiro a metade de um lado a lado, depois os vãos
      const quantos = this.perfil.tirosGuarda;
      const primeiro = Math.ceil(quantos / 2);
      for (let i = 0; i < primeiro; i++) mundo.atirar(img.x, img.y + 14, mira + (i - (primeiro - 1) / 2) * 0.66, 'neve-c3', 150);
      const resto = quantos - primeiro;
      this.segundo = {
        t: 0.35,
        fazer: (m) => {
          for (let i = 0; i < resto; i++) m.atirar(img.x, img.y + 14, mira + (i - (resto - 1) / 2) * 0.33, 'neve-c3', 150);
        },
      };
    } else if (this.tipo === 'selo') {
      // gotas de cola caindo em fila, lentas
      const quantos = this.perfil.tirosGuarda - 1;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x + (i - (quantos - 1) / 2) * 34, img.y + 20, Math.PI / 2, 'cola', 150);
    } else if (this.tipo === 'lanterna' && this.pele === '-c3f') {
      // o Vulcãozinho solta a roda de baixo para cima: primeiro a metade de baixo, depois a de cima
      const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda + 3;
      const velocidade = this.perfil.roda?.vel ?? 105;
      const giro = this.idade % 0.5;
      const metade = (m: Mundo, baixo: boolean) => {
        for (let i = 0; i < quantos; i++) {
          const angulo = giro + (i * Math.PI * 2) / quantos;
          if (Math.sin(angulo) >= 0 === baixo) m.atirar(img.x, img.y - 14, angulo, 'magma-c3f', velocidade);
        }
      };
      metade(mundo, true);
      this.segundo = { t: 0.4, fazer: (m) => metade(m, false) };
    } else if (this.tipo === 'abelha' && this.pele === '-c3f') {
      mundo.atirar(img.x, img.y + 14, mira, 'brasa-c3f', 205);
    } else if (this.tipo === 'lanterna') {
      // estoura em roda, girando um pouco a cada vez
      const quantos = this.perfil.tirosGuarda + 3;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y, this.idade + (i * Math.PI * 2) / quantos, 'faisca-brasa', 105);
    } else if (this.tipo === 'traca') {
      // duas pitadas de pó, abertas em volta do avião
      for (const lado of [-1, 1]) mundo.atirar(img.x, img.y + 10, mira + lado * 0.14, 'po', 185);
    } else if (this.tipo === 'catavento' && this.pele === '-c3') {
      this.bolha?.img.destroy();
      this.bolha = { img: this.cena.add.image(img.x, img.y + 34, 'bolha-c3').setScale(1 / RESOLUCAO).setDepth(3), t: 0.8 };
    } else if (this.tipo === 'catavento' && this.pele === '-c3b') {
      // o cogumelo solta a mesma roda, em esporos bem lentos
      const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda * 2;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y, mira + (i * Math.PI * 2) / quantos, 'esporo-c3', this.perfil.roda?.vel ?? 92);
    } else if (this.tipo === 'catavento' && this.pele === '-c3d') {
      // o cacto solta a roda em duas metades: os de casa par e, um instante depois, os do meio
      const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda * 2;
      const velocidade = this.perfil.roda?.vel ?? 130;
      const metade = (m: Mundo, inicio: number) => {
        for (let i = inicio; i < quantos; i += 2) m.atirar(img.x, img.y, mira + (i * Math.PI * 2) / quantos, 'farpa-c3', velocidade);
      };
      metade(mundo, 0);
      this.segundo = { t: 0.45, fazer: (m) => metade(m, 1) };
    } else if (this.tipo === 'catavento') {
      // roda de grãos: mira um no avião e espalha o resto em volta
      const quantos = this.perfil.tirosGuarda * 2;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y, mira + (i * Math.PI * 2) / quantos, 'grao', 130);
    } else if (this.tipo === 'abelha' && this.pele === '-c3d') {
      // o escorpião solta um leque fechado de ferrões
      const quantos = this.perfil.roda?.leque ?? 1;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y + 14, mira + (i - (quantos - 1) / 2) * 0.2, 'agulha-c3', (this.perfil.roda?.vel ?? 120) * 1.4);
    } else if (this.tipo === 'abelha') {
      mundo.atirar(img.x, img.y + 14, mira, 'grao', 240);
    } else {
      const quantos = this.tipo === 'guardachuva' ? this.perfil.tirosGuarda : 1;
      for (let i = 0; i < quantos; i++) mundo.atirar(img.x, img.y + 14, mira + (i - (quantos - 1) / 2) * 0.33);
    }
    this.recarga = this.recargaCheia();
  }

  private darVolta(dt: number, mundo: Mundo) {
    const v = this.voltinha!;
    const img = this.img;
    const f = Math.min(1, (v.t += dt) / VOLTINHA);
    img.x = v.x + v.lado * Math.sin(f * Math.PI * 2) * 40;
    img.y = v.y - (1 - Math.cos(f * Math.PI * 2)) * 30;
    img.setTexture((Math.floor(this.idade * 9) % 2 ? 'corvo2' : 'corvo') + this.pele);
    this.exclamacao.setPosition(img.x, img.y - 52);
    if (f < 1) return;
    this.voltinha = null;
    this.exclamacao.setVisible(false);
    const alvo = mundo.alvo(img.x, img.y);
    const mira = Math.atan2(alvo.y - img.y, alvo.x + alvo.vx * this.perfil.antecipa - img.x);
    this.mergulho = new Phaser.Math.Vector2(Math.cos(mira), Math.sin(mira)).scale(this.perfil.mergulho);
  }

  private subirBolha(dt: number, mundo: Mundo) {
    const b = this.bolha!;
    b.img.y -= 45 * dt;
    b.t -= dt;
    b.img.setScale((1 + 0.12 * Math.sin(b.t * 30)) / RESOLUCAO);
    if (b.t > 0) return;
    const { x, y } = b.img;
    const alvo = mundo.alvo(x, y);
    const mira = Math.atan2(alvo.y - y, alvo.x - x);
    const quantos = this.perfil.roda?.tiros ?? this.perfil.tirosGuarda * 2;
    for (let i = 0; i < quantos; i++) mundo.atirar(x, y, mira + (i * Math.PI * 2) / quantos, 'grao', this.perfil.roda?.vel ?? 130);
    b.img.destroy();
    this.bolha = null;
  }

  destruir() {
    this.bolha?.img.destroy();
    this.img.destroy();
    this.exclamacao.destroy();
  }
}
