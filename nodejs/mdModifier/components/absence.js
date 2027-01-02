const { template, getItems } = require('../formatter');

const SUMMARY = `
  # Periods with a prolonged absence of commits.
  {br}
  {br}If less than 30 days,  it may be a vacation. If more, it may be a transfer to another department.
  {br}{br}`;

function modify(data) {
  return template().string(SUMMARY) + template(getItems(data))
    .formatter({
      from: (from) => from.timestamp,
      to: (to) => to.timestamp,
    })
    .suffix()
    .string('- {author} had no commits for {duration} days (from {from} to {to});');
}

module.exports = modify;
