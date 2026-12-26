const { template, formatDate, getListWithCount, getItems } = require('../formatter');

const TEXT = `
          Scope {scope} collected {commits} commits (from {firstCommit} to {lastCommit},
          {totalDays} days, {totalDaysWorked} days with commits, {totalDaysWorkedByAuthor}
          author-days) across {totalTasks} tasks and {totalAuthors} authors. The estimated cost
          was {cost}$. Types: {types}. Companies: {companies}. Commits by author: {commitsByAuthor}.
          Tasks by author: {tasksByAuthor}.`;

function modifyScope(data) {
  return getItems(data).map((item) => template({
    ...item,
    scope: item.scope || 'without a scope',
    firstCommit: formatDate(item.firstCommit),
    lastCommit: formatDate(item.lastCommit),
  })
    .formatter({
      types: getListWithCount,
      companies: getListWithCount,
      commitsByAuthor: getListWithCount,
      tasksByAuthor: getListWithCount,
      cost: Math.ceil,
    })
    .string(TEXT)).join('\n');
}

module.exports = modifyScope;
