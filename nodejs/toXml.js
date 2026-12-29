const XML_NAME = /^[A-Za-z_][A-Za-z0-9._-]*$/;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isXmlName(name) {
  return XML_NAME.test(String(name));
}

function indent(level) {
  return '  '.repeat(level);
}

function openTag(tag, attrs) {
  if (!attrs) return `<${tag}>`;
  const parts = Object.keys(attrs).map((key) => `${key}="${escapeXml(attrs[key])}"`);
  return `<${tag} ${parts.join(' ')}>`;
}

function renderValue(value, tag, level, attrs) {
  const pad = indent(level);

  if (value === null || value === undefined) {
    return `${pad}${openTag(tag, attrs).replace(/>$/, '/>')}`;
  }

  const valueType = typeof value;
  if (valueType === 'number' || valueType === 'string' || valueType === 'boolean') {
    return `${pad}${openTag(tag, attrs)}${escapeXml(value)}</${tag}>`;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return `${pad}${openTag(tag, attrs).replace(/>$/, '/>')}`;
    }
    const children = value.map((item) => renderValue(item, 'item', level + 1));
    return `${pad}${openTag(tag, attrs)}\n${children.join('\n')}\n${pad}</${tag}>`;
  }

  if (valueType === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      return `${pad}${openTag(tag, attrs).replace(/>$/, '/>')}`;
    }
    const children = keys.map((key) => {
      if (isXmlName(key)) {
        return renderValue(value[key], key, level + 1);
      }
      return renderValue(value[key], 'entry', level + 1, { name: key });
    });
    return `${pad}${openTag(tag, attrs)}\n${children.join('\n')}\n${pad}</${tag}>`;
  }

  return `${pad}${openTag(tag, attrs)}${escapeXml(value)}</${tag}>`;
}

function toXml(value, rootName = 'root') {
  const tag = isXmlName(rootName) ? rootName : 'root';
  return `<?xml version="1.0" encoding="UTF-8"?>\n${renderValue(value, tag, 0)}\n`;
}

module.exports = toXml;
