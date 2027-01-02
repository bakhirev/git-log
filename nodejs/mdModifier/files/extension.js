const { template, getItems } = require('../formatter');

const SUMMARY = `
       # File extensions
       {br}
       {br}Files are grouped by extension. Live files still exist in the repository.
       Removed files were deleted. The example is the first file seen for that extension.
       Common config files (.eslintrc, .gitignore, package.json, package-lock.json, tsconfig.json) are omitted.
       There are {totalFiles} live files and {totalRemovedFiles} removed files across {totalExtensions} extensions.
       {br}| extension | files | removed | example | task |
       {br}| --- | --- | --- | --- | --- |
       {br}{byExtension}`;

function sumBy(items, key) {
  return items.reduce((sum, item) => sum + (Number(item?.[key]) || 0), 0);
}

function modify(data) {
  const items = getItems(data);
  if (!items.length) return '';

  return template({
    totalFiles: sumBy(items, 'files'),
    totalRemovedFiles: sumBy(items, 'removedFiles'),
    totalExtensions: items.length,
    byExtension: template(items)
      .formatter({
        task: (task) => task || '',
        path: (path) => path || '',
      })
      .suffix()
      .string(`| {extension} | {files} | {removedFiles} | {path} | {task} |`),
  }).string(SUMMARY);
}

module.exports = modify;
