const { template, formatDate, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `# Scope of work (by feature){br}{br}`;

const TEXT = `
          {scope} collected {commits} commits (from {firstCommit} to {lastCommit},
          {totalDays} days, {totalDaysWorked} days with commits, {totalDaysWorkedByAuthor}
          author-days) across {totalTasks} tasks and {totalAuthors} authors. The estimated cost
          was \${cost}. Commit types: {types}. Companies: {companies}. Commits by author: {commitsByAuthor}.
          Tasks by author: {tasksByAuthor}.{br}`;

function modify(data) {
  const items = getItems(data);
  if (!items.length) return '';
  return template().string(SUMMARY) + template(items)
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
    .suffix()
    .string(TEXT);
}

module.exports = modify;
