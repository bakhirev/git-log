const { template, getItems } = require('../formatter');

const SUMMARY = `
       # File types
       {br}
       {br}Filename subtypes are taken from the name without the extension (App.test.tsx becomes test).
       Files with an empty subtype and names that start with a dot are omitted.
       Live files still exist in the repository. Removed files were deleted.
       The example is the first file seen for that subtype.
       There are {totalFiles} live files and {totalRemovedFiles} removed files across {totalTypes} subtypes.
       {br}| type | files | removed | example | task |
       {br}| --- | --- | --- | --- | --- |
       {br}{byType}`;

function sumBy(items, key) {
  return items.reduce((sum, item) => sum + (Number(item?.[key]) || 0), 0);
}

function modify(data) {
  const items = getItems(data);
  if (!items.length) return '';

  return template({
    totalFiles: sumBy(items, 'files'),
    totalRemovedFiles: sumBy(items, 'removedFiles'),
    totalTypes: items.length,
    byType: template(items)
      .formatter({
        task: (task) => task || '',
        path: (path) => path || '',
      })
      .suffix()
      .string(`| {type} | {files} | {removedFiles} | {path} | {task} |`),
  }).string(SUMMARY);
}

module.exports = modify;
