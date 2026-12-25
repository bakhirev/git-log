const { getTextBlock, formatDate, getItems } = require('../formatter');

function modifyRelease(release) {
  return getItems(release).map((item) => getTextBlock({
    release: item.title,
    period: `${formatDate(item.from) || formatDate(item.dateCreate)} — ${formatDate(item.to) || formatDate(item.dateMerge)}`,
    pr: item.totalPR,
    'delay in days': item.delayInDays,
    'days await next release': item.daysAwaitNextRelease,
    'pr ids': item.prIds,
  })).join('\n\n');
}

module.exports = modifyRelease;
