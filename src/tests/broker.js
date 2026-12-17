const aedes = require('aedes')(), http = require('http'), ws = require('websocket-stream');
const srv = http.createServer(); ws.createServer({server: srv}, aedes.handle); srv.listen(8883, () => console.log('broker on ws://localhost:8883'));
