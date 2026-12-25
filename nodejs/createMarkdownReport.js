const fs = require('node:fs');
const path = require('node:path');

const { collectReportData } = require('./createJsonReport');
const modifyMd = require('./mdModifier');

function writeMarkdownReport(reportData, outputDir) {
  const markdown = modifyMd(
    reportData.modifiedCommitsJson,
    reportData.modifiedFilesJson,
  );

  fs.writeFileSync(path.join(outputDir, 'report.md'), markdown);
}

function createMarkdownReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeMarkdownReport(reportData, outputDir);
  return reportData;
}

module.exports = createMarkdownReport;
module.exports.writeMarkdownReport = writeMarkdownReport;
