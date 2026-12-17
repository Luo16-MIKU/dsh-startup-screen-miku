 'use strict';

/**
 * dsh-startup-screen-miku Miku Edition - zero-dependency local preview server.
 * Browsers refuse fetch()/WebAudio loading for file:// pages, so the preview
 * is served over loopback only. This process never writes plugin settings.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW = path.join(__dirname, 'index.html');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};
const ASSET = /^\/dsh-startup-miku\/asset\/(miku-(?:ja|en|zh)-0[1-6]|sfx-tick|sfx-ticks-run)\.mp3$/;

function send(res, status, headers, body) {
  res.writeHead(status, headers);
  res.end(res.req.method === 'HEAD' ? undefined : body);
}

function createPreviewServer() {
  return http.createServer((req, res) => {
    try {
      const method = req.method || 'GET';
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); } catch { return send(res, 400, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Bad URL'); }

      // Preview writes are draft-only. Never let this local server modify real DSH settings.
      if (pathname === '/dsh-startup-miku/config' || pathname === '/dsh-startup-miku/finish') {
        if (method !== 'POST') return send(res, 405, { 'Content-Type': 'application/json', Allow: 'POST' }, '{"ok":false}');
        req.resume();
        req.on('end', () => send(res, 200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, '{"ok":true,"preview":true,"persisted":false}'));
        return;
      }
      if (method !== 'GET' && method !== 'HEAD') return send(res, 405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }, 'Method not allowed');

      if (pathname === '/' || pathname === '/preview' || pathname === '/preview/' || pathname === '/preview/index.html') return sendFile(req, res, PREVIEW);
      if (pathname === '/favicon.ico') return send(res, 204, {});
      if (pathname === '/__preview/health') return send(res, 200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, JSON.stringify({ ok: true, plugin: 'dsh-startup-screen-miku', edition: 'Miku', preview: true }));

      let relative;
      const asset = pathname.match(ASSET);
      if (asset) relative = 'lib/assets/' + asset[1] + '.mp3';
      else if (pathname === '/preview/preview.js') relative = 'preview/preview.js';
      else if (pathname === '/preview/preview.css') relative = 'preview/preview.css';
      else if (pathname.startsWith('/lib/')) relative = pathname.slice(1);
      else return send(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not found');

      const file = path.resolve(ROOT, relative);
      const inside = path.relative(ROOT, file);
      if (inside.startsWith('..') || path.isAbsolute(inside) || (!inside.startsWith('lib' + path.sep) && !inside.startsWith('preview' + path.sep))) return send(res, 403, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Forbidden');
      return sendFile(req, res, file);
    } catch (error) {
      send(res, 500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Preview server error: ' + (error && error.message ? error.message : String(error)));
    }
  });
}

function sendFile(req, res, file) {
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) return send(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not found');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
    let start = 0;
    let end = stat.size - 1;
    let status = 200;
    if (req.headers.range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range.trim());
      if (!m || (m[1] === '' && m[2] === '')) return send(res, 416, { ...headers, 'Content-Range': 'bytes */' + stat.size }, '');
      if (m[1] === '') { const suffix = Number(m[2]); start = Math.max(0, stat.size - suffix); }
      else start = Number(m[1]);
      if (m[2] !== '') end = Math.min(end, Number(m[2]));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= stat.size || end < start) return send(res, 416, { ...headers, 'Content-Range': 'bytes */' + stat.size }, '');
      status = 206;
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  });
}

function openBrowser(url) {
  let command;
  let args;
  if (process.platform === 'win32') { command = process.env.ComSpec || 'cmd.exe'; args = ['/c', 'start', '', url]; }
  else if (process.platform === 'darwin') { command = 'open'; args = [url]; }
  else { command = 'xdg-open'; args = [url]; }
  try { const child = spawn(command, args, { stdio: 'ignore', detached: true }); child.on('error', () => {}); child.unref(); }
  catch { /* URL is already printed for manual opening. */ }
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  let port = Number(process.env.PREVIEW_PORT || argv.find((a, i) => argv[i - 1] === '--port') || 4173);
  if (!Number.isInteger(port) || port < 0 || port > 65535) { console.error('[preview] invalid port'); process.exit(2); }
  const server = createPreviewServer();
  let attempts = 0;
  server.on('error', error => {
    if (error.code === 'EADDRINUSE' && port !== 0 && attempts < 20) { port += 1; attempts += 1; server.listen(port, '127.0.0.1'); return; }
    console.error('[preview] ' + error.message);
    process.exitCode = 1;
  });
  server.on('listening', () => {
    const addr = server.address();
    const url = 'http://127.0.0.1:' + addr.port + '/preview/';
    console.log('');
    console.log('  dsh-startup-screen-miku Miku Edition · 实时预览');
    console.log('  ' + url);
    console.log('  仅本机回环可访问；预览中的草稿不会写入 DSH 配置。按 Ctrl+C 结束。');
    console.log('');
    if (!argv.includes('--no-open') && (argv.includes('--open') || process.env.PREVIEW_OPEN === '1')) openBrowser(url);
  });
  server.listen(port, '127.0.0.1');
}

module.exports = { createPreviewServer };
