import { mkdirSync, cpSync, copyFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const base = fileURLToPath(new URL('.', import.meta.url)), dist = join(base, 'dist');
rmSync(dist, { force: true, recursive: true });
mkdirSync(dist, { recursive: true });
for (const f of ['index.html', 'styles.css', 'app.js'])
    copyFileSync(join(base, f), join(dist, f));
cpSync(join(base, 'public'), join(dist, 'public'), { recursive: true });
console.log('Static production build created in dist/');
