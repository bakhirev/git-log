const { getTextBlock, getListWithCount } = require('../formatter');

function modifyScoring(scoring) {
  if (!scoring || typeof scoring !== 'object') {
    return '';
  }

  const byName = scoring.totalInfoByName || scoring;
  const authors = Object.keys(byName).filter((key) => byName[key] && typeof byName[key] === 'object');
  if (!authors.length) {
    return '';
  }

  const summary = scoring.total
    ? getTextBlock({ places: getListWithCount(scoring.total) })
    : '';

  const blocks = authors.map((author) => getTextBlock({
    user: author,
    places: getListWithCount(byName[author] || {}),
  }));

  return [summary, ...blocks].filter(Boolean).join('\n\n');
}

module.exports = modifyScoring;
