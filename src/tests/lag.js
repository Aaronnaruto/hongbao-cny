// laggy relay in front of the local broker: 250 ms each way, 400 ms connect handshake, and /cut drops every connection
const net = require('net'), http = require('http'); const socks = new Set();
net.createServer(c => { const s = net.connect(8883, '127.0.0.1'); socks.add(c); socks.add(s);
  const pipe = (a, b) => a.on('data', d => setTimeout(() => { if (!b.destroyed) b.write(d); }, 250));
  setTimeout(() => { pipe(c, s); pipe(s, c); }, 400);
  const kill = () => { c.destroy(); s.destroy(); socks.delete(c); socks.delete(s); }; c.on('close', kill); s.on('close', kill); c.on('error', kill); s.on('error', kill);
}).listen(8890);
http.createServer((q, r) => { let n = 0; for (const x of socks) { x.destroy(); n++; } socks.clear(); r.end('cut ' + n); }).listen(8891, () => console.log('lag relay ws://localhost:8890, cut via :8891'));
