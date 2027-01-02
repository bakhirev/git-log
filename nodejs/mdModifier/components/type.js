const { template, getListWithCount, getItems } = require('../formatter');

const SUMMARY = `# Commit types{br}{br}`;

const TEXT = `
          {commits} commits have the type "{type}" (by authors: {commitsByAuthors}).
          This type appears in {tasks} tasks across {days} days.`;

function modify(data) {
  return template().string(SUMMARY) + template(getItems(data))
    .formatter({
      commitsByAuthors: getListWithCount,
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
