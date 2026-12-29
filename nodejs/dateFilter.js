const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function getArgValue(args, name) {
  const prefix = `${name}=`;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === name) {
      return args[i + 1];
    }
    if (typeof arg === 'string' && arg.startsWith(prefix)) {
      return arg.slice(prefix.length);
    }
  }

  return undefined;
}

function parseDateBound(value, bound) {
  if (value == null || value === '' || String(value).startsWith('-')) {
    throw new Error(`${bound} requires a date`);
  }

  const text = String(value).trim();
  if (/^\d+$/.test(text)) {
    return Number(text);
  }

  const dateOnly = DATE_ONLY.exec(text);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]) - 1;
    const day = Number(dateOnly[3]);
    if (bound === '--until') {
      return Date.UTC(year, month, day, 23, 59, 59, 999);
    }
    return Date.UTC(year, month, day);
  }

  const milliseconds = new Date(text).getTime();
  if (Number.isNaN(milliseconds)) {
    throw new Error(`Invalid ${bound} date: ${text}`);
  }
  return milliseconds;
}

function parseOptionalDateBound(args, name) {
  const hasFlag = args.some((arg) => arg === name || (typeof arg === 'string' && arg.startsWith(`${name}=`)));
  if (!hasFlag) return undefined;
  return parseDateBound(getArgValue(args, name), name);
}

function filterCommitsByMilliseconds(commits, sinceMs, untilMs) {
  if (sinceMs == null && untilMs == null) {
    return commits;
  }

  return (commits || []).filter((commit) => {
    const milliseconds = commit?.milliseconds;
    if (typeof milliseconds !== 'number' || Number.isNaN(milliseconds)) {
      return false;
    }
    if (sinceMs != null && milliseconds < sinceMs) {
      return false;
    }
    if (untilMs != null && milliseconds > untilMs) {
      return false;
    }
    return true;
  });
}

module.exports = {
  getArgValue,
  parseDateBound,
  parseOptionalDateBound,
  filterCommitsByMilliseconds,
};
