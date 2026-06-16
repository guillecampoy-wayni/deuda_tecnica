import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { queryAll, queryOne } from '../db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..', '..');

const router = Router();

function buildReadme(area: any, items: any[], decisions: any[], history: any[]): string {
  let table = '| # | Ítem | Estado | Prioridad | Fecha | Descripción | Dependencias |\n|---|---|---|---|---|---|---|\n';
  items.forEach((it: any, i: number) => {
    table += `| ${i + 1} | ${it.name} | ${it.status} | ${it.priority} | ${it.date || '—'} | ${it.description || '—'} | ${it.dependencies || '—'} |\n`;
  });

  let decSection = '## Decisiones pendientes\n\n';
  if (decisions.length) {
    decisions.forEach((d: any) => { decSection += `- [${d.done ? 'x' : ' '}] ${d.text}\n`; });
  } else {
    decSection += '- [ ] Decisión pendiente de tomar\n';
  }

  let histSection = '## Historial de cambios\n\n| Fecha | Cambio | Responsable |\n|---|---|---|\n';
  if (history.length) {
    history.forEach((h: any) => { histSection += `| ${h.date} | ${h.change} | ${h.author} |\n`; });
  }

  return [
    `# ${area.number} · ${area.title}`,
    '',
    '[← Volver al índice](../README.md)',
    '',
    '## Objetivo',
    '',
    area.objective || 'A completar.',
    '',
    '## Ítems',
    '',
    table,
    decSection,
    '',
    area.ext_deps ? `## Dependencias externas\n\n- ${area.ext_deps}\n\n` : '',
    histSection,
  ].join('\n');
}

router.post('/area/:areaId', (req: Request, res: Response) => {
  const area = queryOne('SELECT * FROM areas WHERE id = ?', [req.params.areaId]) as any;
  if (!area) { res.status(404).json({ error: 'Area not found' }); return; }
  const items = queryAll('SELECT * FROM items WHERE area_id = ? ORDER BY sort_order', [req.params.areaId]);
  const decisions = queryAll('SELECT * FROM decisions WHERE area_id = ? ORDER BY sort_order', [req.params.areaId]);
  const history = queryAll('SELECT * FROM history_entries WHERE area_id = ? ORDER BY date DESC', [req.params.areaId]);

  const dirName = `${area.number}-${area.slug}`;
  const dirPath = path.join(ROOT, dirName);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });

  fs.writeFileSync(path.join(dirPath, 'README.md'), buildReadme(area, items, decisions, history), 'utf8');
  res.json({ ok: true, path: `${dirName}/README.md` });
});

router.post('/all', (_req: Request, res: Response) => {
  const areas = queryAll('SELECT * FROM areas') as any[];
  const exported: string[] = [];

  for (const area of areas) {
    const items = queryAll('SELECT * FROM items WHERE area_id = ? ORDER BY sort_order', [area.id]);
    const decisions = queryAll('SELECT * FROM decisions WHERE area_id = ? ORDER BY sort_order', [area.id]);
    const history = queryAll('SELECT * FROM history_entries WHERE area_id = ? ORDER BY date DESC', [area.id]);
    const dirName = `${area.number}-${area.slug}`;
    const dirPath = path.join(ROOT, dirName);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(path.join(dirPath, 'README.md'), buildReadme(area, items, decisions, history), 'utf8');
    exported.push(dirName);
  }

  let table = '| # | Área | Prioridad | Estado |\n|---|---|---|---|\n';
  const statusMap: Record<string, string> = { todo: '⏳ Por hacer', wip: '🔄 En progreso', done: '✅ Completado', tbd: '⚠️ A definir' };
  for (const a of areas) {
    table += `| ${a.number} | [${a.title}](./${a.number}-${a.slug}/README.md) | ${a.priority} | ${statusMap[a.status] || a.status} |\n`;
  }
  fs.writeFileSync(path.join(ROOT, 'README.md'), `# Deuda Técnica — Wayni\n\nRepositorio de seguimiento de deuda técnica de la compañía.\n\n## Áreas actuales\n\n${table}\n`, 'utf8');
  exported.push('README.md (root index)');
  res.json({ ok: true, exported });
});

export default router;
