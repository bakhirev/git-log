const fs = require('node:fs');
const path = require('node:path');

const { collectReportData } = require('./createJsonReport');
const modifyMd = require('./mdModifier');

function writeMarkdownReport(reportData, outputDir) {
  const mdDir = path.join(outputDir, 'md');
  fs.rmSync(mdDir, { recursive: true, force: true });
  fs.mkdirSync(mdDir, { recursive: true });

  const files = modifyMd(
    reportData.modifiedCommitsJson,
    reportData.modifiedFilesJson,
  );

  Object.entries(files).forEach(([fileName, markdown]) => {
    const safeName = path.basename(fileName);
    if (!safeName || safeName === '.' || safeName === '..') return;
    fs.writeFileSync(path.join(mdDir, safeName), markdown);
  });
}

function writeChangelogReport(reportData, outputDir) {
  const mdDir = path.join(outputDir, 'md');
  fs.mkdirSync(mdDir, { recursive: true });

  const files = modifyMd(
    reportData.modifiedCommitsJson,
    reportData.modifiedFilesJson,
  );

  const changelog = files['CHANGELOG.md'] || '# Change Log\n';
  fs.writeFileSync(path.join(mdDir, 'CHANGELOG.md'), changelog);
}

function createMarkdownReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeMarkdownReport(reportData, outputDir);
  return reportData;
}

module.exports = {
  createMarkdownReport,
  writeMarkdownReport,
  writeChangelogReport,
};
