const { getTextBlock, formatDate, getItems } = require('../formatter');

function modifyTasks(tasks) {
  return getItems(tasks).map((item) => getTextBlock({
    task: item.task,
    description: item.description,
    commits: `${item.commits} (from ${formatDate(item.firstCommit)} to ${formatDate(item.lastCommit)})`,
    'first author': item.firstAuthor,
    authors: item.authors,
    types: item.types,
    scope: item.scope,
    'total days': item.totalDays,
    '  with commits': item.totalDaysWorked,
    '  in backlog': item.totalDaysInBacklog,
    pr: item.prIds,
    release: item.releaseIds,
  })).join('\n\n');
}

module.exports = modifyTasks;
