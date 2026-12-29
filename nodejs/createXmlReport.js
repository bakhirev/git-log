const fs = require('node:fs');
const path = require('node:path');

const { collectReportData } = require('./createJsonReport');
const toXml = require('./toXml');

function writeXmlFile(filePath, value, rootName) {
  fs.writeFileSync(filePath, toXml(value, rootName));
}

function writeXmlSection(section, xmlDir, prefix = '') {
  Object.keys(section || {}).forEach((name) => {
    const value = section[name];
    if (value === undefined) return;
    const fileName = `${prefix}${name}`;
    writeXmlFile(path.join(xmlDir, `${fileName}.xml`), value, fileName);
  });
}

function writeXmlReport(reportData, outputDir) {
  const xmlDir = path.join(outputDir, 'xml');
  fs.mkdirSync(xmlDir, { recursive: true });

  writeXmlFile(path.join(outputDir, 'commits.xml'), reportData.commitsDump, 'commits');
  writeXmlSection(reportData.modifiedCommitsJson, xmlDir);
  writeXmlSection(reportData.modifiedFilesJson, xmlDir, 'files-');
}

function createXmlReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeXmlReport(reportData, outputDir);
  return reportData;
}

module.exports = {
  createXmlReport,
  writeXmlReport,
};
