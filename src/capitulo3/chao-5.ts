/**
 * O que passa lá embaixo na tempestade: um fundo para cada fase, sempre escuro e apagado para os tiros
 * aparecerem. Sorteios ficam fora de `volta`, para o quadro se repetir sem emenda.
 */
import { elipse, fofura, forma, sorteio, traco } from '../arte';
import { base, casinha, espalhar, sombra, volta, H, VOLTA, W, type G } from '../chao-base';

function risco(g: G, cor: string, largura: number, desenhar: () => void) {
  g.save();
  g.strokeStyle = cor;
  traco(g, largura, desenhar);
  g.restore();
}

/** A chuva por cima de tudo: risquinhos claros e inclinados. */
function garoa(g: G, semente: number, quantos: number, alfa = 0.28) {
  const acaso = sorteio(semente);
  for (let i = 0; i < quantos; i++) {
    const x = acaso() * (W + 40);
    const y = acaso() * H;
    const c = 9 + acaso() * 9;
    volta(g, y, (yy) => risco(g, `rgba(215,230,255,${alfa})`, 1.6, () => {
      g.moveTo(x, yy);
      g.lineTo(x - c * 0.35, yy + c);
    }));
  }
}

/** 5-1: a cidade vista do alto, com ruas molhadas e poças. */
function cidade(g: G) {
  base(g, '#4C5468', ['rgba(130,145,180,.3)', 'rgba(20,18,40,.3)'], 1001);
  const quadra = H / 5;
  for (let l = -1; l <= 5; l++) {
    const linha = ((l % 5) + 5) % 5;
    const y = l * quadra + 26;
    // os quarteirões trocam de divisão a cada fileira, para as ruas não virarem uma grade reta
    const cortes = [[0, 150, 400], [0, 250, 400], [0, 110, 290, 400], [0, 200, 400], [0, 140, 300, 400]][linha];
    for (let c = 0; c < cortes.length - 1; c++) {
      const x = cortes[c] + 17;
      const largo = cortes[c + 1] - cortes[c] - 34;
      g.fillStyle = 'rgba(30,26,48,.35)';
      g.fillRect(x + 8, y + 10, largo, quadra - 54);
      forma(g, '#77707C', () => g.roundRect(x, y, largo, quadra - 54, 8), 60, x + largo / 2, y + 70);
      const telhado = ['#8A5A5C', '#4F6E74', '#6B5A7A', '#7A6650'][(linha + c) % 4];
      const n = Math.max(1, Math.floor(largo / 62));
      for (let k = 0; k < n; k++)
        for (let f = 0; f < 2; f++) {
          const tx = x + 8 + k * ((largo - 16) / n);
          const ty = y + 8 + f * ((quadra - 66) / 2);
          g.fillStyle = telhado;
          g.fillRect(tx + 3, ty + 3, (largo - 16) / n - 6, (quadra - 66) / 2 - 8);
          g.strokeRect(tx + 3, ty + 3, (largo - 16) / n - 6, (quadra - 66) / 2 - 8);
          g.fillStyle = 'rgba(255,236,170,.75)';
          if ((k + f + linha) % 3 === 0) g.fillRect(tx + 9, ty + 10, 8, 10);
        }
    }
  }
  // a avenida corta a cidade em curva, molhada, com gente de guarda-chuva
  const meio = (y: number) => 200 + Math.sin((y / H) * VOLTA) * 118;
  const pista = (cor: string, largura: number, alinhar = 0) => risco(g, cor, largura, () => {
    for (let y = -60; y <= H + 60; y += 10) {
      if (y === -60) g.moveTo(meio(y) + alinhar, y);
      else g.lineTo(meio(y) + alinhar, y);
    }
  });
  pista('rgba(43,29,23,.7)', 92);
  pista('#9C94A0', 86);
  pista('#3F4256', 68);
  pista('rgba(150,185,230,.25)', 16, -18);
  g.setLineDash([18, 18]);
  pista('rgba(240,225,170,.7)', 4);
  g.setLineDash([]);
  for (let i = 0, y = 30; y < H; y += 112, i++) {
    const x = meio(y) + (i % 2 ? 19 : -19);
    const cor = ['#A8626A', '#C99A4A', '#5F8A96', '#7E6A9A'][i % 4];
    volta(g, y, (yy) => {
      sombra(g, x + 6, yy + 8, 17);
      elipse(g, x, yy, 17, 17, cor);
      risco(g, 'rgba(43,29,23,.55)', 1.6, () => {
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 4 + i;
          g.moveTo(x - Math.cos(a) * 17, yy - Math.sin(a) * 17);
          g.lineTo(x + Math.cos(a) * 17, yy + Math.sin(a) * 17);
        }
      });
      elipse(g, x, yy, 3, 3, '#F3E7CC', false);
    });
  }
  // as poças, com os anéis dos pingos
  espalhar(1009, 170, 190, (x, y, t) => {
    const rx = 24 + t() * 30;
    elipse(g, x, y, rx, rx * 0.5, 'rgba(120,160,200,.5)', false);
    risco(g, 'rgba(225,240,255,.6)', 2, () => g.ellipse(x - rx * 0.2, y, rx * 0.34, rx * 0.16, 0, 0, VOLTA));
    risco(g, 'rgba(225,240,255,.35)', 1.6, () => g.ellipse(x - rx * 0.2, y, rx * 0.6, rx * 0.29, 0, 0, VOLTA));
  });
  garoa(g, 1013, 260);
}

