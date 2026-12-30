const { template, formatMonth, getListWithCount } = require('../formatter');

const SUMMARY = `The busiest day in the log had  commits.\n\n`;

const MONTH = `
          # {year}-{month}
          {id}Commits by day: {days}
          {id}Total: {totalUsersNumber} authors ({authors}) worked on {totalTasksNumber} tasks.`;

const DAY = `{timestamp} commits by author: {commitsNumberByAuthor};`;

function modify(data) {
    return SUMMARY + template(data)
      .formatter({
        id: () => '\n\n',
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
