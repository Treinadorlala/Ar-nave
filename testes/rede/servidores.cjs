/** Ponte MQTT (8888), encontro PeerJS (9000) e retransmissão TURN (3479) na própria máquina. */
const { createServer } = require('node:http');
const { WebSocketServer, createWebSocketStream } = require('ws');
const aedes = require('aedes')();
const { PeerServer } = require('peer');
const Turn = require('node-turn');

const http = createServer();
new WebSocketServer({ server: http }).on('connection', (ws) => aedes.handle(createWebSocketStream(ws)));
http.listen(8888, '127.0.0.1', () => console.log('ponte pronta'));
PeerServer({ port: 9000, path: '/', host: '127.0.0.1' }, () => console.log('encontro pronto'));

// retransmissão (TURN) local, para testar o caminho pelo servidor
new Turn({ authMech: 'long-term', credentials: { teste: 'teste' }, realm: 'teste', listeningPort: 3479, listeningIps: ['127.0.0.1'], relayIps: ['127.0.0.1'], debugLevel: 'ERROR' }).start();
