const { template, formatDate, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `Scope of work (by feature).\n\n`

const TEXT = `
          {scope} collected {commits} commits (from {firstCommit} to {lastCommit},
          {totalDays} days, {totalDaysWorked} days with commits, {totalDaysWorkedByAuthor}
          author-days) across {totalTasks} tasks and {totalAuthors} authors. The estimated cost
          was \${cost}. Commit types: {types}. Companies: {companies}. Commits by author: {commitsByAuthor}.
          Tasks by author: {tasksByAuthor}.{br}`;

function modify(data) {
  if (!data.length) return '';
  return SUMMARY + getItems(data).map((item) => template(item)
    .formatter({
      scope: (scope) => scope ? `Scope "${scope}"` : 'Without a scope',
      firstCommit: formatDate,
      lastCommit: formatDate,
      types: getListWithCount,
      companies: getListWithCount,
      commitsByAuthor: getListWithCount,
      tasksByAuthor: getListWithCount,
      cost: Math.ceil,
    })
    .string(TEXT)).join('\n');
}

module.exports = modify;
