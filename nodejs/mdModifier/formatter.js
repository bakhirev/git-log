function getSpace(gap = 2) {
  if (gap === 2) return '  ';
  if (gap === 4) return '    ';
  return (new Array(gap)).fill(' ').join('');
}

function getTextBlock(data, gap = 2) {
  const text = [];
  const space = getSpace(gap);
  for (let id in data) {
    let value = data[id];
    if (Array.isArray(value)) value = value.join(', ');
    if (value || value === 0) text.push(`${id}: ${value}`);
  }
  return space + text.join(`\n${space}`);
}

function getListWithCount(data) {
  return Object.entries(data).map(([key, value]) => `${key} (${value})`).join(', ');
}

function getList(list, template, gap = 4) {
  const space = getSpace(gap);
  const text = (list || []).map((item) => `${space}— ${template(item)};`).join('\n');
  if (!text) return 'unknown';
  return `\n${text}`;
}

function formatDate(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    return value;
  }
  if (typeof value === 'object') {
    if (value.timestamp) return formatDate(value.timestamp);
    if (value.milliseconds || value.milliseconds === 0) return formatDate(value.milliseconds);
    return '';
  }
  if (typeof value !== 'number') return String(value);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatMonth(year, month) {
  if (year === undefined || month === undefined) return '';
  return `${year}-${String(Number(month) + 1).padStart(2, '0')}`;
}

function getItems(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (Array.isArray(value.totalInfo)) return value.totalInfo;
  return [];
}

module.exports = {
  getTextBlock,
  getListWithCount,
  getList,
  formatDate,
  formatMonth,
  getItems,
};
