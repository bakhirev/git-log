const { template, formatDate, getListWithCount } = require('../formatter');

const TEXT = `- {pathString} ({lines} lines, {addedLines} added, {removedLines} removed, {changedLines} changed) - {commits} commits across {totalTasks} tasks (from {firstCommit} to {lastCommit}) over {totalDays} working days. Created by {createAuthor} in {createYear}. Development took {personDays} person-days. Contribution by authors: {authors}. Contribution by companies: {companies}. Contribution by scope: {scope}. Estimated cost \${money}. Commit types: {types};`;

function getPersonDays(daysByAuthor) {
  return Object.values(daysByAuthor || {}).reduce((sum, days) => {
    if (Array.isArray(days)) return sum + days.length;
    return sum + (Number(days) || 0);
  }, 0);
}

function formatFileRecordList(items) {
  return template(items)
    .formatter({
      firstCommit: formatDate,
      lastCommit: formatDate,
      personDays: (_, item) => getPersonDays(item.daysByAuthor),
      authors: getListWithCount,
      companies: getListWithCount,
      scope: getListWithCount,
      types: getListWithCount,
      money: Math.ceil,
    })
    .suffix()
    .string(TEXT);
}

module.exports = {
  formatFileRecordList,
};
