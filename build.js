#!/usr/bin/env node
/**
 * build.js — Lee los README.md de cada área y regenera index.html
 * Uso: node build.js
 *
 * Lee columna "Fecha" (YYYY-MM-DD o YYYY-MM) en ítems completados para
 * generar el gráfico de evolución temporal.
 */

const fs   = require('fs');
const path = require('path');
const ROOT = __dirname;

// ── Parsear un README.md ───────────────────────────────────────────────────
function parseReadme(filePath) {
  const raw   = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split('\n');

  // Título
  const titleLine = lines.find(l => /^#\s+/.test(l));
  const title = titleLine
    ? titleLine.replace(/^#+\s+/, '').replace(/^\d+\s*[··]\s*/, '').trim()
    : path.basename(path.dirname(filePath));

  // Objetivo
  let obj = '';
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+Objetivo/.test(lines[i])) {
      for (let j = i + 1; j < lines.length; j++) {
        const l = lines[j].trim();
        if (l && !l.startsWith('#') && !l.startsWith('|')) { obj = l; break; }
      }
      break;
    }
  }

  // Items — parsear tabla
  const items = [];
  let inTable      = false;
  let headerParsed = false;
  const cols = { name:-1, status:-1, prio:-1, fecha:-1, desc:-1, deps:-1 };

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];

    if (/^##\s+[ÍI]tems/.test(l))                                  { inTable = true; continue; }
    if (inTable && /^##\s+/.test(l) && !/^##\s+[ÍI]tems/.test(l)) { inTable = false; }
    if (!inTable || !l.startsWith('|')) continue;

    const cells = l.split('|').map(c => c.trim()).filter((_, i) => i > 0);
    if (!cells.length) continue;

    // Separador (ignorar celdas vacías al final)
    if (cells.filter(c => c).every(c => /^[-:]+$/.test(c))) continue;

    // Cabecera
    if (!headerParsed) {
      cells.forEach((c, i) => {
        const cl = c.toLowerCase();
        if (/[íi]tem|nombre/.test(cl) && cols.name === -1) cols.name   = i;
        if (/estado/.test(cl))                              cols.status = i;
        if (/prioridad/.test(cl))                           cols.prio   = i;
        if (/fecha/.test(cl))                               cols.fecha  = i;
        if (/descrip/.test(cl))                             cols.desc   = i;
        if (/depend/.test(cl))                              cols.deps   = i;
      });
      headerParsed = true;
      continue;
    }

    const get = idx => (idx >= 0 && idx < cells.length) ? cells[idx] : '';

    // Estado
    const rawStatus = get(cols.status);
    let s = 'todo';
    if (/✅|Completado/i.test(rawStatus))       s = 'done';
    else if (/🔄|progreso/i.test(rawStatus))    s = 'wip';
    else if (/⏳|To do|Por hacer/i.test(rawStatus)) s = 'todo';
    else if (/🔴|Bloqueado/i.test(rawStatus))   s = 'blocked';

    // Prioridad
    const rawPrio = get(cols.prio);
    let p = '—';
    if (/Alta/i.test(rawPrio))        p = 'Alta';
    else if (/Media/i.test(rawPrio))  p = 'Media';
    else if (/Baja/i.test(rawPrio))   p = 'Baja';

    // Fecha
    const rawFecha = get(cols.fecha).replace(/^—$/, '').trim();
    // Normalizar a YYYY-MM (para agrupar mensualmente)
    let date = '';
    const mFull  = rawFecha.match(/(\d{4})-(\d{2})-(\d{2})/);
    const mMonth = rawFecha.match(/(\d{4})-(\d{2})/);
    if (mFull)        date = mFull[1]  + '-' + mFull[2];
    else if (mMonth)  date = mMonth[1] + '-' + mMonth[2];

    // Nombre
    const rawName = get(cols.name).replace(/\*\*/g, '').trim();
    if (!rawName || /^\d+$/.test(rawName) || /^[-:]+$/.test(rawName)) continue;

    const dep  = get(cols.deps).replace(/^—$/, '').trim();
    const desc = get(cols.desc).replace(/^—$/, '').trim();

    items.push({ n: rawName, s, p, d: desc, dep, date });
  }

  // Decisiones pendientes
  const dec = [];
  let inDec = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s+Decisiones/.test(l)) { inDec = true; continue; }
    if (inDec && /^##\s+/.test(l))  { inDec = false; continue; }
    if (inDec) {
      const m = l.match(/^-\s+\[[ x]\]\s+(.+)/);
      if (m) dec.push(m[1].trim());
    }
  }

  // Dependencias externas
  let extdep = '';
  let inExt  = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s+Dependencias\s+externas/i.test(l)) { inExt = true; continue; }
    if (inExt && /^##\s+/.test(l)) { inExt = false; continue; }
    if (inExt) {
      const m = l.match(/^-\s+(.+)/);
      if (m) { extdep = m[1].replace(/\*\*/g, '').trim(); break; }
    }
  }

  // Estado global
  let gs = 'todo';
  if (raw.includes('⚠️') && items.length <= 1) {
    gs = 'tbd';
  } else if (items.length && items.every(it => it.s === 'done')) {
    gs = 'done';
  } else if (items.some(it => it.s === 'wip' || it.s === 'done')) {
    gs = 'wip';
  }

  // Prioridad global
  let prio = '—';
  if (items.some(it => it.p === 'Alta'))        prio = 'Alta';
  else if (items.some(it => it.p === 'Media'))  prio = 'Media';
  else if (items.some(it => it.p === 'Baja'))   prio = 'Baja';

  return { title, obj, items, dec, extdep, gs, prio };
}

