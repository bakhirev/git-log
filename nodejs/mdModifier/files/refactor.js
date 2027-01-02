const { template, getItems } = require('../formatter');
const { formatFileRecordList } = require('./fileRecordList');

const SUMMARY = `
       # Refactor candidates
       {br}
       {br}These files are candidates for refactoring. They are not deleted, sit at least three folders deep,
       have more than 50 lines, and were changed on more than 10 days.
       The list is the union of the largest files, the files with the most working days,
       and the files touched by the most tasks.{br}`;

function getRefactorItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.files)) return data.files;
  return getItems(data);
}

function modify(data) {
  const items = getRefactorItems(data);
  if (!items.length) return '';

  return template().string(SUMMARY) + formatFileRecordList(items);
}

module.exports = modify;
