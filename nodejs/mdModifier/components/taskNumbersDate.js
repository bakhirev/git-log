const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Task code {taskCode} first appeared with the following numbers: {tasks}.`;

function getTaskNumbersText(item) {
  const tasks = template(item.taskNumbers || [])
    .formatter({
      milliseconds: formatDate,
    })
    .string(`{task} on {milliseconds}`);

  return template({
    ...item,
    tasks,
  }).string(TEXT);
}

function modifyTaskNumbersDate(data) {
  const items = getItems(data);
  if (items.length) {
    return items.map(getTaskNumbersText).join('\n');
  }

  if (!data || typeof data !== 'object') {
    return '';
  }

  return Object.values(data)
    .filter((item) => item && typeof item === 'object')
    .map(getTaskNumbersText)
    .join('\n');
}

module.exports = modifyTaskNumbersDate;
