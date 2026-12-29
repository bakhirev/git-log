const fs = require('node:fs');
const path = require('node:path');

const getCommitObjectsFromText = require('./getCommitObjectsFromText');
const statisticsByCommits = require('./StatisticsByCommits');
const statisticsByFiles = require('./StatisticsByFiles');
const toJson = require('./toJson');
const modifyJson = require('./jsonModifier');
const { filterCommitsByMilliseconds } = require('./dateFilter');

function collectReportData(logText, options = {}) {
  const dump = String(logText || '').split(/\r?\n/);

  statisticsByCommits.clear();
  statisticsByFiles.clear();

  const commits = filterCommitsByMilliseconds(
    getCommitObjectsFromText(dump),
    options.sinceMs,
    options.untilMs,
  );
  const commitsDump = toJson(commits);

  commits.sort((a, b) => a.milliseconds - b.milliseconds);

  const totalCommits = commits.length;
  commits.forEach((commit) => {
    statisticsByCommits.addCommit(commit, totalCommits);
  });
  commits.forEach((commit) => {
    statisticsByFiles.addCommit(commit);
  });

  statisticsByFiles.updateTotalInfo();
  statisticsByCommits.updateTotalInfo();

  const commitsJson = toJson(statisticsByCommits);
  const filesJson = toJson(statisticsByFiles);
  const [modifiedCommitsJson, modifiedFilesJson] = modifyJson(commitsJson, filesJson);

  return {
    commitsDump,
    modifiedCommitsJson,
    modifiedFilesJson,
  };
}

function writeJsonFile(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function writeJsonSection(section, jsonDir, prefix = '') {
  Object.keys(section || {}).forEach((name) => {
    const value = section[name];
    if (value === undefined) return;
    writeJsonFile(path.join(jsonDir, `${prefix}${name}.json`), value);
  });
}

function omitFileChanges(commitsDump) {
  if (!Array.isArray(commitsDump)) return commitsDump;

  return commitsDump.map((commit) => {
    if (!commit || typeof commit !== 'object' || Array.isArray(commit)) {
      return commit;
    }
    const { fileChanges, ...rest } = commit;
    return rest;
  });
}

function writeJsonReport(reportData, outputDir, options = {}) {
  const jsonDir = path.join(outputDir, 'json');
  fs.mkdirSync(jsonDir, { recursive: true });

  const commitsDump = options.compact
    ? omitFileChanges(reportData.commitsDump)
    : reportData.commitsDump;

  writeJsonFile(path.join(outputDir, 'commits.json'), commitsDump);
  writeJsonSection(reportData.modifiedCommitsJson, jsonDir);
  writeJsonSection(reportData.modifiedFilesJson, jsonDir, 'files-');
}

function createJsonReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeJsonReport(reportData, outputDir);
  return reportData;
}

module.exports = {
  createJsonReport,
  collectReportData,
  writeJsonReport,
};
