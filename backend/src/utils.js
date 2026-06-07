// ── Helpers ──────────────────────────────────────────────────

/**
 * Collect all unique keys across an array of row objects.
 * Preserves insertion order (first-seen wins for key ordering).
 */
function getKeys(rows) {
  const seen = new Set();
  for (const row of rows) {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      for (const k of Object.keys(row)) seen.add(k);
    }
  }
  return [...seen];
}

/**
 * Infer the SQL column type from an array of values.
 * NULL / undefined values are skipped.
 */
function inferType(values) {
  let allBool = true, allInt = true, allNum = true;

  for (const v of values) {
    if (v === null || v === undefined) continue;

    if (typeof v !== 'boolean') allBool = false;
    if (typeof v === 'boolean') { allInt = false; allNum = false; continue; }
    if (typeof v === 'number') {
      if (!Number.isInteger(v)) allInt = false;
      continue;
    }
    // anything else → TEXT
    allBool = false; allInt = false; allNum = false;
  }

  if (allBool) return 'BOOLEAN';
  if (allInt)  return 'INTEGER';
  if (allNum)  return 'FLOAT';
  return 'TEXT';
}

// ── CSV ───────────────────────────────────────────────────────

function toCSV(rows, keys) {
  const escapeCell = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    // Wrap in double-quotes if value contains comma, quote, or newline
    if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const header = keys.join(',');
  const body   = rows.map(row => keys.map(k => escapeCell(row[k])).join(','));
  return [header, ...body].join('\n');
}

// ── SQL ───────────────────────────────────────────────────────

function toSQL(rows, keys, tableName = 'my_table') {
  const safeTable = tableName.replace(/"/g, '""');

  // Infer column types
  const colTypes = {};
  for (const k of keys) {
    colTypes[k] = inferType(rows.map(r => r[k]));
  }

  // CREATE TABLE
  const colDefs = keys
    .map(k => `  "${k.replace(/"/g, '""')}"  ${colTypes[k]}`)
    .join(',\n');
  const createStmt = `CREATE TABLE "${safeTable}" (\n${colDefs}\n);`;

  // INSERT statements
  const escVal = (v, type) => {
    if (v === null || v === undefined) return 'NULL';
    if (type === 'BOOLEAN')            return v ? 'TRUE' : 'FALSE';
    if (type === 'INTEGER' || type === 'FLOAT') return String(Number(v));
    return `'${String(v).replace(/'/g, "''")}'`;
  };

  const inserts = rows.map(row => {
    const colList = keys.map(k => `"${k.replace(/"/g, '""')}"`).join(', ');
    const valList = keys.map(k => escVal(row[k], colTypes[k])).join(', ');
    return `INSERT INTO "${safeTable}" (${colList}) VALUES (${valList});`;
  });

  return `${createStmt}\n\n${inserts.join('\n')}`;
}

// ── Normalise input to rows array ────────────────────────────

function normaliseInput(data) {
  if (Array.isArray(data)) {
    const rows = data.filter(r => r && typeof r === 'object' && !Array.isArray(r));
    if (!rows.length) throw new Error('Array contains no valid objects.');
    return rows;
  }
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return [data];
  }
  throw new Error('Input must be a JSON object or an array of objects.');
}

module.exports = { getKeys, toCSV, toSQL, normaliseInput };
