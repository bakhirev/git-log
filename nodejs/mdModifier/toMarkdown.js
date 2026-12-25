function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isArrayOfObjects(value) {
  return Array.isArray(value)
    && value.length > 0
    && value.every((item) => isPlainObject(item));
}

function escapeCell(text) {
  return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function formatCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'object') {
    return escapeCell(JSON.stringify(value));
  }
  return escapeCell(value);
}

function collectColumns(rows) {
  const columns = [];
  const seen = new Set();

  rows.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    });
  });

  return columns;
}

function arrayOfObjectsToMarkdownTable(rows) {
  if (!isArrayOfObjects(rows)) {
    return '';
  }

  const columns = collectColumns(rows);
  if (columns.length === 0) {
    return '';
  }

  const header = `| ${columns.map((column) => escapeCell(column)).join(' | ')} |`;
  const separator = `| ${columns.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => (
    `| ${columns.map((column) => formatCell(row[column])).join(' | ')} |`
  ));

  return [header, separator, ...body].join('\n');
}

const MAX_OBJECT_KEYS_TO_EXPAND = 30;

function toJsonBlock(value) {
  return `\`\`\`json\n${JSON.stringify(value)}\n\`\`\``;
}

function toMarkdown(value, headingLevel = 4) {
  if (value === null || value === undefined) {
    return '';
  }

  if (isArrayOfObjects(value)) {
    return arrayOfObjectsToMarkdownTable(value);
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '';
    }
    return value.map((item) => `- ${formatCell(item)}`).join('\n');
  }

  if (isPlainObject(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      return '';
    }

    if (headingLevel > 6 || keys.length > MAX_OBJECT_KEYS_TO_EXPAND) {
      return toJsonBlock(value);
    }

    const hashes = '#'.repeat(headingLevel);
    return keys.map((key) => {
      const nested = toMarkdown(value[key], headingLevel + 1);
      if (!nested) {
        return `${hashes} ${key}`;
      }
      return `${hashes} ${key}\n\n${nested}`;
    }).join('\n\n');
  }

  return String(value);
}

module.exports = toMarkdown;
module.exports.arrayOfObjectsToMarkdownTable = arrayOfObjectsToMarkdownTable;
