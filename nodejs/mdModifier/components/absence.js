const { template, getItems } = require('../formatter');

const SUMMARY = `Periods with a prolonged absence of commits. If less than 30 days, it may be a vacation. If more, it may be a transfer to another department.\n\n`;

function modify(data) {
  const list = getItems(data).map((item) => (
    template({
      ...item,
      from: item.from.timestamp,
      to: item.to.timestamp,
    })
      .string('- {author} was absent for {duration} days (from {from} to {to});')
  )).join('\n');

  return SUMMARY + list;
}

module.exports = modify;
