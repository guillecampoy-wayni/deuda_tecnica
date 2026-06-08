#!/usr/bin/env node
/**
 * new-area.js — Crea una nueva área de deuda técnica interactivamente.
 * Uso: node new-area.js
 *
 * Genera el directorio y README.md con la estructura estándar,
 * listo para completar y luego ejecutar: node build.js
 */

const fs       = require('fs');
const path     = require('path');
const readline = require('readline');

const ROOT = __dirname;
const TODAY = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question, defaultVal) {
  return new Promise(resolve => {
    const hint = defaultVal ? ' [' + defaultVal + ']' : '';
    rl.question(question + hint + ': ', answer => {
      resolve(answer.trim() || defaultVal || '');
    });
  });
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // quitar tildes
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function nextAreaNumber() {
  const dirs = fs.readdirSync(ROOT)
    .filter(d => /^\d{2}-/.test(d))
    .sort()
    .filter(d => fs.statSync(path.join(ROOT, d)).isDirectory());
  if (!dirs.length) return '01';
  const last = dirs[dirs.length - 1].match(/^(\d+)/)[1];
  return String(parseInt(last, 10) + 1).padStart(2, '0');
}

function buildReadme(num, title, slug, objetivo, responsable) {
  return [
    '# ' + num + ' · ' + title,
    '',
    '[← Volver al índice](../README.md)',
    '',
    '## Objetivo',
    '',
    objetivo,
    '',
    '## Ítems',
    '',
    '| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |',
    '|---|------|--------|-----------|-------|-------------|--------------|',
    '| 1 | Primer ítem | ⏳ To do | Media | — | Descripción del ítem | — |',
    '',
    '## Decisiones pendientes',
    '',
    '- [ ] Decisión pendiente de tomar',
    '',
    '## Dependencias externas',
    '',
    '- Ninguna',
    '',
    '## Historial de cambios',
    '',
    '| Fecha | Cambio | Responsable |',
    '|-------|--------|-------------|',
    '| ' + TODAY + ' | Creación del documento | ' + responsable + ' |',
  ].join('\n');
}

async function main() {
  console.log('\n=== Nueva área de deuda técnica ===\n');

  const suggested = nextAreaNumber();

  const num         = await ask('Número de área (ej: 18)', suggested);
  const title       = await ask('Título del área (ej: Plan de Accesibilidad)');
  if (!title) { console.log('El título es obligatorio.'); rl.close(); return; }

  const slugDefault = slugify(title);
  const slugInput   = await ask('Slug del directorio', slugDefault);
  const slug        = slugify(slugInput) || slugDefault;

  const objetivo    = await ask('Objetivo (una línea descriptiva)', 'A completar.');
  const responsable = await ask('Responsable (nombre)', 'Equipo');

  const dirName = num + '-' + slug;
  const dirPath = path.join(ROOT, dirName);

  if (fs.existsSync(dirPath)) {
    console.log('\n⚠️  El directorio "' + dirName + '" ya existe. Abortando.');
    rl.close();
    return;
  }

  fs.mkdirSync(dirPath);
  const content = buildReadme(num, title, slug, objetivo, responsable);
  fs.writeFileSync(path.join(dirPath, 'README.md'), content, 'utf8');

  console.log('\n✅ Área creada: ' + dirName + '/README.md');
  console.log('   Título    : ' + title);
  console.log('   Objetivo  : ' + objetivo);
  console.log('   Responsable: ' + responsable);

  const runBuild = await ask('\n¿Regenerar index.html ahora? (s/n)', 's');
  if (runBuild.toLowerCase() === 's' || runBuild === '') {
    rl.close();
    console.log('\nEjecutando build.js...\n');
    require('./build.js');
  } else {
    console.log('\nListo. Cuando quieras, ejecutá: node build.js');
    rl.close();
  }
}

main().catch(err => {
  console.error(err);
  rl.close();
  process.exit(1);
});
