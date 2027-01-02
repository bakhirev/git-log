const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Service {type} recorded {commits} commits (from {from} to {to}).`;

function modify(data) {
  return template(getItems(data))
    .formatter({
      from: formatDate,
      to: formatDate,
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
