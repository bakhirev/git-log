const YAML_PLAIN_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
const YAML_RESERVED = /^(?:null|Null|NULL|~|true|True|TRUE|false|False|FALSE|yes|Yes|YES|no|No|NO|on|On|ON|off|Off|OFF)$/;
const YAML_NUMBER = /^[+-]?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function escapeYamlDoubleQuoted(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

function needsQuotes(value) {
  if (value === '') return true;
  if (/^\s|\s$/.test(value)) return true;
  if (YAML_RESERVED.test(value) || YAML_NUMBER.test(value)) return true;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return true;
  if (/[:#\[\]{},&*!|>'"%@`\n\r\t]/.test(value)) return true;
  if (/^[-?:]/.test(value)) return true;
  return false;
}

function encodeYamlString(value) {
  if (!needsQuotes(value)) return value;
  return `"${escapeYamlDoubleQuoted(value)}"`;
}

function encodeYamlKey(key) {
  const text = String(key);
  if (YAML_PLAIN_KEY.test(text) && !YAML_RESERVED.test(text)) return text;
  return `"${escapeYamlDoubleQuoted(text)}"`;
}

function encodeYamlPrimitive(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'null';
    if (Object.is(value, -0)) return '0';
    return String(value);
  }
  return encodeYamlString(String(value));
}

function indent(level) {
  return '  '.repeat(level);
}

function encodeYamlValue(value, level) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return encodeYamlPrimitive(value);
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value.map((item) => encodeYamlArrayItem(item, level)).join('\n');
  }

  const keys = Object.keys(value);
  if (keys.length === 0) return '{}';
  return keys.map((key) => encodeYamlField(key, value[key], level)).join('\n');
}

function encodeYamlField(key, value, level) {
  const pad = indent(level);
  const encodedKey = encodeYamlKey(key);

  if (value === null || value === undefined || typeof value !== 'object') {
    return `${pad}${encodedKey}: ${encodeYamlPrimitive(value)}`;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return `${pad}${encodedKey}: []`;
    return `${pad}${encodedKey}:\n${encodeYamlValue(value, level + 1)}`;
  }

  if (Object.keys(value).length === 0) return `${pad}${encodedKey}: {}`;
  return `${pad}${encodedKey}:\n${encodeYamlValue(value, level + 1)}`;
}

function encodeYamlArrayItem(value, level) {
  const pad = indent(level);

  if (value === null || value === undefined || typeof value !== 'object') {
    return `${pad}- ${encodeYamlPrimitive(value)}`;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return `${pad}- []`;
    return `${pad}-\n${encodeYamlValue(value, level + 1)}`;
  }

  const keys = Object.keys(value);
  if (keys.length === 0) return `${pad}- {}`;

  const firstKey = keys[0];
  const firstLines = encodeYamlField(firstKey, value[firstKey], level + 1).split('\n');
  firstLines[0] = `${pad}- ${firstLines[0].slice(indent(level + 1).length)}`;

  const rest = keys.slice(1).map((key) => encodeYamlField(key, value[key], level + 1));
  return [...firstLines, ...rest].join('\n');
}

function toYaml(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return `${encodeYamlPrimitive(value)}\n`;
  }
  if (Array.isArray(value) && value.length === 0) return '[]\n';
  if (isPlainObject(value) && Object.keys(value).length === 0) return '{}\n';
  return `${encodeYamlValue(value, 0)}\n`;
}

module.exports = toYaml;
