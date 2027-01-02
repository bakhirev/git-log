const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Task code {taskCode} first appeared with the following numbers: {tasks}.`;

function getTaskNumberItems(data) {
  const items = getItems(data);
  if (items.length) return items;
  if (!data || typeof data !== 'object') return [];
  return Object.values(data).filter((item) => item && typeof item === 'object');
}

function modify(data) {
  return template(getTaskNumberItems(data))
    .formatter({
      tasks: (_, item) => template(item.taskNumbers || [])
        .formatter({
          milliseconds: formatDate,
        })
        .string(`{task} on {milliseconds}`),
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
