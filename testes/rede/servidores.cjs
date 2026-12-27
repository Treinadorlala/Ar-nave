/** Ponte MQTT (8888) e encontro PeerJS (9000) na própria máquina. */
const { createServer } = require('node:http');
const { WebSocketServer, createWebSocketStream } = require('ws');
const aedes = require('aedes')();
const { PeerServer } = require('peer');

const http = createServer();
new WebSocketServer({ server: http }).on('connection', (ws) => aedes.handle(createWebSocketStream(ws)));
http.listen(8888, '127.0.0.1', () => console.log('ponte pronta'));
PeerServer({ port: 9000, path: '/', host: '127.0.0.1' }, () => console.log('encontro pronto'));
