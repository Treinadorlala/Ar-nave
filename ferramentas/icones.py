"""Desenha o ícone do app (a Pipoca) e grava os PNGs em public/. Só usa o Python padrão."""
import struct, zlib, pathlib

def cor(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
TINTA, CREME, TIJOLO, AGUA, BRANCO, AZUL = map(cor, ['#2B1D17', '#F2E3C2', '#B8432F', '#4E8F87', '#FFFFFF', '#33445A'])

# elipses em um quadro de 100x100, da mais funda para a da frente: (x, y, rx, ry, cor, contorno)
PECAS = [
    (50, 55, 40, 9, AGUA, 2.4), (12, 55, 6, 8, BRANCO, 2.4), (88, 55, 6, 8, BRANCO, 2.4),
    (50, 82, 18, 5, AGUA, 2.4), (50, 52, 20, 31, TIJOLO, 2.4),
    (42, 44, 6.5, 9, BRANCO, 2), (58, 44, 6.5, 9, BRANCO, 2), (43, 46, 3, 4, TINTA, 0), (59, 46, 3, 4, TINTA, 0),
    (50, 26, 14, 10, AZUL, 2.4), (50, 33, 18, 4, TINTA, 0), (50, 63, 8, 4.5, TINTA, 0), (50, 60.5, 9, 4, TIJOLO, 0),
]

def pixel(x, y, escala):
    x, y = 50 + (x - 50) / escala, 50 + (y - 50) / escala
    c = CREME
    for cx, cy, rx, ry, tom, borda in PECAS:
        if ((x - cx) / (rx + borda / 2)) ** 2 + ((y - cy) / (ry + borda / 2)) ** 2 > 1:
            continue
        dentro = ((x - cx) / (rx - borda / 2)) ** 2 + ((y - cy) / (ry - borda / 2)) ** 2 <= 1
        c = tom if dentro or not borda else TINTA
    return c

def png(caminho, lado, escala):
    linhas = bytearray()
    for j in range(lado):
        linhas.append(0)
        for i in range(lado):
            a = [pixel((i + dx) * 100 / lado, (j + dy) * 100 / lado, escala) for dx in (.25, .75) for dy in (.25, .75)]
            linhas.extend(sum(p[k] for p in a) // 4 for k in range(3))
    def bloco(tipo, dados):
        return struct.pack('>I', len(dados)) + tipo + dados + struct.pack('>I', zlib.crc32(tipo + dados))
    pathlib.Path(caminho).write_bytes(b'\x89PNG\r\n\x1a\n' + bloco(b'IHDR', struct.pack('>IIBBBBB', lado, lado, 8, 2, 0, 0, 0))
        + bloco(b'IDAT', zlib.compress(bytes(linhas), 9)) + bloco(b'IEND', b''))

png('public/icone-192.png', 192, 1.0)
png('public/icone-512.png', 512, 1.0)
png('public/icone-mascara.png', 512, 0.72)  # folga para o Android recortar em círculo
png('public/apple-touch-icon.png', 180, 0.92)
