const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Release {title} ran from {from} to {to} and included {totalPR} pull requests
          ({prIds}). The delay was {delayInDays} days, and the wait until the next release
          was {daysAwaitNextRelease} days.`;

function modifyRelease(data) {
  return getItems(data).map((item) => template({
    ...item,
    from: formatDate(item.from) || formatDate(item.dateCreate),
    to: formatDate(item.to) || formatDate(item.dateMerge),
  }).string(TEXT)).join('\n');
}

module.exports = modifyRelease;
