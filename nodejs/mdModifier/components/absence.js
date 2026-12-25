const { getTextBlock, formatDate, getItems } = require('../formatter');

function modifyAbsence(absence) {
  return getItems(absence).map((item) => getTextBlock({
    user: item.author,
    duration: `${item.duration} days`,
    period: `${formatDate(item.from)} — ${formatDate(item.to)}`,
  })).join('\n\n');
}

module.exports = modifyAbsence;
