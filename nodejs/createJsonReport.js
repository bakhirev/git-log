const fs = require('node:fs');
const path = require('node:path');

const getCommitObjectsFromText = require('./getCommitObjectsFromText').default;
const statisticsByCommits = require('./StatisticsByCommits').default;
const statisticsByFiles = require('./StatisticsByFiles').default;
const toJson = require('./toJson');
const modifyJson = require('./jsonModifier');

function collectReportData(logText) {
  const dump = String(logText || '').split(/\r?\n/);

  statisticsByCommits.clear();
  statisticsByFiles.clear();

  const commits = getCommitObjectsFromText(dump);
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

function writeJsonReport(reportData, outputDir) {
  fs.writeFileSync(
    path.join(outputDir, 'commits.json'),
    JSON.stringify(reportData.commitsDump, null, 2),
  );

  fs.writeFileSync(
    path.join(outputDir, 'report.json'),
    JSON.stringify({
      statisticsByCommits: reportData.modifiedCommitsJson,
      statisticsByFiles: reportData.modifiedFilesJson,
    }, null, 2),
  );
}

function createJsonReport(logText, outputDir) {
  const reportData = collectReportData(logText);
  writeJsonReport(reportData, outputDir);
  return reportData;
}

module.exports = createJsonReport;
module.exports.collectReportData = collectReportData;
module.exports.writeJsonReport = writeJsonReport;
