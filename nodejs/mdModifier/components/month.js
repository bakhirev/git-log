const { template, formatMonth, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `# Commits by months{br}{br}`;

const MONTH = `
          ## {year}-{month}
          {br}{br}Commits by day: {days}
          {br}Total: {totalUsersNumber} authors ({authors}) worked on {totalTasksNumber} tasks.`;

const DAY = `{timestamp} commits by author: {commitsNumberByAuthor};`;

function modify(data) {
  return template().string(SUMMARY) + template(getItems(data))
    .formatter({
      month: formatMonth,
      days: (days) => '\n' + template(days)
        .formatter({
          commitsNumberByAuthor: getListWithCount,
        })
        .suffix()
        .string(DAY),
    })
    .suffix('\n\n')
    .string(MONTH);
}

module.exports = modify;
