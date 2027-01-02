const { template, formatDate, getItems } = require('../formatter');

const SUMMARY = `# Information about companies{br}{br}`;

const TEXT = `
          {index}) {company} provided {totalAuthors} employees from {from} to {to}
          ({totalDays} days on this project, {totalDaysWorked} days with commits).
          They closed {totalTasks} tasks. The average task size was {linesInTask} lines.
          Current status company "{status}".
          Details by employees: {br}{authors} Details by departments: {taskCodes}`;

function modify(data) {
  const items = getItems(data).map((item, index) => ({
    ...item,
    index: index + 1,
  }));

  return template().string(SUMMARY) + template(items)
    .formatter({
      from: formatDate,
      to: formatDate,
      status: (_, item) => item.isActive ? 'still active' : 'no longer active',
      authors: (authors) => {
        const text = template(authors || [])
          .formatter({
            firstCommit: formatDate,
            lastCommit: formatDate,
          })
          .suffix()
          .string(`- {author}: {totalTasks} tasks, {totalDaysWorked} days (from {firstCommit} to {lastCommit});`);
        return text ? `${text}\n` : '\n';
      },
      taskCodes: (taskCodes) => {
        const text = template(taskCodes || [])
          .suffix()
          .string(`- {taskCode}: {totalTasks} tasks, {totalAuthors} employee;`);
        return text ? `\n${text}\n` : '\n';
      },
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
