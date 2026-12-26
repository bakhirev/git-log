const { template, getListWithCount, getItems } = require('../formatter');

const TEXT = `
          {commits} commits contain the type "{type}" (by authors: {authors}).
          It was mentioned in {tasks} tasks and {days} days.`;

function modifyType(data) {
  return getItems(data).map((item) => {
    const authors = getListWithCount(item.commitsByAuthors || {});
    return template({
      ...item,
      authors,
    }).string(TEXT);
  }).join('\n');
}

module.exports = modifyType;