/** 5-2: o vale dos varais: uma estrada em curva entre hortas e casas, varais atravessados e o redemoinho levando a roupa. */
function quintais(g: G) {
  base(g, '#5F7462', ['rgba(150,175,120,.3)', 'rgba(30,40,55,.35)'], 1021);
  // as hortas, cada uma de um tamanho e com os canteiros para um lado
  for (const [x, y, w, h, giro, chao, planta] of [
    [58, 100, 130, 150, 0.16, '#8A7058', '#9CB070'], [342, 260, 120, 170, -0.2, '#9A8A5E', '#C9A85A'],
    [50, 450, 116, 120, -0.1, '#7E6A68', '#B87890'], [350, 610, 140, 130, 0.22, '#8A7058', '#9CB070'],
    [62, 800, 140, 160, 0.12, '#9A8A5E', '#C9764A'], [330, 910, 110, 100, -0.14, '#7E6A68', '#9CB070'],
  ] as const)
    volta(g, y, (yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(giro);
      forma(g, chao, () => g.roundRect(-w / 2, -h / 2, w, h, 14), w / 2, 0, 0);
      for (let cx = -w / 2 + 16; cx < w / 2 - 8; cx += 22) {
        risco(g, 'rgba(43,29,23,.3)', 3, () => {
          g.moveTo(cx, -h / 2 + 10);
          g.lineTo(cx, h / 2 - 10);
        });
        for (let cy = -h / 2 + 16; cy < h / 2 - 8; cy += 18) elipse(g, cx, cy, 5.5, 5, planta, false);
      }
      g.restore();
    });
  // a estrada de terra que desce em curva
  const meio = (y: number) => 200 + Math.sin((y / H) * VOLTA) * 74 + Math.sin((y / H) * VOLTA * 3) * 24;
  const estrada = (cor: string, largura: number) => risco(g, cor, largura, () => {
    for (let y = -60; y <= H + 60; y += 8) {
      if (y === -60) g.moveTo(meio(y), y);
      else g.lineTo(meio(y), y);
    }
  });
  estrada('rgba(43,29,23,.6)', 54);
  estrada('#A89274', 48);
  estrada('rgba(215,195,160,.45)', 22);
  const pedra = sorteio(1023);
  for (let y = 10; y < H; y += 26) elipse(g, meio(y) + (pedra() - 0.5) * 30, y, 3 + pedra() * 3, 2.5, 'rgba(70,55,45,.5)', false);
  // as casas, cada uma de um tamanho
  for (const [x, y, e, telhado] of [[330, 90, 1.9, '#7A5560'], [74, 290, 1.4, '#55707A'], [92, 620, 2.1, '#80684E'], [318, 770, 1.5, '#655A7E'], [186, 930, 1.1, '#7A5560']] as const)
    volta(g, y, (yy) => casinha(g, x, yy, e, '#B9AC98', telhado));
  // as árvores
  for (const [x, y, r] of [[206, 36, 30], [378, 440, 36], [26, 690, 30], [236, 560, 20], [150, 860, 24], [250, 180, 18]] as const)
    volta(g, y, (yy) => {
      sombra(g, x + 9, yy + 12, r * 1.3);
      fofura(g, '#4F6A4C', [[x - r * 0.7, yy + 4, r * 0.7], [x + r * 0.7, yy + 4, r * 0.7], [x, yy - r * 0.45, r * 0.9]], 'rgba(30,28,30,.65)', 2.5);
    });
  // as roupas: camisa, lençol ou meia
  const roupa = (tipo: number, cor: string, e: number) => {
    if (tipo === 0) forma(g, cor, () => {
      for (const [i, [px, py]] of [[-9, 0], [9, 0], [23, 12], [14, 19], [11, 15], [11, 34], [-11, 34], [-11, 15], [-14, 19], [-23, 12]].entries())
        if (!i) g.moveTo(px * e, py * e);
        else g.lineTo(px * e, py * e);
      g.closePath();
    }, 22 * e, 0, 17 * e);
    else if (tipo === 1) forma(g, cor, () => {
      g.moveTo(-24 * e, 0);
      g.lineTo(24 * e, 0);
      g.quadraticCurveTo(34 * e, 22 * e, 27 * e, 42 * e);
      g.quadraticCurveTo(8 * e, 32 * e, -8 * e, 42 * e);
      g.quadraticCurveTo(-20 * e, 48 * e, -26 * e, 36 * e);
      g.closePath();
    }, 28 * e, 0, 20 * e);
    else forma(g, cor, () => {
      g.moveTo(-6 * e, 0);
      g.lineTo(6 * e, 0);
      g.lineTo(6 * e, 18 * e);
      g.quadraticCurveTo(6 * e, 30 * e, -12 * e, 28 * e);
      g.quadraticCurveTo(-16 * e, 20 * e, -6 * e, 18 * e);
      g.closePath();
    }, 16 * e, -3 * e, 14 * e);
  };
  const tecidos = ['#A8626A', '#C9BFA8', '#5F8A96', '#B08E5A', '#7E6A9A'];
  // os varais atravessados por cima de tudo
  [[24, 180, 236, 216], [150, 390, 382, 340], [20, 510, 244, 560], [130, 700, 372, 668], [40, 940, 250, 880]].forEach(([x0, y0, x1, y1], n) =>
    volta(g, y0, (yy) => {
      const dy = yy - y0;
      const fio = (t: number) => [x0 + (x1 - x0) * t, y0 + dy + (y1 - y0) * t + Math.sin(t * Math.PI) * 20] as const;
      for (const [px, py] of [fio(0), fio(1)]) {
        sombra(g, px + 6, py + 4, 9);
        elipse(g, px, py, 6.5, 6.5, '#8A6A45');
      }
      risco(g, '#D8CBB0', 2.5, () => {
        g.moveTo(...fio(0));
        g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + dy + 40, ...fio(1));
      });
      for (let k = 1; k <= 3 + (n % 2); k++) {
        const t = k / (4 + (n % 2));
        g.save();
        g.translate(...fio(t));
        g.rotate(Math.sin(k * 2.1 + n) * 0.34);
        roupa((k + n) % 3, tecidos[(k * 2 + n) % 5], 1);
        g.restore();
      }
    }));
  // os redemoinhos, com a roupa que escapou girando junto
  for (const [x, y, r, semente] of [[304, 505, 74, 1], [96, 45, 60, 4], [262, 842, 52, 2]] as const)
    volta(g, y, (yy) => {
      for (let v = 0; v < 3; v++)
        risco(g, `rgba(225,240,255,${0.5 - v * 0.12})`, 4 - v, () => {
          for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * VOLTA * 0.9 + v * 2.1 + semente, rr = r * (0.3 + (i / 40) * 0.75);
            if (!i) g.moveTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr * 0.7);
            else g.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr * 0.7);
          }
        });
      for (let k = 0; k < 3; k++) {
        const a = (k * VOLTA) / 3 + semente;
        g.save();
        g.translate(x + Math.cos(a) * r * 0.62, yy + Math.sin(a) * r * 0.44);
        g.rotate(a + 1.8);
        roupa((k + semente) % 3, tecidos[(k + semente) % 5], 0.8);
        g.restore();
      }
    });
  garoa(g, 1031, 100, 0.2);
}

