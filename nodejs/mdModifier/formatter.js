function getListWithCount(data) {
  return Object.entries(data || {}).map(([key, value]) => `${key} (${value})`).join(', ');
}

function get2Number(time) {
  return String(time).padStart(2, '0');
}

function getDateForExcel(timestamp) {
  if (!timestamp && timestamp !== 0) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return `${get2Number(date.getDate())}.${get2Number(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function getStringWithCapitalLetter(text = '') {
  return text ? text[0].toUpperCase() + text.slice(1) : '';
}

function formatDate(timestamp) {
  return getFormattedDate(timestamp, false);
}

function formatDateTime(timestamp) {
  return getFormattedDate(timestamp, true);
}

function getFormattedDate(timestamp, withTime) {
  if (!timestamp) return '';
  const time = new Date(timestamp);
  if (Number.isNaN(time.getTime())) return '';
  const iso = time.toISOString();
  return withTime ? iso.slice(0, 19).replace('T', ' ') : iso.slice(0, 10);
}

function formatMonth(month) {
  if (month == null || month === '') return '';
  return String(Number(month) + 1).padStart(2, '0');
}

function getItems(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (Array.isArray(value.totalInfo)) return value.totalInfo;
  return [];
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
    const keys = new Set([
      ...Object.keys(data || {}),
      ...Object.keys(this.formatterCallbackByKey),
    ]);
    keys.forEach((key) => {
      const customFormatter = this.formatterCallbackByKey[key];
      const raw = data?.[key];
      const value = customFormatter
        ? (customFormatter(raw, data) ?? '')
        : this.getValueByFormatter(raw, this.formatterCallback, data);
      text = text.replaceAll(`{${key}}`, `${value}`);
    });
    return `${this._prefix}${text}`
      .replaceAll('{br}', '\n')
      .replaceAll('[]', '')
      .replaceAll(';, ', ';');
  }
  getValueByFormatter(value, formatter, data) {
    if (Array.isArray(value)) {
      return value.filter((item) => item).map((item) => formatter(item, data)).join(', ');
    }
    return formatter(value, data) ?? '';
  }
}

function template(values) {
  return new Template(values);
}

module.exports = {
  getListWithCount,
  formatDate,
  formatDateTime,
  formatMonth,
  getDateForExcel,
  getStringWithCapitalLetter,
  getItems,
  template,
};
