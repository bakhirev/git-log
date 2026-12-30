function getSpace(gap = 2) {
  if (gap === 2) return '  ';
  if (gap === 4) return '    ';
  return (new Array(gap)).fill(' ').join('');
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

function get2Number(time) {
  return time < 10 ? `0${time}` : time;
}

function getDateForExcel(timestamp) {
  if (!timestamp && timestamp !== 0) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return `${get2Number(date.getDate())}.${get2Number(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function getStringWithCapitalLetter(text) {
  const formattedText = text || '';
  const firstSymbol = formattedText?.[0]?.toUpperCase() || '';
  return `${firstSymbol}${formattedText?.slice(1) || ''}`;
}

function formatDate(timestamp) {
  return getFormattedDate(timestamp, false);
}
function formatDateTime(timestamp) {
  return getFormattedDate(timestamp, true);
}

function getFormattedDate(timestamp, withTime) {
  if (!timestamp) return '';
  const time = new Date(timestamp)
  if (isNaN(time)) return '';
  if (withTime) {
    return time.toISOString().slice(0, 10).replace('T', ' ');
  }
  return time.toISOString().slice(0, 10);
}

function formatMonth(month) {
  if (!month && month !== 0) return '';
  return String(Number(month) + 1).padStart(2, '0');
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
    this._prefix = '';
    this._suffix = ', ';
    this.formatterCallbackByKey = {};
    this.formatterCallback = (v) => v;
  }
  prefix(prefix) {
    this._prefix = prefix;
    return this;
  }
  suffix(suffix) {
    this._suffix = suffix ?? '\n';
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
    return collapseInlineSpaces(`${this._prefix}${text}`.replaceAll('[unknown]', '')).replaceAll(`{br}`, '\n');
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

module.exports = {
  getListWithCount,
  getList,
  formatDate,
  formatDateTime,
  formatMonth,
  getDateForExcel,
  getStringWithCapitalLetter,
  getItems,
  getSpace,
  template,
};
