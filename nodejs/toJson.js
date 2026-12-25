function toJson(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;

  const valueType = typeof value;
  if (valueType === 'number' || valueType === 'string' || valueType === 'boolean') {
    return value;
  }
  if (valueType === 'bigint') return value.toString();
  if (valueType === 'function') return undefined;

  if (value instanceof Date) return value.toISOString();

  if (seen.has(value)) return undefined;
  seen.add(value);

  try {
    if (value instanceof Map) {
      const result = {};
      value.forEach((mapValue, mapKey) => {
        result[String(mapKey)] = toJson(mapValue, seen);
      });
      return result;
    }

    if (value instanceof Set) {
      return Array.from(value).map((item) => toJson(item, seen));
    }

    if (Array.isArray(value)) {
      return value.map((item) => toJson(item, seen));
    }

    const result = {};
    Object.keys(value).forEach((key) => {
      const converted = toJson(value[key], seen);
      if (converted !== undefined) {
        result[key] = converted;
      }
    });
    return result;
  } finally {
    seen.delete(value);
  }
}

module.exports = toJson;
