const { getTextBlock, getList, formatDate, formatMonth, getItems } = require('../formatter');

function modifyTaskCodes(taskCodes) {
  return getItems(taskCodes).map((item) => getTextBlock({
    'task code': item.taskCode,
    tasks: item.tasks,
    period: `${formatDate(item.from)} — ${formatDate(item.to)}`,
    authors: item.totalAuthors,
    'total days': item.totalDays,
    '  with commits': item.totalDaysWorked,
    'lines in task': item.linesInTask,
    active: item.isActive ? 'yes' : 'no',
    'authors list': getList(
      item.authors,
      (author) => `${author.author}: ${author.totalTasks} tasks, ${author.totalDays} days (${formatDate(author.firstCommit)} — ${formatDate(author.lastCommit)})`,
    ),
    months: getList(
      item.months,
      (month) => `${formatMonth(month.year, month.month)}: ${month.newTaskInMonth} new, ${month.tasksFixedThisGroup} fixed, ${month.tasksInBacklog} in backlog`,
    ),
  })).join('\n\n');
}

module.exports = modifyTaskCodes;
