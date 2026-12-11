/**
 * scripts/local-server.js - Server Lokal untuk Akses HP via WiFi
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 8080;
const ROOT_DIR = path.join(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  let filePath = path.join(ROOT_DIR, reqPath === '/' ? 'index.html' : reqPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Berkas tidak ditemukan: 404');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Server Error: ' + err.code);
      }
    } else {
      res.writeHead(200, { 
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content, 'utf-8');
    }
  });
});

function getAllLocalIPs() {
  const interfaces = os.networkInterfaces();
  const list = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        list.push({ name, ip: iface.address });
      }
    }
  }
  return list;
}

const allIPs = getAllLocalIPs();

server.listen(PORT, '0.0.0.0', () => {
  console.log('====================================================');
  console.log('📱 APLIKASI JADWAL PRIBADI JOAN (SERVER LOKAL)');
  console.log('====================================================');
  console.log(`\n💻 Akses di Laptop: http://localhost:${PORT}`);
  console.log(`\n📱 Akses di HP Kamu (Pastikan di WiFi yang sama):`);
  if (allIPs.length > 0) {
    allIPs.forEach(item => {
      console.log(`👉 http://${item.ip}:${PORT}  (${item.name})`);
    });
  }
  console.log('====================================================\n');
});
