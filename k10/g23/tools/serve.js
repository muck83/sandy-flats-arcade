/* Serve the repo for the length of one command, then stop (no background server needed).
   Usage: node g23/tools/serve.js <port> <command> [args...]
   The command gets G23_URL=http://localhost:<port>/ in its environment, e.g.
     node g23/tools/serve.js 8766 node g23/tools/walk.js g8-slope adaptive /tmp/out g801 */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..', '..'), port = +process.argv[2] || 8766;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
srv.listen(port, () => {
  const c = spawn(process.argv[3], process.argv.slice(4), { stdio: 'inherit', env: Object.assign({}, process.env, { G23_URL: 'http://localhost:' + port + '/' }) });
  c.on('exit', (code) => { srv.close(); process.exit(code || 0); });
});
