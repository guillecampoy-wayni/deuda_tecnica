const state = { area: {}, areas: [], currentAreaId: null, filter: { status: 'all', priority: 'all', search: '' } };
const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const SL = { done:'Completado', wip:'En progreso', todo:'Por hacer', tbd:'A definir' };
const SC = { done:'bdone', wip:'bwip', todo:'btodo', tbd:'btbd' };

function $id(id) { return document.getElementById(id); }

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json', ...opts.headers }, ...opts });
  if (!res.ok) { const t = await res.text(); throw new Error(t); }
  return res.json();
}

function toast(msg, type = '') {
  const c = $id('toast-container');
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function icon(name) { return '<span class="si">' + name + '</span>'; }

function badge(cls, label) { return '<span class="b ' + cls + '">' + label + '</span>'; }

// ─── LOAD ────────────────────────────────────────────

async function loadAreas() {
  state.areas = await api('/api/areas');
  renderCards();
  renderStats();
  renderAreaBars();
  updateFilterChips();
}

async function loadAreaDetail(id) {
  state.currentAreaId = id;
  state.area = await api('/api/areas/' + id);
  renderAreaDetail();
}

// ─── NAV ─────────────────────────────────────────────

function showDashboard() {
  state.currentAreaId = null;
  $id('dashboard').style.display = 'block';
  $id('area-detail').style.display = 'none';
  $id('hdr-title').textContent = 'Deuda Técnica';
  $id('hdr-back').style.display = 'none';
  $id('btn-export-all').style.display = '';
  loadAreas();
}

async function showArea(id) {
  $id('dashboard').style.display = 'none';
  $id('area-detail').style.display = 'block';
  $id('hdr-title').textContent = 'Área';
  $id('hdr-back').style.display = '';
  $id('btn-export-all').style.display = 'none';
  await loadAreaDetail(id);
}

// ─── STATS ───────────────────────────────────────────

function renderStats() {
  const a = state.areas;
  if (!a.length) return;
  let done = 0, wip = 0, todo = 0, tbd = 0;
  let iDone = 0, iWip = 0, iTodo = 0, iTotal = 0;
  for (const ar of a) {
    if (ar.status === 'done') done++; else if (ar.status === 'wip') wip++; else if (ar.status === 'tbd') tbd++; else todo++;
    const c = ar.itemCounts || {};
    iDone += c.done || 0; iWip += c.wip || 0; iTodo += (c.total || 0) - (c.done || 0) - (c.wip || 0); iTotal += c.total || 0;
  }
  $id('sTotal').textContent = a.length;
  $id('sDone').textContent = done; $id('sDone').style.color = 'var(--done)';
  $id('sWip').textContent = wip; $id('sWip').style.color = 'var(--wip)';
  $id('sTodo').textContent = todo; $id('sTodo').style.color = 'var(--todo)';
  $id('sTbd').textContent = tbd; $id('sTbd').style.color = 'var(--tbd)';
  const pd = iTotal ? Math.round(iDone / iTotal * 100) : 0;
  const pw = iTotal ? Math.round(iWip / iTotal * 100) : 0;
  const pt = iTotal ? Math.round(iTodo / iTotal * 100) : 0;
  $id('sPct').textContent = pd + '% done';
  $id('pbDone').style.width = pd + '%';
  $id('pbWip').style.width = pw + '%';
  $id('pbTodo').style.width = pt + '%';
  const totalEl = $id('sItemsTotal');
  if (totalEl) totalEl.textContent = iTotal + ' items';
}

// ─── TIMELINE & BARS ────────────────────────────────

async function renderTimeline() {
  const el = $id('evo-chart');
  try {
    const stats = await api('/api/stats');
    const tl = stats.timeline || [];
    if (!tl.length) {
      el.innerHTML = '<div class="chart-empty">📅 Aún sin ítems completados con fecha.<br>Marcá un ítem como ✅ con fecha para ver la evolución.</div>';
      return;
    }
    const total = stats.items.total;
    const today = new Date().toISOString().slice(0, 7);
    const months = monthRange(tl[0].month, today);
    const cumMap = {};
    tl.forEach(t => cumMap[t.month] = t.cumulative);
    let lastCum = 0;
    const vals = months.map(m => { if (cumMap[m] !== undefined) lastCum = cumMap[m]; return lastCum; });
    const lastVal = vals[vals.length - 1];
    const pctDone = Math.round(lastVal / total * 100);
    const W = 560, H = 140, PL = 32, PR = 16, PT = 12, PB = 28, PW = W - PL - PR, PH = H - PT - PB;
    const N = months.length;
    const xp = i => PL + (N > 1 ? PW * i / (N - 1) : PW / 2);
    const yp = v => PT + PH - PH * v / total;
    const pts = vals.map((v, i) => xp(i).toFixed(1) + ',' + yp(v).toFixed(1)).join(' ');
    const x0 = xp(0).toFixed(1), x1 = xp(N - 1).toFixed(1), yb = (PT + PH).toFixed(1);
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block">';
    svg += '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6B3DFF" stop-opacity=".2"/><stop offset="100%" stop-color="#6B3DFF" stop-opacity="0"/></linearGradient></defs>';
    svg += '<line x1="' + PL + '" y1="' + yp(total).toFixed(1) + '" x2="' + (PL + PW) + '" y2="' + yp(total).toFixed(1) + '" stroke="#00D4AA" stroke-width="1.5" stroke-dasharray="5,3"/>';
    svg += '<text x="' + (PL + PW + 3) + '" y="' + (yp(total) + 4).toFixed(1) + '" font-size="8" fill="#00D4AA" font-weight="700">' + total + '</text>';
    for (const v of [0, Math.round(total / 2), total]) {
      svg += '<line x1="' + PL + '" y1="' + yp(v).toFixed(1) + '" x2="' + (PL + PW) + '" y2="' + yp(v).toFixed(1) + '" stroke="#E4DEFF" stroke-width="1"/>';
      svg += '<text x="' + (PL - 4) + '" y="' + (yp(v) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#9B8EC4">' + v + '</text>';
    }
    svg += '<path d="M' + x0 + ',' + yp(vals[0]).toFixed(1) + ' L' + pts.replace(/ /g, ' L') + ' L' + x1 + ',' + yb + ' L' + x0 + ',' + yb + ' Z" fill="url(#g)"/>';
    svg += '<polyline points="' + pts + '" fill="none" stroke="#6B3DFF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    const cx = xp(N - 1).toFixed(1), cy = yp(lastVal).toFixed(1);
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#6B3DFF" stroke="#fff" stroke-width="1.5"/>';
    const ax = parseFloat(cx) > (PL + PW - 70) ? parseFloat(cx) - 72 : parseFloat(cx) + 8;
    svg += '<text x="' + ax + '" y="' + (parseFloat(cy) + 4).toFixed(1) + '" font-size="10" font-weight="700" fill="#6B3DFF">' + lastVal + ' (' + pctDone + '%)</text>';
    const step = Math.max(1, Math.ceil(N / 7));
    months.forEach((mo, i) => {
      if (i % step !== 0 && i !== N - 1) return;
      const p = mo.split('-');
      const lbl = MONTHS[parseInt(p[1]) - 1] + (i === 0 || parseInt(p[1]) === 1 ? ' ' + p[0] : '');
      svg += '<text x="' + xp(i).toFixed(1) + '" y="' + (PT + PH + 18) + '" text-anchor="middle" font-size="9" fill="#9B8EC4">' + lbl + '</text>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
    const fp = tl[0].month.split('-'), lp = today.split('-');
    $id('evo-range').textContent = MONTHS[parseInt(fp[1]) - 1] + ' ' + fp[0] + ' → ' + MONTHS[parseInt(lp[1]) - 1] + ' ' + lp[0];
  } catch (e) {
    el.innerHTML = '<div class="chart-empty">Error al cargar timeline</div>';
  }
}

function monthRange(first, last) {
  const r = [];
  let [y, m] = first.split('-').map(Number);
  const [ey, em] = last.split('-').map(Number);
  while (y < ey || (y === ey && m <= em)) { r.push(y + '-' + (m < 10 ? '0' : '') + m); m++; if (m > 12) { m = 1; y++; } }
  return r;
}

function renderAreaBars() {
  const el = $id('area-bars');
  state.areas.forEach(a => {
    const c = a.itemCounts || {};
    const t = c.total || 0, d = c.done || 0, w = c.wip || 0;
    const pd = t ? Math.round(d / t * 100) : 0;
    const pw = t ? Math.round(w / t * 100) : 0;
    let lbl = a.title.replace(/^Plan\s+(de\s+)?/i, '').replace(/^Implementaci[oó]n\s+de\s+/i, '');
    if (lbl.length > 20) lbl = lbl.slice(0, 18) + '…';
    el.innerHTML += '<div class="abar-row"><div class="abar-lbl" title="' + a.title + '">' + a.number + '. ' + lbl + '</div><div class="abar-track"><div class="abar-done" style="width:' + pd + '%"></div><div class="abar-wip" style="width:' + pw + '%"></div></div><div class="abar-pct">' + pd + '%</div></div>';
  });
}

// ─── CARDS ────────────────────────────────────────────

function renderCards() {
  const grid = $id('grid');
  const empty = $id('emptyMsg');
  const f = state.filter;

  let list = state.areas;
  if (f.status !== 'all') list = list.filter(a => a.status === f.status);
  if (f.priority !== 'all') list = list.filter(a => a.priority === f.priority);
  if (f.search) { const q = f.search.toLowerCase(); list = list.filter(a => a.title.toLowerCase().includes(q) || a.objective.toLowerCase().includes(q)); }

  if (!list.length) { empty.style.display = 'block'; grid.innerHTML = ''; return; }
  empty.style.display = 'none';
  grid.innerHTML = list.map(a => cardHTML(a)).join('');
  grid.querySelectorAll('.ac').forEach(c => c.addEventListener('click', () => showArea(c.dataset.id)));
}

function cardHTML(a) {
  const c = a.itemCounts || {};
  const t = c.total || 0, d = c.done || 0, w = c.wip || 0;
  const pd = t ? Math.round(d / t * 100) : 0, pw = t ? Math.round(w / t * 100) : 0;
  const visible = []; // we don't have items in areas list
  const hasDep = a.ext_deps;
  return '<div class="ac" data-id="' + a.id + '">'
    + '<div class="ac-h"><div class="ac-num">' + a.number.padStart(2, '0') + '</div><div class="ac-tw">'
    + '<div class="ac-title">' + a.title + '</div><div class="ac-meta">'
    + badge(SC[a.status] || 'btodo', SL[a.status] || a.status) + badge(a.priority === 'Alta' ? 'bhigh' : a.priority === 'Media' ? 'bmed' : 'bdef', '⚡ ' + a.priority) + '</div></div></div>'
    + '<div class="ac-body"><p class="ac-obj">' + (a.objective || '').slice(0, 155) + ((a.objective || '').length > 155 ? '…' : '') + '</p></div>'
    + '<div class="ac-f"><div class="ac-pmw"><div class="ac-pml"><span>' + d + '/' + t + ' completados</span><span>' + pd + '%</span></div>'
    + '<div class="ac-pmt"><div class="pdone" style="width:' + pd + '%"></div><div class="pwip" style="width:' + pw + '%"></div></div></div>'
    + (hasDep ? '<span class="ac-depb">⚠️ Dependencias</span>' : '<span class="ac-depb nd">Sin bloqueos</span>') + '</div></div>';
}

// ─── FILTERS ──────────────────────────────────────────

function updateFilterChips() {
  document.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === state.filter.status));
  document.querySelectorAll('[data-pr]').forEach(b => b.classList.toggle('on', b.dataset.pr === state.filter.priority));
}

function setupFilters() {
  document.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-st]').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    state.filter.status = b.dataset.st;
    renderCards();
  }));
  document.querySelectorAll('[data-pr]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-pr]').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    state.filter.priority = b.dataset.pr;
    renderCards();
  }));
  $id('search').addEventListener('input', e => { state.filter.search = e.target.value.trim(); renderCards(); });
}

