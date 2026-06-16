import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { queryOne } from './db.js';
import areasRouter from './routes/areas.js';
import itemsRouter from './routes/items.js';
import decisionsRouter from './routes/decisions.js';
import exportRouter from './routes/export.js';
import statsRouter from './routes/stats.js';
import { seed } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3000', 10);

// Auto-seed if DB empty
const row = queryOne('SELECT COUNT(*) as c FROM areas') as any;
if (row.c === 0) {
  console.log('Base vacía — importando datos desde READMEs...');
  const r = seed();
  console.log(`  ${r.areas} áreas, ${r.items} ítems, ${r.decisions} decisiones`);
}

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/areas', areasRouter);
app.use('/api/items', itemsRouter);
app.use('/api/decisions', decisionsRouter);
app.use('/api/export', exportRouter);
app.use('/api/stats', statsRouter);

const publicDir = path.join(__dirname, '..', '..', 'public');
app.use(express.static(publicDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Deuda Técnica → http://0.0.0.0:${PORT}`);
});
