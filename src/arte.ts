/**
 * Desenhos originais feitos em código, em estilo de desenho animado antigo:
 * contorno grosso, volume pintado, olhos "de fatia" e braços de borracha.
 * Cada um vira uma textura do Phaser.
 */
import { ROUPAS, texturaDaRoupa, type Enfeite } from './roupas';
import { criarPremiosDoCeu } from './capitulo2/arte-premios';
import { criarPremiosDaCosta } from './capitulo3/arte-premios';
import { criarPremiosDaMata } from './capitulo3/arte-premios-2';
import { criarPremiosDaSerra } from './capitulo3/arte-premios-3';
import { criarPremiosDoDeserto } from './capitulo3/arte-premios-4';
import { criarPremiosDaTempestade } from './capitulo3/arte-premios-5';
import { criarPremiosDoVulcao } from './capitulo3/arte-premios-6';
import type * as Phaser from 'phaser';
import { CORES, RESOLUCAO } from './config';
import { criarInimigosDaCaixa } from './arte-caixa';
import { criarChefesDoCorreio } from './arte-chefes';
import { criarElites } from './arte-elites';
import { criarNovas } from './arte-novas';
import { criarEquipe } from './arte-equipe';
import { criarMapas } from './mapa-arte';

type G = CanvasRenderingContext2D;

/** Pose usada ao desenhar os quadros dos chefes: olhos (0 abertos, 1 piscando, 2 doendo) e mãos. */
const pose = { olhos: 0, gesto: 0 };
const CHEFES = /^(maestro|barao|gaveta|balao|rainha|baleia|rojao|extravio|zepelim|elite-)/;
const receitas = new Map<string, { w: number; h: number; desenhar: (g: G) => void }>();

/**
 * Desenhos que passavam da beirada da própria textura (chapéu, chaves, sombra) ganham esta folga
 * igual dos quatro lados: o centro não muda de lugar e nada sai cortado em linha reta.
 */
const FOLGA: Record<string, number> = {
  balao: 6, 'balao-bravo': 6, barao: 6, 'barao-bravo': 6, 'elite-algodao': 6, 'elite-amanha': 2,
  'elite-ampulheta': 5, 'elite-apontador': 5, 'elite-baronesa': 4, 'elite-baronesa2': 4, 'elite-borracha': 4,
  'elite-borracha2': 4, 'elite-brasa': 9, 'elite-bussola': 2, 'elite-cachecol': 8, 'elite-cadeado': 4,
  'elite-cartolao': 9, 'elite-catadoras': 6, 'elite-chaveiro': 26, 'elite-coelha': 6, 'elite-cratera': 8,
  'elite-domador': 6, 'elite-domador2': 6, 'elite-engrenagem': 7, 'elite-envelope': 5, 'elite-envelope2': 6,
  'elite-espantalho': 5, 'elite-foca': 3, 'elite-granizo': 3, 'elite-lamparina': 4, 'elite-luacheia': 4,
  'elite-luacheia2': 4, 'elite-neblina': 2, 'elite-nevasca': 6, 'elite-poeira': 4, 'elite-ponteiro': 3,
  'elite-prisma': 8, 'elite-rabiola': 2, 'elite-realejo': 8, 'elite-roda': 2, 'elite-sapo': 2,
  'elite-tesoura2': 3, 'elite-tinteiro': 2, 'elite-trapezista': 5, 'elite-zabumba': 5, 'elite-zumbidela': 3,
  'elite-zumbidela2': 7, extravio: 4, 'extravio-bravo': 4, gaveta: 5, 'gaveta-brava': 5, 'maestro-0': 4,
  'maestro-1': 4, 'maestro-bravo': 4, 'rainha-2': 7, rojao: 3, 'rojao-bravo': 3, zepelim: 8,
  'zepelim-bravo': 8,
};
export const folgaDe = (nome: string) => FOLGA[nome.split('~')[0]] ?? 0;

/** Cria, só quando precisa, um quadro de animação: "balao~p" pisca, "~a" dói, "~1" e "~2" mexem as mãos. */
export function garantirQuadro(cena: Phaser.Scene, chave: string) {
  if (cena.textures.exists(chave)) return;
  const [base, q] = chave.split('~');
  const r = receitas.get(base);
  if (!r) return;
  pose.olhos = q === 'p' ? 1 : q === 'a' ? 2 : 0;
  pose.gesto = q === '1' ? -1 : q === '2' ? 1 : 0;
  textura(cena, chave, r.w, r.h, r.desenhar);
  pose.olhos = pose.gesto = 0;
}

/** Todos os desenhos que o chefe de uma fase pode usar (nem todos existem). */
function desenhosDoChefe(chefe: string) {
  const exatas = chefe === 'maestro' ? ['maestro-0', 'maestro-1', 'maestro-bravo'] : [chefe, `${chefe}-brava`, `${chefe}-bravo`, `${chefe}-2`, `elite-${chefe}`, `elite-${chefe}2`];
  if (chefe === 'tesoura') exatas.push('elite-tesoura2');
  if (chefe === 'zumbidela') exatas.push('elite-zumbidela');
  if (chefe === 'mariposa') exatas.push('elite-mariposa2');
  return exatas.filter((base) => receitas.has(base));
}

const QUADROS = ['p', 'a', '1', '2'];

/** Desenha de uma vez todos os quadros do chefe da fase, para não engasgar no meio da luta. */
export function prepararChefe(cena: Phaser.Scene, chefe: string | null) {
  if (!chefe) return;
  for (const base of desenhosDoChefe(chefe)) for (const q of QUADROS) garantirQuadro(cena, `${base}~${q}`);
}

/** Nenhum ponto pintado numa amostra da tela. */
function emBranco(tela: Phaser.Textures.CanvasTexture) {
  const { width, height } = tela.canvas;
  if (width < 2 || height < 2) return true;
  const pontos = tela.context.getImageData(0, 0, width, height).data;
  for (let i = 3; i < pontos.length; i += 4 * 61) if (pontos[i]) return false;
  return true;
}

/**
 * Refaz os desenhos do chefe que estiverem em branco e reenvia todos para a tela:
 * um celular mostrou a Rainha Corvo invisível (só a aura e o "!" apareciam).
 */
export function conferirChefe(cena: Phaser.Scene, chefe: string | null) {
  if (!chefe) return;
  for (const base of desenhosDoChefe(chefe)) {
    const r = receitas.get(base)!;
    for (const q of ['', ...QUADROS]) {
      const chave = q ? `${base}~${q}` : base;
      if (!cena.textures.exists(chave)) continue;
      const tela = cena.textures.get(chave) as Phaser.Textures.CanvasTexture;
      if (emBranco(tela)) {
        // mudar o tamanho limpa a tela e zera o pincel
        tela.canvas.width = (r.w + 2 * folgaDe(base)) * RESOLUCAO;
        tela.canvas.height = (r.h + 2 * folgaDe(base)) * RESOLUCAO;
        pose.olhos = q === 'p' ? 1 : q === 'a' ? 2 : 0;
        pose.gesto = q === '1' ? -1 : q === '2' ? 1 : 0;
        pintar(tela, chave, r.w, r.h, r.desenhar);
        pose.olhos = pose.gesto = 0;
      } else tela.refresh();
    }
  }
}

/** Contorno grosso de adesivo, sombra solta e luz de cima: os chefes saltam do fundo. */
function acabamento(tela: Phaser.Textures.CanvasTexture) {
  const g = tela.context;
  const { width, height } = tela.canvas;
  const molde = document.createElement('canvas');
  molde.width = width;
  molde.height = height;
  const m = molde.getContext('2d')!;
  m.drawImage(tela.canvas, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = CORES.tinta;
  m.fillRect(0, 0, width, height);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const luz = g.createLinearGradient(0, 0, 0, height);
  luz.addColorStop(0.1, 'rgba(255,245,210,.22)');
  luz.addColorStop(0.5, 'rgba(255,245,210,0)');
  luz.addColorStop(1, 'rgba(40,10,60,.3)');
  g.fillStyle = luz;
  g.fillRect(0, 0, width, height);
  g.globalCompositeOperation = 'destination-over';
  for (let i = 0; i < 8; i++) g.drawImage(molde, Math.cos((i * Math.PI) / 4) * 5, Math.sin((i * Math.PI) / 4) * 5);
  g.globalAlpha = 0.28;
  g.drawImage(molde, 6, 14);
  g.restore();
}

export function textura(cena: Phaser.Scene, nome: string, w: number, h: number, desenhar: (g: G) => void) {
  const folga = 2 * folgaDe(nome);
  pintar(cena.textures.createCanvas(nome, (w + folga) * RESOLUCAO, (h + folga) * RESOLUCAO)!, nome, w, h, desenhar);
}

function pintar(tela: Phaser.Textures.CanvasTexture, nome: string, w: number, h: number, desenhar: (g: G) => void) {
  const g = tela.context;
  g.scale(RESOLUCAO, RESOLUCAO);
  g.lineWidth = 3.5;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = CORES.tinta;
  g.translate(folgaDe(nome), folgaDe(nome));
  desenhar(g);
  if (CHEFES.test(nome)) {
    receitas.set(nome.split('~')[0], receitas.get(nome.split('~')[0]) ?? { w, h, desenhar });
    acabamento(tela);
  }
  tela.refresh();
}

/** Sorteio sempre igual, para a pintura não mudar a cada abertura. */
export function sorteio(semente: number) {
  return () => (semente = (semente * 16807) % 2147483647) / 2147483647;
}

/** Forma pintada: cor, sombra embaixo, luz em cima e contorno grosso. */
export function forma(g: G, cor: string, desenhar: () => void, raio = 40, x = 0, y = 0) {
  g.beginPath();
  desenhar();
  g.fillStyle = cor;
  g.fill();
  g.save();
  g.clip();
  const sombra = g.createRadialGradient(x - raio * 0.35, y - raio * 0.45, raio * 0.2, x, y, raio * 1.35);
  sombra.addColorStop(0, 'rgba(255,255,240,.38)');
  sombra.addColorStop(0.45, 'rgba(255,255,240,0)');
  sombra.addColorStop(1, 'rgba(30,14,30,.45)');
  g.fillStyle = sombra;
  g.fillRect(x - raio * 3, y - raio * 3, raio * 6, raio * 6);
  g.restore();
  g.stroke();
}

export function elipse(g: G, x: number, y: number, rx: number, ry: number, cor: string, contorno = true) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = cor;
  g.fill();
  if (contorno) g.stroke();
}

