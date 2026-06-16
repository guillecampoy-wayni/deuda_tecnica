import { Router, Request, Response } from 'express';
import { queryAll, queryOne, run } from '../db.js';

const router = Router();

router.get('/area/:areaId', (req: Request, res: Response) => {
  res.json(queryAll('SELECT * FROM items WHERE area_id = ? ORDER BY sort_order', [req.params.areaId]));
});

router.post('/area/:areaId', (req: Request, res: Response) => {
  const { name, status, priority, date, description, dependencies, jira_key, jira_url, author } = req.body;
  if (!name) { res.status(400).json({ error: 'name required' }); return; }
  const maxOrder = queryOne('SELECT MAX(sort_order) as mx FROM items WHERE area_id = ?', [req.params.areaId]) as any;
  const info = run(
    'INSERT INTO items (area_id, name, status, priority, date, description, dependencies, jira_key, jira_url, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [req.params.areaId, name, status || 'todo', priority || 'Media', date || '', description || '', dependencies || '', jira_key || '', jira_url || '', (maxOrder?.mx ?? 0) + 1]
  );
  const item = queryOne('SELECT * FROM items WHERE id = ?', [info.lastInsertRowid]);
  run('INSERT INTO history_entries (area_id, change, author) VALUES (?,?,?)', [req.params.areaId, `Ítem agregado: ${name}`, author || 'sistema']);
  res.status(201).json(item);
});

router.put('/:id', (req: Request, res: Response) => {
  const old = queryOne('SELECT * FROM items WHERE id = ?', [req.params.id]) as any;
  if (!old) { res.status(404).json({ error: 'Item not found' }); return; }
  const { name, status, priority, date, description, dependencies, jira_key, jira_url, sort_order, author } = req.body;
  run(`UPDATE items SET name=COALESCE(?,name), status=COALESCE(?,status),
    priority=COALESCE(?,priority), date=COALESCE(?,date),
    description=COALESCE(?,description), dependencies=COALESCE(?,dependencies),
    jira_key=COALESCE(?,jira_key), jira_url=COALESCE(?,jira_url),
    sort_order=COALESCE(?,sort_order), updated_at=datetime('now') WHERE id=?`,
    [name, status, priority, date, description, dependencies, jira_key, jira_url, sort_order, req.params.id]);
  const item = queryOne('SELECT * FROM items WHERE id = ?', [req.params.id]);
  const changes: string[] = [];
  if (status && status !== old.status) changes.push(`Estado: ${old.status} → ${status}`);
  if (name && name !== old.name) changes.push(`Nombre: ${old.name} → ${name}`);
  if (changes.length) run('INSERT INTO history_entries (area_id, change, author) VALUES (?,?,?)', [old.area_id, changes.join('; '), author || 'sistema']);
  res.json(item);
});

router.delete('/:id', (req: Request, res: Response) => {
  const item = queryOne('SELECT * FROM items WHERE id = ?', [req.params.id]) as any;
  if (!item) { res.status(404).json({ error: 'Item not found' }); return; }
  run('DELETE FROM items WHERE id = ?', [req.params.id]);
  run('INSERT INTO history_entries (area_id, change, author) VALUES (?,?,?)', [item.area_id, `Ítem eliminado: ${item.name}`, 'sistema']);
  res.json({ ok: true });
});

export default router;
