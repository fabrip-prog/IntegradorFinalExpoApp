// Genera docs/privacidad.html, docs/terminos.html y docs/eliminar-cuenta.html desde src/legal/textos.js.
// Uso: npm run legales   (después se publica la carpeta docs/ con GitHub Pages)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// textos.js lee process.env; acá se usa el .env si existe
try {
  const env = await readFile(path.join(raiz, '.env'), 'utf8');
  for (const linea of env.split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}

const { PRIVACIDAD, TERMINOS, BORRADO, ACTUALIZADO } = await import(
  pathToFileURL(path.join(raiz, 'src/legal/textos.js')).href
);

const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function pagina(docu) {
  const cuerpo = docu.secciones
    .map((s) => `<h2>${escapar(s.titulo)}</h2>\n${s.parrafos.map((p) => `<p>${escapar(p)}</p>`).join('\n')}`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapar(docu.titulo)} · FiestaApp</title>
<style>
body{margin:0;background:#0F1522;color:#E6EAF2;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 24px 80px}
h1{font-size:32px;line-height:1.15;margin:0 0 4px}h2{font-size:19px;margin:32px 0 8px;color:#9DB7FF}
p{color:#C9D1E3;margin:0 0 12px}.fecha{color:#9AA6BF;font-size:14px;margin-bottom:24px}
</style></head><body><main>
<h1>${escapar(docu.titulo)}</h1><p class="fecha">Última actualización: ${escapar(ACTUALIZADO)}</p>
${cuerpo}
</main></body></html>
`;
}

await mkdir(path.join(raiz, 'docs'), { recursive: true });
await writeFile(path.join(raiz, 'docs/privacidad.html'), pagina(PRIVACIDAD));
await writeFile(path.join(raiz, 'docs/terminos.html'), pagina(TERMINOS));
await writeFile(path.join(raiz, 'docs/eliminar-cuenta.html'), pagina(BORRADO));
console.log('Listo: docs/privacidad.html, docs/terminos.html y docs/eliminar-cuenta.html');
