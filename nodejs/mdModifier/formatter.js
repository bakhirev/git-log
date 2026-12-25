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

module.exports = {
  getTextBlock,
  getListWithCount,
  getList,
};
