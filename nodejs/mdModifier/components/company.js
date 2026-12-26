const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          {company} worked from {from} to {to} ({totalDays} days on this project, {totalDaysWorked}
          days with commits) and closed {totalTasks} tasks across {totalTaskCodes} task codes with
          {totalAuthors} authors. The average task size was {linesInTask} lines. Status: {status}.
          Authors: {authors}. Task codes: {taskCodes}.`;

function modifyCompany(data) {
  return getItems(data).map((item) => {
    const authors = template(item.authors || [])
      .formatter({
        firstCommit: formatDate,
        lastCommit: formatDate,
      })
      .string(`{author}: {totalTasks} tasks, {totalDaysWorked} days (from {firstCommit} to {lastCommit})`);

    const taskCodes = template(item.taskCodes || [])
      .string(`{taskCode}: {totalTasks} tasks, {totalAuthors} authors`);

    return template({
      ...item,
      from: formatDate(item.from),
      to: formatDate(item.to),
      status: item.isActive ? 'still active' : 'no longer active',
      authors,
      taskCodes,
    }).string(TEXT);
  }).join('\n');
}

module.exports = modifyCompany;
