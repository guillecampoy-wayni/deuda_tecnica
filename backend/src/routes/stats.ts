import { Router, Request, Response } from 'express';
import { queryAll, queryOne } from '../db.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const areas = queryAll('SELECT * FROM areas');
  const counts = queryAll(`
    SELECT area_id, COUNT(*) as total,
      SUM(CASE WHEN status='done' THEN 1 ELSE 0 END) as done,
      SUM(CASE WHEN status='wip' THEN 1 ELSE 0 END) as wip
    FROM items GROUP BY area_id
  `);
  const timeline = queryAll(`
    SELECT substr(date,1,7) as month, COUNT(*) as completed
    FROM items WHERE status='done' AND date!=''
    GROUP BY month ORDER BY month
  `);
  const totalItems = queryOne('SELECT COUNT(*) as c FROM items') as any;
  const doneItems = queryOne("SELECT COUNT(*) as c FROM items WHERE status='done'") as any;

  let cumulative = 0;
  const tl = timeline.map((t: any) => { cumulative += t.completed; return { month: t.month, completed: t.completed, cumulative }; });

  const cmap: Record<number, any> = {};
  for (const c of counts) cmap[c.area_id] = c;

  res.json({
    areas: { total: areas.length, done: areas.filter((a: any) => a.status === 'done').length, wip: areas.filter((a: any) => a.status === 'wip').length, todo: areas.filter((a: any) => a.status === 'todo').length },
    items: { total: totalItems.c, done: doneItems.c },
    timeline: tl
  });
});

export default router;