/** 5-3: o vale alagado pela chuva grossa: telhados e copas saindo da água, barquinhos e uma ponte partida. */
function alagado(g: G) {
  base(g, '#76603F', ['rgba(185,160,110,.3)', 'rgba(40,28,18,.35)'], 1041); // água barrenta de enchente
  espalhar(1043, 92, 84, (x, y, t) => {
    const l = 10 + t() * 16;
    risco(g, 'rgba(240,225,180,.32)', 2, () => {
      g.moveTo(x - l, y);
      g.quadraticCurveTo(x - l / 2, y - 6, x, y);
      g.quadraticCurveTo(x + l / 2, y + 6, x + l, y);
    });
  });
  // o que sobrou de terra: cada morro tem um formato e um lugar
  const morro = (x: number, y: number, rx: number, ry: number, semente: number) => volta(g, y, (yy) => {
    const acaso = sorteio(semente);
    const pontos = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * VOLTA, r = 0.78 + acaso() * 0.34;
      return [x + Math.cos(a) * rx * r, yy + Math.sin(a) * ry * r];
    });
    // começa no meio do último lado e arredonda cada canto até o meio do lado seguinte
    const meioDe = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
    const contorno = () => {
      g.moveTo(...meioDe(pontos[10], pontos[0]));
      pontos.forEach((ponto, i) => g.quadraticCurveTo(ponto[0], ponto[1], ...meioDe(ponto, pontos[(i + 1) % 11])));
      g.closePath();
    };
    elipse(g, x, yy + 8, rx * 1.28, ry * 1.25, 'rgba(180,220,230,.2)', false);
    forma(g, '#6E7A5A', contorno, rx, x, yy);
  });
  morro(46, 130, 104, 92, 5);
  morro(352, 420, 96, 130, 8);
  morro(88, 700, 118, 76, 13);
  morro(318, 915, 84, 66, 21);
  // copas e telhados com água pelo pescoço
  const copas = (x: number, y: number, r: number) => volta(g, y, (yy) => {
    elipse(g, x, yy + r * 0.7, r * 1.3, r * 0.5, 'rgba(190,225,235,.35)', false);
    fofura(g, '#4F6A4C', [[x - r * 0.6, yy + 3, r * 0.7], [x + r * 0.6, yy + 3, r * 0.7], [x, yy - r * 0.5, r * 0.85]], 'rgba(30,28,30,.6)', 2);
  });
  for (const [x, y, r] of [[34, 108, 22], [84, 150, 17], [372, 380, 20], [344, 462, 24], [60, 690, 19], [128, 724, 15], [214, 250, 14], [180, 850, 16]] as const) copas(x, y, r);
  for (const [x, y, cor] of [[96, 96, '#8A5A5C'], [338, 344, '#55707A'], [252, 600, '#80684E'], [110, 672, '#655A7E'], [320, 892, '#8A5A5C'], [292, 140, '#80684E']] as const)
    volta(g, y, (yy) => {
      elipse(g, x, yy + 20, 40, 11, 'rgba(190,225,235,.35)', false);
      forma(g, '#B9AC98', () => g.rect(x - 22, yy, 44, 18), 30, x, yy + 9);
      forma(g, cor, () => {
        g.moveTo(x - 30, yy + 2);
        g.lineTo(x, yy - 26);
        g.lineTo(x + 30, yy + 2);
        g.closePath();
      }, 30, x, yy - 10);
      elipse(g, x, yy + 9, 5, 5, '#FFE39A');
    });
  // a ponte partida no meio
  for (const [x0, y0, x1, y1] of [[0, 300, 128, 338], [220, 366, 300, 390]] as const)
    volta(g, y0, (yy) => {
      const dy = yy - y0, passos = Math.round((x1 - x0) / 18);
      for (let k = 0; k < passos; k++) {
        const x = x0 + ((x1 - x0) * k) / passos, y = y0 + dy + ((y1 - y0) * k) / passos;
        forma(g, '#8A6E52', () => g.roundRect(x, y - 17, 13, 34, 3), 14, x + 6, y);
      }
    });
  // os barquinhos, com o rastro na água
  for (const [x, y, giro] of [[232, 200, 0.5], [160, 520, -0.7], [250, 772, 0.2]] as const)
    volta(g, y, (yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(giro);
      risco(g, 'rgba(210,240,250,.4)', 2.5, () => {
        for (const lado of [-1, 1]) {
          g.moveTo(lado * 12, 20);
          g.quadraticCurveTo(lado * 30, 46, lado * 36, 74);
        }
      });
      forma(g, '#A8784E', () => {
        g.moveTo(0, -34);
        g.quadraticCurveTo(24, -8, 15, 28);
        g.lineTo(-15, 28);
        g.quadraticCurveTo(-24, -8, 0, -34);
      }, 30, 0, 0);
      for (const by of [-8, 12]) forma(g, '#D8C39A', () => g.rect(-13, by, 26, 6), 12, 0, by + 3);
      g.restore();
    });
  // as cortinas da chuva grossa
  for (const [x, y, largo] of [[40, 60, 90], [260, 480, 100], [120, 800, 80]] as const)
    volta(g, y, (yy) => {
      for (let k = 0; k < largo; k += 9)
        risco(g, 'rgba(200,220,250,.3)', 2.4, () => {
          g.moveTo(x + k, yy + (k % 27));
          g.lineTo(x + k - 26, yy + 92 + (k % 36));
        });
    });
  garoa(g, 1049, 170);
}

