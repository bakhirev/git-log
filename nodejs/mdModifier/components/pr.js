const { getTextBlock, formatDate, getItems } = require('../formatter');

function modifyPr(pr) {
  return getItems(pr).map((item) => getTextBlock({
    pr: item.prExternalId || item.prId,
    description: item.description,
    author: item.author,
    task: item.task,
    company: item.company,
    branch: item.branch,
    merged: formatDate(item.dateMergeFull || item.dateMerge),
    created: formatDate(item.dateCreate),
    'days in review': item.daysInReview,
    'days work on task': item.daysWorkOnTask,
    'days await release': item.daysAwaitRelease,
    types: item.types,
    scope: item.scope,
  })).join('\n\n');
}

module.exports = modifyPr;
