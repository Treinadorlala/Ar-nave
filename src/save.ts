/** Baixar e carregar o save: o progresso vai para um arquivo que a pessoa guarda. */
import { exportarSave, importarSave } from './progresso';

export function baixarSave(avisar: (recado: string) => void) {
  const nome = `arcrafit-save-${new Date().toLocaleDateString('sv')}.json`;
  const arquivo = new File([exportarSave()], nome, { type: 'application/json' });
  // no iPhone instalado o download comum falha; a folha de compartilhar salva em Arquivos
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios && navigator.canShare?.({ files: [arquivo] })) {
    void navigator.share({ files: [arquivo] }).then(
      () => avisar('Save enviado.'),
      () => avisar('Nada foi salvo.'),
    );
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  avisar(`Procure nos Downloads:\n${nome}`);
}

/** Abre a escolha de arquivo. Precisa ser chamado num toque da pessoa. */
export function carregarSave(avisar: (deu: boolean) => void) {
  const campo = document.createElement('input');
  campo.type = 'file';
  campo.accept = '.json,application/json';
  campo.onchange = () => {
    const arquivo = campo.files?.[0];
    if (!arquivo) return;
    // um save de verdade tem poucos KB
    if (arquivo.size > 200_000) return avisar(false);
    void arquivo.text().then(
      (texto) => avisar(importarSave(texto)),
      () => avisar(false),
    );
  };
  campo.click();
}