// ── Generar línea de tiempo mensual ───────────────────────────────────────
function generateTimeline(areas) {
  // Recopilar todas las fechas de ítems completados con fecha
  const byMonth = {};
  areas.forEach(a => {
    a.items.forEach(it => {
      if (it.s === 'done' && it.date) {
        byMonth[it.date] = (byMonth[it.date] || 0) + 1;
      }
    });
  });

  const months = Object.keys(byMonth).sort();
  if (!months.length) return [];

  let cumulative = 0;
  return months.map(month => {
    cumulative += byMonth[month];
    return { month, completed: byMonth[month], cumulative };
  });
}

// ── Descubrir áreas ────────────────────────────────────────────────────────
function loadAreas() {
  const dirs = fs.readdirSync(ROOT)
    .filter(d => /^\d{2}-/.test(d))
    .sort()
    .filter(d => fs.statSync(path.join(ROOT, d)).isDirectory());

  return dirs.map((d, i) => {
    const mdPath = path.join(ROOT, d, 'README.md');
    if (!fs.existsSync(mdPath)) return null;
    return { id: i + 1, slug: d, ...parseReadme(mdPath) };
  }).filter(Boolean);
}

// ── Serializar a JS ────────────────────────────────────────────────────────
function toJS(areas) {
  const timeline = generateTimeline(areas);

  const areaRows = areas.map(a => {
    const items = a.items.map(it =>
      `      {n:${JSON.stringify(it.n)}, s:${JSON.stringify(it.s)}, p:${JSON.stringify(it.p)}, d:${JSON.stringify(it.d)}, dep:${JSON.stringify(it.dep)}, date:${JSON.stringify(it.date||'')}}`
    ).join(',\n');
    const dec = a.dec.map(d => `    ${JSON.stringify(d)}`).join(',\n');
    return [
      `  {`,
      `    id:${a.id}, title:${JSON.stringify(a.title)},`,
      `    prio:${JSON.stringify(a.prio)}, gs:${JSON.stringify(a.gs)},`,
      `    obj:${JSON.stringify(a.obj)},`,
      `    items:[\n${items}\n    ],`,
      `    dec:[\n${dec}\n    ],`,
      `    extdep:${JSON.stringify(a.extdep)}`,
      `  }`,
    ].join('\n');
  });

  const tlRows = timeline.map(t =>
    `  {month:${JSON.stringify(t.month)}, completed:${t.completed}, cumulative:${t.cumulative}}`
  ).join(',\n');

  return `var DATA = [\n${areaRows.join(',\n')}\n];\nvar TIMELINE = [\n${tlRows}\n];`;
}

// ── Inyectar en index.html ─────────────────────────────────────────────────
function injectData(areas) {
  const htmlPath = path.join(ROOT, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');

  const START = '// DATA:START';
  const END   = '// DATA:END';
  const newBlock = START + '\n' + toJS(areas) + '\n' + END;

  if (html.includes(START) && html.includes(END)) {
    const before = html.indexOf(START);
    const after  = html.indexOf(END) + END.length;
    html = html.slice(0, before) + newBlock + html.slice(after);
  } else {
    html = html.replace('<script>', '<script>\n' + newBlock);
  }

  fs.writeFileSync(htmlPath, html);
}

// ── Main ───────────────────────────────────────────────────────────────────
console.log('Leyendo áreas de deuda técnica...');
const areas = loadAreas();
console.log('  -> ' + areas.length + ' áreas encontradas\n');

let totalDone = 0, totalWip = 0, totalTodo = 0, totalWithDate = 0;
areas.forEach(a => {
  const done = a.items.filter(i => i.s === 'done').length;
  const wip  = a.items.filter(i => i.s === 'wip').length;
  const todo = a.items.filter(i => i.s !== 'done' && i.s !== 'wip').length;
  const withDate = a.items.filter(i => i.s === 'done' && i.date).length;
  totalDone += done; totalWip += wip; totalTodo += todo; totalWithDate += withDate;
  const dateNote = withDate ? ' [' + withDate + ' con fecha]' : '';
  console.log('  [' + a.id + '] ' + a.title);
  console.log('       ' + done + ' done / ' + wip + ' wip / ' + todo + ' todo (' + a.gs + ')' + dateNote);
});

const timeline = generateTimeline(areas);
console.log('\nResumen: ' + totalDone + ' completados, ' + totalWip + ' en progreso, ' + totalTodo + ' por hacer');
console.log('Timeline: ' + totalWithDate + ' ítems con fecha → ' + timeline.length + ' mes(es) con actividad');

injectData(areas);
console.log('\nindex.html actualizado. Refrescar el browser para ver los cambios.');
