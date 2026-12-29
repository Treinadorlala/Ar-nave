# Servidor de retransmissão na Cloudflare

Para quando dois celulares não conseguem se falar direto (dois Androids no mesmo Wi-Fi, por exemplo). Você faz uma vez só. Quem joga não configura nada.

Os nomes dos menus podem estar um pouco diferentes no seu painel. Se não achar algum, mande uma foto da tela.

1. Abra dash.cloudflare.com e crie uma conta gratuita.

2. No menu, entre em Realtime e depois em TURN Server. Toque em Create e dê o nome arkraft.
   Vão aparecer dois códigos: Turn Token ID e API Token. Guarde os dois; o segundo pode aparecer só essa vez.

3. No menu, entre em Workers & Pages (às vezes fica dentro de Compute). Toque em Create, escolha o modelo Hello World, dê o nome arkraft-turn e toque em Deploy.

4. Toque em Edit code. Apague tudo, cole o conteúdo do arquivo cloudflare-worker.js e toque em Deploy.

5. Volte ao Worker, entre em Settings e depois em Variables and Secrets. Toque em Add, escolha o tipo Secret e crie os dois:
   - nome TURN_KEY_ID, valor: o Turn Token ID
   - nome TURN_KEY_API_TOKEN, valor: o API Token
   Toque em Deploy.

6. Abra o endereço do Worker (termina em workers.dev). Tem que aparecer: ArKraft: servidor funcionando.

7. Mande na conversa só o endereço do Worker. Nunca mande o Turn Token ID nem o API Token.

Custo: os primeiros 1.000 GB por mês são grátis. O jogo gasta perto de 0,3 GB por hora para cada convidado que usar o servidor.
