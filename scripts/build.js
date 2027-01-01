#!/usr/bin/env node

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_HTML = path.join(DIST_DIR, 'index.html');

// Datos que viajan dentro del HTML. dist/ no lleva la carpeta data/: lo que se publica va cifrado con la clave.
const EMBEDDED_DATA = {
  TLM_ADS_DATA: 'data/tlm-ads-2026.json',
  TLM_ADS_DAILY: 'data/tlm-ads-daily.json',
  TLM_REPORT_DATA: 'data/tlm-report-2026.json',
  TLM_BITACORA: 'data/tlm-bitacora-2026.json',
  TLM_DRIVE_REPORTS: 'data/tlm-drive-reports.json',
};

function readFile(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

// GitHub Pages no tiene Basic Auth: con TLM_PAGE_PASSWORD el tablero se cifra (AES-256-GCM, llave
// PBKDF2-SHA256) dentro de deploy/pages-gate.html, que lo descifra en el navegador con la clave.
// La salida es compatible con WebCrypto: el tag de GCM va pegado al final del texto cifrado.
const PBKDF2_ITERATIONS = 600000;

function encryptPage(html, password) {
  // Sal fija por marca (no es secreta): la llave que recuerda el navegador sigue sirviendo despues de cada
  // publicacion y solo deja de servir cuando cambia la clave. El iv si es nuevo en cada build.
  const salt = crypto.createHash('sha256').update('lr-gate:tlm').digest().subarray(0, 16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(password.normalize('NFC'), salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(html, 'utf8'), cipher.final(), cipher.getAuthTag()]);
  const payload = JSON.stringify({
    iterations: PBKDF2_ITERATIONS,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    data: data.toString('base64'),
  });
  const template = readFile('deploy/pages-gate.html');
  if (template.split('__PAYLOAD__').length !== 2) throw new Error('deploy/pages-gate.html debe contener __PAYLOAD__ exactamente una vez');
  return template.replace('__PAYLOAD__', () => payload).replace(/\r\n?/g, '\n');
}

function main() {
  let html = readFile('index.html');
  const css = readFile('css/dashboard.css').replaceAll('../assets/', 'assets/');

  // Reemplazos con funcion: evitan que un "$" del codigo o de los datos se lea como patron de String.replace.
  html = html.replace(/<link rel="stylesheet" href="css\/dashboard\.css(?:\?[^"]*)?">/, () => `<style>${css}</style>`);
  html = html.replace(/<script src="js\/([\w-]+\.js)(?:\?[^"]*)?"><\/script>/g, (_, file) => `<script>${readFile(`js/${file}`)}</script>`);
  // Un css o js local que no se incruste quedaria roto: dist/ solo lleva lo de abajo.
  if (/<link rel="stylesheet" href="(?!https:)|<script src="(?!https:)/.test(html)) {
    throw new Error('index.html carga un css o js local que el build no incrusta');
  }

  // '\\u003c' es el texto < (no el caracter <): un "</script>" en los datos cerraria el <script>.
  const data = Object.entries(EMBEDDED_DATA)
    .map(([name, file]) => `window.${name} = ${JSON.stringify(JSON.parse(readFile(file))).replace(/</g, '\\u003c')};`)
    .join('');
  html = html.replace('</head>', () => `<script>${data}</script></head>`);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const password = process.env.TLM_PAGE_PASSWORD || '';
  fs.writeFileSync(DIST_HTML, password ? encryptPage(html, password) : html, 'utf8');
  if (password) console.log('[build] dist/index.html cifrado con TLM_PAGE_PASSWORD');
  else console.warn('[build] sin TLM_PAGE_PASSWORD: dist/index.html queda sin clave (solo para uso local)');

  // Lo unico legible sin clave: la hora del ultimo barrido, para que el boton "Actualizar" sepa cuando recargar.
  const { syncedAt = '', generatedAt = '' } = JSON.parse(readFile(EMBEDDED_DATA.TLM_ADS_DATA));
  fs.writeFileSync(path.join(DIST_DIR, 'version.json'), JSON.stringify({ syncedAt: syncedAt || generatedAt }), 'utf8');

  fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST_DIR, 'assets'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'CNAME'), path.join(DIST_DIR, 'CNAME'));
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');

  console.log(`[build] escrito dist/index.html (${(fs.statSync(DIST_HTML).size / 1024).toFixed(1)} KB)`);
}

try {
  main();
} catch (error) {
  console.error('[build] error:', error.message);
  process.exit(1);
}
