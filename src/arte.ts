/** Desenhos originais feitos em código. Cada um vira uma textura do Phaser. */
import type * as Phaser from 'phaser';
import { CORES, RESOLUCAO } from './config';

function textura(cena: Phaser.Scene, nome: string, w: number, h: number, desenhar: (g: CanvasRenderingContext2D) => void) {
  const tela = cena.textures.createCanvas(nome, w * RESOLUCAO, h * RESOLUCAO)!;
  const g = tela.context;
  g.scale(RESOLUCAO, RESOLUCAO);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.strokeStyle = CORES.tinta;
  desenhar(g);
  tela.refresh();
}

function elipse(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, cor: string, contorno = true) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = cor;
  g.fill();
  if (contorno) g.stroke();
}

function olhos(g: CanvasRenderingContext2D, y: number) {
  for (const x of [-9, 9]) {
    elipse(g, x, y, 5, 7, '#FFFFFF');
    elipse(g, x + 1, y + 2, 2.6, 2.6, CORES.tinta, false);
  }
}

function caminho(g: CanvasRenderingContext2D, cor: string, desenhar: () => void) {
  g.beginPath();
  desenhar();
  g.fillStyle = cor;
  g.fill();
  g.stroke();
}

function coracao(g: CanvasRenderingContext2D, cor: string) {
  caminho(g, cor, () => {
    g.moveTo(16, 27);
    g.bezierCurveTo(-8, 9, 8, -5, 16, 7);
    g.bezierCurveTo(24, -5, 40, 9, 16, 27);
  });
}

function brilho(g: CanvasRenderingContext2D, x: number, y: number, raio: number) {
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.55)';
  g.lineCap = 'round';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(x + raio, y, raio, Math.PI * 0.95, Math.PI * 1.3);
  g.stroke();
  g.restore();
}

