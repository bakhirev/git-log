const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          {index}) {company} provided {totalAuthors} employees from {from} to {to}
          ({totalDays} days on this project, {totalDaysWorked} days with commits).
          They closed {totalTasks} tasks. The average task size was {linesInTask} lines.
          Current status company "{status}".
          Details by employees: {br}{authors} Details by departments: {br}{taskCodes}{br}`;

function modifyCompany(data) {
  return getItems(data).map((item, index) => {
    const authors = template(item.authors || [])
      .formatter({
        firstCommit: formatDate,
        lastCommit: formatDate,
      })
      .suffix()
      .string(`- {author}: {totalTasks} tasks, {totalDaysWorked} days (from {firstCommit} to {lastCommit});`);

    const taskCodes = template(item.taskCodes || [])
      .suffix()
      .string(`- {taskCode}: {totalTasks} tasks, {totalAuthors} employee;`);

    return template({
      ...item,
      from: formatDate(item.from),
      to: formatDate(item.to),
      status: item.isActive ? 'still active' : 'no longer active',
      authors: authors ? `${authors}\n` : '\n',
      taskCodes: taskCodes ? `\n${taskCodes}\n` : '\n',
      index: index + 1,
    }).string(TEXT);
  }).join('\n');
}

module.exports = modifyCompany;