/** 5-4: o concerto na tempestade: um teclado gigante serpenteando, tambores sobre as nuvens, claves e raios. */
function pautas(g: G) {
  base(g, '#2D2A48', ['rgba(110,90,170,.3)', 'rgba(5,4,18,.4)'], 1061);
  // os clarões ao longe
  for (const [x, y, r] of [[60, 130, 150], [340, 430, 170], [90, 760, 130]] as const)
    volta(g, y, (yy) => {
      const luz = g.createRadialGradient(x, yy, 0, x, yy, r);
      luz.addColorStop(0, 'rgba(255,244,190,.3)');
      luz.addColorStop(1, 'rgba(255,244,190,0)');
      g.fillStyle = luz;
      g.fillRect(x - r, yy - r, r * 2, r * 2);
    });
  // as fitas de pauta que atravessam de lado a lado, por trás do teclado
  for (const [y, giro] of [[96, 1], [430, -1], [612, 1], [905, -1]] as const)
    volta(g, y, (yy) => {
      const fio = (x: number) => yy + Math.sin((x / W) * VOLTA * 1.2) * 34 * giro;
      for (let k = -2; k <= 2; k++)
        risco(g, 'rgba(195,185,240,.34)', 1.8, () => {
          for (let x = -10; x <= W + 10; x += 10) {
            if (x === -10) g.moveTo(x, fio(x) + k * 9);
            else g.lineTo(x, fio(x) + k * 9);
          }
        });
      for (let x = 34, i = 0; x < W; x += 66, i++) {
        const ny = fio(x) + ((i % 5) - 2) * 9;
        elipse(g, x, ny, 8, 6, '#B8AEE0');
        risco(g, '#B8AEE0', 2.6, () => {
          g.moveTo(x + 7, ny);
          g.lineTo(x + 7, ny - 25);
          if (i % 2) g.lineTo(x + 40, fio(x + 33) + (((i + 1) % 5) - 2) * 9 - 25);
          else g.quadraticCurveTo(x + 19, ny - 19, x + 15, ny - 9);
        });
      }
    });
  // o teclado gigante: 42 teclas fecham a volta certinho (6 oitavas)
  const meio = (y: number) => 200 + Math.sin((y / H) * VOLTA) * 92;
  const passo = H / 42;
  const tecla = (y0: number, y1: number, de: number, ate: number, cor: string) => {
    g.fillStyle = cor;
    g.strokeStyle = 'rgba(30,22,44,.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(meio(y0) + de, y0);
    g.lineTo(meio(y0) + ate, y0);
    g.lineTo(meio(y1) + ate, y1);
    g.lineTo(meio(y1) + de, y1);
    g.closePath();
    g.fill();
    g.stroke();
  };
  for (let i = -2; i < 45; i++) tecla(i * passo, (i + 1) * passo, -52, 52, i % 2 ? '#8F89A8' : '#9A94B4');
  for (let i = -2; i < 45; i++) {
    const nota = ((i % 7) + 7) % 7;
    if (nota !== 2 && nota !== 6) tecla((i + 0.68) * passo, (i + 1.32) * passo, -52, 10, '#2A2440');
  }
  // os tambores, cada um na sua nuvem, com o raio batendo
  for (const [x, y, r] of [[64, 270, 34], [336, 120, 24], [342, 760, 38], [66, 880, 22]] as const)
    volta(g, y, (yy) => {
      elipse(g, x + 8, yy + r + 22, r * 1.8, r * 0.7, 'rgba(10,6,24,.4)', false);
      fofura(g, '#5A5478', [[x - r, yy + r * 0.8, r * 0.8], [x, yy + r * 0.9, r], [x + r, yy + r * 0.8, r * 0.75]], 'rgba(20,14,34,.7)', 2);
      forma(g, '#8A4A52', () => g.roundRect(x - r, yy - r * 0.4, r * 2, r * 1.1, 8), r, x, yy);
      risco(g, 'rgba(240,215,150,.7)', 2, () => {
        for (let k = 0; k < 4; k++) {
          g.moveTo(x - r + (k * r) / 2, yy - r * 0.2);
          g.lineTo(x - r + (k * r) / 2 + r / 4, yy + r * 0.62);
          g.lineTo(x - r + ((k + 1) * r) / 2, yy - r * 0.2);
        }
      });
      elipse(g, x, yy - r * 0.4, r, r * 0.38, '#C9BFA8');
      risco(g, 'rgba(255,240,170,.85)', 4, () => {
        g.moveTo(x + r * 0.7, yy - r * 2.7);
        g.lineTo(x + r * 0.1, yy - r * 1.6);
        g.lineTo(x + r * 0.5, yy - r * 1.5);
        g.lineTo(x, yy - r * 0.45);
      });
    });
  // as claves grandes
  for (const [x, y, e] of [[62, 545, 1.25], [346, 320, 0.95]] as const)
    volta(g, y, (yy) => {
      for (const [cor, largura] of [['rgba(30,18,40,.6)', 10], ['#C9A45E', 6]] as const)
        risco(g, cor, largura * e, () => {
          g.moveTo(x + 2 * e, yy + 6 * e);
          g.bezierCurveTo(x - 22 * e, yy + 4 * e, x - 14 * e, yy - 30 * e, x + 10 * e, yy - 24 * e);
          g.bezierCurveTo(x + 36 * e, yy - 16 * e, x + 28 * e, yy + 30 * e, x - 4 * e, yy + 28 * e);
          g.bezierCurveTo(x - 44 * e, yy + 24 * e, x - 34 * e, yy - 24 * e, x - 4 * e, yy - 48 * e);
          g.bezierCurveTo(x + 24 * e, yy - 70 * e, x + 10 * e, yy - 104 * e, x - 4 * e, yy - 78 * e);
          g.lineTo(x + 8 * e, yy + 52 * e);
          g.bezierCurveTo(x + 10 * e, yy + 68 * e, x - 12 * e, yy + 68 * e, x - 14 * e, yy + 54 * e);
        });
    });
  garoa(g, 1069, 110, 0.18);
}

