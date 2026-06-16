import { Router, Request, Response } from 'express';
import { queryAll, queryOne, run } from '../db.js';

const router = Router();

router.get('/area/:areaId', (req: Request, res: Response) => {
  res.json(queryAll('SELECT * FROM decisions WHERE area_id = ? ORDER BY sort_order', [req.params.areaId]));
});

router.post('/area/:areaId', (req: Request, res: Response) => {
  const { text, author } = req.body;
  if (!text) { res.status(400).json({ error: 'text required' }); return; }
  const maxOrder = queryOne('SELECT MAX(sort_order) as mx FROM decisions WHERE area_id = ?', [req.params.areaId]) as any;
  const info = run('INSERT INTO decisions (area_id, text, sort_order) VALUES (?, ?, ?)', [req.params.areaId, text, (maxOrder?.mx ?? 0) + 1]);
  const decision = queryOne('SELECT * FROM decisions WHERE id = ?', [info.lastInsertRowid]);
  run('INSERT INTO history_entries (area_id, change, author) VALUES (?,?,?)', [req.params.areaId, `Decisión agregada: ${text}`, author || 'sistema']);
  res.status(201).json(decision);
});

router.put('/:id', (req: Request, res: Response) => {
  const { text, done } = req.body;
  run("UPDATE decisions SET text=COALESCE(?,text), done=COALESCE(?,done), updated_at=datetime('now') WHERE id=?", [text, done != null ? (done ? 1 : 0) : undefined, req.params.id]);
  const decision = queryOne('SELECT * FROM decisions WHERE id = ?', [req.params.id]);
  if (!decision) { res.status(404).json({ error: 'Decision not found' }); return; }
  res.json(decision);
});

router.delete('/:id', (req: Request, res: Response) => {
  const dec = queryOne('SELECT * FROM decisions WHERE id = ?', [req.params.id]) as any;
  if (!dec) { res.status(404).json({ error: 'Decision not found' }); return; }
  run('DELETE FROM decisions WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;
