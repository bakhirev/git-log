const { getTextBlock, formatDate, getItems } = require('../formatter');

function modifyService(service) {
  return getItems(service).map((item) => getTextBlock({
    type: item.type,
    commits: `${item.commits} (from ${formatDate(item.from)} to ${formatDate(item.to)})`,
  })).join('\n\n');
}

module.exports = modifyService;
