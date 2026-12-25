const { getTextBlock, getList, formatDate, getItems } = require('../formatter');

function modifyCompany(company) {
  return getItems(company).map((item) => getTextBlock({
    company: item.company,
    period: `${formatDate(item.from)} — ${formatDate(item.to)}`,
    tasks: item.totalTasks,
    'task codes': item.totalTaskCodes,
    authors: item.totalAuthors,
    'total days': item.totalDays,
    '  with commits': item.totalDaysWorked,
    'lines in task': item.linesInTask,
    active: item.isActive ? 'yes' : 'no',
    'authors list': getList(
      item.authors,
      (author) => `${author.author}: ${author.totalTasks} tasks, ${author.totalDaysWorked} days (${formatDate(author.firstCommit)} — ${formatDate(author.lastCommit)})`,
    ),
    'task codes list': getList(
      item.taskCodes,
      (taskCode) => `${taskCode.taskCode}: ${taskCode.totalTasks} tasks, ${taskCode.totalAuthors} authors`,
    ),
  })).join('\n\n');
}

module.exports = modifyCompany;