export function criarTexturas(cena: Phaser.Scene) {
  if (cena.textures.exists('pipoca')) return;
  textura(cena, 'nuvenzinha', 92, 60, (g) => {
    g.translate(46, 32);
    caminho(g, CORES.chuva, () => {
      g.moveTo(-26, 14);
      g.bezierCurveTo(-44, 12, -40, -12, -22, -10);
      g.bezierCurveTo(-20, -32, 10, -34, 16, -16);
      g.bezierCurveTo(38, -24, 46, 6, 28, 10);
      g.bezierCurveTo(30, 22, 8, 24, 0, 16);
      g.bezierCurveTo(-8, 26, -24, 24, -26, 14);
    });
    olhos(g, -6);
    g.beginPath();
    g.moveTo(-18, -18);
    g.lineTo(-4, -13);
    g.moveTo(18, -18);
    g.lineTo(4, -13);
    g.moveTo(-8, 10);
    g.quadraticCurveTo(0, 2, 8, 10);
    g.stroke();
  });
  for (const bate of [0, 1]) textura(cena, bate ? 'corvo2' : 'corvo', 80, 56, (g) => {
    g.translate(40, 26);
    for (const lado of [-1, 1]) {
      caminho(g, '#4A3B52', () => {
        g.moveTo(lado * 10, -4);
        g.quadraticCurveTo(lado * 40, bate ? 26 : -24, lado * 36, bate ? -10 : 8);
        g.quadraticCurveTo(lado * 24, bate ? 4 : 0, lado * 10, 10);
      });
    }
    elipse(g, 0, 0, 18, 20, '#4A3B52');
    olhos(g, -6);
    caminho(g, '#E0A526', () => {
      g.moveTo(-7, 6);
      g.lineTo(0, 24);
      g.lineTo(7, 6);
      g.closePath();
    });
  });
  textura(cena, 'guardachuva', 84, 92, (g) => {
    g.translate(42, 40);
    g.beginPath();
    g.moveTo(0, 6);
    g.lineTo(0, 40);
    g.quadraticCurveTo(0, 50, -10, 46);
    g.stroke();
    caminho(g, CORES.agua, () => {
      g.moveTo(-38, 10);
      g.bezierCurveTo(-36, -44, 36, -44, 38, 10);
      for (const x of [19, 0, -19, -38]) g.quadraticCurveTo(x + 9.5, -2, x, 10);
    });
    olhos(g, -14);
    g.beginPath();
    g.moveTo(-18, -28);
    g.lineTo(-4, -22);
    g.moveTo(18, -28);
    g.lineTo(4, -22);
    g.stroke();
  });
  textura(cena, 'bala', 20, 20, (g) => elipse(g, 10, 10, 8, 8, CORES.perigo));
  textura(cena, 'carta', 40, 30, (g) => {
    caminho(g, '#FFFFFF', () => g.rect(3, 3, 34, 24));
    g.beginPath();
    g.moveTo(3, 3);
    g.lineTo(20, 17);
    g.lineTo(37, 3);
    g.stroke();
    elipse(g, 20, 18, 4, 4, CORES.tijolo);
  });
  textura(cena, 'coracao', 32, 32, (g) => coracao(g, CORES.tijolo));
  textura(cena, 'coracao-vazio', 32, 32, (g) => coracao(g, CORES.nuvem));
  for (const bravo of [false, true]) textura(cena, bravo ? 'maestro-bravo' : 'maestro', 200, 150, (g) => {
    g.translate(100, 82);
    caminho(g, CORES.chuva, () => {
      g.moveTo(-62, 34);
      g.bezierCurveTo(-100, 32, -96, -20, -58, -18);
      g.bezierCurveTo(-64, -64, -8, -72, 8, -42);
      g.bezierCurveTo(34, -72, 82, -50, 66, -18);
      g.bezierCurveTo(100, -16, 98, 34, 62, 34);
      g.bezierCurveTo(58, 56, 22, 58, 6, 42);
      g.bezierCurveTo(-14, 62, -54, 56, -62, 34);
    });
    for (const x of [-22, 22]) {
      elipse(g, x, -8, 11, 15, '#FFFFFF');
      elipse(g, x + 2, -3, 5, 6, CORES.tinta, false);
    }
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-42, -34);
    g.lineTo(-10, -24);
    g.moveTo(42, -34);
    g.lineTo(10, -24);
    g.stroke();
    g.lineWidth = 3;
    // bigode de maestro
    for (const lado of [-1, 1]) {
      caminho(g, CORES.tinta, () => {
        g.moveTo(0, 14);
        g.bezierCurveTo(lado * 18, 2, lado * 34, 22, lado * 46, 6);
        g.bezierCurveTo(lado * 42, 34, lado * 14, 30, 0, 20);
      });
    }
    if (bravo) {
      elipse(g, 0, 32, 16, 13, CORES.tinta);
      elipse(g, 0, 39, 9, 5, CORES.tijolo, false);
      caminho(g, '#FFFFFF', () => g.rect(-9, 21, 18, 6));
    }
    brilho(g, -70, -6, 30);
    // batuta
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(66, 16);
    g.lineTo(94, -30);
    g.stroke();
    elipse(g, 94, -30, 4, 4, '#FFD85C');
  });
  textura(cena, 'nota', 30, 38, (g) => {
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(17, 25);
    g.lineTo(17, 5);
    g.quadraticCurveTo(27, 8, 25, 18);
    g.stroke();
    g.lineWidth = 3;
    g.strokeStyle = CORES.perigo;
    g.beginPath();
    g.moveTo(17, 24);
    g.lineTo(17, 6);
    g.quadraticCurveTo(26, 9, 24, 17);
    g.stroke();
    g.strokeStyle = CORES.tinta;
    elipse(g, 11, 27, 9, 8, CORES.perigo);
  });
  textura(cena, 'sol', 90, 90, (g) => {
    g.translate(45, 45);
    g.strokeStyle = '#E0A526';
    g.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
      g.lineTo(Math.cos(a) * 41, Math.sin(a) * 41);
      g.stroke();
    }
    elipse(g, 0, 0, 24, 24, '#F5C95C', false);
    g.strokeStyle = '#B07A1E';
    g.lineWidth = 2.5;
    for (const x of [-8, 8]) {
      g.beginPath();
      g.arc(x, -4, 4, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 4, 9, 0.3, 2.84);
    g.stroke();
  });
  textura(cena, 'lua', 90, 90, (g) => {
    elipse(g, 45, 45, 28, 28, '#F2E3C2', false);
    elipse(g, 57, 37, 24, 24, '#1F2A3A', false);
  });
  textura(cena, 'faisca', 12, 12, (g) => elipse(g, 6, 6, 5, 5, '#FFFFFF', false));
  for (const machucado of [false, true]) {
    textura(cena, machucado ? 'pipoca-ai' : 'pipoca', 88, 86, (g) => {
      g.translate(44, 42);
      elipse(g, 0, 4, 40, 9, CORES.agua);
      // luvas brancas nas pontas das asas
      for (const x of [-38, 38]) elipse(g, x, 4, 6, 8, '#FFFFFF');
      elipse(g, 0, 32, 18, 5, CORES.agua);
      elipse(g, 0, 0, 18, 30, CORES.tijolo);
      brilho(g, -10, -2, 16);
      for (const x of [-7, 7]) {
        elipse(g, x, -9, 5.5, 8, '#FFFFFF');
        if (machucado) {
          g.beginPath();
          g.moveTo(x - 3, -12);
          g.lineTo(x + 3, -6);
          g.moveTo(x + 3, -12);
          g.lineTo(x - 3, -6);
          g.stroke();
        } else elipse(g, x + 1, -7, 2.8, 3.6, CORES.tinta, false);
      }
      for (const x of [-12, 12]) elipse(g, x, 4, 3.5, 2.5, '#E8873A', false);
      if (machucado) elipse(g, 0, 11, 5, 6, CORES.tinta);
      else {
        g.beginPath();
        g.arc(0, 6, 8, 0.3, 2.84);
        g.stroke();
      }
      // quepe de carteiro e o selo na barriga
      caminho(g, '#33445A', () => {
        g.moveTo(-13, -18);
        g.quadraticCurveTo(0, -36, 13, -18);
        g.closePath();
      });
      elipse(g, 0, -17, 16, 3.5, CORES.tinta);
      elipse(g, 0, -24, 2.5, 2.5, '#FFD85C', false);
      caminho(g, '#FFFFFF', () => g.rect(-6, 18, 12, 8));
      g.beginPath();
      g.moveTo(-6, 18);
      g.lineTo(0, 23);
      g.lineTo(6, 18);
      g.stroke();
    });
  }
  textura(cena, 'helice', 40, 10, (g) => elipse(g, 20, 5, 18, 3, CORES.tinta, false));
  textura(cena, 'tiro', 12, 22, (g) => elipse(g, 6, 11, 3.5, 9, CORES.tiro));
  textura(cena, 'nuvem', 100, 50, (g) => {
    g.fillStyle = CORES.nuvem;
    g.beginPath();
    g.ellipse(46, 32, 44, 16, 0, 0, Math.PI * 2);
    g.ellipse(62, 22, 22, 18, 0, 0, Math.PI * 2);
    g.fill();
  });
}
