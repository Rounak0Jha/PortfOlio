import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const base = fileURLToPath(new URL('.', import.meta.url)), root = resolve(base, process.argv.includes('--dist') ? 'dist' : '.');
const port = Number(process.env.PORT || 5173);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json' };
http.createServer((req, res) => { try {
    const u = new URL(req.url, 'http://localhost');
    let name = decodeURIComponent(u.pathname);
    if (name.endsWith('/'))
        name += 'index.html';
    const file = resolve(root, '.' + name);
    if (!file.startsWith(root + sep) || !types[extname(file)]) {
        res.writeHead(404).end('Not found');
        return;
    }
    const st = statSync(file);
    if (!st.isFile())
        throw Error();
    const mime = types[extname(file)];
    let start = 0, end = st.size - 1, status = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m) {
        if (m[1]) {
            start = Number(m[1]);
            end = m[2] ? Math.min(end, Number(m[2])) : end;
        }
        else if (m[2])
            start = Math.max(0, st.size - Number(m[2]));
        if (start > end || start < 0) {
            res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end();
            return;
        }
        status = 206;
    }
    res.writeHead(status, { 'Content-Type': mime, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', ...(status === 206 ? { 'Content-Range': `bytes ${start}-${end}/${st.size}` } : {}) });
    if (req.method === 'HEAD')
        res.end();
    else
        createReadStream(file, { start, end }).pipe(res);
}
catch {
    res.writeHead(404).end('Not found');
} }).listen(port, '0.0.0.0', () => console.log(`Portfolio V12.1: http://localhost:${port}\nPress Ctrl+C to stop.`));
