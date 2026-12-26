const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          {author} was absent for {duration} days (from {from} to {to}).`;

function modifyAbsence(data) {
  return getItems(data).map((item) => template({
    ...item,
    from: formatDate(item.from),
    to: formatDate(item.to),
  }).string(TEXT)).join('\n');
}

module.exports = modifyAbsence;
