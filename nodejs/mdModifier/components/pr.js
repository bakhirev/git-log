const { template, formatDate, getItems } = require('../formatter');

const SUMMARY = `Pull requests\n\n`;

const ITEM = `
          #{prExternalId}{task}: {description} (was created {dateCreate},
           in review {daysInReview} days,
           merged {dateMerge},
           await release {daysAwaitRelease} days)`;

function modify(data) {
  return SUMMARY + template(getItems(data))
    .formatter({
      task: (task) => task ? ` [${task}]` : '',
      dateCreate: formatDate,
      dateMerge: formatDate,
    })
    .suffix()
    .string(ITEM);
}

module.exports = modify;