export function bola(g: G, x: number, y: number, rx: number, ry: number, cor: string) {
  forma(g, cor, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), Math.max(rx, ry), x, y);
}

/** Olho "de fatia": pupila grande com um recorte branco. */
export function olho(g: G, x: number, y: number, rx: number, ry: number) {
  elipse(g, x, y, rx, ry, '#FFFDF4');
  if (pose.olhos) {
    const lado = x < 0 ? 1 : -1;
    traco(g, Math.max(2.5, rx * 0.3), () => {
      if (pose.olhos === 1) g.arc(x, y - ry * 0.35, rx * 0.85, 0.35, Math.PI - 0.35);
      else {
        g.moveTo(x - lado * rx * 0.6, y - ry * 0.45);
        g.lineTo(x + lado * rx * 0.55, y);
        g.lineTo(x - lado * rx * 0.6, y + ry * 0.45);
      }
    });
    return;
  }
  const px = x + rx * 0.1;
  const py = y + ry * 0.22;
  elipse(g, px, py, rx * 0.55, ry * 0.62, CORES.tinta, false);
  g.beginPath();
  g.moveTo(px, py);
  g.arc(px, py, rx * 0.62, -1.25, -0.45);
  g.fillStyle = '#FFFDF4';
  g.fill();
}

export function traco(g: G, largura: number, desenhar: () => void) {
  g.save();
  g.lineWidth = largura;
  g.beginPath();
  desenhar();
  g.stroke();
  g.restore();
}

/** Braço de borracha: uma curva grossa com contorno. */
export function braco(g: G, cor: string, pontos: [number, number, number, number, number, number], grossura = 8) {
  const [x0, y0, cx, cy, x1, y1] = pontos;
  g.save();
  for (const [largura, tom] of [[grossura + 6, CORES.tinta], [grossura, cor]] as const) {
    g.lineWidth = largura;
    g.strokeStyle = tom;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy, x1, y1);
    g.stroke();
  }
  g.restore();
}

export function luva(g: G, x: number, y: number, r: number, lado: number) {
  y += pose.gesto * 8;
  x += pose.gesto * lado * 2;
  bola(g, x - lado * r * 0.7, y + r * 0.2, r * 0.45, r * 0.75, '#FFFDF4'); // punho
  bola(g, x, y, r, r, '#FFFDF4');
  bola(g, x - lado * r * 0.2, y - r * 0.85, r * 0.42, r * 0.5, '#FFFDF4'); // polegar
  traco(g, 2, () => {
    g.moveTo(x + lado * r * 0.35, y - r * 0.15);
    g.lineTo(x + lado * r * 0.9, y - r * 0.15);
    g.moveTo(x + lado * r * 0.35, y + r * 0.3);
    g.lineTo(x + lado * r * 0.85, y + r * 0.3);
  });
}

function coracao(g: G, cor: string) {
  forma(g, cor, () => {
    g.moveTo(16, 28);
    g.bezierCurveTo(-8, 10, 8, -5, 16, 8);
    g.bezierCurveTo(24, -5, 40, 10, 16, 28);
  }, 16, 16, 13);
}

