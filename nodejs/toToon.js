const DELIMITER = ',';
const UNQUOTED_KEY = /^[A-Za-z_][A-Za-z0-9_.]*$/;
const NUMERIC_LIKE = /^[+-]?[0-9]+(?:\.[0-9]+)?(?:e[+-]?[0-9]+)?$/i;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isPrimitive(value) {
  return value === null
    || typeof value === 'string'
    || typeof value === 'number'
    || typeof value === 'boolean';
}

function hasUnpairedSurrogate(text) {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return true;
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

function normalize(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return null;

  const valueType = typeof value;
  if (valueType === 'string') {
    if (hasUnpairedSurrogate(value)) {
      throw new Error('TOON cannot encode a string with an unpaired surrogate');
    }
    return value;
  }
  if (valueType === 'boolean') return value;
  if (valueType === 'number') return Number.isFinite(value) ? value : null;
  if (valueType === 'bigint') {
    if (value >= BigInt(Number.MIN_SAFE_INTEGER) && value <= BigInt(Number.MAX_SAFE_INTEGER)) {
      return Number(value);
    }
    return value.toString();
  }
  if (valueType === 'function' || valueType === 'symbol') return null;

  if (value instanceof Date) return value.toISOString();

  if (typeof value.toJSON === 'function') {
    return normalize(value.toJSON(), seen);
  }

  if (seen.has(value)) return null;
  seen.add(value);

  try {
    if (value instanceof Set) {
      return Array.from(value).map((item) => normalize(item, seen));
    }
    if (value instanceof Map) {
      const result = {};
      value.forEach((mapValue, mapKey) => {
        result[String(mapKey)] = normalize(mapValue, seen);
      });
      return result;
    }
    if (Array.isArray(value)) {
      return Array.from(value, (item) => normalize(item, seen));
    }
    if (isPlainObject(value) || valueType === 'object') {
      const result = {};
      Object.keys(value).forEach((key) => {
        result[key] = normalize(value[key], seen);
      });
      return result;
    }
    return null;
  } finally {
    seen.delete(value);
  }
}

function encodeKey(key) {
  const text = String(key);
  if (UNQUOTED_KEY.test(text)) return text;
  return `"${escapeQuoted(text)}"`;
}

function escapeQuoted(value) {
  let result = '';
  for (const char of String(value)) {
    const code = char.charCodeAt(0);
    if (char === '\\') result += '\\\\';
    else if (char === '"') result += '\\"';
    else if (char === '\n') result += '\\n';
    else if (char === '\r') result += '\\r';
    else if (char === '\t') result += '\\t';
    else if (code <= 0x1f) result += `\\u${code.toString(16).padStart(4, '0')}`;
    else result += char;
  }
  return result;
}

function formatNumber(value) {
  if (Object.is(value, -0) || value === 0) return '0';

  const abs = Math.abs(value);
  if (abs >= 1e-6 && abs < 1e21) {
    const text = String(value);
    if (!/[eE]/.test(text)) return text;
  }

  const exponential = value.toExponential();
  return exponential.replace(/e([+-]?)(\d+)/i, (_, sign, digits) => {
    const normalizedSign = sign === '-' ? '-' : '+';
    return `e${normalizedSign}${digits}`;
  });
}

function needsQuotes(value, delimiter, isRoot) {
  if (value === '') return true;
  if (/^[ \t]|[ \t]$/.test(value)) return true;
  if (value === 'true' || value === 'false' || value === 'null') return true;
  if (NUMERIC_LIKE.test(value)) return true;
  if (/[:\"\\[\]{}]/.test(value)) return true;
  if (/[\u0000-\u001f]/.test(value)) return true;
  if (value.includes(delimiter)) return true;
  if (value.startsWith('-') || value.startsWith('#')) return true;
  if (isRoot && value.startsWith('\uFEFF')) return true;
  return false;
}

function encodePrimitive(value, delimiter, isRoot = false) {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return formatNumber(value);
  const text = String(value);
  if (!needsQuotes(text, delimiter, isRoot)) return text;
  return `"${escapeQuoted(text)}"`;
}

function encodeFieldList(fields) {
  return fields.map((field) => {
    const name = encodeKey(field.name);
    if (!field.children) return name;
    return `${name}{${encodeFieldList(field.children)}}`;
  }).join(DELIMITER);
}

function encodeHeader(key, length, fields, keyed) {
  const keyPart = key == null ? '' : encodeKey(key);
  const keyedMark = keyed ? ':' : '';
  const fieldsPart = fields ? `{${encodeFieldList(fields)}}` : '';
  return `${keyPart}[${length}${keyedMark}]${fieldsPart}:`;
}

function sameKeys(left, right) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  const keySet = new Set(leftKeys);
  return rightKeys.every((key) => keySet.has(key));
}

function collectFieldTree(objects) {
  const first = objects[0];
  const fields = [];

  for (const key of Object.keys(first)) {
    const column = objects.map((item) => item[key]);
    if (column.every(isPrimitive)) {
      fields.push({ name: key });
      continue;
    }

    const nestedObjects = column.every((item) => (
      isPlainObject(item) && Object.keys(item).length > 0
    ));
    if (!nestedObjects) return null;
    if (!column.every((item) => sameKeys(item, column[0]))) return null;

    const children = collectFieldTree(column);
    if (!children) return null;
    fields.push({ name: key, children });
  }

  return fields;
}

function getTabularFields(value) {
  if (!Array.isArray(value) || value.length === 0) return null;
  if (!value.every(isPlainObject)) return null;
  if (value.some((item) => Object.keys(item).length === 0)) return null;
  if (!value.every((item) => sameKeys(item, value[0]))) return null;
  return collectFieldTree(value);
}

function getKeyedFields(value) {
  if (!isPlainObject(value)) return null;
  const entries = Object.values(value);
  if (entries.length < 2) return null;
  if (!entries.every((item) => isPlainObject(item) && Object.keys(item).length > 0)) {
    return null;
  }
  if (!entries.every((item) => sameKeys(item, entries[0]))) return null;
  return collectFieldTree(entries);
}

function isPrimitiveArray(value) {
  return Array.isArray(value) && value.every(isPrimitive);
}

function indent(level) {
  return '  '.repeat(level);
}

function leafValues(value, fields) {
  const cells = [];
  fields.forEach((field) => {
    if (field.children) {
      cells.push(...leafValues(value[field.name], field.children));
      return;
    }
    cells.push(encodePrimitive(value[field.name], DELIMITER));
  });
  return cells;
}

function encodeRoot(value) {
  if (isPrimitive(value)) return encodePrimitive(value, DELIMITER, true);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return encodeArray(value, null, 0, true).join('\n');
  }
  if (!isPlainObject(value) || Object.keys(value).length === 0) return '';

  const keyedFields = getKeyedFields(value);
  if (keyedFields) return encodeKeyed(value, null, 0, keyedFields).join('\n');
  return encodeObject(value, 0).join('\n');
}

function encodeObject(value, depth) {
  return Object.keys(value).flatMap((key) => encodeField(key, value[key], depth));
}

function encodeField(key, value, depth) {
  const pad = indent(depth);
  const encodedKey = encodeKey(key);

  if (isPrimitive(value)) {
    return [`${pad}${encodedKey}: ${encodePrimitive(value, DELIMITER)}`];
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return [`${pad}${encodedKey}: []`];
    return encodeArray(value, key, depth, true);
  }

  if (!isPlainObject(value) || Object.keys(value).length === 0) {
    return [`${pad}${encodedKey}:`];
  }

  const keyedFields = getKeyedFields(value);
  if (keyedFields) return encodeKeyed(value, key, depth, keyedFields);

  return [`${pad}${encodedKey}:`, ...encodeObject(value, depth + 1)];
}

function encodeArray(value, key, depth, allowTabular) {
  const pad = indent(depth);

  if (isPrimitiveArray(value)) {
    const cells = value.map((item) => encodePrimitive(item, DELIMITER));
    return [`${pad}${encodeHeader(key, value.length)} ${cells.join(DELIMITER)}`];
  }

  const tabularFields = allowTabular ? getTabularFields(value) : null;
  if (tabularFields) {
    const rows = value.map((item) => (
      `${indent(depth + 1)}${leafValues(item, tabularFields).join(DELIMITER)}`
    ));
    return [`${pad}${encodeHeader(key, value.length, tabularFields)}`, ...rows];
  }

  const items = value.flatMap((item) => encodeListItem(item, depth + 1));
  return [`${pad}${encodeHeader(key, value.length)}`, ...items];
}

function encodeKeyed(value, key, depth, fields) {
  const pad = indent(depth);
  const rows = Object.keys(value).map((entryKey) => {
    const cells = leafValues(value[entryKey], fields).join(DELIMITER);
    return `${indent(depth + 1)}${encodeKey(entryKey)}: ${cells}`;
  });
  return [`${pad}${encodeHeader(key, Object.keys(value).length, fields, true)}`, ...rows];
}

function encodeListItem(value, depth) {
  const pad = indent(depth);

  if (isPrimitive(value)) {
    return [`${pad}- ${encodePrimitive(value, DELIMITER)}`];
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return [`${pad}- [0]:`];
    const lines = encodeArray(value, null, depth, false);
    lines[0] = `${pad}- ${lines[0].slice(pad.length)}`;
    return lines;
  }

  if (!isPlainObject(value) || Object.keys(value).length === 0) {
    return [`${pad}-`];
  }

  const keys = Object.keys(value);
  const firstLines = encodeField(keys[0], value[keys[0]], depth + 1);
  firstLines[0] = `${pad}- ${firstLines[0].slice(indent(depth + 1).length)}`;
  const rest = keys.slice(1).flatMap((key) => encodeField(key, value[key], depth + 1));
  return [...firstLines, ...rest];
}

function toToon(value) {
  return encodeRoot(normalize(value));
}

module.exports = toToon;
