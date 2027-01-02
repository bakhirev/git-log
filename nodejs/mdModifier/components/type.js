const { template, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `Commit types\n\n`;

const TEXT = `
          {commits} commits have the type "{type}" (by authors: {commitsByAuthors}).
          This type appears in {tasks} tasks across {days} days.`;

function modify(data) {
  return SUMMARY + template(getItems(data))
    .formatter({
      commitsByAuthors: getListWithCount,
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