/** Estrela pontuda das explosões. */
export function estrela(g: G, x: number, y: number, pontas: number, fora: number, dentro: number, cor: string, semente: number) {
  const acaso = sorteio(semente);
  g.beginPath();
  for (let i = 0; i < pontas * 2; i++) {
    const a = (i * Math.PI) / pontas;
    const r = i % 2 ? dentro : fora * (0.7 + acaso() * 0.3);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
  g.fillStyle = cor;
  g.fill();
  g.stroke();
}

/** Nuvem de fumaça de bolinhas, com o contorno só por fora. */
export function fofura(g: G, cor: string, bolas: [number, number, number][], contorno: string = CORES.tinta, grossura = 3.5) {
  for (const [largura, tom] of [[grossura, contorno], [0, cor]] as const) {
    g.fillStyle = tom;
    g.beginPath();
    for (const [x, y, r] of bolas) {
      g.moveTo(x + r + largura, y);
      g.arc(x, y, r + largura, 0, Math.PI * 2);
    }
    g.fill();
  }
}

/** Manchas transparentes: dá o ar de aquarela ao fundo. */
export function aquarela(g: G, w: number, h: number, cores: string[], quantas: number, raio: number, semente: number) {
  const acaso = sorteio(semente);
  for (let i = 0; i < quantas; i++) {
    const x = acaso() * w;
    const y = acaso() * h;
    const r = raio * (0.4 + acaso());
    const mancha = g.createRadialGradient(x, y, 0, x, y, r);
    const cor = cores[i % cores.length];
    mancha.addColorStop(0, cor);
    mancha.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = mancha;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function ceu(g: G, cores: [string, string, string], manchas: string[], semente: number) {
  const fundo = g.createLinearGradient(0, 0, 0, 900);
  fundo.addColorStop(0, cores[0]);
  fundo.addColorStop(0.55, cores[1]);
  fundo.addColorStop(1, cores[2]);
  g.fillStyle = fundo;
  g.fillRect(0, 0, 400, 900);
  aquarela(g, 400, 900, manchas, 150, 70, semente);
  // cantos escurecidos, como filme antigo
  const vinheta = g.createRadialGradient(200, 450, 230, 200, 450, 520);
  vinheta.addColorStop(0, 'rgba(20,10,20,0)');
  vinheta.addColorStop(1, 'rgba(20,10,20,.5)');
  g.fillStyle = vinheta;
  g.fillRect(0, 0, 400, 900);
}

/** Ilha flutuante vista de cima: rocha, grama e um enfeite do correio. */
function ilha(g: G, enfeite: 'casa' | 'moinho' | 'caixa', semente: number) {
  const acaso = sorteio(semente);
  g.lineWidth = 2.5;
  g.strokeStyle = '#3A2A26';
  // rocha pendurada
  forma(g, '#8A6A55', () => {
    g.moveTo(16, 84);
    g.quadraticCurveTo(34, 150, 70, 152);
    g.lineTo(96, 196);
    g.lineTo(122, 154);
    g.quadraticCurveTo(178, 146, 204, 84);
    g.closePath();
  }, 110, 110, 110);
  traco(g, 2, () => {
    for (let i = 0; i < 5; i++) {
      const x = 46 + i * 30;
      g.moveTo(x, 104 + acaso() * 10);
      g.lineTo(x + 8 - acaso() * 16, 130 + acaso() * 16);
    }
  });
  bola(g, 110, 84, 96, 46, '#7E8B4E');
  g.save();
  g.beginPath();
  g.ellipse(110, 84, 94, 44, 0, 0, Math.PI * 2);
  g.clip();
  aquarela(g, 220, 140, ['rgba(214,196,110,.45)', 'rgba(66,100,70,.45)'], 26, 26, semente + 5);
  g.restore();
  // trilha
  traco(g, 9, () => {
    g.strokeStyle = 'rgba(226,204,160,.8)';
    g.moveTo(34, 96);
    g.bezierCurveTo(80, 126, 120, 78, 178, 100);
  });
  for (let i = 0; i < 5; i++) {
    const x = 36 + acaso() * 148;
    const y = 62 + acaso() * 26;
    bola(g, x, y, 9, 11, '#4F7350');
  }
  if (enfeite === 'casa') {
    forma(g, '#E6D3AE', () => g.rect(86, 58, 46, 32), 30, 109, 74);
    forma(g, '#A9503F', () => {
      g.moveTo(78, 60);
      g.lineTo(109, 34);
      g.lineTo(140, 60);
      g.closePath();
    }, 32, 109, 50);
    forma(g, '#5A3A2E', () => g.rect(102, 70, 14, 20), 12, 109, 80);
  } else if (enfeite === 'moinho') {
    forma(g, '#D9C7A6', () => {
      g.moveTo(96, 94);
      g.lineTo(103, 40);
      g.lineTo(121, 40);
      g.lineTo(128, 94);
      g.closePath();
    }, 36, 112, 66);
    bola(g, 112, 40, 14, 10, '#A9503F');
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(112, 42);
      g.rotate(0.5 + (i * Math.PI) / 2);
      forma(g, '#EFE2C4', () => g.rect(6, -5, 34, 10), 20, 23, 0);
      g.restore();
    }
  } else {
    forma(g, '#6B4A3A', () => g.rect(105, 60, 10, 34), 20, 110, 76);
    forma(g, '#B8432F', () => {
      g.moveTo(84, 66);
      g.lineTo(84, 46);
      g.quadraticCurveTo(108, 24, 136, 46);
      g.lineTo(136, 66);
      g.closePath();
    }, 34, 110, 48);
    forma(g, '#FFD85C', () => g.rect(136, 36, 8, 16), 10, 140, 44);
    elipse(g, 108, 52, 12, 3, CORES.tinta, false);
  }
}

function fundos(cena: Phaser.Scene) {
  textura(cena, 'ceu', 400, 900, (g) =>
    ceu(g, ['#3E6E86', '#77A8AE', '#D9C79B'], ['rgba(255,240,205,.16)', 'rgba(40,80,105,.14)', 'rgba(150,196,190,.18)'], 11),
  );
  textura(cena, 'ceu-tarde', 400, 900, (g) =>
    ceu(g, ['#6A5A86', '#D98E6A', '#F2CE7E'], ['rgba(255,230,170,.18)', 'rgba(110,60,110,.14)', 'rgba(240,150,100,.16)'], 53),
  );
  textura(cena, 'ceu-anil', 400, 900, (g) =>
    ceu(g, ['#343A6A', '#6A70A4', '#D9B68A'], ['rgba(255,225,190,.14)', 'rgba(50,40,100,.16)', 'rgba(130,160,210,.16)'], 67),
  );
  textura(cena, 'ceu-festa', 400, 900, (g) =>
    ceu(g, ['#2E2358', '#8A4A7E', '#E9966A'], ['rgba(255,200,140,.16)', 'rgba(70,20,90,.18)', 'rgba(230,120,160,.14)'], 89),
  );
  textura(cena, 'ceu-extravio', 400, 900, (g) =>
    ceu(g, ['#141A30', '#2F4A55', '#8A8A72'], ['rgba(170,220,190,.12)', 'rgba(30,10,50,.22)', 'rgba(150,90,150,.14)'], 97),
  );
  textura(cena, 'ceu-noite', 400, 900, (g) => {
    ceu(g, ['#141B30', '#263450', '#4D4766'], ['rgba(90,110,160,.14)', 'rgba(10,8,25,.2)', 'rgba(130,90,140,.14)'], 29);
    const acaso = sorteio(73);
    for (let i = 0; i < 90; i++) elipse(g, acaso() * 400, acaso() * 900, 1 + acaso(), 1 + acaso(), 'rgba(255,245,215,.8)', false);
  });
  (['casa', 'moinho', 'caixa'] as const).forEach((enfeite, i) =>
    textura(cena, `ilha${i}`, 220, 200, (g) => ilha(g, enfeite, 101 + i * 37)),
  );
  textura(cena, 'nuvem', 160, 80, (g) => {
    for (const [x, y, r] of [[40, 48, 26], [72, 36, 30], [106, 46, 28], [128, 54, 20], [78, 54, 24]]) {
      const luz = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
      luz.addColorStop(0, 'rgba(255,248,228,.95)');
      luz.addColorStop(0.65, 'rgba(250,236,208,.7)');
      luz.addColorStop(1, 'rgba(250,236,208,0)');
      g.fillStyle = luz;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  textura(cena, 'sol', 90, 90, (g) => {
    g.translate(45, 45);
    estrela(g, 0, 0, 12, 43, 30, '#E9A63A', 5);
    bola(g, 0, 0, 27, 27, '#F8CF62');
    olho(g, -9, -5, 6, 9);
    olho(g, 9, -5, 6, 9);
    traco(g, 3, () => g.arc(0, 6, 11, 0.3, 2.84));
    for (const x of [-18, 18]) elipse(g, x, 7, 4.5, 3, 'rgba(214,90,60,.6)', false);
  });
  textura(cena, 'lua', 90, 90, (g) => {
    bola(g, 45, 45, 30, 30, '#EFE6C8');
    for (const [x, y, r] of [[58, 30, 6], [32, 62, 5], [62, 56, 4]]) elipse(g, x, y, r, r, 'rgba(120,110,120,.3)', false);
    traco(g, 3, () => {
      g.arc(35, 40, 6, 0.3, 2.84);
      g.moveTo(59, 40);
      g.arc(53, 40, 6, 0.3, 2.84);
    });
    traco(g, 3, () => g.arc(44, 52, 7, 0.4, 2.7));
  });
}

function pipoca(g: G, machucado: boolean, corpo = '#C9452F', cauda = '#3F8A84', enfeite: Enfeite = 'quepe') {
  g.translate(55, 50);
  // asas largas e arredondadas, com faixa e luvas nas pontas
  forma(g, corpo, () => {
    g.moveTo(-10, -8);
    g.bezierCurveTo(-30, -18, -54, -8, -52, 6);
    g.bezierCurveTo(-50, 18, -26, 18, -8, 14);
    g.lineTo(8, 14);
    g.bezierCurveTo(26, 18, 50, 18, 52, 6);
    g.bezierCurveTo(54, -8, 30, -18, 10, -8);
    g.closePath();
  }, 46, 0, 4);
  for (const x of [-38, 32]) forma(g, '#F6E7C4', () => g.rect(x, -9, 6, 23), 14, x + 3, 2);
  // cauda
  forma(g, cauda, () => {
    g.moveTo(-6, 26);
    g.quadraticCurveTo(-28, 30, -24, 42);
    g.quadraticCurveTo(-10, 44, 0, 36);
    g.quadraticCurveTo(10, 44, 24, 42);
    g.quadraticCurveTo(28, 30, 6, 26);
    g.closePath();
  }, 26, 0, 34);
  bola(g, 0, 2, 21, 33, corpo);
  bola(g, 0, 5, 15.5, 22, '#F6E7C4');
  olho(g, -7.5, -6, 7, 10);
  olho(g, 7.5, -6, 7, 10);
  if (machucado) {
    traco(g, 3, () => {
      for (const x of [-7.5, 7.5]) {
        g.moveTo(x - 5, -10);
        g.lineTo(x + 5, 0);
        g.moveTo(x + 5, -10);
        g.lineTo(x - 5, 0);
      }
    });
    elipse(g, 0, 15, 6, 7, CORES.tinta);
  } else {
    forma(g, '#5B1F1C', () => {
      g.moveTo(-10, 11);
      g.quadraticCurveTo(0, 14, 10, 11);
      g.quadraticCurveTo(0, 26, -10, 11);
    }, 10, 0, 16);
  }
  for (const x of [-14, 14]) elipse(g, x, 9, 3.5, 2.5, 'rgba(214,90,60,.7)', false);
  chapeu(g, enfeite);
  // bolsa de cartas
  forma(g, '#FFFDF4', () => g.rect(-7, 25, 14, 10), 9, 0, 30);
  traco(g, 2, () => {
    g.moveTo(-7, 25);
    g.lineTo(0, 31);
    g.lineTo(7, 25);
  });
  luva(g, -50, 7, 8, -1);
  luva(g, 50, 7, 8, 1);
}

/** O que vai na cabeça (e em volta dela) em cada roupinha. */
function chapeu(g: G, qual: Enfeite) {
  const poligono = (cor: string, p: number[], raio: number, y: number) =>
    forma(g, cor, () => {
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
    }, raio, 0, y);
  const aba = (cor: string, rx: number, ry = 4.5) => elipse(g, 0, -17, rx, ry, cor);
  switch (qual) {
    case 'estacoes':
      // a coroa das quatro estações: flor, sol, folha e floco
      traco(g, 7, () => g.arc(0, -8, 17, Math.PI * 1.1, Math.PI * 1.9));
      g.save();
      g.strokeStyle = '#8A6A3A';
      traco(g, 3.5, () => g.arc(0, -8, 17, Math.PI * 1.1, Math.PI * 1.9));
      g.restore();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        elipse(g, -16 + Math.cos(a) * 4.5, -20 + Math.sin(a) * 4.5, 3.8, 3.8, '#F08AB0');
      }
      elipse(g, -16, -20, 2.6, 2.6, '#FFD85C', false);
      bola(g, -5, -29, 7, 7, '#FFC23C');
      poligono('#D8743A', [2, -24, 8, -38, 15, -32, 12, -23], 10, -30);
      bola(g, 17, -20, 6.5, 6.5, '#BFE0EE');
      traco(g, 1.6, () => {
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          g.moveTo(17 - Math.cos(a) * 5, -20 - Math.sin(a) * 5);
          g.lineTo(17 + Math.cos(a) * 5, -20 + Math.sin(a) * 5);
        }
      });
      break;
    case 'guarda':
      // chapéu de aba reta com uma folha presa
      elipse(g, 0, -17, 25, 5, '#8A6A3A');
      poligono('#A8854A', [-14, -18, -11, -32, 0, -37, 11, -32, 14, -18], 16, -26);
      elipse(g, 0, -20, 13.5, 3, '#4E3A22', false);
      poligono('#5E9C4A', [9, -22, 22, -36, 18, -21], 9, -27);
      break;
    case 'apicultor':
      // chapéu claro com o véu e uma abelha em volta
      g.save();
      g.globalAlpha = 0.45;
      elipse(g, 0, -10, 22, 18, '#FFFDF4');
      g.restore();
      elipse(g, 0, -21, 24, 5.5, '#E9DCC0');
      bola(g, 0, -28, 13, 9, '#F6E7C4');
      elipse(g, 24, -34, 5, 4, '#F2C230');
      elipse(g, 22, -39, 3.5, 2.5, 'rgba(220,240,255,.9)');
      break;
    case 'estelar':
      // um cometa em volta da cabeça e três estrelas
      g.save();
      g.strokeStyle = '#FFF3B0';
      traco(g, 3, () => g.ellipse(0, -28, 26, 8, -0.2, 0, Math.PI * 2));
      g.restore();
      for (const [x, y, r] of [[-15, -30, 6], [2, -42, 8], [19, -33, 5]]) estrela(g, x, y, 5, r, r * 0.45, '#FFD85C', 9 + x);
      break;
    case 'lenda':
      // a roupa de quem venceu o último chefe: auréola e coroa de estrelas
      elipse(g, 0, -42, 17, 5, '#FFF3B0');
      elipse(g, 0, -42, 9, 2, '#6A5A86', false);
      poligono('#F2C230', [-17, -16, -20, -34, -8, -25, 0, -38, 8, -25, 20, -34, 17, -16], 22, -26);
      estrela(g, 0, -24, 5, 7, 3, '#FFFDF4', 9);
      break;
    case 'quepe':
      bola(g, 0, -24, 17, 11, '#2F4668');
      aba(CORES.tinta, 19);
      elipse(g, 0, -26, 4, 4, '#FFD85C');
      break;
    case 'aviador':
      bola(g, 0, -23, 18, 11, '#7A4A2A');
      for (const x of [-8, 8]) bola(g, x, -22, 6.5, 6, '#BFE4E0');
      poligono('#D8432F', [-14, 22, 14, 22, 26, 34, 8, 27], 16, 26);
      break;
    case 'pirata':
      poligono('#2B2530', [-24, -17, -14, -34, 0, -28, 14, -34, 24, -17], 24, -24);
      elipse(g, 0, -25, 4.5, 4.5, '#F6F1E4');
      traco(g, 2, () => {
        g.moveTo(-17, -14);
        g.lineTo(15, -1);
      });
      elipse(g, 8, -6, 7.5, 9, CORES.tinta);
      break;
    case 'chef':
      for (const [x, y] of [[-9, -32], [9, -32], [0, -36]]) bola(g, x, y, 9, 9, '#FFFDF4');
      forma(g, '#FFFDF4', () => g.rect(-12, -27, 24, 11), 14, 0, -22);
      break;
    case 'cauboi':
      aba('#8A5A38', 28, 6);
      poligono('#8A5A38', [-13, -18, -10, -35, 0, -30, 10, -35, 13, -18], 16, -27);
      forma(g, '#C9452F', () => g.rect(-12, -23, 24, 4), 12, 0, -21);
      break;
    case 'coroa':
      poligono('#FFD85C', [-16, -17, -18, -36, -8, -26, 0, -40, 8, -26, 18, -36, 16, -17], 20, -26);
      elipse(g, 0, -23, 3.5, 3.5, '#C9452F');
      break;
    case 'marinheiro':
      bola(g, 0, -25, 15, 11, '#FFFDF4');
      forma(g, '#35619C', () => g.roundRect(-17, -20, 34, 6, 3), 16, 0, -17);
      break;
    case 'palha':
      aba('#E9C46A', 29, 7);
      bola(g, 0, -24, 14, 10, '#E9C46A');
      forma(g, '#C9452F', () => g.rect(-13, -23, 26, 4), 12, 0, -21);
      break;
    case 'bombeiro':
      bola(g, 0, -24, 18, 13, '#C9452F');
      aba('#C9452F', 23);
      poligono('#FFD85C', [-6, -30, 6, -30, 5, -22, 0, -19, -5, -22], 8, -26);
      break;
    case 'mago':
      poligono('#4B3F8F', [-17, -17, 2, -46, 17, -17], 22, -28);
      aba('#4B3F8F', 22);
      for (const [x, y] of [[-4, -25], [5, -33]]) elipse(g, x, y, 2.5, 2.5, '#FFD85C', false);
      break;
    case 'flores':
      for (const [x, y, cor] of [[-15, -18, '#FFD85C'], [-8, -26, '#FFFDF4'], [2, -29, '#F08AB0'], [11, -25, '#FFFDF4'], [17, -17, '#FFD85C']] as const) {
        bola(g, x, y, 6, 6, cor);
        elipse(g, x, y, 2, 2, '#C9452F', false);
      }
      break;
    case 'cartola':
      forma(g, '#2B2530', () => g.roundRect(-12, -44, 24, 27, 3), 18, 0, -30);
      forma(g, '#C9452F', () => g.rect(-12, -25, 24, 5), 12, 0, -22);
      aba('#2B2530', 21);
      poligono('#C9452F', [-10, 23, 0, 27, 10, 23, 10, 33, 0, 29, -10, 33], 10, 28);
      break;
    case 'gorro':
      bola(g, 0, -25, 17, 13, '#C9452F');
      forma(g, '#FFFDF4', () => g.roundRect(-18, -21, 36, 7, 3), 18, 0, -18);
      bola(g, 0, -40, 6.5, 6.5, '#FFFDF4');
      break;
    case 'astronauta':
      traco(g, 7, () => g.arc(0, -4, 27, Math.PI * 0.92, Math.PI * 2.08));
      g.save();
      g.strokeStyle = '#BFE4E0';
      traco(g, 3.5, () => g.arc(0, -4, 27, Math.PI * 0.92, Math.PI * 2.08));
      g.restore();
      traco(g, 3, () => {
        g.moveTo(0, -31);
        g.lineTo(0, -40);
      });
      elipse(g, 0, -42, 4, 4, '#E8733A');
      break;
  }
}

function maestro(g: G, pose: 0 | 1, bravo: boolean) {
  g.translate(150, 108);
  const sobe = pose ? -16 : 10;
  // fraque de maestro
  forma(g, '#2E2638', () => {
    g.moveTo(-46, 40);
    g.quadraticCurveTo(-58, 88, -48, 126);
    g.lineTo(-22, 104);
    g.lineTo(0, 130);
    g.lineTo(22, 104);
    g.lineTo(48, 126);
    g.quadraticCurveTo(58, 88, 46, 40);
    g.closePath();
  }, 70, 0, 78);
  forma(g, '#F6E7C4', () => {
    g.moveTo(-22, 44);
    g.lineTo(22, 44);
    g.lineTo(0, 100);
    g.closePath();
  }, 36, 0, 64);
  for (const y of [72, 84]) elipse(g, 0, y, 3, 3, CORES.tinta, false);
  // braços de borracha, luvas e batuta
  braco(g, '#2E2638', [-44, 54, -112, 92, -118, 22 + sobe]);
  braco(g, '#2E2638', [44, 54, 112, 92, 118, 22 - sobe]);
  luva(g, -118, 16 + sobe, 17, -1);
  traco(g, 8, () => {
    g.moveTo(118, 14 - sobe);
    g.lineTo(140, -48 - sobe);
  });
  traco(g, 3, () => {
    g.strokeStyle = '#FFF3C4';
    g.moveTo(118, 14 - sobe);
    g.lineTo(140, -48 - sobe);
  });
  luva(g, 118, 16 - sobe, 17, 1);
  // cabeça de nuvem de tempestade
  const nuvem: [number, number, number][] = [
    [-62, 6, 34], [-40, -34, 36], [6, -48, 42], [50, -28, 36], [66, 10, 32], [30, 24, 40], [-26, 26, 40], [0, -8, 56],
  ];
  fofura(g, bravo ? '#6E6A86' : '#8D97A6', nuvem);
  g.save();
  g.beginPath();
  for (const [x, y, r] of nuvem) {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, Math.PI * 2);
  }
  g.clip();
  const volume = g.createLinearGradient(0, -90, 0, 66);
  volume.addColorStop(0, 'rgba(255,255,245,.4)');
  volume.addColorStop(0.5, 'rgba(255,255,245,0)');
  volume.addColorStop(1, 'rgba(30,14,45,.55)');
  g.fillStyle = volume;
  g.fillRect(-120, -100, 240, 180);
  g.restore();
  traco(g, 2.5, () => {
    g.arc(-48, -30, 18, 3.4, 4.9);
    g.moveTo(60, -34);
    g.arc(48, -26, 16, 5.4, 6.6);
  });
  olho(g, -23, -14, 17, 23);
  olho(g, 23, -14, 17, 23);
  // sobrancelhas pesadas
  traco(g, bravo ? 12 : 9, () => {
    g.moveTo(-50, -50);
    g.quadraticCurveTo(-28, -46, -6, bravo ? -28 : -34);
    g.moveTo(50, -50);
    g.quadraticCurveTo(28, -46, 6, bravo ? -28 : -34);
  });
  if (bravo) {
    forma(g, '#4A1420', () => g.ellipse(0, 36, 30, 25, 0, 0, Math.PI * 2), 30, 0, 36);
    elipse(g, 2, 50, 17, 8, '#D4583F', false);
    for (const x of [-18, -6, 6]) forma(g, '#FFFDF4', () => g.rect(x, 14, 12, 11), 10, x + 6, 18);
  } else {
    traco(g, 4, () => g.arc(0, 48, 16, 3.7, 5.7));
  }
  // bigode enrolado
  for (const lado of [-1, 1]) {
    forma(g, '#2B1D17', () => {
      g.moveTo(0, 14);
      g.bezierCurveTo(lado * 22, -2, lado * 40, 30, lado * 66, 10);
      g.bezierCurveTo(lado * 78, -2, lado * 62, -8, lado * 60, 2);
      g.bezierCurveTo(lado * 74, 40, lado * 26, 40, 0, 22);
    }, 40, lado * 30, 16);
  }
  bola(g, 0, 8, 13, 11, '#B06A72'); // nariz
  // gravata borboleta
  for (const lado of [-1, 1]) {
    forma(g, '#C9452F', () => {
      g.moveTo(0, 66);
      g.lineTo(lado * 30, 52);
      g.quadraticCurveTo(lado * 36, 66, lado * 30, 80);
      g.closePath();
    }, 22, lado * 16, 66);
  }
  bola(g, 0, 66, 8, 8, '#C9452F');
}

function inimigos(cena: Phaser.Scene) {
  textura(cena, 'nuvenzinha', 92, 76, (g) => {
    g.translate(46, 32);
    for (const x of [-12, 12]) {
      braco(g, '#8D97A6', [x, 14, x * 1.4, 26, x * 1.5, 34], 3);
      bola(g, x * 1.7, 36, 10, 6, '#7A3B2E'); // botinas
    }
    fofura(g, '#8D97A6', [[-22, 4, 16], [-8, -12, 18], [14, -10, 16], [24, 6, 14], [0, 6, 20]]);
    olho(g, -9, -5, 7, 10);
    olho(g, 9, -5, 7, 10);
    traco(g, 5, () => {
      g.moveTo(-20, -20);
      g.lineTo(-3, -13);
      g.moveTo(20, -20);
      g.lineTo(3, -13);
    });
    traco(g, 3, () => g.arc(0, 19, 8, 3.7, 5.7));
  });
  for (const bate of [0, 1]) {
    textura(cena, bate ? 'corvo2' : 'corvo', 96, 72, (g) => {
      g.translate(48, 34);
      for (const lado of [-1, 1]) {
        const y = bate ? 16 : -26;
        forma(g, '#4A3566', () => {
          g.moveTo(lado * 10, -6);
          g.quadraticCurveTo(lado * 32, y - 8, lado * 46, y);
          g.lineTo(lado * 34, y + 6);
          g.lineTo(lado * 40, y + 14);
          g.lineTo(lado * 26, y + 16);
          g.quadraticCurveTo(lado * 18, 12, lado * 10, 10);
          g.closePath();
        }, 30, lado * 26, y / 2);
      }
      bola(g, 0, 0, 19, 22, '#4A3566');
      elipse(g, 0, -8, 18, 9, CORES.tinta, false); // máscara de ladrão
      olho(g, -7, -8, 6, 8);
      olho(g, 7, -8, 6, 8);
      forma(g, '#E9A63A', () => {
        g.moveTo(-10, 4);
        g.quadraticCurveTo(0, 0, 10, 4);
        g.quadraticCurveTo(4, 22, 0, 30);
        g.quadraticCurveTo(-4, 22, -10, 4);
      }, 14, 0, 12);
    });
  }
  textura(cena, 'guardachuva', 100, 104, (g) => {
    g.translate(50, 42);
    traco(g, 7, () => {
      g.moveTo(0, 6);
      g.lineTo(0, 46);
      g.quadraticCurveTo(0, 58, -12, 52);
    });
    braco(g, '#3F8A84', [-24, 6, -46, 20, -38, 34], 4);
    braco(g, '#3F8A84', [24, 6, 46, 20, 38, 34], 4);
    luva(g, -38, 36, 8, -1);
    luva(g, 38, 36, 8, 1);
    forma(g, '#3F8A84', () => {
      g.moveTo(-42, 10);
      g.bezierCurveTo(-40, -48, 40, -48, 42, 10);
      for (const x of [21, 0, -21, -42]) g.quadraticCurveTo(x + 10.5, -4, x, 10);
    }, 44, 0, -10);
    traco(g, 2, () => {
      g.moveTo(0, -34);
      g.quadraticCurveTo(-26, -20, -21, 8);
      g.moveTo(0, -34);
      g.quadraticCurveTo(26, -20, 21, 8);
    });
    bola(g, 0, -36, 4, 5, '#FFD85C');
    olho(g, -10, -14, 8, 11);
    olho(g, 10, -14, 8, 11);
    traco(g, 5, () => {
      g.moveTo(-22, -30);
      g.lineTo(-4, -23);
      g.moveTo(22, -30);
      g.lineTo(4, -23);
    });
  });
}

/** Os moradores da Ilha do Moinho. */
function inimigosDoMoinho(cena: Phaser.Scene) {
  for (const bate of [0, 1]) {
    textura(cena, bate ? 'abelha2' : 'abelha', 72, 64, (g) => {
      g.translate(36, 32);
      g.lineWidth = 3;
      for (const lado of [-1, 1]) {
        g.save();
        g.translate(lado * 12, -8);
        g.rotate(lado * (bate ? 0.9 : 0.25));
        elipse(g, lado * 10, -6, 14, 8, 'rgba(235,248,250,.92)');
        g.restore();
      }
      forma(g, '#2B1D17', () => {
        g.moveTo(-6, -18);
        g.lineTo(0, -30);
        g.lineTo(6, -18);
      }, 8, 0, -22); // ferrão para trás
      bola(g, 0, 2, 17, 20, '#F2B93B');
      g.save();
      g.beginPath();
      g.ellipse(0, 2, 15, 18, 0, 0, Math.PI * 2);
      g.clip();
      for (const y of [-12, -2]) elipse(g, 0, y, 20, 3, CORES.tinta, false);
      g.restore();
      olho(g, -7, 9, 6, 8);
      olho(g, 7, 9, 6, 8);
      traco(g, 4, () => {
        g.moveTo(-15, -2);
        g.lineTo(-2, 3);
        g.moveTo(15, -2);
        g.lineTo(2, 3);
      });
    });
  }
  textura(cena, 'catavento', 84, 84, (g) => {
    g.translate(42, 42);
    g.lineWidth = 3;
    const cores = ['#C9452F', '#F6E7C4', '#3F8A84', '#F2B93B'];
    for (let i = 0; i < 4; i++) {
      g.save();
      g.rotate((i * Math.PI) / 2);
      forma(g, cores[i], () => {
        g.moveTo(0, 0);
        g.quadraticCurveTo(4, -38, 36, -36);
        g.quadraticCurveTo(20, -20, 22, -6);
        g.closePath();
      }, 30, 18, -20);
      g.restore();
    }
    bola(g, 0, 0, 17, 17, '#D9B67C');
    olho(g, -6, -3, 5, 7);
    olho(g, 6, -3, 5, 7);
    traco(g, 3, () => {
      g.moveTo(-13, -13);
      g.lineTo(-2, -9);
      g.moveTo(13, -13);
      g.lineTo(2, -9);
      g.moveTo(-6, 11);
      g.quadraticCurveTo(0, 6, 6, 11);
    });
  });
  textura(cena, 'barao', 190, 230, (g) => barao(g, false));
  textura(cena, 'barao-bravo', 190, 230, (g) => barao(g, true));
  textura(cena, 'saco', 44, 48, (g) => {
    forma(g, '#C9A46A', () => {
      g.moveTo(14, 12);
      g.bezierCurveTo(-4, 26, 2, 46, 22, 45);
      g.bezierCurveTo(42, 46, 48, 26, 30, 12);
      g.closePath();
    }, 22, 22, 30);
    forma(g, '#C9A46A', () => {
      g.moveTo(16, 12);
      g.lineTo(11, 3);
      g.lineTo(33, 3);
      g.lineTo(28, 12);
      g.closePath();
    }, 10, 22, 8);
    traco(g, 4, () => {
      g.moveTo(14, 13);
      g.lineTo(30, 13);
    });
    elipse(g, 22, 30, 8, 8, CORES.perigo);
  });
  textura(cena, 'grao', 18, 24, (g) => {
    bola(g, 9, 12, 6.5, 10, CORES.perigo);
    elipse(g, 7, 8, 2, 3, '#FFE3EE', false);
  });
  textura(cena, 'folha', 18, 12, (g) => {
    g.lineWidth = 1.5;
    elipse(g, 9, 6, 7, 4, '#E3B34F');
  });
}

/** Barão Ventoinha: um moinho emburrado, de cartola e monóculo. As pás giram à parte. */
function barao(g: G, bravo: boolean) {
  g.translate(95, 128);
  forma(g, bravo ? '#C98F7A' : '#E6D3AE', () => {
    g.moveTo(-72, 92);
    g.quadraticCurveTo(-52, 20, -46, -54);
    g.quadraticCurveTo(0, -70, 46, -54);
    g.quadraticCurveTo(52, 20, 72, 92);
    g.quadraticCurveTo(0, 104, -72, 92);
    g.closePath();
  }, 100, 0, 10);
  traco(g, 2.5, () => {
    for (const [x, y] of [[-48, 48], [30, 62], [-30, 78], [46, 30]]) {
      g.moveTo(x, y);
      g.lineTo(x + 18, y);
      g.moveTo(x + 6, y - 8);
      g.lineTo(x + 24, y - 8);
    }
  });
  // cartola
  forma(g, '#2E2638', () => g.roundRect(-30, -112, 60, 52, 6), 40, 0, -88);
  forma(g, '#A9323A', () => g.rect(-30, -76, 60, 11), 30, 0, -70);
  forma(g, '#2E2638', () => g.ellipse(0, -60, 54, 10, 0, 0, Math.PI * 2), 50, 0, -60);
  olho(g, -20, -26, 14, 19);
  olho(g, 20, -26, 14, 19);
  traco(g, 3, () => g.arc(20, -26, 21, 0, Math.PI * 2)); // monóculo
  traco(g, 2, () => {
    g.moveTo(38, -14);
    g.quadraticCurveTo(52, 10, 34, 30);
  });
  traco(g, bravo ? 11 : 8, () => {
    g.moveTo(-40, -52);
    g.lineTo(-7, bravo ? -37 : -45);
    g.moveTo(40, -52);
    g.lineTo(7, bravo ? -37 : -45);
  });
  if (bravo) {
    forma(g, '#4A1420', () => g.ellipse(0, 50, 30, 22, 0, 0, Math.PI * 2), 30, 0, 50);
    for (const x of [-18, -5, 8]) forma(g, '#FFFDF4', () => g.rect(x, 30, 11, 10), 9, x + 5, 34);
  } else {
    traco(g, 4, () => g.arc(0, 60, 18, 3.7, 5.7));
  }
  for (const lado of [-1, 1]) {
    forma(g, '#F6F0E0', () => {
      g.moveTo(0, 18);
      g.quadraticCurveTo(lado * 40, 4, lado * 62, 40);
      g.quadraticCurveTo(lado * 34, 24, lado * 28, 42);
      g.quadraticCurveTo(lado * 18, 28, 0, 30);
      g.closePath();
    }, 40, lado * 28, 24);
  }
  bola(g, 0, 10, 15, 14, '#C9672F');
  luva(g, -74, 46, 14, -1);
  luva(g, 74, 46, 14, 1);
}

function efeitos(cena: Phaser.Scene) {
  textura(cena, 'estouro', 100, 100, (g) => {
    estrela(g, 50, 50, 11, 47, 24, '#F08A2E', 3);
    g.lineWidth = 2.5;
    estrela(g, 50, 50, 9, 33, 17, '#FFD85C', 9);
    elipse(g, 50, 50, 13, 13, '#FFFBE6', false);
  });
  textura(cena, 'fumaca', 60, 60, (g) => fofura(g, '#FFF8E4', [[22, 34, 12], [32, 22, 13], [42, 34, 11], [30, 38, 12]]));
  textura(cena, 'faisca', 12, 12, (g) => elipse(g, 6, 6, 5, 5, '#FFFFFF', false));
  textura(cena, 'helice', 56, 16, (g) => {
    g.strokeStyle = 'rgba(255,251,230,.9)';
    traco(g, 3, () => g.ellipse(28, 8, 24, 5, 0, 0.3, 5.6));
    elipse(g, 28, 8, 24, 3, 'rgba(43,29,23,.55)', false);
  });
  textura(cena, 'clarao', 30, 30, (g) => {
    g.lineWidth = 1.5;
    estrela(g, 15, 15, 6, 14, 6, '#FFD85C', 4);
    elipse(g, 15, 15, 5, 5, '#FFFBE6', false);
  });
  textura(cena, 'tiro', 18, 34, (g) => {
    g.lineWidth = 2.5;
    forma(g, '#F9B233', () => {
      g.moveTo(9, 2);
      g.bezierCurveTo(19, 6, 15, 20, 9, 32);
      g.bezierCurveTo(3, 20, -1, 6, 9, 2);
    }, 12, 9, 12);
    elipse(g, 9, 10, 4, 6, '#FFFBE6', false);
  });
}

/** Ícones das cartas de reforço e os ajudantes que aparecem na tela. */
function reforcos(cena: Phaser.Scene) {
  const icone = (nome: string, desenhar: (g: G) => void) =>
    textura(cena, `hab-${nome}`, 56, 56, (g) => {
      g.translate(28, 28);
      g.lineWidth = 3;
      desenhar(g);
    });
  // o estilingue de bolso e a pedrinha que ele atira
  icone('estilingue', (g) => {
    for (const [largura, cor] of [[9, CORES.tinta], [4.5, '#A8652F']] as const) {
      g.strokeStyle = cor;
      traco(g, largura, () => {
        g.moveTo(-10, -13);
        g.quadraticCurveTo(-9, 2, 0, 4);
        g.quadraticCurveTo(9, 2, 10, -13);
        g.moveTo(0, 4);
        g.lineTo(0, 17);
      });
    }
    g.strokeStyle = CORES.tijolo;
    traco(g, 2.5, () => {
      g.moveTo(-10, -13);
      g.quadraticCurveTo(0, -3, 10, -13);
    });
    g.strokeStyle = CORES.tinta;
    bola(g, 0, -9, 5.5, 5, '#9AA0AC');
  });
  textura(cena, 'pedrinha', 22, 22, (g) => {
    g.lineWidth = 2.5;
    bola(g, 11, 11, 7.5, 7, '#B7BDC9');
    elipse(g, 9, 9, 2.2, 1.6, '#FFF6E0', false);
  });
  textura(cena, 'torpedo', 28, 58, (g) => {
    g.translate(14, 29);
    g.lineWidth = 2.5;
    for (const lado of [-1, 1])
      forma(g, '#C9452F', () => {
        g.moveTo(lado * 5, 8);
        g.lineTo(lado * 12, 24);
        g.lineTo(lado * 3, 20);
        g.closePath();
      }, 10, lado * 8, 16);
    bola(g, 0, 0, 9, 24, '#5E7A8A');
    forma(g, '#FFD85C', () => g.rect(-9, -6, 18, 6), 10, 0, -3);
    elipse(g, -3, -14, 2.5, 6, 'rgba(255,255,255,.7)', false);
  });
  // o reforço que cai do céu: paraquedas e, pendurada, a bolha onde vai o ícone
  textura(cena, 'brinde', 60, 92, (g) => {
    g.lineWidth = 2;
    traco(g, 2, () => {
      for (const x of [6, 30, 54]) {
        g.moveTo(x, 26);
        g.lineTo(30, 46);
      }
    });
    forma(g, '#4FB0C6', () => {
      g.moveTo(4, 27);
      g.bezierCurveTo(6, -6, 54, -6, 56, 27);
      g.quadraticCurveTo(43, 19, 30, 27);
      g.quadraticCurveTo(17, 19, 4, 27);
    }, 28, 30, 14);
    bola(g, 30, 64, 24, 24, '#FFD85C');
  });
  const papel = (g: G, x: number, y: number, e = 1) =>
    forma(g, '#FFFDF4', () => {
      g.moveTo(x, y - 14 * e);
      g.lineTo(x + 12 * e, y + 12 * e);
      g.lineTo(x, y + 4 * e);
      g.lineTo(x - 12 * e, y + 12 * e);
      g.closePath();
    }, 16 * e, x, y);
  const capsula = (g: G, x: number, y: number, cor: string) => bola(g, x, y, 6, 13, cor);
  const pombo = (g: G) => {
    bola(g, 0, 3, 13, 15, '#B9C2D0');
    for (const lado of [-1, 1]) bola(g, lado * 16, 2, 7, 5, '#8D97A6');
    olho(g, -5, -4, 4.5, 6);
    olho(g, 5, -4, 4.5, 6);
    forma(g, '#E9A63A', () => {
      g.moveTo(-4, 4);
      g.lineTo(0, 11);
      g.lineTo(4, 4);
      g.closePath();
    }, 6, 0, 6);
    bola(g, 0, -13, 9, 5, '#B8432F');
  };
  icone('carimbo', (g) => {
    bola(g, 0, -15, 9, 9, '#8A5A3E');
    forma(g, '#8A5A3E', () => g.rect(-5, -9, 10, 14), 10, 0, 0);
    forma(g, '#B8432F', () => g.rect(-18, 5, 36, 10), 20, 0, 10);
    traco(g, 4, () => {
      g.moveTo(-18, 21);
      g.lineTo(18, 21);
    });
  });
  icone('manivela', (g) => {
    estrela(g, -4, 2, 8, 19, 14, '#C9CFD8', 7);
    bola(g, -4, 2, 6, 6, '#6B7280');
    traco(g, 6, () => {
      g.moveTo(-4, 2);
      g.lineTo(13, -13);
    });
    bola(g, 15, -15, 6, 6, '#B8432F');
  });
  icone('selo', (g) => {
    capsula(g, -10, 2, '#F9B233');
    capsula(g, 10, 2, '#F9B233');
  });
  icone('dobraduras', (g) => {
    papel(g, -8, 6, 0.9);
    papel(g, 10, -7, 0.9);
  });
  icone('pombo', pombo);
  icone('foguete', (g) => {
    g.rotate(0.6);
    forma(g, '#B8432F', () => {
      g.moveTo(-9, 8);
      g.lineTo(-17, 20);
      g.lineTo(17, 20);
      g.lineTo(9, 8);
      g.closePath();
    }, 14, 0, 14);
    forma(g, '#F6F1E4', () => g.ellipse(0, 0, 10, 19, 0, 0, Math.PI * 2), 16, 0, 0);
    elipse(g, 0, -4, 4, 4, '#6FB0D8');
  });
  icone('laser', (g) => {
    forma(g, '#F0605A', () => g.rect(-9, -22, 18, 34), 14, 0, -5);
    forma(g, '#FFF3C4', () => g.rect(-3, -22, 6, 34), 6, 0, -5);
    bola(g, 0, 14, 12, 9, '#4E5A86');
  });
  icone('tempestade', (g) => {
    for (const x of [-10, 9]) forma(g, '#FFD85C', () => {
      g.moveTo(x + 3, -2);
      g.lineTo(x - 7, 12);
      g.lineTo(x, 12);
      g.lineTo(x - 3, 22);
      g.lineTo(x + 8, 7);
      g.lineTo(x + 1, 7);
      g.closePath();
    }, 10, x, 10);
    bola(g, -7, -9, 13, 10, '#8C93A8');
    bola(g, 9, -8, 12, 9, '#8C93A8');
  });
  textura(cena, 'foguete', 20, 36, (g) => {
    g.translate(10, 16);
    g.lineWidth = 2.5;
    forma(g, '#FFD85C', () => g.ellipse(0, 14, 4, 6, 0, 0, Math.PI * 2), 6, 0, 14);
    forma(g, '#B8432F', () => {
      g.moveTo(-4, 3);
      g.lineTo(-9, 13);
      g.lineTo(9, 13);
      g.lineTo(4, 3);
      g.closePath();
    }, 9, 0, 9);
    forma(g, '#F6F1E4', () => g.ellipse(0, -1, 5.5, 12, 0, 0, Math.PI * 2), 10, 0, -1);
  });
  const lamina = (g: G, r: number) => {
    for (const giro of [0, Math.PI]) {
      g.save();
      g.rotate(giro);
      forma(g, '#C9CFD8', () => g.ellipse(0, -r * 0.55, r * 0.32, r * 0.55, 0, 0, Math.PI * 2), r * 0.6, 0, -r * 0.55);
      g.restore();
    }
    bola(g, 0, 0, r * 0.25, r * 0.25, '#B8432F');
  };
  const selo = (g: G, l: number) => {
    forma(g, '#FFF6E0', () => g.rect(-l, -l, l * 2, l * 2), l * 1.3, 0, 0);
    forma(g, '#B8432F', () => g.rect(-l * 0.62, -l * 0.62, l * 1.24, l * 1.24), l, 0, 0);
    elipse(g, 0, 0, l * 0.28, l * 0.28, '#FFD85C');
  };
  icone('bumerangue', (g) => {
    g.rotate(0.35);
    selo(g, 14);
    traco(g, 3, () => g.arc(0, 0, 21, -0.2, 2.2));
  });
  icone('orbita', (g) => {
    g.save();
    g.translate(-9, -6);
    lamina(g, 15);
    g.restore();
    g.translate(10, 9);
    g.rotate(1.4);
    lamina(g, 13);
  });
  icone('bomba', (g) => {
    bola(g, 0, 4, 17, 17, '#2F4668');
    forma(g, '#8A5A38', () => g.rect(-6, -18, 12, 8), 8, 0, -14);
    for (const [x, y] of [[-17, -12], [18, -9], [15, 18]]) elipse(g, x, y, 3.5, 3.5, '#4E5A86', false);
  });
  icone('geada', (g) => {
    traco(g, 7, () => {
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        g.moveTo(-Math.cos(a) * 19, -Math.sin(a) * 19);
        g.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      }
    });
    g.save();
    g.strokeStyle = '#CDEEFF';
    traco(g, 3, () => {
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        g.moveTo(-Math.cos(a) * 19, -Math.sin(a) * 19);
        g.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      }
    });
    g.restore();
  });
  textura(cena, 'bumerangue', 40, 40, (g) => {
    g.translate(20, 20);
    g.lineWidth = 2.5;
    selo(g, 14);
  });
  textura(cena, 'lamina', 30, 30, (g) => {
    g.translate(15, 15);
    g.lineWidth = 2;
    lamina(g, 13);
  });
  icone('raio', (g) => {
    forma(g, '#BFE3E0', () => g.roundRect(-14, -12, 28, 34, 9), 20, 0, 5);
    forma(g, '#8A5A3E', () => g.rect(-9, -21, 18, 9), 10, 0, -16);
    forma(g, '#FFD85C', () => {
      g.moveTo(3, -8);
      g.lineTo(-7, 7);
      g.lineTo(0, 7);
      g.lineTo(-4, 18);
      g.lineTo(9, 1);
      g.lineTo(1, 1);
      g.closePath();
    }, 14, 0, 5);
  });
  icone('escudo', (g) => {
    forma(g, '#3F8A84', () => {
      g.moveTo(0, -20);
      g.quadraticCurveTo(10, -13, 19, -13);
      g.quadraticCurveTo(19, 12, 0, 22);
      g.quadraticCurveTo(-19, 12, -19, -13);
      g.quadraticCurveTo(-10, -13, 0, -20);
    }, 24, 0, 0);
    forma(g, '#FFFDF4', () => g.rect(-9, -6, 18, 13), 10, 0, 0);
    traco(g, 2, () => {
      g.moveTo(-9, -6);
      g.lineTo(0, 2);
      g.lineTo(9, -6);
    });
  });
  const peito = (g: G) => {
    g.save();
    g.translate(-24, -24);
    g.scale(1.5, 1.5);
    g.lineWidth = 2.2;
    coracao(g, '#D4402F');
    g.restore();
  };
  icone('remendo', (g) => {
    peito(g);
    traco(g, 7, () => {
      g.moveTo(5, 13);
      g.lineTo(21, 13);
      g.moveTo(13, 5);
      g.lineTo(13, 21);
    });
    g.strokeStyle = '#FFFDF4';
    traco(g, 3, () => {
      g.moveTo(6, 13);
      g.lineTo(20, 13);
      g.moveTo(13, 6);
      g.lineTo(13, 20);
    });
  });
  icone('curativo', (g) => {
    g.rotate(-0.7);
    forma(g, '#E9B98A', () => g.roundRect(-22, -9, 44, 18, 9), 24, 0, 0);
    forma(g, '#F6E7C4', () => g.rect(-8, -9, 16, 18), 10, 0, 0);
    for (const x of [-3, 3]) for (const y of [-3, 3]) elipse(g, x, y, 1.3, 1.3, CORES.tinta, false);
  });
  icone('reviver', (g) => {
    for (const lado of [-1, 1]) {
      forma(g, '#FFFDF4', () => {
        g.moveTo(lado * 8, -4);
        g.quadraticCurveTo(lado * 20, -22, lado * 26, -14);
        g.quadraticCurveTo(lado * 20, -10, lado * 24, -4);
        g.quadraticCurveTo(lado * 18, -2, lado * 20, 4);
        g.quadraticCurveTo(lado * 12, 6, lado * 8, 2);
      }, 14, lado * 17, -6);
    }
    forma(g, '#C9452F', () => {
      g.moveTo(0, 18);
      g.bezierCurveTo(-24, 0, -13, -18, 0, -6);
      g.bezierCurveTo(13, -18, 24, 0, 0, 18);
    }, 18, 0, 2);
  });
  icone('ima', (g) => {
    traco(g, 19, () => g.arc(0, -2, 13, 0, Math.PI));
    g.save();
    g.strokeStyle = '#C9452F';
    g.lineCap = 'butt';
    traco(g, 12, () => g.arc(0, -2, 13, 0, Math.PI));
    g.restore();
    for (const x of [-13, 13]) forma(g, '#C9CFD8', () => g.rect(x - 7, -17, 14, 13), 9, x, -10);
  });
  icone('tinta', (g) => {
    forma(g, '#2F4668', () => g.roundRect(-16, -6, 32, 26, 8), 22, 0, 6);
    forma(g, '#8A5A3E', () => g.rect(-9, -16, 18, 10), 10, 0, -11);
    estrela(g, 0, 7, 5, 11, 5, '#FFD85C', 2);
  });
  icone('gorjeta', (g) => {
    bola(g, 0, 0, 19, 19, '#F8CF62');
    estrela(g, 0, 0, 5, 12, 6, '#FFF3C4', 2);
  });
  textura(cena, 'pombo', 56, 48, (g) => {
    g.translate(28, 26);
    g.lineWidth = 3;
    pombo(g);
  });
  textura(cena, 'dobradura', 30, 32, (g) => {
    g.lineWidth = 2.5;
    papel(g, 15, 16);
  });
}

