#!/usr/bin/env node
/**
 * migrate-dates.js — Agrega columna "Fecha" a las tablas de ítems de cada README.md
 * Ejecutar UNA SOLA VEZ: node migrate-dates.js
 *
 * Formato de fecha a usar cuando completás un ítem: YYYY-MM-DD (ej: 2026-06-15)
 * Si no sabés la fecha exacta podés usar YYYY-MM (ej: 2026-06)
 * Los ítems pendientes quedan con "—"
 */

const fs   = require('fs');
const path = require('path');
const ROOT = __dirname;

function addFechaColumn(content, filename) {
  // Verificar si la tabla de Ítems YA tiene columna Fecha (no el Historial de cambios)
  const itemsSection = content.match(/^##\s+[ÍI]tems[\s\S]*?(?=^##\s+|\Z)/m);
  if (itemsSection && /\|\s*Fecha\s*\|/i.test(itemsSection[0])) {
    console.log('  -> ya tiene columna Fecha en tabla de ítems, saltando');
    return content;
  }

  const lines = content.split('\n');
  let inTable    = false;
  let prioColIdx = -1;
  let modified   = false;

  const result = lines.map(line => {
    // Detectar inicio de sección ítems
    if (/^##\s+[ÍI]tems/.test(line)) {
      inTable    = true;
      prioColIdx = -1;
      return line;
    }
    // Detectar fin de sección
    if (inTable && /^##\s+/.test(line) && !/^##\s+[ÍI]tems/.test(line)) {
      inTable = false;
      return line;
    }
    if (!inTable || !line.startsWith('|')) return line;

    const parts = line.split('|');

    // Cabecera: encontrar índice de "Prioridad"
    if (prioColIdx === -1) {
      const idx = parts.findIndex(p => /prioridad/i.test(p.trim()));
      if (idx === -1) return line;
      prioColIdx = idx;
      parts.splice(prioColIdx + 1, 0, ' Fecha ');
      modified = true;
      return parts.join('|');
    }

    // Separador
    const nonEmpty = parts.filter(p => p.trim());
    if (nonEmpty.every(p => /^[-:]+$/.test(p.trim()))) {
      parts.splice(prioColIdx + 1, 0, '-------');
      return parts.join('|');
    }

    // Fila de datos
    if (parts.length > prioColIdx + 1) {
      parts.splice(prioColIdx + 1, 0, ' — ');
    }
    return parts.join('|');
  });

  if (modified) console.log('  -> columna Fecha agregada');
  return result.join('\n');
}

// Recorrer todas las áreas
const dirs = fs.readdirSync(ROOT)
  .filter(d => /^\d{2}-/.test(d))
  .sort()
  .filter(d => fs.statSync(path.join(ROOT, d)).isDirectory());

let count = 0;
dirs.forEach(d => {
  const mdPath = path.join(ROOT, d, 'README.md');
  if (!fs.existsSync(mdPath)) return;
  console.log(d);
  const original = fs.readFileSync(mdPath, 'utf8');
  const updated  = addFechaColumn(original, d);
  if (updated !== original) {
    fs.writeFileSync(mdPath, updated);
    count++;
  }
});

console.log('\n' + count + ' archivo(s) actualizado(s).');
console.log('Ahora podés agregar fechas (YYYY-MM-DD) en la columna Fecha al marcar ítems como ✅');
console.log('Luego ejecutá: node build.js');
