const { template, getListWithCount } = require('../formatter');

const SUMMARY_TEXT = `
          Authors were ranked across the following places: {places}.`;

const TEXT = `
          {user} took the following places: {places}.`;

function modifyScoring(data) {
  if (!data || typeof data !== 'object') {
    return '';
  }

  const byName = data.totalInfoByName || data;
  const authors = Object.keys(byName).filter((key) => byName[key] && typeof byName[key] === 'object' && !Array.isArray(byName[key]));
  if (!authors.length) {
    return '';
  }

  const summary = data.total
    ? template({ places: data.total })
      .formatter({ places: getListWithCount })
      .string(SUMMARY_TEXT)
    : '';

  const blocks = authors.map((author) => template({
    user: author,
    places: byName[author] || {},
  })
    .formatter({ places: getListWithCount })
    .string(TEXT));

  return [summary, ...blocks].filter(Boolean).join('\n');
}

module.exports = modifyScoring;
