const { template, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `Commit types\n\n`;

const TEXT = `
          {commits} commits contain the type "{type}" (by authors: {commitsByAuthors}).
          It was mentioned in {tasks} tasks and {days} days.`;

function modify(data) {
  return SUMMARY + getItems(data).map((item) => {
    return template(item)
      .formatter({
        commitsByAuthors: getListWithCount,
      })
      .suffix()
      .string(TEXT);
  }).join('\n');
}

module.exports = modify;
