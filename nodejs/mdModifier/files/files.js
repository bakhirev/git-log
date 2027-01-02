const { template, getItems } = require('../formatter');
const { formatFileRecordList } = require('./fileRecordList');

const SUMMARY = `
       # Files
       {br}
       {br}Files with more than 0 lines. Deleted and empty files are omitted.
       There are {totalFiles} such files.{br}`;

function getFileItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.list)) return data.list;
  return getItems(data);
}

function modify(data) {
  const items = getFileItems(data).filter((file) => Number(file?.lines) > 0);
  if (!items.length) return '';

  return template({
    totalFiles: items.length,
  }).string(SUMMARY) + formatFileRecordList(items);
}

module.exports = modify;
