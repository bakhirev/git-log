const fs = require('node:fs');
const path = require('node:path');

const { collectReportData } = require('./createJsonReport');
const toToon = require('./toToon');

function writeToonFile(filePath, value) {
  fs.writeFileSync(filePath, toToon(value));
}

function writeToonSection(section, toonDir, prefix = '') {
  Object.keys(section || {}).forEach((name) => {
    const value = section[name];
    if (value === undefined) return;
    writeToonFile(path.join(toonDir, `${prefix}${name}.toon`), value);
  });
}

function writeToonReport(reportData, outputDir) {
  const toonDir = path.join(outputDir, 'toon');
  fs.mkdirSync(toonDir, { recursive: true });

  writeToonFile(path.join(outputDir, 'commits.toon'), reportData.commitsDump);
  writeToonSection(reportData.modifiedCommitsJson, toonDir);
  writeToonSection(reportData.modifiedFilesJson, toonDir, 'files-');
}

function createToonReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeToonReport(reportData, outputDir);
  return reportData;
}

module.exports = {
  createToonReport,
  writeToonReport,
};