/** 5-5: o olho: céu calmo no meio e as quatro estações girando em volta. */
function olhoDoFuracao(g: G) {
  base(g, '#3C4660', ['rgba(130,140,180,.3)', 'rgba(15,12,30,.3)'], 1081);
  // o meio calmo, mais claro
  const meio = g.createLinearGradient(60, 0, 340, 0);
  meio.addColorStop(0, 'rgba(150,190,215,0)');
  meio.addColorStop(0.5, 'rgba(150,190,215,.6)');
  meio.addColorStop(1, 'rgba(150,190,215,0)');
  g.fillStyle = meio;
  g.fillRect(60, 0, 280, H);
  // os aros do olho, um depois do outro
  for (const y of [125, 625]) volta(g, y, (yy) => {
    for (const [r, a] of [[118, 0.4], [86, 0.3], [54, 0.22]] as const)
      risco(g, `rgba(235,245,255,${a})`, 7, () => {
        g.ellipse(200, yy, r, r * 0.7, 0, 0.3, 2.5);
        g.moveTo(200 - Math.cos(0.3) * r, yy - Math.sin(0.3) * r * 0.7);
        g.ellipse(200, yy, r, r * 0.7, 0, Math.PI + 0.3, Math.PI + 2.5);
      });
  });
  // o vento que leva um pouco de cada estação, de uma ilha à outra
  const curso = (y: number) => 200 + Math.sin((y / H) * VOLTA * 2 + 2.2) * 96;
  for (const [cor, largura] of [['rgba(235,245,255,.1)', 74], ['rgba(235,245,255,.16)', 34]] as const)
    risco(g, cor, largura, () => {
      for (let y = -60; y <= H + 60; y += 10) {
        if (y === -60) g.moveTo(curso(y), y);
        else g.lineTo(curso(y), y);
      }
    });
  const acaso = sorteio(1087);
  for (let y = 6; y < H; y += 13) {
    const x = curso(y) + (acaso() - 0.5) * 62;
    const estacao = Math.floor(y / (H / 4));
    const giro = acaso() * VOLTA;
    volta(g, y, (yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(giro);
      if (estacao === 0) elipse(g, 0, 0, 6, 4, '#C98AA0');
      else if (estacao === 1) elipse(g, 0, 0, 4, 4, '#D9B45A');
      else if (estacao === 2) elipse(g, 0, 0, 8, 4.5, giro > 3 ? '#B06A44' : '#A8854A');
      else risco(g, '#EEF6FA', 2.2, () => {
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          g.moveTo(-Math.cos(a) * 6, -Math.sin(a) * 6);
          g.lineTo(Math.cos(a) * 6, Math.sin(a) * 6);
        }
      });
      g.restore();
    });
  }
  // as estações em ilhas, dos dois lados: primavera, verão, outono e inverno
  const ilha = (x: number, y: number, chao: string, enfeite: (x: number, y: number, i: number) => void) =>
    volta(g, y, (yy) => {
      elipse(g, x + 12, yy + 18, 74, 66, 'rgba(15,12,30,.3)', false);
      forma(g, chao, () => {
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * VOLTA;
          const px = x + Math.cos(a) * 70, py = yy + Math.sin(a) * 68;
          if (!i) g.moveTo(px, py);
          else g.quadraticCurveTo(x + Math.cos(a - 0.3) * 90, yy + Math.sin(a - 0.3) * 86, px, py);
        }
      }, 80, x, yy);
      for (let i = 0; i < 9; i++) enfeite(x + Math.cos(i * 2.4) * (12 + i * 5), yy + Math.sin(i * 2.4) * (12 + i * 5), i);
    });
  ilha(34, 130, '#6E8A60', (x, y, i) => fofura(g, i % 2 ? '#B87890' : '#C9BFA8', [[x - 4, y, 5], [x + 4, y, 5], [x, y - 4, 5]], 'rgba(43,29,23,.5)', 1.6));
  ilha(368, 370, '#A08A64', (x, y, i) => (i ? elipse(g, x, y, 9, 4, '#C4AC78', false) : elipse(g, x, y, 17, 17, '#C99A4A')));
  ilha(32, 630, '#8A6450', (x, y, i) => {
    g.save();
    g.translate(x, y);
    g.rotate(i * 1.3);
    elipse(g, 0, 0, 10, 5.5, ['#B06A44', '#A8854A', '#8A4A4A'][i % 3]);
    g.restore();
  });
  ilha(366, 870, '#A9BCC8', (x, y) => risco(g, '#EEF6FA', 2.6, () => {
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      g.moveTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8);
      g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    }
  }));
}

export const chaosDaTempestade = { chuva1: cidade, chuva2: quintais, chuva3: alagado, chuva4: pautas, chuva5: olhoDoFuracao };
