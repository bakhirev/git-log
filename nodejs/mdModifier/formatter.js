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
  if (!value) return '';
  const time = new Date(value)
  if (isNaN(time)) return '';
  return time.toISOString().slice(0, 10);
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

function collapseInlineSpaces(text) {
  return String(text)
    .split('\n')
    .map((line) => {
      const indent = (line.match(/^[ \t]*/) || [''])[0];
      return indent + line.slice(indent.length).replaceAll(/[ \t]+/g, ' ');
    })
    .join('\n');
}

class Template {
  constructor(values) {
    this.values = values;
    this._prefix = getSpace();
    this._suffix = ', ';
    this.formatterCallbackByKey = {};
    this.formatterCallback = (v) => v;
  }
  prefix(prefix) {
    this._prefix = prefix;
    return this;
  }
  suffix(suffix) {
    this._suffix = suffix;
    return this;
  }
  formatter(callbacks) {
    if (typeof callbacks === 'function') {
      this.formatterCallback = callbacks;
    } else {
      this.formatterCallbackByKey = callbacks;
    }
    return this;
  }
  string(templateString) {
    const template = templateString
      .trim()
      .replaceAll(/[\r\n]+/g, '')
      .replaceAll(/[^\S\r\n]+/g, ' ');
    return Array.isArray(this.values)
      ? this.getStringForArray(template)
      : this.getStringForObject(template, this.values);
  }
  getStringForArray(templateString) {
    return this.values
      .map((data) => this.getStringForObject(templateString, data))
      .join(this._suffix);
  }
  getStringForObject(templateString, data) {
    let text = templateString;
    for (const key in data) {
      const formatter = this.formatterCallbackByKey[key] || this.formatterCallback;
      const value = this.getValueByFormatter(data[key], formatter);
      text = text.replaceAll(`{${key}}`, `${value}`);
    }
    return collapseInlineSpaces(`${this._prefix}${text}`.replaceAll('[unknown]', ''));
  }
  getValueByFormatter(value, formatter) {
    if (Array.isArray(value)) {
      return value.filter(v => v).map(formatter).join(', ');
    }
    if (!value && value !== 0) return 'unknown';
    return formatter(value);
  }
}

function template(values) {
  return new Template(values);
}

function getString(template, data = {}, formatter = (v) => v) {
  let text = String(template || '').replaceAll(/\s+/g, ' ');
  for (const key in data) {
    let value = formatter(data[key]);
    if (Array.isArray(value)) value = value.join(', ');
    if (!value && value !== 0) value = 'unknown';
    text = text.replaceAll(`{${key}}`, `${value}`);
  }
  return collapseInlineSpaces(text.replaceAll('[unknown]', ''));
}

module.exports = {
  getTextBlock,
  getListWithCount,
  getList,
  formatDate,
  formatMonth,
  getItems,
  getSpace,
  getString,
  template,
};
