const { template, formatDate, formatMonth, getItems } = require('../formatter');

const TEXT = `
          Task code {taskCode} collected {tasks} tasks from {from} to {to} ({totalDays} days,
          {totalDaysWorked} days with commits) with {totalAuthors} authors. The average task
          size was {linesInTask} lines. Status: {status}. Authors: {authors}. Months: {months}.`;

function modifyTaskCodes(data) {
  return getItems(data).map((item) => {
    const authors = template(item.authors || [])
      .formatter({
        firstCommit: formatDate,
        lastCommit: formatDate,
      })
      .string(`{author}: {totalTasks} tasks, {totalDays} days (from {firstCommit} to {lastCommit})`);

    const months = template((item.months || []).map((month) => ({
      ...month,
      month: formatMonth(month.year, month.month),
    }))).string(`{month}: {newTaskInMonth} new, {tasksFixedThisGroup} fixed, {tasksInBacklog} in backlog`);

    return template({
      ...item,
      from: formatDate(item.from),
      to: formatDate(item.to),
      status: item.isActive ? 'still active' : 'no longer active',
      authors,
      months,
    }).string(TEXT);
  }).join('\n');
}

module.exports = modifyTaskCodes;
