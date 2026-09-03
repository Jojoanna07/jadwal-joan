/**
 * server.js - Server Lokal Ringan untuk Membuka Aplikasi Jadwal di HP Joan
 * Berjalan langsung dengan Node.js bawaan tanpa perlu install package tambahan.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 8080;

// Cari alamat IP lokal laptop (WiFi)
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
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
  console.log('📱 APLIKASI JADWAL PRIBADI JOAN BERJALAN!');
  console.log('====================================================');
  console.log(`\n💻 Akses di Laptop: http://localhost:${PORT}`);
  console.log(`\n📱 Akses di HP Kamu (Pastikan terhubung ke WiFi kos):`);
  if (allIPs.length > 0) {
    allIPs.forEach(item => {
      console.log(`👉 http://${item.ip}:${PORT}  (${item.name})`);
    });
  } else {
    console.log(`👉 http://localhost:${PORT}`);
  }
  console.log('\n💡 TIPS: Buka salah satu link di atas di Chrome/Safari HP,');
  console.log('lalu klik "Tambahkan ke Layar Utama" (Add to Home Screen)');
  console.log('agar aplikasi tampil mandiri seperti aplikasi asli!');
  console.log('====================================================');
  console.log('Tekan Ctrl + C untuk menghentikan server.\n');
});
