import { Router, Request, Response } from 'express';
import { queryAll, queryOne, run } from '../db.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const areas = queryAll('SELECT * FROM areas ORDER BY number');
  const counts = queryAll(`
    SELECT area_id, COUNT(*) as total,
      SUM(CASE WHEN status='done' THEN 1 ELSE 0 END) as done,
      SUM(CASE WHEN status='wip' THEN 1 ELSE 0 END) as wip
    FROM items GROUP BY area_id
  `);
  const cmap: Record<number, any> = {};
  for (const c of counts) cmap[c.area_id] = c;
  res.json(areas.map(a => ({ ...a, itemCounts: cmap[a.id] || { total: 0, done: 0, wip: 0 } })));
});

router.get('/:id', (req: Request, res: Response) => {
  const area = queryOne('SELECT * FROM areas WHERE id = ?', [req.params.id]);
  if (!area) { res.status(404).json({ error: 'Area not found' }); return; }
  const items = queryAll('SELECT * FROM items WHERE area_id = ? ORDER BY sort_order', [req.params.id]);
  const decisions = queryAll('SELECT * FROM decisions WHERE area_id = ? ORDER BY sort_order', [req.params.id]);
  const history = queryAll('SELECT * FROM history_entries WHERE area_id = ? ORDER BY date DESC', [req.params.id]);
  res.json({ ...area, items, decisions, history });
});

router.post('/', (req: Request, res: Response) => {
  const { number, title, slug, objective, priority, status, ext_deps, author } = req.body;
  if (!title || !slug) { res.status(400).json({ error: 'title and slug required' }); return; }
  const info = run(
    'INSERT INTO areas (number, title, slug, objective, priority, status, ext_deps) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [number || '99', title, slug, objective || '', priority || 'Media', status || 'todo', ext_deps || '']
  );
  const area = queryOne('SELECT * FROM areas WHERE id = ?', [info.lastInsertRowid]);
  run('INSERT INTO history_entries (area_id, change, author) VALUES (?, ?, ?)', [info.lastInsertRowid, `Área creada: ${title}`, author || 'sistema']);
  res.status(201).json(area);
});

router.put('/:id', (req: Request, res: Response) => {
  const { title, objective, priority, status, ext_deps, author } = req.body;
  run(`UPDATE areas SET title=COALESCE(?,title), objective=COALESCE(?,objective),
    priority=COALESCE(?,priority), status=COALESCE(?,status),
    ext_deps=COALESCE(?,ext_deps), updated_at=datetime('now') WHERE id=?`,
    [title, objective, priority, status, ext_deps, req.params.id]);
  const area = queryOne('SELECT * FROM areas WHERE id = ?', [req.params.id]);
  if (!area) { res.status(404).json({ error: 'Area not found' }); return; }
  if (title) run('INSERT INTO history_entries (area_id, change, author) VALUES (?,?,?)', [req.params.id, `Título actualizado: ${title}`, author || 'sistema']);
  res.json(area);
});

router.delete('/:id', (req: Request, res: Response) => {
  run('DELETE FROM areas WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;
