const { template, formatDate, getItems } = require('../formatter');

const SUMMARY = `Pull requests\n\n`;

const ITEM = `
          #{prExternalId}{task}: {description} (was created {dateCreate},
           in review {daysInReview} days,
           merged {dateMerge},
           waited for release {daysAwaitRelease})`;

function modify(data) {
  return SUMMARY + template(getItems(data))
    .formatter({
      task: (task) => task ? ` [${task}]` : '',
      dateCreate: formatDate,
      dateMerge: formatDate,
      daysAwaitRelease: (value) => (value == null || value === '' ? 'unknown' : `${value} days`),
    })
    .suffix()
    .string(ITEM);
}

module.exports = modify;
