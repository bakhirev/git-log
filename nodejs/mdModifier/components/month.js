const { template, formatMonth, getListWithCount, getItems } = require('../formatter');

const SUMMARY_TEXT = `
          The busiest day in the log had {maxCommitsInDay} commits.`;

const TEXT = `
          In {month}, {totalUsersNumber} authors ({authors}) worked on {totalTasksNumber} tasks.
          Commits by day: {days}.`;

function modifyMonth(data) {
  const items = getItems(data);
  const blocks = items.map((item) => {
    const days = template(item.days || [])
      .formatter({
        commitsNumberByAuthor: getListWithCount,
      })
      .string(`{timestamp}: {commitsNumber} commits ({commitsNumberByAuthor})`);

    return template({
      ...item,
      month: formatMonth(item.year, item.month) || item.id,
      days,
    }).string(TEXT);
  });

  if (data && data.maxCommitsInDay) {
    blocks.unshift(template({
      maxCommitsInDay: data.maxCommitsInDay,
    }).string(SUMMARY_TEXT));
  }

  return blocks.join('\n');
}

module.exports = modifyMonth;
