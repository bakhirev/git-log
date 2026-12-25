const { getTextBlock, getListWithCount, formatDate, getItems } = require('../formatter');

function modifyScope(scope) {
  return getItems(scope).map((item) => getTextBlock({
    scope: item.scope || '(no scope)',
    commits: `${item.commits} (from ${formatDate(item.firstCommit)} to ${formatDate(item.lastCommit)})`,
    tasks: item.totalTasks,
    authors: item.totalAuthors,
    'total days': item.totalDays,
    '  with commits': item.totalDaysWorked,
    '  by authors': item.totalDaysWorkedByAuthor,
    cost: item.cost,
    types: getListWithCount(item.types || {}),
    companies: getListWithCount(item.companies || {}),
    'commits by author': getListWithCount(item.commitsByAuthor || {}),
    'tasks by author': getListWithCount(item.tasksByAuthor || {}),
  })).join('\n\n');
}

module.exports = modifyScope;
