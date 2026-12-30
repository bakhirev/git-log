const modifyFirstLastCommit = require('./components/firstLastCommit');
const modifyAuthor = require('./components/author');
const modifyTeam = require('./components/team');
const modifyTimestamp = require('./components/timestamp');
const modifyMonth = require('./components/month');
const modifyFiles = require('./files/files');
const modifyFileTree = require('./files/tree');
const modifyRemovedTree = require('./files/removedTree');
const modifyRefactor = require('./files/refactor');
const keepOnlyTotalInfo = require('./keepOnlyTotalInfo');

const COMMIT_COMPONENT_MODIFIERS = {
  firstLastCommit: modifyFirstLastCommit,
  author: modifyAuthor,
  company: keepOnlyTotalInfo,
  country: () => null,
  team: modifyTeam,
  scope: keepOnlyTotalInfo,
  type: keepOnlyTotalInfo,
  timestamp: modifyTimestamp,
  month: modifyMonth,
  week: keepOnlyTotalInfo,
  beautifulTaskNumbers: () => null,
  pr: keepOnlyTotalInfo,
  tasks: keepOnlyTotalInfo,
  release: keepOnlyTotalInfo,
  scoring: keepOnlyTotalInfo,
  taskCodes: keepOnlyTotalInfo,
  taskNumbersDate: keepOnlyTotalInfo,
  absence: keepOnlyTotalInfo,
  server: keepOnlyTotalInfo,
  service: keepOnlyTotalInfo,
  email: keepOnlyTotalInfo,
  quality: keepOnlyTotalInfo,
};

const FILE_COMPONENT_MODIFIERS = {
  files: modifyFiles,
  extension: keepOnlyTotalInfo,
  type: keepOnlyTotalInfo,
  tree: modifyFileTree,
  removedTree: modifyRemovedTree,
  refactor: modifyRefactor,
};

function modifyJson(statisticsByCommits, statisticsByFiles) {
  const commitsJson = statisticsByCommits || {};
  const filesJson = statisticsByFiles || {};
  Object.keys(commitsJson).forEach((componentName) => {
    const formatter = COMMIT_COMPONENT_MODIFIERS[componentName];
    commitsJson[componentName] = formatter
      ? formatter(commitsJson[componentName])
      : commitsJson[componentName];
  });

  Object.keys(filesJson).forEach((componentName) => {
    const formatter = FILE_COMPONENT_MODIFIERS[componentName];
    filesJson[componentName] = formatter
      ? formatter(filesJson[componentName])
      : filesJson[componentName];
  });

  return [commitsJson, filesJson];
}

module.exports = modifyJson;
