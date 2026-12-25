const fs = require('node:fs');
const path = require('node:path');

const getCommitObjectsFromText = require('./getCommitObjectsFromText').default;
const statisticsByCommits = require('./StatisticsByCommits').default;
const statisticsByFiles = require('./StatisticsByFiles').default;
const toJson = require('./toJson');
const modifyJson = require('./jsonModifier');

function createJsonReport(logText, outputDir) {
  const dump = String(logText || '').split(/\r?\n/);

  statisticsByCommits.clear();
  statisticsByFiles.clear();

  const commits = getCommitObjectsFromText(dump);

  fs.writeFileSync(
    path.join(outputDir, 'commits.json'),
    JSON.stringify(toJson(commits), null, 2),
  );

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

  fs.writeFileSync(
    path.join(outputDir, 'report.json'),
    JSON.stringify({
      statisticsByCommits: modifiedCommitsJson,
      statisticsByFiles: modifiedFilesJson,
    }, null, 2),
  );
}

module.exports = createJsonReport;