// ─── AREA DETAIL ──────────────────────────────────────

function renderAreaDetail() {
  const a = state.area;
  $id('detail-back').onclick = e => { e.stopPropagation(); showDashboard(); };
  $id('detail-title').textContent = a.number + ' · ' + a.title;
  $id('detail-meta').innerHTML = badge(SC[a.status] || 'btodo', SL[a.status] || a.status) + badge(a.priority === 'Alta' ? 'bhigh' : a.priority === 'Media' ? 'bmed' : 'bdef', '⚡ ' + a.priority);
  $id('detail-obj').textContent = a.objective || 'Sin objetivo definido.';

  const items = a.items || [];
  const decisions = a.decisions || [];
  const history = a.history || [];
  const doneItems = items.filter(i => i.status === 'done').length;

  $id('items-count').textContent = items.length;
  $id('decisions-count').textContent = decisions.length;
  $id('detail-items-progress').textContent = doneItems + '/' + items.length + ' completados';

  renderItemsTable(items);
  renderDecisions(decisions);
  renderHistory(history);
  renderDependencies(a.ext_deps);
}

function renderItemsTable(items) {
  const tbody = $id('items-tbody');
  if (!items.length) { tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:1rem">Sin ítems aún</td></tr>'; return; }
  tbody.innerHTML = items.map(i => itemRow(i)).join('');
  // Attach event listeners for edit/delete
  items.forEach(i => {
    const sel = $id('stat-' + i.id);
    if (sel) sel.onchange = () => updateItem(i.id, { status: sel.value });
    const pr = $id('prio-' + i.id);
    if (pr) pr.onchange = () => updateItem(i.id, { priority: pr.value });
    const nm = $id('name-' + i.id);
    if (nm) nm.onblur = () => { if (nm.value !== i.name) updateItem(i.id, { name: nm.value }); };
    const dt = $id('date-' + i.id);
    if (dt) dt.onblur = () => { if (dt.value !== i.date) updateItem(i.id, { date: dt.value }); };
    const desc = $id('desc-' + i.id);
    if (desc) desc.onblur = () => { if (desc.value !== i.description) updateItem(i.id, { description: desc.value }); };
    const jk = $id('jira-' + i.id);
    if (jk) jk.onblur = () => { if (jk.value !== i.jira_key) updateItem(i.id, { jira_key: jk.value }); };
    const del = $id('del-' + i.id);
    if (del) del.onclick = () => deleteItem(i.id);
  });
}

function itemRow(i) {
  return '<tr>'
    + '<td class="name-cell"><input id="name-' + i.id + '" value="' + esc(i.name) + '"></td>'
    + '<td class="stat-cell"><select id="stat-' + i.id + '">' + opts(['todo', 'wip', 'done', 'blocked'], i.status) + '</select></td>'
    + '<td class="prio-cell"><select id="prio-' + i.id + '">' + opts(['Media', 'Alta', 'Baja'], i.priority) + '</select></td>'
    + '<td class="date-cell"><input id="date-' + i.id + '" value="' + i.date + '" placeholder="YYYY-MM-DD"></td>'
    + '<td class="desc-cell"><input id="desc-' + i.id + '" value="' + esc(i.description) + '" placeholder="Descripción"></td>'
    + '<td class="jira-cell"><input id="jira-' + i.id + '" value="' + esc(i.jira_key) + '" placeholder="PROJ-123"></td>'
    + '<td class="action-cell"><button class="btn-icon" id="del-' + i.id + '" title="Eliminar">🗑️</button></td>'
    + '</tr>';
}

function opts(list, val) {
  return list.map(o => '<option value="' + o + '"' + (o === val ? ' selected' : '') + '>' + o + '</option>').join('');
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// ─── ITEM CRUD ────────────────────────────────────────

async function updateItem(id, data) {
  try { await api('/api/items/' + id, { method: 'PUT', body: JSON.stringify(data) }); toast('Ítem actualizado', 'ok'); } catch (e) { toast('Error: ' + e.message, 'err'); }
}

async function deleteItem(id) {
  if (!confirm('¿Eliminar este ítem?')) return;
  try { await api('/api/items/' + id, { method: 'DELETE' }); toast('Ítem eliminado'); loadAreaDetail(state.currentAreaId); } catch (e) { toast('Error: ' + e.message, 'err'); }
}

async function addItem() {
  const name = $id('new-item-name').value.trim();
  if (!name) { toast('El nombre es obligatorio', 'err'); return; }
  try {
    const data = {
      name,
      status: $id('new-item-stat').value,
      priority: $id('new-item-prio').value,
      jira_key: $id('new-item-jira').value.trim()
    };
    await api('/api/items/area/' + state.currentAreaId, { method: 'POST', body: JSON.stringify(data) });
    toast('Ítem agregado', 'ok');
    $id('new-item-name').value = '';
    $id('new-item-jira').value = '';
    loadAreaDetail(state.currentAreaId);
  } catch (e) { toast('Error: ' + e.message, 'err'); }
}

// ─── DECISIONS ────────────────────────────────────────

function renderDecisions(decisions) {
  const el = $id('decisions-list');
  if (!decisions.length) { el.innerHTML = '<div style="padding:.7rem;text-align:center;color:var(--muted);font-size:.8rem">Sin decisiones pendientes</div>'; return; }
  el.innerHTML = decisions.map(d => {
    const checked = d.done ? 'checked' : '';
    return '<div class="dec-row"><div class="dec-cb ' + checked + '" data-id="' + d.id + '" data-done="' + d.done + '">' + (d.done ? '✓' : '') + '</div><span class="dec-text' + (d.done ? ' done' : '') + '">' + esc(d.text) + '</span><button class="btn-icon" data-del-dec="' + d.id + '" title="Eliminar">✕</button></div>';
  }).join('');
  el.querySelectorAll('.dec-cb').forEach(cb => cb.onclick = () => toggleDecision(cb.dataset.id, cb.dataset.done === '1' ? 0 : 1));
  el.querySelectorAll('[data-del-dec]').forEach(b => b.onclick = () => deleteDecision(b.dataset.delDec));
}

async function toggleDecision(id, done) {
  try { await api('/api/decisions/' + id, { method: 'PUT', body: JSON.stringify({ done }) }); loadAreaDetail(state.currentAreaId); } catch (e) { toast('Error: ' + e.message, 'err'); }
}

async function deleteDecision(id) {
  if (!confirm('¿Eliminar esta decisión?')) return;
  try { await api('/api/decisions/' + id, { method: 'DELETE' }); toast('Decisión eliminada'); loadAreaDetail(state.currentAreaId); } catch (e) { toast('Error: ' + e.message, 'err'); }
}

async function addDecision() {
  const text = $id('new-dec-text').value.trim();
  if (!text) { toast('El texto es obligatorio', 'err'); return; }
  try { await api('/api/decisions/area/' + state.currentAreaId, { method: 'POST', body: JSON.stringify({ text }) }); toast('Decisión agregada', 'ok');
    $id('new-dec-text').value = ''; loadAreaDetail(state.currentAreaId); } catch (e) { toast('Error: ' + e.message, 'err'); }
}

// ─── HISTORY ──────────────────────────────────────────

function renderHistory(history) {
  const el = $id('history-list');
  if (!history.length) { el.innerHTML = '<div style="color:var(--muted);font-size:.8rem">Sin historial aún</div>'; return; }
  el.innerHTML = history.map(h => '<div class="hist-entry"><span class="hist-date">' + h.date + '</span><span class="hist-change">' + esc(h.change) + '</span><span class="hist-author">' + esc(h.author) + '</span></div>').join('');
}

// ─── DEPENDENCIES ─────────────────────────────────────

function renderDependencies(deps) {
  const el = $id('detail-deps');
  el.innerHTML = deps ? '<div class="dep-box">⚠️ ' + esc(deps) + '</div>' : '<div style="color:var(--muted);font-size:.82rem">Sin dependencias externas</div>';
}

// ─── NEW AREA MODAL ───────────────────────────────────

function openNewAreaModal() {
  $id('modal-overlay').classList.add('open');
  $id('modal-title').textContent = 'Nueva Área';
  $id('modal-body').innerHTML = ''
    + '<div class="form-group"><label>Título</label><input id="modal-area-title" placeholder="Ej: Plan de Accesibilidad"></div>'
    + '<div class="form-group"><label>Objetivo</label><textarea id="modal-area-obj" placeholder="Descripción del objetivo"></textarea></div>'
    + '<div class="form-row"><div class="form-group"><label>Prioridad</label><select id="modal-area-prio"><option>Media</option><option>Alta</option><option>Baja</option></select></div>'
    + '<div class="form-group"><label>Estado</label><select id="modal-area-status"><option value="todo">Por hacer</option><option value="wip">En progreso</option></select></div></div>'
    + '<div class="form-group"><label>Responsable</label><input id="modal-area-author" placeholder="Nombre del responsable"></div>';
  $id('modal-footer').innerHTML = '<button class="btn btn-o" onclick="closeModal()">Cancelar</button><button class="btn btn-p" id="modal-save-btn">Crear Área</button>';
  $id('modal-save-btn').onclick = createArea;
}

function closeModal() { $id('modal-overlay').classList.remove('open'); }
$id('modal-overlay').onclick = e => { if (e.target === $id('modal-overlay')) closeModal(); };

async function createArea() {
  const title = $id('modal-area-title').value.trim();
  if (!title) { toast('El título es obligatorio', 'err'); return; }
  const slug = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  const number = String(parseInt(state.areas.reduce((mx, a) => Math.max(mx, parseInt(a.number) || 0), 0)) + 1).padStart(2, '0');
  try {
    const area = await api('/api/areas', {
      method: 'POST',
      body: JSON.stringify({ number, title, slug, objective: $id('modal-area-obj').value.trim(), priority: $id('modal-area-prio').value, status: $id('modal-area-status').value, author: $id('modal-area-author').value.trim() || 'sistema' })
    });
    closeModal(); toast('Área creada', 'ok'); await loadAreas(); showArea(area.id);
  } catch (e) { toast('Error: ' + e.message, 'err'); }
}

// ─── EXPORT ───────────────────────────────────────────

async function exportAll() {
  try {
    const r = await api('/api/export/all', { method: 'POST' });
    toast(r.exported.length + ' READMEs generados', 'ok');
  } catch (e) { toast('Error: ' + e.message, 'err'); }
}

async function exportArea() {
  try {
    const r = await api('/api/export/area/' + state.currentAreaId, { method: 'POST' });
    toast('README exportado: ' + r.path, 'ok');
  } catch (e) { toast('Error: ' + e.message, 'err'); }
}

// ─── INIT ─────────────────────────────────────────────

async function init() {
  setupFilters();
  await loadAreas();
  renderTimeline();
  $id('btn-new-area').onclick = openNewAreaModal;
  $id('btn-export-all').onclick = exportAll;
  $id('btn-export-area').onclick = exportArea;
  $id('btn-add-item').onclick = addItem;
  $id('btn-add-dec').onclick = addDecision;
  $id('hdr-back').onclick = () => showDashboard();
  document.onkeydown = e => { if (e.key === 'Escape') closeModal(); };
}

document.addEventListener('DOMContentLoaded', init);
