const { template, formatDate, getItems } = require('../formatter');

const ITEM_TEXT = `
          {author} used the beautiful task number {task} on {date}.`;

const AUTHOR_TEXT = `
          {author} used the following beautiful task numbers: {tasks}.`;

function modifyBeautifulTaskNumbers(data) {
  if (!data) {
    return '';
  }

  if (Array.isArray(data) || Array.isArray(data.totalInfo)) {
    return getItems(data).map((item) => template({
      ...item,
      date: formatDate(item.timestamp || item.milliseconds),
    }).string(ITEM_TEXT)).join('\n');
  }

  const byName = data.totalInfoByName || data;
  return Object.entries(byName).map(([author, tasks]) => {
    const list = template((tasks || []).map((task) => ({
      task: task.task || task.taskNumber,
      date: formatDate(task.timestamp || task.milliseconds),
    }))).string(`{task} on {date}`);

    return template({
      author,
      tasks: list,
    }).string(AUTHOR_TEXT);
  }).join('\n');
}

module.exports = modifyBeautifulTaskNumbers;