/** Galpão dos correios, mapa da ilha e enfeites dos menus. */
function menus(cena: Phaser.Scene) {
  textura(cena, 'hangar', 400, 900, (g) => {
    const parede = g.createLinearGradient(0, 0, 0, 560);
    parede.addColorStop(0, '#2B2236');
    parede.addColorStop(1, '#6E4A3E');
    g.fillStyle = parede;
    g.fillRect(0, 0, 400, 560);
    g.lineWidth = 2;
    for (let x = 0; x < 400; x += 50) traco(g, 2, () => {
      g.moveTo(x + 25, 0);
      g.lineTo(x + 25, 560);
    });
    // janela redonda para o céu
    bola(g, 200, 250, 150, 150, '#8A6A55');
    g.save();
    g.beginPath();
    g.arc(200, 250, 128, 0, Math.PI * 2);
    g.clip();
    const fora = g.createLinearGradient(0, 120, 0, 380);
    fora.addColorStop(0, '#4E7F98');
    fora.addColorStop(1, '#E2C58F');
    g.fillStyle = fora;
    g.fillRect(70, 120, 260, 260);
    fofura(g, '#F6EBD0', [[110, 330, 26], [146, 316, 30], [182, 334, 24], [268, 340, 30], [300, 326, 26]]);
    g.restore();
    traco(g, 9, () => {
      g.moveTo(72, 250);
      g.lineTo(328, 250);
      g.moveTo(200, 122);
      g.lineTo(200, 378);
    });
    traco(g, 4, () => g.arc(200, 250, 128, 0, Math.PI * 2));
    for (let i = 0; i < 12; i++) bola(g, 200 + Math.cos((i * Math.PI) / 6) * 140, 250 + Math.sin((i * Math.PI) / 6) * 140, 5, 5, '#C9A46A');
    // prateleiras com pacotes
    for (const [x, y] of [[0, 430], [306, 430], [0, 140], [318, 140]]) {
      forma(g, '#8A5A3E', () => g.rect(x, y, 90, 10), 50, x + 45, y);
      forma(g, '#C9A46A', () => g.rect(x + 12, y - 34, 34, 34), 30, x + 29, y - 17);
      forma(g, '#B8432F', () => g.rect(x + 52, y - 24, 28, 24), 24, x + 66, y - 12);
      traco(g, 2, () => {
        g.moveTo(x + 29, y - 34);
        g.lineTo(x + 29, y);
      });
    }
    // chão de tábuas em perspectiva
    const chao = g.createLinearGradient(0, 540, 0, 900);
    chao.addColorStop(0, '#5A3A2E');
    chao.addColorStop(1, '#A8744A');
    g.fillStyle = chao;
    g.fillRect(0, 540, 400, 360);
    traco(g, 2.5, () => {
      for (let i = -4; i <= 4; i++) {
        g.moveTo(200 + i * 36, 540);
        g.lineTo(200 + i * 110, 900);
      }
      for (const y of [540, 590, 660, 760]) {
        g.moveTo(0, y);
        g.lineTo(400, y);
      }
    });
    aquarela(g, 400, 900, ['rgba(255,220,160,.12)', 'rgba(20,10,30,.14)'], 90, 60, 41);
    const luz = g.createRadialGradient(200, 470, 40, 200, 470, 430);
    luz.addColorStop(0, 'rgba(255,230,170,.16)');
    luz.addColorStop(1, 'rgba(15,8,18,.62)');
    g.fillStyle = luz;
    g.fillRect(0, 0, 400, 900);
  });

  textura(cena, 'pipoca-grande', 300, 232, (g) => {
    g.translate(150, 115);
    g.scale(2.35, 2.35);
    g.translate(-55, -50);
    pipoca(g, false);
  });

  textura(cena, 'cadeado', 34, 40, (g) => {
    traco(g, 9, () => g.arc(17, 16, 9, Math.PI, 0));
    g.save();
    g.strokeStyle = '#C9CFD8';
    traco(g, 4, () => g.arc(17, 16, 9, Math.PI, 0));
    g.restore();
    forma(g, '#C9A46A', () => g.roundRect(3, 16, 28, 21, 5), 18, 17, 26);
    elipse(g, 17, 25, 3, 3, CORES.tinta, false);
    traco(g, 3, () => {
      g.moveTo(17, 26);
      g.lineTo(17, 31);
    });
  });
  textura(cena, 'engrenagem', 44, 44, (g) => {
    estrela(g, 22, 22, 9, 20, 15, '#C9CFD8', 7);
    bola(g, 22, 22, 7, 7, '#6B7280');
  });
}

