const { getListWithCount, getItems, getSpace, getString } = require('../formatter');

function modifyType(type) {
    // 'days by authors': item.daysByAuthorsTotal,
  const prefix = `${getSpace()}— `;
  return getItems(type).map((item) => {
    const authors = getListWithCount(item.commitsByAuthors || {})
    return getString(
      `${prefix}{commits} commits contain the type "{type}" (by authors: {authors}). It was mentioned in {tasks} tasks and {days} days.`,
      {...item, authors},
    )
  }).join('\n\n');
}

module.exports = modifyType;
