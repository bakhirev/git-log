const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Service {type} produced {commits} commits (from {from} to {to}).`;

function modifyService(data) {
  return getItems(data).map((item) => template({
    ...item,
    from: formatDate(item.from),
    to: formatDate(item.to),
  }).string(TEXT)).join('\n');
}

module.exports = modifyService;
