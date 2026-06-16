import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { queryOne, run } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..');

function parseReadme(filePath: string) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split('\n');

  const titleLine = lines.find(l => /^#\s+/.test(l));
  const numMatch = titleLine?.match(/^#\s+(\d+)/);
  const title = titleLine?.replace(/^#+\s+/, '').replace(/^\d+\s*[·]\s*/, '').trim() || '';
  const number = numMatch?.[1] || '';

  let objective = '';
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+Objetivo/.test(lines[i])) {
      for (let j = i + 1; j < lines.length; j++) {
        const l = lines[j].trim();
        if (l && !l.startsWith('#') && !l.startsWith('|')) { objective = l; break; }
      }
      break;
    }
  }

  const items: any[] = [];
  let inTable = false, headerParsed = false;
  const cols: Record<string, number> = { name: -1, status: -1, prio: -1, fecha: -1, desc: -1, deps: -1 };

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s+[ÍI]tems/.test(l)) { inTable = true; continue; }
    if (inTable && /^##\s+/.test(l) && !/^##\s+[ÍI]tems/.test(l)) { inTable = false; }
    if (!inTable || !l.startsWith('|')) continue;

    const cells = l.split('|').map(c => c.trim()).filter((_, i) => i > 0);
    if (!cells.length) continue;
    if (cells.filter(c => c).every(c => /^[-:]+$/.test(c))) continue;

    if (!headerParsed) {
      cells.forEach((c, i) => {
        const cl = c.toLowerCase();
        if (/[íi]tem|nombre/.test(cl) && cols.name === -1) cols.name = i;
        if (/estado/.test(cl)) cols.status = i;
        if (/prioridad/.test(cl)) cols.prio = i;
        if (/fecha/.test(cl)) cols.fecha = i;
        if (/descrip/.test(cl)) cols.desc = i;
        if (/depend/.test(cl)) cols.deps = i;
      });
      headerParsed = true;
      continue;
    }

    const get = (idx: number) => (idx >= 0 && idx < cells.length) ? cells[idx] : '';

    const rawStatus = get(cols.status);
    let s = 'todo';
    if (/✅|Completado/i.test(rawStatus)) s = 'done';
    else if (/🔄|progreso/i.test(rawStatus)) s = 'wip';
    else if (/🔴|Bloqueado/i.test(rawStatus)) s = 'blocked';

    const rawPrio = get(cols.prio);
    let p = '—';
    if (/Alta/i.test(rawPrio)) p = 'Alta';
    else if (/Media/i.test(rawPrio)) p = 'Media';
    else if (/Baja/i.test(rawPrio)) p = 'Baja';

    const rawFecha = get(cols.fecha).replace(/^—$/, '').trim();
    let date = '';
    const mFull = rawFecha.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (mFull) date = mFull[0];
    else { const mMonth = rawFecha.match(/(\d{4})-(\d{2})/); if (mMonth) date = mMonth[0]; }

    const rawName = get(cols.name).replace(/\*\*/g, '').trim();
    if (!rawName || /^\d+$/.test(rawName)) continue;

    items.push({ name: rawName, status: s, priority: p, date, description: get(cols.desc).replace(/^—$/, '').trim(), dependencies: get(cols.deps).replace(/^—$/, '').trim() });
  }

  const decisions: string[] = [];
  let inDec = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s+Decisiones/.test(l)) { inDec = true; continue; }
    if (inDec && /^##\s+/.test(l)) { inDec = false; continue; }
    if (inDec) {
      const m = l.match(/^-\s+\[[ x]?\]\s+(.+)/);
      if (m) decisions.push(m[1].trim());
    }
  }

  let ext_deps = '';
  let inExt = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^##\s+Dependencias\s+externas/i.test(l)) { inExt = true; continue; }
    if (inExt && /^##\s+/.test(l)) { inExt = false; continue; }
    if (inExt) {
      const m = l.match(/^-\s+(.+)/);
      if (m) { ext_deps = m[1].replace(/\*\*/g, '').trim(); break; }
    }
  }

  let status = 'todo';
  if (raw.includes('⚠️') && items.length <= 1) status = 'tbd';
  else if (items.length && items.every((it: any) => it.status === 'done')) status = 'done';
  else if (items.some((it: any) => it.status === 'wip' || it.status === 'done')) status = 'wip';

  let priority = '—';
  if (items.some((it: any) => it.priority === 'Alta')) priority = 'Alta';
  else if (items.some((it: any) => it.priority === 'Media')) priority = 'Media';
  else if (items.some((it: any) => it.priority === 'Baja')) priority = 'Baja';

  return { number, title, objective, items, decisions, ext_deps, status, priority };
}

export function seed() {
  const dirs = fs.readdirSync(ROOT)
    .filter(d => /^\d{2}-/.test(d))
    .sort()
    .filter(d => fs.statSync(path.join(ROOT, d)).isDirectory());

  let areaCount = 0, itemCount = 0, decCount = 0;

  for (const dir of dirs) {
    const mdPath = path.join(ROOT, dir, 'README.md');
    if (!fs.existsSync(mdPath)) continue;

    const area = parseReadme(mdPath);
    if (!area.title) continue;

    const slug = dir.replace(/^\d+-/, '');
    const existing = queryOne('SELECT id FROM areas WHERE slug = ?', [slug]);
    if (existing) continue;

    const info = run(
      'INSERT INTO areas (number, title, slug, objective, priority, status, ext_deps) VALUES (?,?,?,?,?,?,?)',
      [area.number, area.title, slug, area.objective, area.priority, area.status, area.ext_deps]
    );
    const areaId = info.lastInsertRowid;

    area.items.forEach((item: any, i: number) => {
      run('INSERT INTO items (area_id, name, status, priority, date, description, dependencies, sort_order) VALUES (?,?,?,?,?,?,?,?)',
        [areaId, item.name, item.status, item.priority, item.date, item.description, item.dependencies, i + 1]);
      itemCount++;
    });

    area.decisions.forEach((dec: string, i: number) => {
      run('INSERT INTO decisions (area_id, text, sort_order) VALUES (?,?,?)', [areaId, dec, i + 1]);
      decCount++;
    });

    areaCount++;
  }

  return { areas: areaCount, items: itemCount, decisions: decCount };
}

// CLI runner
if (process.argv[1] && (process.argv[1].endsWith('seed.js') || process.argv[1].endsWith('seed.ts'))) {
  console.log('Importando datos desde READMEs...');
  const r = seed();
  console.log(`  ${r.areas} áreas, ${r.items} ítems, ${r.decisions} decisiones`);
}