/** O avião em tamanho de cartaz (menu e história), desenhado na primeira vez que aparece. */
export function aviaoGrande(cena: Phaser.Scene, aviao: number, roupa: number, piscando = false) {
  if (!aviao && !roupa && !piscando) return 'pipoca-grande';
  const nome = `grande-${aviao}-${roupa}${piscando ? '-pisca' : ''}`;
  const { corpo, cauda, enfeite } = ROUPAS[aviao][roupa];
  if (!cena.textures.exists(nome)) {
    pose.olhos = piscando ? 1 : 0;
    textura(cena, nome, 300, 232, (g) => {
      g.translate(150, 115);
      g.scale(2.35, 2.35);
      g.translate(-55, -50);
      pipoca(g, false, corpo, cauda, enfeite);
    });
    pose.olhos = 0;
  }
  return nome;
}

export function criarTexturas(cena: Phaser.Scene) {
  if (cena.textures.exists('pipoca')) return;
  fundos(cena);
  inimigos(cena);
  inimigosDoMoinho(cena);
  criarInimigosDaCaixa(cena);
  criarElites(cena);
  criarNovas(cena);
  criarEquipe(cena);
  criarPremiosDoCeu(cena);
  criarPremiosDaCosta(cena);
  criarPremiosDaMata(cena);
  criarPremiosDaSerra(cena);
  criarPremiosDoDeserto(cena);
  criarPremiosDaTempestade(cena);
  criarPremiosDoVulcao(cena);
  criarChefesDoCorreio(cena);
  criarMapas(cena);
  efeitos(cena);
  reforcos(cena);
  menus(cena);
  textura(cena, 'pipoca', 130, 100, (g) => {
    g.translate(10, 0);
    pipoca(g, false);
  });
  textura(cena, 'pipoca-ai', 130, 100, (g) => {
    g.translate(10, 0);
    pipoca(g, true);
  });
  for (const [nome, ferido] of [['pipoca2', false], ['pipoca2-ai', true]] as const)
    textura(cena, nome, 130, 100, (g) => {
      g.translate(10, 0);
      pipoca(g, ferido, '#2F7F79', '#E9A63A');
    });
  for (const [nome, ferido] of [['pipoca3', false], ['pipoca3-ai', true]] as const)
    textura(cena, nome, 130, 100, (g) => {
      g.translate(10, 0);
      pipoca(g, ferido, '#7A4FA0', '#F2B93B');
    });
  ROUPAS.forEach((roupas, aviao) =>
    roupas.forEach((roupa, i) => {
      if (!i && aviao < 3) return; // os três primeiros uniformes já foram desenhados acima
      for (const ferido of [false, true])
        textura(cena, texturaDaRoupa(aviao, i) + (ferido ? '-ai' : ''), 130, 100, (g) => {
          g.translate(10, 0);
          pipoca(g, ferido, roupa.corpo, roupa.cauda, roupa.enfeite);
        });
    }),
  );
  textura(cena, 'coracao-2', 32, 32, (g) => coracao(g, '#2F9E92'));
  textura(cena, 'coracao-3', 32, 32, (g) => coracao(g, '#9A62C4'));
  textura(cena, 'coracao-4', 32, 32, (g) => coracao(g, '#D99A62'));
  textura(cena, 'coracao-5', 32, 32, (g) => coracao(g, '#8A5A3A'));
  textura(cena, 'coracao-6', 32, 32, (g) => coracao(g, '#E8A21F'));
  textura(cena, 'coracao-7', 32, 32, (g) => coracao(g, '#8FB03A'));
  textura(cena, 'coracao-8', 32, 32, (g) => coracao(g, '#A8622F'));
  textura(cena, 'coracao-9', 32, 32, (g) => coracao(g, '#EE7A3A'));
  textura(cena, 'coracao-10', 32, 32, (g) => coracao(g, '#D9B86A'));
  textura(cena, 'coracao-11', 32, 32, (g) => coracao(g, '#D8688A'));
  textura(cena, 'maestro-0', 300, 244, (g) => maestro(g, 0, false));
  textura(cena, 'maestro-1', 300, 244, (g) => maestro(g, 1, false));
  textura(cena, 'maestro-bravo', 300, 244, (g) => maestro(g, 1, true));
  // tiros dos inimigos: sempre rosa com contorno escuro, para nunca se confundirem com o fundo
  textura(cena, 'bala', 22, 22, (g) => {
    bola(g, 11, 11, 8.5, 8.5, CORES.perigo);
    elipse(g, 8.5, 8.5, 2.5, 2.5, '#FFE3EE', false);
  });
  textura(cena, 'nota', 30, 38, (g) => {
    traco(g, 7, () => {
      g.moveTo(17, 25);
      g.lineTo(17, 5);
      g.quadraticCurveTo(27, 8, 25, 18);
    });
    g.save();
    g.strokeStyle = CORES.perigo;
    traco(g, 3, () => {
      g.moveTo(17, 24);
      g.lineTo(17, 6);
      g.quadraticCurveTo(26, 9, 24, 17);
    });
    g.restore();
    bola(g, 11, 27, 9, 8, CORES.perigo);
  });
  textura(cena, 'carta', 40, 30, (g) => {
    forma(g, '#FFFDF4', () => g.rect(3, 3, 34, 24), 22, 20, 15);
    traco(g, 2.5, () => {
      g.moveTo(3, 3);
      g.lineTo(20, 17);
      g.lineTo(37, 3);
    });
    bola(g, 20, 18, 4.5, 4.5, CORES.tijolo);
  });
  textura(cena, 'coracao', 32, 32, (g) => coracao(g, '#D4402F'));
  textura(cena, 'coracao-vazio', 32, 32, (g) => coracao(g, '#6E6A70'));
}
