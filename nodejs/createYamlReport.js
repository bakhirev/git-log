const fs = require('node:fs');
const path = require('node:path');

const { collectReportData } = require('./createJsonReport');
const toYaml = require('./toYaml');

function writeYamlFile(filePath, value) {
  fs.writeFileSync(filePath, toYaml(value));
}

function writeYamlSection(section, yamlDir, prefix = '') {
  Object.keys(section || {}).forEach((name) => {
    const value = section[name];
    if (value === undefined) return;
    writeYamlFile(path.join(yamlDir, `${prefix}${name}.yaml`), value);
  });
}

function writeYamlReport(reportData, outputDir) {
  const yamlDir = path.join(outputDir, 'yaml');
  fs.mkdirSync(yamlDir, { recursive: true });

  writeYamlFile(path.join(outputDir, 'commits.yaml'), reportData.commitsDump);
  writeYamlSection(reportData.modifiedCommitsJson, yamlDir);
  writeYamlSection(reportData.modifiedFilesJson, yamlDir, 'files-');
}

function createYamlReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeYamlReport(reportData, outputDir);
  return reportData;
}

module.exports = {
  createYamlReport,
  writeYamlReport,
};
