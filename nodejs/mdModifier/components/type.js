const { getTextBlock, getListWithCount, getItems } = require('../formatter');

function modifyType(type) {
  return getItems(type).map((item) => getTextBlock({
    type: item.type,
    commits: item.commits,
    days: item.days,
    tasks: item.tasks,
    'days by authors': item.daysByAuthorsTotal,
    'commits by author': getListWithCount(item.commitsByAuthors || {}),
  })).join('\n\n');
}

module.exports = modifyType;
